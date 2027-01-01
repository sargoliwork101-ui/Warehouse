# -*- coding: utf-8 -*-
"""
@file  Tester/test_entry_projects.py
@brief ۰.۱۹۷ — ورود محصول از همان صفحهٔ ورود قطعه (فاز ۱): جست‌وجوی پروژه با نام یا کد
@note  اصول قانون ۱۶: کد پروژه فقط در صفحهٔ پروژه‌ها تعیین می‌شود، موجودی خودکار ساخته
       نمی‌شود، و هر ورود یک سند در `product_moves` می‌گذارد. موجودی محصول در فاز ۱ هنوز
       یک عدد کل است (تفکیک انبار کار فاز ۲ است).
"""
import json
import unittest

from server.core import product_stock
from server.core import usd_sources as usd_services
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


class ProjectEntryPriceFlowTest(FlowBase):
    """قیمت ردیف پروژه از BOM فعلی سرور می‌آید، نه از عکس ذخیره‌شده."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.add_part(qty=100, price='1000', usd_rate='100000').status_code, 200)
        self.part_id = self.get('/api/parts').get_json()[0]['id']
        self.child_id = self.create_project('زیرپروژهٔ ورودی').get_json()['id']
        self.parent_id = self.create_project('مادر ورودی', description='توضیح مادر').get_json()['id']
        self.save_details(self.child_id, [(self.part_id, 10)], [0.4])
        self.save_details(self.parent_id, [(self.part_id, 5)], [0.2], [(self.child_id, 2)])
        self.parent_code = next(row['code'] for row in self.get('/api/projects').get_json()
                                if row['id'] == self.parent_id)
        self._old_cache_rate = usd_services.USD_CACHE.get('price')
        usd_services.USD_CACHE['price'] = 0
        self.db.raw.execute(
            "INSERT INTO app_config (`key`, `value`) VALUES ('last_usd_info', ?)",
            (json.dumps({'price': 100000, 'date_str': '2026-12-28', 'updated_at': 1}),),
        )
        self.db.commit()

    def tearDown(self):
        usd_services.USD_CACHE['price'] = self._old_cache_rate
        super().tearDown()

    def save_details(self, project_id, bom, costs, components=()):
        response = self.post('/api/projects/save_details', {
            'project_id': project_id,
            'bom': [{'part_id': part_id, 'required_qty': quantity} for part_id, quantity in bom],
            'costs': [{'description': 'هزینهٔ جانبی', 'cost': cost} for cost in costs],
            'conversion_rate': 0,
            'part_profit': 0,
            'total_price_usd': 0,
            'total_count': 1,
            'production_count': 1,
            'components': [{'child_id': child_id, 'quantity': quantity} for child_id, quantity in components],
        })
        self.assertEqual(response.status_code, 200, response.get_json())

    def search(self, rate='200000'):
        suffix = f'&usd_rate={rate}' if rate is not None else ''
        rows = self.get(f'/api/projects/search?q={self.parent_code}{suffix}').get_json()
        return next(row for row in rows if row['id'] == self.parent_id)

    def test_search_returns_full_bom_cost_in_usd_and_toman_from_server(self):
        row = self.search()
        # ۰.۰۵ قطعات مادر + ۰.۲ جانبی + ۲ × (۰.۱ قطعات فرزند + ۰.۴ جانبی) = ۱.۲۵
        self.assertAlmostEqual(float(row['unit_cost_usd_live']), 1.25, places=6, msg=str(row))
        self.assertAlmostEqual(float(row['parts_usd_live']), 0.05, places=6)
        self.assertAlmostEqual(float(row['costs_usd_live']), 0.2, places=6)
        self.assertAlmostEqual(float(row['subprojects_usd_live']), 1.0, places=6)
        self.assertEqual(float(row['unit_cost_toman_live']), 250000.0)
        self.assertEqual(float(row['usd_rate']), 200000.0)
        self.assertEqual(row['description'], 'توضیح مادر')

    def test_price_follows_part_price_without_rewriting_bom(self):
        before = [{key: item[key] for key in ('bom_id', 'part_id', 'required_qty', 'sort_order')}
                  for item in self.get(f'/api/projects/{self.parent_id}/details').get_json()['bom']]
        self.assertEqual(self.add_part(id=self.part_id, qty=200, price='2000').status_code, 200)
        row = self.search(rate='100000')
        # قیمت تازهٔ قطعه: مادر ۰.۱ + ۰.۲ + ۲ × (۰.۲ + ۰.۴) = ۱.۵ دلار
        self.assertAlmostEqual(float(row['unit_cost_usd_live']), 1.5, places=6, msg=str(row))
        self.assertEqual(float(row['unit_cost_toman_live']), 150000.0)
        after = [{key: item[key] for key in ('bom_id', 'part_id', 'required_qty', 'sort_order')}
                 for item in self.get(f'/api/projects/{self.parent_id}/details').get_json()['bom']]
        self.assertEqual(after, before, 'خواندن قیمت نباید BOM را بازنویسی کند')

    def test_missing_rate_keeps_usd_price_and_waits_for_toman(self):
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='last_usd_info'")
        self.db.commit()
        usd_services.USD_CACHE['price'] = 0
        row = self.search(rate=None)
        self.assertAlmostEqual(float(row['unit_cost_usd_live']), 1.25, places=6)
        self.assertIsNone(row['unit_cost_toman_live'])
        self.assertIsNone(row['usd_rate'])

    def test_invalid_rate_is_rejected(self):
        response = self.get(f'/api/projects/search?q={self.parent_code}&usd_rate=0')
        self.assertEqual(response.status_code, 400)
        self.assertIn('نرخ دلار', response.get_json()['error'])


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

    def test_project_rows_use_server_prices_and_all_row_actions(self):
        source = self.read('static/js/entry/project-receive.js')
        for token in ('unit_cost_usd_live', 'unit_cost_toman_live', 'data-project-price-toman',
                      'data-project-price-usd', 'onDuplicate', 'onDelete', 'EntryProjectEditor'):
            self.assertIn(token, source)
        self.assertIn('aria-label={`ویرایش پروژه', source)
        self.assertIn('aria-label={`کپی پروژه', source)
        self.assertIn('aria-label={`حذف پروژه', source)
        self.assertNotIn('unit_cost_usd_live *', source, 'محاسبهٔ قیمت نباید در مرورگر انجام شود')

    def test_project_editor_is_registered_offline(self):
        self.assertIn('/static/js/entry/project-editor.jsx', self.read('index.html'))
        self.assertIn('static/compiled/entry/project-editor.js', self.read('requirements/offline-assets.txt'))

    def test_responsive_css_covers_project_rows_and_expanded_form(self):
        css = self.read('static/js/entry/styles.css')
        mobile = css.split('@media (max-width: 767px)', 1)[1]
        self.assertIn('[data-testid="entry-project-row"]', mobile)
        self.assertIn('[data-testid="entry-project-row"] + div', mobile)
        self.assertIn('flex-shrink: 0', mobile)
        mid_width = css.split('@media (min-width: 768px) and (max-width: 1699px)', 1)[1]
        self.assertIn('flex-wrap: wrap', mid_width.split('@media', 1)[0])

    def test_description_column_has_wide_screen_separation(self):
        page = self.read('static/js/entry/page.jsx')
        project_rows = self.read('static/js/entry/project-receive.js')
        css = self.read('static/js/entry/styles.css')
        self.assertEqual(page.count('entry-description-cell'), 2)
        self.assertIn('entry-description-cell', project_rows)
        wide = css.split('@media (min-width: 1700px)', 1)[1]
        self.assertIn('.entry-description-cell', wide)
        self.assertIn('padding-inline-start: 16px', wide)

    def test_product_total_stays_one_number_in_lists(self):
        """[۰.۱۹۸] با آمدن تفکیک انبار، عدد کل محصول هنوز یک عدد است و لیست همان را می‌خواند."""
        source = self.read('server/core/product_stock.py')
        self.assertIn('product_stock_warehouse', source)
        self.assertIn('def sync_total', source)
        route = self.read('server/routes/routes_projects.py')
        self.assertIn('load_stock(cursor)', route)


if __name__ == '__main__':
    unittest.main()
