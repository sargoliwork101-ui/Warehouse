# -*- coding: utf-8 -*-
"""
@file  Tester/test_window_icon_message.py
@brief آزمون صحت کد پیام Win32 WM_SETICON (0x0080) برای تنظیم آیکون پنجره WebView
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class WindowIconMessageTest(unittest.TestCase):
    def test_wm_seticon_uses_0x0080_not_0x8000(self):
        path = os.path.join(ROOT, "server", "core", "services.py")
        with open(path, encoding="utf-8") as fh:
            src = fh.read()
        self.assertIn("0x0080", src, "کد پیام درست WM_SETICON باید 0x0080 باشد")
        self.assertNotIn("0x8000", src, "کد اشتباه 0x8000 نباید باقی بماند")
        self.assertNotIn("0x8001", src, "کد اشتباه 0x8001 نباید باقی بماند")


if __name__ == "__main__":
    unittest.main()
