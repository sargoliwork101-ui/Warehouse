# -*- coding: utf-8 -*-
"""
@file  Tester/test_list_icons.py
@brief ۰.۲.۱۱ — آیکون اختصاصی برای هر دسته «و برای هر لیست داخل هر دسته» (ایدهٔ ۰.۲۰۳)

خواستهٔ صاحب پروژه: آیکون فقط برای دسته‌ها کافی نیست؛ هر لیستی که در «مدیریت لیست‌ها» فعال
می‌شود باید آیکون خودش را داشته باشد، آیکون‌ها باید کامل و از هم قابل‌تشخیص باشند و فهرست
محدود به انبار الکترونیکی نباشد.

آنچه آزموده می‌شود:
  ۱) فهرست آیکون‌ها (`core/icon-catalog.js`) واقعاً بزرگ و آفلاین است و هر نامش در همان
     کتابخانهٔ لوکال پروژه وجود دارد (اجرای واقعی با Node روی `static/libs/lucide.min.js`).
  ۲) جستجوی فارسی کار می‌کند (مثلاً «ولتاژ»، «وزن»، «چوب») و پیش‌فرض هر لیست متفاوت است.
  ۳) پنجرهٔ انتخاب آیکون (`admin/icon-picker.jsx`) وجود دارد و آیکون را با SVG واقعی رندر
     می‌کند، نه با `data-lucide` (که تگ `<i>` را با `<svg>` عوض می‌کند و React را می‌شکند).
  ۴) «مدیریت لیست‌ها» آیکون دسته و هر لیست را از همین فهرست می‌خواند و انتخاب را در
     `fields[listName].icon` می‌نویسد؛ ذخیره از همان اندپوینت موجود است (بدون مهاجرت و بدون
     اندپوینت تازه).
"""
import json
import os
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CATALOG = ROOT / 'static' / 'js' / 'core' / 'icon-catalog.js'
PICKER = ROOT / 'static' / 'js' / 'admin' / 'icon-picker.jsx'
LOGIC = ROOT / 'static' / 'js' / 'admin' / 'logic.js'
PAGE = ROOT / 'static' / 'js' / 'admin' / 'page.jsx'
INDEX = ROOT / 'index.html'
ASSETS = ROOT / 'requirements' / 'offline-assets.txt'
LUCIDE = ROOT / 'static' / 'libs' / 'lucide.min.js'
SETTINGS_ROUTE = ROOT / 'server' / 'routes' / 'routes_admin.py'


def read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


def active_html() -> str:
    import re
    return re.sub(r'<!--.*?-->', '', read(INDEX), flags=re.S)


def node_available() -> bool:
    return shutil.which('node') is not None


@unittest.skipIf(not node_available(), 'Node.js نصب نیست')
class IconCatalogRuntimeTest(unittest.TestCase):
    """اجرای واقعی فهرست آیکون‌ها کنار همان لوکال آفلاین پروژه."""

    @classmethod
    def setUpClass(cls):
        script = r"""
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = process.argv[1];

// لوکال پروژه همان‌طور که در مرورگر UMD می‌شود بار می‌شود
const lucideModule = { exports: {} };
const lucideCtx = { module: lucideModule, exports: lucideModule.exports, define: undefined, self: {}, globalThis: {} };
vm.createContext(lucideCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/libs/lucide.min.js'), 'utf8'), lucideCtx);
const lucide = lucideModule.exports;

const window = { lucide };
const ctx = { window, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/js/core/icon-catalog.js'), 'utf8'), ctx);
const C = window.IconCatalog;

const kebab = (name) => name
  .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
  .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
  .toLowerCase();
const known = {};
Object.keys(lucide.icons || {}).forEach((key) => { known[kebab(key)] = true; known[key.toLowerCase()] = true; });

const missing = C.GROUPS.flatMap((group) => group.items.map(([name]) => name)).filter((name) => !known[kebab(name)]);
const defaults = C.LIST_DEFAULTS;
const defaultValues = Object.values(defaults);

console.log(JSON.stringify({
  total: C.total,
  groups: C.GROUPS.length,
  missing,
  search_voltage: C.search('ولتاژ').map((i) => i.name),
  search_weight: C.search('وزن').map((i) => i.name),
  search_wood: C.search('چوب').map((i) => i.name),
  search_english: C.search('package').map((i) => i.name),
  search_empty: C.search('').length,
  search_none: C.search('qqqqzzz').length,
  defaults,
  defaultsUnique: new Set(defaultValues).size === defaultValues.length,
  defaultsValid: defaultValues.every((name) => known[kebab(name)]),
  iconDefault: C.listIcon({}, 'units'),
  iconPicked: C.listIcon({ fields: { units: { icon: 'activity' } } }, 'units'),
  iconUnknown: C.listIcon({}, 'list99'),
  perCategoryDifferent: [
    C.listIcon({ fields: { list5: { icon: 'zap' } } }, 'list5'),
    C.listIcon({ fields: { list5: { icon: 'wheat' } } }, 'list5'),
  ],
}));
"""
        result = subprocess.run(
            ['node', '-e', script, str(ROOT)],
            capture_output=True, text=True, cwd=str(ROOT), timeout=180,
        )
        if result.returncode != 0:
            raise AssertionError('اجرای فهرست آیکون‌ها شکست خورد:\n' + result.stdout + result.stderr)
        cls.data = json.loads(result.stdout.strip().splitlines()[-1])

    def test_catalog_is_large_enough_for_any_warehouse(self):
        self.assertGreaterEqual(self.data['total'], 200,
                                'فهرست آیکون‌ها برای انبارهای غیرالکترونیکی هم باید کامل باشد')
        self.assertGreaterEqual(self.data['groups'], 6, 'آیکون‌ها باید گروه‌بندی شوند')

    def test_every_icon_name_exists_in_offline_library(self):
        self.assertEqual(self.data['missing'], [],
                         'این نام‌ها در lucide.min.js نیستند و آیکون خالی نشان می‌دهند: '
                         + ', '.join(self.data['missing']))

    def test_persian_search_finds_meaningful_icons(self):
        self.assertIn('zap', self.data['search_voltage'], 'جستجوی «ولتاژ» باید آیکون برق را بیابد')
        self.assertTrue({'scale', 'weight'} & set(self.data['search_weight']), 'جستجوی «وزن» نتیجه ندارد')
        self.assertIn('trees', self.data['search_wood'], 'جستجوی «چوب» نتیجه ندارد')
        self.assertIn('package', self.data['search_english'], 'جستجوی انگلیسی باید کار کند')
        self.assertEqual(self.data['search_none'], 0, 'عبارت بی‌ربط نباید نتیجه بدهد')
        self.assertEqual(self.data['search_empty'], self.data['total'], 'جستجوی خالی باید همه را نشان دهد')

    def test_list_defaults_are_unique_and_valid(self):
        self.assertTrue(self.data['defaultsUnique'],
                        'هیچ دو لیستی نباید آیکون پیش‌فرض یکسان داشته باشد: ' + json.dumps(self.data['defaults'], ensure_ascii=False))
        self.assertTrue(self.data['defaultsValid'], 'آیکون پیش‌فرض باید در کتابخانه وجود داشته باشد')
        for key in ('units', 'packages', 'techs', 'paramOptions', 'tolerances', 'locations',
                    'list5', 'list6', 'list7', 'list8', 'list9', 'list10'):
            self.assertIn(key, self.data['defaults'], f'آیکون پیش‌فرض لیست {key} تعریف نشده')

    def test_user_pick_overrides_default_and_can_differ_per_category(self):
        self.assertEqual(self.data['iconDefault'], 'ruler', 'بدون انتخاب کاربر، پیش‌فرض لیست واحدها باید بیاید')
        self.assertEqual(self.data['iconPicked'], 'activity', 'انتخاب کاربر باید بر پیش‌فرض اولویت داشته باشد')
        self.assertEqual(self.data['iconUnknown'], 'list', 'لیست ناشناس باید آیکون عمومی بگیرد')
        first, second = self.data['perCategoryDifferent']
        self.assertNotEqual(first, second, 'دو دسته باید بتوانند برای یک لیست، آیکون متفاوت داشته باشند')


class IconPickerWiringTest(unittest.TestCase):
    def test_catalog_and_picker_are_loaded_before_the_management_page(self):
        html = active_html()
        catalog = html.index('/static/js/core/icon-catalog.js')
        picker = html.index('/static/js/admin/icon-picker.jsx')
        page = html.index('/static/js/admin/page.jsx')
        self.assertLess(catalog, picker, 'فهرست آیکون باید پیش از پنجرهٔ انتخاب بار شود')
        self.assertLess(picker, page, 'پنجرهٔ انتخاب آیکون باید پیش از page.jsx بار شود')

    def test_compiled_outputs_are_shipped_offline(self):
        assets = read(ASSETS)
        for rel in ('static/compiled/core/icon-catalog.js', 'static/compiled/admin/icon-picker.js'):
            self.assertIn(rel, assets, f'{rel} در offline-assets نیست و در نسخهٔ EXE نخواهد بود')

    def test_picker_renders_real_svg_instead_of_mutating_dom(self):
        import re
        source = re.sub(r'(?m)^\s*//.*$', '', read(PICKER))
        self.assertIn('window.IconPicker', source)
        self.assertIn('window.IconSvg', source)
        self.assertIn('data-icon-picker', source)
        self.assertIn('data-icon-search', source)
        self.assertIn('data-icon-option', source)
        self.assertIn('React.createElement', source, 'رندر آیکون باید با React باشد')
        # لوکال با data-lucide تگ <i> را با <svg> عوض می‌کند و React هنگام رندر مجدد می‌شکند
        self.assertNotIn('data-lucide', source,
                         'پنجرهٔ انتخاب آیکون نباید از data-lucide استفاده کند (خطای removeChild)')

    def test_management_page_offers_icon_for_category_and_every_list(self):
        page = read(PAGE)
        logic = read(LOGIC)
        self.assertIn('<window.IconPicker', page, 'پنجرهٔ انتخاب آیکون در صفحه رندر نمی‌شود')
        self.assertIn("openIconPicker('category')", page, 'آیکون دسته قابل انتخاب نیست')
        self.assertIn("openIconPicker('list', listName)", page, 'آیکون هر لیست قابل انتخاب نیست')
        self.assertIn('window.IconCatalog.listIcon', page, 'آیکون لیست از فهرست مرکزی خوانده نمی‌شود')
        self.assertIn('window.IconSvg', page)
        for token in ('iconPicker', 'openIconPicker', 'closeIconPicker', 'currentIconName', 'applyIcon'):
            self.assertIn(token, logic, f'هوک منطق باید {token} را داشته باشد')
        self.assertIn("handleFieldConfigChange(iconPicker.listName, 'icon', name)", logic,
                      'آیکون لیست باید در fields[listName].icon همان دسته ذخیره شود')
        self.assertIn("icon: name", logic, 'آیکون دسته باید در فیلد icon دسته ذخیره شود')

    def test_saving_needs_no_new_endpoint_and_no_migration(self):
        route = read(SETTINGS_ROUTE)
        self.assertIn("('component_config', json.dumps(new_config))", route,
                      'ذخیرهٔ آیکون باید از همان POST /api/settings/config استفاده کند')
        # آیکون داخل همان JSON تنظیمات می‌نشیند؛ ستون یا جدول تازه لازم نیست
        self.assertNotIn('ALTER TABLE', route)


if __name__ == '__main__':
    unittest.main()
