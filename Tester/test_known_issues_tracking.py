"""ایرادهای توافق‌شده باید صریح و قابل مشاهده باقی بمانند."""
import unittest
import test_integration_flows as flows
import test_security_audit as audit


class KnownIssuesTrackingTest(unittest.TestCase):
    def test_deferred_failures_are_marked_expected(self):
        cases = [(flows.ProjectFlowTest, 'test_deduct_writes_complete_log_row')]
        cases += [(audit.SecurityAuditTest, name) for name in (
            'test_backup_routes_sanitize_filename', 'test_cors_is_restricted',
            'test_no_silent_exception_swallow', 'test_password_hash_is_salted',
            'test_password_not_hardcoded', 'test_secret_files_not_committed')]
        for cls, name in cases:
            with self.subTest(name=name):
                self.assertTrue(getattr(getattr(cls, name), '__unittest_expecting_failure__', False))
