# -*- coding: utf-8 -*-
"""
@file  Tester/test_sql_infrastructure.py
@brief آزمون‌های زیرساخت مدرن SQL (نسخه ۰.۱۳۱):
       - Connection Pool تنبل با پروفایل سیستم خانگی ↔ سرور آنلاین
       - جدول migrations، ایندکس‌های هسته‌ای، code_counters و dedup_hash
       - Keyset Pagination (after_id + include_counts=0) روی /api/parts و /api/log
       - رفع باگ‌های صحت داده: reject اعشار در update_log_entry، محافظت BOM در delete_part،
         sync شدن dedup_hash در rename، و عدم افشای خطای خام SQL روی 500
"""
import json
import os
import sys
import unittest
from unittest.mock import patch
from urllib.parse import urlencode

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from test_integration_flows import FlowBase  # noqa: E402
from server.core.config import DEFAULT_COMPONENT_CONFIG  # noqa: E402


class SqlInfrastructureTest(FlowBase):
    def _seed_many(self, count: int = 130):
        for idx in range(1, count + 1):
            self.db.raw.execute(
                """INSERT INTO parts (val, watt, tolerance, package, type, tech, storage_location,
                                      quantity, toman_price, part_code, min_quantity)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    f"10k-{idx}",
                    "1/4W",
                    "1%",
                    "0805" if idx % 2 == 0 else "0603",
                    "Resistor" if idx % 2 == 0 else "Capacitor",
                    "SMD",
                    f"A{(idx % 3) + 1}",
                    10,
                    1000 + idx,
                    f"{'RES' if idx % 2 == 0 else 'CAP'}{idx:09d}",
                    1,
                ),
            )
        self.db.commit()

    def test_pool_config_clamps_for_home_and_server_profiles(self):
        import server.core.database as database

        with patch.dict(os.environ, {}, clear=False):
            os.environ.pop("WAREHOUSE_DB_POOL_SIZE", None)
            os.environ.pop("WAREHOUSE_DB_CONNECT_TIMEOUT", None)
            self.assertEqual(database._read_pool_size(), 5)
            self.assertEqual(database._read_connect_timeout(), 5)

        with patch.dict(os.environ, {"WAREHOUSE_DB_POOL_SIZE": "24", "WAREHOUSE_DB_CONNECT_TIMEOUT": "12"}):
            self.assertEqual(database._read_pool_size(), 24)
            self.assertEqual(database._read_connect_timeout(), 12)

        with patch.dict(os.environ, {"WAREHOUSE_DB_POOL_SIZE": "999", "WAREHOUSE_DB_CONNECT_TIMEOUT": "0"}):
            self.assertEqual(database._read_pool_size(), 32)
            self.assertEqual(database._read_connect_timeout(), 1)

    def test_migrations_create_tables_indexes_and_backfill_dedup_hash(self):
        import server.core.db_migrations as db_migrations

        # درج یک قطعهٔ قدیمی قبل از اجرای مهاجرت (بدون dedup_hash)
        self.db.raw.execute(
            """INSERT INTO parts (val, watt, tolerance, package, type, tech, storage_location,
                                  quantity, toman_price, part_code, min_quantity)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            ("47k", "1/4W", "5%", "0805", "Resistor", "Thick Film", "A1", 10, 500, "RES000000077", 1),
        )
        self.db.commit()

        db_migrations.run_migrations(self.db, is_mysql=False)
        # اجرای دوباره باید کاملاً idempotent باشد
        db_migrations.run_migrations(self.db, is_mysql=False)

        applied = {r[0] for r in self.db.raw.execute("SELECT version FROM migrations").fetchall()}
        self.assertTrue({"001_core_indexes", "002_part_code_counters", "003_parts_dedup_hash"}.issubset(applied))

        idx_log = {r[1] for r in self.db.raw.execute("PRAGMA index_list(purchase_log)").fetchall()}
        self.assertIn("idx_purchase_log_part_op_id", idx_log)
        self.assertIn("idx_purchase_log_timestamp", idx_log)

        idx_parts = {r[1] for r in self.db.raw.execute("PRAGMA index_list(parts)").fetchall()}
        self.assertIn("idx_parts_dedup_hash", idx_parts)

        row = self.db.raw.execute(
            "SELECT dedup_hash FROM parts WHERE part_code='RES000000077'"
        ).fetchone()
        self.assertTrue(row and row[0] and len(row[0]) == 64)
        expected_hash = db_migrations.compute_part_dedup_hash(
            "47k", "1/4W", "5%", "0805", "Resistor", "Thick Film", "A1"
        )
        self.assertEqual(row[0], expected_hash)

    def test_save_part_uses_atomic_code_counter_and_syncs_dedup_hash(self):
        import server.core.db_migrations as db_migrations

        # قطعهٔ قدیمی با شماره ۷ قبل از فعال‌سازی شمارنده (پیشوند پیش‌فرض PRT)
        self.db.raw.execute(
            """INSERT INTO parts (val, watt, tolerance, package, type, tech, storage_location,
                                  quantity, toman_price, part_code, min_quantity)
               VALUES ('1k','1/4W','1%','0603','Resistor','Thin','A1',5,100,'PRT000000007',1)"""
        )
        self.db.commit()
        db_migrations.run_migrations(self.db, is_mysql=False)

        r1 = self.add_part(val="2k", location="B1")
        r2 = self.add_part(val="3k", location="B2")
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r2.status_code, 200)
        codes = {r[0] for r in self.db.raw.execute("SELECT part_code FROM parts").fetchall()}
        self.assertIn("PRT000000008", codes)
        self.assertIn("PRT000000009", codes)
        counter_row = self.db.raw.execute("SELECT last_num FROM code_counters WHERE prefix='PRT'").fetchone()
        self.assertEqual(counter_row[0], 9)

        # تغییر نام دسته باید dedup_hash را بازمحاسبه کند
        ren = self.post("/api/settings/rename", {"mode": "category", "oldVal": "Resistor", "newVal": "Resistors"})
        self.assertEqual(ren.status_code, 200)
        updated = self.db.raw.execute("SELECT type, dedup_hash FROM parts WHERE part_code='PRT000000008'").fetchone()
        self.assertEqual(updated[0], "Resistors")
        self.assertEqual(
            updated[1],
            db_migrations.compute_part_dedup_hash("2k", "1/4W", "1%", "0603", "Resistors", "Thin", "B1"),
        )

    def test_shared_prefix_cannot_generate_duplicate_code_across_categories(self):
        """شمارنده یا ایندکس قدیمی نباید کد یک دسته را برای دستهٔ دیگر بسازد."""
        config = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        config['Transistor']['prefix'] = 'T'
        config['Capacitor']['prefix'] = 'T'
        self.db.raw.execute(
            "UPDATE app_config SET `value`=? WHERE `key`='component_config'",
            (json.dumps(config),),
        )
        self.db.raw.execute(
            """INSERT INTO parts (val, watt, tolerance, package, type, tech, storage_location,
                                  quantity, toman_price, part_code, min_quantity)
               VALUES ('existing', '', '', '', 'Transistor', '', '', 1, 100, 'T000000001', 1)"""
        )
        # پیشوند طولانی‌تر نباید با پیشوند کوتاه‌تر T اشتباه گرفته شود.
        self.db.raw.execute(
            """INSERT INTO parts (val, watt, tolerance, package, type, tech, storage_location,
                                  quantity, toman_price, part_code, min_quantity)
               VALUES ('other prefix', '', '', '', 'IC', '', '', 1, 100, 'TRA000000009', 1)"""
        )
        # ایندکس یکتای واقعی MySQL را شبیه‌سازی می‌کند تا تکرار کد، ۵۰۰ را هم نشان دهد.
        self.db.raw.execute('CREATE UNIQUE INDEX idx_parts_part_code_unique ON parts (part_code)')
        self.db.commit()

        # شمارنده برای این پیشوند هنوز وجود ندارد؛ این وضعیت پس از ارتقای بانک‌های قدیمی ممکن است.
        response = self.add_part(val='new capacitor', type='Capacitor', qty=1)
        self.assertEqual(response.status_code, 200, response.get_json())
        rows = self.db.raw.execute('SELECT part_code FROM parts ORDER BY part_code').fetchall()
        codes = [row[0] for row in rows]
        self.assertEqual(codes, ['T000000001', 'T000000002', 'TRA000000009'])
        self.assertEqual(len(codes), len(set(codes)))
        counter = self.db.raw.execute("SELECT last_num FROM code_counters WHERE prefix='T'").fetchone()
        self.assertEqual(counter[0], 2)

    def test_keyset_pagination_on_parts_and_log(self):
        self._seed_many(130)
        p1 = self.get("/api/parts?paged=1&limit=100").get_json()
        self.assertEqual(len(p1["items"]), 100)
        self.assertEqual(p1["total"], 130)
        self.assertEqual(p1["total_all"], 130)
        self.assertTrue(p1["has_more"])
        cursor1 = p1["next_cursor"]
        self.assertEqual(cursor1, p1["items"][-1]["id"])

        # اسکرول با Keyset بدون COUNT(*) دوباره
        p2 = self.get(f"/api/parts?paged=1&limit=100&after_id={cursor1}&include_counts=0").get_json()
        self.assertEqual(len(p2["items"]), 30)
        self.assertFalse(p2["has_more"])
        self.assertIsNone(p2["next_cursor"])
        self.assertIsNone(p2["total"])
        ids1 = {x["id"] for x in p1["items"]}
        ids2 = {x["id"] for x in p2["items"]}
        self.assertEqual(ids1 & ids2, set())
        self.assertEqual(len(ids1 | ids2), 130)

        # ورودی نامعتبر after_id → 400
        self.assertEqual(self.get("/api/parts?paged=1&after_id=abc").status_code, 400)
        self.assertEqual(self.get("/api/parts?paged=1&after_id=-5").status_code, 400)

        # صفحه‌بندی /api/log
        for i in range(120):
            self.db.raw.execute(
                "INSERT INTO purchase_log (part_id, val, quantity_added, operation_type, username) VALUES (?, ?, ?, ?, ?)",
                (1, f"L{i}", 1, "ENTRY (New)", "admin"),
            )
        self.db.commit()
        l1 = self.get("/api/log?paged=1&limit=100").get_json()
        self.assertEqual(len(l1["items"]), 100)
        self.assertEqual(l1["total"], 120)
        self.assertTrue(l1["has_more"])
        l2 = self.get(f"/api/log?paged=1&limit=100&after_id={l1['next_cursor']}&include_counts=0").get_json()
        self.assertEqual(len(l2["items"]), 20)
        self.assertFalse(l2["has_more"])
        self.assertIsNone(l2["total"])
        # سازگاری حالت قدیمی بدون paged=1
        legacy_log = self.get("/api/log").get_json()
        self.assertIsInstance(legacy_log, list)
        self.assertEqual(len(legacy_log), 120)

    def test_update_log_entry_rejects_fractional_quantity(self):
        self.assertEqual(self.add_part(qty=5).status_code, 200)
        log_id = self.get("/api/log").get_json()[0]["log_id"]
        bad_float = self.post("/api/log/update", {"log_id": log_id, "quantity_added": 2.7, "reason": "x"})
        self.assertEqual(bad_float.status_code, 400)
        bad_bool = self.post("/api/log/update", {"log_id": log_id, "quantity_added": True, "reason": "x"})
        self.assertEqual(bad_bool.status_code, 400)
        # مقدار صحیح همچنان باید موفق باشد
        good = self.post("/api/log/update", {"log_id": log_id, "quantity_added": 8, "reason": "fix"})
        self.assertEqual(good.status_code, 200)
        part_id = self.get("/api/parts").get_json()[0]["id"]
        self.assertEqual(self.part_row(part_id)["quantity"], 8)

    def test_delete_part_blocked_when_used_in_project_bom(self):
        self.assertEqual(self.add_part(qty=10).status_code, 200)
        part_id = self.get("/api/parts").get_json()[0]["id"]
        proj = self.post("/api/projects/save", {"name": "برد کنترل"}).get_json()
        # درج تکراری همان قطعه در یک پروژه نباید نام پروژه را دو بار بیاورد
        self.assertEqual(
            self.post(
                "/api/projects/save_details",
                {
                    "project_id": proj["id"],
                    "bom": [
                        {"part_id": part_id, "required_qty": 2},
                        {"part_id": part_id, "required_qty": 3},
                    ],
                    "costs": [],
                },
            ).status_code,
            200,
        )
        blocked = self.client.delete(f"/api/delete/{part_id}", headers=self.headers)
        self.assertEqual(blocked.status_code, 409)
        body = blocked.get_json()
        self.assertEqual(body["projects"], ["برد کنترل"])
        self.assertEqual(body["error"].count("برد کنترل"), 1)
        self.assertIn("پروژهٔ «برد کنترل»", body["error"])
        # قطعه و BOM هر دو باید دست‌نخورده بمانند
        self.assertEqual(len(self.get("/api/parts").get_json()), 1)
        details = self.get(f"/api/projects/{proj['id']}/details").get_json()
        self.assertEqual(len(details["bom"]), 2)

        # بیش از ۵ پروژه → فقط ۵ نام مرتب‌شده و اشاره به «و پروژه‌های دیگر»
        for i in range(1, 7):
            p = self.post("/api/projects/save", {"name": f"پروژه {i}"}).get_json()
            self.assertEqual(
                self.post(
                    "/api/projects/save_details",
                    {"project_id": p["id"], "bom": [{"part_id": part_id, "required_qty": 1}], "costs": []},
                ).status_code,
                200,
            )
        many = self.client.delete(f"/api/delete/{part_id}", headers=self.headers)
        self.assertEqual(many.status_code, 409)
        many_body = many.get_json()
        self.assertEqual(len(many_body["projects"]), 5)
        self.assertEqual(many_body["projects"], sorted(many_body["projects"]))
        self.assertIn("و پروژه‌های دیگر", many_body["error"])

    def test_offline_setup_ships_db_migrations_module(self):
        import offline_setup

        self.assertIn("server/core/db_migrations.py", offline_setup.SOURCE_FILES)

    def test_unexpected_sql_error_does_not_leak_internal_details(self):
        with patch("server.core.database.get_db_connection", side_effect=RuntimeError("SECRET_SQL_TABLE_XYZ")):
            resp = self.post("/api/projects/save", {"name": "تست"})
        self.assertEqual(resp.status_code, 500)
        self.assertNotIn("SECRET_SQL_TABLE_XYZ", resp.get_data(as_text=True))


class DeleteBlockedUiTest(unittest.TestCase):
    def test_delete_part_blocked_shows_error_in_ui(self):
        import json
        import shutil
        import subprocess
        from flask_test_server import TestServer

        if not shutil.which("node"):
            self.skipTest("Node.js در دسترس نیست")
        probe = subprocess.run(["node", "-e", "require('jsdom')"], capture_output=True)
        if probe.returncode != 0:
            self.skipTest("jsdom نصب نیست")

        srv = TestServer().start()
        try:
            db = srv.db
            db.raw.execute(
                "INSERT INTO parts (val, quantity, toman_price, vendor_name, buy_date, type, package, storage_location, part_code) "
                "VALUES ('10k', 5, 1000, 'V', '2026-01-01', 'Resistor', '0805', 'A1', 'RES000000777')"
            )
            part_id = db.raw.execute("SELECT id FROM parts WHERE part_code='RES000000777'").fetchone()[0]
            db.raw.execute("INSERT INTO projects (name, description) VALUES ('برد کنترل', '')")
            proj_id = db.raw.execute("SELECT id FROM projects WHERE name='برد کنترل'").fetchone()[0]
            db.raw.execute(
                "INSERT INTO project_bom (project_id, part_id, quantity) VALUES (?, ?, 2)",
                (proj_id, part_id),
            )
            db.commit()

            script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ui_entry_delete_blocked.js")
            res = subprocess.run(["node", script, srv.url, "برد کنترل", "RES000000777"], capture_output=True, text=True, timeout=60)
            self.assertEqual(res.returncode, 0, f"ui_entry_delete_blocked.js failed:\n{res.stderr[-800:]}")
            report = json.loads(res.stdout.strip().splitlines()[-1])
            self.assertEqual(report["deleteStatus"], 409)
            self.assertTrue(report["blockedToastOk"])
            self.assertFalse(report["falseSuccessShown"])
            self.assertTrue(report["rowStillPresent"])
        finally:
            srv.stop()


if __name__ == "__main__":
    unittest.main()
