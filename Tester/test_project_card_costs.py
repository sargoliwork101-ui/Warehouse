# -*- coding: utf-8 -*-
"""
@file  Tester/test_project_card_costs.py
@brief کارت پروژه باید دو هزینهٔ «یک عدد محصول» را جدا نشان دهد و تا نرسیدن نرخ دلار هیچ عدد تومانی نشان ندهد (۰.۱۸۶).

درخواست صاحب پروژه با اسکرین‌شات کارت‌ها: «به نظرم باید دوتا قسمت داشته باشیم روی هر کارت، یکی هزینه
قطعات و یکی هزینه کل تمام شده برای یک عدد محصول ... این اعداد رو باید همون اول که میزنم محاسبه کنی،
اگر منتظر قیمت دلاری باید یک پیام منتظر بمانید نشون بدی یا اینکه اون عدد رو کلا نشون ندی تا وقتی که
قیمت دلار آپدیت بشه و دوتا عدد نشون ندی». انتخاب خودش: گزینهٔ «الف» (دو خط دلاری + عدد تومانی)،
عدد بزرگ کارت «قیمت نهایی هر عدد»، و در حالت انتظار «هیچ عددی نشان نده».

قرارداد تازه:
۱. `GET /api/projects` دو عدد «یک عدد محصول» را هم می‌دهد: `parts_usd_live` (فقط قطعات) و
   `unit_cost_usd_live` (قطعات + هزینه‌های جانبی). هیچ‌کدام در تعداد تولید ضرب نمی‌شوند؛
   `total_price_usd_live` مثل قبل جمع پارت است.
۲. عدد بزرگ کارت «قیمت نهایی هر عدد» است (هم‌خوان با صفحهٔ پروژه)، نه جمع پارت.
۳. نرخ ساختگی ۱۰۰ حذف می‌شود؛ تا نرخ دلار واقعی نرسد، مبالغ تومانی با متن «در انتظار نرخ دلار…»
   جایگزین می‌شوند (بدون صفر، بدون عدد اشتباه و بدون دو عدد پشت سر هم).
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
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = object
    DEPS_OK = False

PART = {"val": "10k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
        "date": "2026-12-09", "qty": 100, "price": "1000", "reason": "خرید اولیه",
        "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin",
        "usd_rate": "100000"}

WAITING_TEXT = "در انتظار نرخ دلار"


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProjectCardCostsTest(FlowBase):
    """سرور باید هزینهٔ قطعات و هزینهٔ تمام‌شدهٔ «یک عدد» را جدا بدهد."""

    def make_project(self, name="برد کنترل"):
        response = self.post("/api/projects/save", {"name": name, "description": "تست"})
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()["id"]

    def part(self):
        self.post("/api/save", dict(PART))
        return self.get("/api/parts").get_json()[0]

    def project_row(self, project_id):
        return next(p for p in self.get("/api/projects").get_json() if p["id"] == project_id)

    def save_details(self, project_id, part_id, qty=10, cost=0.0, production_count=1):
        payload = {
            "project_id": project_id,
            "bom": [{"part_id": part_id, "required_qty": qty}],
            "costs": ([{"description": "هزینهٔ جانبی", "cost": cost}] if cost else []),
            "conversion_rate": 0,
            "part_profit": 0,
            "total_price_usd": 0,
            "total_count": qty * production_count,
            "production_count": production_count,
        }
        response = self.post("/api/projects/save_details", payload)
        self.assertEqual(response.status_code, 200, response.get_json())

    def test_server_returns_parts_cost_and_total_cost_for_one_unit(self):
        part = self.part()
        project_id = self.make_project()
        # ۱۰ عدد × (۱۰۰۰ / ۱۰۰۰۰۰) = ۰.۱ دلار قطعات؛ + ۱.۵ هزینهٔ جانبی = ۱.۶ دلار تمام‌شده
        self.save_details(project_id, part["id"], qty=10, cost=1.5, production_count=3)

        row = self.project_row(project_id)
        self.assertIn("parts_usd_live", row,
                      "پاسخ /api/projects باید هزینهٔ قطعات هر عدد را داشته باشد (parts_usd_live)")
        self.assertIn("unit_cost_usd_live", row,
                      "پاسخ /api/projects باید هزینهٔ تمام‌شدهٔ هر عدد را داشته باشد (unit_cost_usd_live)")
        self.assertAlmostEqual(float(row["parts_usd_live"]), 0.1, places=6, msg=str(row))
        self.assertAlmostEqual(float(row["unit_cost_usd_live"]), 1.6, places=6, msg=str(row))
        # جمع پارت برای سازگاری با قبل می‌ماند: ۱.۶ × ۳
        self.assertAlmostEqual(float(row["total_price_usd_live"]), 4.8, places=6, msg=str(row))

    def test_unit_costs_do_not_multiply_by_production_count(self):
        part = self.part()
        single = self.make_project("یک عددی")
        batch = self.make_project("پنج عددی")
        self.save_details(single, part["id"], qty=10, cost=0.4, production_count=1)
        self.save_details(batch, part["id"], qty=10, cost=0.4, production_count=5)

        one, many = self.project_row(single), self.project_row(batch)
        self.assertAlmostEqual(float(one["parts_usd_live"]), float(many["parts_usd_live"]), places=6,
                               msg="هزینهٔ قطعات «یک عدد» نباید در تعداد تولید ضرب شود")
        self.assertAlmostEqual(float(one["unit_cost_usd_live"]), float(many["unit_cost_usd_live"]), places=6,
                               msg="هزینهٔ تمام‌شدهٔ «یک عدد» نباید در تعداد تولید ضرب شود")
        self.assertAlmostEqual(float(many["total_price_usd_live"]), float(one["total_price_usd_live"]) * 5, places=6,
                               msg="جمع پارت باید ۵ برابر حالت یک عددی باشد")

    def test_parts_cost_follows_the_new_purchase_price(self):
        part = self.part()
        project_id = self.make_project()
        self.save_details(project_id, part["id"], qty=10, cost=0.0, production_count=1)
        self.assertAlmostEqual(float(self.project_row(project_id)["parts_usd_live"]), 0.1, places=6)

        self.assertEqual(self.post("/api/save", dict(PART, id=part["id"], qty=200, price="2000")).status_code, 200)
        row = self.project_row(project_id)
        self.assertAlmostEqual(float(row["parts_usd_live"]), 0.2, places=6,
                               msg="هزینهٔ قطعات باید با قیمت تازهٔ قطعه به‌روز شود")
        self.assertAlmostEqual(float(row["unit_cost_usd_live"]), 0.2, places=6)

    def test_project_without_bom_reports_zero_costs(self):
        row = self.project_row(self.make_project("خالی"))
        self.assertEqual(float(row["parts_usd_live"]), 0.0)
        self.assertEqual(float(row["unit_cost_usd_live"]), 0.0)


class ProjectCardCostFrontendTest(unittest.TestCase):
    """قفل ساختاری: کارت دو بخش هزینه، عدد بزرگ «هر عدد»، و حالت «در انتظار نرخ دلار»."""

    def read(self, *parts):
        return (ROOT.joinpath(*parts)).read_text(encoding='utf-8')

    def test_card_shows_two_cost_sections(self):
        code = self.read('static', 'js', 'projects', 'list.js')
        self.assertTrue('parts_usd_live' in code, 'کارت باید هزینهٔ قطعات را از سرور بخواند')
        self.assertTrue('unit_cost_usd_live' in code, 'کارت باید هزینهٔ تمام‌شده را از سرور بخواند')
        self.assertTrue('قطعات (یک عدد)' in code, 'برچسب بخش «هزینهٔ قطعات» لازم است')
        self.assertTrue('تمام‌شده (یک عدد)' in code, 'برچسب بخش «هزینهٔ کل تمام‌شده» لازم است')
        self.assertTrue('(Base: $' not in code, 'خط قدیمی (Base: $…) باید جای خود را به دو بخش هزینه بدهد')

    def test_card_headline_is_final_price_per_unit(self):
        code = self.read('static', 'js', 'projects', 'list.js')
        self.assertTrue('finalUnitToman' in code, 'عدد بزرگ کارت باید قیمت نهایی «هر عدد» باشد')
        self.assertTrue('Math.round(finalUnitToman)' in code, 'عدد بزرگ کارت باید از finalUnitToman ساخته شود')
        self.assertTrue('* prodCount' not in code, 'قیمت هر عدد نباید در تعداد تولید ضرب شود')
        # مبلغ لحظه‌ای سرور همچنان پشتیبان است (اگر سرور قدیمی باشد)
        self.assertTrue('total_price_usd_live' in code, 'پشتیبان مبلغ لحظه‌ای سرور لازم است')

    def test_no_number_before_the_usd_rate_arrives(self):
        code = self.read('static', 'js', 'projects', 'list.js')
        self.assertTrue(WAITING_TEXT in code, 'در حالت انتظار باید متن «در انتظار نرخ دلار…» نشان داده شود')
        self.assertTrue('rateReady' in code, 'نمایش مبلغ تومانی باید به آماده‌بودن نرخ دلار گره بخورد')
        self.assertTrue('finalUnitToman != null' in code, 'تا نرسیدن نرخ، جای عدد تومانی باید خالی/متن باشد')
        # آیکون lucide داخل بلوک شرطی ممنوع است: createIcons تگ <i> را با <svg> عوض می‌کند و
        # React هنگام جایگزینی بلوک خطای «node to be removed is not a child of this node» می‌دهد.
        for path in (('static', 'js', 'projects', 'list.js'), ('static', 'js', 'projects', 'bom.js')):
            source = self.read(*path)
            starts = [i for i in range(len(source)) if source.startswith(WAITING_TEXT, i)]
            self.assertTrue(starts, f'متن انتظار نرخ در {path[-7:]} پیدا نشد')
            for start in starts:
                self.assertTrue('data-lucide' not in source[max(0, start - 220):start],
                                f'بلوک «در انتظار نرخ دلار» در {path[-7:]} نباید آیکون data-lucide داشته باشد')

    def test_fake_default_rate_is_gone(self):
        logic = self.read('static', 'js', 'projects', 'logic.js')
        self.assertTrue('useState(100)' not in logic, 'نرخ ساختگی ۱۰۰ باید حذف شود')
        self.assertTrue('baseLiveUsdRate > 0' in logic,
                        'نرخ باید از مقدار واقعی (دلار روز یا نرخ ذخیره‌شدهٔ مرورگر) بیاید')
        self.assertTrue('lastUsd && lastUsd.price' in logic,
                        'آخرین نرخ واقعی ذخیره‌شده در مرورگر باید مبنای نمایش باشد، نه عدد ساختگی')

    def test_project_page_waits_for_rate_too(self):
        bom = self.read('static', 'js', 'projects', 'bom.js')
        self.assertTrue(WAITING_TEXT in bom,
                        'صفحهٔ پروژه هم تا نرسیدن نرخ نباید عدد تومانی صفر نشان دهد')
        self.assertTrue('rateReady' in bom, 'شرط آماده‌بودن نرخ در صفحهٔ پروژه لازم است')

    def test_compiled_outputs_are_fresh(self):
        compiled_list = self.read('static', 'compiled', 'projects', 'list.js')
        self.assertTrue('parts_usd_live' in compiled_list,
                        'خروجی precompiled پروژه‌ها باید بازسازی شود (node installer/build_jsx.js)')
        # متن فارسی در خروجی precompiled به \uXXXX تبدیل می‌شود؛ پس نشانهٔ ASCII بررسی می‌شود.
        self.assertTrue('unit_cost_usd_live' in compiled_list, 'هزینهٔ هر عدد باید در خروجی هم باشد')
        self.assertTrue('rateReady' in compiled_list, 'شرط انتظار نرخ باید در خروجی هم باشد')


if __name__ == '__main__':
    unittest.main()
