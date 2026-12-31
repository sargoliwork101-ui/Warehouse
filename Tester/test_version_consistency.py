# -*- coding: utf-8 -*-
"""
@file  Tester/test_version_consistency.py
@brief قانون ۱۰: شماره نسخه باید در همه فایل‌های نسخه‌دار یکسان باشد

[۰.۲.۰۵] قالب نسخه سه‌بخشی شد (0.2.05): هر ۱۰۰ نسخه، عدد میانی یکی بالا می‌رود
(۰.۲۰۴ ≡ ۰.۲.۰۴). تصمیم صاحب پروژه: «برای هر ۱۰۰ ورژن یک به قبلی اضافه کن».
"""
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

VERSIONED_FILES = [
    "warehouse_app.py",
    "server/core/config.py",
    "server/core/database.py",
    "server/routes/routes.py",
    "server/core/services.py",
    "server/core/auth_utils.py",
    "index.html",
    "installer/warehouse-installer.iss",
    "server/core/part_codes.py",
    "static/js/entry/code-editor.js",
]

HEADER_RE = re.compile(r"نسخه:\s*([0-9]+\.[0-9]+\.[0-9]+)")
README_BADGE_RE = re.compile(r"Version-([0-9]+\.[0-9]+\.[0-9]+)-")


def header_version(path):
    with open(path, encoding="utf-8") as fh:
        head = fh.read(2000)
    match = HEADER_RE.search(head)
    return match.group(1) if match else None


class VersionConsistencyTest(unittest.TestCase):
    def test_all_files_share_one_version(self):
        versions = {}
        for name in VERSIONED_FILES:
            versions[name] = header_version(os.path.join(ROOT, name))
        unique = {v for v in versions.values() if v}
        self.assertEqual(
            len(unique), 1,
            "شماره نسخه بین فایل‌ها یکسان نیست: " + ", ".join(f"{k}={v}" for k, v in versions.items()),
        )

    def test_readme_badge_matches_code(self):
        with open(os.path.join(ROOT, "README.md"), encoding="utf-8") as fh:
            badge = README_BADGE_RE.search(fh.read())
        self.assertIsNotNone(badge, "بج نسخه در README پیدا نشد")
        code_version = header_version(os.path.join(ROOT, "server/core/database.py"))
        self.assertEqual(
            badge.group(1), code_version,
            f"نسخه README ({badge.group(1)}) با نسخه کد ({code_version}) یکی نیست",
        )


if __name__ == "__main__":
    unittest.main()
