# -*- coding: utf-8 -*-
"""
@file  Tester/test_part_code_live_check.py
@brief ۰.۲.۰۵ — بررسی زندهٔ کد قطعه حین تایپ (قرمز/سبز + توضیح کوچک زیر کادر).

درخواست صاحب پروژه: «کد هر قطعه یا محصول باید در حال تایپ بررسی بشه؛ اگر تعداد اعداد یا
تکراری بودن ایراد داشت زمینش قرمز بشه و زیر متنی برای توضیحش کوچیک نوشته بشه، اگر اوکی
بود سبز بشه».

قفل‌های این تست:
  ۱) اندپوینت `GET /api/parts/code-check` چهار حالت را درست گزارش می‌کند و هیچ چیزی ذخیره نمی‌کند.
  ۲) کد خودِ قطعه (در ویرایش) تکراری شمرده نمی‌شود و کد پروژه‌ها هم صاحب دارد.
  ۳) سمت صفحه: دیبانس، متن زیر کادر و رنگ سبز/قرمز وجود دارد و فایل پیش‌کامپایل هم همان است.
"""
import os
import re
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
    FlowBase = unittest.TestCase
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class PartCodeCheckApiTest(FlowBase):
    def setUp(self):
        super().setUp()
        # پیشوند دسته در تنظیمات قطعات (همان جایی که کاربر تب «دسته‌بندی‌ها» می‌بیند)
        import json
        config = dict(self.get("/api/settings/config").get_json() or {})
        resistor = dict(config.get("Resistor") or {})
        resistor["prefix"] = "RES"
        config["Resistor"] = resistor
        self.db.raw.execute("UPDATE app_config SET `value`=? WHERE `key`='component_config'",
                            (json.dumps(config),))
        self.db.commit()
        self.assertEqual(self.add_part(qty=10, price="1500").status_code, 200)
        self.part = self.get("/api/parts").get_json()[0]

    def check(self, code, part_id="", part_type="Resistor"):
        query = f"/api/parts/code-check?code={code}&type={part_type}&part_id={part_id}"
        response = self.get(query)
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()

    def test_empty_code_is_not_an_error(self):
        body = self.check("")
        self.assertEqual(body["status"], "empty")
        self.assertIn("خودش", body["message"])

    def test_short_code_is_invalid_with_explanation(self):
        body = self.check("RES0000007")
        self.assertEqual(body["status"], "invalid")
        self.assertIn("نه رقم", body["message"])

    def test_taken_code_reports_owner(self):
        body = self.check(self.part["part_code"])
        self.assertEqual(body["status"], "duplicate")
        self.assertIn("قبلاً", body["message"])

    def test_free_code_is_ok_and_returns_full_code(self):
        body = self.check("000000900")
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["code"], "RES000000900", "پیشوند دسته باید خودکار اضافه شود")

    def test_own_code_is_not_a_duplicate_while_editing(self):
        body = self.check(self.part["part_code"], part_id=self.part["id"])
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["code"], self.part["part_code"])

    def test_code_of_a_project_is_reported_as_taken(self):
        project_code = self.new_project_code()
        self.assertEqual(self.create_project("پروژهٔ کددار", code=project_code).status_code, 200)
        body = self.check(project_code[-9:])
        self.assertEqual(body["status"], "duplicate")

    def test_check_writes_nothing(self):
        before = len(self.get("/api/parts").get_json())
        self.check("000000901")
        self.check("000000902")
        self.assertEqual(len(self.get("/api/parts").get_json()), before,
                         "بررسی کد نباید قطعه‌ای بسازد")
        self.assertEqual(self.get("/api/parts").get_json()[0]["part_code"], self.part["part_code"])


class PartCodeLiveUiTest(unittest.TestCase):
    def read(self, *parts):
        return (ROOT / "static" / "js" / Path(*parts)).read_text(encoding="utf-8")

    def test_editor_has_live_hint_and_tone(self):
        source = self.read("entry", "code-editor.js")
        self.assertIn("partCodeLiveState", source)
        self.assertIn("data-testid=\"part-code-hint\"", source)
        self.assertIn("data-code-tone", source)
        self.assertIn("!border-emerald-500", source, "حالت آزاد باید سبز شود")
        self.assertIn("!border-red-500", source, "حالت ایراد باید قرمز شود")

    def test_uniqueness_is_checked_after_a_pause_not_on_every_keystroke(self):
        source = self.read("entry", "code-editor.js")
        self.assertIn("/parts/code-check", source)
        self.assertRegex(source, r"PART_CODE_CHECK_DELAY\s*=\s*\d{3}",
                         "بررسی یکتایی باید دیبانس داشته باشد تا هر رقم یک درخواست نفرستد")
        self.assertIn("clearTimeout", source)

    def test_local_rule_runs_before_any_network_call(self):
        source = self.read("entry", "code-editor.js")
        local_first = source.index("۹ رقم لازم است")
        fetch_at = source.index("/parts/code-check")
        self.assertLess(local_first, fetch_at, "تعداد رقم‌ها باید محلی سنجیده شود")

    def test_form_passes_part_id_and_type_to_the_editor(self):
        page = self.read("entry", "page.jsx")
        self.assertIn("partId={formData.id}", page)
        self.assertIn("partType={formData.type}", page)

    def test_compiled_editor_matches_source(self):
        compiled = (ROOT / "static" / "compiled" / "entry" / "code-editor.js").read_text(encoding="utf-8")
        self.assertIn("partCodeLiveState", compiled)
        self.assertIn("code-check", compiled)


if __name__ == "__main__":
    unittest.main()
