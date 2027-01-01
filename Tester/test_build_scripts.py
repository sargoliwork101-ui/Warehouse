# -*- coding: utf-8 -*-
"""
@file  Tester/test_build_scripts.py
@brief ۰.۲.۱۶ — اسکریپت‌های ساخت ویندوز باید همیشه برای cmd.exe قابل‌خواندن باشند

خواستهٔ صاحب پروژه: «ساخت اینستالر با exit=255 شکست خورد: from was unexpected at this time.»
این پیام خطای *پارس* cmd.exe است، نه خطای خود کد: cmd فایل بچ را تکه‌تکه و بر اساس CR/LF
می‌خواند؛ اگر فایل فقط LF داشته باشد (یا خط‌ها خیلی بلند باشند)، خط نصف می‌شود و ادامهٔ آن
به‌عنوان «دستور» اجرا می‌شود — این‌جا ادامهٔ خطِ «echo ... (X.Y.Z) from config.py ...» بود.

آزمون‌ها:
  ۱) هیچ فایل ویندوزی (bat/cmd/ps1/iss) خط‌پایان LF تنها ندارد و `.gitattributes` CRLF را
     برای همه اجبار می‌کند.
  ۲) `build_installer.bat` و `build_update.bat` هیچ بلوک پرانتزی چندخطی و هیچ
     `for /f ... in (`دستور`)` ندارند؛ خط‌ها کوتاه‌اند و متن دستورها ASCII است.
  ۳) همان دستورهای پایتونی که نسخه و پوشهٔ پرتابل را می‌خوانند، واقعاً اجرا می‌شوند و
     خروجی درست می‌دهند (نسخهٔ سه‌بخشی و تازه‌ترین پوشه).
"""
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GITATTRIBUTES = ROOT / '.gitattributes'
INSTALLER_BAT = ROOT / 'installer' / 'build_installer.bat'
UPDATE_BAT = ROOT / 'installer' / 'build_update.bat'
VERSIONED_WINDOWS_FILES = [
    ROOT / 'installer' / 'build_all.bat',
    INSTALLER_BAT,
    UPDATE_BAT,
    ROOT / 'installer' / 'build_offline.bat',
    ROOT / 'installer' / 'build_log.ps1',
    ROOT / 'installer' / 'warehouse-installer.iss',
    ROOT / 'run_warehouse.bat',
    ROOT / 'license_manager.bat',
]


def read_bytes(path: Path) -> bytes:
    return path.read_bytes()


def read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


def command_lines(path: Path):
    """خط‌های دستور (بدون rem و بدون خط خالی) — برای سنجیدن متن قابل‌اجرا."""
    for raw in read(path).splitlines():
        line = raw.strip()
        if not line or line.lower().startswith('rem ') or line.lower() == 'rem':
            continue
        yield line


class WindowsScriptLineEndingTest(unittest.TestCase):
    def test_every_windows_script_has_crlf_and_no_lone_lf(self):
        for path in VERSIONED_WINDOWS_FILES:
            self.assertTrue(path.is_file(), f'فایل ساخت پیدا نشد: {path}')
            data = read_bytes(path)
            lone = data.replace(b'\r\n', b'').count(b'\n')
            self.assertEqual(lone, 0,
                             f'{path.name} خط‌پایان LF تنها دارد؛ cmd.exe چنین فایلی را نصف می‌کند')

    def test_gitattributes_forces_crlf_on_every_checkout(self):
        rules = read(GITATTRIBUTES)
        for pattern in ('*.bat', '*.cmd', '*.ps1', '*.iss'):
            found = re.search(rf'(?m)^{re.escape(pattern)}\s+text\s+eol=crlf\s*$', rules)
            self.assertIsNotNone(found,
                                 f'{pattern} در .gitattributes با text eol=crlf نیامده؛ '
                                 'پس کلون تازه ویندوز می‌تواند فایل را LF بگیرد')


class InstallerBatchShapeTest(unittest.TestCase):
    """شکل فایل باید از تله‌های پارسر cmd.exe دور باشد (خطای ۰.۲.۱۵)."""

    def test_no_backquoted_command_substitution(self):
        for path in (INSTALLER_BAT, UPDATE_BAT):
            offenders = [line for line in command_lines(path) if 'in (`' in line]
            self.assertEqual(offenders, [],
                             f'{path.name}: `for /f ... in (`دستور`)` پرانتزهای پایتون را قاطی می‌کند؛ '
                             'خروجی را در فایل موقت بنویس و از فایل بخوان')

    def test_no_multiline_parenthesized_blocks(self):
        for path in (INSTALLER_BAT, UPDATE_BAT):
            for number, raw in enumerate(read(path).splitlines(), 1):
                stripped = raw.strip()
                self.assertFalse(re.search(r'^(if|for|else)\b.*\)?\s*\(\s*$', stripped),
                                 f'{path.name}:{number}: بلوک پرانتزی چندخطی ممنوع است (goto استفاده کن)')
                self.assertNotEqual(stripped, ')',
                                    f'{path.name}:{number}: بستن بلوک پرانتزی مانده است')

    def test_lines_are_short_enough_for_the_cmd_buffer(self):
        for path in (INSTALLER_BAT, UPDATE_BAT):
            for number, raw in enumerate(read(path).splitlines(), 1):
                self.assertLessEqual(len(raw), 200,
                                     f'{path.name}:{number}: خط {len(raw)} کاراکتر است؛ '
                                     'cmd.exe خط‌های بلند را در بافر نصف می‌کند')

    def test_command_text_is_ascii(self):
        for path in (INSTALLER_BAT, UPDATE_BAT):
            for line in command_lines(path):
                try:
                    line.encode('ascii')
                except UnicodeEncodeError:
                    self.fail(f'{path.name}: متن دستور غیرASCII دارد (با codepage ویندوز ناپایدار است): {line}')

    def test_jump_targets_exist(self):
        for path in (INSTALLER_BAT, UPDATE_BAT):
            code = read(path)
            defined = set(re.findall(r'(?m)^:([A-Za-z0-9_]+)\s*$', code))
            used = set(re.findall(r'goto\s+:?([A-Za-z0-9_]+)', code))
            missing = sorted(used - defined)
            self.assertEqual(missing, [], f'{path.name}: برچسب تعریف‌نشده: {missing}')


class InstallerHelperCommandTest(unittest.TestCase):
    """همان یک‌خطی‌های پایتونی که در فایل بچ اجرا می‌شوند، این‌جا واقعاً اجرا می‌شوند."""

    @staticmethod
    def _snippets(path: Path):
        found = re.findall(r'%PY% -c "(.*?)"\s*>', read(path), flags=re.S)
        return found

    def test_version_snippet_reads_three_part_version(self):
        snippets = [s for s in self._snippets(INSTALLER_BAT) if 'config.py' in s]
        self.assertEqual(len(snippets), 1, 'دستور خواندن نسخه در build_installer.bat پیدا نشد')
        out = subprocess.run([sys.executable, '-c', snippets[0]], cwd=str(ROOT),
                             capture_output=True, text=True, timeout=120)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertRegex(out.stdout.strip(), r'^\d+\.\d+\.\d+$',
                         'نسخهٔ خوانده‌شده باید کامل (X.Y.Z) باشد')

    def test_portable_folder_snippet_returns_the_newest_folder(self):
        snippets = [s for s in self._snippets(INSTALLER_BAT) if 'release' in s]
        self.assertEqual(len(snippets), 1, 'دستور پیدا کردن پوشهٔ پرتابل در build_installer.bat نیست')
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            older = base / 'release' / 'HY-Warehouse-aaaaaaaaaaaa'
            newer = base / 'release' / 'HY-Warehouse-bbbbbbbbbbbb'
            older.mkdir(parents=True)
            newer.mkdir(parents=True)
            os.utime(older, (1_600_000_000, 1_600_000_000))
            os.utime(newer, (1_700_000_000, 1_700_000_000))
            out = subprocess.run([sys.executable, '-c', snippets[0]], cwd=tmp,
                                 capture_output=True, text=True, timeout=120)
            self.assertEqual(out.returncode, 0, out.stderr)
            self.assertIn('HY-Warehouse-bbbbbbbbbbbb', out.stdout.strip(),
                          'باید تازه‌ترین پوشهٔ release انتخاب شود')
            self.assertTrue(out.stdout.strip().startswith('release'),
                            'مسیر نسبی release لازم است تا /DSourceDir درست ساخته شود')


if __name__ == '__main__':
    unittest.main()
