# -*- coding: utf-8 -*-
"""
@file  Tester/test_product_stock_warehouse.py
@brief فاز ۲ (۰.۱۹۸): موجودی هر محصول هم مثل قطعه، در هر انبار جدا شمرده می‌شود.

درخواست صاحب پروژه: «فاز ۲ رو بگو می‌خوای چیکار کنی» و بعد «انجام بده».

قرارداد این مرحله (قانون ۱۶):
۱. موجودی محصول در `product_stock_warehouse` به تفکیک انبار نگه داشته می‌شود.
۲. عدد کل (`product_stock.quantity`) همیشه جمع همان انبارهاست؛ دستی نوشته نمی‌شود.
۳. هر ورود محصول یک سند در `product_moves` می‌گذارد و انبار همان سند را دارد.
۴. مهاجرت ۰.۱۹۸ موجودی قبلی را با سند `opening` به «انبار اصلی» می‌برد و هیچ عددی را پاک نمی‌کند.
۵. هیچ موجودی خودکاری ساخته نمی‌شود و موجودی انبار قطعات دست نمی‌خورد.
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
    from server.core import product_stock
    from server.core import warehouses as warehouse_core
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    FakeConnection = None
    create_schema = None
    db_migrations = None
    product_stock = None
    warehouse_core = None
    DEPS_OK = False


def build_db():
    """دیتابیس ساختگی با اسکیمای کامل و یک انبار پیش‌فرض."""
    conn = FakeConnection()
    create_schema(conn)
    cursor = conn.cursor(dictionary=True)
    try:
        warehouse_core.ensure_default_warehouse(cursor)
    finally:
        cursor.close()
    conn.commit()
    return conn


def make_project_row(conn, name="محصول آزمایشی", code="PRD000000001"):
    conn.raw.execute(
        "INSERT INTO projects (name, code) VALUES (?, ?)", (name, code)
    )
    conn.commit()
    return int(conn.raw.execute("SELECT id FROM projects WHERE code=?", (code,)).fetchone()[0])


def make_warehouse(conn, name="شعبه"):
    conn.raw.execute("INSERT INTO warehouses (name, is_default) VALUES (?, 0)", (name,))
    conn.commit()
    return int(conn.raw.execute("SELECT id FROM warehouses WHERE name=?", (name,)).fetchone()[0])


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProductWarehouseStockUnitTest(unittest.TestCase):
    """منطق خالص انبار محصول: تفکیک، جمع کل و تراز افتتاحیه."""

    def setUp(self):
        self.conn = build_db()
        self.cursor = self.conn.cursor(dictionary=True)
        self.default_id = warehouse_core.ensure_default_warehouse(self.cursor)
        self.shop_id = make_warehouse(self.conn)
        self.project_id = make_project_row(self.conn)

    def tearDown(self):
        self.cursor.close()
        self.conn.close()

    def receive(self, quantity, warehouse_id=None, note=""):
        result, error, status = product_stock.add_receipt(
            self.cursor, self.project_id, quantity, note, "admin", warehouse_id=warehouse_id
        )
        self.assertIsNone(error, error)
        self.conn.commit()
        return result

    def test_receipt_lands_only_in_the_chosen_warehouse(self):
        body = self.receive(7, warehouse_id=self.shop_id)
        self.assertEqual(body["warehouse_quantity"], 7)
        self.assertEqual(product_stock.warehouse_quantity(self.cursor, self.project_id, self.shop_id), 7)
        self.assertEqual(product_stock.warehouse_quantity(self.cursor, self.project_id, self.default_id), 0)

    def test_total_is_the_sum_of_warehouses(self):
        self.receive(7, warehouse_id=self.shop_id)
        self.receive(4, warehouse_id=self.default_id)
        self.assertEqual(product_stock.total_in_warehouses(self.cursor, self.project_id), 11)
        self.cursor.execute("SELECT quantity FROM product_stock WHERE project_id=%s", (self.project_id,))
        row = self.cursor.fetchone()
        self.assertEqual(int(row["quantity"]), 11, "عدد کل باید جمع انبارها باشد، نه عدد دستی")

    def test_receipt_without_warehouse_uses_default(self):
        body = self.receive(3)
        self.assertEqual(body["warehouse_id"], self.default_id)
        self.assertEqual(product_stock.warehouse_quantity(self.cursor, self.project_id, self.default_id), 3)

    def test_every_receipt_writes_a_document_with_its_warehouse(self):
        self.receive(2, warehouse_id=self.shop_id)
        self.receive(5)
        moves = product_stock.list_moves(self.cursor, self.project_id)
        self.assertEqual(len(moves), 2)
        self.assertEqual(sorted(m["warehouse_id"] for m in moves), sorted([self.shop_id, self.default_id]))
        self.assertTrue(all(m["warehouse_name"] for m in moves), "نام انبار باید در سابقه دیده شود")

    def test_breakdown_lists_every_warehouse_including_zero(self):
        self.receive(9, warehouse_id=self.shop_id)
        data = product_stock.breakdown(self.cursor, self.project_id)
        self.assertEqual(data["total"], 9)
        by_id = {w["id"]: w["quantity"] for w in data["warehouses"]}
        self.assertEqual(by_id[self.shop_id], 9)
        self.assertEqual(by_id[self.default_id], 0)
        self.assertTrue(data["warehouses"][0]["is_default"], "انبار پیش‌فرض اول فهرست می‌آید")

    def test_project_without_code_gets_no_stock(self):
        self.conn.raw.execute("INSERT INTO projects (name) VALUES ('بدون کد')")
        self.conn.commit()
        pid = int(self.conn.raw.execute("SELECT id FROM projects WHERE name='بدون کد'").fetchone()[0])
        result, error, status = product_stock.add_receipt(self.cursor, pid, 5, "", "admin")
        self.assertIsNone(result)
        self.assertEqual(status, 400)
        self.assertIn("کد محصول", error)
        self.assertEqual(product_stock.total_in_warehouses(self.cursor, pid), 0)

    def test_no_stock_is_created_without_a_receipt(self):
        self.assertEqual(product_stock.total_in_warehouses(self.cursor, self.project_id), 0)
        self.cursor.execute("SELECT COUNT(*) AS total FROM product_moves")
        self.assertEqual(int(self.cursor.fetchone()["total"]), 0)


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProductWarehouseMigrationTest(unittest.TestCase):
    """مهاجرت ۰.۱۹۸: موجودی قبلی محصول با سند به انبار اصلی می‌رود."""

    def setUp(self):
        self.conn = build_db()
        self.cursor = self.conn.cursor(dictionary=True)
        self.default_id = warehouse_core.ensure_default_warehouse(self.cursor)
        self.project_id = make_project_row(self.conn, code="MIG000000001")

    def tearDown(self):
        self.cursor.close()
        self.conn.close()

    def test_migration_is_registered(self):
        names = [name for name, _ in db_migrations.MIGRATIONS]
        self.assertIn("013_product_stock_warehouse", names)
        self.assertEqual(names[-1], "015_move_general_locations", "مهاجرت انتقال آدرس‌های General باید آخرین باشد")

    def test_old_total_moves_into_main_warehouse_with_document(self):
        # حالت نسخهٔ قبل: فقط عدد کل، بدون هیچ ردیف انبار
        self.conn.raw.execute(
            "INSERT INTO product_stock (project_id, quantity) VALUES (?, 12)", (self.project_id,)
        )
        self.conn.commit()
        moved = product_stock.opening_balances(self.cursor, "2026-12-30 10:00:00")
        self.conn.commit()
        self.assertEqual(moved, 1)
        self.assertEqual(product_stock.warehouse_quantity(self.cursor, self.project_id, self.default_id), 12)
        moves = product_stock.list_moves(self.cursor, self.project_id)
        self.assertEqual(moves[0]["kind"], "opening")
        self.assertEqual(moves[0]["quantity"], 12)

    def test_migration_is_idempotent(self):
        self.conn.raw.execute(
            "INSERT INTO product_stock (project_id, quantity) VALUES (?, 4)", (self.project_id,)
        )
        self.conn.commit()
        self.assertEqual(product_stock.opening_balances(self.cursor, ""), 1)
        self.conn.commit()
        self.assertEqual(product_stock.opening_balances(self.cursor, ""), 0, "اجرای دوباره نباید عدد بسازد")
        self.assertEqual(product_stock.total_in_warehouses(self.cursor, self.project_id), 4)

    def test_zero_rows_are_left_alone(self):
        self.conn.raw.execute(
            "INSERT INTO product_stock (project_id, quantity) VALUES (?, 0)", (self.project_id,)
        )
        self.conn.commit()
        self.assertEqual(product_stock.opening_balances(self.cursor, ""), 0)
        self.assertEqual(product_stock.list_moves(self.cursor, self.project_id), [])


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProductWarehouseApiTest(FlowBase):
    """رفتار واقعی API: ثبت ورود در انبار انتخاب‌شده و پاپ‌آپ تفکیک."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=10, price="1000").status_code, 200)
        self.project_id = self.create_project("محصول فاز دو", code="PRD000000002").get_json()["id"]
        warehouses = self.get("/api/warehouses").get_json()
        self.default_id = next(w["id"] for w in warehouses if w["is_default"])
        self.assertEqual(self.post("/api/warehouses/save", {"name": "شعبه", "is_active": 1}).status_code, 200)
        self.shop_id = next(w["id"] for w in self.get("/api/warehouses").get_json() if w["name"] == "شعبه")

    def receive(self, quantity, warehouse_id=None):
        return self.post(f"/api/projects/{self.project_id}/stock_in",
                         {"quantity": quantity, "warehouse_id": warehouse_id})

    def test_entry_lands_only_in_chosen_warehouse(self):
        response = self.receive(6, self.shop_id)
        self.assertEqual(response.status_code, 200, response.get_json())
        body = response.get_json()
        self.assertEqual(body["warehouse"]["id"], self.shop_id)
        self.assertEqual(body["warehouse_quantity"], 6)
        self.assertEqual(body["stock_quantity"], 6, "عدد کل = جمع انبارها")
        data = self.get(f"/api/projects/{self.project_id}/stock_breakdown").get_json()
        by_id = {w["id"]: w["quantity"] for w in data["warehouses"]}
        self.assertEqual(by_id[self.shop_id], 6)
        self.assertEqual(by_id[self.default_id], 0)

    def test_total_in_project_list_is_the_sum(self):
        self.receive(6, self.shop_id)
        self.receive(2, self.default_id)
        row = next(p for p in self.get("/api/projects").get_json() if p["id"] == self.project_id)
        self.assertEqual(row["stock_quantity"], 8)

    def test_unknown_warehouse_is_refused_and_changes_nothing(self):
        response = self.receive(6, 9999)
        self.assertEqual(response.status_code, 404, response.get_json())
        self.assertEqual(sum(w["quantity"] for w in
                             self.get(f"/api/projects/{self.project_id}/stock_breakdown").get_json()["warehouses"]), 0)

    def test_breakdown_of_unknown_project_is_404(self):
        self.assertEqual(self.get("/api/projects/9999/stock_breakdown").status_code, 404)


class ProductWarehouseStructureTest(unittest.TestCase):
    """قفل ساختاری: اسکیمای تازه، ثبت آفلاین و کارت تفکیک در صفحهٔ پروژه‌ها."""

    def read(self, relative):
        return (ROOT / relative).read_text(encoding="utf-8")

    def test_schema_has_the_warehouse_table_and_column(self):
        schema = self.read("server/core/database.py")
        self.assertIn("product_stock_warehouse", schema)
        self.assertIn("uniq_product_warehouse", schema)
        self.assertIn("warehouse_id INT", schema)

    def test_migration_creates_table_and_moves_old_numbers(self):
        source = self.read("server/core/db_migrations.py")
        self.assertIn("def _migration_013_product_stock_warehouse", source)
        self.assertIn('ensure_column_safe(conn, "product_moves", "warehouse_id"', source)
        self.assertIn("product_opening_balances", source)

    def test_project_card_opens_warehouse_breakdown(self):
        listing = self.read("static/js/projects/list.js")
        self.assertIn("stock_breakdown", listing)
        self.assertIn("StockBreakdown", listing)

    def test_entry_page_row_uses_the_same_breakdown(self):
        entry = self.read("static/js/entry/project-receive.js")
        self.assertIn("stock_breakdown", entry)

    def test_offline_assets_are_unchanged_and_new_route_is_registered(self):
        offline = self.read("requirements/offline-assets.txt")
        self.assertIn("static/compiled/core/stock-breakdown.js", offline)
        routes = self.read("server/routes/routes_projects.py")
        self.assertIn("/api/projects/<int:project_id>/stock_breakdown", routes)


if __name__ == "__main__":
    unittest.main()
