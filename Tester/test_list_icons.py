# -*- coding: utf-8 -*-
"""
@file  Tester/test_list_icons.py
@brief ۰.۲.۱۱ و ۰.۲.۱۲ — آیکون اختصاصی برای هر دسته «و برای هر لیست داخل هر دسته» (ایدهٔ ۰.۲۰۳)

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
ICON_SVG = ROOT / 'static' / 'js' / 'core' / 'icon-svg.jsx'
ENTRY_PAGE = ROOT / 'static' / 'js' / 'entry' / 'page.jsx'
ENTRY_PARTS = ROOT / 'static' / 'js' / 'entry' / 'parts.js'
UI_COMPONENTS = ROOT / 'static' / 'js' / 'core' / 'ui-components.js'
INV_PAGE = ROOT / 'static' / 'js' / 'inventory' / 'page.jsx'
INV_LOGIC = ROOT / 'static' / 'js' / 'inventory' / 'logic.js'
BOM_JS = ROOT / 'static' / 'js' / 'projects' / 'bom.js'
PROJ_LOGIC = ROOT / 'static' / 'js' / 'projects' / 'logic.js'
PROJ_PRINT = ROOT / 'static' / 'js' / 'projects' / 'print.js'
WITHDRAW_PAGE = ROOT / 'static' / 'js' / 'withdraw' / 'page.js'


def code_only(path: Path) -> str:
    """متن فایل بدون خطوط کامنت، تا وجود یک توکن در توضیحات، آزمون را گمراه نکند."""
    import re
    return re.sub(r'(?m)^\s*//.*$', '', read(path))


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
  categoryByKey: C.categoryIcon({ Resistor: { icon: 'zap', label: 'مقاومت (Resistor)' } }, 'Resistor'),
  categoryByLabel: C.categoryIcon({ Resistor: { icon: 'zap', label: 'مقاومت (Resistor)' } }, 'مقاومت (Resistor)'),
  categoryFallback: C.categoryIcon({}, 'ناشناس'),
  svgMarkup: C.svgMarkup('zap', 12),
  svgUnknown: C.svgMarkup('no-such-icon-xyz'),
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

    def test_category_icon_is_found_by_key_or_persian_label(self):
        """جدول‌های آماری با برچسب فارسی دسته کار می‌کنند و باید همان آیکون را بگیرند."""
        self.assertEqual(self.data['categoryByKey'], 'zap')
        self.assertEqual(self.data['categoryByLabel'], 'zap',
                         'آیکون دسته باید با برچسب فارسی هم پیدا شود (جدول‌های گزارش)')
        self.assertEqual(self.data['categoryFallback'], 'box',
                         'دستهٔ بدون آیکون باید آیکون عمومی جعبه بگیرد')

    def test_print_markup_is_inline_svg_without_react(self):
        markup = self.data['svgMarkup']
        self.assertIn('<svg', markup, 'چاپ باید SVG درون‌خطی بگیرد')
        self.assertIn('viewBox="0 0 24 24"', markup)
        self.assertIn('stroke="currentColor"', markup)
        self.assertTrue('<path' in markup or '<circle' in markup or '<rect' in markup,
                        'بدنهٔ آیکون در چاپ خالی است')
        self.assertEqual(self.data['svgUnknown'], '',
                         'آیکون ناشناس در چاپ باید رشتهٔ خالی بدهد، نه SVG شکسته')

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
        for rel in ('static/compiled/core/icon-catalog.js', 'static/compiled/core/icon-svg.js',
                    'static/compiled/admin/icon-picker.js'):
            self.assertIn(rel, assets, f'{rel} در offline-assets نیست و در نسخهٔ EXE نخواهد بود')

    def test_picker_renders_real_svg_instead_of_mutating_dom(self):
        import re
        source = re.sub(r'(?m)^\s*//.*$', '', read(PICKER))
        self.assertIn('window.IconPicker', source)
        self.assertIn('window.IconSvg', source)
        self.assertIn('data-icon-picker', source)
        self.assertIn('data-icon-search', source)
        self.assertIn('data-icon-option', source)
        # خودِ SVG در رندر مشترک (core/icon-svg.jsx) با React.createElement ساخته می‌شود
        self.assertIn('React.createElement', code_only(ICON_SVG), 'رندر آیکون باید با React باشد')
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


class IconDisplayTest(unittest.TestCase):
    """۰.۲.۱۲ — آیکونی که انتخاب می‌شود باید در خودِ برنامه دیده شود، نه فقط در پنجرهٔ انتخاب.

    خواستهٔ صاحب پروژه: «نمایششم باید درست کنی دیگه، وگرنه ساختنش به چه دردی می‌خوره».
    پس این آزمون‌ها مسیر نمایش را در پنج جا می‌سنجند: ردیف‌های ورود، جدول‌ها و کارت‌های انبار،
    ردیف‌های BOM، سبد خروج، و خروجی چاپ.
    """

    def test_shared_renderer_is_loaded_before_the_pages_that_use_it(self):
        html = active_html()
        renderer = html.index('/static/js/core/icon-svg.jsx')
        self.assertLess(html.index('/static/js/core/icon-catalog.js'), renderer,
                        'رندر SVG باید پس از فهرست آیکون بیاید')
        for script in ('/static/js/entry/page.jsx', '/static/js/admin/page.jsx',
                       '/static/js/inventory/page.jsx', '/static/js/withdraw/page.js'):
            self.assertLess(renderer, html.index(script),
                            f'{script} پیش از رندر مشترک آیکون بار می‌شود')

    def test_shared_renderer_draws_svg_directly(self):
        source = code_only(ICON_SVG)
        self.assertIn('window.IconSvg', source)
        self.assertIn('React.createElement', source, 'بدنهٔ آیکون باید با React ساخته شود')
        self.assertIn('data-icon-name', source)
        self.assertNotIn('data-lucide', source,
                         'رندر مشترک نباید از data-lucide استفاده کند (خطای removeChild در لیست‌ها)')
        self.assertNotIn('createIcons', source, 'جایگزینی تگ توسط لوکال ممنوع است')

    def test_picker_uses_the_shared_renderer(self):
        picker = code_only(PICKER)
        self.assertNotIn('icons.push', picker)
        self.assertIn('window.IconSvg', picker)

    def test_entry_row_shows_category_and_list_icons(self):
        page = code_only(ENTRY_PAGE)
        self.assertIn('data-icon-target="category"', page,
                      'ردیف قطعه باید آیکون دسته را نشان دهد')
        self.assertIn('window.IconCatalog.categoryIcon(globalConfig, p.type)', page,
                      'آیکون دستهٔ ردیف باید از تنظیماتِ همان دسته بیاید')
        self.assertIn("window.IconCatalog.categoryIcon(globalConfig, formData.type)", page,
                      'انتخابگر دسته هم باید آیکون دستهٔ جاری را نشان دهد')
        for list_name in ('units', 'paramOptions', 'tolerances', 'packages', 'techs', 'locations'):
            self.assertIn(f"listIcon(currentConfig, '{list_name}')", page,
                          f'آیکون لیست {list_name} در فرم ورود نمایش داده نمی‌شود')
        self.assertIn("listIcon(globalConfig[p.type], 'paramOptions')", page,
                      'کنار مقدار (ولتاژ/توان) باید آیکون همان لیست باشد')
        self.assertNotIn('data-lucide="zap"', page,
                         'آیکون ثابت برق باید جای خود را به آیکون انتخابی کاربر بدهد')
        self.assertNotIn('data-lucide="map-pin"', page,
                         'آیکون ثابت محل نگهداری باید جای خود را به آیکون انتخابی بدهد')

    def test_shared_inputs_accept_an_icon(self):
        parts = code_only(ENTRY_PARTS)
        self.assertIn('placeholder, error, icon }', parts,
                      'SearchableDropdown باید آیکون لیست را بپذیرد')
        self.assertIn('<window.IconSvg name={icon}', parts,
                      'گزینه‌های کشویی باید آیکون لیست را نشان دهند')
        ui = code_only(UI_COMPONENTS)
        self.assertIn('error, icon }', ui, 'NexusSelect باید آیکون لیست را بپذیرد')
        self.assertIn('<window.IconSvg name={icon}', ui)

    def test_inventory_tables_and_print_show_icons(self):
        page = code_only(INV_PAGE)
        self.assertIn('categoryIcon(config, item.type)', page,
                      'جدول کسری باید آیکون دستهٔ هر قطعه را نشان دهد')
        self.assertIn('categoryIcon(config, name)', page,
                      'جدول دسته‌بندی‌ها و نمودار ترکیب سرمایه باید آیکون دسته را نشان دهد')
        logic = code_only(INV_LOGIC)
        self.assertIn('svgMarkup', logic, 'چاپ لیست خرید باید آیکون را به شکل SVG درون‌خطی بگذارد')
        self.assertIn('categoryIcon(config, type)', logic,
                      'چاپ لیست خرید باید آیکون همان دستهٔ قطعه را بگذارد')
        self.assertIn('printCategoryIcon(item.type)', logic,
                      'ستون «قطعه» چاپ باید آیکون دسته را درج کند')

    def test_bom_rows_print_and_withdraw_show_icons(self):
        bom = code_only(BOM_JS)
        self.assertIn('categoryIcon(globalConfig, item.type)', bom,
                      'ردیف BOM باید آیکون دسته را نشان دهد')
        self.assertIn('categoryIcon(globalConfig, p.type)', bom,
                      'فهرست جستجوی افزودن قطعه به BOM هم باید آیکون داشته باشد')
        logic = code_only(PROJ_LOGIC)
        for list_name in ('packages', 'paramOptions', 'tolerances', 'techs'):
            self.assertIn(f"specIcon('{list_name}'", logic,
                          f'نشان مشخصات BOM باید آیکون لیست {list_name} را داشته باشد')
        self.assertIn('globalConfig,', logic, 'منطق پروژه‌ها باید تنظیمات را برای آیکون بگیرد')
        prn = code_only(PROJ_PRINT)
        self.assertIn('svgMarkup', prn, 'چاپ BOM باید آیکون دسته را در SVG درون‌خطی بگذارد')
        self.assertIn('categoryIcon(globalConfig, type)', prn)
        self.assertIn('printCategoryIcon(item.type)', prn)
        withdraw = code_only(WITHDRAW_PAGE)
        self.assertIn('categoryIcon(globalConfig, item.type)', withdraw,
                      'سبد خروج باید آیکون دسته را نشان دهد')
        self.assertIn('categoryIcon(globalConfig, part.type)', withdraw,
                      'کارت قطعه در جستجوی خروج باید آیکون دسته را نشان دهد')

    def test_choosing_an_icon_does_not_hide_the_list_field(self):
        """ایراد واقعی کشف‌شده در آزمون نمایش: انتخاب آیکون نباید فیلد را از فرم غیب کند.

        تنظیمات هر لیست (`fields[listName]`) می‌تواند فقط کلید `icon` را داشته باشد؛ اگر
        نمایش/الزامی‌بودن از «وجود تنظیمات» خوانده شود، `visible` می‌شود undefined و فیلد
        از فرم ورود حذف می‌شد. فقط true/false صریح باید تصمیم کاربر حساب شود.
        """
        logic = code_only(ROOT / 'static/js/entry/logic.js')
        for expected in ("typeof fConfig?.visible === 'boolean'",
                         "typeof fConfig?.required === 'boolean'",
                         "typeof fieldConfig?.visible === 'boolean'",
                         "typeof fieldConfig?.required === 'boolean'",
                         "typeof locSetting?.required === 'boolean'"):
            self.assertIn(expected, logic, f'شرط نمایش/الزامی با {expected} محافظت نشده است')
        self.assertNotIn('return fConfig ? fConfig.visible : isBase;', logic,
                         'وجود تنظیمات آیکون نباید فیلد را پنهان کند')

    def test_bom_row_keeps_the_category_of_a_newly_added_part(self):
        """ردیف تازهٔ BOM باید `type` را با خود ببرد، وگرنه آیکون دسته «جعبهٔ عمومی» می‌شود.

        در اجرای واقعی همین اتفاق دیده شد: قطعه از جستجو به BOM اضافه شد ولی ردیف به‌جای آیکون
        دستهٔ «مقاومت» (zap) آیکون پیش‌فرض box نشان می‌داد، چون `addPartToBOM` فیلد type را
        کپی نمی‌کرد.
        """
        logic = code_only(PROJ_LOGIC)
        start = logic.index('const addPartToBOM')
        block = logic[start:start + 900]
        self.assertIn('type: part.type', block, 'ردیف BOM باید دستهٔ قطعه را نگه دارد')

    def test_display_renderer_ships_in_offline_assets(self):
        assets = read(ASSETS)
        self.assertIn('static/compiled/core/icon-svg.js', assets,
                      'رندر مشترک آیکون باید در بستهٔ آفلاین باشد، وگرنه در نسخهٔ EXE خالی می‌شود')



if __name__ == '__main__':
    unittest.main()
