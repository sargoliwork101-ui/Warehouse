# -*- coding: utf-8 -*-
"""
@file  Tester/test_docs_accuracy.py
@brief قفل دقت اسناد: ادعاهای کلیدی اسناد باید با واقعیت فعلی کد و فایل‌ها یکی باشد
       (کتابخانه‌ها، شمارش فایل‌های Tester، نسخه و منابع نرخ دلار در validation،
        وضعیت پس از بازنویسی تاریخچهٔ گیت، و هم‌خوانی راهنمای کاربر با دکمه‌های ویزارد)
@note  فقط خواندن فایل؛ بدون اینترنت و بدون دیتابیس.
"""
import glob
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FA_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return fh.read()


def fa(number):
    return str(number).translate(FA_DIGITS)


def current_version():
    head = open(os.path.join(ROOT, "server/core/config.py"), encoding="utf-8").read(2000)
    match = re.search(r"نسخه:\s*([0-9]+\.[0-9]+\.[0-9]+)", head)
    assert match, "شماره نسخه در هدر config.py پیدا نشد"
    return match.group(1)


class DocsAccuracyTest(unittest.TestCase):
    def test_work_rules_describe_current_stack(self):
        rules = read("docs/WORK_RULES.md")
        for absent in ("AG Grid", "Chart.js", "Font Awesome", "پالت رنگ نئونی",
                       "گزارش ICT", "`fix.py`", "در انتهای [HISTORY.md]"):
            with self.subTest(absent=absent):
                self.assertNotIn(absent, rules)
        for present in ("Lucide", "Tailwind", "static/libs/", "بالای بخش «تغییرات»",
                          "هیچ تغییری فقط روی دستگاه عامل نماند"):
            with self.subTest(present=present):
                self.assertIn(present, rules)

    def test_tester_and_root_readme_counts_match_filesystem(self):
        n_py = len(glob.glob(os.path.join(ROOT, "Tester", "test_*.py")))
        n_ui = len(glob.glob(os.path.join(ROOT, "Tester", "ui_*.js")))
        tester_readme = read("Tester/README.md")
        self.assertIn(f"{fa(n_py)} فایل `test_*.py`", tester_readme)
        self.assertIn(f"{fa(n_ui)} اسکریپت `ui_*.js`", tester_readme)
        self.assertNotIn("۶۵۸", tester_readme)
        self.assertNotIn(".warehouse-venv\\bin\\python", tester_readme)
        self.assertIn(".warehouse-venv\\Scripts\\python.exe", tester_readme)
        self.assertNotIn("/home/user/Warehouse", tester_readme)

        root_readme = read("README.md")
        self.assertIn(f"{fa(n_py)} فایل test_*.py", root_readme)
        self.assertIn(f"{fa(n_ui)} فایل ui_*.js", root_readme)
        self.assertNotIn("۶۵۸", root_readme)

    def test_validation_docs_not_pinned_to_old_version(self):
        checklist = read("validation/CHECKLIST.md")
        self.assertNotIn("0.126", checklist)
        self.assertNotIn("۳ منبع", checklist)
        self.assertIn("رهاورد۳۶۵", checklist)

        validation_readme = read("validation/README.md")
        self.assertNotIn("۰.۱۲۶", validation_readme)
        self.assertNotIn("۶۵۸", validation_readme)

        template = read("validation/TEST_LOG_TEMPLATE.md")
        self.assertNotIn("`0.126`", template)

    def test_remaining_work_reflects_history_rewrite(self):
        text = read("docs/کارهای باقی مانده.md")
        self.assertNotIn("رمز هنوز در HEAD شاخه", text)
        self.assertIn("**گزینه ب — انجام شد (۲۰۲۶-۱۲-۱۴):**", text)
        self.assertNotIn("در تاریخچه کمیت‌های قبلی و در شاخه `main` گیت‌هاب باقی است", text)
        self.assertIn("تعویض رمز MySQL همچنان ضروری است", text)

    def test_audit_report_followup_status(self):
        text = read("docs/گزارش-ممیزی-0.89.md")
        self.assertIn("وضعیت پیگیری یافته‌ها", text)
        self.assertNotIn("این دو گزینه هنوز انتخاب نشده‌اند", text)

    def test_history_intro_table_and_open_issues_are_current(self):
        history = read("docs/HISTORY.md")
        head = "\n".join(history.splitlines()[:40])
        self.assertIn(f"{fa(current_version())} (جاری)", head)
        self.assertNotIn("۰.۲۳ (جاری)", head)
        self.assertIn("دیگر در هیچ شاخه‌ای قابل دسترسی نیست", history)
        self.assertIn("این جدول را فهرست جاریِ ایرادهای باز ندانید", history)

    def test_docs_index_and_original_rules_note(self):
        index = read("docs/README.md")
        self.assertNotIn("۰.۱۲۶", index)
        self.assertIn("بالای بخش «تغییرات»", index)

        gemini_head = "\n".join(read("docs/Readme Gemini.txt").splitlines()[:4])
        self.assertIn("WORK_RULES.md", gemini_head)
        self.assertIn("مرجع جاری", gemini_head)

    def test_installer_layout_and_manual_files(self):
        # از ۰.۱۴۹: اجرای برنامه در ریشه، نصب/بیلد در installer/، و محل دو جای‌گذاری دستی در سند installer ثبت است.
        self.assertTrue(os.path.isfile(os.path.join(ROOT, "run_warehouse.bat")))
        self.assertFalse(os.path.isfile(os.path.join(ROOT, "tools", "run_warehouse.bat")))
        self.assertFalse(os.path.isdir(os.path.join(ROOT, "installer_config")))
        for rel in ("installer/build_all.bat", "installer/build_installer.bat",
                    "installer/build_log.ps1", "installer/warehouse-installer.iss",
                    "installer/safe_config_update.bat", "installer/configure_database.bat"):
            with self.subTest(rel=rel):
                self.assertTrue(os.path.isfile(os.path.join(ROOT, rel)), f"{rel} نیست")
        run_bat = read("run_warehouse.bat")
        self.assertIn('cd /d "%~dp0"', run_bat)
        self.assertNotIn('cd /d "%~dp0.."', run_bat)
        manual = read("installer/README.md")
        for present in ("vendor\\mysql\\bin\\mysqld.exe", "mysql-8.0.x-winx64.zip",
                        "server_config.json", "server_config.secure.json"):
            with self.subTest(present=present):
                self.assertIn(present, manual)

    def test_install_guide_and_decluttered_folders(self):
        # راهنمای نصب/ساخت اینستالر (۰.۱۵۰): چی کجا باشد و کاربر چه کند، یکجا در installer/INSTALL_GUIDE.md
        guide = read("installer/INSTALL_GUIDE.md")
        for present in ("vendor\\mysql\\bin\\mysqld.exe", "mysql-8.0.x-winx64.zip",
                        "server_config.json", "server_config.secure.json",
                        "run_warehouse.bat", "build_all.bat", "build_offline.bat",
                        "build_installer.bat", "Inno Setup",
                        "MicrosoftEdgeWebView2RuntimeInstallerX64.exe",
                        "vendor\\webview2\\MicrosoftEdgeWebView2RuntimeInstallerX64.exe",
                        "MicrosoftEdgeWebview2Setup.exe"):
            with self.subTest(present=present):
                self.assertIn(present, guide)
        self.assertFalse(os.path.isdir(os.path.join(ROOT, "ideas")))
        self.assertFalse(os.path.isdir(os.path.join(ROOT, "tools")))

    def test_user_guide_matches_setup_wizard_buttons(self):
        guide = read("static/js/core/user-guide.jsx")
        self.assertNotIn("برای من بساز", guide)
        self.assertIn("ساخت و شروع", guide)
        compiled = read("static/compiled/core/user-guide.js")
        self.assertNotIn("برای من بساز", compiled)
        self.assertIn("ساخت و شروع", compiled)


if __name__ == "__main__":
    unittest.main()
