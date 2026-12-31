# -*- coding: utf-8 -*-
"""
@file  Tester/test_part_code_rename.py
@brief ۰.۲.۰۹ — با اصلاح کد هر قطعه، کد قبلی در همهٔ جاهایی که به‌صورت متن ذخیره شده هم اصلاح می‌شود.

درخواست صاحب پروژه: «اگر یک کد اصلاح شد باید تمام تاریخچه و هر جای دیگر که دارد از آن استفاده
می‌شود خودکار پیدا شود و آن هم کدش اصلاح شود — هم توی تاریخچه، هم توی پروژه‌ها، هر جای دیگر».

قرارداد:
  ۱) `parts.part_code` با همان مسیر موجود (resolve_part_code) عوض می‌شود.
  ۲) `purchase_log.part_code` برای همان قطعه با کد تازه بازنویسی می‌شود (سندهای قبلی پاک نمی‌شوند، فقط کد اصلاح می‌شود).
  ۳) داخل `entry_receipts.receipt_json` هم کد همان قطعه با کد تازه جای‌گزین می‌شود.
  ۴) پروژه‌ها و BOM با `part_id` وصل‌اند و خودکار کد تازه را نشان می‌دهند — سند پروژه دست‌کاری نمی‌شود.
  ۵) عدد اصلاح‌شده‌ها به کاربر گفته می‌شود (پاسخ سرور + پیام موفقیت).
"""
import json
import os
import sys
import unittest
import uuid
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = Path(HERE).resolve().parent
sys.path.insert(0, HERE)
sys.path.insert(0, str(ROOT))

try:
    from test_integration_flows import FlowBase
    from server.core import part_codes
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = unittest.TestCase
    part_codes = None
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class PartCodeRenameTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.get('/api/warehouses')
        self.add_part(qty=10)
        self.part = self.get('/api/parts').get_json()[0]

    def edit(self, code):
        payload = {
            'id': self.part['id'], 'val': self.part['val'], 'unit': self.part.get('unit') or '',
            'qty': self.part['quantity'], 'price': self.part['toman_price'], 'type': self.part['type'],
            'pkg': self.part.get('package') or '', 'location': self.part.get('storage_location') or 'A1',
            'vendor_name': self.part.get('vendor_name') or '', 'date': '', 'reason': '',
            'usd_rate': self.part.get('usd_rate') or 100000, 'part_code': code,
            'warehouse_id': self.default_warehouse_id(),
        }
        return self.post('/api/save', payload)

    def default_warehouse_id(self):
        return next(w['id'] for w in self.get('/api/warehouses').get_json() if w['is_default'])

    def history_codes(self):
        rows = self.get('/api/log').get_json()
        return [row['part_code'] for row in rows if row.get('part_id') == self.part['id']]

    def test_history_rows_follow_the_new_code(self):
        old_code = self.part['part_code']
        response = self.edit('000000777')
        self.assertEqual(response.status_code, 200, response.get_data(as_text=True))
        data = response.get_json()
        new_code = data['part']['part_code']
        self.assertTrue(new_code.endswith('000000777'), new_code)
        self.assertNotEqual(new_code, old_code)
        codes = set(self.history_codes())
        self.assertEqual(codes, {new_code}, f'کد همهٔ سندهای تاریخچه باید تازه باشد: {codes}')
        self.assertGreaterEqual(data['code_updates']['history'], 1,
                                'تعداد سندهای اصلاح‌شده باید در پاسخ بیاید')
        self.assertNotIn(old_code, codes)

    def test_saved_entry_receipts_show_the_new_code(self):
        key = str(uuid.uuid4())
        snapshot = {k: self.part.get(k) for k in ('val', 'part_code', 'package', 'storage_location', 'type', 'watt', 'tolerance', 'tech')}
        row = {'part_id': self.part['id'], 'qty': 3, 'price': 1200, 'usd_rate': 100000,
               'vendor_name': 'فروشنده', 'date': '1405/09/10', 'invoice_number': '', 'reason': '',
               'purchase_links': [], 'snapshot': snapshot,
               'warehouse_id': self.default_warehouse_id()}
        self.assertEqual(self.post('/api/entry-receipts', {'request_id': key, 'items': [row]}).status_code, 200)
        receipt = self.get(f'/api/entry-receipts/{key}').get_json()['receipt']
        self.assertEqual(receipt['items'][0]['part_code'], self.part['part_code'])
        response = self.edit('000000778')
        self.assertEqual(response.status_code, 200, response.get_data(as_text=True))
        self.assertGreaterEqual(response.get_json()['code_updates']['receipts'], 1,
                                'برگهٔ ورود ثبت‌شده هم باید کد تازه را داشته باشد')
        new_code = response.get_json()['part']['part_code']
        replayed = self.get(f'/api/entry-receipts/{key}').get_json()['receipt']
        self.assertEqual(replayed['items'][0]['part_code'], new_code,
                         'چاپ مجدد برگه باید کد اصلاح‌شده را نشان بدهد')

    def test_projects_follow_the_part_itself(self):
        project = self.create_project('پروژهٔ کد')
        self.assertEqual(project.status_code, 200, project.get_json())
        project_id = project.get_json()['id']
        saved = self.post('/api/projects/save_details', {
            'project_id': project_id,
            'bom': [{'part_id': self.part['id'], 'required_qty': 2}],
            'costs': [], 'conversion_rate': 100000, 'part_profit': 0,
            'total_price_usd': 0, 'total_count': 2,
        })
        self.assertEqual(saved.status_code, 200, saved.get_data(as_text=True))
        response = self.edit('000000779')
        self.assertEqual(response.status_code, 200, response.get_data(as_text=True))
        new_code = response.get_json()['part']['part_code']
        details = self.get(f'/api/projects/{project_id}/details').get_json()
        codes = {(row.get('part_code') or '') for row in details['bom']}
        self.assertIn(new_code, codes, f'ردیف پروژه باید کد تازه را نشان بدهد: {codes}')

    def test_unchanged_code_writes_nothing(self):
        response = self.edit('')
        if response.status_code == 409:
            self.skipTest('ویرایش بدون تغییر چیزی برای ثبت ندارد')
        self.assertEqual(response.status_code, 200, response.get_data(as_text=True))
        self.assertEqual(response.get_json()['code_updates'], {'history': 0, 'receipts': 0})

    def test_message_tells_the_owner_how_many_documents_were_fixed(self):
        source = (ROOT / 'static' / 'js' / 'core' / 'core-utils.js').read_text(encoding='utf-8')
        self.assertIn('code_updates', source, 'پیام موفقیت باید شمار اصلاح سندها را از سرور بگیرد')
        self.assertIn('سند تاریخچه', source)
        self.assertIn('برگهٔ ورود', source)

    def test_helper_is_idempotent_and_safe(self):
        cursor = self.db.cursor(dictionary=True)
        try:
            counts = part_codes.rename_code_references(cursor, self.part['id'], '', '')
            self.assertEqual(counts, {'history': 0, 'receipts': 0}, 'کد خالی یا یکسان نباید چیزی را عوض کند')
            counts = part_codes.rename_code_references(cursor, self.part['id'], 'XXX000000000', 'YYY000000000')
            self.assertEqual(counts, {'history': 0, 'receipts': 0}, 'کد ناموجود نباید ردیفی را دست بزند')
        finally:
            cursor.close()


if __name__ == '__main__':
    unittest.main()
