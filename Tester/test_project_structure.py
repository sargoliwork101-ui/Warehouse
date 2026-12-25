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
    "server/core/config.py",
    "server/core/database.py",
    "server/routes/routes.py",
    "server/core/services.py",
    "server/core/auth_utils.py",
    "index.html",
    # server_config.json عمداً در گیت نیست (امنیت ۰.۸۸)؛ الگوی آن باید موجود باشد
    "server_config.example.json",
    "README.md",
    "docs/WORK_RULES.md",
    "docs/HISTORY.md",
]

# مستندات پراکنده در ریشه باید در docs/ گروه شده باشند
DOCS_FILES = [
    "HISTORY.md",
    "IDEAS.md",
    "WORK_RULES.md",
    "Readme Gemini.txt",
    "کارهای باقی مانده.md",
    "گزارش-ممیزی-0.89.md",
]

REQUIRED_DIRS = ["static", "static/js", "static/libs", "static/fonts"]


class ProjectStructureTest(unittest.TestCase):
    def test_required_files_exist(self):
        missing = [f for f in REQUIRED_FILES if not os.path.isfile(os.path.join(ROOT, f))]
        self.assertEqual(missing, [], f"فایل‌های ضروری موجود نیستند: {missing}")

    def test_txt_lists_live_in_requirements_folder(self):
        """فایل‌های فهرست متنی (txt) نباید در ریشه پراکنده باشند؛ در requirements/ باشند (۰.۹۵)."""
        lists = ["requirements-offline.txt", "requirements-build-offline.txt",
                 "requirements-password-offline.txt", "offline-assets.txt"]
        for name in lists:
            with self.subTest(name=name):
                self.assertTrue(os.path.isfile(os.path.join(ROOT, "requirements", name)),
                                f"requirements/{name} موجود نیست")
                self.assertFalse(os.path.isfile(os.path.join(ROOT, name)),
                                 f"{name} هنوز در ریشه پراکنده است")

    def test_installer_scripts_live_in_installer_folder(self):
        """از ۰.۱۴۹ اسکریپت‌های نصب/بیلد در installer/ هستند و فقط فایل اجرای
        برنامه با درخواست صریح مالک در ریشه است (استثنای قانون ۰.۹۴)."""
        bats = ["build_all.bat", "build_offline.bat", "build_installer.bat",
                "configure_database.bat", "reset_users.bat", "safe_config_update.bat"]
        for name in bats:
            with self.subTest(name=name):
                self.assertTrue(os.path.isfile(os.path.join(ROOT, "installer", name)),
                                f"installer/{name} موجود نیست")
                self.assertFalse(os.path.isfile(os.path.join(ROOT, "tools", name)),
                                 f"{name} هنوز در tools/ است")
                self.assertFalse(os.path.isfile(os.path.join(ROOT, name)),
                                 f"{name} نباید در ریشه باشد")
        self.assertTrue(os.path.isfile(os.path.join(ROOT, "installer", "build_log.ps1")))
        self.assertTrue(os.path.isfile(os.path.join(ROOT, "run_warehouse.bat")),
                        "run_warehouse.bat باید در ریشهٔ پروژه باشد تا راحت پیدا شود")
        self.assertFalse(os.path.isfile(os.path.join(ROOT, "tools", "run_warehouse.bat")))
        # خلوت‌سازی ۰.۱۵۰: پوشه‌های اضافی ideas/ و tools/ حذف شدند (ایده‌ها در docs/ و build_jsx در installer/).
        self.assertFalse(os.path.isdir(os.path.join(ROOT, "ideas")), "پوشهٔ ideas/ باید حذف شده باشد")
        self.assertFalse(os.path.isdir(os.path.join(ROOT, "tools")), "پوشهٔ tools/ باید حذف شده باشد")
        self.assertFalse(os.path.isdir(os.path.join(ROOT, "installer_config")),
                         "installer_config باید در installer/ ادغام شده باشد")

    def test_docs_are_grouped_in_docs_folder(self):
        """مستندات نباید در ریشه پراکنده باشند؛ همه باید در docs/ باشند (۰.۹۳)."""
        for name in DOCS_FILES:
            with self.subTest(name=name):
                self.assertTrue(os.path.isfile(os.path.join(ROOT, "docs", name)),
                                f"docs/{name} موجود نیست")
                self.assertFalse(os.path.isfile(os.path.join(ROOT, name)),
                                 f"{name} هنوز در ریشه پراکنده است")

    def test_required_dirs_exist(self):
        missing = [d for d in REQUIRED_DIRS if not os.path.isdir(os.path.join(ROOT, d))]
        self.assertEqual(missing, [], f"پوشه‌های ضروری موجود نیستند: {missing}")

    def test_no_sqlite_database_used_by_code(self):
        """فایل‌های SQLite بازمانده نباید در کد صدا زده شوند (منبع داده فقط MySQL است)."""
        offenders = []
        scan = ["warehouse_app.py",
                "server/core/config.py", "server/core/database.py", "server/core/services.py"]
        scan += ["server/routes/" + n for n in sorted(os.listdir(os.path.join(ROOT, "server", "routes")))
                 if n.endswith(".py")]
        for name in scan:
            with open(os.path.join(ROOT, name), encoding="utf-8") as fh:
                text = fh.read()
            if "nexus_warehouse.db" in text or "sqlite3" in text:
                offenders.append(name)
        self.assertEqual(offenders, [], f"ارجاع به دیتابیس قدیمی SQLite: {offenders}")


if __name__ == "__main__":
    unittest.main()
