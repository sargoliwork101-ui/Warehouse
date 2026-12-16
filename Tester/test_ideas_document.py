"""کنترل ثبت ایده‌ها بدون تغییر رفتار برنامه."""
import unittest
from pathlib import Path


class IdeasDocumentTest(unittest.TestCase):
    def test_print_profile_idea_is_recorded_as_unimplemented(self):
        text = (Path(__file__).resolve().parent.parent / 'docs/IDEAS.md').read_text(encoding='utf-8')
        for phrase in ('۲۰۲۶-۱۲-۰۹', 'ساعت نامشخص', 'پروفایل', 'ستون', 'اجرا نشده', 'تأیید جداگانه'):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, text)


if __name__ == '__main__':
    unittest.main()
