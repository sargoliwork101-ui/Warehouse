# -*- coding: utf-8 -*-
"""
@file  Tester/test_license_tool.py
@brief پوشش خودکار ابزار فروشنده (`license_tool/`) که تا ۰.۱۷۲ هیچ تست واحدی نداشت:
       گاوصندوق کلید مادر ۲۵۶ بایتی، صدور کلید بسته‌ای (core/projects/server)،
       CRM مشتریان و خروجی CSV، صدور کد بازنشانی، و پنل HTTP (احراز راز پنل،
       `/api/info` و صدور از راه HTTP).
@note  همهٔ مسیرهای گاوصندوق و فایل‌های همگام‌سازی (کلید عمومی/تماس فروشنده) به پوشهٔ
       موقت می‌روند تا فایل‌های واقعی ریپو (`_public_key.py` و…) دست نخورند.
"""
import csv
import http.client
import io
import json
import os
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

try:
    from server.core import license_guard as guard
    from license_tool.manager import parse_modules_cli_spec
    from license_tool.manager_panel import build_seller_panel_handler
    from license_tool.manager_vault import SellerVault
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "license_tool یا هستهٔ لایسنس در دسترس نیست")
class SellerVaultTest(unittest.TestCase):
    def setUp(self):
        # سینک گاوصندوق کلید عمومی ماژول درون‌پروسه‌ای را هم عوض می‌کند؛ برگردانش وگرنه
        # همهٔ تست‌های بعدیِ همان پروسه با MAC اشتباه قفل لایسنس می‌خورند (نشت ۰.۱۷۲).
        self._prev_pub_hex = getattr(guard._public_key, "PUBLIC_VERIFY_KEY_HEX", "")
        self._tmp = tempfile.TemporaryDirectory()
        tmp = Path(self._tmp.name)
        self.vault = SellerVault(
            seller_dir=tmp / "vault",
            public_key_py=tmp / "src" / "_public_key.py",
            vendor_json_path=tmp / "vendor_contact.json",
            vendor_py_path=tmp / "src" / "_vendor_config.py",
        )
        self.hwid = guard.compute_hardware_id()

    def tearDown(self):
        if guard._public_key is not None:
            guard._public_key.PUBLIC_VERIFY_KEY_HEX = self._prev_pub_hex
        guard.SECURITY_GATE.reset_memory_state()
        self._tmp.cleanup()

    def _verify(self, token):
        rec = self.vault.ensure_master_key(sync_source=False)
        return guard.verify_license_token(
            token,
            expected_hardware_id=self.hwid,
            public_key_bytes=bytes.fromhex(rec["public_key_hex"]),
            check_expiry=False,
        )

    # ------------------------------------------------------------------- vault
    def test_master_key_is_256_bytes_and_stable(self):
        rec = self.vault.ensure_master_key(sync_source=False)
        self.assertEqual(rec["master_secret_bytes"], 256)
        self.assertEqual(len(bytes.fromhex(rec["master_secret_256b_hex"])), 256)
        self.assertTrue(self.vault.master_key_path.is_file())
        self.assertTrue(self.vault.master_key_backup_path.is_file())
        # باز کردن دوبارهٔ همان گاوصندوق همان اثر انگشت را می‌دهد (کلید تازه ساخته نمی‌شود)
        again = SellerVault(
            seller_dir=self.vault.seller_dir,
            public_key_py=self.vault.public_key_py,
            vendor_json_path=self.vault.vendor_json_path,
            vendor_py_path=self.vault.vendor_py_path,
        ).ensure_master_key(sync_source=False)
        self.assertEqual(again["fingerprint"], rec["fingerprint"])
        # سینک کلید عمومی فقط به مسیر موقت تست نوشته باشد، نه سورس واقعی برنامه
        self.vault.ensure_master_key(sync_source=True)
        self.assertTrue(self.vault.public_key_py.is_file())
        self.assertIn(rec["public_key_hex"][:16],
                      self.vault.public_key_py.read_text(encoding="utf-8"))

    # ------------------------------------------------------------------- issue
    def test_issue_package_token_grants_bundled_modules(self):
        issued = self.vault.issue(
            hardware_id=self.hwid,
            holder="مشتری بسته‌ای",
            plan="lifetime",
            modules={"core": {"plan": "subscription", "days": 30},
                     "server": {"plan": "lifetime"}},
        )
        info = self._verify(issued["token"])
        self.assertEqual(set(info["modules"]), {"entry", "withdraw", "inventory", "server"})
        for mod in ("entry", "withdraw", "inventory"):
            self.assertEqual(info["modules"][mod]["plan"], "subscription", mod)
            self.assertEqual(info["modules"][mod]["daysTotal"], 30, mod)
        self.assertEqual(info["modules"]["server"]["plan"], "lifetime")
        self.assertEqual(set(issued["modules"]), {"entry", "withdraw", "inventory", "server"})
        self.assertEqual(len(self.vault.list_history()), 1)

    def test_issue_uniform_lifetime_covers_all_packages(self):
        issued = self.vault.issue(hardware_id=self.hwid, holder="مشتری کامل", plan="lifetime")
        info = self._verify(issued["token"])
        self.assertEqual(set(info["modules"]), set(guard.LICENSE_MODULES))
        self.assertTrue(all(m["active"] for m in info["modules"].values()))

    def test_parse_modules_cli_spec_expands_packages(self):
        spec = parse_modules_cli_spec("core=30,server=lifetime,projects=off")
        self.assertEqual(spec["entry"], {"plan": "subscription", "days": 30})
        self.assertEqual(spec["withdraw"], {"plan": "subscription", "days": 30})
        self.assertEqual(spec["inventory"], {"plan": "subscription", "days": 30})
        self.assertEqual(spec["server"], {"plan": "lifetime"})
        self.assertNotIn("projects", spec)
        with self.assertRaises(ValueError):
            parse_modules_cli_spec("bogus=30")
        with self.assertRaises(ValueError):
            parse_modules_cli_spec("core=off")

    # --------------------------------------------------------------------- CRM
    def test_customer_upsert_and_csv_export(self):
        contact = dict(first_name="علی", last_name="رضایی", phone="09120000000")
        self.vault.issue(hardware_id=self.hwid, holder="علی رضایی",
                         modules={"core": {"plan": "lifetime"}}, **contact)
        self.vault.issue(hardware_id=self.hwid, holder="علی رضایی",
                         modules={"projects": {"plan": "lifetime"}}, **contact)
        customers = self.vault.list_customers()
        self.assertEqual(len(customers), 1)  # همان مشتری، صدور دوم مشتری تازه نمی‌سازد
        self.assertEqual(customers[0]["issuedCount"], 2)

        raw = self.vault.export_customers_csv().decode("utf-8-sig")
        rows = list(csv.reader(io.StringIO(raw)))
        self.assertEqual(rows[0][6], "وضعیت ورود قطعه")
        self.assertIn("وضعیت تنظیمات سرور", rows[0])  # ستون بستهٔ سرور (۰.۱۷۱)
        self.assertEqual(len(rows), 2)  # هدر + یک مشتری
        self.assertEqual(rows[1][1], "علی")

    def test_password_reset_issuance_is_recorded(self):
        reset = self.vault.issue_password_reset(hardware_id=self.hwid)
        self.assertTrue(reset["token"].startswith("HAYAR1."))
        history = json.loads(self.vault.reset_history_path.read_text(encoding="utf-8"))
        self.assertEqual(len(history), 1)
        self.assertEqual(history[0]["hardwareId"], self.hwid)


@unittest.skipIf(not DEPS_OK, "license_tool یا هستهٔ لایسنس در دسترس نیست")
class SellerPanelHttpTest(unittest.TestCase):
    """پنل HTTP فروشنده روی لوپ‌بک واقعی (همان مسیری که مرورگر فروشنده می‌رود)."""

    def setUp(self):
        self._prev_pub_hex = getattr(guard._public_key, "PUBLIC_VERIFY_KEY_HEX", "")
        self._tmp = tempfile.TemporaryDirectory()
        tmp = Path(self._tmp.name)
        self.vault = SellerVault(
            seller_dir=tmp / "vault",
            public_key_py=tmp / "src" / "_public_key.py",
            vendor_json_path=tmp / "vendor_contact.json",
            vendor_py_path=tmp / "src" / "_vendor_config.py",
        )
        self.secret = "test-panel-secret"
        handler = build_seller_panel_handler(self.vault, self.secret)
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = self.server.server_address[1]
        self._thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self._thread.start()
        self.hwid = guard.compute_hardware_id()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        if guard._public_key is not None:
            guard._public_key.PUBLIC_VERIFY_KEY_HEX = self._prev_pub_hex
        guard.SECURITY_GATE.reset_memory_state()
        self._tmp.cleanup()

    def _request(self, method, path, body=None, secret=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        headers = {"Content-Type": "application/json"}
        if secret is not None:
            headers["X-Seller-Secret"] = secret
        conn.request(method, path, body=json.dumps(body) if body is not None else None,
                     headers=headers)
        resp = conn.getresponse()
        raw = resp.read()
        conn.close()
        return resp.status, raw

    def test_panel_root_and_info_require_secret(self):
        status, _ = self._request("GET", "/")
        self.assertEqual(status, 403)
        status, _ = self._request("GET", "/api/info")
        self.assertEqual(status, 403)

        status, raw = self._request("GET", "/api/info", secret=self.secret)
        self.assertEqual(status, 200)
        info = json.loads(raw.decode("utf-8"))
        rec = self.vault.ensure_master_key(sync_source=False)
        self.assertEqual(info["fingerprint"], rec["fingerprint"])

    def test_issue_via_panel_with_package_modules(self):
        payload = {
            "hardware_id": self.hwid,
            "holder": "مشتری پنل",
            "first_name": "مریم",
            "last_name": "احمدی",
            "phone": "09130000000",
            "plan": "lifetime",
            "modules": {"core": {"plan": "subscription", "days": 30}},
        }
        status, _ = self._request("POST", "/api/issue", body=payload)
        self.assertEqual(status, 403)  # بدون راز پنل صدور ممکن نیست

        status, raw = self._request("POST", "/api/issue", body=payload, secret=self.secret)
        self.assertEqual(status, 200)
        issued = json.loads(raw.decode("utf-8"))["issued"]
        self.assertTrue(issued["token"].startswith("CLIC1."))
        rec = self.vault.ensure_master_key(sync_source=False)
        info = guard.verify_license_token(
            issued["token"], expected_hardware_id=self.hwid,
            public_key_bytes=bytes.fromhex(rec["public_key_hex"]), check_expiry=False)
        self.assertEqual(set(info["modules"]), {"entry", "withdraw", "inventory"})


if __name__ == "__main__":
    unittest.main()
