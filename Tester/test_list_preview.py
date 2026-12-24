# -*- coding: utf-8 -*-
"""
@file  Tester/test_list_preview.py
@brief آزمون دکمه و مودال پیش‌نمایش لیست‌ها در صفحه مدیریت لیست‌ها
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class ListPreviewTest(unittest.TestCase):
    def test_admin_page_has_list_preview_button_and_modal(self):
        with open(os.path.join(ROOT, "static", "js", "admin", "page.jsx"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("previewList", src)
        self.assertIn("useEscapeClose(Boolean(previewList), () => setPreviewList(null))", src)
        self.assertIn("پیش‌نمایش فیلد در ورود قطعه", src)
        self.assertIn("پیش‌نمایش", src)


if __name__ == "__main__":
    unittest.main()
