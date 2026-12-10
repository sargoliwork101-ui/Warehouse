"""Project deductions must wait for all required stock, even with legacy force."""
import os
import sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase

class ProjectSafeDeductTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.add_part()
        self.part_id = self.get('/api/parts').get_json()[0]['id']
        self.project_id = self.post('/api/projects/save', {'name': 'آزمایش'}).get_json()['id']

    def save_bom(self, required=10):
        return self.post('/api/projects/save_details', {'project_id': self.project_id,
            'bom': [{'part_id': self.part_id, 'required_qty': required}], 'costs': []})

    def test_force_flag_never_bypasses_shortage(self):
        self.save_bom(required=10)
        before = len(self.get('/api/log').get_json())
        result = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 11, 'force': True}).get_json()
        self.assertEqual(result['status'], 'shortage')
        self.assertEqual(result['shortages'][0]['missing'], 10)
        self.assertEqual(self.stock(self.part_id), 100)
        self.assertEqual(len(self.get('/api/log').get_json()), before)

    def test_deduction_after_restock_succeeds(self):
        self.save_bom(required=10)
        self.assertEqual(self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 11}).get_json()['status'], 'shortage')
        self.db.raw.execute('UPDATE parts SET quantity = 110 WHERE id = ?', (self.part_id,))
        self.db.commit()
        self.assertTrue(self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 11}).get_json()['success'])
        self.assertEqual(self.stock(self.part_id), 0)

    def test_duplicate_bom_is_added_before_deduct(self):
        self.save_bom(required=60)
        self.db.raw.execute('INSERT INTO project_bom (project_id, part_id, quantity) VALUES (?, ?, ?)', (self.project_id, self.part_id, 60))
        self.db.commit()
        result = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1, 'force': True}).get_json()
        self.assertEqual(result['status'], 'shortage')
        self.assertEqual(result['shortages'][0]['required'], 120)
        self.assertEqual(self.stock(self.part_id), 100)

    def test_project_deduct_rejects_bad_count_without_changes(self):
        self.save_bom(required=1)
        for count in (0, -1, True, 1.5, '2'):
            with self.subTest(count=count):
                result = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': count})
                self.assertEqual(result.status_code, 400)
                self.assertEqual(self.stock(self.part_id), 100)

    def test_source_no_force_button(self):
        root = Path(__file__).resolve().parent.parent
        bom = (root / 'static/js/projects page-bom.js').read_text(encoding='utf8')
        logic = (root / 'static/js/projects page-logic.js').read_text(encoding='utf8')
        self.assertNotIn('برداشت اجباری موجودی فعلی', bom)
        self.assertNotIn('handleDeduct(true)', bom)
        self.assertNotIn('force: force', logic)

    def test_lock_rows_before_any_stock_update(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        self.save_bom(required=1)
        original = FakeCursor.execute
        seen = []
        def observe(cursor, sql, params=None):
            if 'FOR UPDATE' in sql or 'UPDATE parts SET quantity' in sql:
                seen.append(sql)
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', observe):
            result = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1})
        self.assertTrue(result.get_json()['success'])
        self.assertGreaterEqual(sum('FOR UPDATE' in sql for sql in seen), 3)
        self.assertTrue(all('FOR UPDATE' in sql for sql in seen[:-1]))
        self.assertIn('UPDATE parts', seen[-1])

    def test_log_failure_rolls_back_stock(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        self.save_bom(required=1)
        original = FakeCursor.execute
        def fail(cursor, sql, params=None):
            if 'INSERT INTO purchase_log' in sql:
                raise RuntimeError('simulated')
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', fail):
            response = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1})
        self.assertEqual(response.status_code, 500)
        self.assertEqual(self.stock(self.part_id), 100)

    def test_all_shortages_listed_and_no_valid_items_deducted(self):
        self.add_part(val='قطعه دیگر', qty=1)
        other = next(p for p in self.get('/api/parts').get_json() if p['val'] == 'قطعه دیگر')
        self.save_bom(required=101)
        self.db.raw.execute('INSERT INTO project_bom (project_id, part_id, quantity) VALUES (?, ?, ?)', (self.project_id, other['id'], 3))
        self.db.commit()
        body = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1}).get_json()
        self.assertEqual(len(body['shortages']), 2)
        self.assertEqual(self.stock(self.part_id), 100)
        self.assertEqual(self.stock(other['id']), 1)

    def test_visible_bom_mismatch_does_not_deduct(self):
        self.save_bom(required=5)
        response = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1,
            'expected_bom': [{'part_id': self.part_id, 'quantity': 10}]})
        self.assertEqual(response.status_code, 409)
        self.assertEqual(self.stock(self.part_id), 100)

    def test_matching_visible_bom_can_deduct(self):
        self.save_bom(required=5)
        response = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1,
            'expected_bom': [{'part_id': self.part_id, 'quantity': 5}]})
        self.assertTrue(response.get_json()['success'])
        self.assertEqual(self.stock(self.part_id), 95)
