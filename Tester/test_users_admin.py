# -*- coding: utf-8 -*-
"""
@file  Tester/test_users_admin.py
@brief تست مدیریت کاربران، تنظیمات سیستم و تنظیمات سرور
@note  با دیتابیس آزمایشی؛ فایل تنظیمات سرور در پوشهٔ موقت ساخته می‌شود.
"""
import json
import mysql.connector
import os
import sys
import tempfile
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    from flask import Flask

    import server.routes.routes as routes_module
    from server.core.auth_session import clear_all_sessions
    import server.core.database as database_module
    from server.core.auth_utils import hash_password, verify_password, parse_permissions_recursive
    from server.core.config import DEFAULT_COMPONENT_CONFIG
    from fake_mysql import FakeConnection, FakeMySQLError, create_schema
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class UsersTest(unittest.TestCase):
    def setUp(self):
        patcher = mock.patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD': 'test-only'})
        patcher.start()
        self.addCleanup(patcher.stop)
        clear_all_sessions()
        self.tmp = tempfile.mkdtemp(prefix="hy_users_test_")
        self.config_path = os.path.join(self.tmp, "server_config.json")
        with open(self.config_path, "w", encoding="utf-8") as fh:
            json.dump({"host": "127.0.0.1", "user": "root", "password": "secret", "database": "HY", "port": 3306}, fh)

        self.db = FakeConnection()
        create_schema(self.db)
        self.db.raw.execute(
            "INSERT INTO users (username, password, role, full_name, permissions) VALUES (?, ?, ?, ?, ?)",
            ("admin", hash_password("admin"), "admin", "مدیر", json.dumps({"users": True})),
        )
        self.db.raw.execute("INSERT INTO app_config (`key`, `value`) VALUES (?, ?)",
                            ("component_config", json.dumps(DEFAULT_COMPONENT_CONFIG)))
        self.db.raw.execute("INSERT INTO app_config (`key`,`value`) SELECT 'primary_admin_id', CAST(id AS TEXT) FROM users WHERE username='admin'")
        self.db.commit()

        self._real_db_getter = database_module.get_db_connection
        database_module.get_db_connection = lambda: self.db
        # نکته: اندپوینت تنظیمات سرور از database.SERVER_CONFIG_FILE می‌خواند، نه routes
        self._real_config_file = database_module.SERVER_CONFIG_FILE
        database_module.SERVER_CONFIG_FILE = self.config_path
        mysql.connector.Error = FakeMySQLError

        app = Flask(__name__)
        app.config["TESTING"] = True
        app.config["PROPAGATE_EXCEPTIONS"] = False
        routes_module.register_routes(app, {"last_heartbeat": 0, "shutdown_trigger": False})
        self.client = app.test_client()
        token = self.client.post("/api/login", json={"username": "admin", "password": "admin"}).get_json()["token"]
        self.headers = {"Authorization": f"Bearer {token}"}

    def tearDown(self):
        database_module.SERVER_CONFIG_FILE = self._real_config_file
        database_module.get_db_connection = self._real_db_getter
        clear_all_sessions()
        self.db.close()
        for name in os.listdir(self.tmp):
            os.unlink(os.path.join(self.tmp, name))
        os.rmdir(self.tmp)

    def _login(self, username, password):
        """ورود واقعی با حساب داده‌شده و برگرداندن هدر توکن تازه."""
        response = self.client.post("/api/login", json={"username": username, "password": password})
        self.assertEqual(response.status_code, 200, response.get_json())
        return {"Authorization": f"Bearer {response.get_json()['token']}"}

    def post(self, path, payload):
        return self.client.post(path, json=payload, headers=self.headers)

    # ------------------------------------------------------------------ کاربران
    def test_create_user_with_permissions(self):
        response = self.post("/api/users/save", {"username": "ali", "password": "1234", "role": "operator",
                                                 "full_name": "علی", "mobile": "0912",
                                                 "permissions": {"entry": True, "log": False}})
        self.assertEqual(response.status_code, 200)
        users = self.client.get("/api/users", headers=self.headers).get_json()
        ali = next(u for u in users if u["username"] == "ali")
        self.assertTrue(parse_permissions_recursive(ali["permissions"])["entry"])
        # ورود با کاربر جدید و رمز هش‌شده
        login = self.client.post("/api/login", json={"username": "ali", "password": "1234"})
        self.assertEqual(login.status_code, 200)
        self.assertEqual(login.get_json()["role"], "operator")

    def test_update_user_without_password_keeps_old_password(self):
        self.post("/api/users/save", {"username": "sara", "password": "old", "role": "operator"})
        user_id = next(u["id"] for u in self.client.get("/api/users", headers=self.headers).get_json()
                       if u["username"] == "sara")
        self.post("/api/users/save", {"id": user_id, "username": "sara", "password": "", "role": "operator",
                                      "full_name": "سارا"})
        self.assertEqual(self.client.post("/api/login", json={"username": "sara", "password": "old"}).status_code, 200)

    def test_delete_user(self):
        self.post("/api/users/save", {"username": "temp", "password": "x", "role": "operator"})
        user_id = next(u["id"] for u in self.client.get("/api/users", headers=self.headers).get_json()
                       if u["username"] == "temp")
        self.assertEqual(self.client.delete(f"/api/users/delete/{user_id}", headers=self.headers).status_code, 200)
        self.assertFalse(any(u["username"] == "temp" for u in self.client.get("/api/users", headers=self.headers).get_json()))

    def test_new_user_requires_password(self):
        self.assertEqual(self.post("/api/users/save", {"username": "nopass", "role": "operator"}).status_code, 400)

    def test_missing_username_rejected(self):
        self.assertEqual(self.post("/api/users/save", {"password": "x", "role": "operator"}).status_code, 400)

    def test_last_admin_demotion_rejected_without_partial_changes(self):
        user = self.client.get("/api/users", headers=self.headers).get_json()[0]
        response = self.post("/api/users/save", {"id": user["id"], "username": "renamed", "password": "new", "role": "operator"})
        self.assertEqual(response.status_code, 403)
        self.assertIn("آخرین مدیر", response.get_json()["error"])
        row = self.db.raw.execute("SELECT username, role, password FROM users WHERE id=?", (user["id"],)).fetchone()
        self.assertEqual((row[0], row[1]), ("admin", "admin"))
        self.assertTrue(verify_password(row[2], "admin"))

    def test_non_main_last_admin_cannot_be_deleted(self):
        self.db.raw.execute("UPDATE users SET username='manager' WHERE username='admin'")
        self.db.raw.execute("INSERT INTO users (username, password, role, permissions) VALUES ('owner', 'x', 'operator', '{}')")
        self.db.raw.execute("UPDATE app_config SET `value`=(SELECT CAST(id AS TEXT) FROM users WHERE username='owner') WHERE `key`='primary_admin_id'")
        self.db.commit()
        # نام حساب در بانک مستقیم عوض شده؛ مجوز از رکورد فعلی خوانده می‌شود و ورود تازه لازم است.
        self.headers = self._login('manager', 'admin')
        user_id = self.db.raw.execute("SELECT id FROM users WHERE username='manager'").fetchone()[0]
        response = self.client.delete(f"/api/users/delete/{user_id}", headers=self.headers)
        self.assertEqual(response.status_code, 403)
        self.assertIn("آخرین مدیر", response.get_json()["error"])
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users").fetchone()[0], 2)

    def test_multiple_admins_allow_demotion_and_delete_but_preserve_main_admin(self):
        self.post("/api/users/save", {"username": "manager", "password": "x", "role": "admin"})
        users = self.client.get("/api/users", headers=self.headers).get_json()
        main = next(u for u in users if u['username'] == 'admin')
        manager = next(u for u in users if u['username'] == 'manager')
        response = self.post("/api/users/save", {"id": manager['id'], "username": "manager", "role": "operator"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.delete(f"/api/users/delete/{manager['id']}", headers=self.headers).status_code, 200)
        self.assertEqual(self.client.delete(f"/api/users/delete/{main['id']}", headers=self.headers).status_code, 403)

    def test_last_admin_can_update_profile_without_changing_role(self):
        user = self.client.get("/api/users", headers=self.headers).get_json()[0]
        response = self.post("/api/users/save", {"id": user['id'], "username": "admin", "role": "admin", "full_name": "مدیر جدید"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.db.raw.execute("SELECT full_name FROM users WHERE id=?", (user['id'],)).fetchone()[0], "مدیر جدید")

    def test_user_changes_request_ordered_database_locks(self):
        original = self.db.cursor
        queries = []
        def tracking_cursor(*args, **kwargs):
            cursor = original(*args, **kwargs)
            execute = cursor.execute
            def track(sql, params=None):
                queries.append(sql)
                return execute(sql, params)
            cursor.execute = track
            return cursor
        self.db.cursor = tracking_cursor
        user = self.client.get("/api/users", headers=self.headers).get_json()[0]
        self.post("/api/users/save", {"id": user['id'], "username": "admin", "role": "admin"})
        self.client.delete(f"/api/users/delete/{user['id']}", headers=self.headers)
        locks = [q for q in queries if 'FOR UPDATE' in q and 'users' in q]
        self.assertEqual(len(locks), 2)
        self.assertTrue(all('ORDER BY id' in q for q in locks))

    def test_main_admin_permissions_are_preserved_on_forged_update(self):
        user = self.client.get("/api/users", headers=self.headers).get_json()[0]
        old = self.db.raw.execute("SELECT permissions FROM users WHERE id=?", (user['id'],)).fetchone()[0]
        response = self.post("/api/users/save", {"id": user['id'], "username": "admin", "role": "admin", "full_name": "نام تازه", "permissions": {"users": False}})
        self.assertEqual(response.status_code, 200)
        row = self.db.raw.execute("SELECT permissions, full_name FROM users WHERE id=?", (user['id'],)).fetchone()
        self.assertEqual(json.loads(row[0]), json.loads(old))
        self.assertEqual(row[1], 'نام تازه')

    def test_main_admin_username_can_be_changed_and_permissions_preserved_on_rename(self):
        user = self.client.get("/api/users", headers=self.headers).get_json()[0]
        before = self.db.raw.execute("SELECT permissions FROM users WHERE id=?", (user['id'],)).fetchone()[0]
        response = self.post("/api/users/save", {"id": user['id'], "username": "renamed", "role": "admin", "permissions": {}})
        self.assertEqual(response.status_code, 200)
        row = self.db.raw.execute("SELECT username, permissions FROM users WHERE id=?", (user['id'],)).fetchone()
        self.assertEqual(row[0], 'renamed')
        self.assertEqual(json.loads(row[1]), json.loads(before))

    def test_ambiguous_primary_blocks_dangerous_user_changes(self):
        self.db.raw.execute("UPDATE users SET username='manager' WHERE username='admin'")
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.commit()
        # مجوز کاربران از رکورد فعلی بانک خوانده می‌شود؛ پس ورود با نام تازه لازم است.
        self.headers = self._login('manager', 'admin')
        uid = self.db.raw.execute("SELECT id FROM users WHERE username='manager'").fetchone()[0]
        response = self.post("/api/users/save", {"id": uid, "username": "manager", "role": "admin"})
        self.assertEqual(response.status_code, 409)
        self.assertIn('ادمین اصلی مشخص نیست', response.get_json()['error'])
        self.assertEqual(self.client.delete(f'/api/users/delete/{uid}', headers=self.headers).status_code, 409)

    def test_ambiguous_primary_can_be_selected_only_by_admin_with_password(self):
        self.db.raw.execute("UPDATE users SET username='manager' WHERE username='admin'")
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.commit()
        login = self.client.post('/api/login', json={'username': 'manager', 'password': 'admin'}).get_json()
        headers = {'Authorization': 'Bearer ' + login['token']}
        uid = self.db.raw.execute("SELECT id FROM users WHERE username='manager'").fetchone()[0]
        url = '/api/users/primary-admin'
        wrong = self.client.post(url, json={'id': uid, 'password': 'wrong'}, headers=headers)
        self.assertEqual(wrong.status_code, 403)
        self.assertIsNone(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone())
        ok = self.client.post(url, json={'id': uid, 'password': 'admin'}, headers=headers)
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0], str(uid))
        self.assertEqual(self.client.post(url, json={'id': uid, 'password': 'admin'}, headers=headers).status_code, 409)

    def test_primary_rename_updates_existing_session_identity(self):
        from server.core.auth_session import get_session
        user = self.client.get('/api/users', headers=self.headers).get_json()[0]
        response = self.post('/api/users/save', {'id': user['id'], 'username': 'manager', 'role':'admin', 'permissions': {}})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(get_session(self.headers['Authorization'].split()[1])['username'], 'manager')

    def test_primary_selection_rejects_operator_or_non_admin_target(self):
        self.db.raw.execute("UPDATE users SET username='manager' WHERE username='admin'")
        self.db.raw.execute("INSERT INTO users (username, password, role, permissions) VALUES (?, ?, ?, ?)", ('op', hash_password('pw'), 'operator', '{}'))
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.commit()
        op_id = self.db.raw.execute("SELECT id FROM users WHERE username='op'").fetchone()[0]
        token = self.client.post('/api/login', json={'username':'op', 'password':'pw'}).get_json()['token']
        self.assertEqual(self.client.post('/api/users/primary-admin', json={'id':op_id, 'password':'pw'}, headers={'Authorization':'Bearer '+token}).status_code, 403)
        manager_token = self.client.post('/api/login', json={'username':'manager', 'password':'admin'}).get_json()['token']
        self.assertEqual(self.client.post('/api/users/primary-admin', json={'id':op_id, 'password':'admin'}, headers={'Authorization':'Bearer '+manager_token}).status_code, 400)
        self.assertIsNone(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone())

    def test_renamed_primary_keeps_protection_and_other_named_admin_not_primary(self):
        user = self.client.get("/api/users", headers=self.headers).get_json()[0]
        response = self.post("/api/users/save", {"id": user['id'], "username": "manager", "role": "admin", "permissions": {}})
        self.assertEqual(response.status_code, 200)
        response = self.post("/api/users/save", {"id": user['id'], "username": "manager", "role": "admin", "permissions": {"users": False}})
        self.assertEqual(response.status_code, 200)
        permissions = self.db.raw.execute("SELECT permissions FROM users WHERE id=?", (user['id'],)).fetchone()[0]
        self.assertTrue(json.loads(permissions)['users'])
        self.assertEqual(self.client.delete(f"/api/users/delete/{user['id']}", headers=self.headers).status_code, 403)
        response = self.post("/api/users/save", {"username": "admin", "password": "x", "role": "operator", "permissions": {"entry": False}})
        self.assertEqual(response.status_code, 200)
        users = self.client.get("/api/users", headers=self.headers).get_json()
        primary = next(x for x in users if x['username'] == 'manager')
        other = next(x for x in users if x['username'] == 'admin')
        self.assertTrue(primary['is_primary_admin'])
        self.assertFalse(other['is_primary_admin'])
        response = self.post("/api/users/save", {"id": other['id'], "username": "admin", "role": "operator", "permissions": {"entry": True}})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(json.loads(self.db.raw.execute("SELECT permissions FROM users WHERE id=?", (other['id'],)).fetchone()[0])['entry'])
        self.assertEqual(self.client.delete(f"/api/users/delete/{other['id']}", headers=self.headers).status_code, 200)

    def test_other_administrator_permissions_remain_editable(self):
        self.post("/api/users/save", {"username": "manager", "password": "x", "role": "admin"})
        user_id = self.db.raw.execute("SELECT id FROM users WHERE username='manager'").fetchone()[0]
        response = self.post("/api/users/save", {"id": user_id, "username": "manager", "role": "admin", "permissions": {"entry": True}})
        self.assertEqual(response.status_code, 200)
        row = self.db.raw.execute("SELECT permissions FROM users WHERE id=?", (user_id,)).fetchone()
        self.assertTrue(json.loads(row[0])['entry'])

    def test_delete_second_admin_is_allowed(self):
        self.post("/api/users/save", {"username": "manager", "password": "x", "role": "admin"})
        user_id = self.db.raw.execute("SELECT id FROM users WHERE username='manager'").fetchone()[0]
        self.assertEqual(self.client.delete(f"/api/users/delete/{user_id}", headers=self.headers).status_code, 200)
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users WHERE role='admin'").fetchone()[0], 1)

    # ------------------------------------------------------------------ تنظیمات سیستم
    def test_prefix_change_rewrites_part_codes(self):
        config = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        config["Resistor"]["prefix"] = "R"
        self.db.raw.execute("UPDATE app_config SET `value`=? WHERE `key`='component_config'", (json.dumps(config),))
        self.db.commit()
        self.post("/api/save", {"val": "10k", "type": "Resistor", "qty": 5, "price": "1000",
                                "pkg": "0603", "location": "A1"})
        part = self.client.get("/api/parts", headers=self.headers).get_json()[0]
        self.assertTrue(part["part_code"].startswith("R"), part["part_code"])

        config["Resistor"]["prefix"] = "RS"
        self.assertEqual(self.post("/api/settings/config", config).status_code, 200)
        part_after = self.client.get("/api/parts", headers=self.headers).get_json()[0]
        self.assertTrue(part_after["part_code"].startswith("RS"),
                        f"پیشوند کد قطعه عوض نشد: {part_after['part_code']}")

    def test_rename_unknown_item_rejected(self):
        response = self.post("/api/settings/rename", {"mode": "item", "category": "Resistor",
                                                      "listName": "packages", "oldVal": "NOPE", "newVal": "X"})
        self.assertEqual(response.status_code, 404)

    def test_usd_decimal_setting_roundtrip_and_default(self):
        response = self.client.get('/api/settings/config', headers=self.headers)
        self.assertEqual(response.status_code, 200)
        config = response.get_json()
        self.assertEqual(config['General']['usd_decimal_places'], 3)
        self.assertNotIn('locations', config['General'],
                         'فهرست قدیمی آدرس نباید در قرارداد فعال تنظیمات برگردد')

        config['General']['usd_decimal_places'] = 2
        response = self.post('/api/settings/config', config)
        self.assertEqual(response.status_code, 200)
        saved = self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='component_config'").fetchone()[0]
        self.assertEqual(json.loads(saved)['General']['usd_decimal_places'], 2)
        self.assertNotIn('locations', json.loads(saved)['General'])
        self.assertEqual(self.client.get('/api/settings/config', headers=self.headers).get_json()['General']['usd_decimal_places'], 2)

        # کلاینت قدیمی که این فیلد را نمی‌شناسد، مقدار ذخیره‌شده را پاک نمی‌کند.
        legacy_config = json.loads(json.dumps(config))
        legacy_config['General'].pop('usd_decimal_places')
        self.assertEqual(self.post('/api/settings/config', legacy_config).status_code, 200)
        self.assertEqual(self.client.get('/api/settings/config', headers=self.headers).get_json()['General']['usd_decimal_places'], 2)

    def test_legacy_locations_are_moved_even_when_client_omits_them(self):
        legacy = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        legacy['General']['locations'] = ['کشوی قدیمی']
        self.db.raw.execute(
            "UPDATE app_config SET `value`=? WHERE `key`='component_config'",
            (json.dumps(legacy, ensure_ascii=False),),
        )
        self.db.commit()
        config = json.loads(json.dumps(legacy))
        config['General'].pop('locations')

        response = self.post('/api/settings/config', config)
        self.assertEqual(response.status_code, 200, response.get_json())
        stored = json.loads(self.db.raw.execute(
            "SELECT `value` FROM app_config WHERE `key`='component_config'").fetchone()[0])
        self.assertNotIn('locations', stored['General'])
        names = {row[0] for row in self.db.raw.execute(
            "SELECT name FROM warehouse_locations").fetchall()}
        self.assertIn('کشوی قدیمی', names)

    def test_legacy_location_rename_cannot_rewrite_part_address(self):
        legacy = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
        legacy['General']['locations'] = ['کشوی قدیمی']
        self.db.raw.execute(
            "UPDATE app_config SET `value`=? WHERE `key`='component_config'",
            (json.dumps(legacy, ensure_ascii=False),),
        )
        self.db.raw.execute(
            "INSERT INTO parts (val, quantity, type, part_code, storage_location) "
            "VALUES ('10k', 1, 'Resistor', 'RES000000001', 'کشوی قدیمی')"
        )
        self.db.commit()

        response = self.post('/api/settings/rename', {
            'mode': 'item', 'category': 'General', 'listName': 'locations',
            'oldVal': 'کشوی قدیمی', 'newVal': 'کشوی جدید',
        })
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.db.raw.execute(
            "SELECT storage_location FROM parts WHERE part_code='RES000000001'").fetchone()[0],
            'کشوی قدیمی')

    def test_usd_decimal_setting_rejects_invalid_values_without_saving(self):
        before = self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='component_config'").fetchone()[0]
        for value in (-1, 7, 1.5, 'abc', True, None, []):
            config = json.loads(json.dumps(DEFAULT_COMPONENT_CONFIG))
            config['General']['usd_decimal_places'] = value
            response = self.post('/api/settings/config', config)
            self.assertEqual(response.status_code, 400, f'mقدار نامعتبر پذیرفته شد: {value!r}')
            self.assertIn('رقم بعد از ممیز', response.get_json()['error'])
            after = self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='component_config'").fetchone()[0]
            self.assertEqual(after, before)

    # ------------------------------------------------------------------ تنظیمات سرور
    def test_server_settings_roundtrip(self):
        data = self.client.get("/api/admin/server-settings", headers=self.headers).get_json()
        self.assertEqual(data["database"], "HY")
        data["host"] = "192.168.1.10"
        self.assertEqual(self.post("/api/admin/server-settings", data).status_code, 200)
        again = self.client.get("/api/admin/server-settings", headers=self.headers).get_json()
        self.assertEqual(again["host"], "192.168.1.10")


if __name__ == "__main__":
    unittest.main()
