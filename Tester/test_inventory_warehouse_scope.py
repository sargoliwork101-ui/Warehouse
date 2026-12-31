# -*- coding: utf-8 -*-
"""
@file  Tester/test_inventory_warehouse_scope.py
@brief ۰.۲۰۴ — «موجودی و آمار» باید دارایی هر انبار را جدا نشان بدهد (گزینهٔ «الف» صاحب پروژه).

سه چیز آزموده می‌شود:
  ۱) تابع خالصِ `warehouse_stock.asset_summary`: جمع تعداد و ارزش هر انبار از `part_stock`.
  ۲) پاسخ واقعی `/api/inventory/stats`: فهرست انبارها، سهم هر انبار و تعداد «بدون انبار»
     (دادهٔ قدیمی) — بدون تغییر در اعداد قبلی (سازگاری با بقیهٔ صفحه‌ها).
  ۳) سمت صفحه: نوار انتخاب انبار، دامنهٔ آمار در هوک و وجود همان کد در فایل پیش‌کامپایل‌شده.
"""
import json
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
    from server.core import warehouse_stock
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    warehouse_stock = None
    DEPS_OK = False


class FakeCursor:
    """کرسر جعلی فقط برای دو کوئری ثابتِ asset_summary."""

    def __init__(self, warehouses, stock):
        self._warehouses = warehouses
        self._stock = stock
        self._rows = []

    def execute(self, sql, params=()):
        text = " ".join(str(sql).split())
        if text.startswith("SELECT id, name, is_default, is_active FROM warehouses"):
            self._rows = self._warehouses
        elif text.startswith("SELECT part_id, warehouse_id, quantity FROM part_stock"):
            self._rows = self._stock
        else:  # pragma: no cover - نباید رخ دهد
            raise AssertionError(f"کوئری ناشناخته: {text}")

    def fetchall(self):
        return list(self._rows)


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class AssetSummaryUnitTest(unittest.TestCase):
    def test_sums_quantity_and_value_per_warehouse(self):
        cursor = FakeCursor(
            warehouses=[
                {"id": 1, "name": "انبار اصلی", "is_default": 1, "is_active": 1},
                {"id": 2, "name": "انبار شعبه", "is_default": 0, "is_active": 1},
            ],
            stock=[
                {"part_id": 10, "warehouse_id": 1, "quantity": 10},
                {"part_id": 10, "warehouse_id": 2, "quantity": 5},
                {"part_id": 11, "warehouse_id": 1, "quantity": 7},
                {"part_id": 12, "warehouse_id": 2, "quantity": 3},
            ],
        )
        meta = {10: {"value": 1500, "type": "Resistor"},
                11: {"value": 1500, "type": "Resistor"},
                12: {"value": 3000, "type": "Capacitor"}}
        warehouses, allocated = warehouse_stock.asset_summary(cursor, meta)
        self.assertEqual(allocated, 25, "جمع تعداد تخصیص‌یافته به انبارها")
        main, branch = warehouses
        self.assertEqual((main["items"], main["quantity"], main["value_toman"]), (2, 17, 25500))
        self.assertEqual((branch["items"], branch["quantity"], branch["value_toman"]), (2, 8, 16500))
        self.assertEqual(main["categories"]["Resistor"]["count"], 17)
        self.assertEqual(branch["categories"]["Capacitor"]["value"], 9000)

    def test_zero_rows_do_not_count_as_items(self):
        cursor = FakeCursor(
            warehouses=[{"id": 1, "name": "انبار اصلی", "is_default": 1, "is_active": 1}],
            stock=[{"part_id": 10, "warehouse_id": 1, "quantity": 0}],
        )
        warehouses, allocated = warehouse_stock.asset_summary(cursor, {10: {"value": 1500, "type": "Resistor"}})
        self.assertEqual(warehouses[0]["items"], 0, "ردیف صفر نباید «قلم» حساب شود")
        self.assertEqual(warehouses[0]["quantity"], 0)
        self.assertEqual(allocated, 0)

    def test_stock_of_unknown_warehouse_is_ignored(self):
        cursor = FakeCursor(
            warehouses=[{"id": 1, "name": "انبار اصلی", "is_default": 1, "is_active": 1}],
            stock=[{"part_id": 10, "warehouse_id": 9, "quantity": 4}],
        )
        _warehouses, allocated = warehouse_stock.asset_summary(cursor, {10: {"value": 1000, "type": "Resistor"}})
        self.assertEqual(allocated, 0, "سند انباری که وجود ندارد نباید در آمار بیاید")


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class StatsApiWarehouseScopeTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=10, price="1500").status_code, 200)
        self.assertEqual(self.add_part(qty=7, price="1500", val="22k").status_code, 200)
        self.main_id = next(w["id"] for w in self.get("/api/warehouses").get_json() if w["is_default"])
        branch = self.post("/api/warehouses/save", {"name": "انبار شعبه"})
        self.assertEqual(branch.status_code, 200)
        self.branch_id = next(w["id"] for w in self.get("/api/warehouses").get_json()
                              if w["name"] == "انبار شعبه")

    def move_stock(self, part_code, warehouse_id, quantity):
        """موجودی یک قطعه را به انباری دیگر منتقل می‌کند (همان مسیر واقعی انتقال)."""
        response = self.post("/api/warehouses/transfer",
                             {"part_code": part_code, "from_warehouse_id": self.main_id,
                              "to_warehouse_id": warehouse_id, "quantity": quantity})
        self.assertEqual(response.status_code, 200, response.get_json())

    def stats(self):
        # نرخ دستی ثابت تا ارزش هر عدد دقیقاً همان قیمت تومانی قطعه باشد (بدون وابستگی به نرخ کش‌شده)
        return self.get("/api/inventory/stats?manual_usd=100000").get_json()

    def test_stats_lists_every_warehouse_with_its_own_assets(self):
        parts = self.get("/api/parts").get_json()
        first = next(p for p in parts if p["val"] == "10k")
        self.move_stock(first["part_code"], self.branch_id, 4)
        body = self.stats()
        warehouses = {w["name"]: w for w in body["warehouses"]}
        self.assertIn("انبار اصلی", warehouses)
        self.assertIn("انبار شعبه", warehouses)
        main = warehouses["انبار اصلی"]
        branch = warehouses["انبار شعبه"]
        # ۱۰ عدد اولی منهای ۴ + ۷ عدد دومی در انبار اصلی؛ ۴ عدد در شعبه
        self.assertEqual(main["quantity"], 13)
        self.assertEqual(branch["quantity"], 4)
        self.assertEqual(branch["items"], 1)
        self.assertEqual(main["value_toman"], 13 * 1500)
        self.assertEqual(branch["value_toman"], 4 * 1500)

    def test_warehouse_values_add_up_to_the_page_total(self):
        body = self.stats()
        total = sum(w["value_toman"] for w in body["warehouses"])
        self.assertEqual(total, body["total_value_toman"], "جمع انبارها باید همان ارزش کل صفحه باشد")
        self.assertEqual(sum(w["quantity"] for w in body["warehouses"]), body["allocated_quantity"])
        self.assertAlmostEqual(sum(w["share_percent"] for w in body["warehouses"]), 100.0, places=1)

    def test_legacy_stock_without_warehouse_row_is_reported_not_hidden(self):
        parts = self.get("/api/parts").get_json()
        part = parts[0]
        remaining = sum(p["quantity"] for p in parts[1:])
        self.db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (part["id"],))
        self.db.commit()
        body = self.stats()
        self.assertEqual(body["unallocated_quantity"], part["quantity"],
                         "عددی که در هیچ انباری نیست باید صریح گفته شود")
        self.assertEqual(body["allocated_quantity"], remaining)

    def test_previous_totals_are_unchanged(self):
        body = self.stats()
        self.assertEqual(body["total_items"], 2)
        self.assertEqual(body["total_quantity"], 17)
        self.assertEqual(body["total_value_toman"], 17 * 1500)
        self.assertIn("categories", body)
        self.assertIn("shortages", body)


class InventoryScopeFrontendTest(unittest.TestCase):
    def read(self, *parts):
        return (ROOT / "static" / "js" / Path(*parts)).read_text(encoding="utf-8")

    def test_page_has_warehouse_scope_bar(self):
        source = self.read("inventory", "page.jsx")
        self.assertIn("WarehouseScopeBar", source)
        self.assertIn("data-warehouse-card", source)
        self.assertIn("همه انبارها", source)
        self.assertIn("انتخاب انبار", source)

    def test_logic_keeps_a_scope_state_and_derives_numbers_from_it(self):
        source = self.read("inventory", "logic.js")
        self.assertIn("warehouseScope", source)
        self.assertIn("setWarehouseScope", source)
        self.assertIn("chartCategories", source)
        self.assertIn("scopedWarehouse", source)

    def test_scoped_numbers_are_not_taken_from_global_totals(self):
        source = self.read("inventory", "page.jsx")
        self.assertIn("value={formatDecimal(totalValueToman)}", source,
                      "کارت تومانی باید از مقدار دامنهٔ انتخاب‌شده بخواند")
        self.assertIn("formatDecimal(totalValueUsd)", source)
        self.assertNotIn("value={formatDecimal(stats.total_value_toman)}", source)

    # [۰.۲.۰۷] ایرادهای ظاهری نوار انتخاب انبار و نمودار «ترکیب سرمایه» به‌دستور صاحب پروژه:
    # «بالا نمی‌ره زیر نوشته‌های بالایی»، «هم‌اندازهٔ عرض تصویر و داینامیک»، «ارزش بدون اعشار»،
    # «عدد هر دسته وسط میله، به‌جای T بنویس تومان و بدون ممیز».
    def test_scope_bar_sticks_under_the_top_of_the_scroll_box(self):
        source = self.read("inventory", "page.jsx")
        label_at = source.index("aria-label=\"انتخاب انبار برای نمایش آمار\"")
        bar = source[source.rindex("<section", 0, label_at):]
        bar = bar[:bar.index("</section>")]
        self.assertIn("sticky", bar, "نوار انتخاب انبار باید بالای صفحه بچسبد و زیر نوشته‌ها گم نشود")
        self.assertIn("-top-6", bar, "چسبیدن باید نوارِ بالای کادر اسکرول را هم بپوشاند")
        self.assertRegex(bar, r"z-\d+", "نوار باید لایهٔ بالاتر از محتوا داشته باشد تا زیر کارت‌ها نرود")

    def test_scope_cards_fill_the_row_and_are_not_fixed_width(self):
        source = self.read("inventory", "page.jsx")
        self.assertIn("repeat(auto-fit, minmax(11rem, 1fr))", source,
                      "کارت‌های انبار باید پویا و هم‌عرض کل تصویر باشند")
        self.assertNotIn("shrink-0 w-56", source, "عرض ثابت کارت‌ها باید حذف شود")
        self.assertNotIn('overflow-x-auto custom-scroll pb-2">\n                <WarehouseScopeCard', source,
                         "نوار نباید اسکرول افقی داشته باشد")

    def test_scope_card_value_has_no_decimals(self):
        source = self.read("inventory", "page.jsx")
        self.assertIn("data-no-decimals", source, "ارزش کارت‌های انبار باید بدون اعشار نوشته شود")
        card = source[source.index("const WarehouseScopeCard"):]
        card = card[:card.index("const WarehouseScopeBar")]
        self.assertIn("formatInteger(value)", card, "ارزش کارت باید عدد صحیح باشد")
        self.assertNotIn("formatDecimal(value)", card, "ارزش کارت نباید اعشار داشته باشد")

    def test_category_amounts_sit_inside_the_bar_in_toman(self):
        source = self.read("inventory", "page.jsx")
        chart = source[source.index("ترکیب سرمایه"):]
        chart = chart[:chart.index("خلاصه وضعیت") if "خلاصه وضعیت" in chart else len(chart)]
        self.assertIn("data-bar-label", chart, "مبلغ هر دسته باید داخل خود میله نوشته شود")
        self.assertIn("formatInteger(data.value)", chart, "مبلغ هر دسته باید بدون ممیز باشد")
        self.assertNotIn("formatDecimal(data.value)} T", chart, "حرف T باید با «تومان» عوض شود")
        self.assertIn("تومان", chart)
        self.assertIn("justify-center", chart, "مبلغ باید وسط میله بیاید")

    def test_compiled_page_contains_the_new_bar(self):
        compiled = (ROOT / "static" / "compiled" / "inventory" / "page.js").read_text(encoding="utf-8")
        self.assertIn("data-bar-label", compiled, "فایل پیش‌کامپایل‌شده به‌روز نیست")
        self.assertIn("repeat(auto-fit, minmax(11rem, 1fr))", compiled)

    def test_compiled_page_contains_scope_bar(self):
        compiled = (ROOT / "static" / "compiled" / "inventory" / "page.js").read_text(encoding="utf-8")
        self.assertIn("WarehouseScopeBar", compiled)
        compiled_logic = (ROOT / "static" / "compiled" / "inventory" / "logic.js").read_text(encoding="utf-8")
        self.assertIn("setWarehouseScope", compiled_logic)


if __name__ == "__main__":
    unittest.main()
