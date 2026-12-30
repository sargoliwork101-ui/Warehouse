# -*- coding: utf-8 -*-
"""
@file  Tester/test_entry_projects.py
@brief ۰.۱۹۷ — ورود محصول از همان صفحهٔ ورود قطعه (فاز ۱): جست‌وجوی پروژه با نام یا کد
@note  اصول قانون ۱۶: کد پروژه فقط در صفحهٔ پروژه‌ها تعیین می‌شود، موجودی خودکار ساخته
       نمی‌شود، و هر ورود یک سند در `product_moves` می‌گذارد. موجودی محصول در فاز ۱ هنوز
       یک عدد کل است (تفکیک انبار کار فاز ۲ است).
"""
import unittest

from server.core import product_stock
from test_integration_flows import FlowBase


class ProjectSearchFlowTest(FlowBase):
    """جست‌وجوی پروژه‌ها از کادر جست‌وجوی صفحهٔ ورود"""

    def project_id(self, name):
        rows = self.get('/api/projects').get_json()
        return next(row['id'] for row in rows if row['name'] == name)

    def test_search_finds_project_by_name_fragment(self):
        self.create_project('برد کنترل روشنایی', code='BRD000000123')
        body = self.get('/api/projects/search?q=روشنایی').get_json()
        row = next(item for item in body if item['code'] == 'BRD000000123')
        self.assertEqual(row['name'], 'برد کنترل روشنایی')
        self.assertTrue(row['has_code'])
        self.assertEqual(row['quantity'], 0)

    def test_search_finds_project_by_code(self):
        self.create_project('برد صنعتی', code='IND000000456')
        body = self.get('/api/projects/search?q=IND000000456').get_json()
        self.assertEqual(body[0]['code'], 'IND000000456', 'کد دقیق باید اول فهرست بیاید')

    def test_search_accepts_small_letters_for_code(self):
        self.create_project('برد آزمایشی', code='TST000000789')
        body = self.get('/api/projects/search?q=tst000000789').get_json()
        self.assertIn('TST000000789', [row['code'] for row in body])

    def test_search_without_text_returns_empty_list(self):
        self.create_project('برد بی‌متن', code='EMP000000001')
        self.assertEqual(self.get('/api/projects/search?q=').get_json(), [])

    def test_search_reports_current_product_quantity(self):
        self.create_project('برد انباردار', code='STK000000111')
        pid = self.project_id('برد انباردار')
        self.post(f'/api/projects/{pid}/stock_in', {'quantity': 7})
        row = next(item for item in self.get('/api/projects/search?q=STK000000111').get_json()
                   if item['code'] == 'STK000000111')
        self.assertEqual(row['quantity'], 7)

    def test_search_shows_legacy_project_without_code(self):
        """پروژهٔ قدیمی که هنوز کد نگرفته هم باید پیدا شود تا کاربر بداند اول کد لازم است."""
        self.db.raw.execute("INSERT INTO projects (name, description, conversion_rate, part_profit) VALUES (?, '', 60, 10)",
                            ('برد قدیمی بی‌کد',))
        self.db.commit()
        row = next(item for item in self.get('/api/projects/search?q=قدیمی').get_json()
                   if item['name'] == 'برد قدیمی بی‌کد')
        self.assertFalse(row['has_code'], 'پروژهٔ بی‌کد باید دیده شود تا کاربر کدش را بگذارد')


class ProductReceiptFlowTest(FlowBase):
    """ثبت ورود محصول از صفحهٔ ورود: انبار روی سند، بدون ساخت موجودی خودکار"""

    def setUp(self):
        super().setUp()
        self.default_id = int(self.get('/api/warehouses').get_json()[0]['id'])

    def make_project(self, name='برد ورودی', code='ENT000000001'):
        response = self.create_project(name, code=code)
        self.assertEqual(response.status_code, 200, response.get_json())
        return next(row['id'] for row in self.get('/api/projects').get_json() if row['name'] == name)

    def test_receipt_records_warehouse_in_the_document(self):
        pid = self.make_project()
        body = self.post(f'/api/projects/{pid}/stock_in',
                         {'quantity': 4, 'warehouse_id': self.default_id}).get_json()
        self.assertTrue(body['success'], body)
        self.assertEqual(body['stock_quantity'], 4)
        self.assertEqual(body['warehouse']['name'], 'انبار اصلی')
        notes = [row['note'] for row in self.get(f'/api/projects/{pid}/stock_moves').get_json()]
        self.assertTrue(any('انبار اصلی' in (note or '') for note in notes), notes)

    def test_receipt_without_warehouse_uses_default_and_keeps_note(self):
        pid = self.make_project(code='ENT000000002')
        body = self.post(f'/api/projects/{pid}/stock_in', {'quantity': 2, 'note': 'ساخت بچ'}).get_json()
        self.assertTrue(body['success'], body)
        self.assertEqual(body['warehouse']['id'], self.default_id)
        notes = [row['note'] for row in self.get(f'/api/projects/{pid}/stock_moves').get_json()]
        self.assertEqual(notes[0], 'ساخت بچ', 'وقتی انبار انتخاب نشده، متن سند دست‌نخورده می‌ماند')

    def test_receipt_rejects_unknown_warehouse(self):
        pid = self.make_project(code='ENT000000003')
        response = self.post(f'/api/projects/{pid}/stock_in', {'quantity': 1, 'warehouse_id': 999})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(product_stock.project_stock(self.db.cursor(), pid), 0)

    def test_receipt_of_project_without_code_is_refused(self):
        self.db.raw.execute("INSERT INTO projects (name, description, conversion_rate, part_profit) VALUES (?, '', 60, 10)",
                            ('پروژهٔ بدون کد',))
        self.db.commit()
        pid = next(row['id'] for row in self.get('/api/projects').get_json() if row['name'] == 'پروژهٔ بدون کد')
        response = self.post(f'/api/projects/{pid}/stock_in', {'quantity': 3})
        self.assertEqual(response.status_code, 400)
        self.assertIn('کد', response.get_json()['error'])

    def test_no_stock_is_created_without_receipt(self):
        pid = self.make_project(code='ENT000000004')
        self.assertEqual(product_stock.project_stock(self.db.cursor(), pid), 0,
                         'هیچ موجودی خودکار ساخته نمی‌شود')


class EntryProjectsStructureTest(unittest.TestCase):
    """قفل ساختاری: یک فرم ورود برای قطعه و محصول، با ردیف پروژهٔ رنگ‌متفاوت"""

    def read(self, relative):
        with open(relative, encoding='utf-8') as handle:
            return handle.read()

    def test_entry_page_renders_project_rows(self):
        page = self.read('static/js/entry/page.jsx')
        self.assertIn('window.useProjectEntry', page)
        self.assertIn('window.EntryProjectRows', page)
        self.assertIn('warehouseOptions', page)

    def test_project_row_module_searches_by_name_or_code_with_indigo_row(self):
        source = self.read('static/js/entry/project-receive.js')
        self.assertIn('/projects/search?q=', source)
        self.assertIn('entry-project-row', source)
        self.assertIn('bg-indigo-500/10', source)
        self.assertIn('stock_in', source)
        self.assertIn('warehouse_id', source)

    def test_project_code_is_not_edited_here(self):
        source = self.read('static/js/entry/project-receive.js')
        self.assertNotIn('code:', source, 'کد پروژه فقط در صفحهٔ پروژه‌ها تعیین می‌شود')
        self.assertIn('کد محصول ندارد', source)

    def test_module_is_registered_offline(self):
        self.assertIn('/static/js/entry/project-receive.js', self.read('index.html'))
        self.assertIn('static/compiled/entry/project-receive.js',
                      self.read('requirements/offline-assets.txt'))

    def test_product_total_stays_one_number_in_lists(self):
        """[۰.۱۹۸] با آمدن تفکیک انبار، عدد کل محصول هنوز یک عدد است و لیست همان را می‌خواند."""
        source = self.read('server/core/product_stock.py')
        self.assertIn('product_stock_warehouse', source)
        self.assertIn('def sync_total', source)
        route = self.read('server/routes/routes_projects.py')
        self.assertIn('load_stock(cursor)', route)


if __name__ == '__main__':
    unittest.main()
