# -*- coding: utf-8 -*-
"""
@file  Tester/test_sql_parity.py
@brief آزمون‌های هم‌ارزی رفتاری بین نسخهٔ ۰.۱۳۱ و حالت‌های قبلی + آزمون واقعی استخر اتصال
       + اعتبارسنجی نحو MySQL 8 با sqlglot (در صورت نصب بودن)
"""
import importlib.util
import json
import os
import re
import sys
import unittest
from unittest.mock import MagicMock, patch
from urllib.parse import urlencode

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from test_integration_flows import FlowBase  # noqa: E402

HAS_SQLGLOT = importlib.util.find_spec("sqlglot") is not None


class SqlParityAndPoolTest(FlowBase):
    def _seed_diverse_parts(self, count: int = 120):
        cats = [("Resistor", "RES", "10k"), ("Capacitor", "CAP", "100nF"), ("IC", "ICC", "LM358")]
        for idx in range(1, count + 1):
            ctype, prefix, base_val = cats[(idx - 1) % 3]
            val = "۱۰k فارسی" if idx == 11 else ("A_1 خاص" if idx == 22 else ("AX1 عادی" if idx == 23 else f"{base_val}-{idx}"))
            desc = "تحمل 50% دقیق" if idx == 42 else ("تحمل 500 ولت" if idx == 43 else f"توضیح {idx}")
            vendor = "الکتروآريا" if idx == 55 else ("الکتروآریا" if idx % 2 == 0 else "آلفا")
            self.db.raw.execute(
                """INSERT INTO parts (val, watt, tolerance, package, type, tech, storage_location,
                                      vendor_name, quantity, toman_price, part_code, min_quantity, part_description)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    val,
                    "1/4W" if idx % 2 == 0 else "1/2W",
                    "1%",
                    "0805" if idx % 2 == 0 else "0603",
                    ctype,
                    "Thick Film" if ctype == "Resistor" else "SMD",
                    f"کشوی A{(idx % 3) + 1}",
                    vendor,
                    10,
                    1000 + idx,
                    f"{prefix}{idx:09d}",
                    1,
                    desc,
                ),
            )
        self.db.commit()

    def _collect_offset_pages(self, page_size=37, **params):
        rows = []
        offset = 0
        total = None
        while True:
            q = dict(params, paged="1", limit=str(page_size), offset=str(offset))
            res = self.get("/api/parts?" + urlencode(q))
            self.assertEqual(res.status_code, 200, res.get_data(as_text=True))
            body = res.get_json()
            if total is None:
                total = body["total"]
            rows.extend(body["items"])
            if not body["has_more"]:
                break
            offset += page_size
        self.assertEqual(len(rows), total)
        return rows

    def _collect_keyset_pages(self, page_size=37, **params):
        rows = []
        after_id = None
        total = None
        while True:
            q = dict(params, paged="1", limit=str(page_size))
            if after_id is not None:
                q["after_id"] = str(after_id)
                q["include_counts"] = "0"
            res = self.get("/api/parts?" + urlencode(q))
            self.assertEqual(res.status_code, 200, res.get_data(as_text=True))
            body = res.get_json()
            if after_id is None:
                total = body["total"]
            else:
                self.assertIsNone(body["total"])
            rows.extend(body["items"])
            if not body["has_more"]:
                self.assertIsNone(body["next_cursor"])
                break
            self.assertIsNotNone(body["next_cursor"])
            after_id = body["next_cursor"]
        self.assertEqual(len(rows), total)
        return rows

    def test_offset_and_keyset_match_unpaged_exactly_across_filters(self):
        self._seed_diverse_parts(120)
        legacy_all = self.get("/api/parts").get_json()
        self.assertEqual(self._collect_offset_pages(37), legacy_all)
        self.assertEqual(self._collect_keyset_pages(37), legacy_all)

        cases = [
            # پرانتزهای تو در تو + OR/AND + کاراکتر خاص %
            {"tokens": json.dumps([
                {"type": "("},
                {"type": "condition", "field": "category", "value": "Capacitor"},
                {"type": "OR"},
                {"type": "condition", "field": "category", "value": "IC"},
                {"type": ")"},
                {"type": "AND"},
                {"type": "condition", "field": "package", "value": "0805"},
            ])},
            # ارقام فارسی/انگلیسی
            {"tokens": json.dumps([{"type": "condition", "field": "name", "value": "10k"}])},
            {"tokens": json.dumps([{"type": "condition", "field": "name", "value": "۱۰k"}])},
            # کاراکترهای wildcard باید واقعی جستجو شوند، نه regex
            {"tokens": json.dumps([{"type": "condition", "field": "description", "value": "50%"}])},
            {"tokens": json.dumps([{"type": "condition", "field": "name", "value": "A_1"}])},
            # نرمال‌سازی ي عربی ↔ ی فارسی
            {"tokens": json.dumps([{"type": "condition", "field": "vendor", "value": "الکتروآریا"}])},
            # فیلترهای ستونی قدیمی code و specs با OR/AND
            {"code": "CAP000"},
            {"specs": json.dumps([{"value": "LM358 0603", "logic": "AND"}, {"value": "50%", "logic": "OR"}])},
            # جستجوی بدون نتیجه
            {"tokens": json.dumps([{"type": "condition", "field": "name", "value": "NO_SUCH_PART_ZZZ"}])},
        ]
        for params in cases:
            with self.subTest(params=params):
                off_rows = self._collect_offset_pages(13, **params)
                key_rows = self._collect_keyset_pages(13, **params)
                self.assertEqual([r["id"] for r in off_rows], [r["id"] for r in key_rows])
                self.assertEqual(off_rows, key_rows)

        # بررسی دقیق escape شدن % و _
        pct = self._collect_keyset_pages(10, tokens=json.dumps([{"type": "condition", "field": "description", "value": "50%"}]))
        self.assertEqual([r["part_code"] for r in pct], ["ICC000000042"])
        und = self._collect_keyset_pages(10, tokens=json.dumps([{"type": "condition", "field": "name", "value": "A_1"}]))
        self.assertEqual([r["part_code"] for r in und], ["RES000000022"])
        # هر دو ۱۰k و 10k باید ردیف فارسی idx=11 را پیدا کنند
        fa = self._collect_keyset_pages(20, tokens=json.dumps([{"type": "condition", "field": "name", "value": "10k"}]))
        self.assertTrue(any(r["part_code"] == "CAP000000011" for r in fa))
        # ي عربی (idx=55) باید با جستجوی ی فارسی پیدا شود
        ar = self._collect_keyset_pages(50, tokens=json.dumps([{"type": "condition", "field": "vendor", "value": "الکتروآریا"}]))
        self.assertTrue(any(r["part_code"] == "RES000000055" for r in ar))

    def test_rename_keeps_dedup_hash_synced_for_subsequent_merge(self):
        self.assertEqual(self.add_part(val="22k", qty=10, location="کشوی A1", pkg="0603").status_code, 200)
        self.assertEqual(
            self.post("/api/settings/rename", {
                "mode": "item", "category": "Resistor", "listName": "packages",
                "oldVal": "0603", "newVal": "0603-NEW",
            }).status_code,
            200,
        )
        # ثبت مجدد همان قطعه با پکیج جدید باید ادغام شود نه ردیف تکراری بسازد
        self.assertEqual(self.add_part(val="22k", qty=5, location="کشوی A1", pkg="0603-NEW").status_code, 200)
        parts = self.get("/api/parts").get_json()
        self.assertEqual(len(parts), 1)
        self.assertEqual(parts[0]["quantity"], 15)
        self.assertEqual(parts[0]["package"], "0603-NEW")

    def test_code_counter_heals_after_manual_insert_outside_app(self):
        self.assertEqual(self.add_part(val="1k", location="A1").status_code, 200)
        # درج دستی بیرون از برنامه با شماره ۵۰
        self.db.raw.execute(
            "INSERT INTO parts (val, type, part_code, quantity, min_quantity) VALUES ('manual','Resistor','PRT000000050',1,1)"
        )
        self.db.commit()
        self.assertEqual(self.add_part(val="2k", location="A2").status_code, 200)
        codes = {r[0] for r in self.db.raw.execute("SELECT part_code FROM parts").fetchall()}
        self.assertIn("PRT000000051", codes)
        self.assertEqual(
            self.db.raw.execute("SELECT last_num FROM code_counters WHERE prefix='PRT'").fetchone()[0],
            51,
        )

    def test_log_offset_and_keyset_match_unpaged_order(self):
        for i in range(95):
            self.db.raw.execute(
                "INSERT INTO purchase_log (part_id, val, quantity_added, operation_type, username, timestamp) "
                "VALUES (?, ?, ?, 'ENTRY (New)', 'admin', ?)",
                (1, f"LOG-{i}", 1, f"2026-12-23 12:{i // 60:02d}:{i % 60:02d}"),
            )
        self.db.commit()
        legacy = self.get("/api/log").get_json()
        # حالت offset
        off = []
        offset = 0
        while True:
            b = self.get(f"/api/log?paged=1&limit=30&offset={offset}").get_json()
            off.extend(b["items"])
            if not b["has_more"]:
                break
            offset += 30
        # حالت keyset
        key = []
        cursor = None
        while True:
            q = f"/api/log?paged=1&limit=30" + (f"&after_id={cursor}&include_counts=0" if cursor else "")
            b = self.get(q).get_json()
            key.extend(b["items"])
            if not b["has_more"]:
                break
            cursor = b["next_cursor"]
        self.assertEqual([r["log_id"] for r in legacy], [r["log_id"] for r in off])
        self.assertEqual([r["log_id"] for r in legacy], [r["log_id"] for r in key])

class ConnectionPoolAndDialectTest(unittest.TestCase):
    def test_mysql_connection_pool_lifecycle_reconnect_and_exhaustion(self):
        import server.core.database as database

        fake_conn = MagicMock()
        fake_conn.is_connected.return_value = False
        fake_pool = MagicMock()
        fake_pool.get_connection.return_value = fake_conn

        settings = {
            "host": "127.0.0.1", "user": "root", "password": "pw",
            "database": "HY", "port": 3306, "charset": "utf8mb4", "collation": "utf8mb4_unicode_ci",
        }
        database.reset_db_pool()
        with patch.object(database, "_ORIGINAL_CONNECT", database.mysql.connector.connect), \
             patch.object(database.db_secrets, "load_connection_settings", return_value=settings), \
             patch.object(database.pooling, "MySQLConnectionPool", return_value=fake_pool) as pool_cls, \
             patch.dict(os.environ, {"WAREHOUSE_DB_POOL_SIZE": "12", "WAREHOUSE_DB_CONNECT_TIMEOUT": "8"}):
            c1 = database.get_db_connection()
            c2 = database.get_db_connection()
            self.assertIs(c1, fake_conn)
            self.assertIs(c2, fake_conn)
            # استخر فقط یک‌بار ساخته می‌شود (تنظیمات یکسان)
            self.assertEqual(pool_cls.call_count, 1)
            kw = pool_cls.call_args.kwargs
            self.assertEqual(kw["pool_size"], 12)
            self.assertTrue(kw["pool_reset_session"])
            self.assertFalse(kw["autocommit"])
            self.assertEqual(kw["connect_timeout"], 8)
            # اتصال قطع‌شده قبل از تحویل reconnect می‌شود
            self.assertEqual(fake_conn.reconnect.call_count, 2)

            # بازنشانی استخر → در درخواست بعدی دوباره ساخته می‌شود
            database.reset_db_pool()
            database.get_db_connection()
            self.assertEqual(pool_cls.call_count, 2)

            # شبیه‌سازی پر شدن استخر (PoolError) → اتصال موقت مستقیم بدون خطا
            fallback_conn = MagicMock()
            fake_pool.get_connection.side_effect = database.pooling.PoolError("exhausted")
            with patch.object(database.mysql.connector, "connect", return_value=fallback_conn) as direct:
                with patch.object(database, "_ORIGINAL_CONNECT", direct):
                    database.reset_db_pool()
                    got = database.get_db_connection()
                    self.assertIs(got, fallback_conn)
                    self.assertEqual(pool_cls.call_count, 3)
                    self.assertEqual(direct.call_count, 1)
        database.reset_db_pool()

    @unittest.skipUnless(HAS_SQLGLOT, "sqlglot در محیط نصب نیست")
    def test_generated_sql_parses_as_valid_mysql8_dialect(self):
        import sqlglot
        from server.core.parts_query import build_parts_where

        tokens = json.dumps([
            {"type": "("},
            {"type": "condition", "field": "category", "value": "Capacitor"},
            {"type": "OR"},
            {"type": "condition", "field": "specs", "value": "1/4W"},
            {"type": ")"},
            {"type": "AND"},
            {"type": "condition", "field": "name", "value": "10k"},
        ])
        where_sql, params = build_parts_where(
            tokens_raw=tokens,
            code_raw="RES000",
            specs_raw=json.dumps([{"value": "0805 A1", "logic": "AND"}]),
            category_raw="Capacitor",
        )
        # جایگزینی placeholder %s با رشتهٔ تست برای بررسی دقیق نحو MySQL 8
        sample_queries = [
            f"SELECT COUNT(*) AS cnt FROM parts WHERE {where_sql}",
            f"SELECT * FROM parts WHERE ({where_sql}) AND id < 500 ORDER BY id DESC LIMIT 101 OFFSET 0",
            "SELECT * FROM purchase_log WHERE log_id < 500 ORDER BY log_id DESC LIMIT 101",
            "CREATE TABLE IF NOT EXISTS code_counters (prefix VARCHAR(32) PRIMARY KEY, last_num INT NOT NULL DEFAULT 0) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS migrations (id INT AUTO_INCREMENT PRIMARY KEY, version VARCHAR(100) UNIQUE, applied_at DATETIME DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE INDEX `idx_parts_type_code` ON `parts` (type(64), part_code)",
            "CREATE INDEX `idx_parts_dedup_hash` ON `parts` (dedup_hash)",
            "CREATE INDEX `idx_purchase_log_part_op_id` ON `purchase_log` (part_id, log_id)",
            "CREATE INDEX `idx_purchase_log_timestamp` ON `purchase_log` (timestamp)",
            "CREATE INDEX `idx_entry_receipts_created_req` ON `entry_receipts` (created_at, request_id)",
            "CREATE INDEX `idx_project_bom_project_sort` ON `project_bom` (project_id, sort_order)",
            "CREATE INDEX `idx_project_bom_part_id` ON `project_bom` (part_id)",
            "CREATE INDEX `idx_project_costs_project_id` ON `project_costs` (project_id)",
            "ALTER TABLE `parts` ADD COLUMN `dedup_hash` CHAR(64)",
            "SELECT id, quantity, part_code, val, watt, tolerance, package, type, tech, storage_location FROM parts WHERE dedup_hash = 'abc' FOR UPDATE",
            "SELECT last_num FROM code_counters WHERE prefix = 'PRT' FOR UPDATE",
            "SELECT p.name FROM project_bom pb JOIN projects p ON p.id = pb.project_id WHERE pb.part_id = 1 LIMIT 5",
            "SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'parts' AND INDEX_NAME = 'idx_parts_dedup_hash'",
            "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'parts' AND COLUMN_NAME = 'dedup_hash'",
        ]
        # همچنین تمام CREATE TABLE های داخل database.py بررسی می‌شوند
        with open(os.path.join(ROOT, "server", "core", "database.py"), encoding="utf-8") as fh:
            db_src = fh.read()
        for match in re.finditer(r"'''(CREATE TABLE IF NOT EXISTS .*?)'''", db_src, re.DOTALL):
            sample_queries.append(match.group(1))

        self.assertGreater(len(params), 0)
        for q in sample_queries:
            rendered = q.replace("%s", "'sample'")
            parsed = sqlglot.parse_one(rendered, read="mysql")
            self.assertIsNotNone(parsed, f"MySQL parse failed: {rendered[:120]}")


if __name__ == "__main__":
    unittest.main()
