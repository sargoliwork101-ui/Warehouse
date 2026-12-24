# -*- coding: utf-8 -*-
"""
@file  Tester/test_list_preview.py
@brief آزمون پیش‌نمایش واقعی فرم ورود قطعه (مطابق چیدمان ۳ بخشی entry/page.jsx) در مدیریت لیست‌ها
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class ListPreviewTest(unittest.TestCase):
    def test_admin_page_has_real_entry_layout_preview_modal(self):
        with open(os.path.join(ROOT, "static", "js", "admin", "page.jsx"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("previewOpen", src)
        self.assertIn("useEscapeClose(previewOpen, () => setPreviewOpen(false))", src)
        self.assertIn("۱. مشخصات فنی قطعه", src)
        self.assertIn("۲. موجودی، قیمت و محل انبار", src)
        self.assertIn("۳. پروژه، توضیحات و لینک‌های خرید", src)


if __name__ == "__main__":
    unittest.main()
