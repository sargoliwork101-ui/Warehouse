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
        self.assertIn("handleCardDragStart", src)
        self.assertIn("handleCardDragEnter", src)
        self.assertIn("handleCardDragEnd", src)

    def test_admin_page_wires_draggable_list_cards(self):
        with open(os.path.join(ROOT, "static", "js", "admin", "page.jsx"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("handleCardDragStart", src)
        self.assertIn("handleCardDragEnter", src)
        self.assertIn("handleCardDragEnd", src)
        self.assertIn("grip-vertical", src)


if __name__ == "__main__":
    unittest.main()
