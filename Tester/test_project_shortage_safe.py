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
        self.project_id = self.create_project('آزمایش').get_json()['id']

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
        # [۰.۱۹۱] شارژ موجودی باید از مسیر واقعی (ثبت ورود) باشد تا سند انباری هم ساخته شود؛
        # نوشتن مستقیم روی parts.quantity دیگر موجودی انبار را بالا نمی‌برد.
        self.add_part(qty=10, reason='تأمین مجدد')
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
        bom = (root / 'static/js/projects/bom.js').read_text(encoding='utf8')
        logic = (root / 'static/js/projects/logic.js').read_text(encoding='utf8')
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

    def test_project_log_retains_snapshot_and_preserves_old_rows(self):
        self.save_bom(required=2)
        self.db.raw.execute("INSERT INTO purchase_log (part_id, part_code, package, storage_location, operation_type) VALUES (?, NULL, NULL, NULL, 'EXIT (Project)')", (self.part_id,))
        self.db.raw.execute("UPDATE parts SET part_code=?, package=?, storage_location=?, usd_rate=? WHERE id=?", ('P123', '0603', 'قفسه A', 80000, self.part_id))
        self.db.commit()
        result = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 2})
        self.assertEqual(result.status_code, 200)
        self.db.raw.execute("UPDATE parts SET part_code='CHANGED', package='NEW', storage_location='B' WHERE id=?", (self.part_id,))
        self.db.commit()
        rows = self.db.raw.execute("SELECT part_code, package, storage_location, quantity_added, reason, unit_price FROM purchase_log WHERE operation_type='EXIT (Project)' ORDER BY log_id").fetchall()
        self.assertEqual(tuple(rows[0][:3]), (None, None, None))
        self.assertEqual(tuple(rows[1][:5]), ('P123', '0603', 'قفسه A', -4, 'پروژه: آزمایش'))
        self.assertEqual(rows[1][5], 1000)
        self.assertEqual(self.stock(self.part_id), 96)
        self.assertEqual(self.db.raw.execute('SELECT usd_rate FROM parts WHERE id=?', (self.part_id,)).fetchone()[0], 80000)

    def test_multiple_project_parts_keep_their_own_codes_and_nullable_fields(self):
        self.add_part(val='قطعه دوم', qty=50)
        other = next(p for p in self.get('/api/parts').get_json() if p['val'] == 'قطعه دوم')
        self.save_bom(required=2)
        self.db.raw.execute('INSERT INTO project_bom (project_id, part_id, quantity) VALUES (?, ?, ?)', (self.project_id, other['id'], 3))
        self.db.raw.execute("UPDATE parts SET part_code='CODE2', package=NULL, storage_location=NULL WHERE id=?", (other['id'],))
        self.db.commit()
        response = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 2})
        self.assertEqual(response.status_code, 200)
        rows = self.db.raw.execute("SELECT part_id, part_code, package, storage_location, quantity_added FROM purchase_log WHERE operation_type='EXIT (Project)' ORDER BY part_id").fetchall()
        snapshots = {r['part_id']: tuple(r)[1:] for r in rows}
        self.assertEqual(snapshots[other['id']], ('CODE2', None, None, -6))
        self.assertEqual(snapshots[self.part_id][1:], ('0603', 'کشوی A1', -4))
        self.assertEqual(self.stock(other['id']), 44)

    def test_failure_in_second_log_rolls_back_all_parts_and_logs(self):
        from unittest.mock import patch
        from fake_mysql import FakeCursor
        self.add_part(val='قطعه دوم', qty=100)
        other = next(p for p in self.get('/api/parts').get_json() if p['val'] == 'قطعه دوم')
        self.save_bom(required=5)
        self.db.raw.execute('INSERT INTO project_bom (project_id, part_id, quantity) VALUES (?, ?, ?)', (self.project_id, other['id'], 5))
        self.db.commit()
        before = self.db.raw.execute('SELECT COUNT(*) FROM purchase_log').fetchone()[0]
        original, seen = FakeCursor.execute, []
        def fail_second(cursor, sql, params=None):
            if 'INSERT INTO purchase_log' in sql:
                seen.append(sql)
                if len(seen) == 2: raise RuntimeError('simulated second log failure')
            return original(cursor, sql, params)
        with patch.object(FakeCursor, 'execute', fail_second):
            result = self.post('/api/projects/deduct', {'project_id': self.project_id, 'count': 1})
        self.assertEqual(result.status_code, 500)
        self.assertEqual(len(seen), 2)
        self.assertEqual(self.stock(self.part_id), 100)
        self.assertEqual(self.stock(other['id']), 100)
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM purchase_log').fetchone()[0], before)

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
