# -*- coding: utf-8 -*-
"""دسته‌ها و لیست‌های مستقل پروژه + قواعد پیشوند سراسری."""
import json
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
    DEPS_OK = True
except Exception:  # pragma: no cover
    FlowBase = object
    DEPS_OK = False


def category(prefix, **extra):
    value = {
        "label": prefix,
        "icon": "briefcase",
        "units": [], "paramOptions": [], "tolerances": [], "packages": [], "techs": [],
        "list5": [], "list6": [], "list7": [], "list8": [], "list9": [], "list10": [],
        "fields": {}, "priority": 0, "prefix": prefix,
    }
    value.update(extra)
    return value


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class ProjectCategoriesApiTest(FlowBase):
    def project_config(self):
        response = self.get("/api/settings/config?scope=projects")
        self.assertEqual(response.status_code, 200, response.get_json())
        return response.get_json()

    def save_project_config(self, value):
        return self.post("/api/settings/config", {"scope": "projects", "config": value})

    def component_config(self):
        return self.get("/api/settings/config").get_json()

    def write_component_config(self, value):
        self.db.raw.execute(
            "UPDATE app_config SET `value`=? WHERE `key`='component_config'",
            (json.dumps(value, ensure_ascii=False),),
        )
        self.db.commit()

    def test_default_prj_is_independent_from_part_categories(self):
        projects = self.project_config()
        self.assertIn("PRJ", projects)
        self.assertEqual(projects["PRJ"]["prefix"], "PRJ")
        self.assertIn("packages", projects["PRJ"])
        self.assertNotIn("PRJ", self.component_config())

    def test_existing_project_gets_default_category_and_attributes(self):
        self.db.raw.execute(
            "INSERT INTO projects (name, description, code) VALUES (?, ?, ?)",
            ("پروژهٔ قدیمی", "", "OLD000000123"),
        )
        self.db.commit()
        row = self.get("/api/projects").get_json()[0]
        self.assertEqual(row["category"], "PRJ")
        self.assertEqual(row["attributes"], {})

    def test_selected_category_supplies_prefix_and_attributes(self):
        config = self.project_config()
        config["BRD"] = category("BRD", packages=["A"], fields={"packages": {"required": True}})
        self.assertEqual(self.save_project_config(config).status_code, 200)
        response = self.post("/api/projects/save", {
            "name": "برد جدید", "category": "BRD", "code": "OLD000000123",
            "attributes": {"packages": "A"},
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(response.get_json()["code"], "BRD000000123")
        row = self.get("/api/projects").get_json()[0]
        self.assertEqual(row["category"], "BRD")
        self.assertEqual(row["attributes"], {"packages": "A"})

    def test_first_edit_corrects_old_prefix_and_preserves_nine_digits(self):
        self.db.raw.execute(
            "INSERT INTO projects (name, description, code, category) VALUES (?, '', ?, 'PRJ')",
            ("قدیمی", "OLD000000123"),
        )
        self.db.commit()
        project_id = self.db.raw.execute("SELECT id FROM projects").fetchone()[0]
        response = self.post("/api/projects/save", {
            "id": project_id, "name": "قدیمی ویرایش", "category": "PRJ", "code": "OLD000000123",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(response.get_json()["code"], "PRJ000000123")

        config = self.project_config()
        config["BRD"] = category("BRD")
        self.assertEqual(self.save_project_config(config).status_code, 200)
        response = self.post("/api/projects/save", {
            "id": project_id, "name": "قدیمی ویرایش", "category": "BRD",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(response.get_json()["code"], "BRD000000123")

    def test_hidden_required_field_does_not_block_project_save(self):
        config = self.project_config()
        config["BRD"] = category(
            "BRD", packages=["A"],
            fields={"packages": {"required": True, "visible": False}},
        )
        self.assertEqual(self.save_project_config(config).status_code, 200)
        response = self.post("/api/projects/save", {
            "name": "فیلد پنهان", "category": "BRD", "code": "OLD000000001",
            "attributes": {},
        })
        self.assertEqual(response.status_code, 200, response.get_json())

    def test_empty_project_config_uses_default_prj(self):
        self.db.raw.execute(
            "INSERT INTO app_config (`key`, `value`) VALUES ('project_config', '{}')"
        )
        self.db.commit()
        self.assertIn("PRJ", self.project_config())
        response = self.post("/api/projects/save", {
            "name": "دستهٔ پیش‌فرض", "category": "PRJ", "code": "PRJ000000001",
        })
        self.assertEqual(response.status_code, 200, response.get_json())

    def test_legacy_request_uses_remaining_category_when_prj_is_deleted(self):
        config = self.project_config()
        config.pop("PRJ")
        config["BRD"] = category("BRD")
        self.assertEqual(self.save_project_config(config).status_code, 200)
        response = self.post("/api/projects/save", {
            "name": "درخواست قدیمی", "code": "BRD000000001",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertEqual(response.get_json()["category"], "BRD")

    def test_required_project_list_is_enforced(self):
        config = self.project_config()
        config["BRD"] = category("BRD", packages=["A"], fields={"packages": {"required": True}})
        self.assertEqual(self.save_project_config(config).status_code, 200)
        response = self.post("/api/projects/save", {
            "name": "بدون پکیج", "category": "BRD", "code": "000000001", "attributes": {},
        })
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.get_json().get("field"), "attributes")

    def test_project_category_requires_a_valid_prefix(self):
        projects = self.project_config()
        projects["BRD"] = category("BRD")
        projects["BRD"]["prefix"] = ""
        response = self.save_project_config(projects)
        self.assertEqual(response.status_code, 400, response.get_json())
        self.assertEqual(response.get_json().get("field"), "prefix")
        self.assertNotIn("BRD", self.project_config())

    def test_duplicate_prefix_across_parts_and_projects_is_rejected(self):
        parts = self.component_config()
        parts["Resistor"]["prefix"] = "PRJ"
        self.write_component_config(parts)
        projects = self.project_config()
        projects["BRD"] = category("PRJ")
        response = self.save_project_config(projects)
        self.assertEqual(response.status_code, 409, response.get_json())
        self.assertEqual(response.get_json().get("field"), "prefix")
        self.assertIn("پیشوند", response.get_json().get("error", ""))
        self.assertNotIn("BRD", self.project_config())

    def test_duplicate_prefix_inside_project_categories_is_rejected(self):
        projects = self.project_config()
        projects["BRD"] = category("PRJ")
        response = self.save_project_config(projects)
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.get_json().get("field"), "prefix")

    def test_project_category_and_list_rename_update_rows(self):
        config = self.project_config()
        config["BRD"] = category("BRD", packages=["Old"])
        self.assertEqual(self.save_project_config(config).status_code, 200)
        self.db.raw.execute(
            "INSERT INTO projects (name, code, category, attributes) VALUES (?, ?, 'BRD', ?)",
            ("پروژه", "BRD000000001", json.dumps({"packages": "Old"})),
        )
        self.db.commit()
        response = self.post("/api/settings/rename", {
            "scope": "projects", "mode": "item", "category": "BRD",
            "listName": "packages", "oldVal": "Old", "newVal": "New",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        row = self.get("/api/projects").get_json()[0]
        self.assertEqual(row["attributes"]["packages"], "New")
        response = self.post("/api/settings/rename", {
            "scope": "projects", "mode": "category", "oldVal": "BRD", "newVal": "BOARD",
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        self.assertIn("BOARD", self.project_config())
        self.assertEqual(self.get("/api/projects").get_json()[0]["category"], "BOARD")

    def test_migration_defaults_existing_rows_and_is_idempotent(self):
        from fake_mysql import FakeConnection, create_schema
        from server.core import db_migrations

        db = FakeConnection()
        try:
            create_schema(db)
            db.raw.execute("INSERT INTO projects (name, category, attributes) VALUES ('قدیمی', NULL, NULL)")
            db.raw.execute("INSERT INTO projects (name, category, attributes) VALUES ('legacy', 'OLD', NULL)")
            db.commit()
            db_migrations._migration_014_project_categories(db, is_mysql=False)
            db_migrations._migration_014_project_categories(db, is_mysql=False)
            row = db.raw.execute("SELECT category, attributes FROM projects WHERE name='قدیمی'").fetchone()
            self.assertEqual(row[0], "PRJ")
            self.assertEqual(row[1], "{}")
            self.assertEqual(db.raw.execute("SELECT category FROM projects WHERE name='legacy'").fetchone()[0], "PRJ")
            config_row = db.raw.execute("SELECT value FROM app_config WHERE `key`='project_config'").fetchone()
            self.assertIn("PRJ", json.loads(config_row[0]))
            db.raw.execute("UPDATE projects SET category='BRD' WHERE name='قدیمی'")
            db.commit()
            db_migrations._migration_014_project_categories(db, is_mysql=False)
            self.assertEqual(db.raw.execute("SELECT category FROM projects WHERE name='قدیمی'").fetchone()[0], "BRD")
        finally:
            db.close()

    def test_automatic_part_code_skips_project_code(self):
        self.db.raw.execute("INSERT INTO projects (name, code) VALUES ('پروژه', 'PRT000000001')")
        self.db.commit()
        from server.core.db_migrations import next_part_code
        cursor = self.db.cursor()
        try:
            self.assertEqual(next_part_code(cursor, 'PRT'), 'PRT000000002')
        finally:
            cursor.close()

    def test_automatic_part_code_skips_lowercase_existing_part_code(self):
        self.db.raw.execute(
            "INSERT INTO parts (val, type, part_code) VALUES ('قطعه', 'Resistor', 'prt000000001')"
        )
        self.db.commit()
        from server.core.db_migrations import next_part_code
        cursor = self.db.cursor()
        try:
            self.assertEqual(next_part_code(cursor, 'PRT'), 'PRT000000002')
        finally:
            cursor.close()

    def test_duplicate_project_preserves_category_and_attributes_without_code(self):
        self.db.raw.execute(
            "INSERT INTO projects (name, code, category, attributes) VALUES (?, ?, ?, ?)",
            ('اصل', 'PRJ000000001', 'PRJ', json.dumps({'packages': 'A'})),
        )
        self.db.commit()
        project_id = self.db.raw.execute("SELECT id FROM projects WHERE name='اصل'").fetchone()[0]
        response = self.post(f'/api/projects/duplicate/{project_id}', {})
        self.assertEqual(response.status_code, 200, response.get_json())
        row = self.db.raw.execute("SELECT category, attributes, code FROM projects WHERE name LIKE '%Copy'").fetchone()
        self.assertEqual(row[0], 'PRJ')
        self.assertEqual(json.loads(row[1]), {'packages': 'A'})
        self.assertIsNone(row[2])

    def test_admin_prefix_change_preserves_nine_digits(self):
        self.db.raw.execute(
            "INSERT INTO projects (name, code, category) VALUES ('پروژه', 'OLD000000123', 'PRJ')"
        )
        self.db.commit()
        value = self.project_config()
        value["PRJ"]["prefix"] = "NEW"
        response = self.save_project_config(value)
        self.assertEqual(response.status_code, 200, response.get_json())
        row = self.db.raw.execute("SELECT code FROM projects WHERE name='پروژه'").fetchone()
        self.assertEqual(row[0], "NEW000000123")

    def test_part_prefix_change_rolls_back_when_project_owns_code(self):
        parts = self.component_config()
        parts["Resistor"]["prefix"] = "OLD"
        self.write_component_config(parts)
        self.db.raw.execute("INSERT INTO parts (val, type, part_code) VALUES ('قطعه', 'Resistor', 'OLD000000123')")
        self.db.raw.execute("INSERT INTO projects (name, code) VALUES ('پروژه', 'NEW000000123')")
        self.db.commit()
        parts["Resistor"]["prefix"] = "NEW"
        response = self.post('/api/settings/config', parts)
        self.assertEqual(response.status_code, 409, response.get_json())
        self.assertEqual(response.get_json().get('field'), 'code')
        self.assertEqual(self.db.raw.execute("SELECT part_code FROM parts").fetchone()[0], 'OLD000000123')
        self.assertEqual(self.component_config()['Resistor']['prefix'], 'OLD')

    def test_admin_prefix_collision_rolls_back_config_and_code(self):
        self.db.raw.execute("INSERT INTO parts (val, type, part_code) VALUES ('قطعه', 'Resistor', 'NEW000000123')")
        self.db.raw.execute("INSERT INTO projects (name, code, category) VALUES ('پروژه', 'PRJ000000123', 'PRJ')")
        self.db.commit()
        before = self.project_config()
        value = self.project_config()
        value["PRJ"]["prefix"] = "NEW"
        response = self.save_project_config(value)
        self.assertEqual(response.status_code, 409, response.get_json())
        self.assertEqual(response.get_json().get("field"), "code")
        self.assertEqual(self.db.raw.execute("SELECT code FROM projects WHERE name='پروژه'").fetchone()[0], "PRJ000000123")
        self.assertEqual(self.project_config()["PRJ"]["prefix"], before["PRJ"]["prefix"])


class ProjectCategoriesFrontendTest(unittest.TestCase):
    def read(self, *parts):
        return ROOT.joinpath(*parts).read_text(encoding="utf-8")

    def test_admin_has_project_scope_and_inline_prefix_error(self):
        source = self.read("static", "js", "admin", "page.jsx")
        self.assertIn("projectCategories", source)
        self.assertIn("data-prefix-error", source)
        self.assertIn('role="alert"', source)

    def test_project_form_has_category_and_inline_code_error(self):
        source = self.read("static", "js", "projects", "list.js")
        self.assertIn("projectForm.category", source)
        self.assertIn("handleProjectCategoryChange", source)
        self.assertIn("data-project-code-error", source)

    def test_project_code_hint_allows_symbols_and_digits(self):
        source = self.read("static", "js", "projects", "list.js")
        self.assertIn("سه کاراکتر (حرف/رقم/نماد) + نه رقم", source)
        self.assertNotIn("سه حرف انگلیسی", source)


if __name__ == "__main__":
    unittest.main()
