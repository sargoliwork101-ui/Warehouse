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
        logic = (ROOT / 'static/js/entry/logic.js').read_text(encoding='utf8')
        entry = (ROOT / 'static/js/entry/page.jsx').read_text(encoding='utf8')
        self.assertIn('entry/search.js', html)
        self.assertLess(html.index('entry/search.js'), html.index('entry/logic.js'))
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

class SearchPanelStickyTest(unittest.TestCase):
    """مورد ۱ — پنل «جستجوی قطعه» هنگام اسکرول نباید برود پایین؛ بالای صفحه ثابت بماند."""

    def _read(self, *parts):
        return (ROOT.joinpath(*parts)).read_text(encoding='utf8')

    def test_panel_css_is_sticky_with_opaque_background(self):
        css = self._read('static', 'js', 'entry', 'styles.css')
        match = __import__('re').search(r'\.entry-search-panel\s*\{([^}]*)\}', css)
        self.assertIsNotNone(match, 'rule اصلی .entry-search-panel پیدا نشد')
        block = match.group(1)
        self.assertIn('position: sticky', block, 'پنل جستجو sticky نیست (با اسکرول می‌رود پایین)')
        self.assertIn('top:', block, 'پنل sticky بدون top ندارد')
        self.assertIn('background', block,
                      'پنل sticky به پس‌زمینهٔ مات نیاز دارد تا محتوا از زیرش دیده نشود')

    def test_list_header_sticks_below_the_panel(self):
        """هدر ستون لیست نباید پشت پنل ثابت پنهان شود؛ زیر آن بچسبد"""
        page = self._read('static', 'js', 'entry', 'page.jsx')
        css = self._read('static', 'js', 'entry', 'styles.css')
        self.assertIn('entry-list-header', page, 'کلاس entry-list-header به هدر لیست داده نشده')
        self.assertNotIn('sticky top-0 z-20', page,
                         'هدر لیست هنوز top-0 دارد؛ باید با متغیر پنل جا به جا شود')
        self.assertIn('var(--entry-search-h', css,
                      'هدر لیست از متغیر ارتفاع پنل استفاده نمی‌کند')

    def test_panel_height_is_published_to_css_variable(self):
        panel = self._read('static', 'js', 'entry', 'search-panel.jsx')
        self.assertIn('--entry-search-h', panel,
                      'پنل ارتفاع خود را به متغیر CSS نمی‌دهد؛ هدر نمی‌داند کجا بچسبد')


if __name__ == '__main__': unittest.main()
