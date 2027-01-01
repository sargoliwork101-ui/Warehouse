# -*- coding: utf-8 -*-
"""
@file  Tester/test_part_code_edit.py
@brief کد قطعه در فرم ورود/ویرایش: ۹ رقم دست کاربر، سه حرف از دستهٔ قطعه، یکتایی سراسری (۰.۲۰۱).

تصمیم‌های صاحب پروژه: «توی صفحه ورود قطعه باید اعداد کدش قابل اصلاح باشه ولی نمی‌تونه تکراری
باشه»، «برای ورود اولین قطعه هم باید کاربر بتونه خودش کد جدید بده اما نمی‌تونه سه حرف اول رو دستی
تغییر بده چون اون مربوط به دستست» و «کادر آدرس و نام فروشنده هم باید تایپ بشه برای پیدا کردن».

قرارداد:
۱. کاربر ۹ رقم را تایپ می‌کند؛ سه حرف از دستهٔ قطعه می‌آید (در ویرایش: پیشوند خودِ همان قطعه).
۲. حروفی که کلاینت بفرستد نادیده گرفته می‌شود؛ کد نهایی همیشه از سیستم ساخته می‌شود.
۳. کد باید یکتا باشد: هم بین قطعه‌ها و هم بین پروژه‌ها (۴۰۹ با پیام فارسی و بدون ذخیره).
۴. کد خالی = دست‌نزدن: در ثبت خودکار ساخته می‌شود، در ویرایش کد قبلی می‌ماند و کدهای قدیمی
   خارج از قالب هم دست نمی‌خورند.
۵. تعداد رقم غیر از ۹ (یا حرف داخل رقم‌ها) با ۴۰۰ رد می‌شود.
"""
import os
import subprocess
import sys
import unittest
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = Path(HERE).resolve().parent
sys.path.insert(0, HERE)
sys.path.insert(0, str(ROOT))

try:
    from test_integration_flows import FlowBase
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = object
    DEPS_OK = False

try:
    from server.core import part_codes
except Exception:  # pragma: no cover - ماژول هنوز ساخته نشده
    part_codes = None


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class PartCodeApiTest(FlowBase):
    """ثبت/ویرایش قطعه با کد دستی و قواعد آن."""

    def parts(self):
        return self.get("/api/parts").get_json()

    def only_part(self):
        rows = self.parts()
        self.assertEqual(len(rows), 1, f"باید فقط یک قطعه باشد: {rows}")
        return rows[0]

    def set_prefix(self, prefix, part_type="Resistor"):
        """پیشوند دسته را مثل صفحهٔ مدیریت تنظیم می‌کند."""
        import json
        from server.core.config import DEFAULT_COMPONENT_CONFIG
        config = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        config.setdefault(part_type, {})["prefix"] = prefix
        self.db.raw.execute("UPDATE app_config SET `value` = ? WHERE `key` = 'component_config'",
                            (json.dumps(config),))
        self.db.commit()

    # --- ثبت ---------------------------------------------------------------
    def test_user_digits_are_used_on_create(self):
        response = self.add_part(part_code="000000123")
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(self.only_part()["part_code"], "PRT000000123",
                         "۹ رقم کاربر باید با پیشوند پیش‌فرض همان دسته ذخیره شود")

    def test_category_prefix_is_applied_and_user_letters_ignored(self):
        self.set_prefix("RES")
        self.assertEqual(self.add_part(part_code="123456789").status_code, 200)
        self.assertEqual(self.only_part()["part_code"], "RES123456789")

        # حتی اگر کلاینت حروف دلخواه بفرستد، سه حرف از دستهٔ قطعه می‌آید
        response = self.add_part(part_code="ZZZ123456788", val="22k", watt="1/2W")
        self.assertEqual(response.status_code, 200, response.get_json())
        codes = sorted(p["part_code"] for p in self.parts())
        self.assertEqual(codes, ["RES123456788", "RES123456789"],
                         f"پیشوند باید از دسته بیاید نه از کلاینت: {codes}")

    def write_prefixes(self, prefixes):
        """چند پیشوند دسته را یک‌جا در تنظیمات می‌نویسد (مثل دکمهٔ «ذخیرهٔ تنظیمات»)."""
        import json
        from server.core.config import DEFAULT_COMPONENT_CONFIG
        config = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        for part_type, prefix in prefixes.items():
            config.setdefault(part_type, {})["prefix"] = prefix
        self.db.raw.execute("UPDATE app_config SET `value` = ? WHERE `key` = 'component_config'",
                            (json.dumps(config),))
        self.db.commit()

    def test_symbol_prefix_is_used_verbatim_on_create(self):
        """[۰.۲.۱۸] پیشوند «#A1» باید همان‌طور در کد بنشیند، نه اینکه به PRT برگردد."""
        self.set_prefix("#A1")
        self.assertEqual(self.add_part(part_code="000000123").status_code, 200)
        self.assertEqual(self.only_part()["part_code"], "#A1000000123",
                         "پیشوند هشتگ‌دار نباید عوض یا پاک شود")

    def test_symbol_prefix_rename_touches_only_its_own_codes(self):
        """تغییر پیشوند از «_AB» به «_CD» فقط کدهای همان پیشوند را عوض می‌کند.

        «_» در LIKE یعنی «هر یک کاراکتر»؛ بدون `ESCAPE`، کد دستی/قدیمی دیگری مثل `XAB000000002`
        هم با الگوی `_AB%` جور می‌شد و بی‌دلیل عوض می‌شد.
        """
        import json
        from server.core.config import DEFAULT_COMPONENT_CONFIG
        self.write_prefixes({"Resistor": "_AB"})
        self.assertEqual(self.add_part(part_code="000000001").status_code, 200)
        self.assertEqual(self.add_part(part_code="000000002", val="22k").status_code, 200)
        parts = sorted(self.parts(), key=lambda p: p["part_code"])
        self.assertEqual([p["part_code"] for p in parts], ["_AB000000001", "_AB000000002"])
        # کد یکی از قطعه‌های همان دسته را دستی/قدیمی می‌کنیم (پیشوند متفاوت با پیشوند فعلی دسته)
        legacy_id = parts[1]["id"]
        self.db.raw.execute("UPDATE parts SET part_code = ? WHERE id = ?", ("XAB000000002", legacy_id))
        self.db.commit()

        config = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        config["Resistor"]["prefix"] = "_CD"
        response = self.post("/api/settings/config", config)
        self.assertEqual(response.status_code, 200, response.get_json())

        codes = sorted(p["part_code"] for p in self.parts())
        self.assertEqual(codes, ["XAB000000002", "_CD000000001"],
                         f"فقط کدهای پیشوند تغییرکرده باید عوض شوند: {codes}")

    def test_empty_code_still_generated_automatically(self):
        self.assertEqual(self.add_part().status_code, 200)
        code = self.only_part()["part_code"]
        self.assertEqual(len(code), 12, f"کد خودکار باید ۱۲ کاراکتر باشد: {code}")
        self.assertTrue(code.startswith("PRT"), code)
        self.assertTrue(code[3:].isdigit(), code)

    def test_duplicate_code_is_rejected(self):
        self.assertEqual(self.add_part(part_code="999999991").status_code, 200)
        response = self.add_part(part_code="999999991", val="33k", watt="1W")
        self.assertEqual(response.status_code, 409, "کد تکراری نباید پذیرفته شود")
        message = (response.get_json() or {}).get("error", "")
        self.assertIn("قبلاً", message, f"پیام باید بگوید قبلاً ثبت شده: {message}")
        self.assertEqual(len(self.parts()), 1, "با کد تکراری هیچ قطعهٔ دومی نباید ساخته شود")

    def test_wrong_digit_count_is_rejected(self):
        for code in ("12345678", "1234567890", "12345678A", "PRT12345678"):
            response = self.add_part(part_code=code)
            self.assertEqual(response.status_code, 400,
                             f"کد با رقم‌های نامعتبر نباید پذیرفته شود: {code} ({response.get_json()})")
        self.assertEqual(self.parts(), [], "با کد نامعتبر هیچ قطعه‌ای نباید ذخیره شود")

    def test_code_cannot_collide_with_project_code(self):
        # کد قطعه پیش‌فرض این دسته در تست `PRT` است؛ پروژه باید همان کد کامل را داشته باشد.
        project = self.post("/api/projects/save", {"name": "پروژهٔ کددار", "code": "PRT000000042"})
        self.assertEqual(project.status_code, 200, project.get_json())
        response = self.add_part(part_code="000000042")
        self.assertEqual(response.status_code, 409,
                         "کد پروژه نباید برای قطعه پذیرفته شود")
        self.assertIn("قبلاً", (response.get_json() or {}).get("error", ""))

    # --- ویرایش -------------------------------------------------------------
    def test_editing_digits_changes_the_code_and_logs_it(self):
        self.assertEqual(self.add_part().status_code, 200)
        part = self.only_part()
        old_code = part["part_code"]
        response = self.post("/api/save", {
            "id": part["id"], "val": part["val"], "watt": part["watt"], "tol": part["tolerance"],
            "pkg": part["package"], "type": part["type"], "date": "2026-12-09", "qty": part["quantity"],
            "price": "1000", "reason": "اصلاح کد", "min_qty": 5, "vendor_name": "فروشنده",
            "location": "کشوی A1", "tech": "Thin", "usd_rate": "100000",
            "part_code": "777777777",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        new_code = self.only_part()["part_code"]
        self.assertEqual(new_code, f"{old_code[:3]}777777777",
                         "ویرایش باید رقم‌ها را عوض کند و پیشوند همان قطعه را نگه دارد")
        report = self.db.raw.execute(
            "SELECT edit_reason FROM purchase_log ORDER BY log_id DESC LIMIT 1").fetchone()[0]
        self.assertIn("کد انبار", report or "",
                      f"تغییر کد باید در تاریخچه ثبت شود: {report}")

    def test_editing_with_its_own_code_is_allowed(self):
        self.assertEqual(self.add_part().status_code, 200)
        part = self.only_part()
        response = self.post("/api/save", {
            "id": part["id"], "val": part["val"], "watt": part["watt"], "tol": part["tolerance"],
            "pkg": part["package"], "type": part["type"], "date": "2026-12-09", "qty": part["quantity"],
            "price": "1000", "reason": "بدون تغییر کد", "min_qty": 5, "vendor_name": "فروشنده",
            "location": "کشوی A1", "tech": "Thin", "usd_rate": "100000",
            "part_code": part["part_code"],
        })
        self.assertEqual(response.status_code, 200,
                         "کد خودِ قطعه نباید تکراری حساب شود")
        self.assertEqual(self.only_part()["part_code"], part["part_code"])

    def test_editing_to_another_parts_code_is_rejected(self):
        self.assertEqual(self.add_part(part_code="555555555").status_code, 200)
        self.assertEqual(self.add_part(part_code="444444444", val="47k", watt="1W").status_code, 200)
        first = next(p for p in self.parts() if p["part_code"].endswith("444444444"))
        response = self.post("/api/save", {
            "id": first["id"], "val": first["val"], "watt": first["watt"], "tol": first["tolerance"],
            "pkg": first["package"], "type": first["type"], "date": "2026-12-09",
            "qty": first["quantity"], "price": "1000", "reason": "کد تکراری", "min_qty": 5,
            "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin", "usd_rate": "100000",
            "part_code": "555555555",
        })
        self.assertEqual(response.status_code, 409, "کد قطعهٔ دیگر نباید پذیرفته شود")
        codes = sorted(p["part_code"] for p in self.parts())
        self.assertTrue(any(code.endswith("444444444") for code in codes),
                        f"کد قبلی باید دست‌نخورده بماند: {codes}")

    def test_legacy_code_sent_back_unchanged_is_not_rejected(self):
        # فرم ویرایش کد فعلی را برمی‌گرداند؛ اگر قالبش قدیمی باشد نباید ویرایش بی‌ربط را ببندد.
        self.assertEqual(self.add_part().status_code, 200)
        part = self.only_part()
        self.db.raw.execute("UPDATE parts SET part_code = ? WHERE id = ?", ("OLD-1", part["id"]))
        self.db.commit()
        response = self.post("/api/save", {
            "id": part["id"], "val": part["val"], "watt": part["watt"], "tol": part["tolerance"],
            "pkg": part["package"], "type": part["type"], "date": "2026-12-09",
            "qty": part["quantity"] + 1, "price": "1000", "reason": "شارژ", "min_qty": 5,
            "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin", "usd_rate": "100000",
            "part_code": "OLD-1",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(self.only_part()["part_code"], "OLD-1",
                         "کد قدیمیِ برگشته نباید عوض شود")

    def test_legacy_code_outside_format_is_kept_when_not_touched(self):
        self.assertEqual(self.add_part().status_code, 200)
        part = self.only_part()
        self.db.raw.execute("UPDATE parts SET part_code = ? WHERE id = ?", ("OLD-1", part["id"]))
        self.db.commit()
        response = self.post("/api/save", {
            "id": part["id"], "val": part["val"], "watt": part["watt"], "tol": part["tolerance"],
            "pkg": part["package"], "type": part["type"], "date": "2026-12-09", "qty": part["quantity"],
            "price": "1000", "reason": "ویرایش بدون کد", "min_qty": 5, "vendor_name": "فروشنده",
            "location": "کشوی A1", "tech": "Thin", "usd_rate": "100000", "part_code": "",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(self.only_part()["part_code"], "OLD-1",
                         "کد قدیمی خارج از قالب نباید با ویرایش پاک یا عوض شود")


@unittest.skipIf(part_codes is None, "ماژول قواعد کد قطعه موجود نیست")
class PartCodeRulesTest(unittest.TestCase):
    """تابع‌های کوچک جداسازی رقم و پیشوند."""

    def test_digits_accept_full_code_digits_only_and_spaces(self):
        self.assertEqual(part_codes.extract_digits("000000123"), ("000000123", None))
        self.assertEqual(part_codes.extract_digits("PRT000000123"), ("000000123", None))
        self.assertEqual(part_codes.extract_digits(" prt-000 000123 "), ("000000123", None))
        self.assertEqual(part_codes.extract_digits(""), ("", None), "کد خالی یعنی ساخت خودکار")
        self.assertEqual(part_codes.extract_digits(None), ("", None))

    def test_digits_reject_bad_input(self):
        for raw in ("12345678", "1234567890", "12345678A", "ABC00000123", "0000000123"):
            digits, error = part_codes.extract_digits(raw)
            self.assertEqual(digits, "", f"نباید رقمی برگردد: {raw!r}")
            self.assertIsNotNone(error, f"باید خطا بدهد: {raw!r}")

    def test_prefix_accepts_any_three_characters(self):
        """[۰.۲.۱۸] خواستهٔ صاحب پروژه: «هر چی باشه نباید محدودش کنی به حرف‌ها، ممکنه # یا _ باشه،
        حتی عدد». پس پیشوند فقط به سه کاراکتر محدود است، نه به حروف انگلیسی."""
        self.assertEqual(part_codes.normalize_prefix("#AB"), "#AB", "هشتگ باید بماند، حذف نشود")
        self.assertEqual(part_codes.normalize_prefix("_12"), "_12", "زیرخط باید بماند، حذف نشود")
        self.assertEqual(part_codes.normalize_prefix("12A"), "12A", "رقم در پیشوند مجاز است")
        self.assertEqual(part_codes.normalize_prefix("a_1"), "A_1",
                         "حرف کوچک بزرگ می‌شود ولی کاراکتر دیگری حذف نمی‌شود")
        self.assertEqual(part_codes.normalize_prefix("پرج"), "پرج", "حرف فارسی هم مجاز است")
        for bad in ("#A", "A B", "A-B", "A.B", ""):
            self.assertEqual(part_codes.normalize_prefix(bad), "PRT",
                             f"پیشوند نامعتبر باید پیش‌فرض شود: {bad!r}")

    def test_codes_with_symbol_prefixes_are_read(self):
        self.assertEqual(part_codes.extract_digits("#AB000000123"), ("000000123", None))
        self.assertEqual(part_codes.extract_digits("_12000000123"), ("000000123", None))
        self.assertEqual(part_codes.extract_digits("12A000000123"), ("000000123", None))
        self.assertEqual(part_codes.code_prefix("12A000000123"), "12A")
        self.assertEqual(part_codes.code_digits("#AB000000123"), "000000123")

    def test_prefix_normalization(self):
        self.assertEqual(part_codes.normalize_prefix("res"), "RES")
        self.assertEqual(part_codes.normalize_prefix(""), "PRT", "پیشوند خالی باید پیش‌فرض برنامه شود")
        self.assertEqual(part_codes.normalize_prefix("R"), "PRT", "پیشوند ناقص پذیرفته نمی‌شود")
        self.assertEqual(part_codes.code_prefix("CAP000000068"), "CAP")
        self.assertEqual(part_codes.code_prefix("OLD-1"), "", "کد خارج از قالب پیشوند استاندارد ندارد")
        self.assertEqual(part_codes.code_digits("CAP000000068"), "000000068")


class PartCodeFrontendTest(unittest.TestCase):
    """قفل ساختاری: کادر سه‌حرف‌قفل + نه‌رقم، جست‌وجوی آدرس/فروشنده و ثبت در صفحه."""

    def read(self, *parts):
        return ROOT.joinpath(*parts).read_text(encoding='utf-8')

    def test_code_editor_has_locked_prefix_and_nine_digit_input(self):
        source = self.read('static', 'js', 'entry', 'code-editor.js')
        self.assertIn('data-testid="part-code-prefix"', source,
                      'سه حرف اول باید چیپ قفل داشته باشد')
        self.assertIn('data-testid="part-code-digits"', source,
                      'نه رقم باید کادر تایپ داشته باشد')
        self.assertIn('maxLength={PART_CODE_DIGITS}', source,
                      'کادر رقم‌ها باید حداکثر ۹ رقم بپذیرد')
        self.assertNotIn('type="text"\n                dir="ltr"\n                maxLength={PART_CODE_DIGITS}\n                data-testid="part-code-prefix"',
                         source, 'پیشوند نباید کادر تایپ باشد')
        self.assertIn('${lockedPrefix}${digits}', source,
                      'کد نهایی باید از پیشوند قفل + رقم‌های کاربر ساخته شود')
        self.assertIn('part-code-legacy', source,
                      'کد قدیمی خارج از قالب باید فقط‌خواندنی بماند')

    def test_entry_form_uses_code_editor_and_searchable_address_vendor(self):
        page = self.read('static', 'js', 'entry', 'page.jsx')
        self.assertIn('<window.PartCodeEditor', page,
                      'فرم ورود/ویرایش باید از کادر کد تازه استفاده کند')
        self.assertIn('handleChange(\'part_code\'', page,
                      'تغییر رقم‌ها باید در فرم ذخیره شود')
        self.assertIn("SearchableDropdown label={getLabel('location'", page,
                      'آدرس نگهداری باید جست‌وجوپذیر باشد')
        self.assertIn('SearchableDropdown label="نام فروشنده *"', page,
                      'نام فروشنده باید جست‌وجوپذیر باشد')

    def test_logic_validates_digits_and_previews_full_code(self):
        logic = self.read('static', 'js', 'entry', 'logic.js')
        editor = self.read('static', 'js', 'entry', 'code-editor.js')
        self.assertIn('newErrors.part_code = true', logic,
                      'رقم‌های ناقص باید پیش از ارسال گرفته شوند')
        self.assertIn('newErrors.part_code ? window.PART_CODE_ERROR', logic,
                      'پیام خطای کد باید مستقل از پیام ستاره‌دارها باشد')
        self.assertIn('window.partCodePreview', logic,
                      'پیش‌نمایش کد باید از ماژول کد بیاید تا این فایل زیر سقف خط بماند')
        self.assertIn('const FULL_CODE = /^([\\s\\S]{3})?([0-9]{9})$/;', editor,
                      'پیش‌نمایش کد باید ۹ رقم تنها را با پیشوند کامل کند')
        self.assertIn('const digits = FULL_CODE.exec(raw);', editor,
                      'پیش‌نمایش کد باید از همان الگوی مشترک استفاده کند')
        self.assertIn('isPartCodeValid', editor,
                      'اعتبارسنجی رقم‌ها باید در ماژول کد باشد')

    def test_deleting_one_digit_keeps_the_box_editable(self):
        """ایراد ۰.۲۰۱: با پاک کردن یک رقم، کد «نامتعارف» حساب می‌شد و کادر قفل می‌شد."""
        script = r"""
        const assert = require('assert');
        const fs = require('fs');
        const vm = require('vm');
        const context = { window: {}, React: {} };
        vm.createContext(context);
        vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), context);
        const split = context.window.splitPartCode;
        const full = split('CAP000000068');
        assert.strictEqual(full.standard, true);
        assert.strictEqual(full.letters, 'CAP');
        assert.strictEqual(full.digits, '000000068');
        // همان چیزی که با پاک کردن یک رقم در کادر ذخیره می‌شود
        const partial = split('CAP00000006');
        assert.strictEqual(partial.standard, true, 'حذف یک رقم نباید کادر را قفل کند');
        assert.strictEqual(partial.digits, '00000006');
        assert.strictEqual(split('CAP').standard, true, 'خالی کردن همهٔ رقم‌ها هم باید مجاز باشد');
        assert.strictEqual(split('CAP').digits, '');
        assert.strictEqual(split('000000068').standard, true);
        const legacy = split('OLD1');
        assert.strictEqual(legacy.standard, true, 'سه حرف + رقم هم قابل ویرایش است');
        assert.strictEqual(split('OLD-1x').standard, false, 'کد نامتعارف باید خواندنی بماند');
        """
        compiled = ROOT.joinpath('static', 'compiled', 'entry', 'code-editor.js')
        result = subprocess.run(('node', '-e', script, str(compiled)),
                                capture_output=True, text=True, timeout=20)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_new_script_is_loaded_before_page_and_offline_ready(self):
        html = self.read('index.html')
        self.assertIn('/static/js/entry/code-editor.js', html,
                      'فایل تازه باید در index.html لود شود')
        self.assertLess(html.index('entry/code-editor.js'), html.index('entry/page.jsx'),
                        'کادر کد باید قبل از صفحهٔ ورود لود شود')
        assets = self.read('requirements', 'offline-assets.txt')
        self.assertIn('static/compiled/entry/code-editor.js', assets,
                      'خروجی پیش‌کامپایل باید در فهرست دارایی‌های آفلاین باشد')
        compiled = self.read('static', 'compiled', 'entry', 'code-editor.js')
        self.assertIn('part-code-digits', compiled,
                      'خروجی precompiled باید بازسازی شود (node installer/build_jsx.js)')


if __name__ == '__main__':
    unittest.main()
