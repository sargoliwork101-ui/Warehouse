# -*- coding: utf-8 -*-
"""
@file  Tester/test_project_structure.py
@brief بررسی ساختار پایه پروژه: وجود فایل‌ها و پوشه‌های حیاتی
@note  بدون اینترنت، بدون دیتابیس، بدون وابستگی خارجی اجرا می‌شود.
"""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REQUIRED_FILES = [
    "warehouse_app.py",
    "config.py",
    "database.py",
    "routes.py",
    "services.py",
    "auth_utils.py",
    "index.html",
    "server_config.json",
    "README.md",
    "WORK_RULES.md",
    "HISTORY.md",
]

REQUIRED_DIRS = ["static", "static/js", "static/libs", "static/fonts"]


class ProjectStructureTest(unittest.TestCase):
    def test_required_files_exist(self):
        missing = [f for f in REQUIRED_FILES if not os.path.isfile(os.path.join(ROOT, f))]
        self.assertEqual(missing, [], f"فایل‌های ضروری موجود نیستند: {missing}")

    def test_required_dirs_exist(self):
        missing = [d for d in REQUIRED_DIRS if not os.path.isdir(os.path.join(ROOT, d))]
        self.assertEqual(missing, [], f"پوشه‌های ضروری موجود نیستند: {missing}")

    def test_no_sqlite_database_used_by_code(self):
        """فایل‌های SQLite بازمانده نباید در کد صدا زده شوند (منبع داده فقط MySQL است)."""
        offenders = []
        route_files = [n for n in os.listdir(ROOT) if n == "routes.py" or (n.startswith("routes_") and n.endswith(".py"))]
        for name in ["warehouse_app.py", "config.py", "database.py", "services.py"] + sorted(route_files):
            with open(os.path.join(ROOT, name), encoding="utf-8") as fh:
                text = fh.read()
            if "nexus_warehouse.db" in text or "sqlite3" in text:
                offenders.append(name)
        self.assertEqual(offenders, [], f"ارجاع به دیتابیس قدیمی SQLite: {offenders}")


if __name__ == "__main__":
    unittest.main()
