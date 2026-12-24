# -*- coding: utf-8 -*-
"""
@file  Tester/test_recent_features_smoke.py
@brief آزمون دودی (Smoke) قابلیت‌های اخیر ۰.۱۴۰ تا ۰.۱۴۶ برای جلوگیری از بازگشت خطا
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_text(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return fh.read()


class RecentFeaturesSmokeTest(unittest.TestCase):
    def test_toast_notification_timer_is_2500ms(self):
        src = read_text("static/js/core/main-application.js")
        self.assertIn("2500);", src)
        self.assertNotIn("8000);", src)

    def test_add_stock_modal_has_esc_and_50_50_buttons(self):
        src = read_text("static/js/entry/receipts.jsx")
        self.assertIn("useEscapeClose(Boolean(draft) && !busy, () => setDraft(null))", src)
        self.assertIn("flex-1 bg-indigo-600", src)
        self.assertIn("flex-1 bg-slate-700", src)

    def test_admin_category_sidebar_is_responsive(self):
        src = read_text("static/js/admin/page.jsx")
        self.assertIn("min-w-0 flex-1", src)
        self.assertIn("items-end gap-3", src)
        self.assertIn("h-[38px]", src)


if __name__ == "__main__":
    unittest.main()
