"""ایرادهای توافق‌شده باید صریح و قابل مشاهده باقی بمانند."""
import unittest
import test_security_audit as audit


class KnownIssuesTrackingTest(unittest.TestCase):
    def test_removed_secret_file_is_a_regular_test(self):
        self.assertFalse(getattr(audit.SecurityAuditTest.test_secret_files_not_committed, '__unittest_expecting_failure__', False))

    def test_removed_hardcoded_password_is_a_regular_test(self):
        self.assertFalse(getattr(audit.SecurityAuditTest.test_password_not_hardcoded, '__unittest_expecting_failure__', False))
