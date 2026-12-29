# -*- coding: utf-8 -*-
"""
@file  Tester/test_project_card_price.py
@brief قیمت روی کارت پروژه باید لحظه‌ای از سرور بیاید، نه «عکسِ آخرین ذخیره» (۰.۱۸۵).

گزارش صاحب پروژه با اسکرین‌شات کارت‌های پروژه: «چرا قیمت نمایش داده شده روی هر کارت با
قیمت نهایی تمام شده هر پروژه متفاوته؟ آپدیت نمیشه؟ میره جای دیگشو میخونه...»

علت واقعی (قانون ۷): کارت پروژه `projects.total_price_usd` را نشان می‌داد؛ این عدد فقط در
`POST /api/projects/save_details` نوشته می‌شود (عکس لحظهٔ ذخیره). ولی داخل پروژه، مبلغ نهایی
لحظه‌ای از قیمت فعلی قطعات (`parts.toman_price / parts.usd_rate`) + هزینه‌های جانبی
(`project_costs`) × نرخ دلار روز × درصد تبدیل × درصد سود حساب می‌شود. پس با هر خرید جدید یا
تغییر قیمت قطعه، کارت عقب می‌ماند. تعداد تولید (`production_count`) هم ذخیره نمی‌شد و هر بار
با ۱ باز می‌شد، پس امکان هم‌خوان‌کردن کارت با صفحه نبود.

قرارداد تازه: `GET /api/projects` علاوه بر عکس ذخیره‌شده، مبلغ لحظه‌ای را هم می‌دهد
(`total_price_usd_live`) و کارت همان را نشان می‌دهد؛ `production_count` هم در ذخیره نگه داشته
می‌شود و با مهاجرت افزودنی برای پروژه‌های قدیمی از `total_parts_count` بازسازی می‌شود.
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

PART = {"val": "10k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
        "date": "2026-12-09", "qty": 100, "price": "1000", "reason": "خرید اولیه",
        "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin",
        "usd_rate": "100000"}


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProjectCardLivePriceTest(FlowBase):
    """کارت پروژه باید همان عدد لحظه‌ای صفحهٔ پروژه را نشان دهد."""

    def make_project(self, name="برد کنترل"):
        response = self.post("/api/projects/save", {"name": name, "description": "تست"})
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()["id"]

    def parts(self):
        return self.get("/api/parts").get_json()

    def project_row(self, project_id):
        return next(p for p in self.get("/api/projects").get_json() if p["id"] == project_id)

    def save_details(self, project_id, part_id, qty=10, cost=0.0, production_count=1, snapshot=0.0):
        payload = {
            "project_id": project_id,
            "bom": [{"part_id": part_id, "required_qty": qty}],
            "costs": ([{"description": "هزینهٔ جانبی", "cost": cost}] if cost else []),
            "conversion_rate": 0,
            "part_profit": 0,
            "total_price_usd": snapshot,
            "total_count": qty * production_count,
            "production_count": production_count,
        }
        response = self.post("/api/projects/save_details", payload)
        self.assertEqual(response.status_code, 200, response.get_json())

    def test_live_price_follows_the_new_part_price(self):
        self.post("/api/save", dict(PART))
        part = self.parts()[0]
        project_id = self.make_project()
        # عکسِ ذخیره‌شده با قیمت قدیمی (۱۰۰۰ تومان) و ۱۰ عدد = ۰.۱ دلار در هر پارت × ۲
        self.save_details(project_id, part["id"], qty=10, production_count=2, snapshot=0.2)

        # خرید جدید همان قطعه با قیمت دو برابر
        self.assertEqual(self.post("/api/save", dict(PART, id=part["id"], qty=200, price="2000")).status_code, 200)

        row = self.project_row(project_id)
        self.assertIn("total_price_usd_live", row,
                      "پاسخ /api/projects باید مبلغ لحظه‌ای (total_price_usd_live) را داشته باشد")
        # (۲۰۰۰/۱۰۰۰۰۰) × ۱۰ = ۰.۲ دلار در هر پارت؛ × ۲ پارت = ۰.۴
        self.assertAlmostEqual(float(row["total_price_usd_live"]), 0.4, places=6,
                               msg=f"مبلغ لحظه‌ای با قیمت تازه خوانده نشد: {row}")
        self.assertAlmostEqual(float(row["total_price_usd"]), 0.2, places=6,
                               msg="عکس ذخیره‌شده نباید عوض شود (برای مقایسه/تاریخچه می‌ماند)")

    def test_live_price_includes_side_costs_and_production_count(self):
        self.post("/api/save", dict(PART))
        part = self.parts()[0]
        project_id = self.make_project("پروژهٔ سه‌تایی")
        self.save_details(project_id, part["id"], qty=10, cost=1.5, production_count=3, snapshot=99.0)
        row = self.project_row(project_id)
        # (۱۰۰۰/۱۰۰۰۰۰ × ۱۰ = ۰.۱) + ۱.۵ = ۱.۶ دلار در هر دستگاه؛ × ۳ = ۴.۸
        self.assertAlmostEqual(float(row["total_price_usd_live"]), 4.8, places=6, msg=str(row))
        self.assertEqual(int(row.get("production_count") or 0), 3,
                         "تعداد تولید باید ذخیره و در فهرست برگردد")

    def test_production_count_defaults_to_one_without_it(self):
        self.post("/api/save", dict(PART))
        part = self.parts()[0]
        project_id = self.make_project()
        payload = {
            "project_id": project_id,
            "bom": [{"part_id": part["id"], "required_qty": 5}],
            "costs": [],
            "conversion_rate": 0, "part_profit": 0,
            "total_price_usd": 0, "total_count": 5,
        }
        self.assertEqual(self.post("/api/projects/save_details", payload).status_code, 200)
        row = self.project_row(project_id)
        self.assertEqual(int(row.get("production_count") or 0), 1)
        self.assertAlmostEqual(float(row["total_price_usd_live"]), (1000 / 100000) * 5, places=6)

    def test_project_without_bom_reports_zero_live_price(self):
        project_id = self.make_project("خالی")
        row = self.project_row(project_id)
        self.assertEqual(float(row["total_price_usd_live"]), 0.0)


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProductionCountMigrationTest(unittest.TestCase):
    """مهاجرت افزودنی: ستون production_count و بازسازی مقدار پروژه‌های قدیمی."""

    def setUp(self):
        self.db = FakeConnection()
        create_schema(self.db)

    def tearDown(self):
        self.db.close()

    def test_migration_is_registered(self):
        versions = [version for version, _fn in db_migrations.MIGRATIONS]
        self.assertIn("005_projects_production_count", versions,
                      "مهاجرت ستون production_count باید در فهرست مهاجرت‌ها ثبت شود")

    def test_migration_backfills_legacy_production_count(self):
        raw = self.db.raw
        raw.execute("INSERT INTO projects (name, total_price_usd, total_parts_count) VALUES ('قدیمی', 12.0, 40)")
        project_id = raw.execute("SELECT id FROM projects WHERE name='قدیمی'").fetchone()[0]
        raw.execute("INSERT INTO parts (val, quantity, toman_price, usd_rate) VALUES ('10k', 100, 1000, 100000)")
        part_id = raw.execute("SELECT id FROM parts WHERE val='10k'").fetchone()[0]
        # ۱۰ عدد در هر دستگاه، ۴۰ قطعه در کل → تعداد تولید باید ۴ شود
        raw.execute("INSERT INTO project_bom (project_id, part_id, quantity, sort_order) VALUES (?, ?, 10, 0)",
                    (project_id, part_id))
        self.db.commit()
        db_migrations._migration_005_projects_production_count(self.db, is_mysql=False)
        self.db.commit()
        value = raw.execute("SELECT production_count FROM projects WHERE id=?", (project_id,)).fetchone()[0]
        self.assertEqual(int(value or 0), 4, "تعداد تولید پروژهٔ قدیمی باید از total_parts_count بازسازی شود")


class ProjectCardFrontendTest(unittest.TestCase):
    """کارت باید مبلغ لحظه‌ای را نشان دهد و صفحهٔ پروژه تعداد تولید را نگه دارد."""

    def test_card_uses_live_price_from_server(self):
        # [۰.۱۸۶] کارت حالا دو عدد «یک عدد محصول» را از سرور می‌خواند (parts / unit_cost) و
        # جمع پارت لحظه‌ای (total_price_usd_live) پشتیبان محاسبه است؛ عکس ذخیره‌شده مبنای نمایش نیست.
        code = (ROOT / 'static' / 'js' / 'projects' / 'list.js').read_text(encoding='utf-8')
        self.assertIn('total_price_usd_live', code, 'کارت پروژه باید مبلغ لحظه‌ای سرور را بخواند')
        block = code[code.index('const batchUsd'):code.index('const batchUsd') + 400]
        self.assertIn('total_price_usd_live', block, 'مبنای کارت باید مبلغ لحظه‌ای باشد')
        self.assertIn('unit_cost_usd_live', block, 'هزینهٔ تمام‌شدهٔ هر عدد هم باید از سرور بیاید')

    def test_project_page_sends_and_restores_production_count(self):
        logic = (ROOT / 'static' / 'js' / 'projects' / 'logic.js').read_text(encoding='utf-8')
        self.assertIn('production_count: productionCount', logic,
                      'ذخیرهٔ جزئیات پروژه باید تعداد تولید را بفرستد')
        self.assertIn('data.project.production_count', logic,
                      'باز کردن پروژه باید تعداد تولید ذخیره‌شده را برگرداند')
        reopen = logic[logic.index('data.project.production_count') - 120:logic.index('data.project.production_count') + 90]
        self.assertIn('setProductionCount(', reopen,
                      'مقدار برگشتی باید در setProductionCount استفاده شود')

    def test_server_returns_live_price_and_production_count(self):
        routes = (ROOT / 'server' / 'routes' / 'routes_projects.py').read_text(encoding='utf-8')
        self.assertIn('total_price_usd_live', routes)
        self.assertIn('production_count', routes)

    def test_compiled_outputs_are_fresh(self):
        compiled_list = (ROOT / 'static' / 'compiled' / 'projects' / 'list.js').read_text(encoding='utf-8')
        self.assertIn('total_price_usd_live', compiled_list,
                      'خروجی precompiled پروژه‌ها باید بازسازی شود (node installer/build_jsx.js)')


if __name__ == '__main__':
    unittest.main()
