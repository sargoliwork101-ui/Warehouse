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

    from auth_session import clear_all_sessions, create_session
    from routes import register_routes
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
        register_routes(app, {"last_heartbeat": 0, "shutdown_trigger": False})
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

    def test_logout_revokes_token(self):
        token = create_session("admin", "admin", {})
        headers = {"Authorization": f"Bearer {token}"}
        self.assertEqual(self.client.post("/api/logout", headers=headers).status_code, 200)
        self.assertEqual(self.client.get("/api/parts", headers=headers).status_code, 401)


if __name__ == "__main__":
    unittest.main()
