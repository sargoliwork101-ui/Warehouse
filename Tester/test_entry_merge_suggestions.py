# -*- coding: utf-8 -*-
"""
@file  Tester/test_entry_merge_suggestions.py
@brief ۰.۱۸۰ — «پیشنهاد ادغام» زندهٔ فرم ثبت قطعه: جستجوی «برابری دقیق» در سرور روی
       خانه‌های پرشده (بدون LIKE و بدون سقف ۵۰) تا با پر شدن هر خانه، لیست دقیق‌تر شود.

قاعدهٔ تأییدشدهٔ صاحب پروژه: «با پر شدن دونه به دونش جستجو کنی و هر بار لیست ادغام را
آپدیت کنی» و «سمت سرور انجام شود که نمایشگر کند نشود و در لیست‌های طولانی درست کار کند».

این فایل سه لایه را قفل می‌کند:
  ۱. تجزیهٔ امن پارامتر `exact` (فهرست مجاز ستون‌ها، مقدار خالی = شرط نشده، خطای ۴۰۰).
  ۲. ساخت WHERE با برابری دقیق و پارامترهای امن (هیچ LIKE و هیچ رشتهٔ کاربر در SQL).
  ۳. رفتار واقعی `GET /api/parts?exact=...` روی سرور تست: با هر خانهٔ تازه لیست باریک‌تر
     می‌شود، «122k» با «22k» قاطی نمی‌شود و سقف صفحه/شمارش درست کار می‌کند.
"""
import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT / "Tester") not in sys.path:
    sys.path.insert(0, str(ROOT / "Tester"))
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from test_integration_flows import FlowBase  # noqa: E402
from server.core.parts_query import (  # noqa: E402
    EXACT_COLUMNS,
    build_parts_where,
    matches_exact,
    parse_exact_conditions,
)

UI_SCRIPT = ROOT / "Tester" / "ui_entry_merge_suggestions.js"
ROUTES_SOURCE = ROOT / "server" / "routes" / "routes_parts.py"


class ExactConditionParserTest(unittest.TestCase):
    """تجزیهٔ پارامتر `exact`: فقط ستون‌های مجاز، فقط مقدار پرشده."""

    def test_accepts_whitelisted_columns(self):
        parsed = parse_exact_conditions(json.dumps({"type": "Resistor", "val": "22k", "watt": "1W"}))
        self.assertEqual(parsed, {"val": "22k", "watt": "1W", "type": "Resistor"})

    def test_empty_values_mean_not_filled_yet(self):
        parsed = parse_exact_conditions(json.dumps({"type": "Resistor", "watt": "  ", "package": ""}))
        self.assertEqual(parsed, {"type": "Resistor"},
                         "خانهٔ خالی نباید شرط شود؛ وگرنه لیست پله‌پله باریک نمی‌شود")

    def test_rejects_unknown_column(self):
        with self.assertRaises(ValueError):
            parse_exact_conditions(json.dumps({"type": "Resistor", "quantity": "5"}))

    def test_rejects_request_without_any_filled_condition(self):
        with self.assertRaises(ValueError):
            parse_exact_conditions(json.dumps({"type": "", "watt": " "}))

    def test_rejects_non_object_payload(self):
        with self.assertRaises(ValueError):
            parse_exact_conditions(json.dumps(["type", "Resistor"]))
        with self.assertRaises(ValueError):
            parse_exact_conditions("not-json")

    def test_rejects_oversized_or_structured_value(self):
        with self.assertRaises(ValueError):
            parse_exact_conditions(json.dumps({"val": "x" * 261}))
        with self.assertRaises(ValueError):
            parse_exact_conditions(json.dumps({"val": ["22k"]}))

    def test_returns_empty_dict_for_absent_parameter(self):
        self.assertEqual(parse_exact_conditions(None), {})
        self.assertEqual(parse_exact_conditions("   "), {})


class ExactWhereBuilderTest(unittest.TestCase):
    """WHERE ساخته‌شده: برابری دقیق، پارامتری، بدون LIKE."""

    def test_uses_equality_not_like(self):
        sql, params = build_parts_where(exact_raw=json.dumps({"type": "Resistor", "watt": "1W"}))
        self.assertIn("type = %s", sql)
        self.assertIn("watt = %s", sql)
        self.assertNotIn("LIKE", sql.upper(),
                         "جستجوی «شبیه» برای ادغام غلط است؛ باید برابری دقیق باشد")
        self.assertEqual(sorted(params), sorted(["Resistor", "1W"]))
        self.assertNotIn("Resistor", sql, "مقدار کاربر هرگز نباید داخل رشتهٔ SQL برود")

    def test_column_order_is_stable(self):
        sql, params = build_parts_where(exact_raw=json.dumps({"watt": "1W", "val": "22k"}))
        self.assertEqual(list(params), ["22k", "1W"],
                         f"ترتیب پارامترها باید از فهرست مجاز {EXACT_COLUMNS} پیروی کند: {sql}")

    def test_wildcards_stay_literal(self):
        sql, params = build_parts_where(exact_raw=json.dumps({"val": "50%_x"}))
        self.assertNotIn("50%_x", sql)
        self.assertEqual(params, ["50%_x"])

    def test_combines_with_existing_filters(self):
        sql, params = build_parts_where(code_raw="RES", exact_raw=json.dumps({"type": "Resistor"}))
        self.assertIn("part_code", sql)
        self.assertIn("type = %s", sql)
        self.assertIn(" AND ", sql)


class MatchesExactTest(unittest.TestCase):
    """تأیید نهایی در پایتون: همان مقایسهٔ خامِ مسیر ذخیره (حرف بزرگ/کوچک و فاصله مهم است)."""

    def test_exact_equality_passes(self):
        self.assertTrue(matches_exact({"val": "22k", "watt": "1W"}, {"val": "22k", "watt": "1W"}))

    def test_case_and_space_differences_are_not_equal(self):
        self.assertFalse(matches_exact({"val": "22K"}, {"val": "22k"}))
        self.assertFalse(matches_exact({"val": "22k "}, {"val": "22k"}),
                         "ذخیره هم این دو را یکی نمی‌داند؛ لیست نباید بگوید یکسان است")

    def test_empty_database_cell_is_not_equal_to_filled_form(self):
        self.assertFalse(matches_exact({"watt": None}, {"watt": "1W"}),
                         "خانهٔ خالی در دیتابیس با خانهٔ پرشدهٔ فرم یکسان نیست")

    def test_missing_column_in_row_is_treated_as_empty(self):
        self.assertFalse(matches_exact({}, {"type": "Resistor"}))


class PartsExactFilterApiTest(FlowBase):
    """رفتار واقعی GET /api/parts با پارامتر exact (قانون ۶: ورودی اعتبارسنجی می‌شود)."""

    def _seed(self, val, type_="Resistor", watt="1W", pkg="0805", tech="Thin", location="کشوی A1",
              tol="1%", code=None, description=""):
        self.db.raw.execute(
            """INSERT INTO parts (val, quantity, toman_price, type, part_code, min_quantity, package,
                                  storage_location, vendor_name, watt, tolerance, tech, part_description)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (val, 10, 1000, type_, code or f"PRT{abs(hash((val, watt))) % 10 ** 9:09d}", 1, pkg,
             location, "فروشنده", watt, tol, tech, description),
        )
        self.db.commit()

    def _exact(self, **spec):
        params = {"paged": "1", "limit": "20", "offset": "0", "include_counts": "0",
                  "exact": json.dumps(spec, ensure_ascii=False)}
        return self.get("/api/parts?" + urlencode(params))

    def _ids(self, response):
        self.assertEqual(response.status_code, 200, response.get_data(as_text=True))
        return [row["id"] for row in response.get_json()["items"]]

    def test_each_filled_cell_narrows_the_list(self):
        self._seed("22k", watt="1W", pkg="0805", location="کشوی A1")
        self._seed("22k", watt="2W", pkg="0805", location="کشوی A1")
        self._seed("22k", watt="1W", pkg="0603", location="کشوی A2")
        self._seed("33k", watt="1W", pkg="0805", location="کشوی A1")

        step1 = self._ids(self._exact(type="Resistor", val="22k"))
        self.assertEqual(len(step1), 3, "با دسته+مقدار باید هر سه هم‌نام بمانند")

        step2 = self._ids(self._exact(type="Resistor", val="22k", watt="1W"))
        self.assertEqual(len(step2), 2, "پر شدن توان باید لیست را باریک کند")

        step3 = self._ids(self._exact(type="Resistor", val="22k", watt="1W", package="0805"))
        self.assertEqual(len(step3), 1, "پر شدن پکیج باید لیست را باریک کند")

        step4 = self._ids(self._exact(type="Resistor", val="22k", watt="1W", package="0805",
                                     storage_location="کشوی A1", tolerance="1%"))
        self.assertEqual(step4, step3, "خانه‌های برابر نباید ردیف را حذف کنند")

    def test_exact_does_not_mix_name_prefixes(self):
        self._seed("22k")
        self._seed("122k")
        self._seed("222k")
        ids = self._ids(self._exact(type="Resistor", val="22k"))
        self.assertEqual(len(ids), 1, "LIKE قدیمی «122k» را هم می‌آورد؛ برابری دقیق نباید")

    def test_empty_database_cell_never_matches_filled_form(self):
        self._seed("22k", watt="")
        ids = self._ids(self._exact(type="Resistor", val="22k", watt="1W"))
        self.assertEqual(ids, [], "قطعهٔ بدون توان نباید با فرمِ دارای توان یکسان حساب شود")

    def test_unknown_column_is_rejected_with_400(self):
        res = self._exact(type="Resistor", quantity="5")
        self.assertEqual(res.status_code, 400)
        self.assertIn("error", res.get_json())

    def test_empty_condition_is_rejected_with_400(self):
        res = self.get("/api/parts?paged=1&exact=" + urlencode({"": ""}))
        self.assertEqual(res.status_code, 400)

    def test_limit_and_has_more_respect_the_filter(self):
        for index in range(25):
            self._seed("22k", watt="1W", code=f"RES{index:09d}")
        params = {"paged": "1", "limit": "20", "offset": "0", "include_counts": "0",
                  "exact": json.dumps({"type": "Resistor", "val": "22k"})}
        body = self.get("/api/parts?" + urlencode(params)).get_json()
        self.assertEqual(len(body["items"]), 20)
        self.assertTrue(body["has_more"], "بیش از ۲۰ کاندید باید has_more بدهد تا رابط لیست بلند نکشد")
        self.assertIsNotNone(body["next_cursor"])
        self.assertIsNone(body["total"], "include_counts=0 یعنی هیچ COUNT گرانی در هر تایپ اجرا نشود")

    def test_route_double_checks_rows_in_python(self):
        source = ROUTES_SOURCE.read_text(encoding="utf-8")
        self.assertIn("matches_exact(", source,
                      "کولیشن MySQL (حرف بزرگ/کوچک) نباید لیست را از مسیر ذخیره جدا کند")


class TypeValIndexMigrationTest(FlowBase):
    """مهاجرت افزودنیِ ایندکس (type, val) برای سریع‌ماندنِ جستجوی «برابری دقیق»."""

    def test_migration_creates_type_val_index_idempotently(self):
        from server.core.db_migrations import run_migrations

        applied = run_migrations(self.db, is_mysql=False)
        self.assertIn("004_parts_type_val_index", applied, "مهاجرت ایندکس جدید ثبت نشد")
        names = [row[1] for row in self.db.raw.execute("PRAGMA index_list(parts)").fetchall()]
        self.assertIn("idx_parts_type_val", names,
                      "ایندکس ترکیبی دسته+مقدار ساخته نشد؛ با کتابخانهٔ بزرگ کند می‌شود")
        self.assertEqual(run_migrations(self.db, is_mysql=False), [],
                         "اجرای دوبارهٔ مهاجرت‌ها نباید چیزی اعمال کند")


@unittest.skipIf(shutil.which("node") is None, "Node.js نصب نیست")
class MergeSuggestionsBrowserTest(unittest.TestCase):
    """آزمون واقعی jsdom: لیست با پر شدن هر خانه دقیق‌تر می‌شود و دکمهٔ ادغام تا آماده‌شدن خاموش است."""

    def test_live_list_narrows_and_never_offers_a_wrong_part(self):
        from flask_test_server import TestServer
        if not (ROOT / "node_modules" / "jsdom").is_dir():
            self.skipTest("jsdom نصب نیست (npm install --no-save jsdom)")
        server = TestServer().start()
        try:
            proc = subprocess.run(
                ["node", str(UI_SCRIPT), server.url],
                cwd=str(ROOT), capture_output=True, text=True, timeout=300,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
            self.assertIn("ui_entry_merge_suggestions OK", proc.stdout)
        finally:
            server.stop()


if __name__ == "__main__":
    unittest.main()
