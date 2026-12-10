"""Print preview column controls and offline Excel export."""
import io, json, os, subprocess, sys, unittest, zipfile
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase
ROOT = Path(__file__).resolve().parent.parent

class PrintPreviewExportTest(FlowBase):
    def test_excel_is_valid_xlsx_with_text_and_numeric_cells(self):
        rows = [['کد', 'تعداد', 'نهایی'], ['=1+1', 4, 0], ['<قطعه>', 3, None]]
        res = self.post('/api/projects/purchase-xlsx', {'rows':rows})
        self.assertEqual(res.status_code, 200)
        with zipfile.ZipFile(io.BytesIO(res.data)) as z:
            xml = z.read('xl/worksheets/sheet1.xml').decode()
            self.assertIn('=1+1', xml)
            self.assertNotIn('<f>', xml)
            self.assertIn('&lt;قطعه&gt;', xml)
            self.assertIn('<v>0</v>', xml)
            self.assertIn('rightToLeft="1"', xml)

    def test_excel_needs_login(self):
        res = self.client.post('/api/projects/purchase-xlsx', json={'rows': [['data']]})
        self.assertEqual(res.status_code, 401)

    def test_excel_rejects_invalid_input(self):
        self.assertEqual(self.post('/api/projects/purchase-xlsx', {'rows': 'bad'}).status_code, 400)
        self.assertEqual(self.post('/api/projects/purchase-xlsx', {'rows': [[{'x':1}]]}).status_code, 400)
        self.assertEqual(self.post('/api/projects/purchase-xlsx', {'rows': [['x'*2001]]}).status_code, 400)

    def test_all_reports_load_preview_and_purchase_has_export(self):
        for name in ('static/js/projects page-print.js','static/js/withdraw page-print.js','static/js/inventory-logic.js'):
            with self.subTest(file=name):
                self.assertIn('/static/js/print-preview.js', (ROOT/name).read_text(encoding='utf8'))
        self.assertIn('دانلود اکسل', (ROOT/'static/js/projects page-bom.js').read_text(encoding='utf8'))
        self.assertTrue((ROOT/'static/js/print-preview.js').exists())

    def test_preview_column_toggle_and_print_regions(self):
        p = subprocess.run(['node', str(ROOT/'Tester/ui_print_preview.js')], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(p.returncode, 0, p.stderr)
