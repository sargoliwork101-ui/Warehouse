# -*- coding: utf-8 -*-
"""
@file  Tester/test_parts_compare.py
@brief قفل قابلیت «مقایسهٔ قطعه‌ها»: انتخاب چند قطعه و نمایش جدول تفاوت‌ها (۰.۱۶۲).

حالت انتخاب با دکمهٔ مقایسه در فهرست ورود قطعه و تب کسریِ انبار روشن می‌شود؛
پنجره و نوار شناور مشترک در static/js/core/parts-compare.jsx هستند و
خانه‌های متفاوت با رنگ‌های پایهٔ تم (پالت آبی که در themes.css برای هر تم
بازنویسی می‌شود: bg-blue-500/10 و text-blue-200) هایلایت می‌شوند، نه کهربایی ثابت.
"""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMPARE = ROOT / 'static' / 'js' / 'core' / 'parts-compare.jsx'
ENTRY_PAGE = ROOT / 'static' / 'js' / 'entry' / 'page.jsx'
INV_PAGE = ROOT / 'static' / 'js' / 'inventory' / 'page.jsx'
INDEX = ROOT / 'index.html'
ROUTES_PARTS = ROOT / 'server' / 'routes' / 'routes_parts.py'


def _read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


class PartsCompareStructureTest(unittest.TestCase):
    def test_shared_compare_component_and_wiring(self):
        self.assertTrue(COMPARE.exists(), 'کامپوننت مشترک مقایسه باید در core باشد')
        compare = _read(COMPARE)
        for token in (
            'PartsCompareModal',
            'PartsCompareTray',
            'window.PartsCompareModal',
            'window.PartsCompareTray',
            'bg-blue-500/10',
            'text-blue-200',
            'bg-blue-500/20',
            'from-blue-600 to-indigo-600',
            'مقایسهٔ قطعه‌ها',
            'بستن مقایسه',
            'کد اختصاصی',
            'ولتاژ / توان',
            'تولرانس',
            'تکنولوژی',
            'توضیحات',
            'حداقل موجودی',
            'قیمت واحد',
            'قیمت دلاری',
            'محل نگهداری',
            'فروشنده',
        ):
            self.assertIn(token, compare, f'کامپوننت مقایسه باید «{token}» را داشته باشد')
        # نرمال‌سازی کلیدهای دو منبع داده (ورود قطعه: quantity/package و انبار: qty/pkg)
        for token in ('p.quantity', 'p.qty', 'p.package', 'p.pkg', 'p.storage_location', 'p.loc'):
            self.assertIn(token, compare, f'نرمال‌سازی فیلد مقایسه باید {token} را پوشش دهد')
        self.assertIn('/static/js/core/parts-compare.jsx', _read(INDEX),
                      'اسکریپت کامپوننت مقایسه باید در index.html لود شود')
        # ظاهر مقایسه باید مثل بقیهٔ برنامه و هماهنگ با تم باشد: نه رنگ کهربایی ثابت، نه بنفش ثابت
        self.assertNotIn('amber', compare, 'هایلایت تفاوت نباید رنگ ثابت کهربایی باشد')
        self.assertNotIn('to-purple-600', compare, 'دکمهٔ مقایسه نباید انتهای بنفش ثابت داشته باشد')
        # سطح‌های تیرهٔ مقایسه/نوار شناور (bg-[#0d1320]) باید در تم‌های غیرپیش‌فرض بازنویسی شوند
        themes = _read(ROOT / 'static' / 'themes.css')
        self.assertIn('.bg-\\[\\#0d1320\\]', themes, 'سطح #0d1320 مقایسه باید برای هر تم بازنویسی شود')
        self.assertIn('var(--t-s1)', themes)

    def test_entry_and_inventory_pages_wire_compare_mode(self):
        entry = _read(ENTRY_PAGE)
        for token in (
            'entry-compare-toggle',
            'entry-compare-checkbox',
            'usePartsCompare',
            'toggleComparePart',
            'PartsCompareToggleButton',
            'PartsCompareCheckbox',
            'PartsCompareUi',
        ):
            self.assertIn(token, entry, f'فهرست ورود قطعه باید مقایسه را وصل کند ({token})')
        inventory = _read(INV_PAGE)
        for token in (
            'inventory-compare-toggle',
            'inventory-compare-checkbox',
            'usePartsCompare',
            'toggleComparePart',
            'PartsCompareToggleButton',
            'PartsCompareCheckbox',
            'PartsCompareUi',
        ):
            self.assertIn(token, inventory, f'صفحهٔ انبار باید مقایسه را وصل کند ({token})')

    def test_withdraw_page_wires_compare_and_filtered_count(self):
        withdraw = _read(ROOT / 'static' / 'js' / 'withdraw' / 'page.js')
        for token in (
            'usePartsCompare',
            'withdraw-compare-toggle',
            'withdraw-compare-checkbox',
            'PartsCompareToggleButton',
            'PartsCompareCheckbox',
            'PartsCompareUi',
            'toggleComparePart',
        ):
            self.assertIn(token, withdraw, f'صفحه برداشت باید مقایسه را وصل کند ({token})')
        # عدد داخل پرانتز پنل جستجوی برداشت: تعداد نتایج فیلتر جاری، نه کل انبارِ بریده‌شده با slice(0,50)
        self.assertIn('const matchedParts = useMemo(() => partsList.filter(p => withdrawSearch.matches(p))', withdraw)
        self.assertIn('partCount={matchedParts.length}', withdraw,
                      'عنوان جستجوی برداشت باید تعداد نتایج فیلتر جاری را نشان دهد')
        self.assertNotIn('partCount={partsList.length}', withdraw)
        self.assertIn('{partsList.length} قطعه در انبار', withdraw,
                      'نشان بالای صفحه برداشت همچنان کل انبار را نشان می‌دهد')

    def test_shortages_payload_carries_price_and_description(self):
        routes = _read(ROUTES_PARTS)
        start = routes.index('shortages.append({"id": row[')
        line = routes[start:routes.index('\n', start)]
        for token in ('"toman_price": row[\'toman_price\']', '"usd_rate": row[\'usd_rate\']',
                      '"part_description": row[\'part_description\']'):
            self.assertIn(token, line, f'خروجی کسری انبار باید {token} را هم بدهد تا مقایسه کامل شود')


class PartsCompareBrowserTest(unittest.TestCase):
    """اجرای واقعی انتخاب و مقایسه در jsdom، در هر دو صفحه."""

    def test_compare_in_entry_and_inventory(self):
        try:
            sys.path.insert(0, str(ROOT / 'Tester'))
            import test_ui_pages
            if not test_ui_pages.git_jsdom_available():
                self.skipTest('jsdom در دسترس نیست')
            from flask_test_server import TestServer
        except ImportError:
            self.skipTest('وابستگی تست رابط در دسترس نیست')

        server = TestServer(extra_parts=True).start()
        try:
            cols = ("val, quantity, toman_price, usd_rate, type, part_code, min_quantity, "
                    "package, storage_location, vendor_name, watt, tolerance, tech, part_description")
            server.db.raw.execute(
                f"INSERT INTO parts ({cols}) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                ('RES-A 10k', 0, 2000, 100000, 'Resistor', 'RES000000101', 5,
                 '0603', 'B2', 'فروشنده الف', '0.1W', '5%', 'SMD', 'توضیح قطعه الف'),
            )
            server.db.raw.execute(
                f"INSERT INTO parts ({cols}) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                ('RES-B 20k', 1, 4000, 100000, 'Resistor', 'RES000000102', 10,
                 '0805', 'C3', 'فروشنده ب', '0.25W', '1%', 'DIP', 'توضیح قطعه ب'),
            )
            server.db.commit()
            proc = subprocess.run(
                ['node', str(ROOT / 'Tester' / 'ui_parts_compare.js'), server.url],
                cwd=ROOT, capture_output=True, text=True, timeout=180,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        finally:
            server.stop()


if __name__ == '__main__':
    unittest.main()
