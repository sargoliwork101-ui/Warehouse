"""Checks the project policy for keeping user guidance current."""
import unittest
from pathlib import Path


class UserGuideRuleTest(unittest.TestCase):
    def test_guide_review_and_history_are_required(self):
        rules = (Path(__file__).resolve().parents[1] / 'docs/WORK_RULES.md').read_text(encoding='utf-8')
        self.assertIn('### قانون ۱۴ — به‌روز نگه‌داشتن راهنمای کاربر', rules)
        self.assertIn('پس از هر تغییر، راهنمای کاربر بررسی شود', rules)
        self.assertIn('بخش‌های تحت‌تأثیر همان تغییر به‌روز شوند', rules)
        self.assertIn('اگر تغییری در راهنما لازم نیست، نتیجه بررسی در `HISTORY.md` ثبت شود', rules)


if __name__ == '__main__':
    unittest.main()
