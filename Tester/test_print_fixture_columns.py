# -*- coding: utf-8 -*-
"""
@file  Tester/test_print_fixture_columns.py
@brief ۰.۹۱ — ردیف نمونه (fixture) چاپ انبار در ui_print_pdf.js باید به همان
       تعداد ستونِ تبلیس چاپ (inventory/logic.js) باشد؛ چاپ انبار از ۰.۸۷ ده‌ستونه شد.
@note  پیش از اصلاح نوشته شد و باید قرمز باشد (۸ != ۱۰).
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PrintFixtureColumnsTest(unittest.TestCase):
    def test_inventory_fixture_row_matches_header_column_count(self):
        source = (ROOT / 'static' / 'js' / 'inventory/logic.js').read_text(encoding='utf-8')
        # فقط تبلیس داخل قالب htmlContent چاپ انبار
        m = re.search(r'let htmlContent = `([\s\S]*?)</thead>', source)
        self.assertIsNotNone(m, 'قالب htmlContent با تبلیس چاپ انبار پیدا نشد')
        header_cells = len(re.findall(r'<th\b', m.group(1)))
        self.assertEqual(header_cells, 10, 'تعداد ستون‌های چاپ انبار ده تا نیست')

        fixture = (ROOT / 'Tester' / 'ui_print_pdf.js').read_text(encoding='utf-8')
        row_m = re.search(r"const row\s*=\s*'([^']+)'", fixture)
        self.assertIsNotNone(row_m, 'ردیف نمونه در ui_print_pdf.js پیدا نشد')
        row_cells = len(re.findall(r'<td\b', row_m.group(1)))
        self.assertEqual(row_cells, header_cells,
                         f'ردیف نمونه {row_cells} سلول دارد ولی تبلیس {header_cells} ستونه است')


if __name__ == '__main__':
    unittest.main()
