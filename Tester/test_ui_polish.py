# -*- coding: utf-8 -*-
"""
@file  Tester/test_ui_polish.py
@brief ۰.۱۰۷ — سه مورد درخواستی کاربر:
       ۱) گروه‌بندی ۴تایی منوی سایدبار (گزینه ب): کار روزمره | پروژه‌ها |
          اطلاعات و گزارش‌ها | مدیریت سیستم — بدون برچسب انگلیسی.
       ۲) دکمه راهنمای «؟» کوچک‌تر از متن + کلیک مستقیم = باز شدن پاپ‌آپ
          راهنما روی همان بخش؛ دکمه کنار تیتر همه صفحات اصلی.
       ۳) همه فونت‌ها (sans/mono/serif) وزیرمتن.
"""
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT / 'static/js/core/main-application.js'
GUIDE_PAGES = {
    'static/js/core/dashboard.js': 'start',
    'static/js/entry/page.jsx': 'entry',
    'static/js/withdraw/page.js': 'withdraw',
    'static/js/inventory/page.jsx': 'inventory',
    'static/js/projects/list.js': 'projects',
    'static/js/log/page.js': 'log',
    'static/js/contacts/page.js': 'contacts',
    'static/js/admin/backup.js': 'backup',
    'static/js/admin/users.js': 'users',
    'static/js/admin/server.js': 'settings',
}


class SidebarGroupingTest(unittest.TestCase):
    def setUp(self):
        self.src = MAIN.read_text(encoding='utf-8')

    def test_four_persian_group_labels(self):
        for label in ('کار روزمره', 'پروژه‌ها', 'اطلاعات و گزارش‌ها', 'مدیریت سیستم'):
            self.assertIn(f'>{label}<', self.src, f'برچسب گروه {label} نیست')

    def test_english_group_labels_removed(self):
        self.assertNotIn('>Management<', self.src, 'برچسب انگلیسی Management باید حذف شود')
        self.assertNotIn('>Reports<', self.src, 'برچسب انگلیسی Reports باید حذف شود')

    def test_group_order_and_membership(self):
        """ترتیب گروه‌ها و جای contacts/log (اطلاعات، نه گزارش‌ها)."""
        pos = {label: self.src.index(f'>{label}<') for label in
               ('کار روزمره', 'پروژه‌ها', 'اطلاعات و گزارش‌ها', 'مدیریت سیستم')}
        self.assertLess(pos['کار روزمره'], pos['پروژه‌ها'])
        self.assertLess(pos['پروژه‌ها'], pos['اطلاعات و گزارش‌ها'])
        self.assertLess(pos['اطلاعات و گزارش‌ها'], pos['مدیریت سیستم'])
        # تامین‌کنندگان و تاریخچه بعد از برچسب اطلاعات و قبل از مدیریت سیستم
        info, mgmt = pos['اطلاعات و گزارش‌ها'], pos['مدیریت سیستم']
        for tab in ("setActiveTab('contacts')", "setActiveTab('log')"):
            i = self.src.index(tab)
            self.assertTrue(info < i < mgmt, f'{tab} خارج از گروه اطلاعات است')


class GuideHelpTest(unittest.TestCase):
    def setUp(self):
        self.ui = (ROOT / 'static/js/core/ui-components.js').read_text(encoding='utf-8')

    def test_guide_help_is_small_and_dispatches_directly(self):
        """«؟» کوچک (h-4) و کلیکش مستقیم پاپ‌آپ راهنما را روی بخش باز می‌کند."""
        self.assertIn('window.GuideHelp', self.ui)
        self.assertIn("new CustomEvent('open-user-guide'", self.ui)
        self.assertIn('detail: section', self.ui)
        # اندازه کوچک‌تر از w-5/h-5 قبلی
        self.assertIn('h-4', self.ui.split('const GuideHelp')[1][:600])
        # دیالوگ واسط حذف شده (کلیک مستقیم)
        self.assertNotIn('راهنمای حداقل موجودی و نقطه سفارش', self.ui,
                         'دیالوگ واسط باید حذف شود تا کلیک مستقیم به راهنما برود')

    def test_every_main_page_title_has_guide_link(self):
        for rel, section in GUIDE_PAGES.items():
            with self.subTest(page=rel):
                text = (ROOT / rel).read_text(encoding='utf-8')
                self.assertIn(f'<window.GuideHelp section="{section}"', text,
                              f'دکمه راهنما با بخش {section} در {rel} نیست')

    def test_minimum_stock_guide_uses_shared_component(self):
        self.assertIn('const MinimumStockGuide = () =>', self.ui)
        self.assertIn('section="minimum"', self.ui)


class FontTest(unittest.TestCase):
    def test_all_tailwind_font_families_are_vazirmatn(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        for family in ('sans', 'mono', 'serif'):
            self.assertIn(f"{family}: ['Vazirmatn'", html,
                          f'خانواده فونت {family} وزیرمتن نیست')

    def test_local_vazirmatn_files_exist(self):
        fonts = ROOT / 'static/fonts'
        self.assertTrue((fonts / 'Vazirmatn-Regular.ttf').exists())
        self.assertTrue((fonts / 'Vazirmatn-Bold.ttf').exists())

    def test_vazirmatn_ships_with_the_offline_build(self):
        # فونت باید همراه برنامه نصب شود (نه وابسته به نصب بودن آن روی ویندوز کاربر):
        # هر دو فایل در مانیفست دارایی آفلاین باشند تا بیلد آن‌ها را داخل خروجی کپی کند.
        manifest = (ROOT / 'requirements' / 'offline-assets.txt').read_text(encoding='utf-8')
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        for name in ('static/fonts/Vazirmatn-Regular.ttf', 'static/fonts/Vazirmatn-Bold.ttf'):
            self.assertIn(name, manifest, f'{name} در مانیفست آفلاین نیست؛ داخل نصب نمی‌رود')
            self.assertIn(f"url('/{name}')", html, f'برای {name} فونت‌فیس لوکال نیست')


class WithdrawSearchAndHoverTest(unittest.TestCase):
    # جستجوی برداشت باید دقیقاً پنل و موتور صفحهٔ ورود قطعه باشد؛ ورودی هوشمند و
    # چیپ‌های دستهٔ مدل قبلی حذف می‌شوند. کارت هاورشده هم باید بالای همسایه‌ها بیاید.
    def setUp(self):
        self.text = (ROOT / 'static/js/withdraw/page.js').read_text(encoding='utf-8')

    def test_withdraw_uses_entry_search_panel(self):
        self.assertIn('window.EntrySearchPanel', self.text, 'پنل جستجوی ورود قطعه در برداشت نیست')
        self.assertIn('EntrySearchEngine.compile', self.text, 'موتور جستجوی برداشت، موتور ورود قطعه نیست')
        self.assertNotIn('جستجوی هوشمند', self.text, 'مدل جستجوی قبلی برداشت حذف نشده است')
        self.assertNotIn('selectedCategory', self.text, 'چیپ‌های دستهٔ مدل قبلی حذف نشده‌اند')
        self.assertNotIn('searchTerm', self.text, 'ورودی جستجوی قبلی حذف نشده است')

    def test_withdraw_card_hover_stays_above_neighbors(self):
        self.assertIn('hover:-translate-y-1', self.text, 'بالا آمدن کارت هنگام هاور حذف شده است')
        self.assertIn('hover:z-10', self.text, 'کارت هاورشده زیر کارت‌های بعدی می‌رود')
        self.assertIn('gap-4 pt-2 pb-20', self.text, 'سایه/لبهٔ بالایی کارت ردیف اول باید فضای تنفس داشته باشد')


if __name__ == '__main__':
    unittest.main()
