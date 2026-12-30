# -*- coding: utf-8 -*-
"""
@file  Tester/test_product_stock.py
@brief انبار محصول (۰.۱۸۹): ثبت دستی «ورود محصول به انبار» با کد محصول + نمایش موجودی.

درخواست صاحب پروژه: «وقتی کد داره باید یک جایی بتونیم بهش ورود به انبار بزنیم دیگه» و
«موجودیشو از انبار بگیره و نشون بده».

قرارداد (همان چیزی که نرم‌افزارهای انبارداری دنیا می‌کنند):
۱. موجودی محصول فقط با ثبتِ دستیِ خود کاربر ساخته می‌شود؛ هیچ ورود خودکاری وجود ندارد.
۲. هر ورود یک «سند حرکت» می‌سازد (`product_moves`) و موجودی (`product_stock`) جمع همان سندهاست.
۳. فقط پروژه‌ای که کد دارد می‌تواند محصول به انبار بدهد.
۴. موجودی انبار قطعات (`parts.quantity`) با این کار دست نمی‌خورد.
۵. ردیف زیرپروژه در BOM موجودی واقعی همان محصول را نشان می‌دهد و کسری را می‌گوید.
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
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    FakeConnection = None
    create_schema = None
    db_migrations = None
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProductStockApiTest(FlowBase):
    """ورود محصول به انبار از راه API و اثرش روی موجودی و نمایش."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=100, price="1000").status_code, 200)
        self.part_id = self.get("/api/parts").get_json()[0]["id"]

    def make_project(self, name, code=None):
        return self.create_project(name, code=code).get_json()["id"]

    def stock_in(self, project_id, quantity, note="ثبت دستی"):
        return self.post(f"/api/projects/{project_id}/stock_in",
                         {"quantity": quantity, "note": note})

    def row(self, project_id):
        return next(p for p in self.get("/api/projects").get_json() if p["id"] == project_id)

    def test_receipt_increases_product_stock(self):
        pid = self.make_project("محصول آماده")
        response = self.stock_in(pid, 20)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.get_json().get("success"))
        self.assertEqual(response.get_json().get("stock_quantity"), 20)
        self.assertEqual(self.row(pid)["stock_quantity"], 20)

    def test_second_receipt_adds_up(self):
        pid = self.make_project("محصول آماده")
        self.assertEqual(self.stock_in(pid, 20).status_code, 200)
        self.assertEqual(self.stock_in(pid, 5).status_code, 200)
        self.assertEqual(self.row(pid)["stock_quantity"], 25)

    def test_receipt_writes_movement_log(self):
        pid = self.make_project("محصول آماده")
        self.stock_in(pid, 20, note="ساخت بچ اول")
        self.stock_in(pid, 5, note="ساخت بچ دوم")
        moves = self.get(f"/api/projects/{pid}/stock_moves").get_json()
        # جدیدترین سند اول برمی‌گردد (مثل بقیهٔ صفحه‌های سابقه)
        self.assertEqual([m["quantity"] for m in moves], [5, 20])
        self.assertEqual({m["kind"] for m in moves}, {"in"})
        self.assertEqual(moves[1]["note"], "ساخت بچ اول")

    def test_project_without_code_cannot_receive_stock(self):
        # پروژهٔ قدیمی بی‌کد: همان ردیفی که از نسخه‌های قبل در دیتابیس مانده است
        self.db.raw.execute("INSERT INTO projects (name) VALUES (?)", ("پروژهٔ قدیمی",))
        self.db.commit()
        pid = self.get("/api/projects").get_json()[0]["id"]
        response = self.stock_in(pid, 3)
        self.assertEqual(response.status_code, 400)
        self.assertIn("کد", response.get_json()["error"])
        self.assertEqual(self.row(pid)["stock_quantity"], 0)

    def test_invalid_quantity_is_rejected(self):
        pid = self.make_project("محصول آماده")
        for bad in (0, -3, "abc", 2.5, None):
            with self.subTest(quantity=bad):
                self.assertEqual(self.stock_in(pid, bad).status_code, 400)
        self.assertEqual(self.row(pid)["stock_quantity"], 0)

    def test_unknown_project_is_rejected(self):
        self.assertEqual(self.stock_in(999999, 5).status_code, 404)

    def test_stock_does_not_touch_parts_inventory(self):
        pid = self.make_project("محصول آماده")
        before = self.part_row(self.part_id)["quantity"]
        self.assertEqual(self.stock_in(pid, 20).status_code, 200)
        self.assertEqual(self.part_row(self.part_id)["quantity"], before)

    def test_details_expose_project_and_component_stock(self):
        child = self.make_project("برد کنترل")
        parent = self.make_project("محصول مادر")
        self.assertEqual(self.stock_in(child, 12).status_code, 200)
        self.assertEqual(self.post("/api/projects/save_details", {
            "project_id": parent,
            "bom": [{"part_id": self.part_id, "required_qty": 2}],
            "costs": [],
            "conversion_rate": 0,
            "part_profit": 0,
            "production_count": 1,
            "total_price_usd": 0,
            "total_count": 1,
            "components": [{"child_id": child, "quantity": 3}],
        }).status_code, 200)

        details = self.get(f"/api/projects/{parent}/details").get_json()
        self.assertEqual(details["project"]["stock_quantity"], 0)
        self.assertEqual(details["components"][0]["stock"], 12)
        self.assertEqual(details["components"][0]["quantity"], 3)

    def test_products_stock_endpoint_returns_coded_projects_only(self):
        coded = self.make_project("با کد")
        self.stock_in(coded, 7)
        self.db.raw.execute("INSERT INTO projects (name) VALUES (?)", ("بی‌کد",))
        self.db.commit()
        rows = self.get("/api/products/stock").get_json()
        self.assertEqual([r["project_id"] for r in rows], [coded])
        self.assertEqual(rows[0]["stock_quantity"], 7)
        self.assertTrue(rows[0]["code"])


class ProductStockSchemaTest(unittest.TestCase):
    """جدول‌های تازه و مهاجرت افزودنی."""

    def test_migration_is_registered(self):
        versions = [version for version, _ in db_migrations.MIGRATIONS]
        self.assertIn("008_product_stock", versions)

    def test_migration_creates_tables_and_is_idempotent(self):
        conn = FakeConnection()
        create_schema(conn)
        for _ in range(2):
            db_migrations.run_migrations(conn, is_mysql=False)
        names = {row[0] for row in conn.raw.execute(
            "SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
        self.assertIn("product_stock", names)
        self.assertIn("product_moves", names)


class ProductStockFrontendTest(unittest.TestCase):
    """قفل ساختاری: نمایش موجودی و دکمهٔ ورود محصول."""

    def read(self, relative):
        return (ROOT / relative).read_text(encoding="utf-8")

    def test_bom_component_row_shows_stock_and_shortage(self):
        source = self.read("static/js/projects/bom.js")
        self.assertIn("c.stock", source)
        self.assertIn("کسری", source)

    def test_stock_entry_ui_exists(self):
        source = self.read("static/js/projects/stock.js")
        self.assertIn("/stock_in", source)
        self.assertIn("ورود محصول", source)
        compiled = self.read("static/compiled/projects/stock.js")
        self.assertIn("stock_in", compiled)

    def test_index_loads_the_stock_script(self):
        # اگر اسکریپت در index.html ثبت نشود، React خطای #130 می‌دهد و کل صفحهٔ پروژه‌ها سفید می‌شود
        self.assertIn("/static/js/projects/stock.js", self.read("index.html"))

    def test_compiled_outputs_are_fresh(self):
        import subprocess
        snapshot = {
            name: self.read(name)
            for name in ("static/compiled/projects/stock.js",
                         "static/compiled/projects/list.js",
                         "static/compiled/projects/bom.js")
        }
        subprocess.run(["node", "installer/build_jsx.js"], cwd=str(ROOT),
                       check=True, capture_output=True, timeout=180)
        for name, before in snapshot.items():
            self.assertEqual(before, self.read(name), f"{name} قدیمی است؛ دوباره بسازید")


if __name__ == "__main__":
    unittest.main()
