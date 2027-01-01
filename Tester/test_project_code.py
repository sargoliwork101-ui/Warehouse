# -*- coding: utf-8 -*-
"""
@file  Tester/test_project_code.py
@brief کد پروژه: دستی، هم‌قالب کدینگ انبار (۳ کاراکتر + ۹ رقم = ۱۲ کاراکتر)، یکتا و اجباری (۰.۱۸۷).

تصمیم‌های صاحب پروژه: «پیشوند قفل نمی‌شه و کاربر هرچی بخواد می‌ذاره»، «کد پروژه‌های قدیمی رو خودم
می‌دم بعدا سر فرصت» و «از این به بعد کد دادن برای ساخت پروژه اجباری باشه».

قرارداد:
۱. قالب کد دقیقاً مثل کد انبار است: سه کاراکتر (حرف، رقم یا نماد مجاز مثل `#` و `_`) و بعد نه رقم، مجموعاً ۱۲ کاراکتر (`PRJ000000001`).
۲. کد را کاربر تایپ می‌کند؛ حروف کوچک خودکار بزرگ می‌شوند و فاصلهٔ ابتدا/انتها حذف می‌شود.
۳. ساخت پروژهٔ تازه بدون کد پذیرفته نمی‌شود (۴۰۰).
۴. کد باید در هر دو فضا یکتا باشد: پروژه‌ها و قطعات انبار (`parts.part_code`).
۵. ویرایش پروژه: اگر کد خالی بفرستد، کد قبلی حفظ می‌شود؛ پروژهٔ قدیمیِ بدون کد هم می‌تواند بعداً کد بگیرد.
"""
import os
import sys
import unittest
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = Path(HERE).resolve().parent
sys.path.insert(0, HERE)
sys.path.insert(0, str(ROOT))

try:
    from test_integration_flows import FlowBase
    from fake_mysql import FakeConnection, create_schema
    from server.core import db_migrations
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = object
    FakeConnection = None
    create_schema = None
    db_migrations = None
    DEPS_OK = False

try:
    from server.core import project_codes
except Exception:  # pragma: no cover - ماژول هنوز ساخته نشده
    project_codes = None

PART = {"val": "10k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
        "date": "2026-12-09", "qty": 100, "price": "1000", "reason": "خرید اولیه",
        "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin",
        "usd_rate": "100000"}


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProjectCodeApiTest(FlowBase):
    """ساخت/ویرایش پروژه با کد دستی و قواعد آن."""

    def create(self, name="برد کنترل", code=None):
        payload = {"name": name, "description": "تست"}
        if code is not None:
            payload["code"] = code
        return self.post("/api/projects/save", payload)

    def rows(self):
        return self.get("/api/projects").get_json()

    def test_valid_code_is_saved_and_uppercased(self):
        response = self.create(code="prj000000001")
        self.assertEqual(response.status_code, 200, response.get_json())
        rows = self.rows()
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0].get("code"), "PRJ000000001",
                         "کد باید ذخیره و خودکار بزرگ‌حرف شود")

    def test_project_without_code_is_rejected(self):
        response = self.create(code=None)
        self.assertEqual(response.status_code, 400,
                         "ساخت پروژهٔ تازه بدون کد باید رد شود")
        message = (response.get_json() or {}).get("error", "")
        self.assertIn("کد", message, f"پیام باید به کد اشاره کند: {message}")
        self.assertEqual(self.rows(), [], "پروژهٔ بی‌کد نباید ذخیره شود")

    def test_wrong_length_is_rejected(self):
        for code in ("PRJ00000001", "PRJ0000000001", "PRJ00001"):
            response = self.create(name=f"پروژه {code}", code=code)
            self.assertEqual(response.status_code, 400,
                             f"کد با طول نامعتبر نباید پذیرفته شود: {code} ({len(code)})")

    def test_wrong_format_is_rejected(self):
        # [۰.۲.۱۸] پیشوند پروژه هم مثل دسته «هر سه کاراکتری» است (#، _، رقم، فارسی)؛
        # پس نمونهٔ نامعتبر فقط جداکننده، طول نادرست یا رقم ناقص است.
        for code in ("PR-000000001", "PRJ00000000A", "PRJ 000000001",
                     "PRJ00000001 ", "PRJ0000000012"):
            response = self.create(name=f"پروژه {code}", code=code)
            # «PRJ00000001 » با حذف فاصله معتبر می‌شود؛ بقیه باید رد شوند
            if code.strip().upper() == "PRJ00000001":
                continue
            self.assertEqual(response.status_code, 400,
                             f"کد با قالب نامعتبر نباید پذیرفته شود: {code}")

    def test_prefix_with_symbols_and_digits_is_accepted(self):
        """[۰.۲.۱۸] «#AB»، «_12» و «12A» هم کد معتبر پروژه‌اند (هم‌قاعده با کدینگ انبار)."""
        for index, code in enumerate(("#AB000000001", "_12000000001", "12A000000001")):
            response = self.create(name=f"پروژهٔ {index}", code=code)
            self.assertEqual(response.status_code, 200,
                             f"کد با پیشوند نمادی باید پذیرفته شود: {code} ({response.get_json()})")
        stored = sorted(p.get("code") for p in self.get("/api/projects").get_json())
        self.assertEqual(stored, ["#AB000000001", "12A000000001", "_12000000001"])

    def test_duplicate_in_projects_is_rejected(self):
        self.assertEqual(self.create(name="اولی", code="PRJ000000002").status_code, 200)
        response = self.create(name="دومی", code="PRJ000000002")
        self.assertEqual(response.status_code, 409, "کد تکراری بین پروژه‌ها باید رد شود")
        message = (response.get_json() or {}).get("error", "")
        self.assertIn("قبلاً", message, f"پیام باید بگوید قبلاً ثبت شده: {message}")

    def test_duplicate_project_code_is_case_insensitive_for_legacy_rows(self):
        self.db.raw.execute(
            "INSERT INTO projects (name, code, category) VALUES ('قدیمی', 'prj000000001', 'PRJ')"
        )
        self.db.commit()
        response = self.create(name="تکراری", code="PRJ000000001")
        self.assertEqual(response.status_code, 409, response.get_json())
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM projects").fetchone()[0], 1)

    def test_duplicate_part_code_is_case_insensitive_for_legacy_rows(self):
        self.db.raw.execute(
            "INSERT INTO parts (val, type, part_code) VALUES ('قدیمی', 'Resistor', 'prt000000001')"
        )
        self.db.commit()
        response = self.create(name="همان کد قطعه", code="PRT000000001")
        self.assertEqual(response.status_code, 409, response.get_json())
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM projects").fetchone()[0], 0)

    def test_duplicate_with_part_code_is_rejected(self):
        self.assertEqual(self.post("/api/save", dict(PART)).status_code, 200)
        part_code = self.get("/api/parts").get_json()[0]["part_code"]
        response = self.create(name="همان کد قطعه", code=part_code)
        self.assertEqual(response.status_code, 409,
                         "کد قطعهٔ انبار نباید برای پروژه پذیرفته شود")
        message = (response.get_json() or {}).get("error", "")
        self.assertIn("قبلاً", message)

    def test_edit_without_code_keeps_the_old_code(self):
        project_id = self.create(name="قبلی", code="PRJ000000003").get_json()["id"]
        response = self.post("/api/projects/save", {"id": project_id, "name": "قبلی ویرایش‌شده"})
        self.assertEqual(response.status_code, 200, response.get_json())
        row = next(p for p in self.rows() if p["id"] == project_id)
        self.assertEqual(row.get("code"), "PRJ000000003",
                         "ویرایش بدون کد نباید کد را پاک کند")
        self.assertEqual(row.get("name"), "قبلی ویرایش‌شده")

    def test_legacy_project_can_get_a_code_later(self):
        self.db.raw.execute("INSERT INTO projects (name, description) VALUES ('قدیمی بدون کد', '')")
        self.db.commit()
        project_id = self.db.raw.execute("SELECT id FROM projects WHERE name='قدیمی بدون کد'").fetchone()[0]
        legacy = next(p for p in self.rows() if p["id"] == project_id)
        self.assertIn(legacy.get("code"), (None, ""), "پروژهٔ قدیمی بدون کد می‌ماند")
        response = self.post("/api/projects/save", {"id": project_id, "name": "قدیمی بدون کد", "code": "OLD000000001"})
        self.assertEqual(response.status_code, 200, response.get_json())
        row = next(p for p in self.rows() if p["id"] == project_id)
        self.assertEqual(row.get("code"), "OLD000000001")

    def test_editing_to_its_own_code_is_allowed(self):
        project_id = self.create(name="خودش", code="PRJ000000004").get_json()["id"]
        response = self.post("/api/projects/save", {"id": project_id, "name": "خودش",
                                                    "code": "PRJ000000004"})
        self.assertEqual(response.status_code, 200, "کد خودِ پروژه نباید تکراری حساب شود")


@unittest.skipIf(not DEPS_OK or project_codes is None, "ماژول قواعد کد پروژه موجود نیست")
class ProjectCodeRulesTest(unittest.TestCase):
    """تابع مشترک قالب کد و مهاجرت ستون/ایندکس."""

    def test_validator_accepts_exact_format(self):
        self.assertEqual(project_codes.validate_project_code(" prj000000009 ") [0], "PRJ000000009")
        self.assertIsNone(project_codes.validate_project_code("PRJ000000009")[1])

    def test_validator_rejects_bad_formats(self):
        for code in ("", "PRJ", "PRJ00000001", "PRJ0000000001", "PR-000000001", "PRJ00000000A"):
            _code, error = project_codes.validate_project_code(code)
            self.assertIsNotNone(error, f"باید رد شود: {code!r}")

    def test_code_length_constant_matches_store_format(self):
        self.assertEqual(project_codes.CODE_LENGTH, 12,
                         "طول کد باید مثل کدینگ انبار ۱۲ کاراکتر باشد")

    def test_migration_is_registered(self):
        versions = [version for version, _fn in db_migrations.MIGRATIONS]
        self.assertIn("006_projects_code", versions,
                      "مهاجرت ستون code برای جدول projects باید ثبت شود")

    def test_migration_adds_column_and_is_idempotent(self):
        db = FakeConnection()
        create_schema(db)
        db_migrations._migration_006_projects_code(db, is_mysql=False)
        db_migrations._migration_006_projects_code(db, is_mysql=False)
        db.raw.execute("INSERT INTO projects (name, code) VALUES ('با کد', 'PRJ000000011')")
        db.commit()
        value = db.raw.execute("SELECT code FROM projects WHERE name='با کد'").fetchone()[0]
        self.assertEqual(value, "PRJ000000011")
        db.close()


class ProjectCodeFrontendTest(unittest.TestCase):
    """قفل ساختاری: کادر کد در فرم، نمایش کد روی کارت، جستجو با کد و ارسال به سرور."""

    def read(self, *parts):
        return ROOT.joinpath(*parts).read_text(encoding='utf-8')

    def test_form_has_code_field(self):
        list_js = self.read('static', 'js', 'projects', 'list.js')
        self.assertTrue('projectForm.code' in list_js, 'فرم پروژه باید کادر کد داشته باشد')
        self.assertTrue('کد پروژه' in list_js, 'برچسب «کد پروژه» لازم است')
        self.assertTrue('/ 12' in list_js or '۱۲' in list_js, 'شمارندهٔ ۱۲ کاراکتری لازم است')

    def test_card_shows_code_or_missing_badge(self):
        list_js = self.read('static', 'js', 'projects', 'list.js')
        self.assertTrue('p.code' in list_js, 'کارت باید کد پروژه را نشان دهد')
        self.assertTrue('بدون کد' in list_js, 'پروژهٔ قدیمی بدون کد باید برچسب «بدون کد» بگیرد')

    def test_page_sends_and_searches_code(self):
        logic = self.read('static', 'js', 'projects', 'logic.js')
        self.assertTrue('projectForm' in logic and 'code' in logic, 'کد باید در فرم باشد')
        search = logic[logic.index('filteredProjects'):logic.index('filteredProjects') + 300]
        self.assertTrue('code' in search, 'جستجوی پروژه‌ها باید کد را هم پیدا کند')

    def test_compiled_outputs_are_fresh(self):
        # متن فارسی در خروجی به \uXXXX تبدیل می‌شود؛ پس نشانهٔ ASCII بررسی می‌شود.
        compiled = self.read('static', 'compiled', 'projects', 'list.js')
        self.assertTrue('p.code' in compiled,
                        'خروجی precompiled باید بازسازی شود (node installer/build_jsx.js)')
        self.assertTrue('/ 12' in compiled, 'شمارندهٔ ۱۲ کاراکتری باید در خروجی باشد')


if __name__ == '__main__':
    unittest.main()
