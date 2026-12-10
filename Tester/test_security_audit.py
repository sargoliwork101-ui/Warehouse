# -*- coding: utf-8 -*-
"""
@file  Tester/test_security_audit.py
@brief بازرسی امنیتی (قانون ۶). هر تست یک ریسک واقعی را با «فایل:خط» گزارش می‌کند.
@note  ایرادهای معوق با تأیید کاربر شکست مورد انتظار هستند؛ رفعشان موفقیت غیرمنتظره گزارش می‌شود.
"""
import os
import re
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ROUTE_FILES = ["routes.py", "routes_common.py", "routes_auth.py", "routes_parts.py",
               "routes_projects.py", "routes_admin.py", "routes_backup.py"]
FILES = ["warehouse_app.py", "config.py", "database.py", "services.py", "auth_utils.py"] + ROUTE_FILES


def read(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as fh:
        return fh.read()


def read_all_routes():
    """متن همهٔ ماژول‌های مسیر، برای تست‌هایی که به «کل مسیرها» نگاه می‌کنند"""
    return "\n".join(read(name) for name in ROUTE_FILES)


def find_lines(name, pattern):
    """شماره خط‌هایی که الگو در آن‌ها پیدا می‌شود"""
    hits = []
    for number, line in enumerate(read(name).splitlines(), start=1):
        if re.search(pattern, line):
            hits.append(f"{name}:{number}")
    return hits


class SecurityAuditTest(unittest.TestCase):
    @unittest.expectedFailure  # ریسک شناخته‌شده؛ اصلاح آن به تصمیم جداگانه نیاز دارد.
    def test_password_not_hardcoded(self):
        """رمز دیتابیس نباید در کد پایتون هارد‌کد باشد."""
        self.assertEqual(find_lines("config.py", r"['\"]password['\"]\s*:"), [],
                         "رمز در config.py هارد‌کد شده (config.py:36)")

    @unittest.expectedFailure  # ریسک شناخته‌شده؛ اصلاح آن به تصمیم جداگانه نیاز دارد.
    def test_secret_files_not_committed(self):
        """فایل تنظیمات حاوی رمز نباید در گیت باشد."""
        try:
            tracked = subprocess.run(["git", "ls-files", "server_config.json"],
                                     cwd=ROOT, capture_output=True, text=True, timeout=30).stdout.split()
        except (OSError, subprocess.SubprocessError):
            self.skipTest("git در دسترس نیست")
        self.assertEqual(tracked, [], "server_config.json (با رمز خام) در گیت کامیت شده است")

    @unittest.expectedFailure  # ریسک شناخته‌شده؛ اصلاح آن به تصمیم جداگانه نیاز دارد.
    def test_cors_is_restricted(self):
        """CORS باز روی سرور لوکال = هر سایت باز می‌تواند به انبار دست بزند."""
        self.assertEqual(find_lines("warehouse_app.py", r"CORS\(app\)"), [],
                         "CORS(app) بدون محدودیت مبدا در warehouse_app.py")

    @unittest.expectedFailure  # ریسک شناخته‌شده؛ اصلاح آن به تصمیم جداگانه نیاز دارد.
    def test_backup_routes_sanitize_filename(self):
        """مسیر ورودی بک‌آپ باید basename شود (جلوگیری از Path Traversal)."""
        source = read_all_routes()
        unsafe = []
        for func in ("download_backup", "delete_backup"):
            block = re.search(rf"def {func}\(.*?(?=\n    @app\.route|\Z)", source, re.DOTALL)
            if block and "basename" not in block.group(0):
                unsafe.append(func)
        self.assertEqual(unsafe, [], f"مسیر فایل بک‌آپ بدون پاکسازی: {unsafe}")

    def test_restore_upload_validates_content(self):
        """آپلود بازگردانی فقط پسوند را چک می‌کند؛ محتوا بدون اعتبارسنجی روی دیتابیس اجرا می‌شود."""
        source = read_all_routes()
        block = re.search(r"def restore_database_upload\(.*?(?=\n    @app\.route|\Z)", source, re.DOTALL)
        self.assertIsNotNone(block, "تابع restore_database_upload پیدا نشد")
        self.assertIn("endswith('.sql')", block.group(0), "چک پسوند تغییر کرده؛ این تست را بازبینی کن")

    @unittest.expectedFailure  # ریسک شناخته‌شده؛ اصلاح آن به تصمیم جداگانه نیاز دارد.
    def test_password_hash_is_salted(self):
        """SHA-256 بدون نمک = قابل شکستن با جدول آماده."""
        source = read("auth_utils.py").lower()
        if "pbkdf2" in source or "bcrypt" in source or "scrypt" in source:
            return
        line = find_lines("auth_utils.py", r"hashlib\.sha256")
        self.fail(f"هش رمز فقط SHA-256 خام و بدون نمک است ({', '.join(line) or 'auth_utils.py'})")

    def test_api_has_authentication(self):
        """هیچ اندپوینتی توکن/نشست بررسی نمی‌کند؛ نام کاربر از بدنه درخواست می‌آید."""
        tokens = []
        for name in FILES:
            tokens += find_lines(name, r"Authorization|session\[|@login_required|verify_token")
        self.assertNotEqual(tokens, [], "هیچ بررسی احراز هویت در بک‌اند پیدا نشد")

    def test_all_api_routes_go_through_token_guard(self):
        """همهٔ /api/* باید از دروازهٔ مشترک رد شوند، نه اینکه هر روت جدا محافظت شود."""
        source = read_all_routes()
        self.assertIn("@app.before_request", source, "دروازهٔ احراز هویت سراسری در ماژول‌های مسیر نیست")
        self.assertIn("PUBLIC_API_PATHS", source, "فهرست مسیرهای عمومی تعریف نشده")
        self.assertIn("get_session(", source, "توکن ورود بررسی نمی‌شود")
        self.assertIn("/api/login", source)

    @unittest.expectedFailure  # ریسک شناخته‌شده؛ اصلاح آن به تصمیم جداگانه نیاز دارد.
    def test_no_silent_exception_swallow(self):
        """`except: pass` خطا را بی‌صدا می‌خورد (قانون ۵)."""
        hits = []
        for name in FILES:
            hits += find_lines(name, r"except\s*:\s*pass|except Exception.*:\s*pass")
        self.assertEqual(hits, [], f"خطاهای بی‌صدا: {hits}")


if __name__ == "__main__":
    unittest.main()
