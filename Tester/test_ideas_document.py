"""کنترل ثبت ایده‌ها بدون تغییر رفتار برنامه."""
import unittest
from pathlib import Path


class IdeasDocumentTest(unittest.TestCase):
    def test_license_idea_is_recorded_here_after_ideas_folder_removed(self):
        # از ۰.۱۵۰ پوشهٔ ideas/ حذف و ایدهٔ لایسنس به docs/IDEAS.md ادغام شد؛ متن ایده نباید گم شود.
        text = (Path(__file__).resolve().parent.parent / 'docs/IDEAS.md').read_text(encoding='utf-8')
        for phrase in ('لایسنس', 'ایده خام', '2026-12-20', 'core', 'projects', 'server'):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, text)

    def test_print_profile_idea_is_recorded_as_unimplemented(self):
        text = (Path(__file__).resolve().parent.parent / 'docs/IDEAS.md').read_text(encoding='utf-8')
        for phrase in ('۲۰۲۶-۱۲-۰۹', 'ساعت نامشخص', 'پروفایل', 'ستون', 'اجرا نشده', 'تأیید جداگانه'):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, text)


if __name__ == '__main__':
    unittest.main()
