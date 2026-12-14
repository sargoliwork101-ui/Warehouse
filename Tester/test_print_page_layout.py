"""Real Chromium/PDF regression test, optional browser dependencies supplied externally."""
import json, os, subprocess, sys, tempfile, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

@unittest.skipUnless(os.environ.get('RUN_PRINT_BROWSER_TEST') == '1', 'optional real Chromium test')
class PrintPageLayoutTest(unittest.TestCase):
    def test_report_headers_and_signatures_are_on_every_page(self):
        from pypdf import PdfReader
        with tempfile.TemporaryDirectory() as folder:
            result = subprocess.run(['node', str(ROOT/'Tester/ui_print_pdf.js'), folder], cwd=ROOT, capture_output=True, text=True, timeout=90)
            self.assertEqual(result.returncode, 0, result.stderr)
            for name in ('purchase','bom','withdraw','inventory'):
                for count in (3,90):
                    reader = PdfReader(str(Path(folder)/f'{name}-{count}.pdf'))
                    if count == 90: self.assertGreater(len(reader.pages), 1, name)
                    else: self.assertEqual(len(reader.pages), 1, name)
                    for number,page in enumerate(reader.pages,1):
                        positions = {}
                        def visit(text, cm, tm, font, size):
                            for marker in ('HEADERMARK','FOOTERMARK','COL'):
                                if marker in text: positions.setdefault(marker, []).append(tm[5]*cm[3]+cm[5])
                        text = page.extract_text(visitor_text=visit)
                        with self.subTest(report=name,count=count,page=number):
                            self.assertIn('HEADERMARK', positions)
                            self.assertIn('FOOTERMARK', positions)
                            self.assertGreater(min(positions['HEADERMARK']), float(page.mediabox.height)*0.80)
                            self.assertLess(max(positions['FOOTERMARK']), float(page.mediabox.height)*0.20)
                            if 'PART' in text or 'ROWMARK' in text:
                                self.assertIn('COL', positions)
                            if 'COL' in positions:
                                self.assertGreater(min(positions['HEADERMARK']), max(positions['COL']))
            palette = json.loads((Path(folder)/'palette.json').read_text())
            for name, colors in palette.items():
                for mode in ('screen', 'print'):
                    with self.subTest(report=name, mode=mode):
                        self.assertEqual(colors[mode]['paper'], 'rgb(255, 255, 255)')
                        self.assertEqual(colors[mode]['body'], 'rgb(255, 255, 255)')
                        self.assertEqual(colors[mode]['headBg'], 'rgb(239, 247, 245)')
                        self.assertEqual(colors[mode]['headFg'], 'rgb(23, 44, 48)')
                        self.assertEqual(colors[mode]['cellBg'], 'rgb(255, 255, 255)')
                        self.assertEqual(colors[mode]['secondCellBg'], 'rgb(255, 255, 255)')
                        if name == 'bom':
                            self.assertEqual(colors[mode]['metaBg'], 'rgb(255, 255, 255)')
                            self.assertEqual(colors[mode]['totalBg'], 'rgb(255, 255, 255)')
                self.assertEqual(colors['frameBg'], 'rgba(0, 0, 0, 0)', name)
                self.assertEqual(colors['excluded']['background'], 'rgb(226, 232, 240)', name)
                self.assertEqual(colors['excluded']['opacity'], '0.35', name)
            for name in ('purchase', 'bom', 'withdraw', 'inventory'):
                data = PdfReader(str(Path(folder)/f'{name}-3.pdf')).pages[0].get_contents().get_data()
                self.assertIn(b'.9373 .9686 .9608', data, f'{name}: header tint not rendered in PDF')
            hidden = PdfReader(str(Path(folder)/'purchase-hidden.pdf')).pages[0].extract_text()
            self.assertNotIn('CODE0', hidden)
            self.assertIn('PART0', hidden)
