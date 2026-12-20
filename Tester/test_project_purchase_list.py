"""Purchase-list fields and print template contract for project shortages."""
import os
import sys
import json
import shutil
import subprocess
import unittest
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase

ROOT = Path(__file__).resolve().parent.parent

class ProjectPurchaseListTest(FlowBase):
    def test_shortage_contains_buying_specs_and_snapshot_time(self):
        self.add_part(qty=1)
        part = self.get('/api/parts').get_json()[0]
        project = self.post('/api/projects/save', {'name': 'بررسی'}).get_json()['id']
        self.post('/api/projects/save_details', {'project_id': project,
            'bom': [{'part_id': part['id'], 'required_qty': 10}], 'costs': []})
        result = self.post('/api/projects/deduct', {'project_id': project, 'count': 1}).get_json()
        self.assertGreater(result['checked_at'], 0)
        row = result['shortages'][0]
        for key in ('package', 'watt', 'tolerance', 'tech', 'vendor_name'):
            self.assertIn(key, row)
        self.assertEqual(row['package'], '0603')
        self.assertEqual(row['missing'], 9)
        self.assertEqual(self.stock(part['id']), 1)

    @unittest.skipUnless(shutil.which('node'), 'Node.js is required')
    def test_print_escapes_values_and_only_uses_supplied_final_quantities(self):
        script = ROOT / 'Tester/ui_purchase_template.js'
        out = subprocess.run(['node', str(script)], capture_output=True, text=True, timeout=30)
        self.assertEqual(out.returncode, 0, out.stderr)
        report = json.loads(out.stdout)
        self.assertTrue(report['available'])
        self.assertTrue(report['validation'])
        self.assertTrue(report['blocked'])
        self.assertTrue(report['zero'])
        self.assertTrue(report['escaped'])
        self.assertTrue(report['math'])
        self.assertTrue(report['final'])
        self.assertTrue(report['unset'])
        self.assertTrue(report['landscape'])
