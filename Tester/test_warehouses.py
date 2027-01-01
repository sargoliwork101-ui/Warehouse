# -*- coding: utf-8 -*-
"""
@file  Tester/test_warehouses.py
@brief انبارها و آدرس‌های هر انبار (۰.۱۹۰) — مرحلهٔ اول: دادهٔ پایه، نه تغییر در عددهای موجود.

درخواست صاحب پروژه: «هر انبار آدرس‌های خودش را دارد... موقع ثبت، اول انبار بعد آدرس».

قرارداد این مرحله:
۱. جدول‌های `warehouses` و `warehouse_locations` افزودنی‌اند؛ یک انبار پیش‌فرض «انبار اصلی» ساخته می‌شود.
۲. آدرس‌ها بین انبارها مشترک نیستند: «کشوی A1» در دو انبار دو ردیف مستقل است.
۳. ثبت ورود `warehouse_id` را می‌پذیرد و آدرس را با همان انبار چک می‌کند؛ بدون `warehouse_id` رفتار قبلی حفظ می‌شود.
۴. آدرسی که به انبار انتخاب‌شده تعلق ندارد پذیرفته نمی‌شود.
۵. این مرحله **هیچ عدد موجودی را عوض نمی‌کند**؛ موجودی به تفکیک انبار مرحلهٔ بعد است.
"""
import os
import sys
import unittest
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = Path(HERE).resolve().parent
sys.path.insert(0, HERE)
sys.path.insert(0, str(ROOT))

try:
    from test_integration_flows import FlowBase
    from fake_mysql import FakeConnection, create_schema
    from server.core import db_migrations
    from server.core import warehouses as warehouse_core
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    FakeConnection = None
    create_schema = None
    db_migrations = None
    warehouse_core = None
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class WarehouseApiTest(FlowBase):
    """ساخت انبار، آدرس‌های هر انبار و اثرش در ثبت ورود."""

    def warehouses(self):
        return self.get("/api/warehouses").get_json()

    def default_warehouse(self):
        return next(w for w in self.warehouses() if w["is_default"])

    def create_warehouse(self, name):
        response = self.post("/api/warehouses/save", {"name": name})
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()["id"]

    def locations(self, warehouse_id):
        return self.get(f"/api/warehouses/{warehouse_id}/locations").get_json()

    def add_location(self, warehouse_id, name):
        return self.post(f"/api/warehouses/{warehouse_id}/locations/save", {"name": name})

    def test_default_warehouse_exists(self):
        rows = self.warehouses()
        self.assertTrue(rows, "هیچ انباری برنگشت")
        self.assertEqual([w["name"] for w in rows if w["is_default"]], ["انبار اصلی"])

    def test_create_and_rename_warehouse(self):
        wid = self.create_warehouse("شعبه")
        self.assertTrue(any(w["id"] == wid and w["name"] == "شعبه" for w in self.warehouses()))
        self.assertEqual(self.post("/api/warehouses/save", {"id": wid, "name": "شعبه مرکزی"}).status_code, 200)
        self.assertTrue(any(w["id"] == wid and w["name"] == "شعبه مرکزی" for w in self.warehouses()))

    def test_duplicate_warehouse_name_is_rejected(self):
        self.create_warehouse("شعبه")
        response = self.post("/api/warehouses/save", {"name": "شعبه"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("تکراری", response.get_json()["error"])

    def test_only_one_default_warehouse(self):
        wid = self.create_warehouse("شعبه")
        self.assertEqual(self.post("/api/warehouses/save", {"id": wid, "name": "شعبه", "is_default": True}).status_code, 200)
        defaults = [w for w in self.warehouses() if w["is_default"]]
        self.assertEqual(len(defaults), 1)
        self.assertEqual(defaults[0]["id"], wid)

    def test_locations_are_separate_per_warehouse(self):
        main = self.default_warehouse()["id"]
        branch = self.create_warehouse("شعبه")
        self.assertEqual(self.add_location(main, "کشوی A1").status_code, 200)
        self.assertEqual(self.add_location(branch, "کشوی A1").status_code, 200)
        self.assertEqual(self.add_location(branch, "قفسه B2").status_code, 200)
        main_names = {row["name"] for row in self.locations(main)}
        branch_names = {row["name"] for row in self.locations(branch)}
        self.assertIn("کشوی A1", main_names)
        self.assertEqual(branch_names, {"کشوی A1", "قفسه B2"})
        self.assertNotIn("قفسه B2", main_names)

    def test_location_can_be_removed(self):
        main = self.default_warehouse()["id"]
        self.add_location(main, "کشوی Z9")
        self.assertEqual(self.post(f"/api/warehouses/{main}/locations/delete", {"name": "کشوی Z9"}).status_code, 200)
        self.assertNotIn("کشوی Z9", {row["name"] for row in self.locations(main)})

    def test_entry_accepts_the_chosen_warehouse(self):
        branch = self.create_warehouse("شعبه")
        self.add_location(branch, "قفسه S1")
        response = self.post("/api/save", {
            "val": "10k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
            "date": "2026-12-30", "qty": 40, "price": "1000", "reason": "خرید",
            "min_qty": 5, "vendor_name": "فروشنده", "location": "قفسه S1", "tech": "Thin",
            "usd_rate": "100000", "warehouse_id": branch,
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 40)

    def test_entry_without_warehouse_keeps_old_behaviour(self):
        main = self.default_warehouse()["id"]
        self.add_location(main, "کشوی A1")
        self.assertEqual(self.add_part(qty=15, location="کشوی A1").status_code, 200)
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 15)

    def test_address_of_another_warehouse_is_rejected(self):
        main = self.default_warehouse()["id"]
        branch = self.create_warehouse("شعبه")
        self.add_location(main, "کشوی A1")
        self.add_location(branch, "قفسه S1")
        response = self.post("/api/save", {
            "val": "22k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
            "date": "2026-12-30", "qty": 10, "price": "1000", "reason": "خرید",
            "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin",
            "usd_rate": "100000", "warehouse_id": branch,
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn("آدرس", response.get_json()["error"])
        self.assertEqual(self.get("/api/parts").get_json(), [])

    def test_location_can_be_renamed(self):
        wid = self.create_warehouse("شعبه")
        self.add_location(wid, "کشوی A1")
        loc_id = self.locations(wid)[0]["id"]
        response = self.post(f"/api/warehouses/{wid}/locations/save", {"id": loc_id, "name": "کشوی B2"})
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual([row["name"] for row in self.locations(wid)], ["کشوی B2"])

    def test_rename_to_duplicate_in_same_warehouse_is_rejected(self):
        wid = self.create_warehouse("شعبه")
        self.add_location(wid, "کشوی A1")
        self.add_location(wid, "کشوی A2")
        rows = {row["name"]: row["id"] for row in self.locations(wid)}
        response = self.post(f"/api/warehouses/{wid}/locations/save", {"id": rows["کشوی A2"], "name": "کشوی A1"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("تکراری", response.get_json()["error"])

    def test_rename_unknown_location_is_404(self):
        wid = self.create_warehouse("شعبه")
        response = self.post(f"/api/warehouses/{wid}/locations/save", {"id": 999999, "name": "هرچی"})
        self.assertEqual(response.status_code, 404)

    def test_location_order_is_saved(self):
        wid = self.create_warehouse("شعبه")
        for name in ("کشوی A1", "کشوی A2", "قفسه B1"):
            self.add_location(wid, name)
        ids = [row["id"] for row in self.locations(wid)]
        response = self.post(f"/api/warehouses/{wid}/locations/reorder", {"order": list(reversed(ids))})
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual([row["name"] for row in self.locations(wid)],
                         ["قفسه B1", "کشوی A2", "کشوی A1"])

    def test_reorder_with_mismatched_list_is_rejected(self):
        wid = self.create_warehouse("شعبه")
        self.add_location(wid, "کشوی A1")
        response = self.post(f"/api/warehouses/{wid}/locations/reorder", {"order": [12345]})
        self.assertEqual(response.status_code, 400)
        self.assertEqual([row["name"] for row in self.locations(wid)], ["کشوی A1"])

    def test_warehouse_list_reports_location_count(self):
        main = self.default_warehouse()["id"]
        self.add_location(main, "کشوی A1")
        self.add_location(main, "کشوی A2")
        row = next(w for w in self.warehouses() if w["id"] == main)
        self.assertEqual(row["location_count"], 2)


class WarehouseSchemaTest(unittest.TestCase):
    """جدول‌ها و مهاجرت افزودنی."""

    def test_migration_is_registered(self):
        versions = [version for version, _ in db_migrations.MIGRATIONS]
        self.assertIn("009_warehouses", versions)
        self.assertIn("015_move_general_locations", versions)

    def test_legacy_addresses_are_imported_into_default_warehouse(self):
        """آدرس‌های قدیمی (فهرست تنظیمات + آدرس روی قطعه) بدون تکرار به «انبار اصلی» می‌آیند."""
        conn = FakeConnection()
        create_schema(conn)
        conn.raw.execute("INSERT INTO parts (val, quantity, type, part_code, storage_location) "
                         "VALUES ('10k', 1, 'Resistor', 'RES000000001', 'کشوی C3')")
        conn.raw.execute("INSERT INTO parts (val, quantity, type, part_code, storage_location) "
                         "VALUES ('22k', 1, 'Resistor', 'RES000000002', 'کشوی C3')")
        conn.commit()
        cursor = conn.cursor(dictionary=True)
        try:
            added = warehouse_core.import_legacy_addresses(cursor, ["کشوی A1", "کشوی C3", "  "])
            conn.commit()
            self.assertEqual(added, 2, "دو آدرس یکتا باید اضافه شود، تکراری نه")
            names = [row["name"] for row in warehouse_core.list_locations(cursor, 1)]
            self.assertIn("کشوی A1", names)
            self.assertIn("کشوی C3", names)
            # اجرای دوباره چیزی اضافه نمی‌کند و ترتیب موجود دست نمی‌خورد
            self.assertEqual(warehouse_core.import_legacy_addresses(cursor, ["کشوی A1"]), 0)
            self.assertEqual([row["name"] for row in warehouse_core.list_locations(cursor, 1)], names)
        finally:
            cursor.close()
            conn.close()

    def test_move_general_locations_migration_preserves_custom_addresses(self):
        import json
        conn = FakeConnection()
        create_schema(conn)
        legacy = {
            "General": {
                "locations": ["کشوی X1", "کشوی A1"],
                "usd_decimal_places": 4,
            }
        }
        conn.raw.execute("INSERT INTO app_config (`key`, `value`) VALUES (?, ?)",
                         ("component_config", json.dumps(legacy, ensure_ascii=False)))
        conn.raw.execute("INSERT INTO parts (val, quantity, type, part_code, storage_location) "
                         "VALUES ('10k', 1, 'Resistor', 'RES000000001', 'کشوی قطعه')")
        conn.commit()
        for _ in range(2):
            db_migrations._migration_015_move_general_locations(conn, is_mysql=False)
        names = [row[0] for row in conn.raw.execute(
            "SELECT name FROM warehouse_locations ORDER BY sort_order, id").fetchall()]
        self.assertEqual(names, ["کشوی X1", "کشوی A1", "کشوی قطعه"])
        stored = json.loads(conn.raw.execute(
            "SELECT value FROM app_config WHERE `key`='component_config'").fetchone()[0])
        self.assertNotIn("locations", stored["General"])
        self.assertEqual(stored["General"]["usd_decimal_places"], 4)
        self.assertEqual(conn.raw.execute(
            "SELECT storage_location FROM parts WHERE part_code='RES000000001'").fetchone()[0],
            "کشوی قطعه")
        conn.close()

    def test_migration_seeds_default_warehouse_with_locations(self):
        import json
        from server.core.config import DEFAULT_COMPONENT_CONFIG, legacy_component_config
        self.assertNotIn("locations", DEFAULT_COMPONENT_CONFIG["General"])
        conn = FakeConnection()
        create_schema(conn)
        conn.raw.execute("INSERT INTO app_config (`key`, `value`) VALUES (?, ?)",
                         ("component_config", json.dumps(legacy_component_config(), ensure_ascii=False)))
        conn.commit()
        for _ in range(2):
            db_migrations.run_migrations(conn, is_mysql=False)
        rows = conn.raw.execute("SELECT id, name, is_default FROM warehouses").fetchall()
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0][1], "انبار اصلی")
        self.assertEqual(int(rows[0][2]), 1)
        names = {row[0] for row in conn.raw.execute(
            "SELECT name FROM warehouse_locations").fetchall()}
        self.assertIn("کشوی A1", names)
        stored = json.loads(conn.raw.execute(
            "SELECT value FROM app_config WHERE `key`='component_config'").fetchone()[0])
        self.assertNotIn("locations", stored["General"])
        self.assertEqual(stored["General"]["usd_decimal_places"],
                         DEFAULT_COMPONENT_CONFIG["General"]["usd_decimal_places"])


class WarehouseFrontendTest(unittest.TestCase):
    """قفل ساختاری: صفحهٔ انبارها، تب‌ها و انتخاب انبار در فرم ورود."""

    def read(self, relative):
        return (ROOT / relative).read_text(encoding="utf-8")

    def test_warehouses_page_exists(self):
        source = self.read("static/js/admin/warehouses.js")
        self.assertIn("/warehouses", source)
        self.assertIn("آدرس", source)
        self.assertIn("انبار", source)

    def test_location_chips_can_be_dragged_renamed_and_deleted(self):
        source = self.read("static/js/admin/warehouses.js")
        # [۰.۱۹۶] قابلیت کشیدن از ماژول مشترک core/drag-sort.js می‌آید
        self.assertIn("locationDrag.props", source)
        self.assertIn("window.DragSort.useSortable", source)
        self.assertIn("locations/reorder", source)
        self.assertIn("grip-vertical", source)
        self.assertIn("pencil", source)
        self.assertIn("trash-2", source)

    def test_management_page_name_mentions_warehouses(self):
        self.assertIn("لیست‌ها و انبارها", self.read("static/js/core/main-application.js"))

    def test_management_page_has_tabs(self):
        source = self.read("static/js/admin/page.jsx")
        self.assertIn("انبارها", source)
        self.assertIn("دسته‌بندی", source)

    def test_entry_form_has_warehouse_selector(self):
        logic = self.read("static/js/entry/logic.js")
        page = self.read("static/js/entry/page.jsx")
        self.assertIn("warehouse_id", logic)
        self.assertIn("warehouseOptions", page)
        self.assertNotIn('globalConfig?.["General"]?.locations', logic,
                         "فرم ورود نباید دوباره از فهرست قدیمی General استفاده کند")

    def test_general_location_list_is_retired_from_category_editor(self):
        logic = self.read("static/js/admin/logic.js")
        self.assertNotIn("'locations': { label:", logic)
        self.assertIn("key !== 'General'", logic,
                      "دستهٔ General که فقط فهرست قدیمی آدرس داشت نباید پنل خالی بسازد")

    def test_index_and_compiled_are_in_sync(self):
        import subprocess
        self.assertIn("/static/js/admin/warehouses.js", self.read("index.html"))
        assets = self.read("requirements/offline-assets.txt")
        self.assertIn("static/compiled/admin/warehouses.js", assets)
        before = self.read("static/compiled/admin/warehouses.js")
        subprocess.run(["node", "installer/build_jsx.js"], cwd=str(ROOT),
                       check=True, capture_output=True, timeout=180)
        self.assertEqual(before, self.read("static/compiled/admin/warehouses.js"))


if __name__ == "__main__":
    unittest.main()
