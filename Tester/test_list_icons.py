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
     `fields[listName].icon` می‌نویسد؛ ذخیره از همان اندپوینت موجود است. آیکون‌های SVG سفارشی
     جدا از این catalog داخلی و با migration/اندپوینت اختصاصی در `test_custom_icons.py` آزموده می‌شوند.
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
SYMBOLS = ROOT / 'static' / 'js' / 'core' / 'icon-symbols.js'
SPEC_LINE = ROOT / 'static' / 'js' / 'core' / 'spec-line.jsx'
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


PICKER_COMPILED = ROOT / 'static' / 'compiled' / 'admin' / 'icon-picker.js'
PICKER_DATA = {}


def picker_data():
    """[۰.۲.۱۹] پنجرهٔ انتخاب آیکون را با یک React استاب واقعاً رندر می‌کند.

    چرا این آزمون لازم شد: در نخستین پیاده‌سازیِ «گروه‌بندی‌شده»، آیتم‌های گروه
    (`[نام، کلیدواژه]`) بدون تبدیل به شیء به کارت آیکون داده می‌شدند و
    `item.keywords.split(...)` در مرورگر می‌شکست — پنجره باز نمی‌شد. این‌جا همان
    تابع کامپایل‌شده اجرا و درخت خروجی بررسی می‌شود.
    """
    if 'data' in PICKER_DATA:
        return PICKER_DATA['data']
    script = r"""
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = process.argv[1];

const lucideModule = { exports: {} };
const lucideCtx = { module: lucideModule, exports: lucideModule.exports, define: undefined, self: {}, globalThis: {} };
vm.createContext(lucideCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/libs/lucide.min.js'), 'utf8'), lucideCtx);

const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
let typed = '';
const React = {
  createElement,
  useState: (initial) => [typeof initial === 'string' ? typed : initial, () => {}],
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useRef: (value) => ({ current: value }),
};
const window = { lucide: lucideModule.exports };
const ctx = { window, React, console, setTimeout,
  document: { addEventListener() {}, removeEventListener() {} } };
vm.createContext(ctx);
for (const file of ['static/js/core/icon-symbols.js', 'static/js/core/icon-keywords.js',
  'static/js/core/icon-catalog.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx);
}
ctx.window.IconSvg = () => null;
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/compiled/admin/icon-picker.js'), 'utf8'), ctx);

const flatten = (node, out = []) => {
  if (node === null || node === undefined || typeof node === 'boolean') return out;
  if (Array.isArray(node)) { node.forEach((item) => flatten(item, out)); return out; }
  if (typeof node !== 'object') return out;
  out.push(node);
  flatten(node.children, out);
  return out;
};

const render = (query) => {
  typed = query;
  const tree = ctx.window.IconPicker({ open: true, current: '', onSelect() {}, onClose() {} });
  const nodes = flatten(tree);
  return {
    options: nodes.filter((n) => n.props && n.props['data-icon-option']).map((n) => n.props['data-icon-option']),
    groups: nodes.filter((n) => n.props && n.props['data-icon-group']).map((n) => n.props['data-icon-group']),
    titles: nodes.filter((n) => n.props && n.props['data-icon-option'])
      .map((n) => (n.children || []).map((child) => (child && child.children ? child.children.join('') : ''))
        .filter(Boolean).join(' ')).slice(0, 3),
  };
};

const all = render('');
const drill = render('مته');
const mechanical = render('مکانیک');
const catalog = ctx.window.IconCatalog;
const mechGroup = catalog.GROUPS.find((g) => g.title.indexOf('مکانیک') !== -1) || { items: [] };
console.log(JSON.stringify({
  total: catalog.total,
  allCount: all.options.length,
  groups: all.groups,
  groupCounts: all.groups.map((title) => [title, all.options.length]).length,
  mechGroupCount: mechGroup.items.length,
  hasDrillInGrouped: all.options.indexOf('symbol-drill-bit') !== -1,
  mechOptionCount: all.groups.indexOf('مکانیک و ماشین‌کاری') !== -1
    ? all.options.filter((name) => mechGroup.items.some(([item]) => item === name)).length : 0,
  drillSearch: drill.options,
  drillGroups: drill.groups,
  mechSearch: mechanical.options,
}));
"""
    result = subprocess.run(
        ['node', '-e', script, str(ROOT)],
        capture_output=True, text=True, cwd=str(ROOT), timeout=180,
    )
    if result.returncode != 0:
        raise AssertionError('رندر پنجرهٔ انتخاب آیکون شکست خورد:\n' + result.stdout + result.stderr)
    PICKER_DATA['data'] = json.loads(result.stdout.strip().splitlines()[-1])
    return PICKER_DATA['data']


def node_available() -> bool:
    return shutil.which('node') is not None


CATALOG_DATA = {}


def catalog_data():
    """اجرای یک‌بارهٔ فهرست آیکون‌ها با Node؛ نتیجه بین کلاس‌های آزمون مشترک است."""
    if 'data' not in CATALOG_DATA:
        CATALOG_DATA['data'] = _run_catalog_script()
    return CATALOG_DATA['data']


def _run_catalog_script():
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
// [۰.۲.۱۵] نمادهای خطی الکترونیک همین پروژه، پیش از فهرست آیکون‌ها
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/js/core/icon-symbols.js'), 'utf8'), ctx);
// [۰.۲.۱۷] جدول کلیدواژه: نام فیلد/دسته → آیکون (توان، قطر، ضخامت، رزوه، پیچ …)
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/js/core/icon-keywords.js'), 'utf8'), ctx);
const SYM = window.IconSymbols || {};
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/js/core/icon-catalog.js'), 'utf8'), ctx);
const C = window.IconCatalog;

const kebab = (name) => name
  .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
  .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
  .toLowerCase();
const known = {};
Object.keys(lucide.icons || {}).forEach((key) => { known[kebab(key)] = true; known[key.toLowerCase()] = true; });

// نام‌های symbol-* از فایل خودِ برنامه می‌آیند، نه لوکال؛ پس آن‌ها هم «موجود» حساب می‌شوند
const missing = C.GROUPS.flatMap((group) => group.items.map(([name]) => name))
  .filter((name) => !known[kebab(name)] && !SYM[name]);
const symbols = SYM;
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
  svgSymbol: C.svgMarkup('symbol-capacitor', 12),
  symbolFlat: Object.keys(SYM).filter((name) => !C.exists(name)),
  symbolCount: Object.keys(SYM).length,
  symbolEmpty: Object.entries(SYM).filter(([, shapes]) => !Array.isArray(shapes) || !shapes.length).map(([name]) => name),
  symbolFilled: Object.entries(SYM).filter(([, shapes]) => shapes.some(([, attrs]) => attrs && (attrs.fill || attrs.style))).map(([name]) => name),
  symbolNames: Object.keys(SYM),
  categorySymbols: [
'مقاومت (Resistor)', 'خازن (Capacitor)', 'سلف (Inductor)', 'دیود (Diode)', 'ال ای دی (LED)',
'ترانزیستور (Transistor)', 'تریاک و تریستور', 'آی‌سی (IC)', 'اسیلاتور و کریستال',
'کانکتور (Connector)', 'بلندگو (Speaker)', 'اسپیسر (Spacer)', 'برد (PCB)',
  ].map((label) => C.categoryIcon({}, label)),
  legacySwap: [
C.categoryIcon({ Capacitor: { icon: 'battery-charging', label: 'خازن (Capacitor)' } }, 'Capacitor'),
C.categoryIcon({ Diode: { icon: 'arrow-right-circle', label: 'دیود (Diode)' } }, 'Diode'),
  ],
  userPickKept: C.categoryIcon({ Capacitor: { icon: 'wheat', label: 'خازن' } }, 'Capacitor'),
  symbolByKey: C.categoryIcon({ CAP001: { icon: null, label: 'خازن الکترولیتی' } }, 'CAP001'),
  // [۰.۲.۱۷] آیکون از نام فیلد/دسته و نمادهای تازه
  fieldIcons: ['توان', 'نوع', 'ضخامت', 'قطر', 'نوع رزوه پیچ', 'پیچ', 'ولتاژ', 'جریان',
    'رزوه', 'مهره', 'واشر', 'فرکانس', 'جنس', 'وزن', 'تعداد پین', 'واحد', 'تولرانس']
    .map((label) => [label, C.fieldIcon(label)]),
  fieldEmpty: C.fieldIcon(''),
  listIconByField: C.listIcon({ fields: { list5: { label: 'قطر' } } }, 'list5'),
  listIconByParamLabel: C.listIcon({ paramLabel: 'توان' }, 'paramOptions'),
  listIconPickBeatsLabel: C.listIcon({ fields: { list5: { label: 'قطر', icon: 'wheat' } } }, 'list5'),
  listIconDefaultKept: [C.listIcon({}, 'units'), C.listIcon({}, 'locations'), C.listIcon({}, 'teams')],
  fieldTargets: [...new Set(C.FIELD_ICONS.map(([, name]) => name))],
  categoryTargets: [...new Set(C.CATEGORY_SYMBOLS.map(([, name]) => name))],
  symbolWordsMissing: Object.keys(SYM).filter((name) => !(window.IconSymbolWords || {})[name]),
  mappedMissing: [...new Set([...C.FIELD_ICONS, ...C.CATEGORY_SYMBOLS].map(([, name]) => name))]
    .filter((name) => !known[kebab(name)] && !known[String(name).toLowerCase()] && !SYM[name]),
  // شکل هندسی نمادهای تازه: پیچ (سر + بدنه + رزوه)، رزوه (دندانه)، مهره (شش‌ضلعی)، واشر (دو دایره)،
  // ضخامت (دو خط موازی + فلش) و توان (قاب + صاعقه) — هیچ‌کدام نباید شبیه دیگری باشد.
  newSymbols: {
    screw: SYM['symbol-screw'], thread: SYM['symbol-thread'], nut: SYM['symbol-nut'],
    washer: SYM['symbol-washer'], thickness: SYM['symbol-thickness'], power: SYM['symbol-power'],
    voltage: SYM['symbol-voltage'], current: SYM['symbol-current'], zener: SYM['symbol-zener'],
    bridge: SYM['symbol-bridge'], regulator: SYM['symbol-regulator'], opamp: SYM['symbol-opamp'],
    gateAnd: SYM['symbol-gate-and'], photodiode: SYM['symbol-photodiode'], display: SYM['symbol-display'],
    heatsink: SYM['symbol-heatsink'], terminal: SYM['symbol-terminal'],
  },
  // [۰.۲.۱۹] مکانیک و ماشین‌کاری: گروه جدا، جستجوی فارسی، فیلد/دسته → نماد، و شکل هر نماد
  mechGroupTitle: (C.GROUPS.find((g) => g.title.indexOf('مکانیک') !== -1) || { title: '' }).title,
  mechGroupNames: ((C.GROUPS.find((g) => g.title.indexOf('مکانیک') !== -1) || { items: [] }).items || [])
    .map(([name]) => name),
  mechSearches: {
    drill: C.search('مته').map((i) => i.name),
    diamond: C.search('الماس').map((i) => i.name),
    lathe: C.search('تراش').map((i) => i.name),
    bearing: C.search('بلبرینگ').map((i) => i.name),
    spring: C.search('فنر').map((i) => i.name),
    gear: C.search('چرخ‌دنده').map((i) => i.name),
    workshop: C.search('مکانیک').map((i) => i.name),
  },
  mechFields: ['مته', 'قلاویز', 'الماس', 'تراش', 'چرخ‌دنده', 'بلبرینگ', 'فنر', 'کولیس']
    .map((label) => [label, C.fieldIcon(label)]),
  mechCategories: ['مته ۱۰', 'قلاویز', 'الماس برش', 'دستگاه تراش', 'چرخ‌دنده', 'بلبرینگ', 'فنر', 'کولیس']
    .map((label) => [label, C.categoryIcon({}, label)]),
  mechSymbols: {
    drill: SYM['symbol-drill-bit'], tap: SYM['symbol-tap'],
    diamond: SYM['symbol-cutting-diamond'], lathe: SYM['symbol-lathe'],
    gear: SYM['symbol-gear'], bearing: SYM['symbol-bearing'],
    spring: SYM['symbol-spring'], caliper: SYM['symbol-caliper'],
    screw: SYM['symbol-screw'], thread: SYM['symbol-thread'],
    nut: SYM['symbol-nut'], washer: SYM['symbol-washer'],
  },
}));
"""
    result = subprocess.run(
        ['node', '-e', script, str(ROOT)],
        capture_output=True, text=True, cwd=str(ROOT), timeout=180,
    )
    if result.returncode != 0:
        raise AssertionError('اجرای فهرست آیکون‌ها شکست خورد:\n' + result.stdout + result.stderr)
    return json.loads(result.stdout.strip().splitlines()[-1])


@unittest.skipIf(not node_available(), 'Node.js نصب نیست')
class IconCatalogRuntimeTest(unittest.TestCase):
    """اجرای واقعی فهرست آیکون‌ها کنار همان لوکال آفلاین پروژه."""

    @classmethod
    def setUpClass(cls):
        cls.data = catalog_data()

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
        # [۰.۲.۱۵] آیکون عمومی قدیمی (zap) برای دستهٔ «مقاومت» با نماد خطی مقاومت عوض می‌شود
        self.assertEqual(self.data['categoryByKey'], 'symbol-resistor')
        self.assertEqual(self.data['categoryByLabel'], 'symbol-resistor',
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
        self.assertIn("window.IconCatalog.categoryIcon(globalConfig, formData.type)", page,
                      'انتخابگر دسته هم باید آیکون دستهٔ جاری را نشان دهد')
        for list_name in ('units', 'paramOptions', 'tolerances', 'packages', 'techs', 'locations'):
            self.assertIn(f"listIcon(currentConfig, '{list_name}')", page,
                          f'آیکون لیست {list_name} در فرم ورود نمایش داده نمی‌شود')
        # دسته در ستون مستقل است و در خط مشخصات تکرار نمی‌شود؛ آیکون سایر لیست‌ها از خط مشترک می‌آید.
        self.assertIn('<window.EntryCategoryCell part={p} config={globalConfig} />', page,
                      'ردیف قطعه باید آیکون دسته را در ستون مستقل نشان دهد')
        self.assertIn('<window.SpecLine item={p} config={globalConfig} variant="inline" testId="entry-part-specs" />', page,
                      'ردیف قطعه باید مشخصات و آیکون همهٔ لیست‌ها را بدون تکرار دسته نشان دهد')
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
        self.assertIn('categoryIcon(config, name)', page,
                      'جدول دسته‌بندی‌ها و نمودار ترکیب سرمایه باید آیکون دسته را نشان دهد')
        self.assertIn('<window.SpecLine item={item} config={config} showType', page,
                      'جدول کسری باید مشخصات را با آیکون همهٔ لیست‌ها نشان دهد')
        logic = code_only(INV_LOGIC)
        self.assertIn('svgMarkup', logic, 'چاپ لیست خرید باید آیکون را به شکل SVG درون‌خطی بگذارد')
        self.assertIn('categoryIcon(config, type)', logic,
                      'چاپ لیست خرید باید آیکون همان دستهٔ قطعه را بگذارد')
        self.assertIn('printCategoryIcon(item.type)', logic,
                      'ستون «قطعه» چاپ باید آیکون دسته را درج کند')
        self.assertIn('window.specPrintText', logic,
                      'چاپ لیست خرید باید آیکون همهٔ لیست‌های پرشده را درج کند، نه ۴ تا')

    def test_bom_rows_print_and_withdraw_show_icons(self):
        bom = code_only(BOM_JS)
        self.assertIn('categoryIcon(globalConfig, item.type)', bom,
                      'ردیف BOM باید آیکون دسته را نشان دهد')
        self.assertIn('categoryIcon(globalConfig, p.type)', bom,
                      'فهرست جستجوی افزودن قطعه به BOM هم باید آیکون داشته باشد')
        logic = code_only(PROJ_LOGIC)
        # [۰.۲.۱۵] نشان‌های مشخصات از خط مشترک می‌آیند: آیکون هر ۱۰ لیست + آدرس
        self.assertIn('<window.SpecLine item={item} config={globalConfig} variant="badges"', logic,
                      'نشان مشخصات BOM باید همهٔ لیست‌ها را با آیکون خودشان نشان دهد')
        self.assertIn('globalConfig,', logic, 'منطق پروژه‌ها باید تنظیمات را برای آیکون بگیرد')
        prn = code_only(PROJ_PRINT)
        self.assertIn('svgMarkup', prn, 'چاپ BOM باید آیکون دسته را در SVG درون‌خطی بگذارد')
        self.assertIn('categoryIcon(globalConfig, type)', prn)
        self.assertIn('printCategoryIcon(item.type)', prn)
        withdraw = code_only(WITHDRAW_PAGE)
        for target in ('item', 'part'):
            self.assertIn(f'<window.SpecLine item={{{target}}} config={{globalConfig}} showType', withdraw,
                          f'سبد/کارت خروج باید آیکون همهٔ لیست‌های {target} را نشان دهد')

    def test_choosing_an_icon_does_not_hide_the_list_field(self):
        """ایراد واقعی کشف‌شده در آزمون نمایش: انتخاب آیکون نباید فیلد را از فرم غیب کند.

        تنظیمات هر لیست (`fields[listName]`) می‌تواند فقط کلید `icon` را داشته باشد؛ اگر
        نمایش/الزامی‌بودن از «وجود تنظیمات» خوانده شود، `visible` می‌شود undefined و فیلد
        از فرم ورود حذف می‌شد. فقط true/false صریح باید تصمیم کاربر حساب شود.
        """
        logic = code_only(ROOT / 'static/js/entry/logic.js')
        for expected in ("typeof fConfig?.visible === 'boolean'",
                         "typeof fConfig?.required === 'boolean'",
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



class ElectronicsSymbolTest(unittest.TestCase):
    """۰.۲.۱۵ — نمادهای خطی الکترونیک + نمایش آیکون «هر ۱۰ لیست».

    خواستهٔ صاحب پروژه:
      • «الان برای دیود فلش گذاشتی که خوب نیست» / «آیکونش شکلش باتریه نه خازن»
        ⇒ نماد هر قطعه باید شکل واقعی همان قطعه باشد (خازن دو صفحهٔ موازی، دیود مثلث+خط، …).
      • «چرا آیکون ۶ لیست، باید برای هر ۱۰ لیست آیکون‌هاشونو نشون بدی»
        ⇒ خط مشترک مشخصات (`core/spec-line.jsx`) همهٔ لیست‌های پرشده را با آیکون خودشان
        رندر می‌کند و فرم ورود هم فقط به «۵ لیست پایه» محدود نیست.
    """

    @classmethod
    def setUpClass(cls):
        cls.data = catalog_data()

    def test_symbol_file_defines_line_symbols_in_lucide_shape(self):
        self.assertTrue(SYMBOLS.is_file(), 'فایل نمادهای الکترونیک ساخته نشده است')
        source = read(SYMBOLS)
        self.assertIn('window.IconSymbols', source)
        for token in ("'symbol-resistor'", "'symbol-capacitor'", "'symbol-diode'", "'symbol-led'",
                      "'symbol-transistor'", "'symbol-ic'", "'symbol-crystal'", "'symbol-connector'",
                      "'symbol-speaker'", "'symbol-spacer'", "'symbol-pcb'"):
            self.assertIn(token, source, f'نماد قطعه تعریف نشده: {token}')
        # بدنه فقط خط است؛ پرشدن (fill) در نماد خطی معنی ندارد و رنگ را از currentColor نمی‌گیرد
        self.assertEqual(self.data['symbolFilled'], [],
                         'نماد الکترونیک باید فقط خط باشد: ' + ', '.join(self.data['symbolFilled']))
        self.assertEqual(self.data['symbolEmpty'], [],
                         'نماد خالی در فایل هست: ' + ', '.join(self.data['symbolEmpty']))

    def test_every_symbol_is_reachable_from_the_catalog(self):
        self.assertGreaterEqual(self.data['symbolCount'], 25, 'تعداد نمادهای الکترونیک کم است')
        self.assertEqual(self.data['symbolFlat'], [],
                         'این نمادها در FLAT فهرست نیستند و در پنجرهٔ انتخاب دیده نمی‌شوند: '
                         + ', '.join(self.data['symbolFlat']))
        self.assertIn('<svg', self.data['svgSymbol'], 'نماد باید در چاپ هم رسم شود')
        self.assertIn('<path', self.data['svgSymbol'], 'بدنهٔ نماد در چاپ خالی است')

    def test_certificate_symbols_have_schematic_geometry(self):
        """شکل نمادها: خازن دو صفحهٔ موازی و بی‌اتصال، دیود مثلث + خط، سلف کمان‌های پیوسته."""
        import json
        symbols = self.data['symbolNames']
        self.assertIn('symbol-capacitor', symbols)
        # خازن: دو صفحهٔ جدا با فاصله (نه چند خط موازی مثل باتری)
        cap = read(SYMBOLS)
        start = cap.index("'symbol-capacitor': [")
        block = cap[start:cap.index("'symbol-capacitor-polarized'")]
        self.assertEqual(block.count("'path'"), 4,
                         'خازن باید دو سیم و دو صفحه داشته باشد')
        self.assertIn('M10 5v14', block, 'صفحهٔ چپ خازن کشیده نشده')
        self.assertIn('M14 5v14', block, 'صفحهٔ راست خازن کشیده نشده')
        diode = cap[cap.index("'symbol-diode': ["):cap.index("'symbol-led': [")]
        self.assertIn('Z', diode.replace('z', 'Z') if 'z' in diode else diode,
                      'بدنهٔ دیود باید بسته (مثلث) باشد')
        self.assertIsInstance(json.dumps(symbols), str)

    def test_user_categories_get_their_own_schematic_symbol(self):
        expected = ['symbol-resistor', 'symbol-capacitor', 'symbol-inductor', 'symbol-diode',
                    'symbol-led', 'symbol-transistor', 'symbol-thyristor', 'symbol-ic',
                    'symbol-crystal', 'symbol-connector', 'symbol-speaker', 'symbol-spacer',
                    'symbol-pcb']
        self.assertEqual(self.data['categorySymbols'], expected,
                         'هر دستهٔ خودِ کاربر باید نماد همان قطعه را بگیرد: '
                         + json.dumps(self.data['categorySymbols'], ensure_ascii=False))

    def test_old_generic_icons_are_replaced_but_user_pick_is_kept(self):
        # آیکون‌های عمومی نسخه‌های قبل (باتری برای خازن، فلش برای دیود) خودکار اصلاح می‌شوند
        self.assertEqual(self.data['legacySwap'], ['symbol-capacitor', 'symbol-diode'],
                         'آیکون عمومی قدیمی باید با نماد درست همان قطعه عوض شود')
        # اگر کاربر خودش آیکون دیگری انتخاب کرده باشد، انتخاب او محترم می‌ماند
        self.assertEqual(self.data['userPickKept'], 'wheat',
                         'انتخاب صریح کاربر نباید با نماد پیش‌فرض عوض شود')
        # دسته‌ای که کلید انگلیسی دارد و برچسب فارسی، از برچسب نماد می‌گیرد
        self.assertEqual(self.data['symbolByKey'], 'symbol-capacitor',
                         'دستهٔ بدون آیکون باید از برچسبش نماد بگیرد')

    def test_every_list_with_options_is_visible_so_its_icon_shows(self):
        """قبلاً فقط ۵ لیست پایه + آدرس نمایش داده می‌شد ⇒ حداکثر ۶ آیکون; بقیه غیب می‌شدند."""
        logic = code_only(ROOT / 'static/js/entry/logic.js')
        self.assertIn('Array.isArray(currentConfig[key]) && currentConfig[key].length > 0', logic,
                      'لیست‌هایی که گزینه دارند باید پیش‌فرض نمایش داده شوند')
        self.assertNotIn("return typeof fConfig?.visible === 'boolean' ? fConfig.visible : isBase;", logic,
                         'نمایش نباید به فهرست ثابت ۵ لیست پایه محدود بماند')
        page = code_only(ENTRY_PAGE)
        self.assertIn('isVisible(', page, 'فرم ورود باید از همان قاعدهٔ نمایش استفاده کند')
        # فیلدهای پویا (۵ تا ۱۰) هم آیکون خودشان را می‌گیرند
        self.assertIn('window.IconCatalog.listIcon(currentConfig, field.key)', page,
                      'فیلدهای ۵ تا ۱۰ باید آیکون لیست خودشان را داشته باشند')

    def test_shared_spec_line_covers_every_list_and_ships_offline(self):
        source = code_only(SPEC_LINE)
        for key in ("'packages'", "'paramOptions'", "'tolerances'", "'techs'",
                    "'list5'", "'list6'", "'list7'", "'list8'", "'list9'", "'list10'", "'locations'"):
            self.assertIn(key, source, f'خط مشخصات لیست {key} را پوشش نمی‌دهد')
        self.assertIn('window.SpecLine', source)
        self.assertIn('window.IconSvg', source,
                      'خط مشخصات باید با رندر React آیکون بکشد، نه data-lucide')
        self.assertNotIn('data-lucide', source)
        self.assertIn('window.specPrintText', source)
        assets = read(ASSETS)
        for rel in ('static/compiled/core/icon-symbols.js', 'static/compiled/core/spec-line.js'):
            self.assertIn(rel, assets, f'{rel} در بستهٔ آفلاین نیست و در نسخهٔ EXE خالی می‌شود')
        html = active_html()
        self.assertLess(html.index('/static/js/core/icon-symbols.js'),
                        html.index('/static/js/core/icon-catalog.js'),
                        'نمادها باید پیش از فهرست آیکون‌ها بار شوند')
        self.assertLess(html.index('/static/js/core/icon-svg.jsx'),
                        html.index('/static/js/core/spec-line.jsx'),
                        'خط مشخصات باید پس از رندر آیکون بار شود')

    def test_seeded_categories_use_schematic_symbols(self):
        config = read(ROOT / 'server' / 'core' / 'config.py')
        for token in ('"symbol-resistor"', '"symbol-capacitor"', '"symbol-inductor"',
                      '"symbol-diode"', '"symbol-transistor"', '"symbol-ic"', '"symbol-connector"'):
            self.assertIn(token, config, f'پیش‌فرض دستهٔ تازه باید نماد باشد، نه آیکون عمومی: {token}')
        for stale in ('"zap"', '"battery-charging"', '"arrow-right-circle"'):
            self.assertNotIn(stale, config, f'آیکون عمومی {stale} نباید پیش‌فرض دسته باشد')


@unittest.skipIf(not node_available(), 'Node.js نصب نیست')
class FieldIconMapTest(unittest.TestCase):
    """۰.۲.۱۷ — آیکون «نام‌محور» و کامل‌شدن نمادهای الکترونیک.

    خواستهٔ صاحب پروژه: «یک سری آیکون هم برای مواردی مثل توان، نوع، ضخامت، قطر، نوع رزوه پیچ،
    پیچ … و نمادهای الکترونیکی‌تو کامل‌تر کن … درست کن که توی الکترونیک کاربرد داره».
      • هر فیلد/لیست اگر کاربر آیکون انتخاب نکرده باشد، از NAME خودش آیکون می‌گیرد
        (فیلد ۵ به نام «قطر» → ⌀، پارامتر به نام «توان» → نماد توان، «نوع رزوه پیچ» → نماد رزوه).
      • انتخاب صریح کاربر همیشه بر نام فیلد مقدم است و پیش‌فرض قبلی وقتی نامی گذاشته نشده حفظ می‌شود.
      • نمادهای تازه هم شکل هندسی درست دارند و هم در فهرست/چاپ/بستهٔ آفلاین دیده می‌شوند.
    """

    @classmethod
    def setUpClass(cls):
        cls.data = catalog_data()

    def test_field_name_picks_a_meaningful_icon(self):
        icons = dict(self.data['fieldIcons'])
        self.assertEqual(icons['توان'], 'symbol-power', 'فیلد «توان» باید نماد توان بگیرد')
        self.assertEqual(icons['قطر'], 'diameter', 'فیلد «قطر» باید آیکون قطر بگیرد')
        self.assertEqual(icons['ضخامت'], 'symbol-thickness', 'فیلد «ضخامت» باید نماد ضخامت بگیرد')
        self.assertEqual(icons['پیچ'], 'symbol-screw', 'فیلد «پیچ» باید نماد پیچ بگیرد')
        self.assertEqual(icons['رزوه'], 'symbol-thread', 'فیلد «رزوه» باید نماد رزوه بگیرد')
        self.assertEqual(icons['نوع رزوه پیچ'], 'symbol-thread',
                         'ترکیب «نوع رزوه پیچ» باید رزوه باشد، نه واژهٔ عمومی «نوع»')
        self.assertEqual(icons['نوع'], 'shapes', 'فیلد «نوع» آیکون نوع/شکل می‌گیرد')
        self.assertEqual(icons['ولتاژ'], 'symbol-voltage')
        self.assertEqual(icons['جریان'], 'symbol-current')
        self.assertEqual(icons['مهره'], 'symbol-nut')
        self.assertEqual(icons['واشر'], 'symbol-washer')
        self.assertEqual(icons['واحد'], 'ruler')
        self.assertEqual(icons['تولرانس'], 'percent')
        self.assertEqual(self.data['fieldEmpty'], '', 'نام خالی نباید آیکون بسازد')

    def test_list_icon_order_is_pick_then_field_name_then_default(self):
        self.assertEqual(self.data['listIconByField'], 'diameter',
                         'نام فیلد باید آیکون را عوض کند')
        self.assertEqual(self.data['listIconByParamLabel'], 'symbol-power',
                         'نام پارامتر دسته (مثلاً «توان») هم باید آیکون بدهد')
        self.assertEqual(self.data['listIconPickBeatsLabel'], 'wheat',
                         'انتخاب صریح کاربر باید بر نام فیلد مقدم باشد')
        self.assertEqual(self.data['listIconDefaultKept'], ['ruler', 'map-pin', 'list'],
                         'بدون نام فیلد، پیش‌فرض قبلی باید بماند')

    def test_every_mapped_icon_exists_offline(self):
        """هر مقصد در جدول‌های «نام → آیکون» باید یا نماد خودمان باشد یا در لوکالِ آفلاین موجود."""
        self.assertEqual(self.data['mappedMissing'], [],
                         'این آیکون‌ها نه نماد خودمان‌اند نه در lucide.min.js؛ جای خالی نشان می‌دهند: '
                         + ', '.join(self.data['mappedMissing']))

    def test_every_symbol_has_search_words(self):
        self.assertEqual(self.data['symbolWordsMissing'], [],
                         'این نمادها کلیدواژهٔ جستجو ندارند و در پنجرهٔ انتخاب پیدا نمی‌شوند: '
                         + ', '.join(self.data['symbolWordsMissing']))

    def test_more_electronic_symbols_are_available(self):
        self.assertGreaterEqual(self.data['symbolCount'], 55, 'نمادهای الکترونیک باید کامل‌تر شوند')
        for name in ('symbol-zener', 'symbol-schottky', 'symbol-varactor', 'symbol-photodiode',
                     'symbol-phototransistor', 'symbol-bridge', 'symbol-regulator', 'symbol-opamp',
                     'symbol-gate-and', 'symbol-gate-or', 'symbol-gate-not', 'symbol-mic',
                     'symbol-thermistor', 'symbol-ldr', 'symbol-terminal', 'symbol-jack',
                     'symbol-display', 'symbol-dip-switch', 'symbol-heatsink', 'symbol-solar',
                     'symbol-power', 'symbol-voltage', 'symbol-current',
                     'symbol-screw', 'symbol-thread', 'symbol-nut', 'symbol-washer', 'symbol-thickness'):
            self.assertIn(name, self.data['symbolNames'], f'نماد تازه تعریف نشده: {name}')

    def test_new_symbols_have_their_real_shape(self):
        shapes = self.data['newSymbols']
        self.assertTrue(all(shapes.values()), 'هیچ نماد تازه‌ای نباید خالی باشد')
        screw = str(shapes['screw'])
        self.assertGreaterEqual(screw.count("'path'"), 4, 'پیچ باید سر، بدنه، رزوه و نوک داشته باشد')
        self.assertIn('l4-14 4 14', str(shapes['thread']),
                      'رزوه باید دندانه (زیگزاگ) داشته باشد، نه فقط دو خط صاف')
        self.assertEqual(str(shapes['nut']).count("'circle'"), 1, 'مهره باید سوراخ داشته باشد')
        self.assertEqual(str(shapes['washer']).count("'circle'"), 2, 'واشر باید دو دایرهٔ هم‌مرکز باشد')
        self.assertIn("'circle'", str(shapes['voltage']))
        self.assertIn("'circle'", str(shapes['current']))
        self.assertNotEqual(str(shapes['voltage']), str(shapes['current']),
                            'ولتاژ و جریان نباید هم‌شکل باشند')
        self.assertNotEqual(str(shapes['nut']), str(shapes['washer']),
                            'مهره و واشر نباید هم‌شکل باشند')
        self.assertNotEqual(str(shapes['thickness']), str(shapes['thread']),
                            'ضخامت و رزوه نباید هم‌شکل باشند')

    def test_new_data_files_are_loaded_and_shipped_offline(self):
        html = active_html()
        self.assertLess(html.index('/static/js/core/icon-symbols.js'),
                        html.index('/static/js/core/icon-keywords.js'),
                        'جدول کلیدواژه باید پس از نمادها بار شود')
        self.assertLess(html.index('/static/js/core/icon-keywords.js'),
                        html.index('/static/js/core/icon-catalog.js'),
                        'فهرست آیکون باید جدول کلیدواژه را پیش از خودش داشته باشد')
        assets = read(ASSETS)
        self.assertIn('static/compiled/core/icon-keywords.js', assets,
                      'جدول کلیدواژه باید در بستهٔ آفلاین باشد، وگرنه در نسخهٔ EXE آیکون‌ها عمومی می‌شوند')
        catalog = code_only(CATALOG)
        self.assertIn('window.IconFieldMap', catalog, 'فهرست از جدول نام‌محور استفاده نمی‌کند')
        self.assertIn('window.IconCategoryMap', catalog, 'جدول نماد دسته‌ها استفاده نمی‌شود')
        self.assertIn('fieldIcon', catalog, 'تابع fieldIcon باید در دسترس باشد')



@unittest.skipIf(not node_available(), 'Node.js نصب نیست')
class MechanicalSymbolTest(unittest.TestCase):
    """۰.۲.۲۰ — نمادهای مکانیکی + بازگشت چیدمان فشردهٔ نمایش.

    خواستهٔ صاحب پروژه:
      • «به لیست آیکون‌ها چند نماد مکانیکی هم اضافه کن، مثل پیچ، مته، الماس برش، دستگاه تراش و …»
        ⇒ هشت نماد خطی تازه (مته، قلاویز، الماس برش، دستگاه تراش، چرخ‌دنده، بلبرینگ، فنر، کولیس)
        در همان فایل نمادها، گروه جدا «مکانیک و ماشین‌کاری» در پنجرهٔ انتخاب، کلیدواژهٔ جستجوی
        فارسی، و نگاشت «دسته/فیلد → نماد» تا انبار مکانیکی هم آیکون درست بگیرد.
      • «آیکون‌ها را برگردون مثل قبل و اندازهٔ نوشتش را هم چک کن»:
        ⇒ خط مشخصات (`core/spec-line.jsx`) همان اندازه‌های ۱۲/۱۰ پیکسلی آیکون و متن ۱۰/۹ پیکسلی
        قبل از ۰.۲.۱۹ را نگه می‌دارد؛ اندازهٔ چاپ ۱۱ و آیکون برچسب فرم ۱۲ پیکسل است.
    """

    @classmethod
    def setUpClass(cls):
        cls.data = catalog_data()

    def test_mechanical_symbols_exist_and_are_in_their_own_group(self):
        for name in ('symbol-drill-bit', 'symbol-tap', 'symbol-cutting-diamond', 'symbol-lathe',
                     'symbol-gear', 'symbol-bearing', 'symbol-spring', 'symbol-caliper'):
            self.assertIn(name, self.data['symbolNames'], f'نماد مکانیکی تعریف نشده: {name}')
        self.assertIn('مکانیک', self.data['mechGroupTitle'],
                      'نمادهای مکانیکی باید گروه خودشان را در پنجرهٔ انتخاب داشته باشند')
        for name in ('symbol-drill-bit', 'symbol-cutting-diamond', 'symbol-lathe',
                     'symbol-screw', 'symbol-nut', 'symbol-thread'):
            self.assertIn(name, self.data['mechGroupNames'],
                          f'این نماد در گروه «مکانیک و ماشین‌کاری» نیست: {name}')
        # همان نمادها باید در فهرست تخت/جستجو هم باشند، وگرنه در پنجرهٔ انتخاب دیده نمی‌شوند
        self.assertFalse([n for n in self.data['mechGroupNames'] if n not in
                          [i for i in self.data['symbolNames']]],
                         'نماد گروه مکانیک در فایل نمادها نیست')

    def test_mechanical_search_words_find_the_right_symbol(self):
        found = self.data['mechSearches']
        self.assertIn('symbol-drill-bit', found['drill'], 'جستجوی «مته» نتیجه ندارد')
        self.assertIn('symbol-cutting-diamond', found['diamond'], 'جستجوی «الماس» نتیجه ندارد')
        self.assertIn('symbol-lathe', found['lathe'], 'جستجوی «تراش» نتیجه ندارد')
        self.assertIn('symbol-bearing', found['bearing'], 'جستجوی «بلبرینگ» نتیجه ندارد')
        self.assertIn('symbol-spring', found['spring'], 'جستجوی «فنر» نتیجه ندارد')
        self.assertIn('symbol-gear', found['gear'], 'جستجوی «چرخ‌دنده» نتیجه ندارد')
        for name in ('symbol-drill-bit', 'symbol-nut', 'symbol-washer'):
            self.assertIn(name, found['workshop'], f'جستجوی «مکانیک» نماد {name} را نمی‌آورد')

    def test_mechanical_field_and_category_names_pick_a_symbol(self):
        expected = {
            'مته': 'symbol-drill-bit', 'قلاویز': 'symbol-tap', 'الماس': 'symbol-cutting-diamond',
            'تراش': 'symbol-lathe', 'چرخ‌دنده': 'symbol-gear', 'بلبرینگ': 'symbol-bearing',
            'فنر': 'symbol-spring', 'کولیس': 'symbol-caliper',
        }
        fields = dict(self.data['mechFields'])
        categories = dict(self.data['mechCategories'])
        for label, symbol in expected.items():
            self.assertEqual(fields[label], symbol, f'فیلد «{label}» نماد مکانیکی درست نگرفت')
        for label, symbol in zip(['مته ۱۰', 'قلاویز', 'الماس برش', 'دستگاه تراش',
                                  'چرخ‌دنده', 'بلبرینگ', 'فنر', 'کولیس'],
                                 ['symbol-drill-bit', 'symbol-tap', 'symbol-cutting-diamond',
                                  'symbol-lathe', 'symbol-gear', 'symbol-bearing',
                                  'symbol-spring', 'symbol-caliper']):
            self.assertEqual(categories[label], symbol, f'دستهٔ «{label}» نماد مکانیکی درست نگرفت')

    def test_mechanical_symbols_have_their_real_shape(self):
        shapes = self.data['mechSymbols']
        for key in ('drill', 'tap', 'diamond', 'lathe', 'gear', 'bearing', 'spring', 'caliper'):
            self.assertTrue(shapes[key], f'نماد مکانیکی خالی است: {key}')
        drill, tap = str(shapes['drill']), str(shapes['tap'])
        self.assertIn('M9.5 7l5 4', drill, 'مته باید شیار مارپیچ (ضربدری) داشته باشد، نه خط صاف')
        self.assertIn('l2.5 6', drill, 'مته باید نوک تیز داشته باشد')
        self.assertIn('M9.5 8h5M9.5 11.5h5M9.5 15h5', tap,
                      'قلاویز باید سه دندهٔ افقی روی بدنه داشته باشد')
        self.assertNotEqual(drill, tap, 'مته و قلاویز نباید هم‌شکل باشند')
        self.assertNotEqual(drill, str(shapes['screw']), 'مته و پیچ نباید هم‌شکل باشند')
        diamond = str(shapes['diamond'])
        self.assertIn('M12 3l6 6.5-6 11.5-6-11.5z', diamond, 'الماس برش باید لوزی بسته باشد')
        self.assertIn('M6 9.5h12', diamond, 'خط کمربند الماس کشیده نشده')
        self.assertNotEqual(diamond, str(shapes['nut']), 'الماس برش و مهره نباید هم‌شکل باشند')
        lathe = str(shapes['lathe'])
        self.assertIn('M2 19h20', lathe, 'دستگاه تراش باید ریل/بستر داشته باشد')
        self.assertIn("'circle'", lathe, 'دستگاه تراش باید سه‌نظام (چرخان) داشته باشد')
        gear = str(shapes['gear'])
        self.assertEqual(gear.count("'circle'"), 2, 'چرخ‌دنده باید قاب و سوراخ مرکزی داشته باشد')
        self.assertIn('M12 2.5v3.5', gear, 'چرخ‌دنده باید دندانه داشته باشد')
        bearing = str(shapes['bearing'])
        self.assertGreaterEqual(bearing.count("'circle'"), 6, 'بلبرینگ باید رینگ‌ها و ساچمه‌ها را نشان دهد')
        self.assertNotEqual(bearing, str(shapes['washer']), 'بلبرینگ و واشر نباید هم‌شکل باشند')
        self.assertNotEqual(str(shapes['spring']), str(shapes['thread']),
                            'فنر و رزوه نباید هم‌شکل باشند')
        self.assertIn('M2 8h20', str(shapes['caliper']), 'کولیس باید خط‌کش/ریل اندازه‌گیری داشته باشد')
        self.assertIn("'circle'", str(shapes['caliper']), 'کولیس باید فک‌ها و قطعهٔ اندازه‌گیری‌شده را نشان دهد')
        bodies = [str(shapes[key]) for key in ('drill', 'tap', 'diamond', 'lathe',
                                               'gear', 'bearing', 'spring', 'caliper')]
        self.assertEqual(len(set(bodies)), len(bodies), 'هیچ دو نماد مکانیکی نباید هم‌شکل باشند')

    def test_display_icons_restore_previous_compact_layout(self):
        """اندازهٔ آیکون و متن باید همان چیدمان قبل از ۰.۲.۱۹ باشد."""
        source = code_only(SPEC_LINE)
        self.assertIn('text-[10px] text-gray-400 items-center', source,
                      'متن خط مشخصات باید به ۱۰ پیکسل برگردد')
        self.assertIn('text-[9px] font-bold', source,
                      'متن نشان‌های کادردار باید به ۹ پیکسل برگردد')
        self.assertIn("'w-3 h-3 shrink-0'", source,
                      'آیکون خط مشخصات باید دوباره ۱۲ پیکسل باشد')
        self.assertIn("'w-2.5 h-2.5 shrink-0'", source,
                      'آیکون نشان‌های کادردار باید دوباره ۱۰ پیکسل باشد')
        self.assertNotIn("'w-3.5 h-3.5 shrink-0'", source,
                         'اندازهٔ درشت ۱۴ پیکسلی نباید در ردیف بماند')
        self.assertNotIn('text-[11px] text-gray-400 items-center', source,
                         'اندازهٔ متن بزرگ‌شده نباید چیدمان را شلوغ کند')
        self.assertIn('svgMarkup(entry.icon, 11)', source, 'اندازهٔ آیکون چاپ باید ۱۱ پیکسل باشد')
        ui = read(UI_COMPONENTS)
        self.assertIn('<window.IconSvg name={icon} className="w-3 h-3 shrink-0" />', ui,
                      'آیکون کنار برچسب فیلدهای فرم باید دوباره ۱۲ پیکسل باشد')
        self.assertNotIn('<window.IconSvg name={icon} className="w-3.5 h-3.5 shrink-0" />', ui,
                         'اندازهٔ درشت برچسب فرم نباید برگردد')



@unittest.skipIf(not node_available(), 'Node.js نصب نیست')
class IconPickerRenderTest(unittest.TestCase):
    """۰.۲.۱۹ — پنجرهٔ انتخاب آیکون واقعاً رندر می‌شود: گروه‌بندی‌شده و در جستجو.

    این آزمون یک ایراد واقعی مرورگری را پوشش می‌دهد: در نسخهٔ اول گروه‌بندی، آیتم‌های گروه
    (`[نام، کلیدواژه]`) تبدیل به شیء نمی‌شدند و `item.keywords.split(...)` استثنا می‌داد؛
    نتیجه این بود که با کلیک روی دکمهٔ آیکون، پنجره باز نمی‌شد (در تست زنده دیده شد).
    """

    @classmethod
    def setUpClass(cls):
        cls.data = picker_data()

    def test_picker_renders_every_icon_grouped(self):
        self.assertEqual(self.data['allCount'], self.data['total'],
                         'همهٔ آیکون‌ها باید در نمایش گروه‌بندی‌شده رندر شوند')
        self.assertIn('مکانیک و ماشین‌کاری', self.data['groups'],
                      'گروه «مکانیک و ماشین‌کاری» در پنجرهٔ انتخاب رندر نمی‌شود')
        self.assertEqual(self.data['mechOptionCount'], self.data['mechGroupCount'],
                         'همهٔ نمادهای گروه مکانیک باید کارت آیکون داشته باشند')

    def test_grouped_items_are_objects_not_raw_pairs(self):
        """اگر گروه‌ها بدون تبدیل آرایه به شیء رندر شوند، `.split` در مرورگر می‌شکند."""
        self.assertTrue(self.data['hasDrillInGrouped'],
                        'نماد مته در نمایش گروه‌بندی‌شده رندر نشد (خطای tuple/object)')

    def test_search_renders_a_flat_list_of_the_matching_icons(self):
        self.assertIn('symbol-drill-bit', self.data['drillSearch'],
                      'جستجوی «مته» در پنجرهٔ واقعی نتیجه نمی‌دهد')
        self.assertEqual(self.data['drillGroups'], [],
                         'در حالت جستجو نباید عنوان گروه‌ها تکرار شود')
        for name in ('symbol-screw', 'symbol-nut', 'symbol-bearing', 'symbol-lathe'):
            self.assertIn(name, self.data['mechSearch'],
                          f'جستجوی «مکانیک» نماد {name} را نمی‌آورد')


if __name__ == '__main__':
    unittest.main()
