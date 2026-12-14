# -*- coding: utf-8 -*-
"""
@file  Tester/test_offline_py312_wheels.py
@brief ۰.۸۹ — بسته آفلاین باید برای پایتون ۳٫۱۲ (نسخه نصب‌شده کاربر) هم wheel داشته باشد.
@note  پیش از افزودن wheelها نوشته شد و باید قرمز باشد.
"""
import hashlib
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WHEELS = ROOT / 'vendor' / 'app-wheels'
SUMS = WHEELS / 'SHA256SUMS'

# وابستگی‌هایی که wheel باینری وابسته به نسخه پایتون دارند
BINARY_DEPS = {
    'mysql_connector_python': '9.5.0',
    'cffi': '2.1.1',
    'charset_normalizer': '3.5.3',
    'markupsafe': '3.0.4',
}


class OfflineWheelsPython312Test(unittest.TestCase):
    def test_every_binary_dep_has_a_cp312_win_wheel(self):
        names = [p.name for p in WHEELS.glob('*.whl')]
        for package, version in BINARY_DEPS.items():
            with self.subTest(package=package):
                matches = [n for n in names
                           if n.startswith(f'{package}-{version}-') and 'cp312' in n and 'win_amd64' in n]
                self.assertEqual(len(matches), 1,
                                 f'wheel cp312 ویندوز برای {package}=={version} در vendor/app-wheels نیست')

    def test_sha256sums_lists_and_matches_the_new_wheels(self):
        text = SUMS.read_text(encoding='utf-8') if SUMS.exists() else ''
        listed = {}
        for line in text.splitlines():
            parts = line.split()
            if len(parts) == 2:
                listed[parts[1]] = parts[0]
        for wheel in WHEELS.glob('*cp312*win_amd64.whl'):
            with self.subTest(wheel=wheel.name):
                self.assertIn(wheel.name, listed, 'wheel در SHA256SUMS ثبت نشده')
                actual = hashlib.sha256(wheel.read_bytes()).hexdigest()
                self.assertEqual(listed[wheel.name], actual, 'هش SHA256 مطابقت ندارد')


if __name__ == '__main__':
    unittest.main()
