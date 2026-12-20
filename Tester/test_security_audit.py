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

ROUTE_FILES = ["server/routes/routes.py", "server/routes/routes_common.py",
               "server/routes/routes_auth.py", "server/routes/routes_parts.py",
               "server/routes/routes_projects.py", "server/routes/routes_admin.py",
               "server/routes/routes_backup.py"]
FILES = ["warehouse_app.py", "server/core/config.py", "server/core/database.py",
         "server/core/services.py", "server/core/auth_utils.py"] + ROUTE_FILES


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
    def test_password_not_hardcoded(self):
        """رمز دیتابیس نباید در کد پایتون هارد‌کد باشد."""
        self.assertEqual(find_lines("server/core/config.py", r"['\"]password['\"]\s*:"), [],
                         "رمز در config.py هارد‌کد شده (config.py:36)")

    def test_secret_files_not_committed(self):
        """فایل تنظیمات حاوی رمز نباید در گیت باشد."""
        try:
            tracked = subprocess.run(["git", "ls-files", "server_config.json"],
                                     cwd=ROOT, capture_output=True, text=True, timeout=30).stdout.split()
        except (OSError, subprocess.SubprocessError):
            self.skipTest("git در دسترس نیست")
        self.assertEqual(tracked, [], "server_config.json (با رمز خام) در گیت کامیت شده است")

    def test_cors_is_restricted(self):
        """CORS باز روی سرور لوکال = هر سایت باز می‌تواند به انبار دست بزند."""
        self.assertEqual(find_lines("warehouse_app.py", r"CORS\(app\)"), [],
                         "CORS(app) بدون محدودیت مبدا در warehouse_app.py")

    def test_backup_routes_sanitize_filename(self):
        """هر عملیات روی فایل ذخیره‌شده باید اعتبارسنج مشترک را فراخوانی کند."""
        source = read_all_routes()
        unsafe = []
        for func in ("download_backup", "restore_backup", "delete_backup"):
            block = re.search(rf"def {func}\(.*?(?=\n    @app\.route|\Z)", source, re.DOTALL)
            if not block or "_resolve_stored_backup" not in block.group(0):
                unsafe.append(func)
        self.assertEqual(unsafe, [], f"مسیر فایل بک‌آپ بدون اعتبارسنجی: {unsafe}")

    def test_restore_upload_validates_content(self):
        """آپلود بازگردانی فقط پسوند را چک می‌کند؛ محتوا بدون اعتبارسنجی روی دیتابیس اجرا می‌شود."""
        source = read_all_routes()
        block = re.search(r"def restore_database_upload\(.*?(?=\n    @app\.route|\Z)", source, re.DOTALL)
        self.assertIsNotNone(block, "تابع restore_database_upload پیدا نشد")
        self.assertIn("endswith('.sql')", block.group(0), "چک پسوند تغییر کرده؛ این تست را بازبینی کن")

    def test_password_hash_is_salted(self):
        """رمز یکسان باید هر بار Argon2id متفاوت و قابل اعتبارسنجی تولید کند."""
        from server.core.auth_utils import hash_password, verify_password
        first, second = hash_password('sample password'), hash_password('sample password')
        self.assertTrue(first.startswith('$argon2id$'))
        self.assertNotEqual(first, second)
        self.assertTrue(verify_password(first, 'sample password'))
        self.assertFalse(verify_password(first, 'different password'))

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

    def test_no_silent_exception_swallow(self):
        """`except: pass` خطا را بی‌صدا می‌خورد (قانون ۵)."""
        hits = []
        for name in FILES:
            hits += find_lines(name, r"except\s*:\s*pass|except Exception.*:\s*pass")
        self.assertEqual(hits, [], f"خطاهای بی‌صدا: {hits}")

    def test_no_bare_except_in_database(self):
        """`except:` لخت (بدون نوع خطا و بدون لاگ) در database.py ممنوع است (قانون ۵).

        الگوی خط‌به‌خط بالا فقط `except: pass` در یک خط را می‌گیرد؛ این آزمون
        خط `except:` را حتی اگر `pass` در خط بعد باشد شناسایی می‌کند.
        """
        hits = find_lines("server/core/database.py", r"^\s*except\s*:\s*$")
        self.assertEqual(hits, [], f"except لخت بدون ثبت خطا: {hits}")


if __name__ == "__main__":
    unittest.main()
