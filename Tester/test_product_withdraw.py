# -*- coding: utf-8 -*-
"""
@file  Tester/test_product_withdraw.py
@brief ۰.۱۹۹: هر چیزی که وارد انبار می‌شود، از همان پنل برداشت خروج هم می‌خورد.

درخواست صاحب پروژه: «خوب هر چی میره توی انبار باید بشه خروج هم زد دیگه، درستش کن».

قرارداد این مرحله (قانون ۱۶):
۱. خروج محصول از همان `POST /api/withdraw` انجام می‌شود و در همان تراکنش قطعه‌ها ثبت می‌شوند.
۲. موجودی از انبار انتخاب‌شده یا تخصیص تأییدشده بین انبارها کم می‌شود؛ عدد کل = جمع انبارها.
۳. هر خروج یک سند `out` در `product_moves` می‌گذارد.
۴. کسری در هر انبار یعنی هیچ تغییری ثبت نمی‌شود (نه قطعه، نه محصول).
۵. موجودی منفی در هیچ انباری ممکن نیست و خروج خودکار وجود ندارد.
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
    from server.core import product_stock
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    product_stock = None
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProductWithdrawFlowTest(FlowBase):
    """خروج محصول با همان سبد برداشت، همراه با قطعه در یک درخواست."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=50, price="1000").status_code, 200)
        self.part_id = self.get("/api/parts").get_json()[0]["id"]
        self.project_id = self.create_project("محصول قابل خروج", code="OUT000000001").get_json()["id"]
        self.assertEqual(self.post("/api/warehouses/save", {"name": "شعبه", "is_active": 1}).status_code, 200)
        warehouses = self.get("/api/warehouses").get_json()
        self.default_id = next(w["id"] for w in warehouses if w["is_default"])
        self.shop_id = next(w["id"] for w in warehouses if w["name"] == "شعبه")
        self.stock_in(9, self.default_id)

    def stock_in(self, quantity, warehouse_id):
        response = self.post(f"/api/projects/{self.project_id}/stock_in",
                             {"quantity": quantity, "warehouse_id": warehouse_id})
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()

    def withdraw(self, parts=None, products=None, warehouse_id=None, reason="فروش"):
        return self.post("/api/withdraw", {
            "items": parts or [],
            "products": products or [],
            "project": reason,
            "warehouse_id": warehouse_id if warehouse_id is not None else self.default_id,
        })

    def breakdown(self):
        data = self.get(f"/api/projects/{self.project_id}/stock_breakdown").get_json()
        return {w["id"]: w["quantity"] for w in data["warehouses"]}

    def test_product_goes_out_of_the_chosen_warehouse(self):
        response = self.withdraw(products=[{"id": self.project_id, "qty": 4}])
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertTrue(response.get_json()["success"])
        self.assertEqual(self.breakdown()[self.default_id], 5)

    def test_out_writes_a_document_with_warehouse_and_reason(self):
        self.withdraw(products=[{"id": self.project_id, "qty": 2}], reason="فروش به مشتری")
        moves = self.get(f"/api/projects/{self.project_id}/stock_moves").get_json()
        self.assertEqual(moves[0]["kind"], "out")
        self.assertEqual(moves[0]["quantity"], 2)
        self.assertEqual(moves[0]["warehouse_id"], self.default_id)
        self.assertIn("فروش به مشتری", moves[0]["note"])
        self.assertTrue(moves[0]["warehouse_name"])

    def test_total_is_still_the_sum_of_warehouses(self):
        self.withdraw(products=[{"id": self.project_id, "qty": 4}])
        row = next(p for p in self.get("/api/projects").get_json() if p["id"] == self.project_id)
        self.assertEqual(row["stock_quantity"], 5)

    def test_shortage_in_that_warehouse_changes_nothing(self):
        response = self.withdraw(parts=[{"id": self.part_id, "qty": 3}],
                                 products=[{"id": self.project_id, "qty": 20}])
        self.assertEqual(response.status_code, 400, response.get_json())
        body = response.get_json()
        self.assertEqual(body["status"], "shortage")
        self.assertEqual(body["shortages"][0]["kind"], "product")
        self.assertEqual(body["shortages"][0]["in_stock"], 9)
        self.assertEqual(self.breakdown()[self.default_id], 9)
        part = next(p for p in self.get("/api/parts").get_json() if p["id"] == self.part_id)
        self.assertEqual(part["quantity"], 50, "کسری محصول نباید موجودی قطعه را کم کند")

    def test_empty_warehouse_cannot_be_forced_negative(self):
        response = self.withdraw(products=[{"id": self.project_id, "qty": 1}], warehouse_id=self.shop_id)
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertIn("کافی نیست", response.get_json()["error"])
        self.assertIn("شعبه", response.get_json()["error"])
        self.assertEqual(self.breakdown().get(self.shop_id, 0), 0)

    def test_parts_and_products_leave_together(self):
        response = self.withdraw(parts=[{"id": self.part_id, "qty": 5}],
                                 products=[{"id": self.project_id, "qty": 3}])
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(response.get_json()["products"][0]["issued"], 3)
        part = next(p for p in self.get("/api/parts").get_json() if p["id"] == self.part_id)
        self.assertEqual(part["quantity"], 45)
        self.assertEqual(self.breakdown()[self.default_id], 6)

    def test_split_withdrawal_uses_confirmed_warehouse_allocations(self):
        """اگر انبار انتخاب‌شده کافی نباشد، تقسیم تأییدشده از چند انبار انجام می‌شود."""
        self.stock_in(5, self.shop_id)
        response = self.withdraw(
            products=[{
                "id": self.project_id,
                "qty": 12,
                "allocations": [
                    {"warehouse_id": self.default_id, "qty": 9},
                    {"warehouse_id": self.shop_id, "qty": 3},
                ],
            }],
            warehouse_id=self.shop_id,
            reason="فروش با تقسیم انبار",
        )
        self.assertEqual(response.status_code, 200, response.get_json())
        body = response.get_json()
        self.assertTrue(body["success"])
        self.assertEqual(body["products"][0]["issued"], 12)
        self.assertEqual(self.breakdown()[self.default_id], 0)
        self.assertEqual(self.breakdown()[self.shop_id], 2)
        self.assertEqual(sum(self.breakdown().values()), 2)
        moves = [m for m in self.get(f"/api/projects/{self.project_id}/stock_moves").get_json()
                 if m["kind"] == "out"]
        self.assertEqual(len(moves), 2)
        self.assertEqual({m["warehouse_id"]: m["quantity"] for m in moves}, {
            self.default_id: 9, self.shop_id: 3,
        })
        self.assertTrue(all("فروش با تقسیم انبار" in m["note"] for m in moves))

    def test_product_with_stock_only_in_other_warehouse_uses_explicit_allocation(self):
        response = self.withdraw(products=[{"id": self.project_id, "qty": 9}])
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(self.breakdown()[self.default_id], 0)
        self.stock_in(5, self.shop_id)
        response = self.withdraw(
            products=[{
                "id": self.project_id,
                "qty": 5,
                "allocations": [{"warehouse_id": self.shop_id, "qty": 5}],
            }],
            warehouse_id=self.default_id,
        )
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(self.breakdown()[self.default_id], 0)
        self.assertEqual(self.breakdown()[self.shop_id], 0)

    def test_split_withdrawal_rejects_mismatched_allocation_without_changes(self):
        self.stock_in(5, self.shop_id)
        response = self.withdraw(
            parts=[{"id": self.part_id, "qty": 3}],
            products=[{
                "id": self.project_id,
                "qty": 12,
                "allocations": [
                    {"warehouse_id": self.default_id, "qty": 9},
                    {"warehouse_id": self.shop_id, "qty": 1},
                ],
            }],
        )
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertEqual(self.breakdown()[self.default_id], 9)
        self.assertEqual(self.breakdown()[self.shop_id], 5)
        part = next(p for p in self.get("/api/parts").get_json() if p["id"] == self.part_id)
        self.assertEqual(part["quantity"], 50)
        moves = self.get(f"/api/projects/{self.project_id}/stock_moves").get_json()
        self.assertEqual({m["kind"] for m in moves}, {"in"})

    def test_split_withdrawal_rejects_short_allocation_without_changes(self):
        self.stock_in(5, self.shop_id)
        response = self.withdraw(
            products=[{
                "id": self.project_id,
                "qty": 12,
                "allocations": [
                    {"warehouse_id": self.default_id, "qty": 10},
                    {"warehouse_id": self.shop_id, "qty": 2},
                ],
            }],
        )
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertEqual(self.breakdown()[self.default_id], 9)
        self.assertEqual(self.breakdown()[self.shop_id], 5)

    def test_invalid_product_payload_is_refused(self):
        for payload in ([{"id": 0, "qty": 2}], [{"id": self.project_id, "qty": 0}],
                        [{"id": self.project_id, "qty": "۲"}], ["x"]):
            response = self.withdraw(products=payload)
            self.assertEqual(response.status_code, 400, (payload, response.get_json()))
        self.assertEqual(self.breakdown()[self.default_id], 9)

    def test_null_allocation_is_not_treated_as_single_warehouse_issue(self):
        response = self.withdraw(products=[{
            "id": self.project_id, "qty": 1, "allocations": None,
        }])
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertEqual(self.breakdown()[self.default_id], 9)

    def test_unknown_product_is_404(self):
        response = self.withdraw(products=[{"id": 9999, "qty": 1}])
        self.assertEqual(response.status_code, 404, response.get_json())

    def test_products_stock_lists_per_warehouse_quantity(self):
        rows = self.get(f"/api/products/stock?warehouse_id={self.default_id}").get_json()
        row = next(r for r in rows if r["id"] == self.project_id)
        self.assertEqual(row["warehouse_quantity"], 9)
        self.assertEqual(row["stock_quantity"], 9)
        other = self.get(f"/api/products/stock?warehouse_id={self.shop_id}").get_json()
        self.assertEqual(next(r for r in other if r["id"] == self.project_id)["warehouse_quantity"], 0)

    def test_no_exit_happens_without_a_request(self):
        moves = self.get(f"/api/projects/{self.project_id}/stock_moves").get_json()
        self.assertEqual({m["kind"] for m in moves}, {"in"})
        self.assertEqual(self.breakdown()[self.default_id], 9)


class ProductWithdrawStructureTest(unittest.TestCase):
    """قفل ساختاری: پنل برداشت محصول را نشان می‌دهد و سبد/سرور با نوع کالا کار می‌کند."""

    def read(self, relative):
        return (ROOT / relative).read_text(encoding="utf-8")

    def test_product_rows_are_tagged_as_products(self):
        """اگر این برچسب نباشد، شناسهٔ محصول به‌جای قطعه به سرور می‌رود (باگ واقعی ۰.۱۹۹)."""
        module = self.read("static/js/withdraw/products.js")
        self.assertIn("kind: 'product'", module)

    def test_page_uses_the_product_module(self):
        page = self.read("static/js/withdraw/page.js")
        self.assertIn("useWithdrawProducts", page)
        self.assertIn("WithdrawProductCards", page)
        self.assertIn("products: productRows", page)

    def test_product_module_is_offline_registered_and_themed(self):
        module = self.read("static/js/withdraw/products.js")
        self.assertIn("indigo-500/10", module)
        offline = self.read("requirements/offline-assets.txt")
        self.assertIn("static/compiled/withdraw/products.js", offline)
        index = self.read("index.html")
        self.assertIn("/static/js/withdraw/products.js", index)
        self.assertLess(index.index("/static/js/withdraw/products.js"), index.index("/static/js/withdraw/page.js"))

    def test_cart_separates_parts_and_products_but_keeps_one_submit(self):
        page = self.read("static/js/withdraw/page.js")
        self.assertIn("i.kind === 'product'", page)
        self.assertIn("fetchAPI('/withdraw'", page)
        self.assertEqual(page.count("fetchAPI('/withdraw'"), 1, "خروج باید یک درخواست باشد تا تراکنش یکی بماند")

    def test_product_cards_show_total_and_warehouse_breakdown(self):
        module = self.read("static/js/withdraw/products.js")
        self.assertIn("stock_quantity", module)
        self.assertIn("StockBreakdown", module)
        self.assertIn("stock_breakdown", module)

    def test_checkout_sends_confirmed_allocations(self):
        page = self.read("static/js/withdraw/page.js")
        module = self.read("static/js/withdraw/allocations.js")
        self.assertIn("prepareProductAllocations", page)
        self.assertIn("dialog.ask", page)
        self.assertIn("buildProductAllocation", module)
        self.assertIn("stock_breakdown", module)
        self.assertIn("allocations: allocationMap.get", module)

    def test_allocation_module_is_offline_registered(self):
        index = self.read("index.html")
        offline = self.read("requirements/offline-assets.txt")
        self.assertIn("/static/js/withdraw/allocations.js", index)
        self.assertIn("static/compiled/withdraw/allocations.js", offline)

    def test_server_handles_products_inside_the_same_transaction(self):
        route = self.read("server/routes/routes_parts.py")
        self.assertIn("product_totals", route)
        self.assertIn("product_stock_core.issue", route)
        self.assertIn("issue_allocations", route)
        core = self.read("server/core/product_stock.py")
        self.assertIn("def issue(", core)
        self.assertIn("def issue_allocations(", core)
        self.assertIn("kind", core)


if __name__ == "__main__":
    unittest.main()
