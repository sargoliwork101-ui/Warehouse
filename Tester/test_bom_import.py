# -*- coding: utf-8 -*-
"""
@file  Tester/test_bom_import.py
@brief ورود BOM از آلتیوم (۰.۱۱۱) — طرح خود کاربر:
       ستون «کد انبار» در خروجی آلتیوم + دکمهٔ «ورود BOM» در پروژه‌ها +
       تطبیق با کد انبار (ترتیب ستون‌ها مهم نیست) + راهنمای قدم‌به‌قدم
       هم برای آلتیوم و هم برای برنامه، داخل راهنمای برنامه.
"""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class BomImportTest(unittest.TestCase):
    def setUp(self):
        self.pimport = (ROOT / 'static/js/projects page-import.js').read_text(encoding='utf-8')
        self.plist = (ROOT / 'static/js/projects page-list.js').read_text(encoding='utf-8')
        self.guide = (ROOT / 'static/js/user-guide.jsx').read_text(encoding='utf-8')

    def test_import_button_wired_in_projects_list(self):
        """دکمهٔ «ورود BOM» در هدر لیست پروژه‌ها وصل به کامپوننت ورود."""
        self.assertIn('ورود BOM', self.pimport, 'دکمهٔ ورود BOM نیست')
        self.assertIn('setIsImportOpen(true)', self.pimport, 'دکمه باید مودال ورود را باز کند')
        self.assertIn('<window.ProjectsBomImport', self.plist, 'کامپوننت ورود در لیست پروژه رندر نمی‌شود')
        self.assertIn('logic.loadProjects', self.plist, 'لیست بعد از ساخت باید تازه شود')

    def test_parser_reads_header_and_matches_by_warehouse_code(self):
        """پارسر CSV از روی نام هدر ستون را پیدا می‌کند و با part_code جفت می‌کند."""
        self.assertIn('parseBomCsv', self.pimport, 'پارسر CSV وجود ندارد')
        self.assertIn('کد انبار', self.pimport, 'جستجوی ستون کد انبار نیست')
        self.assertIn('Quantity', self.pimport, 'جستجوی ستون تعداد نیست')
        self.assertIn('part_code', self.pimport, 'تطبیق باید با کد انبار (part_code) باشد')
        self.assertIn('mergeBomRows', self.pimport, 'جمع‌کردن تعدادهای تکراریِ یک کد نیست')

    def test_confirm_creates_project_with_existing_apis(self):
        """تأیید = ساخت پروژه با APIهای فعلی (save + save_details) و باز کردن آن."""
        self.assertIn("'/projects/save'", self.pimport)
        self.assertIn("'/projects/save_details'", self.pimport)
        self.assertIn('handleOpenBOM', self.pimport)

    def test_parser_functional_quoted_fields_and_duplicate_merge(self):
        """پارسر واقعی: هدر از نام ستون، نقل‌قول، CRLF، جمع تکراری‌ها و بی‌ربطی ترتیب ستون‌ها."""
        script = r"""
        const fs = require('fs');
        const src = fs.readFileSync(process.argv[2], 'utf8');
        const start = src.indexOf('const bomNormalizeHeader');
        const end = src.indexOf('window.ProjectsBomImport');
        if (start < 0 || end < 0 || end <= start) { console.log('EXTRACT_FAIL'); process.exit(2); }
        eval(src.slice(start, end) + '; globalThis.__parse = parseBomCsv; globalThis.__merge = mergeBomRows;');
        // ترتیب۱: کد انبار وسط — با نقل‌قول و CRLF
        const csv1 = 'Quantity,Comment,کد انبار\r\n3,"10k, 1%",RES000000001\r\n5,100n,RES000000001\r\n2,,CAP000000009\r\n';
        // ترتیب۲: همان داده‌ها با ستون‌های جابه‌جا → نتیجه باید یکسان باشد
        const csv2 = 'کد انبار,Quantity,Comment\r\nRES000000001,3,"10k, 1%"\r\nCAP000000009,2,\r\nRES000000001,5,100n\r\n';
        const p1 = __parse(csv1), p2 = __parse(csv2);
        if (p1.error || p2.error) { console.log('PARSE_ERR', p1.error || '', p2.error || ''); process.exit(1); }
        const m1 = __merge(p1.rows), m2 = __merge(p2.rows);
        const key = list => list.map(r => r.code + ':' + r.qty).sort().join('|');
        if (key(m1) !== key(m2)) { console.log('ORDER_MISMATCH', key(m1), '!=', key(m2)); process.exit(1); }
        const res = m1.find(r => r.code === 'RES000000001');
        if (!res || res.qty !== 8) { console.log('MERGE_FAIL', JSON.stringify(m1)); process.exit(1); }
        if (!res.note || res.note.indexOf('10k, 1%') < 0) { console.log('QUOTE_FAIL', JSON.stringify(res)); process.exit(1); }
        if (!m1.find(r => r.code === 'CAP000000009')) { console.log('MISSING_ROW'); process.exit(1); }
        // ستون تعداد یا کد نباشد → خطای فارسی
        const bad = __parse('Name,Comment\nR1,10k\n');
        if (!bad.error || bad.error.indexOf('کد انبار') < 0) { console.log('NO_HEADER_ERR'); process.exit(1); }
        console.log('ALL_OK');
        """
        tmp = Path(__file__).resolve().parent / '_bom_parser_check.js'
        tmp.write_text(script, encoding='utf-8')
        try:
            result = subprocess.run(
                ['node', str(tmp), str(ROOT / 'static/js/projects page-import.js')],
                capture_output=True, text=True, timeout=60, cwd=str(ROOT))
            out = (result.stdout or '') + (result.stderr or '')
        finally:
            try:
                tmp.unlink()
            except OSError:
                pass
        self.assertIn('ALL_OK', out, f'پارسر واقعی جواب نداد: {out[-500:]}')

    def test_step_by_step_guide_for_altium_and_program(self):
        """راهنمای قدم‌به‌قدم هم در آلتیوم و هم در برنامه، داخل راهنمای برنامه."""
        self.assertIn("id:'altium'", self.guide, 'بخش راهنمای آلتیوم نیست')
        self.assertIn("id:'bom_import'", self.guide, 'بخش راهنمای ورود BOM نیست')
        altium = self.guide.split("id:'altium'", 1)[1].split(']}', 1)[0]
        imp = self.guide.split("id:'bom_import'", 1)[1].split(']}', 1)[0]
        self.assertIn('OutJob', altium, 'راهنمای آلتیوم باید ساخت OutJob را قدم‌به‌قدم بگوید')
        self.assertIn('کد انبار', altium, 'پارامتر کد انبار در راهنمای آلتیوم نیست')
        self.assertIn('قدم', altium, 'راهنمای آلتیوم قدم‌به‌قدم نیست')
        self.assertIn('ورود BOM', imp, 'عنوان دکمه در راهنمای ورود نیست')
        self.assertIn('قدم', imp, 'راهنمای ورود قدم‌به‌قدم نیست')
        # بخش‌ها باید در دستهٔ پروژه‌ها ثبت شده باشند تا در فهرست راهنما دیده شوند
        self.assertIn("sections: ['projects', 'print', 'altium', 'bom_import']",
                      self.guide.replace('"', "'"))


if __name__ == '__main__':
    unittest.main()
