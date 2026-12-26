# -*- coding: utf-8 -*-
"""
@file  Tester/test_license_routes.py
@brief دروازهٔ لایسنس روی API: وضعیت عمومی، فعال‌سازی با کلید، قفل ۴۰۲ وقتی
       لایسنس نیست و قفل ماژولی هر بخش (ورود/برداشت/موجودی/پروژه‌ها)،
       و بازنشانی رمز مدیر اصلی با کد فروشنده.
@note  بدون MySQL واقعی: دروازهٔ لایسنس قبل از دیتابیس تصمیم می‌گیرد؛ مسیرهای
       مجاز تا خطای بانک می‌رسند (۵۰۰) که یعنی از دروازه رد شده‌اند.
"""
import os
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

try:
    from flask import Flask

    from server.core import license_guard as guard
    from server.core.auth_session import clear_all_sessions, create_session
    from server.routes import routes_license as license_routes
    from server.routes.routes import register_routes
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا ماژول لایسنس نصب نیست")
class LicenseRoutesTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self._prev_override = guard._LICENSE_DIR_OVERRIDE
        self._prev_secondary = guard._SECONDARY_ANCHOR_OVERRIDE
        guard._LICENSE_DIR_OVERRIDE = Path(self._tmp.name)
        guard._SECONDARY_ANCHOR_OVERRIDE = None
        guard._AUTO_TRIAL_ENABLED = True
        self._seed, self._pub = guard.ed25519_generate_keypair()
        self._prev_pub_hex = getattr(guard._public_key, "PUBLIC_VERIFY_KEY_HEX", "")
        guard._public_key.PUBLIC_VERIFY_KEY_HEX = self._pub.hex()
        guard.SECURITY_GATE.reset_memory_state()
        self.hwid = guard.compute_hardware_id()

        clear_all_sessions()
        # شمارندهٔ تلاش ناموفق ماژول‌وار سراسری است؛ تست‌ها از هم جدا بمانند
        license_routes._failed_attempts.clear()
        app = Flask(__name__)
        app.config["TESTING"] = True
        app.config["PROPAGATE_EXCEPTIONS"] = False
        register_routes(app, {"last_heartbeat": 0, "shutdown_trigger": False})
        self.client = app.test_client()
        self.token = create_session("admin", "admin", {})
        self.headers = {"Authorization": f"Bearer {self.token}"}

    def tearDown(self):
        guard._LICENSE_DIR_OVERRIDE = self._prev_override
        guard._SECONDARY_ANCHOR_OVERRIDE = self._prev_secondary
        guard._AUTO_TRIAL_ENABLED = True
        if guard._public_key is not None:
            guard._public_key.PUBLIC_VERIFY_KEY_HEX = self._prev_pub_hex
        guard.SECURITY_GATE.reset_memory_state()
        clear_all_sessions()
        self._tmp.cleanup()

    def _issue(self, **kw):
        kw.setdefault("private_seed_hex", self._seed.hex())
        kw.setdefault("hardware_id", self.hwid)
        kw.setdefault("holder", "مشتری تست")
        return guard.issue_license_token(**kw)

    # ------------------------------------------------------------------ status
    def test_status_is_public_and_reports_trial(self):
        resp = self.client.get("/api/license/status")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["licensed"])
        self.assertTrue(data["isTrial"])
        self.assertEqual(data["hardwareId"], self.hwid)
        self.assertEqual(set(data["modules"]), set(guard.LICENSE_MODULES))

    def test_activate_rejects_garbage_key(self):
        resp = self.client.post("/api/license/activate", json={"token": "CLIC1.garbage.nope"})
        self.assertEqual(resp.status_code, 400)
        self.assertFalse(resp.get_json()["success"])

    def test_activate_valid_key_switches_off_trial(self):
        token = self._issue(modules={"entry": {"plan": "lifetime"}})
        resp = self.client.post("/api/license/activate", json={"token": token})
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["licensed"])
        self.assertFalse(data["isTrial"])
        self.assertTrue(data["modules"]["entry"]["active"])
        self.assertFalse(data["modules"]["withdraw"]["active"])

    # ---------------------------------------------------------------- gate 402
    def test_unlicensed_blocks_everything_including_login(self):
        guard._AUTO_TRIAL_ENABLED = False
        status = self.client.get("/api/license/status").get_json()
        self.assertFalse(status["licensed"])

        resp = self.client.get("/api/parts", headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "LICENSE_REQUIRED")

        resp = self.client.post("/api/login", json={"username": "admin", "password": "x"})
        self.assertEqual(resp.status_code, 402)

    def test_module_gate_blocks_unlicensed_sections_only(self):
        token = self._issue(modules={"withdraw": {"plan": "lifetime"}})
        self.assertEqual(
            self.client.post("/api/license/activate", json={"token": token}).status_code, 200)

        # بخش ورود قطعه لایسنس ندارد ← ۴۰۲ ماژولی (قبل از دیتابیس)
        resp = self.client.post("/api/save", json={}, headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "MODULE_ENTRY_REQUIRED")

        # آمار موجودی هم ماژول جدا می‌خواهد
        resp = self.client.get("/api/inventory/stats", headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "MODULE_INVENTORY_REQUIRED")

        # پروژه‌ها هم جدا
        resp = self.client.get("/api/projects", headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "MODULE_PROJECTS_REQUIRED")

        # خواندن مشترک قطعات با لایسنس فعال از دروازه رد می‌شود (خطای بانک یعنی رد شده)
        resp = self.client.get("/api/parts", headers=self.headers)
        self.assertNotIn(resp.status_code, (401, 402))

        # برداشت ماژول خودش را دارد ← رد می‌شود (بدنه ناقص → ۴۰۰ یا خطای بانک، نه ۴۰۲)
        resp = self.client.post("/api/withdraw", json={}, headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

    def test_trial_allows_all_modules(self):
        # در دورهٔ آزمایشی هر چهار ماژول فعال‌اند؛ ذخیره باید به لایهٔ بعد (بدنه/بانک) برسد
        resp = self.client.post("/api/save", json={}, headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

    def test_trial_gate_allows_every_module_and_login(self):
        # در ۲۴ ساعت اول هر چهار بخش و خود ورود باید از دروازه رد شوند (۴۰۲ نگیرند)
        checks = [
            ("POST", "/api/save"),
            ("POST", "/api/withdraw"),
            ("GET", "/api/inventory/stats"),
            ("GET", "/api/projects"),
            ("GET", "/api/admin/server-settings"),
            ("GET", "/api/admin/allowed-origins"),
        ]
        for method, path in checks:
            with self.subTest(path=path):
                if method == "POST":
                    resp = self.client.post(path, json={}, headers=self.headers)
                else:
                    resp = self.client.get(path, headers=self.headers)
                self.assertNotEqual(resp.status_code, 402)
        resp = self.client.post("/api/login", json={"username": "admin", "password": "wrong"})
        self.assertNotEqual(resp.status_code, 402)

    def test_expired_trial_blocks_api_but_seller_key_unlocks(self):
        # شبیه‌سازی نصب واقعی: دورهٔ آزمایشی یک روز پیش شروع شده و تمام شده است
        started = time.time() - guard.AUTO_TRIAL_DURATION_SEC - 3600
        guard.SECURITY_GATE.inspect_status(now_ts=started)

        status_resp = self.client.get("/api/license/status")
        self.assertEqual(status_resp.status_code, 200)
        data = status_resp.get_json()
        self.assertFalse(data["licensed"])
        self.assertFalse(data["isTrial"])
        self.assertTrue(data["trialExpired"])
        self.assertEqual(data["reason"], "trial_expired")
        self.assertEqual(data["trialRemainingSeconds"], 0)
        self.assertEqual(data["trialDurationSeconds"], guard.AUTO_TRIAL_DURATION_SEC)

        # همهٔ APIها جز مسیرهای فعال‌سازی قفل‌اند؛ حتی ورود (صفحهٔ فعال‌سازی جای آن را می‌گیرد)
        for method, path in (("GET", "/api/parts"), ("POST", "/api/save"), ("POST", "/api/login")):
            with self.subTest(path=path):
                if method == "POST":
                    resp = self.client.post(path, json={}, headers=self.headers)
                else:
                    resp = self.client.get(path, headers=self.headers)
                self.assertEqual(resp.status_code, 402)
                self.assertEqual(resp.get_json()["code"], "LICENSE_REQUIRED")

        # کاربر از فروشنده کلید می‌گیرد و همان‌جا برنامه باز می‌شود
        token = self._issue(modules={"entry": {"plan": "lifetime"}})
        resp = self.client.post("/api/license/activate", json={"token": token})
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.get_json()["licensed"])
        resp = self.client.get("/api/parts", headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

    def test_server_settings_require_server_module(self):
        # فقط بستهٔ هستهٔ انبار فعال است؛ تنظیمات سرور ماژول خودش را می‌خواهد (۰.۱۷۱)
        core_token = self._issue(modules=guard.expand_license_packages(
            {"core": {"plan": "lifetime"}}))
        self.assertEqual(
            self.client.post("/api/license/activate", json={"token": core_token}).status_code, 200)

        for method, path in (("GET", "/api/admin/server-settings"),
                             ("POST", "/api/admin/server-settings"),
                             ("GET", "/api/admin/allowed-origins"),
                             ("POST", "/api/admin/allowed-origins")):
            with self.subTest(method=method, path=path):
                if method == "POST":
                    resp = self.client.post(path, json={}, headers=self.headers)
                else:
                    resp = self.client.get(path, headers=self.headers)
                self.assertEqual(resp.status_code, 402)
                self.assertEqual(resp.get_json()["code"], "MODULE_SERVER_REQUIRED")

        # هستهٔ انبار خودش باز است (ذخیره به لایهٔ بعد می‌رسد)
        resp = self.client.post("/api/save", json={}, headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

        # با خرید بستهٔ تنظیمات سرور، همان مسیرها از دروازه رد می‌شوند
        server_token = self._issue(modules=guard.expand_license_packages(
            {"server": {"plan": "lifetime"}}))
        self.assertEqual(
            self.client.post("/api/license/activate", json={"token": server_token}).status_code, 200)
        resp = self.client.get("/api/admin/server-settings", headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)
        resp = self.client.get("/api/admin/allowed-origins", headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

    def test_server_only_cannot_read_parts_or_rewrite_log(self):
        # بهینه‌سازی ۰.۱۷۵: بستهٔ «تنظیمات سرور» به‌تنهایی نباید فهرست قطعات را
        # بخواند یا با ویرایش/حذف گزارش‌ها موجودی را دست‌کاری کند؛ ولی مشاهدهٔ
        # تاریخچه با هر لایسنس فعال (طراحی ۰.۱۶۹) همچنان از دروازه رد می‌شود.
        server_token = self._issue(modules=guard.expand_license_packages(
            {"server": {"plan": "lifetime"}}))
        self.assertEqual(
            self.client.post("/api/license/activate", json={"token": server_token}).status_code, 200)

        resp = self.client.get("/api/parts", headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "MODULE_PARTS_REQUIRED")

        resp = self.client.post("/api/log/update", json={}, headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "MODULE_INVENTORY_REQUIRED")

        resp = self.client.delete("/api/log/delete/1", headers=self.headers)
        self.assertEqual(resp.status_code, 402)
        self.assertEqual(resp.get_json()["code"], "MODULE_INVENTORY_REQUIRED")

        resp = self.client.get("/api/log", headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

        inventory_token = self._issue(modules=guard.expand_license_packages(
            {"inventory": {"plan": "lifetime"}}))
        self.assertEqual(
            self.client.post("/api/license/activate", json={"token": inventory_token}).status_code, 200)
        resp = self.client.get("/api/parts", headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)
        resp = self.client.post("/api/log/update", json={}, headers=self.headers)
        self.assertNotEqual(resp.status_code, 402)

    def test_password_reset_code_swapped_prefix_cannot_activate(self):
        # همان دورزدنی هسته از مسیر HTTP: کد بازنشانی با پیشوند CLIC1 نباید فعال شود.
        guard._AUTO_TRIAL_ENABLED = False
        reset_token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=self.hwid)
        swapped = "CLIC1." + reset_token.split(".", 1)[1]
        resp = self.client.post("/api/license/activate", json={"token": swapped})
        self.assertEqual(resp.status_code, 400)
        self.assertEqual(resp.get_json()["code"], "WRONG_TOKEN_TYPE")
        self.assertFalse(self.client.get("/api/license/status").get_json()["licensed"])

    # ------------------------------------------------------- reset admin password
    def test_reset_admin_password_requires_paid_license(self):
        # در دورهٔ آزمایشی کد بازنشانی صادر نمی‌شود (مثل ICT)
        reset_token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=self.hwid)
        resp = self.client.post("/api/license/reset-admin-password", json={"token": reset_token})
        self.assertEqual(resp.status_code, 409)

    def test_reset_admin_password_sets_temp_password_once(self):
        self.client.post("/api/license/activate", json={"token": self._issue(plan="lifetime")})
        reset_token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=self.hwid)

        executed = []

        class _Cursor:
            def execute(self, sql, params=None):
                executed.append((sql, params))

            def fetchone(self):
                return {"id": 7, "username": "admin"}

            def close(self):
                pass

        class _Conn:
            def cursor(self, dictionary=True):
                return _Cursor()

            def start_transaction(self):
                pass

            def commit(self):
                pass

            def rollback(self):
                pass

            def close(self):
                pass

        with patch("server.routes.routes_license.database.get_db_connection", return_value=_Conn()), \
             patch("server.routes.routes_license.database.primary_admin_id", return_value=7):
            resp = self.client.post("/api/license/reset-admin-password", json={"token": reset_token})
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["username"], "admin")
        self.assertTrue(data["tempPassword"])
        self.assertTrue(any("UPDATE users SET password" in sql for sql, _ in executed))

        # همان کد دوباره کار نمی‌کند (یک‌بارمصرف)
        with patch("server.routes.routes_license.database.get_db_connection", return_value=_Conn()), \
             patch("server.routes.routes_license.database.primary_admin_id", return_value=7):
            resp = self.client.post("/api/license/reset-admin-password", json={"token": reset_token})
        self.assertEqual(resp.status_code, 400)
        self.assertEqual(resp.get_json()["code"], "RESET_TOKEN_ALREADY_USED")


if __name__ == "__main__":
    unittest.main()
