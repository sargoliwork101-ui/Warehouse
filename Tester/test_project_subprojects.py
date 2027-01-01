# -*- coding: utf-8 -*-
"""
@file  Tester/test_project_subprojects.py
@brief زیرپروژه به‌عنوان یک ردیف در BOM پروژهٔ دیگر + جمع قیمت از خود پروژه (۰.۱۸۸).

درخواست صاحب پروژه: «ببین داخل پروژه گروهی وقتی که هر پروژه‌ای یک کد داشته باشه می‌تونیم اضافه‌ش
کنیم به BOM دیگه، درسته؟ فقط قیمتشو میاد از این پروژه می‌گیره».

قرارداد:
۱. هر پروژه می‌تواند چند زیرپروژه با تعداد داشته باشد (`project_components`).
۲. بهای هر عدد زیرپروژه از خود همان پروژه خوانده می‌شود (قطعات + هزینه‌های جانبی + زیرپروژه‌های
   خودش)، نه از جمع دوبارهٔ قطعاتش در پروژهٔ مادر.
۳. `GET /api/projects` علاوه بر `parts_usd_live` و `unit_cost_usd_live` مقدار
   `subprojects_usd_live` را هم می‌دهد و `unit_cost_usd_live` شامل زیرپروژه‌ها است.
۴. قواعد ایمنی: کد/شناسهٔ ناموجود، خودپروژه، تکرار در همان BOM و حلقه (A⊃B⊃A) پذیرفته نمی‌شوند.
۵. هیچ تغییری در موجودی انبار ایجاد نمی‌شود؛ زیرپروژه فقط قیمت را وارد می‌کند.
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
    FlowBase = object
    FakeConnection = None
    create_schema = None
    db_migrations = None
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class SubProjectRollupTest(FlowBase):
    """قیمت پروژهٔ مادر باید از خود زیرپروژه‌ها جمع شود."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=100, price="1000").status_code, 200)
        self.part_id = self.get("/api/parts").get_json()[0]["id"]

    def make(self, name):
        return self.create_project(name).get_json()["id"]

    def save_details(self, project_id, bom=(), costs=(), production=1, components=()):
        payload = {
            "project_id": project_id,
            "bom": [{"part_id": p, "required_qty": q} for p, q in bom],
            "costs": [{"description": "هزینهٔ جانبی", "cost": c} for c in costs],
            "conversion_rate": 0,
            "part_profit": 0,
            "total_price_usd": 0,
            "total_count": 1,
            "production_count": production,
            "components": [{"child_id": c, "quantity": q} for c, q in components],
        }
        return self.post("/api/projects/save_details", payload)

    def row(self, project_id):
        return next(p for p in self.get("/api/projects").get_json() if p["id"] == project_id)

    def test_parent_cost_includes_child_unit_cost(self):
        child = self.make("زیرپروژه")
        # ۱۰ عدد × (۱۰۰۰/۱۰۰۰۰۰) = ۰.۱ دلار + ۰.۴ جانبی = ۰.۵ دلار برای هر عدد زیرپروژه
        self.assertEqual(self.save_details(child, bom=[(self.part_id, 10)], costs=[0.4]).status_code, 200)
        child_row = self.row(child)
        self.assertAlmostEqual(float(child_row["unit_cost_usd_live"]), 0.5, places=6, msg=str(child_row))

        parent = self.make("پروژهٔ مادر")
        # ۵ عدد از همان قطعه = ۰.۰۵ + ۰.۲ جانبی + ۲ × ۰.۵ زیرپروژه = ۱.۲۵ دلار
        response = self.save_details(parent, bom=[(self.part_id, 5)], costs=[0.2],
                                    production=3, components=[(child, 2)])
        self.assertEqual(response.status_code, 200, response.get_json())

        row = self.row(parent)
        self.assertIn("subprojects_usd_live", row,
                      "پاسخ /api/projects باید هزینهٔ زیرپروژه‌ها را جدا بدهد")
        self.assertAlmostEqual(float(row["parts_usd_live"]), 0.05, places=6, msg=str(row))
        self.assertAlmostEqual(float(row["subprojects_usd_live"]), 1.0, places=6, msg=str(row))
        self.assertAlmostEqual(float(row["unit_cost_usd_live"]), 1.25, places=6, msg=str(row))
        self.assertAlmostEqual(float(row["total_price_usd_live"]), 3.75, places=6,
                               msg="جمع پارت = بهای هر عدد × تعداد تولید")

    def test_child_price_change_updates_parent_immediately(self):
        child = self.make("زیرپروژه")
        self.save_details(child, bom=[(self.part_id, 10)])
        parent = self.make("مادر")
        self.save_details(parent, components=[(child, 4)])
        self.assertAlmostEqual(float(self.row(parent)["unit_cost_usd_live"]), 0.4, places=6)

        # خرید گران‌تر همان قطعه: قیمت لحظه‌ای زیرپروژه دو برابر → مادر هم باید عوض شود
        self.assertEqual(self.add_part(id=self.part_id, qty=200, price="2000").status_code, 200)
        self.assertAlmostEqual(float(self.row(parent)["unit_cost_usd_live"]), 0.8, places=6,
                               msg="قیمت مادر باید با قیمت تازهٔ زیرپروژه به‌روز شود")

    def test_grandchild_is_rolled_up_too(self):
        leaf = self.make("برگ")
        self.save_details(leaf, bom=[(self.part_id, 10)])          # ۰.۱
        middle = self.make("میانی")
        self.save_details(middle, components=[(leaf, 3)])          # ۰.۳
        top = self.make("بالا")
        self.save_details(top, components=[(middle, 2), (leaf, 1)])  # ۰.۶ + ۰.۱ = ۰.۷
        self.assertAlmostEqual(float(self.row(top)["unit_cost_usd_live"]), 0.7, places=6,
                               msg=str(self.row(top)))

    def test_duplicate_component_in_same_payload_is_rejected(self):
        child = self.make("زیر")
        parent = self.make("مادر")
        response = self.save_details(parent, components=[(child, 1), (child, 2)])
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertIn("تکراری", (response.get_json() or {}).get("error", ""))

    def test_project_cannot_contain_itself(self):
        project = self.make("خودشیفته")
        response = self.save_details(project, components=[(project, 1)])
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertAlmostEqual(float(self.row(project)["unit_cost_usd_live"]), 0.0, places=6)

    def test_cycle_is_rejected(self):
        a = self.make("الف")
        b = self.make("ب")
        self.assertEqual(self.save_details(a, components=[(b, 1)]).status_code, 200)
        response = self.save_details(b, components=[(a, 1)])
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertIn("حلقه", (response.get_json() or {}).get("error", ""))

    def test_unknown_child_id_is_rejected(self):
        parent = self.make("مادر")
        response = self.save_details(parent, components=[(9999, 1)])
        self.assertEqual(response.status_code, 400, response.get_json())

    def test_quantity_must_be_positive(self):
        child = self.make("زیر")
        parent = self.make("مادر")
        self.assertEqual(self.save_details(parent, components=[(child, 0)]).status_code, 400)
        self.assertEqual(self.save_details(parent, components=[(child, -2)]).status_code, 400)

    def test_details_endpoint_returns_components_with_prices(self):
        child = self.make("زیرپروژه")
        self.save_details(child, bom=[(self.part_id, 10)], costs=[0.4])
        parent = self.make("مادر")
        self.save_details(parent, components=[(child, 2)])

        details = self.get(f"/api/projects/{parent}/details").get_json()
        self.assertIn("components", details, "جزئیات پروژه باید ردیف‌های زیرپروژه را بدهد")
        self.assertEqual(len(details["components"]), 1, str(details.get("components")))
        component = details["components"][0]
        self.assertEqual(component["child_id"], child)
        self.assertEqual(int(component["quantity"]), 2)
        self.assertTrue(component.get("code"), "کد زیرپروژه هم باید برگردد")
        self.assertAlmostEqual(float(component["unit_usd"]), 0.5, places=6, msg=str(component))

    def test_duplicate_preserves_subproject_links_and_live_cost(self):
        child = self.make("زیرپروژهٔ کپی")
        self.save_details(child, bom=[(self.part_id, 10)], costs=[0.4])
        parent = self.make("مادر کپی")
        self.save_details(parent, components=[(child, 2)])
        response = self.post(f"/api/projects/duplicate/{parent}", {})
        self.assertEqual(response.status_code, 200, response.get_json())
        copy = next(row for row in self.get("/api/projects").get_json()
                    if row["name"].endswith("Copy") and row["id"] != parent)
        details = self.get(f"/api/projects/{copy['id']}/details").get_json()
        self.assertEqual(len(details["components"]), 1, str(details.get("components")))
        self.assertEqual(details["components"][0]["child_id"], child)
        self.assertEqual(int(details["components"][0]["quantity"]), 2)
        self.assertAlmostEqual(float(self.row(copy["id"])["unit_cost_usd_live"]), 1.0, places=6)

    def test_bom_rows_are_untouched_by_components(self):
        child = self.make("زیر")
        parent = self.make("مادر")
        self.save_details(parent, bom=[(self.part_id, 7)])
        self.assertEqual(len(self.get(f"/api/projects/{parent}/details").get_json()["bom"]), 1)
        self.save_details(parent, bom=[(self.part_id, 7)], components=[(child, 1)])
        details = self.get(f"/api/projects/{parent}/details").get_json()
        self.assertEqual(len(details["bom"]), 1, "زیرپروژه نباید ردیف‌های BOM قطعات را عوض کند")
        self.assertEqual(len(details["components"]), 1)


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class SubProjectSchemaTest(unittest.TestCase):
    """مهاجرت و جدول زیرپروژه‌ها."""

    def test_migration_is_registered(self):
        versions = [version for version, _fn in db_migrations.MIGRATIONS]
        self.assertIn("007_project_components", versions,
                      "مهاجرت جدول زیرپروژه‌ها باید ثبت شود")

    def test_migration_creates_table_and_is_idempotent(self):
        db = FakeConnection()
        create_schema(db)
        db_migrations._migration_007_project_components(db, is_mysql=False)
        db_migrations._migration_007_project_components(db, is_mysql=False)
        db.raw.execute("INSERT INTO projects (name) VALUES ('والد')")
        db.raw.execute("INSERT INTO projects (name) VALUES ('فرزند')")
        db.commit()
        db.raw.execute("INSERT INTO project_components (project_id, child_id, quantity) VALUES (1, 2, 3)")
        db.commit()
        value = db.raw.execute("SELECT quantity FROM project_components WHERE project_id=1").fetchone()[0]
        self.assertEqual(int(value), 3)
        db.close()


class SubProjectFrontendTest(unittest.TestCase):
    """قفل ساختاری: ردیف زیرپروژه در جدول BOM، ارسال به سرور و خروجی تازه."""

    def read(self, *parts):
        return ROOT.joinpath(*parts).read_text(encoding='utf-8')

    def test_bom_page_shows_subproject_rows(self):
        bom = self.read('static', 'js', 'projects', 'bom.js')
        self.assertTrue('components' in bom, 'صفحهٔ BOM باید ردیف‌های زیرپروژه را رندر کند')
        self.assertTrue('زیرپروژه' in bom, 'برچسب «زیرپروژه» لازم است')

    def test_page_sends_components_on_save(self):
        logic = self.read('static', 'js', 'projects', 'logic.js')
        self.assertTrue('components' in logic, 'ذخیرهٔ پروژه باید زیرپروژه‌ها را بفرستد')
        self.assertTrue('child_id' in logic, 'قرارداد ارسال زیرپروژه: child_id و quantity')

    def test_compiled_outputs_are_fresh(self):
        compiled = self.read('static', 'compiled', 'projects', 'bom.js')
        self.assertTrue('components' in compiled,
                        'خروجی precompiled باید بازسازی شود (node installer/build_jsx.js)')


if __name__ == '__main__':
    unittest.main()
