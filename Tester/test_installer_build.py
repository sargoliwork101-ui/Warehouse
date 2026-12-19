# -*- coding: utf-8 -*-
"""
@file  Tester/test_installer_build.py
@brief ۰.۹۶ — زنجیره ساخت EXE + اینستالر آفلاین (مثل Build-All پروژه ICT Printer):
       tools/build_all.bat → build_offline.bat + build_installer.bat →
       installer_config/warehouse-installer.iss (Inno Setup 6).
@note  پیش از ساخت نوشته شد و باید قرمز باشد.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class InstallerBuildChainTest(unittest.TestCase):
    def test_build_all_calls_both_builds(self):
        p = ROOT / 'tools' / 'build_all.bat'
        self.assertTrue(p.is_file(), 'tools/build_all.bat موجود نیست')
        text = p.read_text(encoding='utf-8', errors='replace')
        self.assertIn('build_offline.bat', text, 'build_all باید ساخت پوشه/EXE را صدا بزند')
        self.assertIn('build_installer.bat', text, 'build_all باید ساخت اینستالر را صدا بزند')
        self.assertIn('cd /d "%~dp0.."', text, 'باید به ریشه پروژه برگردد')

    def test_build_installer_finds_iscc_and_iss(self):
        p = ROOT / 'tools' / 'build_installer.bat'
        self.assertTrue(p.is_file(), 'tools/build_installer.bat موجود نیست')
        text = p.read_text(encoding='utf-8', errors='replace')
        self.assertIn('ISCC', text, 'مسیر ISCC (Inno Setup 6) جستجو نمی‌شود')
        self.assertIn('warehouse-installer.iss', text, 'اسکریپت iss صدا زده نمی‌شود')
        self.assertIn('cd /d "%~dp0.."', text)
        self.assertNotIn('password', text.lower(), 'نباید رمز در اسکریپت باشد')

    def test_inno_script_exists_and_packages_exe(self):
        p = ROOT / 'installer_config' / 'warehouse-installer.iss'
        self.assertTrue(p.is_file(), 'installer_config/warehouse-installer.iss موجود نیست')
        text = p.read_text(encoding='utf-8', errors='replace')
        self.assertIn('OutputBaseFilename=HY-Warehouse-Setup-', text)
        self.assertIn('HY-Warehouse.exe', text, 'باید exe ساخته‌شده را نصب کند')
        self.assertIn('{#SourceDir}', text, 'پوشه ساخت build_offline باید ورودی باشد')
        self.assertIn('ArchitecturesAllowed=x64', text)
        self.assertIn('PrivilegesRequired=lowest', text, 'بدون نیاز به ادمین نصب شود')
        self.assertNotIn('password', text.lower(), 'نباید رمز در iss باشد')
        m = re.search(r'AppId=\{\{([0-9a-f-]{36})\}', text)
        self.assertIsNotNone(m, 'AppId باید GUID ثابت باشد تا ارتقا جایگزین نصب قبلی شود')

    def test_iss_exe_name_matches_pyinstaller_output(self):
        offline = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn("'--name', 'HY-Warehouse'", offline,
                      'نام exe در offline_setup باید HY-Warehouse باشد')
        iss = (ROOT / 'installer_config' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        self.assertIn('HY-Warehouse.exe', iss)

    def test_uninstall_display_icon_is_declared_once(self):
        iss = (ROOT / 'installer_config' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        directives = re.findall(r'(?im)^\s*UninstallDisplayIcon\s*=\s*(.+?)\s*$', iss)
        self.assertEqual(
            directives,
            [r'{app}\HY-Warehouse.exe'],
            'UninstallDisplayIcon باید فقط یک بار و به exe نصب‌شده اشاره کند',
        )


if __name__ == '__main__':
    unittest.main()
