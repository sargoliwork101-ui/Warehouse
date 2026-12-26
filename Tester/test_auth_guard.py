# -*- coding: utf-8 -*-
"""
@file  Tester/test_auth_guard.py
@brief تست یکپارچه دروازه احراز هویت: بدون توکن هیچ APIای پاسخ نمی‌دهد
@note  به Flask و mysql-connector نیاز دارد؛ اگر نصب نباشند تست Skip می‌شود.
       به دیتابیس واقعی وصل نمی‌شود (نبود MySQL فقط باعث خطای ۵۰۰ می‌شود، نه ۴۰۱).
"""
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

try:
    from flask import Flask

    from server.core.auth_session import clear_all_sessions, create_session
    from server.routes.routes import register_routes
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class AuthGuardTest(unittest.TestCase):
    def setUp(self):
        clear_all_sessions()
        app = Flask(__name__)
        app.config["TESTING"] = True
        # بدون MySQL، خطای اتصال باید به پاسخ ۵۰۰ تبدیل شود نه بالا رفتن استثنا
        app.config["PROPAGATE_EXCEPTIONS"] = False
        self.server_state = {"last_heartbeat": 0, "shutdown_trigger": False}
        register_routes(app, self.server_state)
        self.client = app.test_client()

    def tearDown(self):
        clear_all_sessions()

    def test_protected_endpoints_reject_anonymous(self):
        for path in ("/api/parts", "/api/users", "/api/log", "/api/projects", "/api/contacts",
                     "/api/settings/config", "/api/inventory/stats", "/api/usd/status", "/api/usd/quotes", "/api/backup/list"):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 401, f"{path} بدون توکن باز است")
                self.assertEqual(response.get_json().get("code"), "UNAUTHORIZED")

    def test_usd_retry_rejects_anonymous(self):
        self.assertEqual(self.client.post('/api/usd/retry', json={'source': 'tgju'}).status_code, 401)

    def test_protected_endpoints_reject_fake_token(self):
        response = self.client.get("/api/parts", headers={"Authorization": "Bearer token-جعلی"})
        self.assertEqual(response.status_code, 401)

    def test_public_paths_stay_open(self):
        self.assertEqual(self.client.post("/api/heartbeat").status_code, 200)
        self.assertEqual(self.client.post("/api/client_closed").status_code, 200)
        # ورود بدون داده باید ۴۰۰ بدهد (یعنی از دروازه رد شده، نه ۴۰۱)
        self.assertEqual(self.client.post("/api/login", json={}).status_code, 400)

    def test_valid_token_passes_guard(self):
        token = create_session("admin", "admin", {})
        response = self.client.get("/api/parts", headers={"Authorization": f"Bearer {token}"})
        # دیتابیس واقعی در تست بالا نیست؛ مهم این است که دیگر ۴۰۱ نباشد
        self.assertNotEqual(response.status_code, 401)

    def test_token_accepted_from_query_for_downloads(self):
        token = create_session("admin", "admin", {})
        response = self.client.get(f"/api/backup/list?token={token}")
        self.assertNotEqual(response.status_code, 401)

    def test_login_db_failure_returns_real_message_for_ui(self):
        # ۰.۱۰۱: خطای دیتابیس ورود (مثلاً «رمز اتصال بانک تنظیم نشده» در EXE تازه)
        # نباید به‌صورت پیام دروغین «نام کاربری یا رمز عبور اشتباه» به فرانت برسد.
        from unittest.mock import patch
        with patch("server.core.database.get_db_connection",
                   side_effect=RuntimeError("رمز اتصال بانک تنظیم نشده است.")):
            response = self.client.post("/api/login", json={"username": "x", "password": "y"})
        self.assertEqual(response.status_code, 500)
        data = response.get_json()
        self.assertIn("message", data,
                      "پاسخ ۵۰۰ ورود باید message داشته باشد تا فرانت پیام واقعی را نشان دهد")
        self.assertIn("تنظیم نشده", data["message"],
                      "پیام واقعی خطا باید به فرانت برسد، نه متن عمومی")

    def test_login_ui_falls_back_to_server_error_text(self):
        # فرانت باید data.error را هم نشان دهد؛ وگرنه پاسخ‌های {error} با
        # «نام کاربری یا رمز عبور اشتباه است» ماسک می‌شوند (اسکرین‌شات کاربر).
        with open(os.path.join(ROOT, "static", "js", "core/main-shell.js"), encoding="utf-8") as fh:
            source = fh.read()
        self.assertIn("data.message || data.error", source,
                      "فرانت ورود باید بعد از message سراغ error برود")

    def test_client_closed_sets_shutdown_and_heartbeat_clears_it(self):
        # پوشش رفتاری که فقط «باز بودن مسیر» چک شده بود: پرچم خاموشی و ریست با ضربان
        resp = self.client.post("/api/client_closed")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.get_json().get("status"), "closing_soon")
        self.assertTrue(self.server_state["shutdown_trigger"])

        resp = self.client.post("/api/heartbeat")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.get_json().get("status"), "alive")
        self.assertFalse(self.server_state["shutdown_trigger"])
        self.assertGreater(self.server_state["last_heartbeat"], 0)

    def test_exit_app_requires_auth_and_schedules_shutdown(self):
        # /api/exit_app تا ۰.۱۷۲ هیچ تست رفتاری نداشت؛ نخ خاموشی باید جعلی شود تا
        # ترد واقعی os._exit نکند، ولی زنجیرهٔ stop_local_mysql و _exit(0) قفل شود.
        from unittest.mock import patch

        captured = {}

        class _FakeThread:
            def __init__(self, target=None, **kwargs):
                captured["target"] = target

            def start(self):
                captured["started"] = True

        with patch("server.routes.routes_auth.threading.Thread", _FakeThread):
            # بدون توکن: نه پاسخ موفق و نه زمان‌بندی خاموشی
            self.assertEqual(self.client.post("/api/exit_app").status_code, 401)
            self.assertNotIn("target", captured)

            token = create_session("admin", "admin", {})
            resp = self.client.post("/api/exit_app",
                                    headers={"Authorization": f"Bearer {token}"})
            self.assertEqual(resp.status_code, 200)
            self.assertEqual(resp.get_json().get("status"), "exiting")
            self.assertTrue(captured.get("started"))
            self.assertIsNotNone(captured.get("target"))

        with patch("server.routes.routes_auth.time.sleep") as fake_sleep, \
             patch("server.routes.routes_auth.os._exit") as fake_exit, \
             patch("server.core.local_mysql.stop_local_mysql") as fake_stop:
            captured["target"]()
        fake_sleep.assert_called_once_with(0.5)
        fake_stop.assert_called_once_with()
        fake_exit.assert_called_once_with(0)

    def test_logout_revokes_token(self):
        token = create_session("admin", "admin", {})
        headers = {"Authorization": f"Bearer {token}"}
        self.assertEqual(self.client.post("/api/logout", headers=headers).status_code, 200)
        self.assertEqual(self.client.get("/api/parts", headers=headers).status_code, 401)


if __name__ == "__main__":
    unittest.main()
