"""بررسی ثبت الزام نصب و آماده‌سازی کامل ابزارهای تست در قوانین پروژه."""
import unittest
from pathlib import Path


class TestDepsRuleTest(unittest.TestCase):
    def test_test_dependencies_preparation_is_required(self):
        rules = (Path(__file__).resolve().parents[1] / 'docs/WORK_RULES.md').read_text(encoding='utf-8')
        for phrase in (
            '### قانون ۱۵ — نصب و آماده‌سازی کامل ابزارهای تست',
            'jsdom',
            'puppeteer-core',
            '@sparticuz/chromium',
            'exceljs',
            'pypdf',
            'RUN_PRINT_BROWSER_TEST=1',
            'وارد گیت',
        ):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, rules)


if __name__ == '__main__':
    unittest.main()
