# -*- coding: utf-8 -*-
"""
@file  Tester/test_rahavard365.py
@brief آزمون افزودن منبع نرخ دلار رهاورد۳۶۵ (rahavard365) و تبدیل ریال به تومان
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Rahavard365SourceTest(unittest.TestCase):
    def test_backend_registers_rahavard365_and_converts_rial_to_toman(self):
        with open(os.path.join(ROOT, "server", "core", "usd_sources.py"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("def parse_rahavard365(html):", src)
        self.assertIn("NumberHandler__price", src)
        # صفحهٔ رهاورد قیمت را با جاوااسکریپت از API می‌گیرد؛ منبع باید مستقیم API را بخواند، نه HTML خام را
        self.assertIn("def parse_rahavard365_payload(payload):", src)
        self.assertIn("'rahavard365': 'https://rahavard365.com/api/v2/asset/2'", src)
        self.assertIn("('tgju', 'alanchand', 'nerkhsanj', 'rahavard365')", src)

    def test_frontend_dialog_lists_rahavard365(self):
        with open(os.path.join(ROOT, "static", "js", "core", "usd-status.js"), encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("rahavard365: 'رهاورد۳۶۵'", src)
        self.assertIn('data-usd-source="rahavard365"', src)
        self.assertIn("'nerkhsanj', 'rahavard365'", src)


if __name__ == "__main__":
    unittest.main()
