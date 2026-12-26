# -*- coding: utf-8 -*-
"""
@file  Tester/run_all_tests.py
@brief اجرای همه تست‌ها (قانون ۲) — آفلاین، بدون دیتابیس واقعی، بدون وابستگی خارجی
@note  اجرا:  python Tester/run_all_tests.py     (کد خروج ۰ = سبز، ۱ = قرمز)
"""
import os
import sys
import tempfile
import unittest

# وضعیت لایسنس/دورهٔ آزمایشی تست‌ها در پوشهٔ موقت جدا نگه داشته می‌شود تا anchor
# واقعی دورهٔ آزمایشی روی دستگاه توسعه‌دهنده با اجرای تست‌ها نسوزد (۰.۱۶۹).
os.environ.setdefault(
    "HY_WAREHOUSE_LICENSE_DIR",
    os.path.join(tempfile.gettempdir(), "hy-warehouse-test-license"),
)

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)


def summarize_result(result):
    failures = len(result.failures)
    errors = len(result.errors)
    skipped = len(result.skipped)
    expected = len(result.expectedFailures)
    unexpected = len(result.unexpectedSuccesses)
    return {'passed': result.testsRun - failures - errors - skipped - expected - unexpected,
            'failures': failures, 'errors': errors, 'skipped': skipped,
            'expected': expected, 'unexpected': unexpected}


def main():
    suite = unittest.TestLoader().discover(HERE, pattern="test_*.py", top_level_dir=HERE)
    result = unittest.TextTestRunner(verbosity=2, buffer=False).run(suite)

    summary = summarize_result(result)
    print("\n" + "=" * 70)
    print(f"خلاصه: {summary['passed']} موفق | {summary['failures']} شکست | {summary['errors']} خطای اجرا | "
          f"{summary['skipped']} رد‌شده | {summary['expected']} شکست مورد انتظار | {summary['unexpected']} موفقیت غیرمنتظره")
    if result.expectedFailures:
        print("\nایرادهای معوق و سایر شکست‌های مورد انتظار (موفق نیستند):")
        for test, _trace in result.expectedFailures:
            print(f" - {test.id()}")
    if result.failures:
        print("\nایرادهای پیدا‌شده (قرمز):")
        for test, trace in result.failures:
            message = trace.strip().splitlines()[-1]
            print(f" - {test.id().split('.')[-1]}: {message}")
    print("=" * 70)
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
