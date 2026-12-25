# -*- coding: utf-8 -*-
"""
@file  Tester/test_print_columns.py
@brief ۰.۸۷ — ستون‌های عملیاتی افزوده‌شده به دو برگه چاپ:
       برگه BOM پروژه (موجودی فعلی، وضعیت تامین، جمع ارزش ردیف)
       و برگه لیست سفارش خرید کسری انبار (محل انبار، نقطه سفارش).
@note  این آزمون‌ها پیش از تغییر نوشته شده‌اند و باید قرمز باشند.
"""
import json
import os
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase


class ProjectBomPrintColumnsSourceTest(unittest.TestCase):
    """قرارداد منبع: ستون‌ها فقط با داده‌ای ساخته می‌شوند که سرور از قبل می‌فرستد."""

    def setUp(self):
        self.source = (ROOT / 'static/js/projects/print.js').read_text(encoding='utf-8')

    def test_bom_table_has_the_three_new_headers(self):
        for label in ('موجودی فعلی', 'وضعیت', 'جمع ارزش ردیف'):
            with self.subTest(label=label):
                self.assertIn(label, self.source)

    def test_bom_uses_existing_server_fields_and_never_computes_with_watt(self):
        # موجودی از همان کلید inventory_qty پاسخ /projects/<id>/details خوانده می‌شود.
        self.assertIn('inventory_qty', self.source)
        self.assertNotIn('parseFloat(item.watt', self.source)
        self.assertNotIn('Number(item.watt', self.source)

    def test_bom_value_column_is_dollar_based_not_toman(self):
        self.assertIn('rowValueUSD', self.source)


class InventoryShortagePrintColumnsSourceTest(unittest.TestCase):
    """برگه خرید کسری انبار باید همان داده‌های stats.shortages را نمایش دهد."""

    def setUp(self):
        self.source = (ROOT / 'static/js/inventory/logic.js').read_text(encoding='utf-8')

    def test_shortage_table_has_the_two_new_headers(self):
        for label in ('محل انبار', 'نقطه سفارش'):
            with self.subTest(label=label):
                self.assertIn(label, self.source)

    def test_shortage_table_reads_loc_and_min(self):
        for field in ('item.loc', 'item.min'):
            with self.subTest(field=field):
                self.assertIn(field, self.source)


@unittest.skipIf(shutil.which('node') is None, 'Node.js لازم است')
class ProjectBomPrintBehaviorTest(unittest.TestCase):
    """اجرای واقعی سازنده HTML در Node: عددها و وضعیت تامین درست چاپ شوند."""

    SCRIPT = r"""
const fs = require('fs');
const vm = require('vm');
global.window = {};
global.toShamsi = () => 'تاریخ';
vm.runInThisContext(fs.readFileSync('static/js/projects/print.js', 'utf8'));
const items = [
  { part_code: 'P1', val: 'قطعه یک', unit: 'عدد', required_qty: 2, inventory_qty: 10,
    toman_price: 50000, usd_rate: 25000, storage_location: 'A1', package: '0603', watt: '1/4W' },
  { part_code: 'P2', val: 'قطعه دو', required_qty: 5, inventory_qty: 1,
    toman_price: 25000, usd_rate: 25000, storage_location: 'B2', package: 'TO-92' }
];
const html = window.buildBOMPrintHtml({ bomItems: items, productionCount: 2,
  activeProject: { name: 'پروژه آزمون' }, liveUsdRate: 25000,
  totals: { variety: 2, usdBatch: 0.1, totalProductionUSD: 0.2, totalProductionToman: 5000 } });
const headers = (html.split('<thead>')[1] || '').split('</thead>')[0];
const cells = html.split('<tbody>')[1].split('</tbody>')[0];
const count = (text, needle) => text.split(needle).length - 1;
process.stdout.write(JSON.stringify({
  headers: count(headers, '<th'),
  labels: ['موجودی فعلی', 'وضعیت', 'جمع ارزش ردیف'].map(l => headers.includes(l)),
  stockTen: cells.includes('<td>10</td>'),
  stockOne: cells.includes('<td>1</td>'),
  enough: cells.includes('کافی'),
  short: cells.includes('کسری'),
  missingNine: cells.includes('کسری (۹)') || cells.includes('کسری (9)'),
  valueRowOne: cells.includes('8.000000'),
  valueRowTwo: cells.includes('10.000000'),
  noNaN: !cells.includes('NaN') && !html.includes('NaN'),
  purchaseListHasShort: html.includes('لیست خرید قطعات کسری')
}));
"""

    def test_bom_print_computes_stock_status_and_row_value(self):
        script = ROOT / 'Tester' / '_bom_columns_check.js'
        script.write_text(self.SCRIPT, encoding='utf-8')
        try:
            result = subprocess.run(['node', str(script)], cwd=str(ROOT),
                                    capture_output=True, text=True, timeout=60)
            self.assertEqual(result.returncode, 0, result.stderr)
            report = json.loads(result.stdout)
        finally:
            script.unlink()
        self.assertEqual(report['headers'], 12, 'تعداد ستون‌های برگه BOM باید ۱۲ باشد')
        for label, value in zip(('موجودی فعلی', 'وضعیت', 'جمع ارزش ردیف'), report['labels']):
            self.assertTrue(value, label)
        self.assertTrue(report['stockTen'] and report['stockOne'])
        self.assertTrue(report['enough'] and report['short'])
        self.assertTrue(report['missingNine'], 'مقدار کسری باید کنار وضعیت بیاید')
        self.assertTrue(report['valueRowOne'] and report['valueRowTwo'])
        self.assertTrue(report['noNaN'], 'مقدار متنی مثل 1/4W نباید در محاسبه بیاید')
        self.assertTrue(report['purchaseListHasShort'])


@unittest.skipIf(shutil.which('node') is None, 'Node.js لازم است')
class InventoryShortagePrintBehaviorTest(unittest.TestCase):
    """اجرای واقعی handlePrintShortages با داده نمونه stats.shortages."""

    SCRIPT = r"""
const fs = require('fs');
const source = fs.readFileSync('static/js/inventory/logic.js', 'utf8');
const marker = 'const handlePrintShortages = () => {';
const begin = source.indexOf(marker);
if (begin < 0) throw new Error('handlePrintShortages پیدا نشد');
const open = begin + marker.length - 1;
let depth = 0, end = -1;
for (let p = open; p < source.length; p++) {
  if (source[p] === '{') depth++;
  else if (source[p] === '}') { depth--; if (depth === 0) { end = p + 1; break; } }
}
if (end < 0) throw new Error('پایان تابع پیدا نشد');
const body = source.slice(begin, end);
const run = new Function('stats', 'config', 'getJalaliDate', 'getPartCodeInv', 'getAuthToken', 'window',
  body + '\nreturn handlePrintShortages();');
function render(shortages) {
  const parts = [];
  const fakeWindow = { printHtmlDocument: h => parts.push(h) };
  run({ shortages }, {}, () => '۱/۱/۱۴۰۵', item => item.part_code || 'CODE',
      () => 'test-token', fakeWindow);
  return parts.join('');
}
const html = render([
  { id: 1, val: 'قطعه یک', part_code: 'AAA', pkg: '0603', qty: 2, min: 5,
    loc: 'A-12', type: 'مقاومت', vendor: 'فروشنده' },
  { id: 2, val: 'قطعه <b>دو</b>', part_code: 'BBB', pkg: 'TO-92', qty: 0, min: 3,
    loc: 'گوشه <انبار>', type: 'دیود' }
]);
const headers = (html.split('<thead>')[1] || '').split('</thead>')[0];
process.stdout.write(JSON.stringify({
  headers: (headers.match(/<th/g) || []).length,
  labels: ['محل انبار', 'نقطه سفارش'].map(l => headers.includes(l)),
  locShown: html.includes('A-12'),
  minShown: html.includes('<td>5</td>'),
  escaped: html.includes('&lt;b&gt;') && html.includes('&lt;انبار&gt;'),
  noRawMarkup: !html.includes('<b>دو</b>'),
  placeholder: render([{ id: 3, val: 'بی‌محل', part_code: 'CCC', qty: 0 }]).includes('—')
}));
"""

    def test_shortage_print_shows_location_and_reorder_point(self):
        script = ROOT / 'Tester' / '_inventory_columns_check.js'
        script.write_text(self.SCRIPT, encoding='utf-8')
        try:
            result = subprocess.run(['node', str(script)], cwd=str(ROOT),
                                    capture_output=True, text=True, timeout=60)
            self.assertEqual(result.returncode, 0, result.stderr)
            report = json.loads(result.stdout)
        finally:
            script.unlink()
        self.assertEqual(report['headers'], 10, 'تعداد ستون‌های لیست کسری باید ۱۰ باشد')
        self.assertTrue(all(report['labels']))
        self.assertTrue(report['locShown'], 'محل انبار چاپ نشد')
        self.assertTrue(report['minShown'], 'نقطه سفارش چاپ نشد')
        self.assertTrue(report['escaped'], 'مقدارهای قطعه باید امن چاپ شوند')
        self.assertTrue(report['noRawMarkup'], 'تگ داخل داده نباید اجرا شود')
        self.assertTrue(report['placeholder'], 'مقدار خالی باید خط تیره بگیرد')


class ProjectDetailsFieldsTest(FlowBase):
    """ستون‌های تازه چیزی از سرور نمی‌خواهند؛ همان پاسخ details کافی است."""

    def test_details_already_returns_stock_and_specs(self):
        self.add_part(qty=7)
        part = self.get('/api/parts').get_json()[0]
        project = self.post('/api/projects/save', {'name': 'ستون‌ها'}).get_json()['id']
        self.post('/api/projects/save_details', {'project_id': project,
            'bom': [{'part_id': part['id'], 'required_qty': 3}], 'costs': []})
        details = self.get(f'/api/projects/{project}/details').get_json()
        row = details['bom'][0]
        for key in ('inventory_qty', 'storage_location', 'required_qty', 'toman_price', 'usd_rate'):
            with self.subTest(key=key):
                self.assertIn(key, row)
        self.assertEqual(row['inventory_qty'], 7)

    def test_inventory_stats_shortages_carry_location_and_min(self):
        self.add_part(qty=0, min_qty=5)
        stats = self.get('/api/inventory/stats').get_json()
        row = stats['shortages'][0]
        for key in ('loc', 'min', 'qty'):
            with self.subTest(key=key):
                self.assertIn(key, row)



class PrintWithoutPopupTest(unittest.TestCase):
    """چاپ در WebView2 نباید با window.open('', '_blank') باشد (خطای about لینک)؛
    همهٔ مسیرهای چاپ باید از helper مشترک iframe در print-profile استفاده کنند."""

    PRINT_FILES = (
        'static/js/withdraw/page.js',
        'static/js/entry/receipts-print.js',
        'static/js/entry/receipts.jsx',
        'static/js/inventory/logic.js',
        'static/js/projects/logic.js',
        'static/js/projects/print.js',
    )

    def test_shared_iframe_print_helper_exists(self):
        profile = (ROOT / 'static/js/core/print-profile.js').read_text(encoding='utf-8')
        self.assertIn('window.printHtmlDocument', profile, 'helper مشترک چاپ در print-profile نیست')
        self.assertIn("createElement('iframe')", profile, 'helper باید با iframe مخفی چاپ کند')

    def test_print_flows_do_not_open_blank_popup(self):
        for rel in self.PRINT_FILES:
            text = (ROOT / rel).read_text(encoding='utf-8')
            self.assertNotIn("window.open('', '_blank')", text, f'{rel} هنوز popup خالی باز می‌کند')
            self.assertIn('printHtmlDocument', text, f'{rel} از helper مشترک چاپ استفاده نمی‌کند')


if __name__ == '__main__':
    unittest.main()
