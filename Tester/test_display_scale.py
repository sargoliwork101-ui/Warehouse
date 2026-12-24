# -*- coding: utf-8 -*-
"""
@file  Tester/test_display_scale.py
@brief آزمون تنظیم محلی مقیاس نمایش و ابعاد (Display Scale) در بوت و صفحه تنظیمات
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class DisplayScaleTest(unittest.TestCase):
    def test_theme_boot_exports_hy_display_scale(self):
        with open(os.path.join(ROOT, "static", "js", "core", "theme-boot.js"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("hy-display-scale", src)
        self.assertIn("window.HYDisplayScale", src)
        self.assertIn("document.documentElement.style.zoom", src)

    def test_server_settings_renders_display_scale_controls(self):
        with open(os.path.join(ROOT, "static", "js", "admin", "server.js"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("HYDisplayScale", src)
        self.assertIn("مقیاس نمایش و ابعاد", src)
        self.assertIn("display-scale-range", src)


if __name__ == "__main__":
    unittest.main()
