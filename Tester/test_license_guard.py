# -*- coding: utf-8 -*-
"""
@file  Tester/test_license_guard.py
@brief تست‌های هستهٔ لایسنس Warehouse (اقتباس از license_guard برنامهٔ ICT):
       توکن Ed25519 و قفل سخت‌افزاری ماژولار، دورهٔ آزمایشی ۲۴ ساعته،
       ادغام کلیدهای ماژولی و کد بازنشانی رمز فروشنده (یک‌بارمصرف).
@note  آفلاین و بدون دیتابیس؛ پوشهٔ وضعیت لایسنس موقت است تا آزمایش واقعی کاربر
       (anchor دورهٔ آزمایشی روی دستگاه توسعه‌دهنده) دست نخورد.
"""
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

try:
    from server.core import license_guard as guard
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "server.core.license_guard در دسترس نیست")
class LicenseGuardTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self._prev_override = guard._LICENSE_DIR_OVERRIDE
        self._prev_secondary = guard._SECONDARY_ANCHOR_OVERRIDE
        guard._LICENSE_DIR_OVERRIDE = Path(self._tmp.name)
        guard._SECONDARY_ANCHOR_OVERRIDE = None
        guard._AUTO_TRIAL_ENABLED = True
        # کلید عمومی جاسازی‌شده را با جفت‌کلید آزمایشی این تست عوض می‌کنیم
        self._seed, self._pub = guard.ed25519_generate_keypair()
        self._prev_pub_hex = getattr(guard._public_key, "PUBLIC_VERIFY_KEY_HEX", "")
        guard._public_key.PUBLIC_VERIFY_KEY_HEX = self._pub.hex()
        guard.SECURITY_GATE.reset_memory_state()
        self.hwid = guard.compute_hardware_id()

    def tearDown(self):
        guard._LICENSE_DIR_OVERRIDE = self._prev_override
        guard._SECONDARY_ANCHOR_OVERRIDE = self._prev_secondary
        guard._AUTO_TRIAL_ENABLED = True
        if guard._public_key is not None:
            guard._public_key.PUBLIC_VERIFY_KEY_HEX = self._prev_pub_hex
        guard.SECURITY_GATE.reset_memory_state()
        self._tmp.cleanup()

    def _issue(self, **kw):
        kw.setdefault("private_seed_hex", self._seed.hex())
        kw.setdefault("hardware_id", self.hwid)
        kw.setdefault("holder", "مشتری تست")
        return guard.issue_license_token(**kw)

    # ------------------------------------------------------------------ modules
    def test_module_catalog_matches_warehouse_pages(self):
        self.assertEqual(guard.LICENSE_MODULES, ("entry", "withdraw", "inventory", "projects", "server"))
        for mod in guard.LICENSE_MODULES:
            self.assertTrue(guard.MODULE_LABELS_FA[mod].strip(), mod)
        self.assertEqual(guard.MODULE_LABELS_FA["server"], "تنظیمات سرور")

    def test_license_packages_match_seller_bundles(self):
        # بسته‌های قابل فروش (درخواست صاحب برنامه، ۰.۱۷۱): هستهٔ انبار یک‌جا، پروژه‌ها جدا، تنظیمات سرور جدا
        self.assertEqual(guard.LICENSE_PACKAGES, {
            "core": ("entry", "withdraw", "inventory"),
            "projects": ("projects",),
            "server": ("server",),
        })
        self.assertEqual(guard.PACKAGE_LABELS_FA["core"], "هستهٔ انبار")
        self.assertEqual(guard.PACKAGE_LABELS_FA["projects"], "پروژه‌ها")
        self.assertEqual(guard.PACKAGE_LABELS_FA["server"], "تنظیمات سرور")
        covered = tuple(m for mods in guard.LICENSE_PACKAGES.values() for m in mods)
        self.assertEqual(sorted(covered), sorted(guard.LICENSE_MODULES))

    def test_expand_license_packages_maps_core_to_three_modules(self):
        expanded = guard.expand_license_packages({
            "core": {"plan": "subscription", "days": 30},
            "server": {"plan": "lifetime"},
            "projects": {"plan": "lifetime"},
        })
        self.assertEqual(set(expanded), {"entry", "withdraw", "inventory", "projects", "server"})
        for mod in ("entry", "withdraw", "inventory"):
            self.assertEqual(expanded[mod], {"plan": "subscription", "days": 30}, mod)
        # ماژول تکی هم بدون تغییر رد می‌شود و نام ناشناخته خطاست
        self.assertEqual(guard.expand_license_packages({"entry": {"plan": "lifetime"}}),
                         {"entry": {"plan": "lifetime"}})
        with self.assertRaises(ValueError):
            guard.expand_license_packages({"bogus": {"plan": "lifetime"}})

    def test_core_package_token_grants_three_modules_together(self):
        token = self._issue(modules=guard.expand_license_packages(
            {"core": {"plan": "subscription", "days": 90}}))
        info = guard.verify_license_token(token, expected_hardware_id=self.hwid)
        self.assertEqual(set(info["modules"]), {"entry", "withdraw", "inventory"})
        self.assertTrue(all(m["active"] for m in info["modules"].values()))

    def test_embedded_public_key_is_valid_point(self):
        pub = guard.active_public_key_bytes()
        self.assertEqual(len(pub), 32)
        self.assertIsNotNone(guard._decode_point(pub))

    # ------------------------------------------------------------------- tokens
    def test_modular_token_roundtrip(self):
        token = self._issue(modules={
            "entry": {"plan": "lifetime"},
            "withdraw": {"plan": "subscription", "days": 30},
        })
        info = guard.verify_license_token(token, expected_hardware_id=self.hwid)
        self.assertTrue(info["valid"])
        self.assertEqual(set(info["modules"]), {"entry", "withdraw"})
        self.assertIsNone(info["modules"]["entry"]["expiresAt"])
        self.assertTrue(info["modules"]["entry"]["active"])
        self.assertTrue(info["modules"]["withdraw"]["active"])
        self.assertIsNotNone(info["modules"]["withdraw"]["expiresAt"])

    def test_uniform_token_grants_all_modules(self):
        token = self._issue(plan="lifetime")
        info = guard.verify_license_token(token, expected_hardware_id=self.hwid)
        self.assertEqual(set(info["modules"]), set(guard.LICENSE_MODULES))

    def test_tampered_token_rejected(self):
        token = self._issue(plan="lifetime")
        head, payload, sig = token.split(".")
        bad_payload = ("A" if payload[0] != "A" else "B") + payload[1:]
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.verify_license_token(f"{head}.{bad_payload}.{sig}",
                                       expected_hardware_id=self.hwid)
        self.assertEqual(ctx.exception.code, "INVALID_SIGNATURE")

    def test_other_hardware_rejected(self):
        other = guard.normalize_hardware_id("CS4-AAAA-BBBB-CCCC-DDDD")
        token = self._issue(hardware_id=other, plan="lifetime")
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.verify_license_token(token, expected_hardware_id=self.hwid)
        self.assertEqual(ctx.exception.code, "HARDWARE_MISMATCH")

    def test_expired_module_inactive_and_expired_token_raises(self):
        token = self._issue(plan="subscription", days=1, issued_at=1_700_000_000)
        info = guard.verify_license_token(token, expected_hardware_id=self.hwid,
                                           check_expiry=False, now_ts=1_700_000_000 + 2 * 86400)
        self.assertFalse(any(m["active"] for m in info["modules"].values()))
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.verify_license_token(token, expected_hardware_id=self.hwid,
                                       now_ts=1_700_000_000 + 2 * 86400)
        self.assertEqual(ctx.exception.code, "LICENSE_EXPIRED")

    def test_unknown_module_rejected_at_issue(self):
        with self.assertRaises(ValueError):
            self._issue(modules={"ocr": {"plan": "lifetime"}})

    # -------------------------------------------------------------------- trial
    def test_first_launch_starts_24h_trial_for_all_modules(self):
        now = 1_800_000_000
        status = guard.SECURITY_GATE.inspect_status(now_ts=now)
        self.assertTrue(status["licensed"])
        self.assertTrue(status["isTrial"])
        self.assertEqual(status["hardwareId"], self.hwid)
        self.assertTrue(status["keyFingerprint"])
        for mod in guard.LICENSE_MODULES:
            self.assertTrue(status["modules"][mod]["active"], mod)
            self.assertEqual(status["modules"][mod]["source"], "trial")
        self.assertGreater(status["trialRemainingSeconds"], 0)

    def test_trial_expires_after_duration(self):
        start = 1_800_000_000
        guard.SECURITY_GATE.inspect_status(now_ts=start)
        later = guard.SECURITY_GATE.inspect_status(now_ts=start + guard.AUTO_TRIAL_DURATION_SEC + 60)
        self.assertFalse(later["licensed"])
        self.assertEqual(later["reason"], "trial_expired")

    def test_trial_duration_is_exactly_one_day(self):
        # درخواست صاحب برنامه: دقیقاً یک روز آزمایشی، نه کمتر و نه بیشتر
        self.assertEqual(guard.AUTO_TRIAL_DURATION_SEC, 24 * 3600)
        self.assertEqual(guard.trial_duration_fa(), "۲۴ ساعته")
        self.assertEqual(guard.trial_label_fa(), "آزمایشی ۲۴ ساعته")
        self.assertEqual(guard._trial_days_total(), 1)
        start = 1_800_000_000
        status = guard.SECURITY_GATE.inspect_status(now_ts=start)
        self.assertEqual(status["trialDurationSeconds"], 24 * 3600)
        self.assertEqual(status["trialRemainingSeconds"], 24 * 3600)
        self.assertEqual(status["trialExpiresAt"], start + 24 * 3600)
        self.assertEqual(status["license"]["daysTotal"], 1)
        self.assertEqual(status["license"]["daysRemaining"], 1)
        for mod in guard.LICENSE_MODULES:
            self.assertEqual(status["modules"][mod]["expiresAt"], start + 24 * 3600, mod)
            self.assertEqual(status["modules"][mod]["daysTotal"], 1, mod)

    def test_trial_active_until_last_second_then_expires(self):
        start = 1_800_000_000
        guard.SECURITY_GATE.inspect_status(now_ts=start)
        almost = guard.SECURITY_GATE.inspect_status(
            now_ts=start + guard.AUTO_TRIAL_DURATION_SEC - 1)
        self.assertTrue(almost["licensed"])
        self.assertTrue(almost["isTrial"])
        self.assertEqual(almost["trialRemainingSeconds"], 1)
        ended = guard.SECURITY_GATE.inspect_status(
            now_ts=start + guard.AUTO_TRIAL_DURATION_SEC)
        self.assertFalse(ended["licensed"])
        self.assertEqual(ended["reason"], "trial_expired")
        self.assertEqual(ended["trialRemainingSeconds"], 0)
        self.assertTrue(all(not m["active"] for m in ended["modules"].values()))

    def test_deleting_state_file_does_not_restart_trial(self):
        start = 1_800_000_000
        guard.SECURITY_GATE.inspect_status(now_ts=start)
        after = start + guard.AUTO_TRIAL_DURATION_SEC + 3600
        self.assertEqual(guard.SECURITY_GATE.inspect_status(now_ts=after)["reason"], "trial_expired")
        # پاک‌کردن فایل وضعیت لایسنس نباید دورهٔ آزمایشی تازه بسازد؛ anchor جلویش را می‌گیرد
        state_path = Path(self._tmp.name) / "license-state.json"
        self.assertTrue(state_path.is_file())
        state_path.unlink()
        guard.SECURITY_GATE.reset_memory_state()
        again = guard.SECURITY_GATE.inspect_status(now_ts=after)
        self.assertFalse(again["licensed"])
        self.assertEqual(again["reason"], "trial_expired")
        self.assertEqual(again["trialRemainingSeconds"], 0)
        # برگرداندن ساعت به وسط دورهٔ آزمایشی هم راه فرار نیست
        rolled = guard.SECURITY_GATE.inspect_status(now_ts=start + 3600)
        self.assertFalse(rolled["licensed"])
        self.assertEqual(rolled["reason"], "clock_tampered")

    def test_seller_key_activates_after_trial_expires(self):
        start = 1_800_000_000
        guard.SECURITY_GATE.inspect_status(now_ts=start)
        after = start + guard.AUTO_TRIAL_DURATION_SEC + 3600
        self.assertEqual(guard.SECURITY_GATE.inspect_status(now_ts=after)["reason"], "trial_expired")
        token = self._issue(modules={"entry": {"plan": "lifetime"}}, issued_at=after)
        status = guard.SECURITY_GATE.activate_token(token, now_ts=after)
        self.assertTrue(status["licensed"])
        self.assertFalse(status["isTrial"])
        self.assertTrue(status["modules"]["entry"]["active"])
        self.assertFalse(status["modules"]["withdraw"]["active"])

    def test_trial_can_be_disabled_for_unlicensed_gate(self):
        guard._AUTO_TRIAL_ENABLED = False
        status = guard.SECURITY_GATE.inspect_status(now_ts=1_800_000_000)
        self.assertFalse(status["licensed"])
        self.assertEqual(status["reason"], "unlicensed")

    def test_clock_rollback_detected(self):
        start = 1_800_000_000
        guard.SECURITY_GATE.inspect_status(now_ts=start)
        rolled = guard.SECURITY_GATE.inspect_status(now_ts=start - 7200)
        self.assertFalse(rolled["licensed"])
        self.assertEqual(rolled["reason"], "clock_tampered")

    # ----------------------------------------------------------------- activate
    def test_activate_merges_modules_across_keys(self):
        entry_token = self._issue(modules={"entry": {"plan": "lifetime"}})
        status = guard.SECURITY_GATE.activate_token(entry_token)
        self.assertTrue(status["licensed"])
        self.assertFalse(status["isTrial"])
        self.assertTrue(guard.SECURITY_GATE.is_module_active("entry"))
        self.assertFalse(guard.SECURITY_GATE.is_module_active("withdraw"))

        withdraw_token = self._issue(modules={"withdraw": {"plan": "lifetime"}})
        guard.SECURITY_GATE.activate_token(withdraw_token)
        self.assertTrue(guard.SECURITY_GATE.is_module_active("entry"))
        self.assertTrue(guard.SECURITY_GATE.is_module_active("withdraw"))
        self.assertFalse(guard.SECURITY_GATE.is_module_active("projects"))

    def test_activate_rejects_wrong_hardware_key(self):
        other = guard.normalize_hardware_id("CS4-AAAA-BBBB-CCCC-DDDD")
        token = self._issue(hardware_id=other, plan="lifetime")
        with self.assertRaises(guard.LicenseError):
            guard.SECURITY_GATE.activate_token(token)

    # ------------------------------------------------------------- reset tokens
    def test_password_reset_token_single_use(self):
        guard.SECURITY_GATE.activate_token(self._issue(plan="lifetime"))
        token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=self.hwid)
        payload = guard.SECURITY_GATE.consume_password_reset_token(token)
        self.assertEqual(payload["purpose"], guard.RESET_TOKEN_PURPOSE)
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.SECURITY_GATE.consume_password_reset_token(token)
        self.assertEqual(ctx.exception.code, "RESET_TOKEN_ALREADY_USED")

    def test_password_reset_token_for_other_hardware_rejected(self):
        other = guard.normalize_hardware_id("CS4-AAAA-BBBB-CCCC-DDDD")
        token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=other)
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.SECURITY_GATE.consume_password_reset_token(token)
        self.assertEqual(ctx.exception.code, "RESET_HARDWARE_MISMATCH")

    # ------------------------------------------------- 0.175 hardening: type binding
    def test_password_reset_token_cannot_be_used_as_license(self):
        # ممیزی ۰.۱۷۵: پیشوند توکن داخل پیام امضاشده نبود؛ کد بازنشانی HAYAR1 با
        # تبدیل پیشوند به CLIC1 به‌عنوان لایسنس همهٔ ماژول‌ها پذیرفته می‌شد.
        reset_token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=self.hwid)
        swapped = "CLIC1." + reset_token.split(".", 1)[1]
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.verify_license_token(swapped, expected_hardware_id=self.hwid)
        self.assertEqual(ctx.exception.code, "WRONG_TOKEN_TYPE")

    def test_license_token_cannot_be_used_as_password_reset(self):
        license_token = self._issue(plan="lifetime")
        swapped = "HAYAR1." + license_token.split(".", 1)[1]
        with self.assertRaises(guard.LicenseError) as ctx:
            guard.verify_password_reset_token(swapped, expected_hardware_id=self.hwid)
        self.assertEqual(ctx.exception.code, "WRONG_TOKEN_TYPE")

    def test_signed_payloads_bind_their_token_type(self):
        license_payload = json.loads(
            guard._b64u_decode(self._issue(plan="lifetime").split(".")[1]).decode("utf-8"))
        reset_token = guard.issue_password_reset_token(
            private_seed_hex=self._seed.hex(), hardware_id=self.hwid)
        reset_payload = json.loads(
            guard._b64u_decode(reset_token.split(".")[1]).decode("utf-8"))
        self.assertEqual(license_payload.get("typ"), "license")
        self.assertEqual(reset_payload.get("typ"), "pwd_reset")
        self.assertEqual(reset_payload.get("purpose"), guard.RESET_TOKEN_PURPOSE)

    def test_legacy_license_token_without_type_still_verifies(self):
        # سازگاری با کلیدهای صادرشده پیش از ۰.۱۷۵: بدنهٔ قدیمی typ ندارد ولی
        # purpose هم ندارد و باید در مسیر درست خودش کار کند.
        payload = {
            "v": 1,
            "hid": self.hwid,
            "holder": "مشتری قدیمی",
            "plan": "modular",
            "iat": 1_700_000_000,
            "exp": None,
            "mods": {"entry": {"plan": "lifetime", "exp": None}},
            "lid": "legacy01",
        }
        payload_bytes = json.dumps(
            payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
        signature = guard.ed25519_sign(self._seed, guard._SIGNING_DOMAIN + payload_bytes)
        token = f"{guard._TOKEN_PREFIX}.{guard._b64u_encode(payload_bytes)}.{guard._b64u_encode(signature)}"
        info = guard.verify_license_token(
            token, expected_hardware_id=self.hwid, now_ts=1_700_000_000)
        self.assertTrue(info["modules"]["entry"]["active"])

    def test_env_license_dir_is_ignored_in_frozen_exe(self):
        # در EXE مشتری، متغیر محیطی نباید بتواند وضعیت لایسنس را به پوشهٔ خالی ببرد
        # و دورهٔ آزمایشی را از نو بسازد؛ فقط محیط توسعه/تست می‌تواند از آن رد شود.
        with patch.dict(os.environ, {"HY_WAREHOUSE_LICENSE_DIR": self._tmp.name}):
            self.assertEqual(guard._env_license_dir(), Path(self._tmp.name))
            with patch.object(sys, "frozen", True, create=True):
                self.assertIsNone(guard._env_license_dir())

    def test_machine_anchor_blocks_trial_reset_when_user_anchors_deleted(self):
        # anchor سراسری ماشین (در تست: پوشهٔ .machine-anchor جدا از state و roaming)
        # جلوی ریست دوره با حذف فایل‌های per-user را می‌گیرد.
        start = 1_800_000_000
        guard.SECURITY_GATE.inspect_status(now_ts=start)
        after = start + guard.AUTO_TRIAL_DURATION_SEC + 3600
        self.assertEqual(guard.SECURITY_GATE.inspect_status(now_ts=after)["reason"], "trial_expired")

        machine_anchor = Path(self._tmp.name) / ".machine-anchor" / ".wh-clock-anchor.json"
        self.assertTrue(machine_anchor.is_file())
        (Path(self._tmp.name) / "license-state.json").unlink()
        (Path(self._tmp.name) / ".anchor" / ".wh-clock-anchor.json").unlink()
        guard.SECURITY_GATE.reset_memory_state()

        again = guard.SECURITY_GATE.inspect_status(now_ts=after)
        self.assertFalse(again["licensed"])
        self.assertEqual(again["reason"], "trial_expired")
        rolled = guard.SECURITY_GATE.inspect_status(now_ts=start + 3600)
        self.assertEqual(rolled["reason"], "clock_tampered")

    # ------------------------------------------------- 0.176 hardening: registry copies
    def _fake_registry(self):
        """رجیستری جعلی درون‌حافظه‌ای: سه مقصد (دو HKCU + یک HKLM) مثل ویندوز واقعی."""
        store: dict = {}
        targets = [
            ("HKCU", r"Software\HY-Warehouse\Guard"),
            ("HKCU", r"Software\HY-Warehouse\Guard\Clock"),
            ("HKLM", r"SOFTWARE\HY-Warehouse\Guard"),
        ]

        def fake_read(target):
            values = store.get(target)
            return dict(values) if values else None

        def fake_write(target, values):
            store[target] = dict(values)

        patches = [
            patch.object(guard, "_registry_anchor_targets", return_value=targets),
            patch.object(guard, "_registry_read_values", side_effect=fake_read),
            patch.object(guard, "_registry_write_values", side_effect=fake_write),
        ]
        return store, targets, patches

    def test_registry_anchor_written_to_multiple_copies_and_one_copy_suffices(self):
        # نرم‌افزار روز دنیا لنگر ضدبرگرداندن را یک جا نمی‌گذارد: چند کپی در
        # رجیستری نوشته می‌شود و حذف همهٔ فایل‌ها + دو کپی رجیستری نباید کافی باشد.
        store, targets, patches = self._fake_registry()
        for p in patches:
            p.start()
        try:
            start = 1_800_000_000
            guard.SECURITY_GATE.inspect_status(now_ts=start)
            after = start + guard.AUTO_TRIAL_DURATION_SEC + 3600
            self.assertEqual(
                guard.SECURITY_GATE.inspect_status(now_ts=after)["reason"], "trial_expired")

            # در هر سه مقصد، هم Ledger امضاشده و هم آینه‌های عددی نوشته شده باشد
            self.assertEqual(set(store), set(targets))
            for values in store.values():
                self.assertIn("Ledger", values)
                self.assertIn("MaxSeenUtc", values)
                self.assertIn("TrialStartUtc", values)
                self.assertIn("TrialConsumed", values)
                self.assertIn("MirrorMac", values)

            # مهاجم فایل‌های وضعیت/لنگر و دو کپی HKCU را پاک می‌کند؛ HKLM می‌ماند
            (Path(self._tmp.name) / "license-state.json").unlink()
            (Path(self._tmp.name) / ".anchor" / ".wh-clock-anchor.json").unlink()
            (Path(self._tmp.name) / ".machine-anchor" / ".wh-clock-anchor.json").unlink()
            for target in targets[:-1]:
                store.pop(target, None)
            guard.SECURITY_GATE.reset_memory_state()
            again = guard.SECURITY_GATE.inspect_status(now_ts=after)
            self.assertFalse(again["licensed"])
            self.assertEqual(again["reason"], "trial_expired")
            rolled = guard.SECURITY_GATE.inspect_status(now_ts=start + 3600)
            self.assertEqual(rolled["reason"], "clock_tampered")
        finally:
            for p in patches:
                p.stop()

    def test_registry_number_mirrors_survive_ledger_value_deletion(self):
        # اگر فقط مقدار Ledger پاک شود، آینه‌های عددیِ دارای MirrorMac معتبر
        # هنوز سقف ساعت و شروع دوره را نگه می‌دارند؛ دست‌کاری آینه بدون MAC معتبر رد می‌شود.
        payload = {
            "v": 1,
            "max_seen_utc": 1_800_100_000,
            "trial_started_at": 1_800_000_000,
            "trial_consumed": True,
        }
        payload["mac"] = guard._compute_record_mac(payload)
        values = guard._registry_values_for_anchor(payload)
        # حذف Ledger: آینه‌ها باید به‌تنهایی anchor بسازند
        mirror_only = {k: v for k, v in values.items() if k != "Ledger"}
        rebuilt = guard._anchor_from_registry_values(mirror_only)
        self.assertIsNotNone(rebuilt)
        self.assertEqual(rebuilt["max_seen_utc"], 1_800_100_000)
        self.assertEqual(rebuilt["trial_started_at"], 1_800_000_000)
        self.assertTrue(rebuilt["trial_consumed"])
        # عقب‌کشیدن دستی سقف در آینه بدون به‌روزرسانی MirrorMac پذیرفته نمی‌شود
        tampered = dict(mirror_only)
        tampered["MaxSeenUtc"] = ("DWORD", 1_700_000_000)
        self.assertIsNone(guard._anchor_from_registry_values(tampered))


if __name__ == "__main__":
    unittest.main()
