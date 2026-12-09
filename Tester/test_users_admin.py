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

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    from flask import Flask

    import routes as routes_module
    from auth_session import clear_all_sessions
    import database as database_module
    from auth_utils import hash_password, parse_permissions_recursive
    from config import DEFAULT_COMPONENT_CONFIG
    from fake_mysql import FakeConnection, FakeMySQLError, create_schema
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class UsersTest(unittest.TestCase):
    def setUp(self):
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
