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

    def test_glass_panel_uses_overflow_clip_not_hidden(self):
        """ریشه رفتاری در مرورگر واقعی: .glass-panel با overflow:hidden صفحه‌ی ورود
        scrollport می‌سازد (حتی وقتی خودش اسکرول نمی‌شود) و پنل sticky را هنگام اسکرول
        ستون فهرست با محتوا می‌برد. overflow:clip همان کلیپ گوشه‌ها/افکت‌های بلور را
        نگه می‌دارد ولی scrollport نمی‌سازد و sticky را آزاد می‌کند."""
        import re
        css = (ROOT / 'static' / 'js' / 'inventory' / 'styles.css').read_text(encoding='utf8')
        css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)  # کامنت‌ها متن دلخواه دارند؛ فقط rule اصلی سنجیده شود
        m = re.search(r'\.glass-panel\s*\{([^}]*)\}', css)
        self.assertIsNotNone(m, 'rule پایه .glass-panel در inventory/styles.css پیدا نشد')
        self.assertNotRegex(m.group(1), r'overflow:\s*hidden',
                           'overflow:hidden روی .glass-panel پنل sticky را می‌شکند')
        self.assertIn('overflow: clip', m.group(1),
                      'کلیپ گوشه‌ها باید با overflow: clip بماند تا sticky کار کند')
        # دیالوگ‌ها/ستون‌هایی که خودشان کلاس overflow دارند نباید با clip غیراسکرول‌پذیر شوند
        self.assertIn('.glass-panel.overflow-auto { overflow: auto; }', css,
                      'utility های overflow باید از rule blanket مهم‌تر باشند (specificity بالاتر)')
        self.assertIn('.glass-panel.overflow-y-auto { overflow-y: auto; }', css)
        self.assertIn('.glass-panel.overflow-hidden { overflow: hidden; }', css)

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


class SearchPanelLayoutTest(unittest.TestCase):
    """مورد ۲ و ۳ — ضربدر پاک‌کن و دکمهٔ سبز «افزودن شرط» داخل کادر ورودی؛ اینتر هم اضافه کند."""

    def _panel(self):
        return (ROOT / 'static' / 'js' / 'entry' / 'search-panel.jsx').read_text(encoding='utf8')

    def _css(self):
        return (ROOT / 'static' / 'js' / 'entry' / 'styles.css').read_text(encoding='utf8')

    def test_clear_and_add_live_inside_the_input_box(self):
        import re
        panel = self._panel()
        match = re.search(r'<div className="entry-search-field">(.*?)</div>', panel, re.S)
        self.assertIsNotNone(match, 'کادر `.entry-search-field` دور ورودی وجود ندارد')
        block = match.group(1)
        self.assertIn('entry-search-clear', block, 'ضربدر پاک‌کن باید داخل کادر باشد (مورد ۲)')
        self.assertIn('aria-label="پاک کردن جستجو"', block)
        self.assertIn('entry-search-add', block, 'دکمهٔ افزودن باید داخل کادر باشد (مورد ۳)')

    def test_old_outside_buttons_are_gone(self):
        """دکمه‌های متنیِ قبلی کنار کادر نباید بمانند (شلوغی قبل رفع شود)"""
        panel = self._panel()
        self.assertNotIn('onClick={addCondition}>', panel,
                         'دکمهٔ متنی قدیمی «افزودن شرط» هنوز بیرون از کادر است')
        self.assertEqual(panel.count('entry-search-clear'), 1,
                         'ضربدر پاک‌کن فقط باید یک بار و داخل کادر باشد')

    def test_add_button_is_green(self):
        import re
        css = self._css()
        self.assertRegex(css, r'\.entry-search-add\s*\{[^}]*background:\s*#22c55e',
                         'دکمهٔ افزودن داخل کادر باید سبز باشد (مورد ۳)')

    def test_enter_adds_condition(self):
        panel = self._panel()
        self.assertIn("e.key === 'Enter'", panel,
                      'اینتر باید شرط را اضافه کند (مورد ۳)')

    def test_category_field_offers_existing_categories_as_select(self):
        # وقتی فیلد روی «دسته» است، به‌جای تایپ آزاد فهرست دسته‌های موجود می‌آید تا کاربر انتخاب کند.
        panel = self._panel()
        self.assertIn('categoryOptions', panel, 'پنل فهرست دسته‌های موجود را نمی‌گیرد')
        self.assertIn("field === 'category'", panel, 'حالت انتخاب دسته در پنل نیست')
        self.assertIn('aria-label="مقدار دسته"', panel, 'برای دسته باید selects فهرست باشد نه ورودی متن')

    def test_entry_and_withdraw_pass_category_options(self):
        entry_page = (ROOT / 'static/js/entry/page.jsx').read_text(encoding='utf-8')
        withdraw = (ROOT / 'static/js/withdraw/page.js').read_text(encoding='utf-8')
        self.assertIn('categoryOptions={categoryOptions}', entry_page, 'صفحه ورود دسته‌ها را به پنل نمی‌دهد')
        self.assertIn('categoryOptions={categoryOptions}', withdraw, 'صفحه برداشت دسته‌ها را به پنل نمی‌دهد')


if __name__ == '__main__': unittest.main()
