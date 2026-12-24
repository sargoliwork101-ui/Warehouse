# -*- coding: utf-8 -*-
"""
@file  Tester/test_escape_key.py
@brief آزمون پشته مرکزی کلید Escape برای بستن بالاترین پنجره/مودال باز
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), encoding="utf-8") as fh:
        return fh.read()


class EscapeKeyTest(unittest.TestCase):
    def test_ui_components_exports_escape_stack_and_hook(self):
        src = read_text("static/js/core/ui-components.js")
        self.assertIn("useEscapeClose", src)
        self.assertIn("warehouseEscapeStack", src)
        self.assertIn("e.key !== 'Escape'", src)
        self.assertIn("swal2-container", src)

    def test_shared_modals_use_escape_close(self):
        src = read_text("static/js/core/ui-components.js")
        self.assertIn("useEscapeClose(isOpen, onCancel)", src)
        self.assertIn("useEscapeClose(isOpen, onClose)", src)
        self.assertIn("useEscapeClose(isOpen && !loading, onClose)", src)

    def test_user_guide_uses_escape_close(self):
        src = read_text("static/js/core/user-guide.jsx")
        self.assertIn("useEscapeClose", src)


if __name__ == "__main__":
    unittest.main()
