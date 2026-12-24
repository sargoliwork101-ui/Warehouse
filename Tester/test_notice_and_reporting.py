"""Accessible longer-lived notices and honest test summary."""
import unittest
from pathlib import Path
from types import SimpleNamespace
ROOT = Path(__file__).resolve().parent.parent

class NoticeAndReportingTest(unittest.TestCase):
    def test_success_and_info_notices_close_quickly_and_can_close(self):
        app = (ROOT / 'static/js/core/main-application.js').read_text(encoding='utf8')
        toast = (ROOT / 'static/js/core/main-shell.js').read_text(encoding='utf8')
        # از نسخهٔ ۰.۱۴۴ پیام موفقیت/اطلاع پس از ۲٫۵ ثانیه خودکار بسته می‌شود (درخواست کاربر)
        self.assertIn('2500', app)
        self.assertNotIn('8000', app)
        self.assertIn('aria-label="بستن اعلان"', toast)
        self.assertIn('onClose', toast)

    def test_copy_feedback_also_has_close_and_longer_duration(self):
        logic = (ROOT / 'static/js/contacts/logic.js').read_text(encoding='utf8')
        view = (ROOT / 'static/js/contacts/page.js').read_text(encoding='utf8')
        self.assertIn('8000', logic)
        self.assertIn('aria-label="بستن پیام کپی"', view)
        self.assertIn('dismissCopyFeedback', view)

    def test_expected_failures_are_not_counted_as_success(self):
        from Tester.run_all_tests import summarize_result
        result = SimpleNamespace(testsRun=10, failures=[1], errors=[1], skipped=[1], expectedFailures=[1,2], unexpectedSuccesses=[])
        self.assertEqual(summarize_result(result)['passed'], 5)
