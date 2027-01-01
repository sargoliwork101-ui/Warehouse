# -*- coding: utf-8 -*-
"""آزمون صفحه‌بندی و فیلتر واقعی در سمت SQL برای GET /api/parts (قانون ۲ و ۶)."""
import json
import sys
import unittest
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT / "Tester") not in sys.path:
    sys.path.insert(0, str(ROOT / "Tester"))

from test_integration_flows import FlowBase  # noqa: E402


class PartsSqlPaginationTest(FlowBase):
    def _seed_many(self, count: int = 150):
        cats = [("Resistor", "RES", "10k"), ("Capacitor", "CAP", "100nF"), ("IC", "ICC", "LM358")]
        for idx in range(1, count + 1):
            ctype, prefix, val = cats[(idx - 1) % 3]
            self.db.raw.execute(
                """INSERT INTO parts (val, quantity, toman_price, type, part_code, min_quantity, package,
                                      storage_location, vendor_name, watt, tolerance, tech, part_description)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    f"{val}-{idx}",
                    10,
                    1000 + idx,
                    ctype,
                    f"{prefix}{idx:09d}",
                    1,
                    "0805" if idx % 2 == 0 else "0603",
                    f"کشوی A{(idx % 3) + 1}",
                    "الکتروآریا" if idx % 2 == 0 else "آلفا",
                    "1/4W",
                    "1%",
                    "Thick Film" if ctype == "Resistor" else "SMD",
                    "توضیح ویژه ۵۰%" if idx == 42 else f"note-{idx}",
                ),
            )
        self.db.commit()

    def _paged(self, **params):
        params.setdefault("paged", "1")
        return self.get("/api/parts?" + urlencode(params))

    def test_legacy_unpaged_call_still_returns_full_list(self):
        self._seed_many(120)
        res = self.get("/api/parts")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIsInstance(data, list)
        self.assertEqual(len(data), 120)

    def test_paged_returns_100_then_remaining_without_overlap(self):
        self._seed_many(150)
        p1 = self._paged(limit=100, offset=0)
        self.assertEqual(p1.status_code, 200)
        b1 = p1.get_json()
        self.assertIsInstance(b1, dict)
        self.assertEqual(len(b1["items"]), 100)
        self.assertEqual(b1["total"], 150)
        self.assertEqual(b1["total_all"], 150)
        self.assertEqual(b1["limit"], 100)
        self.assertEqual(b1["offset"], 0)
        self.assertTrue(b1["has_more"])

        p2 = self._paged(limit=100, offset=100)
        self.assertEqual(p2.status_code, 200)
        b2 = p2.get_json()
        self.assertEqual(len(b2["items"]), 50)
        self.assertEqual(b2["total"], 150)
        self.assertFalse(b2["has_more"])

        ids1 = [r["id"] for r in b1["items"]]
        ids2 = [r["id"] for r in b2["items"]]
        self.assertEqual(set(ids1) & set(ids2), set())
        self.assertEqual(ids1 + ids2, sorted(ids1 + ids2, reverse=True))

    def test_sql_filters_tokens_parentheses_persian_digits_and_legacy_filters(self):
        self._seed_many(150)
        self.db.raw.execute(
            """INSERT INTO parts (val, quantity, toman_price, type, part_code, min_quantity, package)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            ("۱۰k فارسی", 5, 2500, "Resistor", "RES999999999", 1, "0805"),
        )
        self.db.commit()
        tokens = [
            {"type": "("},
            {"type": "condition", "field": "category", "value": "Capacitor"},
            {"type": "OR"},
            {"type": "condition", "field": "category", "value": "IC"},
            {"type": ")"},
            {"type": "AND"},
            {"type": "condition", "field": "package", "value": "0805"},
        ]
        res = self._paged(limit=100, offset=0, tokens=json.dumps(tokens))
        self.assertEqual(res.status_code, 200)
        body = res.get_json()
        self.assertEqual(body["total_all"], 151)
        self.assertGreater(body["total"], 0)
        self.assertLess(body["total"], 151)
        for row in body["items"]:
            self.assertIn(row["type"], ("Capacitor", "IC"))
            self.assertEqual(row["package"], "0805")

        # ارقام فارسی/انگلیسی باید هر دو در SQL معادل باشند (۱۰k ↔ 10k)
        fa_res = self._paged(tokens=json.dumps([{"type": "condition", "field": "name", "value": "10k"}]))
        self.assertEqual(fa_res.status_code, 200)
        self.assertTrue(any(r["part_code"] == "RES999999999" for r in fa_res.get_json()["items"]))
        en_res = self._paged(tokens=json.dumps([{"type": "condition", "field": "name", "value": "۱۰k"}]))
        self.assertEqual(en_res.status_code, 200)
        self.assertTrue(any(r["part_code"] == "RES000000001" for r in en_res.get_json()["items"]))

        # فیلتر ستونی قدیمی code و specs
        code_res = self._paged(code="CAP000000002")
        self.assertEqual(code_res.status_code, 200)
        self.assertEqual([r["part_code"] for r in code_res.get_json()["items"]], ["CAP000000002"])

        # فیلتر مستقل ستون دسته، همراه با فیلتر کد، روی ستون type اعمال می‌شود.
        category_res = self._paged(category="Capacitor")
        self.assertEqual(category_res.status_code, 200)
        self.assertGreater(category_res.get_json()["total"], 0)
        for row in category_res.get_json()["items"]:
            self.assertEqual(row["type"], "Capacitor")
        # شمارش و صفحهٔ بعدی هم با همان predicate SQL محدود می‌شوند، نه فقط ردیف‌های بارگذاری‌شده.
        category_page = self._paged(category="Capacitor", limit=1, offset=1)
        self.assertEqual(category_page.status_code, 200)
        self.assertEqual(category_page.get_json()["total"], 50)
        self.assertEqual(len(category_page.get_json()["items"]), 1)
        self.assertEqual(category_page.get_json()["items"][0]["type"], "Capacitor")
        self.assertTrue(category_page.get_json()["has_more"])
        combined_res = self._paged(category="Capacitor", code="CAP000000002")
        self.assertEqual(combined_res.status_code, 200)
        self.assertEqual([r["part_code"] for r in combined_res.get_json()["items"]], ["CAP000000002"])

        specs_res = self._paged(specs=json.dumps([{"value": "LM358 0603", "logic": "AND"}]))
        self.assertEqual(specs_res.status_code, 200)
        self.assertGreater(specs_res.get_json()["total"], 0)
        for row in specs_res.get_json()["items"]:
            self.assertIn("LM358", row["val"])
            self.assertEqual(row["package"], "0603")

        # کاراکترهای wildcard در LIKE نباید کل جدول را برگردانند
        pct_res = self._paged(tokens=json.dumps([{"type": "condition", "field": "description", "value": "50%"}]))
        self.assertEqual(pct_res.status_code, 200)
        self.assertEqual(pct_res.get_json()["total"], 1)

    def test_sql_validation_rejects_bad_params_and_injection(self):
        self._seed_many(10)
        self.assertEqual(self._paged(limit="abc").status_code, 400)
        self.assertEqual(self._paged(offset="-5").status_code, 400)
        self.assertEqual(self._paged(tokens="not-json").status_code, 400)
        self.assertEqual(
            self._paged(tokens=json.dumps([{"type": "condition", "field": "id; DROP TABLE parts", "value": "1"}])).status_code,
            400,
        )
        self.assertEqual(
            self._paged(tokens=json.dumps([{"type": "("}])).status_code,
            400,
        )
        inj = self._paged(code="' OR '1'='1")
        self.assertEqual(inj.status_code, 200)
        self.assertEqual(inj.get_json()["total"], 0)

    def test_offline_setup_ships_parts_query_module(self):
        setup_src = (ROOT / "offline_setup.py").read_text(encoding="utf-8")
        self.assertIn("server/core/parts_query.py", setup_src)


if __name__ == "__main__":
    unittest.main()
