# -*- coding: utf-8 -*-
"""
@file  Tester/test_warehouse_stock.py
@brief موجودی هر انبار (۰.۱۹۱) — مرحلهٔ دوم: عددها هم چند انباره شدند.

درخواست صاحب پروژه (تأیید «بساز»): «ورود ۲۰ عدد در انبار اصلی → فقط همان انبار ۲۰ می‌شود»،
«برداشت از انباری که موجودی ندارد رد می‌شود»، «لیست‌ها جمع کل را نشان می‌دهند و با کلیک، سهم هر انبار».

قرارداد این مرحله:
۱. موجودی هر انبار جداست (`part_stock`) و هر تغییر سند می‌گیرد (`stock_moves`).
۲. موجودی منفی در هیچ انباری مجاز نیست و برداشت با کمبود، هیچ تغییری نمی‌گذارد.
۳. جمع کل قطعه (`parts.quantity`) از جمع اسناد ساخته می‌شود، نه دستی.
۴. هیچ موجودی خودکار ساخته نمی‌شود؛ فقط ثبت کاربر یا تراز افتتاحیهٔ مهاجرت.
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
    from server.core import warehouse_stock
    from server.core import warehouses as warehouse_core
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    FakeConnection = None
    create_schema = None
    db_migrations = None
    warehouse_stock = None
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


def add_part_row(conn, val="10k", quantity=0, part_code="RES000000001"):
    conn.raw.execute(
        "INSERT INTO parts (val, quantity, type, part_code) VALUES (?, ?, 'Resistor', ?)",
        (val, quantity, part_code),
    )
    conn.commit()
    return int(conn.raw.execute("SELECT id FROM parts ORDER BY id DESC").fetchone()[0])


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class WarehouseStockUnitTest(unittest.TestCase):
    """قواعد پایهٔ موجودی هر انبار روی دیتابیس ساختگی."""

    def setUp(self):
        self.conn = build_db()
        self.cursor = self.conn.cursor(dictionary=True)
        self.part_id = add_part_row(self.conn, quantity=0)
        self.other_id = int(warehouse_core.save_warehouse(self.cursor, None, "شعبه")[0]["id"])
        self.conn.commit()

    def tearDown(self):
        self.cursor.close()
        self.conn.close()

    def test_change_touches_only_the_chosen_warehouse(self):
        warehouse_stock.apply_change(self.cursor, self.part_id, 1, 20, "in", username="admin")
        self.assertEqual(warehouse_stock.quantity_in(self.cursor, self.part_id, 1), 20)
        self.assertEqual(warehouse_stock.quantity_in(self.cursor, self.part_id, self.other_id), 0)
        self.assertEqual(warehouse_stock.breakdown(self.cursor, self.part_id)["total"], 20)

    def test_negative_stock_is_refused_and_changes_nothing(self):
        warehouse_stock.apply_change(self.cursor, self.part_id, 1, 20, "in")
        new_qty, error, status = warehouse_stock.apply_change(self.cursor, self.part_id, 1, -25, "out")
        self.assertIsNone(new_qty)
        self.assertEqual(status, 400)
        self.assertIn("موجودی", error)
        self.assertEqual(warehouse_stock.quantity_in(self.cursor, self.part_id, 1), 20)

    def test_every_change_writes_a_document(self):
        warehouse_stock.apply_change(self.cursor, self.part_id, 1, 20, "in",
                                     reference="INV-7", username="admin", note="خرید")
        rows = self.conn.raw.execute(
            "SELECT kind, quantity, reference, username FROM stock_moves WHERE part_id=?",
            (self.part_id,),
        ).fetchall()
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0][0], "in")
        self.assertEqual(int(rows[0][1]), 20)
        self.assertEqual(rows[0][2], "INV-7")
        self.assertEqual(rows[0][3], "admin")

    def test_total_is_sum_of_warehouses(self):
        warehouse_stock.apply_change(self.cursor, self.part_id, 1, 30, "in")
        warehouse_stock.apply_change(self.cursor, self.part_id, self.other_id, 12, "in")
        self.assertEqual(warehouse_stock.sync_total(self.cursor, self.part_id), 42)
        row = self.conn.raw.execute("SELECT quantity FROM parts WHERE id=?", (self.part_id,)).fetchone()
        self.assertEqual(int(row[0]), 42)

    def test_breakdown_lists_every_warehouse_including_zero(self):
        warehouse_stock.apply_change(self.cursor, self.part_id, 1, 5, "in")
        data = warehouse_stock.breakdown(self.cursor, self.part_id)
        names = {row["name"]: row["quantity"] for row in data["warehouses"]}
        self.assertEqual(names.get("انبار اصلی"), 5)
        self.assertEqual(names.get("شعبه"), 0)
        self.assertEqual(data["total"], 5)

    def test_sync_total_does_not_zero_a_part_without_documents(self):
        legacy_id = add_part_row(self.conn, val="22k", quantity=9, part_code="RES000000002")
        self.assertIsNone(warehouse_stock.sync_total(self.cursor, legacy_id))
        row = self.conn.raw.execute("SELECT quantity FROM parts WHERE id=?", (legacy_id,)).fetchone()
        self.assertEqual(int(row[0]), 9)

    def test_opening_balance_moves_legacy_quantity_into_default_warehouse(self):
        legacy_id = add_part_row(self.conn, val="1k", quantity=7, part_code="RES000000003")
        self.assertEqual(warehouse_stock.opening_balances(self.cursor), 1)
        self.assertEqual(warehouse_stock.quantity_in(self.cursor, legacy_id, 1), 7)
        # اجرای دوباره چیزی اضافه نمی‌کند (idempotent)
        self.assertEqual(warehouse_stock.opening_balances(self.cursor), 0)
        self.assertEqual(warehouse_stock.quantity_in(self.cursor, legacy_id, 1), 7)


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class WarehouseStockApiTest(FlowBase):
    """رفتار واقعی سرور: ورود، برداشت و تفکیک موجودی."""

    def setUp(self):
        super().setUp()
        # در برنامهٔ واقعی همیشه یک انبار پیش‌فرض وجود دارد؛ اینجا هم قبل از ساخت انبار تازه همان را می‌سازیم.
        self.get("/api/warehouses")

    def warehouses(self):
        return self.get("/api/warehouses").get_json()

    def default_id(self):
        return next(w["id"] for w in self.warehouses() if w["is_default"])

    def create_warehouse(self, name):
        response = self.post("/api/warehouses/save", {"name": name})
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()["id"]

    def part_id(self):
        return self.get("/api/parts").get_json()[0]["id"]

    def reconcile(self):
        """اجرای تراز روی دیتابیس آزمایشی و برگرداندن تعداد قطعه‌های اصلاح‌شده."""
        cursor = self.db.cursor(dictionary=True)
        try:
            fixed = warehouse_stock.reconcile_with_totals(cursor)
            self.db.commit()
            return fixed
        finally:
            cursor.close()

    def part_code(self):
        return self.get("/api/parts").get_json()[0]["part_code"]

    def stock_of(self, part_id, warehouse_id):
        data = self.get(f"/api/parts/{part_id}/stock").get_json()
        return next(row["quantity"] for row in data["warehouses"] if row["id"] == warehouse_id)

    def test_part_code_is_the_same_in_every_warehouse(self):
        """[۰.۲.۰۷] دستور صاحب پروژه: «توی تمام انبارها کد قطعه یکسانه».

        قطعه یکی است و فقط تعدادش بین انبارها پخش می‌شود؛ پس یک ردیف در `parts` داریم،
        یک کد، و موجودی هر انبار جدا در `part_stock` — نه یک قطعهٔ جدا برای هر انبار.
        """
        branch = self.create_warehouse("شعبه")
        main = self.default_id()
        self.assertEqual(self.add_part(qty=10, warehouse_id=main).status_code, 200)
        part_id = self.part_id()
        code_before = self.part_code()
        self.assertEqual(self.add_part(qty=2000, warehouse_id=branch).status_code, 200)
        self.assertEqual(len(self.get("/api/parts").get_json()), 1, "انبار دوم نباید قطعهٔ تازه بسازد")
        self.assertEqual(self.part_code(), code_before, "کد قطعه در هر دو انبار باید یکی بماند")
        self.assertEqual(self.get("/api/parts").get_json()[0]["id"], part_id)
        self.assertEqual(self.stock_of(part_id, main), 10)
        self.assertEqual(self.stock_of(part_id, branch), 2000)
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 2010, "جمع کل = جمع انبارها")
        # کدهای ثبت‌شده در اسناد و تاریخچه هم همان کد است
        cursor = self.db.cursor(dictionary=True)
        try:
            cursor.execute("SELECT DISTINCT part_code FROM purchase_log WHERE part_id=%s", (part_id,))
            codes = {row["part_code"] for row in cursor.fetchall() if row.get("part_code")}
        finally:
            cursor.close()
        self.assertEqual(codes, {code_before}, f"کد در تاریخچه هم باید یکی باشد: {codes}")

    def test_entry_lands_only_in_chosen_warehouse(self):
        branch = self.create_warehouse("شعبه")
        main = self.default_id()
        response = self.add_part(qty=20, warehouse_id=branch)
        self.assertEqual(response.status_code, 200, response.get_json())
        data = response.get_json()
        self.assertEqual(data["warehouse"]["quantity"], 20)
        self.assertEqual(data["warehouse"]["id"], branch)
        part = self.part_id()
        self.assertEqual(self.stock_of(part, branch), 20)
        self.assertEqual(self.stock_of(part, main), 0)
        # جمع کل = جمع انبارها
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 20)

    def test_entry_without_warehouse_uses_default_warehouse(self):
        response = self.add_part(qty=20)
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(response.get_json()["warehouse"]["id"], self.default_id())
        self.assertEqual(self.stock_of(self.part_id(), self.default_id()), 20)

    def test_withdraw_from_empty_warehouse_is_refused(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20)
        part = self.part_id()
        before = self.get("/api/parts").get_json()[0]["quantity"]
        response = self.post("/api/withdraw", {"items": [{"id": part, "qty": 5}], "warehouse_id": branch})
        self.assertEqual(response.status_code, 400)
        body = response.get_json()
        self.assertEqual(body["status"], "shortage")
        self.assertEqual(body["shortages"][0]["in_stock"], 0)
        self.assertEqual(body["warehouse"]["name"], "شعبه")
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], before)
        self.assertEqual(self.stock_of(part, branch), 0)

    def test_withdraw_uses_chosen_warehouse_only(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20, warehouse_id=branch)
        part = self.part_id()
        self.assertEqual(self.post("/api/withdraw", {"items": [{"id": part, "qty": 8}],
                                                     "warehouse_id": branch}).status_code, 200)
        self.assertEqual(self.stock_of(part, branch), 12)
        self.assertEqual(self.stock_of(part, self.default_id()), 0)
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 12)

    def test_withdraw_cannot_overdraw_the_default_warehouse(self):
        self.add_part(qty=20)
        part = self.part_id()
        response = self.post("/api/withdraw", {"items": [{"id": part, "qty": 21}]})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.stock_of(part, self.default_id()), 20)

    def test_reconcile_moves_legacy_stock_to_main_warehouse(self):
        """سناریوی صاحب پروژه: قطعه ۱۹ عددی، هیچ ردیف انباری ندارد → همه‌اش در انبار اصلی."""
        self.add_part(qty=19)
        part = self.part_id()
        self.db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (part,))
        self.db.raw.execute("UPDATE parts SET quantity=19 WHERE id=?", (part,))
        self.db.commit()
        self.assertEqual(self.get(f"/api/parts/{part}/stock").get_json()["total"], 0)
        fixed = self.reconcile()
        self.assertGreaterEqual(fixed, 1)
        body = self.get(f"/api/parts/{part}/stock").get_json()
        self.assertEqual(body["total"], 19)
        main_row = [w for w in body["warehouses"] if w["is_default"]][0]
        self.assertEqual(main_row["quantity"], 19)
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 19)

    def test_reconcile_is_idempotent(self):
        self.add_part(qty=7)
        self.db.raw.execute("DELETE FROM part_stock")
        self.db.commit()
        self.reconcile()
        self.assertEqual(self.reconcile(), 0)

    def test_reconcile_writes_opening_document(self):
        self.add_part(qty=4)
        part = self.part_id()
        self.db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (part,))
        self.db.raw.execute("UPDATE parts SET quantity=4 WHERE id=?", (part,))
        self.db.commit()
        self.reconcile()
        kinds = [row[0] for row in self.db.raw.execute(
            "SELECT kind FROM stock_moves WHERE part_id=? ORDER BY id", (part,)).fetchall()]
        self.assertEqual(kinds[-1], "opening")

    def test_reconcile_trims_extra_warehouse_stock(self):
        """اگر جمع انبارها از عدد کل بیشتر باشد، مازاد برداشته می‌شود (هیچ عددی منفی نمی‌ماند)."""
        self.add_part(qty=5)
        part = self.part_id()
        self.db.raw.execute("UPDATE parts SET quantity=5 WHERE id=?", (part,))
        self.db.raw.execute("UPDATE part_stock SET quantity=9 WHERE part_id=?", (part,))
        self.db.commit()
        self.reconcile()
        body = self.get(f"/api/parts/{part}/stock").get_json()
        self.assertEqual(body["total"], 5)
        self.assertTrue(all(w["quantity"] >= 0 for w in body["warehouses"]))

    def test_stock_to_main_warehouse_migration_is_registered(self):
        import server.core.db_migrations as migrations
        names = [name for name, _ in migrations.MIGRATIONS]
        self.assertIn("012_stock_to_main_warehouse", names)
        # [۰.۱۹۸] مهاجرت جدیدتر (تفکیک انبار محصول) بعد از این ثبت شده است؛ قفل روی «ثبت‌شدن» است
        self.assertIn("013_product_stock_warehouse", names)

    def test_transfer_moves_stock_between_warehouses(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20)
        part = self.part_id()
        response = self.post('/api/warehouses/transfer', {
            'part_code': self.part_code(), 'from_warehouse_id': self.default_id(),
            'to_warehouse_id': branch, 'quantity': 8, 'note': 'جابه‌جایی',
        })
        body = response.get_json()
        self.assertEqual(response.status_code, 200, body)
        self.assertTrue(body['success'])
        self.assertEqual(body['from']['quantity'], 12)
        self.assertEqual(body['to']['quantity'], 8)
        self.assertEqual(body['total'], 20)
        self.assertEqual(self.stock_of(part, branch), 8)
        # جمع کل عوض نمی‌شود، فقط جای موجودی
        self.assertEqual(self.get('/api/parts').get_json()[0]['quantity'], 20)

    def test_transfer_writes_two_documents(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20)
        part = self.part_id()
        self.post('/api/warehouses/transfer', {
            'part_id': part, 'from_warehouse_id': self.default_id(),
            'to_warehouse_id': branch, 'quantity': 5,
        })
        kinds = [row[0] for row in self.db.raw.execute(
            "SELECT kind FROM stock_moves WHERE part_id=? ORDER BY id", (part,)).fetchall()]
        self.assertEqual(kinds[-2:], ['transfer_out', 'transfer_in'])

    def test_transfer_more_than_source_is_rejected(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20)
        part = self.part_id()
        response = self.post('/api/warehouses/transfer', {
            'part_code': self.part_code(), 'from_warehouse_id': self.default_id(),
            'to_warehouse_id': branch, 'quantity': 21,
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn('موجودی', response.get_json()['error'])
        self.assertEqual(self.stock_of(part, self.default_id()), 20)
        self.assertEqual(self.stock_of(part, branch), 0)

    def test_transfer_to_same_warehouse_is_rejected(self):
        self.add_part(qty=20)
        response = self.post('/api/warehouses/transfer', {
            'part_code': self.part_code(), 'from_warehouse_id': self.default_id(),
            'to_warehouse_id': self.default_id(), 'quantity': 1,
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn('متفاوت', response.get_json()['error'])

    def test_transfer_unknown_code_is_404(self):
        branch = self.create_warehouse("شعبه")
        response = self.post('/api/warehouses/transfer', {
            'part_code': 'ZZZ999999999', 'from_warehouse_id': self.default_id(),
            'to_warehouse_id': branch, 'quantity': 1,
        })
        self.assertEqual(response.status_code, 404)

    def test_stock_breakdown_endpoint(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20)
        part = self.part_id()
        self.add_part(qty=5, warehouse_id=branch, val="10k")
        data = self.get(f"/api/parts/{part}/stock").get_json()
        self.assertEqual(data["part_id"], part)
        self.assertEqual(data["total"], 25)
        self.assertEqual(len(data["warehouses"]), 2)

    def test_stock_breakdown_rejects_unknown_part(self):
        self.assertEqual(self.get("/api/parts/99999/stock").status_code, 404)

    def make_project(self, required=1):
        project_id = self.create_project('پروژهٔ تست انبار').get_json()['id']
        self.post('/api/projects/save_details', {
            'project_id': project_id,
            'bom': [{'part_id': self.part_id(), 'required_qty': required}],
            'costs': [],
        })
        return project_id

    def test_project_deduction_uses_the_chosen_warehouse(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=10, warehouse_id=branch)
        project_id = self.make_project(required=1)
        response = self.post('/api/projects/deduct',
                             {'project_id': project_id, 'count': 5, 'warehouse_id': branch})
        body = response.get_json()
        self.assertEqual(response.status_code, 200, body)
        self.assertTrue(body['success'])
        self.assertEqual(body['warehouse']['id'], branch)
        self.assertEqual(self.stock_of(self.part_id(), branch), 5)
        self.assertEqual(self.stock_of(self.part_id(), self.default_id()), 0)

    def test_project_deduction_shortage_names_the_warehouse(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=10)          # موجودی فقط در انبار پیش‌فرض
        project_id = self.make_project(required=1)
        response = self.post('/api/projects/deduct',
                             {'project_id': project_id, 'count': 5, 'warehouse_id': branch})
        self.assertEqual(response.status_code, 200)
        body = response.get_json()
        self.assertFalse(body['success'])
        self.assertEqual(body['status'], 'shortage')
        self.assertEqual(body['warehouse']['name'], 'شعبه')
        self.assertIn('شعبه', body['error'])
        self.assertEqual(self.stock_of(self.part_id(), self.default_id()), 10)
        self.assertEqual(self.stock_of(self.part_id(), branch), 0)

    def test_project_deduction_without_warehouse_uses_default(self):
        self.add_part(qty=10)
        project_id = self.make_project(required=1)
        response = self.post('/api/projects/deduct', {'project_id': project_id, 'count': 4})
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertTrue(response.get_json()['success'])
        self.assertEqual(self.stock_of(self.part_id(), self.default_id()), 6)

    def test_deleting_a_log_reverses_its_warehouse(self):
        branch = self.create_warehouse("شعبه")
        self.add_part(qty=20, warehouse_id=branch)
        part = self.part_id()
        entry = next(x for x in self.get("/api/log").get_json() if x["quantity_added"] == 20)
        self.assertEqual(self.client.delete("/api/log/delete/" + str(entry["log_id"]),
                                            headers=self.headers).status_code, 200)
        self.assertEqual(self.stock_of(part, branch), 0)
        self.assertEqual(self.get("/api/parts").get_json()[0]["quantity"], 0)


class WarehouseStockStructureTest(unittest.TestCase):
    """قفل ساختاری: مهاجرت، ستون‌های سند و رابط کاربری تفکیک انبار."""

    def read(self, relative):
        return (ROOT / relative).read_text(encoding="utf-8")

    def test_migration_010_is_registered(self):
        names = [name for name, _ in db_migrations.MIGRATIONS]
        self.assertIn("010_warehouse_stock", names)

    def test_schema_has_document_columns(self):
        source = self.read("server/core/database.py")
        self.assertIn("reference VARCHAR(128)", source)
        self.assertIn("log_id INT", source)
        self.assertIn("location VARCHAR(64)", source)

    def test_migration_adds_opening_balance_and_columns(self):
        conn = build_db()
        try:
            add_part_row(conn, val="4k7", quantity=11, part_code="RES000000009")
            for _ in range(2):
                db_migrations.run_migrations(conn, is_mysql=False)
            row = conn.raw.execute(
                "SELECT quantity FROM part_stock WHERE part_id=(SELECT id FROM parts WHERE part_code='RES000000009')"
            ).fetchone()
            self.assertIsNotNone(row, "موجودی قطعهٔ قدیمی باید در انبار پیش‌فرض ثبت شود")
            self.assertEqual(int(row[0]), 11)
            # اختلاف صفر است، پس سند افتتاحیهٔ اضافی ساخته نمی‌شود (موجودی خودکار ممنوع)
            self.assertEqual(conn.raw.execute("SELECT COUNT(*) FROM stock_moves").fetchone()[0], 0)
        finally:
            conn.close()

    def test_lists_show_breakdown_on_click(self):
        self.assertIn("StockBreakdown", self.read("static/js/entry/page.jsx"))
        self.assertIn("/parts/", self.read("static/js/core/stock-breakdown.js"))
        self.assertIn("/static/js/core/stock-breakdown.js", self.read("index.html"))
        self.assertIn("static/compiled/core/stock-breakdown.js",
                      self.read("requirements/offline-assets.txt"))

    def test_project_page_has_warehouse_selector(self):
        self.assertIn("ProjectDeductWarehouse", self.read("static/js/projects/bom.js"))
        self.assertIn("warehouse_id", self.read("static/js/projects/logic.js"))
        self.assertIn("/warehouses", self.read("static/js/projects/deduct-warehouse.js"))
        self.assertIn("/static/js/projects/deduct-warehouse.js", self.read("index.html"))
        self.assertIn("static/compiled/projects/deduct-warehouse.js",
                      self.read("requirements/offline-assets.txt"))

    def test_breakdown_card_is_cached_and_floating(self):
        source = self.read("static/js/core/stock-breakdown.js")
        self.assertIn("__stockBreakdownCache", source)      # باز شدن فوری از حافظه
        self.assertIn("onMouseEnter={prefetch}", source)     # خواندن از قبل
        self.assertIn("position: 'fixed'", source)           # جا نگرفتن روی قیمت واحد
        self.assertNotIn("absolute z-50 mt-1 right-0", source)

    def test_warehouse_page_has_transfer_panel(self):
        source = self.read("static/js/admin/warehouses.js")
        self.assertIn("/warehouses/transfer", source)
        self.assertIn("انتقال بین انبارها", source)

    def test_withdraw_page_sends_warehouse(self):
        source = self.read("static/js/withdraw/page.js")
        self.assertIn("warehouse_id", source)
        self.assertIn("/warehouses", source)


if __name__ == "__main__":
    unittest.main()
