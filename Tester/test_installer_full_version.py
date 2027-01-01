# -*- coding: utf-8 -*-
"""
@file  Tester/test_installer_full_version.py
@brief ۰.۲.۱۰ و ۰.۲.۱۴ — نسخه در نام فایل خروجی باید همیشه کامل (X.Y.Z) نوشته شود
       (بدون دست‌زدن به دستورهای [Setup] اینو ستاپ).

گزارش صاحب پروژه: فایل ساخته‌شده با نام «HY-Warehouse-Setup-0.2.exe» بیرون آمد،
یعنی فقط دو بخش نسخه. ریشه: الگوی استخراج نسخه در اسکریپت‌های بیلد
(`re.search(r'\\d+\\.\\d+')`) نسخهٔ سه‌بخشی را نصفه می‌گرفت.
"""
import os
import re
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FULL = r"\d+\.\d+\.\d+"


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8", errors="replace") as fh:
        return fh.read()


def current_version():
    """نسخهٔ جاری از هدر database.py (منبعی که تست سازگاری نسخه هم می‌خواند)."""
    match = re.search(r"نسخه:\s*([0-9]+\.[0-9]+\.[0-9]+)", read("server/core/database.py")[:2000])
    return match.group(1) if match else None


class InstallerFullVersionTest(unittest.TestCase):
    def setUp(self):
        self.version = current_version()
        self.assertIsNotNone(self.version, "نسخهٔ سه‌بخشی در هدر database.py پیدا نشد")

    def test_build_scripts_use_three_part_regex(self):
        for name in ("build_installer.bat", "build_update.bat"):
            text = read("installer/" + name)
            self.assertIn(FULL, text, f"{name}: الگوی استخراج نسخه سه‌بخشی نیست")
            # الگوی دو‌بخشی نباید باقی مانده باشد (نه به‌تنهایی و نه به‌عنوان پیشوند سه‌بخشی)
            for match in re.finditer(r"\d\+\\\.\d\+", text):
                tail = text[match.end():match.end() + 8]
                self.assertTrue(
                    tail.startswith("\\.\\d+"),
                    f"{name}: هنوز نسخهٔ دو‌بخشی استخراج می‌شود → «0.2» به‌جای «X.Y.Z»",
                )
            self.assertIn("full version", text, f"{name}: پیام خطای نسخهٔ ناقص باید صریح باشد")

    def test_extraction_returns_full_version(self):
        """همان دستور پایتونیِ داخل bat روی config.py اجرا و با نسخهٔ جاری مقایسه می‌شود."""
        code = (
            "import re,io;"
            "print(re.search(r'" + FULL + r"',io.open('server/core/config.py',encoding='utf-8').read(300)).group(0))"
        )
        out = subprocess.run(
            [sys.executable, "-c", code], cwd=ROOT, capture_output=True, text=True
        )
        self.assertEqual(out.returncode, 0, f"استخراج نسخه شکست خورد: {out.stderr}")
        self.assertEqual(out.stdout.strip(), self.version, "نسخهٔ استخراج‌شدهٔ بیلد با نسخهٔ جاری یکی نیست")
        self.assertEqual(out.stdout.strip().count("."), 2, "نسخهٔ استخراج‌شده باید سه بخش داشته باشد")

    def test_inno_script_takes_the_version_from_the_build_parameter(self):
        """۰.۲.۱۴: خط‌های اضافی [Setup] برگشت داده شدند تا ISCC دست‌نخورده بماند.

        در ۰.۲.۱۰ سه خط `AppVerName` / `VersionInfo*` به [Setup] اضافه شده بود؛ بیلد ویندوز
        صاحب پروژه با آن‌ها فایل نصب نمی‌ساخت. اصل کار (نام کامل فایل خروجی) از پارامتر
        `/DAppVersion=%APPVER%` می‌آید، پس همان می‌سنجیم و به دستورهای اضافهٔ Inno کاری نداریم.
        """
        iss = read("installer/warehouse-installer.iss")
        self.assertIn("AppVersion={#AppVersion}", iss, "نسخهٔ نصب باید از پارامتر بیلد بیاید")
        self.assertIn("OutputBaseFilename=HY-Warehouse-Setup-{#AppVersion}", iss)
        self.assertIn("OutputBaseFilename=HY-Warehouse-Update-{#AppVersion}", iss)
        for extra in ("AppVerName=", "VersionInfoVersion=", "VersionInfoProductVersion="):
            self.assertNotIn(extra, iss, f"دستور اضافهٔ Inno نباید برگردد: {extra}")

    def test_output_name_uses_appver_variable(self):
        for name in ("build_installer.bat", "build_update.bat"):
            text = read("installer/" + name)
            self.assertRegex(text, r"/DAppVersion=%APPVER%", f"{name}: نسخه با پارامتر کامل پاس نمی‌شود")
        self.assertIn(r"release\HY-Warehouse-Setup-%APPVER%.exe", read("installer/build_installer.bat"))
        self.assertIn(r"release\HY-Warehouse-Update-%APPVER%.exe", read("installer/build_update.bat"))

    def test_docs_examples_show_full_version(self):
        for rel in ("installer/INSTALL_GUIDE.md", "installer/README.md", "README.md"):
            text = read(rel)
            for match in re.finditer(r"HY-Warehouse-(?:Setup|Update)-([0-9][0-9.]*)", text):
                parts = match.group(1).rstrip(".").split(".")
                self.assertEqual(
                    len(parts), 3,
                    f"{rel}: نمونهٔ نام فایل نسخهٔ ناقص دارد → {match.group(0)}",
                )


if __name__ == "__main__":
    unittest.main()
