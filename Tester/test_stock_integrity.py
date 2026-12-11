"""کنترل موجودی در ثبت و بازگردانی تاریخچه با پایگاه موقت."""
import os
import subprocess
import unittest
from test_integration_flows import FlowBase


class StockIntegrityTest(FlowBase):
    def test_negative_new_and_merge_leave_inventory_and_log_unchanged(self):
        before = self.get('/api/parts').get_json()
        response = self.add_part(qty=-1)
        self.assertEqual(response.status_code, 400)
        self.assertIn('منفی', response.get_json()['error'])
        self.assertEqual(self.get('/api/parts').get_json(), before)
        self.assertEqual(self.get('/api/log').get_json(), [])
        self.add_part()
        before = self.get('/api/parts').get_json()
        logs = self.get('/api/log').get_json()
        for qty in (-150, -0.5):
            response = self.add_part(qty=qty)
            self.assertEqual(response.status_code, 400)
            self.assertEqual(self.get('/api/parts').get_json(), before)
            self.assertEqual(self.get('/api/log').get_json(), logs)

    def test_zero_new_and_positive_merge_remain_valid(self):
        self.assertEqual(self.add_part(qty=0).status_code, 200)
        self.assertEqual(self.add_part(qty=5).status_code, 200)
        self.assertEqual(self.get('/api/parts').get_json()[0]['quantity'], 5)

    def setup_consumed_entry(self):
        self.add_part()
        part = self.get('/api/parts').get_json()[0]
        self.assertEqual(self.post('/api/withdraw', {'items': [{'id': part['id'], 'qty': 80}]}).status_code, 200)
        entry = next(x for x in self.get('/api/log').get_json() if x['quantity_added'] == 100)
        return part, entry

    def test_edit_log_rejects_shortage_atomically(self):
        part, entry = self.setup_consumed_entry()
        before = self.get('/api/log').get_json()
        response = self.post('/api/log/update', {'log_id': entry['log_id'], 'quantity_added': 70, 'reason': 'تغییر', 'edit_reason': 'تست'})
        self.assertEqual(response.status_code, 400)
        self.assertIn('موجودی', response.get_json()['error'])
        self.assertEqual(self.stock(part['id']), 20)
        self.assertEqual(self.get('/api/log').get_json(), before)

    def test_edit_log_to_zero_stock_and_exit_negative_quantity(self):
        part, entry = self.setup_consumed_entry()
        response = self.post('/api/log/update', {'log_id': entry['log_id'], 'quantity_added': 80, 'reason': 'تغییر', 'edit_reason': 'تست'})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.stock(part['id']), 0)
        exit_log = next(x for x in self.get('/api/log').get_json() if x['quantity_added'] == -80)
        response = self.post('/api/log/update', {'log_id': exit_log['log_id'], 'quantity_added': -70, 'reason': 'برداشت', 'edit_reason': 'تست'})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.stock(part['id']), 10)

    def test_delete_entry_rejects_shortage_atomically(self):
        part, entry = self.setup_consumed_entry()
        before = self.get('/api/log').get_json()
        response = self.client.delete('/api/log/delete/' + str(entry['log_id']), headers=self.headers)
        self.assertEqual(response.status_code, 400)
        self.assertIn('موجودی', response.get_json()['error'])
        self.assertEqual(self.stock(part['id']), 20)
        self.assertEqual(self.get('/api/log').get_json(), before)

    def test_delete_entry_to_zero_and_delete_exit_restore_stock(self):
        part, entry = self.setup_consumed_entry()
        exit_log = next(x for x in self.get('/api/log').get_json() if x['quantity_added'] == -80)
        self.assertEqual(self.client.delete('/api/log/delete/' + str(exit_log['log_id']), headers=self.headers).status_code, 200)
        self.assertEqual(self.stock(part['id']), 100)
        self.assertEqual(self.client.delete('/api/log/delete/' + str(entry['log_id']), headers=self.headers).status_code, 200)
        self.assertEqual(self.stock(part['id']), 0)

    def test_log_operations_lock_rows_before_stock_updates(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        part, entry = self.setup_consumed_entry()
        original = FakeCursor.execute
        seen = []
        def observe(cursor, sql, params=None):
            if 'FOR UPDATE' in sql or 'UPDATE parts SET quantity' in sql:
                seen.append(sql)
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', observe):
            response = self.post('/api/log/update', {'log_id': entry['log_id'], 'quantity_added': 80})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(any('purchase_log' in x and 'FOR UPDATE' in x for x in seen[:-1]))
        self.assertTrue(any('parts' in x and 'FOR UPDATE' in x for x in seen[:-1]))
        self.assertIn('UPDATE parts', seen[-1])

    def test_log_failures_roll_back_stock_and_log(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        part, entry = self.setup_consumed_entry()
        logs = self.get('/api/log').get_json()
        original = FakeCursor.execute
        for kind in ('UPDATE purchase_log', 'DELETE FROM purchase_log'):
            def fail(cursor, sql, params=None):
                if kind in sql:
                    raise RuntimeError('simulated failure')
                return original(cursor, sql, params)
            with patch.object(FakeCursor, 'execute', fail):
                if kind.startswith('UPDATE'):
                    response = self.post('/api/log/update', {'log_id': entry['log_id'], 'quantity_added': 80})
                else:
                    exit_log = next(x for x in logs if x['quantity_added'] == -80)
                    response = self.client.delete('/api/log/delete/' + str(exit_log['log_id']), headers=self.headers)
            self.assertEqual(response.status_code, 500)
            self.assertEqual(self.stock(part['id']), 20)
            self.assertEqual(self.get('/api/log').get_json(), logs)

    def test_merge_locks_matching_part_before_changing_stock(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        self.add_part()
        original = FakeCursor.execute
        seen = []
        def observe(cursor, sql, params=None):
            if 'FOR UPDATE' in sql or 'UPDATE parts SET quantity' in sql:
                seen.append(sql)
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', observe):
            self.assertEqual(self.add_part(qty=5).status_code, 200)
        self.assertTrue(any('parts' in x and 'FOR UPDATE' in x for x in seen[:-1]))
        self.assertIn('UPDATE parts', seen[-1])

    def test_log_error_message_and_modal_behavior(self):
        path = os.path.join(os.path.dirname(__file__), 'ui_stock_log_errors.js')
        result = subprocess.run(['node', path], capture_output=True, text=True, timeout=30)
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == '__main__':
    unittest.main()
