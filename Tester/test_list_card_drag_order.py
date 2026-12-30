# -*- coding: utf-8 -*-
"""
@file  Tester/test_list_card_drag_order.py
@brief آزمون درگ‌اند‌دراپ ترتیب کارت‌های لیست در مدیریت لیست‌ها (ذخیره در fieldOrder)
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class ListCardDragOrderTest(unittest.TestCase):
    def test_logic_supports_field_order_drag_handlers(self):
        with open(os.path.join(ROOT, "static", "js", "admin", "logic.js"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("fieldOrder", src)
        # [۰.۱۹۶] کارت‌ها با ماژول مشترک core/drag-sort.js جابه‌جا می‌شوند
        self.assertIn("window.DragSort.useSortable", src)
        self.assertIn("dragCardProps", src)

    def test_admin_preview_and_entry_page_respect_field_order(self):
        with open(os.path.join(ROOT, "static", "js", "admin", "page.jsx"), encoding="utf-8") as fh:
            admin_src = fh.read()
        self.assertIn("orderedPreviewKeys", admin_src)
        with open(os.path.join(ROOT, "static", "js", "entry", "page.jsx"), encoding="utf-8") as fh:
            entry_src = fh.read()
        self.assertIn("fieldOrder", entry_src)
        self.assertIn("orderedTechnicalKeys", entry_src)


if __name__ == "__main__":
    unittest.main()
