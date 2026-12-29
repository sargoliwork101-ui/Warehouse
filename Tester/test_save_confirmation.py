# -*- coding: utf-8 -*-
"""
@file  Tester/test_save_confirmation.py
@brief «تایید ثبت» باید از سرور بیاید، نه از پیش‌نویس مرورگر (۰.۱۸۴).

گزارش صاحب پروژه: «یک قطعه رو گفت ثبت شده ولی ثبت نکرده بود، تو پیام تاییدتو باید از سرور
بگیری و بعد تایید کنی نه اینکه از خودت الکی بگی ثبت شده».

بازبینی واقعی (قانون ۷) سه رفتار خطرناک را در `/api/save` نشان داد:
  ۱. پاسخ سرور فقط `{"success": true}` بود؛ کد قطعه و موجودی برنمی‌گشت، پس مرورگر متن
     «قطعه با موفقیت در انبار ذخیره شد» را از خودش می‌ساخت.
  ۲. در شاخهٔ ویرایش، `part_code` خالی از سمت فرم، کد انبار را **پاک** می‌کرد و باز هم
     پیام موفقیت می‌آمد (لاگ: «کد انبار: PRT000000001 -> »).
  ۳. حالت «هیچ تغییری نبود» با `rollback` و `{"success": true, "message": "No changes detected"}`
     برمی‌گشت؛ یعنی «ذخیره شد» بدون هیچ ذخیره‌ای.
  ۴. ثبت قطعهٔ تازه با مشخصات فنی یکسان، بی‌صدا روی قطعهٔ موجود ادغام می‌شد ولی پیام می‌گفت
     قطعهٔ جدید ذخیره شد.

این تستر قرارداد تازه را قفل می‌کند: پاسخ `/api/save` باید بعد از `commit` خودِ ردیف ذخیره‌شده را
از دیتابیس بخواند و برگرداند: `action` + `part{id, part_code, quantity}` + قبل/بعد موجودی.
"""
import os
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = Path(HERE).resolve().parents[0] if Path(HERE).name == 'Tester' else Path(HERE)
ROOT = Path(HERE).resolve().parent
sys.path.insert(0, HERE)

try:
    from test_integration_flows import FlowBase
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون Flask
    FlowBase = object
    DEPS_OK = False

BASE = {
    "val": "10k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
    "date": "2026-12-09", "qty": 100, "price": "1000", "reason": "خرید اولیه",
    "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin",
    "usd_rate": "100000",
}


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ServerReceiptContractTest(FlowBase):
    """پاسخ /api/save باید سند تایید واقعی از دیتابیس باشد."""

    def parts(self):
        return self.get("/api/parts").get_json()

    def test_new_part_returns_receipt_read_from_database(self):
        response = self.post("/api/save", dict(BASE))
        self.assertEqual(response.status_code, 200)
        body = response.get_json()
        self.assertTrue(body.get("success"), f"پاسخ موفق نبود: {body}")
        self.assertEqual(body.get("action"), "insert", "نوع عملیات ثبت تازه باید insert باشد")
        part = body.get("part") or {}
        self.assertTrue(part.get("id"), "شناسهٔ قطعهٔ ذخیره‌شده باید در پاسخ باشد")
        self.assertTrue(part.get("part_code"), "کد انبار باید در پاسخ سرور برگردد")
        self.assertEqual(int(part.get("quantity")), 100)
        self.assertEqual(int(body.get("quantity_after")), 100)
        self.assertEqual(int(body.get("quantity_added")), 100)
        # همان چیزی که سرور گفت، در دیتابیس هم هست
        stored = next(p for p in self.parts() if p["id"] == part["id"])
        self.assertEqual(stored["part_code"], part["part_code"])
        self.assertEqual(int(stored["quantity"]), int(part["quantity"]))

    def test_edit_never_wipes_the_part_code(self):
        self.post("/api/save", dict(BASE))
        stored = self.parts()[0]
        code = stored["part_code"]
        self.assertTrue(code)
        # فرم ویرایش کد را خالی می‌فرستد؛ سرور باید کد قبلی را حفظ کند
        response = self.post("/api/save", dict(BASE, id=stored["id"], part_code="", reason="ویرایش"))
        body = response.get_json()
        self.assertEqual(response.status_code, 200, body)
        self.assertTrue(body.get("success"), body)
        self.assertEqual(body.get("action"), "update", "ویرایش نباید insert گزارش شود")
        self.assertEqual((body.get("part") or {}).get("part_code"), code,
                         "کد انبار در پاسخ سرور نباید خالی شود")
        after = self.parts()[0]
        self.assertEqual(after["part_code"], code, "کد انبار در دیتابیس پاک شد")
        logs = self.get("/api/log").get_json()
        self.assertFalse(any(str(log.get("edit_reason") or "").rstrip().endswith("->")
                             for log in logs), "لاگ نباید حذف کد را ثبت کند")

    def test_no_change_is_not_reported_as_success(self):
        self.post("/api/save", dict(BASE))
        stored = self.parts()[0]
        logs_before = len(self.get("/api/log").get_json())
        response = self.post("/api/save", dict(BASE, id=stored["id"], part_code=""))
        body = response.get_json()
        self.assertEqual(response.status_code, 409,
                         f"حالت بدون تغییر نباید ۲۰۰/موفقیت باشد: {response.status_code} {body}")
        self.assertFalse(body.get("success"), body)
        self.assertEqual(body.get("action"), "no_change", body)
        self.assertTrue(body.get("message"), "پیام «هیچ تغییری» باید از سرور بیاید")
        self.assertEqual(len(self.get("/api/log").get_json()), logs_before,
                         "حالت بدون تغییر نباید لاگ بسازد")
        self.assertEqual(int(self.parts()[0]["quantity"]), 100)

    def test_refill_reports_before_and_after(self):
        self.post("/api/save", dict(BASE))
        stored = self.parts()[0]
        response = self.post("/api/save", dict(BASE, id=stored["id"], qty=150, price="1200"))
        body = response.get_json()
        self.assertEqual(response.status_code, 200, body)
        self.assertTrue(body.get("success"), body)
        self.assertIn(body.get("action"), ("refill", "update"), body)
        self.assertEqual(int(body.get("quantity_before")), 100)
        self.assertEqual(int(body.get("quantity_added")), 50)
        self.assertEqual(int(body.get("quantity_after")), 150)
        self.assertEqual(len(self.parts()), 1, "افزودن موجودی نباید قطعهٔ تازه بسازد")

    def test_duplicate_submit_reports_merge_instead_of_new_part(self):
        self.post("/api/save", dict(BASE))
        first = self.parts()[0]
        response = self.post("/api/save", dict(BASE, part_description="توضیح متفاوت"))
        body = response.get_json()
        self.assertEqual(response.status_code, 200, body)
        self.assertTrue(body.get("success"), body)
        self.assertEqual(body.get("action"), "merge",
                         "ادغام روی قطعهٔ موجود باید merge گزارش شود، نه ثبت تازه")
        part = body.get("part") or {}
        self.assertEqual(part.get("id"), first["id"])
        self.assertEqual(part.get("part_code"), first["part_code"])
        self.assertEqual(int(body.get("quantity_after")), 200)
        self.assertEqual(len(self.parts()), 1)

    def test_force_new_part_is_reported_as_insert(self):
        self.post("/api/save", dict(BASE))
        first_id = self.parts()[0]["id"]
        response = self.post("/api/save", dict(BASE, force_new_part=True, part_description="جدا"))
        body = response.get_json()
        self.assertEqual(response.status_code, 200, body)
        self.assertEqual(body.get("action"), "insert", body)
        self.assertNotEqual((body.get("part") or {}).get("id"), first_id,
                            "با force_new_part باید قطعهٔ تازه ساخته شود، نه ادغام")
        self.assertEqual(len(self.parts()), 2)


@unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
class SaveConfirmationMessageTest(unittest.TestCase):
    """پیام Toast باید از پاسخ سرور ساخته شود (نه متن ثابت مرورگر)."""

    def test_message_is_built_from_server_payload(self):
        if not (ROOT / 'node_modules' / 'jsdom').is_dir():
            self.skipTest('jsdom نصب نیست (npm install --no-save jsdom)')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_save_confirmation.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=120,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('ui_save_confirmation OK', proc.stdout)

    def test_other_screens_wait_for_server_success(self):
        """همان الگو در برداشت، پروژه‌ها، مخاطبین و تنظیمات: تایید از success سرور."""
        checks = {
            'static/js/withdraw/page.js': 'ok && data && data.success === true',
            'static/js/projects/logic.js': 'data.success === true',
            'static/js/contacts/logic.js': 'data.success === true',
            'static/js/admin/logic.js': 'data.success === true',
        }
        for relative, needle in checks.items():
            text = (ROOT / relative).read_text(encoding='utf-8')
            self.assertIn(needle, text, f'«{relative}» باید تایید را از success سرور بگیرد')
        compiled = (ROOT / 'static' / 'compiled' / 'entry' / 'logic.js').read_text(encoding='utf-8')
        self.assertIn('describeSaveResult', compiled,
                      'خروجی precompiled صفحهٔ ورود قطعه باید نسخهٔ تازه را داشته باشد (بیلد JSX)')

    def test_frontend_no_longer_trusts_http_status_alone(self):
        logic = (ROOT / 'static' / 'js' / 'entry' / 'logic.js').read_text(encoding='utf-8')
        handler = logic[logic.index('const handleFinalSubmit'):]
        handler = handler[:handler.index('// پرکردن فرم ورود')]
        self.assertIn('data.success', handler,
                      'handleFinalSubmit باید success سرور را بررسی کند، نه فقط کد HTTP')
        self.assertIn('describeSaveResult', handler,
                      'متن پیام باید از describeSaveResult (پاسخ سرور) بیاید')
        self.assertNotIn("'قطعه با موفقیت در انبار ذخیره شد.'", handler,
                         'متن ثابت موفقیت باید حذف شود')


if __name__ == '__main__':
    unittest.main()
