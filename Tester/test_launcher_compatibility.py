# -*- coding: utf-8 -*-
"""
@file  Tester/test_launcher_compatibility.py
@brief ۰.۹۸ — اسکریپت‌های نصب/اجرا (installer/ و run_warehouse.bat ریشه) باید روی پایتون 3.12 و 3.13 ویندوز کار کنند - ساختار از ۰.۱۴۹
       (کاربر 3.12 دارد) و نباید `&` خام در title/echo داشته باشند
       (باگ 'Y' is not recognized در build_all).
@note  پیش از اصلاح نوشته شد و باید قرمز باشد.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INSTALLER = ROOT / 'installer'


def bat_path(name):
    """از ۰.۱۴۹: فایل اجرای برنامه در ریشه است؛ بقیهٔ اسکریپت‌های نصب در installer/."""
    return (ROOT / name) if name == 'run_warehouse.bat' else (INSTALLER / name)
VERSION_CHECKED = ('build_offline.bat', 'run_warehouse.bat',
                   'reset_users.bat', 'build_installer.bat')


def raw_ampersands(line):
    """& خام داخل title/echo — نه داخل گیومه، نه با ^ اسکیپ‌شده."""
    s = re.sub(r'"[^"]*"', '', line)
    s = s.replace('^&', '')
    return '&' in s


class LauncherCompatibilityTest(unittest.TestCase):
    def test_version_checks_accept_python_312(self):
        for name in VERSION_CHECKED:
            with self.subTest(bat=name):
                text = bat_path(name).read_text(encoding='utf-8', errors='replace')
                self.assertIn('(3,12)', text,
                              f'{name} پایتون 3.12 را قبول ندارد (سیستم کاربر 3.12 است)')
                self.assertIn('(3,13)', text, f'{name} پشتیبانی 3.13 حذف نشده باشد')

    def test_no_raw_ampersand_in_title_or_echo(self):
        for bat in sorted(INSTALLER.glob('*.bat')) + [ROOT / 'run_warehouse.bat']:
            for number, line in enumerate(bat.read_text(encoding='utf-8', errors='replace').splitlines(), 1):
                if re.match(r'\s*(title|echo)\b', line, re.IGNORECASE):
                    with self.subTest(bat=bat.name, line=number):
                        self.assertFalse(raw_ampersands(line),
                                         f'{bat.name}:{number} & خام دارد: {line.strip()}')

    def test_build_portable_checks_python_version(self):
        text = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn('(3, 12)', text,
                      'build_portable باید نسخه پایتون را بررسی و پیام واضح بدهد')
        self.assertIn('3.12 or 3.13', text)

    # ۰۰ — پیش‌کامپایل خودکار در فایل‌های اجرایی/بیلد (کاربر: «تا خودش هر بار انجام بده»)
    JS_BUILD_BATS = ('run_warehouse.bat', 'build_offline.bat')

    def test_bats_build_frontend_automatically(self):
        """فایل اجرا و بیلد اصلی باید خودشان build_jsx.js را با محافظ node بزنند."""
        for name in self.JS_BUILD_BATS:
            with self.subTest(bat=name):
                text = bat_path(name).read_text(encoding='utf-8', errors='replace')
                self.assertIn(r'node installer\build_jsx.js', text,
                              f'{name} پیش‌کامپایل static/js را خودش انجام نمی‌دهد')
                self.assertIn('where node', text,
                              f'{name} بدون بررسی وجود node است؛ روی سیستم بدون node باید رد شود')
                self.assertIn('build_jsx.js', text)


if __name__ == '__main__':
    unittest.main()
