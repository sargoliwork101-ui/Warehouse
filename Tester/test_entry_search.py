"""آزمون موتور و رابط جستجوی مستقل قطعات."""
import os
import subprocess
import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

class EntrySearchTest(unittest.TestCase):
    def test_engine_and_parentheses(self):
        p = subprocess.run(['node', str(ROOT / 'Tester' / 'ui_entry_search_engine.js')], cwd=ROOT, capture_output=True, text=True, timeout=30)
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)

    def test_module_wiring_and_legacy_filters(self):
        html = (ROOT / 'index.html').read_text(encoding='utf8')
        logic = (ROOT / 'static/js/entry page-logic.js').read_text(encoding='utf8')
        entry = (ROOT / 'static/js/Entry Page.jsx').read_text(encoding='utf8')
        self.assertIn('entry-search.js', html)
        self.assertLess(html.index('entry-search.js'), html.index('entry page-logic.js'))
        self.assertIn('EntrySearchPanel', entry)
        self.assertIn('specConditions', logic)
        self.assertIn('codeFilter', logic)
        self.assertIn('const duplicates =', logic)
        self.assertIn('entrySearch', logic)

    def test_interactive_search_with_existing_filters(self):
        try:
            import test_ui_pages
            if not test_ui_pages.git_jsdom_available():
                self.skipTest('jsdom در دسترس نیست')
            from flask_test_server import TestServer
        except ImportError:
            self.skipTest('وابستگی تست رابط در دسترس نیست')
        server = TestServer().start()
        try:
            server.db.raw.execute("INSERT INTO parts (val,quantity,toman_price,type,part_code,min_quantity,package) VALUES (?,?,?,?,?,?,?)", ('خازن نمونه', 20, 100, 'Capacitor', 'CAP000000002', 1, '0805'))
            server.db.commit()
            p = subprocess.run(['node', str(ROOT / 'Tester/ui_entry_search_browser.js'), server.url], cwd=ROOT, capture_output=True, text=True, timeout=80)
            self.assertEqual(p.returncode, 0, p.stdout + p.stderr)
        finally:
            server.stop()

if __name__ == '__main__': unittest.main()
