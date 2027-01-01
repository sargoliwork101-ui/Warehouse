"""Withdrawal shortage handling, preserving data and explicit user decisions."""
import os
import sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase


class WithdrawShortageTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.add_part(val='الف', qty=100)
        self.add_part(val='ب', qty=20)
        self.parts = {part['val']: part for part in self.get('/api/parts').get_json()}

    def test_reports_all_shortages_including_duplicate_total_without_changes(self):
        a, b = self.parts['الف'], self.parts['ب']
        before = len(self.get('/api/log').get_json())
        response = self.post('/api/withdraw', {'items': [{'id': a['id'], 'qty': 60}, {'id': a['id'], 'qty': 60}, {'id': b['id'], 'qty': 25}]})
        self.assertEqual(response.status_code, 400)
        result = response.get_json()
        self.assertEqual(result['status'], 'shortage')
        shortages = {row['id']: row for row in result['shortages']}
        self.assertEqual(set(shortages), {a['id'], b['id']})
        self.assertEqual((shortages[a['id']]['required'], shortages[a['id']]['in_stock'], shortages[a['id']]['missing']), (120, 100, 20))
        self.assertEqual(shortages[a['id']]['part_code'], a['part_code'])
        self.assertEqual(shortages[b['id']]['missing'], 5)
        self.assertEqual((self.stock(a['id']), self.stock(b['id'])), (100, 20))
        self.assertEqual(len(self.get('/api/log').get_json()), before)

    def test_user_can_correct_or_remove_shortage_then_submit(self):
        a, b = self.parts['الف'], self.parts['ب']
        self.post('/api/withdraw', {'items': [{'id': a['id'], 'qty': 101}, {'id': b['id'], 'qty': 1}]})
        result = self.post('/api/withdraw', {'items': [{'id': a['id'], 'qty': 70}]})
        self.assertEqual(result.status_code, 200)
        self.assertEqual((self.stock(a['id']), self.stock(b['id'])), (30, 20))

    def test_user_can_remove_shortage_and_withdraw_other_items(self):
        a, b = self.parts['الف'], self.parts['ب']
        failed = self.post('/api/withdraw', {'items': [{'id': a['id'], 'qty': 101}, {'id': b['id'], 'qty': 2}]})
        self.assertEqual(failed.status_code, 400)
        result = self.post('/api/withdraw', {'items': [{'id': b['id'], 'qty': 2}]})
        self.assertEqual(result.status_code, 200)
        self.assertEqual((self.stock(a['id']), self.stock(b['id'])), (100, 18))

    def test_duplicate_rows_with_sufficient_stock_are_summed_once(self):
        a = self.parts['الف']['id']
        result = self.post('/api/withdraw', {'items': [{'id': a, 'qty': 20}, {'id': a, 'qty': 30}]})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(self.stock(a), 50)
        exits = [row for row in self.get('/api/log').get_json() if row['operation_type'] == 'EXIT (Project)']
        self.assertEqual([row['quantity_added'] for row in exits], [-50])

    def test_invalid_quantities_never_change_stock(self):
        part = self.parts['الف']['id']
        for qty in (0, -1, 1.2, True, '3', None):
            with self.subTest(qty=qty):
                self.assertEqual(self.post('/api/withdraw', {'items': [{'id': part, 'qty': qty}]}).status_code, 400)
                self.assertEqual(self.stock(part), 100)

    def test_existing_items_stay_untouched_when_other_is_missing(self):
        part = self.parts['الف']['id']
        response = self.post('/api/withdraw', {'items': [{'id': part, 'qty': 1}, {'id': 9999, 'qty': 1}]})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(self.stock(part), 100)

    def test_failure_during_logging_rolls_back_all_changes(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        execute = FakeCursor.execute
        def fail_log(cursor, sql, params=None):
            if 'INSERT INTO purchase_log' in sql:
                raise RuntimeError('simulated log failure')
            return execute(cursor, sql, params)
        part = self.parts['الف']['id']
        before = len(self.get('/api/log').get_json())
        with patch.object(FakeCursor, 'execute', fail_log):
            result = self.post('/api/withdraw', {'items': [{'id': part, 'qty': 5}]})
        self.assertEqual(result.status_code, 500)
        self.assertEqual(self.stock(part), 100)
        self.assertEqual(len(self.get('/api/log').get_json()), before)

    def test_rows_are_locked_in_stable_order_before_updates(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        execute = FakeCursor.execute
        seen = []
        def observe(cursor, sql, params=None):
            if 'FOR UPDATE' in sql or 'UPDATE parts SET quantity' in sql:
                seen.append((sql, params[0] if 'FOR UPDATE' in sql else None))
            return execute(cursor, sql, params)
        a, b = self.parts['الف']['id'], self.parts['ب']['id']
        with patch.object(FakeCursor, 'execute', observe):
            result = self.post('/api/withdraw', {'items': [{'id': b, 'qty': 1}, {'id': a, 'qty': 1}]})
        self.assertEqual(result.status_code, 200)
        self.assertEqual([row[1] for row in seen[:2]], sorted((a, b)))
        self.assertTrue(all('FOR UPDATE' in row[0] for row in seen[:2]))
        self.assertIn('UPDATE parts', seen[2][0])

    def test_interface_explains_shortages_and_keeps_cart(self):
        code = (Path(__file__).resolve().parent.parent / 'static/js/withdraw/page.js').read_text(encoding='utf8')
        for term in ('data-withdraw-shortage', 'shortages', 'required', 'in_stock', 'missing'):
            self.assertIn(term, code)

    def test_cart_items_show_package_location_type_and_stock(self):
        # کارت هر ردیف سبد خروج باید کنار مقدار و کد، دسته/بسته‌بندی/آدرس انبار/
        # مشخصات و موجودی انبار را هم نشان دهد (نه فقط val و کد).
        # [۰.۲.۱۵] خودِ مشخصات (دسته، پکیج، آدرس و ۱۰ لیست دیگر) با `window.SpecLine`
        # رندر می‌شود تا آیکون هر لیست کنار مقدارش بیاید؛ موجودی همچنان متن صریح است.
        root = Path(__file__).resolve().parent.parent / 'static/js'
        code = (root / 'withdraw/page.js').read_text(encoding='utf8')
        for term in ('<window.SpecLine item={item} config={globalConfig} showType', 'item.quantity', 'موجودی این انبار'):
            self.assertIn(term, code, f'اطلاعات قطعه در کارت سبد نیست: {term}')
        spec = (root / 'core/spec-line.jsx').read_text(encoding='utf8')
        for key in ("'packages'", "'tolerances'", "'list5'", "'list10'", "'locations'"):
            self.assertIn(key, spec, f'خط مشخصات لیست {key} را نشان نمی‌دهد')

    def test_receipt_builder_receives_current_user(self):
        root = Path(__file__).resolve().parent.parent / 'static/js'
        self.assertIn('globalConfig, user)', (root / 'withdraw/print.js').read_text(encoding='utf8'))
        self.assertIn('getJalaliDate(), globalConfig, user)', (root / 'withdraw/page.js').read_text(encoding='utf8'))

    def test_success_is_cleared_even_when_receipt_cannot_open(self):
        code = (Path(__file__).resolve().parent.parent / 'static/js/withdraw/page.js').read_text(encoding='utf8')
        # ۰.۱۸۴: تایید برداشت به success سرور بسته است، نه فقط کد HTTP
        success = code[code.index('if (ok && data && data.success === true) {', code.index('const handleCheckout')):]
        self.assertLess(success.index('setCart([])'), success.index('handlePrintPickList(cartToPrint'))
        self.assertIn('برداشت ثبت شد، اما حواله باز نشد', success)

    def test_network_error_warns_that_result_may_be_unknown(self):
        code = (Path(__file__).resolve().parent.parent / 'static/js/withdraw/page.js').read_text(encoding='utf8')
        self.assertIn('پیش از تلاش دوباره، تاریخچه را بررسی کنید', code)
