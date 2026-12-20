# -*- coding: utf-8 -*-
"""
@file  Tester/test_release_hygiene.py
@brief بهداشت انتشار ۰.۱۰۸ — دو خسارت ریشه‌ای که در ممیزی ۰.۱۰۷ پیدا شد:
       ۱) اسکریپت bump نسخه کورانه دنبال رشتهٔ نسخه در همهٔ فایل‌ها می‌گشت و
          مختصات SVG داخل static/libs/lucide.min.js را هم زد
          (10.105 ← 10.106 ← 10.107). تست، کل کتابخانه‌ها را در برابر رشتهٔ
          نسخهٔ جاری قفل می‌کند تا دوباره اتفاق نیفتد.
       ۲) آیکون پنجرهٔ WebView با pythonnet/System.Drawing در ترد رویداد
          shown اعمال می‌شد که خطاها را بی‌صدا می‌خورد (pywebview #431)؛
          راه‌حل: ctypes + پیام Win32 WM_SETICON.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def current_version():
    head = (ROOT / 'server/core/config.py').read_text(encoding='utf-8')[:500]
    match = re.search(r'نسخه:\s*([0-9.]+)', head)
    if not match:
        raise AssertionError('نسخهٔ جاری در سربرگ config.py پیدا نشد')
    return match.group(1)


class VersionBumpCollateralTest(unittest.TestCase):
    """قفل دامنهٔ bump: کتابخانه‌های static/libs هرگز نباید رشتهٔ نسخه داشته باشند."""

    def test_lucide_original_svg_coordinate_intact(self):
        src = (ROOT / 'static/libs/lucide.min.js').read_text(encoding='utf-8')
        self.assertIn(
            'M11.965 10.105v4', src,
            'مختصات اصلی lucide (10.105) با bump کور نسخه خراب شده است')
        tw = (ROOT / 'static/libs/tailwind.js').read_text(encoding='utf-8')
        self.assertIn('sm:"0.125rem"', tw, 'مقدار اصلی borderRadius در tailwind.js دست‌خورده است')
        self.assertIn('.5:"0.125rem"', tw, 'مقدار اصلی spacing در tailwind.js دست‌خورده است')

    def test_no_lib_file_contains_current_version(self):
        ver = current_version()
        # واحدهای CSS مثل 0.125rem در tailwind.js مقدار واقعی کتابخانه هستند، نه نسخه برنامه.
        pattern = re.compile(rf'(?<![0-9.]){re.escape(ver)}(?![0-9.]|rem\b)')
        libs = ROOT / 'static/libs'
        for path in sorted(p for p in libs.iterdir() if p.is_file()):
            text = path.read_text(encoding='utf-8', errors='ignore')
            self.assertIsNone(
                pattern.search(text),
                f'{path.name} شامل رشتهٔ نسخهٔ {ver} است — '
                'دامنهٔ bump نسخه به کتابخانه‌ها نباید برسد')


class WindowIconUsesWin32Test(unittest.TestCase):
    """آیکون پنجره باید با Win32 (ctypes) اعمال شود، نه pythonnet بی‌صدا."""

    def test_services_uses_wm_seticon_not_system_drawing(self):
        src = (ROOT / 'server/core/services.py').read_text(encoding='utf-8')
        self.assertIn('_apply_window_icon', src)
        self.assertIn('events.shown', src)
        self.assertIn('WM_SETICON', src, 'آیکون باید با پیام Win32 WM_SETICON باشد')
        self.assertIn('LoadImageW', src, 'بارگذاری ico باید با LoadImageW باشد')
        self.assertNotIn(
            'System.Drawing', src,
            'مسیر pythonnet حذف شود؛ خطاها در ترد رویداد بی‌صدا گم می‌شوند')


if __name__ == '__main__':
    unittest.main()
