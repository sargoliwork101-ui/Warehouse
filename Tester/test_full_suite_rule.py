"""بررسی ثبت الزام اجرای مجموعه کامل تست‌ها در قوانین پروژه."""
import unittest
from pathlib import Path


class FullSuiteRuleTest(unittest.TestCase):
    def test_full_suite_and_honest_reporting_required(self):
        rules = (Path(__file__).resolve().parent.parent / 'docs/WORK_RULES.md').read_text(encoding='utf-8')
        for phrase in ('### قانون ۱۳ — اجرای کامل تست‌ها', 'پس از هر تغییر', 'شکست مورد انتظار', 'محدودیت'):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, rules)
