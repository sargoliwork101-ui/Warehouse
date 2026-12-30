"""۰.۱۰۵ — منوی «مدیریت لیست‌ها»، صفحه تنظیمات دوبخشی، تیک تم بدون lucide، آیکون برنامه."""
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class SidebarMenuTest(unittest.TestCase):
    def setUp(self):
        self.main = (ROOT / 'static/js/core/main-application.js').read_text(encoding='utf-8')

    def test_management_menu_is_renamed(self):
        """منوی لیست‌ها به «مدیریت لیست‌ها» تغییر نام داده شده."""
        self.assertIn('مدیریت لیست‌ها و انبارها', self.main)
        # دکمه سایدبار management دیگر «تنظیمات» نیست
        mgmt_line = next(line for line in self.main.splitlines() if "setActiveTab('management')" in line and '<button' in line)
        self.assertIn('مدیریت لیست‌ها و انبارها', mgmt_line)

    def test_settings_menu_is_single_and_renamed(self):
        """به جای «تنظیمات سرور» یک منوی «تنظیمات» در سایدبار است."""
        self.assertIn('<span className="font-bold">تنظیمات</span>', self.main)
        self.assertNotIn('<span className="font-bold">تنظیمات سرور</span>', self.main,
                         'دکمه جداگانه «تنظیمات سرور» باید حذف و در منوی تنظیمات ادغام شود')


class SettingsPageTabsTest(unittest.TestCase):
    def setUp(self):
        self.src = (ROOT / 'static/js/admin/server.js').read_text(encoding='utf-8')

    def test_page_has_server_appearance_and_entry_tabs(self):
        """تنظیمات سرور، ظاهر و ورود قطعه تب‌های جداگانه دارند."""
        self.assertIn('settingsTab', self.src, 'state تب‌های تنظیمات نیست')
        self.assertIn("setSettingsTab('server')", self.src)
        self.assertIn("setSettingsTab('appearance')", self.src)
        self.assertIn("setSettingsTab('entry')", self.src)
        self.assertIn('role="tablist"', self.src, 'نوار تب‌ها تعریف نشده')

    def test_entry_tab_updates_shared_component_config(self):
        # تب «ورود قطعه» از ۰.۱۴۸ در server-entry.js است (سقف ۵۰۰ خط)؛
        # انتخاب تب در server.js و بدنهٔ تب در server-entry.js بررسی می‌شود.
        entry_src = (ROOT / 'static/js/admin/server-entry.js').read_text(encoding='utf-8')
        self.assertIn("settingsTab === 'entry'", self.src)
        self.assertIn('usd_decimal_places', entry_src)
        self.assertIn("fetchAPI('/settings/config'", entry_src)
        self.assertIn('onConfigUpdate', entry_src)
        self.assertIn('type="number"', entry_src)
        self.assertIn('min="0"', entry_src)
        self.assertIn('max="6"', entry_src)

    def test_theme_section_is_in_appearance_tab_not_server_tab(self):
        """بخش تم در تب ظاهر برنامه رندر می‌شود، نه داخل کارت تنظیمات سرور."""
        self.assertIn("settingsTab === 'appearance'", self.src)
        # تیک انتخاب تم نباید با lucide رندر شود (علت خطای removeChild)
        self.assertNotIn('check-circle-2', self.src,
                         'تیک تم با lucide رندر می‌شود؛ باید SVG درون‌خطی باشد')
        self.assertIn('theme === t.id && <svg', self.src.replace('\n', ' ').replace('  ', ' '))


class SettingsSectionsCategorizationTest(unittest.TestCase):
    def setUp(self):
        self.src = (ROOT / 'static/js/admin/server.js').read_text(encoding='utf-8')

    def test_db_section_has_category_title_like_others(self):
        """بخش دیتابیس هم مثل Binaries و دسترسی سایت‌ها عنوان دسته دارد."""
        self.assertIn('اتصال دیتابیس', self.src, 'عنوان دسته برای بخش دیتابیس نیست')
        self.assertIn('data-lucide="database"', self.src)

    def test_tab_bar_is_segmented_not_floating(self):
        """نوار تب‌ها یک نوار یکپارچه (segmented) است، نه دکمه‌های شناور."""
        self.assertIn('inline-flex', self.src.split('role="tablist"')[0][-200:],
                      'نوار تب‌ها ظاهر یکپارچه ندارد')


class WindowRuntimeIconTest(unittest.TestCase):
    """آیکون پنجره WebView باید در زمان اجرا هم (منبع و نسخه فشرده) لوگو شود."""

    def test_services_sets_window_icon_on_shown(self):
        src = (ROOT / 'server/core/services.py').read_text(encoding='utf-8')
        self.assertIn('_apply_window_icon', src, 'وابستن آیکون پنجره در services نیست')
        self.assertIn('events.shown', src, 'آیکون باید بعد از نمایش پنجره اعمال شود')
        self.assertIn('warehouse.ico', src)

    def test_build_bundles_the_ico(self):
        src = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn("'--add-data'", src, 'چرخ دنده build باید ico را همراه ببرد')
        self.assertIn('warehouse.ico', src)


class AppIconTest(unittest.TestCase):
    def test_ico_exists_and_is_wired(self):
        ico = ROOT / 'installer' / 'warehouse.ico'
        self.assertTrue(ico.exists() and ico.stat().st_size > 1000, 'warehouse.ico ساخته نشده')
        setup = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn("'--icon'", setup, 'دستور PyInstaller آیکون ندارد')
        iss = (ROOT / 'installer' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        self.assertIn('SetupIconFile', iss, 'نصب‌کننده آیکون ندارد')

    def test_browser_favicon_is_local_logo(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.assertIn('rel="icon"', html, 'favicon تعریف نشده')
        self.assertIn('/static/logo.png', html)


if __name__ == '__main__':
    unittest.main()
