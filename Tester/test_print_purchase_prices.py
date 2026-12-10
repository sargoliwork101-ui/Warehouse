"""Print font and historical purchase comparison contracts."""
import os, sys, unittest, subprocess
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase
ROOT = Path(__file__).resolve().parent.parent

class PrintPurchasePricesTest(FlowBase):
    def test_last_entry_prices_not_current_part_or_exit(self):
        self.add_part(qty=1)
        part = self.get('/api/parts').get_json()[0]
        self.db.raw.execute("INSERT INTO purchase_log(part_id,quantity_added,unit_price,usd_rate,operation_type) VALUES (?, 3, 24000, 12000, 'ENTRY (Refill)')", (part['id'],))
        self.db.raw.execute("INSERT INTO purchase_log(part_id,quantity_added,unit_price,usd_rate,operation_type) VALUES (?, -1, 999, 1, 'EXIT (Project)')", (part['id'],))
        self.db.raw.execute('UPDATE parts SET toman_price=999, usd_rate=1 WHERE id=?', (part['id'],))
        self.db.commit()
        project = self.post('/api/projects/save', {'name':'تست'}).get_json()['id']
        self.post('/api/projects/save_details', {'project_id':project,'bom':[{'part_id':part['id'],'required_qty':10}],'costs':[]})
        row = self.post('/api/projects/deduct', {'project_id':project,'count':1}).get_json()['shortages'][0]
        self.assertEqual(row['last_purchase_price'], 24000)
        self.assertEqual(row['last_purchase_usd_rate'], 12000)
        self.assertEqual(self.stock(part['id']), 1)

    def test_missing_and_invalid_recent_entry_do_not_fall_back_to_older_price(self):
        self.add_part(qty=1)
        part = self.get('/api/parts').get_json()[0]
        self.db.raw.execute("DELETE FROM purchase_log WHERE part_id=?", (part['id'],))
        self.db.commit()
        project = self.post('/api/projects/save', {'name':'تست'}).get_json()['id']
        self.post('/api/projects/save_details', {'project_id':project,'bom':[{'part_id':part['id'],'required_qty':10}],'costs':[]})
        def shortage():
            return self.post('/api/projects/deduct', {'project_id':project,'count':1}).get_json()['shortages'][0]
        self.assertIsNone(shortage()['last_purchase_price'])
        self.db.raw.execute("INSERT INTO purchase_log(part_id,quantity_added,unit_price,usd_rate,operation_type) VALUES (?, 3, 100, 10, 'ENTRY (New)')", (part['id'],))
        self.db.raw.execute("INSERT INTO purchase_log(part_id,quantity_added,unit_price,usd_rate,operation_type) VALUES (?, 1, 200, 0, 'ENTRY (Refill)')", (part['id'],))
        self.db.commit()
        self.assertEqual(shortage()['last_purchase_price'], 200)
        self.assertEqual(shortage()['last_purchase_usd_rate'], 0)

    def test_print_templates_use_offline_font_and_wait_for_it(self):
        for name in ('static/js/projects page-print.js', 'static/js/withdraw page-print.js', 'static/js/inventory-logic.js'):
            text = (ROOT/name).read_text(encoding='utf8')
            with self.subTest(name=name):
                self.assertIn('/static/fonts/Vazirmatn-Regular.ttf', text)
                self.assertIn('/static/js/print-preview.js', text)
                self.assertNotIn('font-family: monospace', text)
                self.assertNotIn("font-family: 'Consolas'", text)

    def test_preview_waits_for_fonts_before_printing(self):
        self.assertIn('document.fonts.ready', (ROOT / 'static/js/print-preview.js').read_text(encoding='utf8'))

    def test_purchase_print_prices_and_signatures(self):
        p = subprocess.run(['node', str(ROOT/'Tester/ui_print_prices.js')], capture_output=True, text=True)
        self.assertEqual(p.returncode, 0, p.stderr)
