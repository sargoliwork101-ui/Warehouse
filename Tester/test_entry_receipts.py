"""آزمون ورود گروهی و حواله در دیتابیس موقت."""
import uuid
from pathlib import Path
from unittest.mock import patch
from test_integration_flows import FlowBase
from fake_mysql import FakeCursor

class EntryReceiptsWarehouseTest(FlowBase):
    """[۰.۲.۰۸] دستور صاحب پروژه: «افزودن موجودی رو که می‌زنم نمی‌شه مشخص کرد به کدوم انبار می‌خوام بفرستمش».

    هر ردیف سبد ورود انبار مقصد خودش را دارد؛ پس یک خرید می‌تواند بخشی به انبار اصلی و
    بخشی به انبار دیگر برود و هیچ عددی از خودمان ساخته نمی‌شود.
    """

    def setUp(self):
        super().setUp()
        self.get('/api/warehouses')
        self.add_part(qty=0)
        self.part = self.get('/api/parts').get_json()[0]
        self.key = str(uuid.uuid4())

    def warehouses(self):
        return self.get('/api/warehouses').get_json()

    def default_id(self):
        return next(w['id'] for w in self.warehouses() if w['is_default'])

    def create_warehouse(self, name):
        response = self.post('/api/warehouses/save', {'name': name})
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()['id']

    def stock_of(self, warehouse_id):
        data = self.get(f"/api/parts/{self.part['id']}/stock").get_json()
        return next(row['quantity'] for row in data['warehouses'] if row['id'] == warehouse_id)

    def row(self, quantity, warehouse_id=None):
        row = {'part_id': self.part['id'], 'qty': quantity, 'price': 1200, 'usd_rate': 100000,
               'vendor_name': 'فروشنده', 'date': '1405/09/10', 'invoice_number': '',
               'reason': '', 'purchase_links': [],
               'snapshot': {k: self.part.get(k) for k in ('val', 'part_code', 'package', 'storage_location', 'type', 'watt', 'tolerance', 'tech')}}
        if warehouse_id is not None:
            row['warehouse_id'] = warehouse_id
        return row

    def test_one_basket_can_split_between_two_warehouses(self):
        main = self.default_id()
        branch = self.create_warehouse('انبار شعبه')
        response = self.post('/api/entry-receipts', {'request_id': self.key,
                                                     'items': [self.row(10, main), self.row(2000, branch)]})
        self.assertEqual(response.status_code, 200, response.get_data(as_text=True))
        report = response.get_json()['receipt']
        self.assertEqual([item['qty'] for item in report['items']], [10, 2000])
        self.assertEqual(self.stock_of(main), 10, 'ردیف اول باید فقط در انبار اصلی بنشیند')
        self.assertEqual(self.stock_of(branch), 2000, 'ردیف دوم باید فقط در انبار انتخابی بنشیند')
        self.assertEqual(self.get('/api/parts').get_json()[0]['quantity'], 2010, 'جمع کل = جمع انبارها')
        names = {item['warehouse'] for item in report['items']}
        self.assertEqual(len(names), 2, f'برگهٔ چاپ باید نام هر دو انبار را داشته باشد: {names}')

    def test_row_without_warehouse_still_uses_the_default_one(self):
        self.assertEqual(self.post('/api/entry-receipts', {'request_id': self.key, 'items': [self.row(7)]}).status_code, 200)
        self.assertEqual(self.stock_of(self.default_id()), 7)

    def test_unknown_warehouse_is_refused_and_nothing_is_written(self):
        before = self.get('/api/parts').get_json()[0]['quantity']
        response = self.post('/api/entry-receipts', {'request_id': self.key,
                                                     'items': [self.row(5), self.row(5, 999999)]})
        self.assertEqual(response.status_code, 409, response.get_data(as_text=True))
        self.assertTrue(response.get_json().get('not_committed'))
        self.assertEqual(self.get('/api/parts').get_json()[0]['quantity'], before,
                         'رد شدن انبار نامعتبر نباید هیچ عددی را تغییر بدهد')

    def test_bad_warehouse_id_type_is_rejected(self):
        response = self.post('/api/entry-receipts', {'request_id': self.key, 'items': [self.row(5, 'x')]})
        self.assertEqual(response.status_code, 400, response.get_data(as_text=True))

    def test_page_offers_a_warehouse_choice_per_row(self):
        source = (Path(__file__).resolve().parent.parent / 'static' / 'js' / 'entry' / 'receipts.jsx').read_text(encoding='utf-8')
        self.assertIn('data-entry-field="warehouse"', source, 'کادر انتخاب انبار در فرم افزودن موجودی نیست')
        self.assertIn('warehouse_id:Number(draft.warehouse_id)', source, 'انبار انتخابی باید در سبد ذخیره شود')
        self.assertIn('انبار: {warehouseName(item.warehouse_id)}', source, 'ردیف سبد باید نام انبار را نشان بدهد')
        printed = (Path(__file__).resolve().parent.parent / 'static' / 'js' / 'entry' / 'receipts-print.js').read_text(encoding='utf-8')
        self.assertIn('p.warehouse', printed, 'برگهٔ انباردار باید نام انبار مقصد را داشته باشد')


class EntryReceiptsTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.add_part()
        self.add_part(val='خازن نمونه', type='Capacitor', qty=25)
        self.parts = self.get('/api/parts').get_json()
        self.key = str(uuid.uuid4())

    def row(self, part, quantity=5):
        return {'part_id': part['id'], 'qty': quantity, 'price': 1200, 'usd_rate': 100000,
                'vendor_name': 'فروشنده', 'date': '1405/09/10', 'invoice_number': '',
                'reason': '', 'purchase_links': [],
                'snapshot': {k: part.get(k) for k in ('val', 'part_code', 'package', 'storage_location', 'type', 'watt', 'tolerance', 'tech')}}

    def submit(self, rows, key=None):
        return self.post('/api/entry-receipts', {'request_id': key or self.key, 'items': rows})

    def test_receipt_history_search_and_pagination_beyond_first_hundred(self):
        import json
        for i in range(135):
            key = str(uuid.UUID(int=i+1000))
            self.db.raw.execute('INSERT INTO entry_receipts(request_id,username,payload_hash,receipt_json,created_at) VALUES (?,?,?,?,?)',
                (key, 'کاربر ویژه' if i == 0 else 'admin', 'hash', json.dumps({'id':key,'items':[]}), '2025-03-21 12:00:00' if i == 0 else '2026-11-11 12:00:00'))
        self.db.commit()
        first=self.get('/api/entry-receipts?page=1').get_json()
        self.assertEqual(first['total'],135)
        self.assertEqual(len(first['items']),20)
        last=self.get('/api/entry-receipts?page=7').get_json()
        self.assertEqual(len(last['items']),15)
        target=str(uuid.UUID(int=1000))
        by_id=self.get('/api/entry-receipts?page=1&q='+target[-8:]).get_json()
        self.assertEqual([x['id'] for x in by_id['items']], [target])
        by_name=self.get('/api/entry-receipts?page=1&q=کاربر ویژه').get_json()
        self.assertEqual(by_name['total'],1)
        by_date=self.get('/api/entry-receipts?page=1&date=۱۴۰۴/۰۱/۰۱').get_json()
        self.assertEqual([x['id'] for x in by_date['items']], [target])
        self.assertEqual(self.get('/api/entry-receipts?page=0').status_code,400)
        self.assertEqual(self.get('/api/entry-receipts?page=1&date=invalid').status_code,400)

    def test_batch_commit_and_reprint_preserve_old_logs(self):
        old = self.get('/api/log').get_json()
        res = self.submit([self.row(p) for p in self.parts])
        self.assertEqual(res.status_code, 200, res.get_data(as_text=True))
        report = res.get_json()['receipt']
        self.assertEqual(len(report['items']), 2)
        self.assertTrue(all(self.stock(p['id']) == p['quantity'] + 5 for p in self.parts))
        after = self.get('/api/log').get_json()
        for item in old:
            self.assertIn(item, after)
        new = [x for x in after if x['log_id'] not in {r['log_id'] for r in old}]
        self.assertEqual(len(new), 2)
        self.assertTrue(all(x['unit_price'] == 1200 and x['usd_rate'] == 100000 for x in new))
        res = self.get('/api/entry-receipts/' + self.key)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()['receipt'], report)

    def test_retry_same_id_is_idempotent_and_conflict_is_rejected(self):
        rows = [self.row(self.parts[0])]
        first = self.submit(rows)
        self.assertEqual(first.status_code, 200)
        retry = self.submit(rows)
        self.assertEqual(retry.status_code, 200)
        self.assertEqual(first.get_json()['receipt'], retry.get_json()['receipt'])
        self.assertEqual(self.stock(self.parts[0]['id']), self.parts[0]['quantity']+5)
        self.assertEqual(self.submit([self.row(self.parts[0], 6)]).status_code, 409)

    def test_stale_snapshot_rejects_all_and_preserves_stock_and_logs(self):
        rows = [self.row(p) for p in self.parts]
        rows[1]['snapshot']['storage_location'] = 'نامعتبر'
        old = self.get('/api/log').get_json()
        res = self.submit(rows)
        self.assertEqual(res.status_code, 409)
        self.assertTrue(all(self.stock(p['id']) == p['quantity'] for p in self.parts))
        self.assertEqual(self.get('/api/log').get_json(), old)

    def test_invalid_second_row_does_not_record_first(self):
        rows = [self.row(p) for p in self.parts]
        rows[1]['qty'] = -1
        res = self.submit(rows)
        self.assertEqual(res.status_code, 400)
        self.assertTrue(all(self.stock(p['id']) == p['quantity'] for p in self.parts))

    def test_log_failure_rolls_back_entire_batch(self):
        old = self.get('/api/log').get_json()
        original = FakeCursor.execute
        count = [0]
        def fail(cursor, sql, params=None):
            if 'INSERT INTO purchase_log' in sql:
                count[0] += 1
                if count[0] == 2: raise RuntimeError('simulated')
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', fail):
            res = self.submit([self.row(p) for p in self.parts])
        self.assertEqual(res.status_code, 500)
        self.assertTrue(all(self.stock(p['id']) == p['quantity'] for p in self.parts))
        self.assertEqual(self.get('/api/log').get_json(), old)
        self.assertEqual(self.get('/api/entry-receipts/' + self.key).status_code, 404)

    def test_reject_unauthorized_session(self):
        from server.core.auth_session import create_session
        token = create_session('other', 'operator', {})
        r = self.client.post('/api/entry-receipts', json={'request_id':self.key,'items':[self.row(self.parts[0])]}, headers={'Authorization':'Bearer '+token})
        self.assertEqual(r.status_code, 403)

    def test_changed_snapshot_or_missing_part_never_creates_receipt(self):
        row = self.row(self.parts[0])
        self.db.raw.execute('DELETE FROM parts WHERE id=?', (row['part_id'],))
        self.db.commit()
        self.assertEqual(self.submit([row]).status_code, 409)
        self.assertEqual(self.get('/api/entry-receipts/' + self.key).status_code, 404)

    def test_duplicate_part_rows_are_added_individually_and_have_separate_prices(self):
        p = self.parts[0]
        a, b = self.row(p, 5), self.row(p, 7)
        b['price'] = 1700
        result = self.submit([a,b])
        self.assertEqual(result.status_code, 200)
        self.assertEqual(self.stock(p['id']), p['quantity']+12)
        logs = self.get('/api/log').get_json()
        self.assertTrue(any(x['quantity_added'] == 5 and x['unit_price'] == 1200 for x in logs))
        self.assertTrue(any(x['quantity_added'] == 7 and x['unit_price'] == 1700 for x in logs))

    def test_reject_invalid_price_qty_date_and_token(self):
        for key, value in [('price', 0), ('usd_rate', -1), ('qty', 0), ('qty', 1.5), ('qty', True), ('date', ''), ('vendor_name', '')]:
            row=self.row(self.parts[0]); row[key]=value
            with self.subTest(key=key, value=value): self.assertEqual(self.submit([row]).status_code, 400)
        self.assertEqual(self.submit([self.row(self.parts[0])], key='not-a-uuid').status_code, 400)

    def test_lock_order_and_atomic_receipt_reservation(self):
        original=FakeCursor.execute
        seen=[]
        def observe(cursor, sql, params=None):
            if 'FOR UPDATE' in sql or 'UPDATE parts SET quantity' in sql or 'INSERT INTO entry_receipts' in sql: seen.append(sql)
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', observe):
            response=self.submit([self.row(p) for p in reversed(self.parts)])
        self.assertEqual(response.status_code, 200)
        locks=[x for x in seen if 'FROM parts' in x and 'FOR UPDATE' in x]
        self.assertEqual(len(locks), 2)
        self.assertLess(max(seen.index(x) for x in locks), next(i for i,x in enumerate(seen) if 'UPDATE parts SET quantity' in x))

class EntryReceiptsUiTest(FlowBase):
    def test_print_receipt_escapes_html_and_omits_prices(self):
        import subprocess, os
        root = os.path.dirname(os.path.dirname(__file__))
        code = """global.window={};require('./static/js/entry/receipts-print.js');const h=window.buildEntryReceiptHtml({id:'ID',username:'<script>',timestamp:'now',items:[{val:'<img>',part_code:'A&1',qty:3,price:12345}]});if(h.includes('<img>')||h.includes('<script>')||!h.includes('&lt;img&gt;')||h.includes('12345'))process.exit(1);"""
        result = subprocess.run(['node','-e',code],cwd=root,capture_output=True,text=True,timeout=30)
        self.assertEqual(result.returncode,0,result.stderr)

    def test_receipt_print_has_repeat_header_and_footer_in_pdf(self):
        import os, subprocess, tempfile
        from pathlib import Path
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1': self.skipTest('optional real Chromium test')
        from pypdf import PdfReader
        root=Path(__file__).resolve().parent.parent
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/'receipt.pdf'
            result=subprocess.run(['node',str(root/'Tester/ui_entry_receipt_pdf.js'),str(path)],cwd=root,capture_output=True,text=True,timeout=90)
            self.assertEqual(result.returncode,0,result.stderr)
            pdf=PdfReader(str(path))
            self.assertGreater(len(pdf.pages),1)
            for page in pdf.pages:
                text=page.extract_text()
                self.assertIn('HEADERMARK',text)
                self.assertIn('FOOTERMARK',text)

    def test_buy_date_validation_handles_persian_and_leap_year(self):
        from server.routes.routes_entry_receipts import normalize_purchase_date
        self.assertEqual(normalize_purchase_date('۱۴۰۳/۱۲/۳۰'), '1403/12/30')
        self.assertEqual(normalize_purchase_date('1405/9/1'), '1405/09/01')
        for bad in ('1405/12/30', '1405/13/01', '1405/07/31', 'wrong'):
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError): normalize_purchase_date(bad)

class EntryReceiptsLayoutTest(FlowBase):
    def test_real_browser_layout_and_form_controls(self):
        import os, subprocess
        from pathlib import Path
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1': self.skipTest('optional real Chromium test')
        from flask_test_server import TestServer
        server=TestServer().start()
        try:
            server.db.raw.execute("INSERT INTO contacts(name) VALUES (?)", ('فروشنده تست',))
            for i in range(30):
                server.db.raw.execute("INSERT INTO parts(val,quantity,toman_price,type,part_code) VALUES (?,?,?,?,?)", ('آزمایش',1,10,'Resistor',f'ZZZ{i:09d}'))
            server.db.commit()
            root=Path(__file__).resolve().parent.parent
            result=subprocess.run(['node',str(root/'Tester/ui_entry_receipt_layout.js'),server.url],cwd=root,capture_output=True,text=True,timeout=90)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
        finally:
            server.stop()
