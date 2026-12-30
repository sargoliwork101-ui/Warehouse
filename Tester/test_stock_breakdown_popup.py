# -*- coding: utf-8 -*-
"""
@file  Tester/test_stock_breakdown_popup.py
@brief ۰.۲۰۰: سه ایراد پاپ‌آپ «موجودی در انبارها» که صاحب پروژه گزارش کرد.

۱. «هنوز آمار این کادرها درست نیست، همشون صفرن» → اگر عدد لیست با جمع انبارها یکی نباشد،
   سرور اختلاف را می‌گوید و مسیر `POST /api/warehouses/reconcile` آن را با سند تراز می‌کند.
۲. «باید با کلیک بیرون بسته شود» → کارت با کلیک بیرون بسته می‌شود.
۳. «رفته از کادر بیرون اما هنوز نشون داده می‌شه» → وقتی ردیف از کادر دیدنی بیرون برود، بسته می‌شود.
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
    from server.core import warehouse_stock
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    warehouse_stock = None
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class BreakdownDifferenceApiTest(FlowBase):
    """اختلاف عدد لیست و انبارها: گزارش می‌شود و با یک درخواست تراز می‌شود."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=19, price="1000").status_code, 200)
        self.part_id = self.get("/api/parts").get_json()[0]["id"]
        self.default_id = next(w["id"] for w in self.get("/api/warehouses").get_json() if w["is_default"])

    def breakdown(self):
        return self.get(f"/api/parts/{self.part_id}/stock").get_json()

    def test_breakdown_reports_list_number_and_difference(self):
        body = self.breakdown()
        self.assertEqual(body["part_quantity"], 19)
        self.assertEqual(body["difference"], 0)

    def test_missing_warehouse_rows_show_as_difference_not_silent_zero(self):
        # همان چیزی که کاربر می‌دید: عدد لیست هست، ردیف انباری نیست → همه صفر
        self.db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (self.part_id,))
        self.db.commit()
        body = self.breakdown()
        self.assertEqual(body["total"], 0)
        self.assertEqual(body["difference"], 19, "پاپ‌آپ باید بگوید ۱۹ با صفر نمی‌خواند")

    def test_reconcile_endpoint_moves_list_number_into_main_warehouse(self):
        self.db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (self.part_id,))
        self.db.commit()
        response = self.post("/api/warehouses/reconcile", {})
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertGreaterEqual(response.get_json()["fixed"], 1)
        body = self.breakdown()
        self.assertEqual(body["total"], 19)
        self.assertEqual(body["difference"], 0)
        self.assertEqual(next(w for w in body["warehouses"] if w["is_default"])["quantity"], 19)

    def test_reconcile_is_idempotent_and_keeps_list_number(self):
        self.db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (self.part_id,))
        self.db.commit()
        self.assertEqual(self.post("/api/warehouses/reconcile", {}).get_json()["fixed"], 1)
        self.assertEqual(self.post("/api/warehouses/reconcile", {}).get_json()["fixed"], 0)
        part = next(p for p in self.get("/api/parts").get_json() if p["id"] == self.part_id)
        self.assertEqual(part["quantity"], 19)

    def test_reconcile_never_creates_a_negative_warehouse(self):
        self.db.raw.execute("UPDATE parts SET quantity=2 WHERE id=?", (self.part_id,))
        self.db.commit()  # انبارها ۱۹ دارند ولی لیست ۲ → مازاد از انبارها کم می‌شود
        self.post("/api/warehouses/reconcile", {})
        body = self.breakdown()
        self.assertEqual(body["total"], 2)
        self.assertTrue(all(w["quantity"] >= 0 for w in body["warehouses"]))

    def test_product_breakdown_has_no_difference_field(self):
        pid = self.create_project("محصول پاپ‌آپ", code="POP000000001").get_json()["id"]
        body = self.get(f"/api/projects/{pid}/stock_breakdown").get_json()
        self.assertEqual(body["total"], 0)
        self.assertNotIn("difference", body, "عدد کل محصول از جمع انبارها ساخته می‌شود، اختلاف ندارد")


class BreakdownPopupStructureTest(unittest.TestCase):
    """قفل ساختاری سه رفتار کارت: کلیک بیرون، بیرون رفتن از کادر دیدنی، و دکمهٔ تراز."""

    def read(self, relative):
        return (ROOT / relative).read_text(encoding="utf-8")

    def test_outside_click_closes_the_card(self):
        source = self.read("static/js/core/stock-breakdown.js")
        self.assertIn("onPointerDown", source)
        self.assertIn("document.addEventListener('mousedown'", source)
        self.assertIn("panelRef.current.contains", source)

    def test_card_closes_when_its_row_leaves_the_visible_area(self):
        source = self.read("static/js/core/stock-breakdown.js")
        self.assertIn("anchorVisible", source)
        self.assertIn("window.innerHeight", source)
        self.assertIn("overflowY", source, "اسکرول کادر فهرست هم باید حساب شود")

    def test_difference_is_shown_with_a_balance_button(self):
        source = self.read("static/js/core/stock-breakdown.js")
        self.assertIn("stock-breakdown-difference", source)
        self.assertIn("/warehouses/reconcile", source)
        self.assertIn("تراز با عدد لیست", source)

    def test_route_is_registered_and_returns_fixed_count(self):
        route = self.read("server/routes/routes_warehouses.py")
        self.assertIn("/api/warehouses/reconcile", route)
        offline = self.read("requirements/offline-assets.txt")
        self.assertIn("static/compiled/core/stock-breakdown.js", offline)


if __name__ == "__main__":
    unittest.main()
