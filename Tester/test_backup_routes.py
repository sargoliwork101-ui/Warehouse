# -*- coding: utf-8 -*-
"""
@file  Tester/test_backup_routes.py
@brief تست مسیرهای پشتیبان‌گیری: ساخت، لیست، دانلود، حذف و بازگردانی
@note  با دیتابیس آزمایشی و پوشهٔ موقت اجرا می‌شود؛ به MySQL و mysqldump واقعی نیاز ندارد.
       هدف اصلی: «پشتیبان خالی» نباید به‌عنوان موفقیت گزارش شود.
"""
import json
import mysql.connector
import os
import sys
import tempfile
import subprocess
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    from flask import Flask

    import database as database_module
    import config as config_module
    import routes as routes_module
    from auth_session import clear_all_sessions
    from auth_utils import hash_password
    from fake_mysql import FakeConnection, FakeMySQLError, create_schema
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


class FakeCompleted:
    """شبیه‌سازی خروجی subprocess.run"""

    def __init__(self, returncode=0, stderr=b""):
        self.returncode = returncode
        self.stderr = stderr
        self.stdout = b""


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class BackupRoutesTest(unittest.TestCase):
    def setUp(self):
        clear_all_sessions()
        self.tmp = tempfile.mkdtemp(prefix="hy_backup_test_")
        self.backup_dir = os.path.join(self.tmp, "backups")
        os.makedirs(self.backup_dir, exist_ok=True)

        # فایل تنظیمات موقت با مسیر یک mysqldump جعلی (فایل خالی اما موجود)
        self.dump_path = os.path.join(self.tmp, "mysqldump")
        with open(self.dump_path, "w", encoding="utf-8") as fh:
            fh.write("#!/bin/sh\n")
        self.client_path = self.dump_path
        self.config_path = os.path.join(self.tmp, "server_config.json")
        with open(self.config_path, "w", encoding="utf-8") as fh:
            json.dump({"host": "localhost", "user": "u", "password": "p", "database": "HY",
                       "port": 3306, "mysqldump_path": self.dump_path,
                       "mysql_client_path": self.client_path}, fh)

        self.db = FakeConnection()
        create_schema(self.db)
        self.db.raw.execute(
            "INSERT INTO users (username, password, role, permissions) VALUES (?, ?, ?, ?)",
            ("admin", hash_password("admin"), "admin", "{}"),
        )
        self.db.commit()

        # مقادیر واقعی نگه داشته می‌شوند تا بعد از تست به حالت اول برگردند
        self._real_db_getter = database_module.get_db_connection
        self._real_backup_folder = config_module.BACKUP_FOLDER
        self._real_config_file = database_module.SERVER_CONFIG_FILE
        database_module.get_db_connection = lambda: self.db
        config_module.BACKUP_FOLDER = self.backup_dir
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
        database_module.get_db_connection = self._real_db_getter
        config_module.BACKUP_FOLDER = self._real_backup_folder
        database_module.SERVER_CONFIG_FILE = self._real_config_file
        clear_all_sessions()
        self.db.close()
        for base, _dirs, files in os.walk(self.tmp, topdown=False):
            for name in files:
                os.unlink(os.path.join(base, name))
            for name in _dirs:
                os.rmdir(os.path.join(base, name))
        os.rmdir(self.tmp)

    # ------------------------------------------------------------------ ساخت
    def _save_fake_dump(self, content):
        def fake_run(*_args, **_kwargs):
            std = _kwargs.get("stdout")
            if std is not None and content:
                std.write(content)
            return FakeCompleted(0)

        return mock.patch.object(subprocess, "run", side_effect=fake_run)

    def test_empty_dump_is_reported_as_error_and_file_removed(self):
        with self._save_fake_dump(""):
            response = self.client.post("/api/backup/create", json={"username": "admin"}, headers=self.headers)
        self.assertEqual(response.status_code, 400, "پشتیبان خالی نباید موفق گزارش شود")
        self.assertIn("خالی", response.get_json().get("error", ""))
        self.assertEqual(os.listdir(self.backup_dir), [], "فایل خالی باید حذف شود")

    def test_valid_dump_is_created(self):
        with self._save_fake_dump("CREATE TABLE parts (id int);\n"):
            response = self.client.post("/api/backup/create", json={"username": "admin"}, headers=self.headers)
        self.assertEqual(response.status_code, 200)
        files = os.listdir(self.backup_dir)
        self.assertEqual(len(files), 1)
        with open(os.path.join(self.backup_dir, files[0]), encoding="utf-8") as fh:
            self.assertIn("CREATE TABLE", fh.read())

    def test_failed_dump_reports_error_and_keeps_no_file(self):
        with mock.patch.object(subprocess, "run", return_value=FakeCompleted(2, b"access denied")):
            response = self.client.post("/api/backup/create", json={"username": "admin"}, headers=self.headers)
        self.assertEqual(response.status_code, 400)
        self.assertIn("mysqldump", response.get_json().get("error", ""))
        self.assertEqual(os.listdir(self.backup_dir), [], "فایل ناقص نباید باقی بماند")

    def test_missing_mysqldump_path_reported(self):
        broken = dict(json.load(open(self.config_path, encoding="utf-8")))
        broken["mysqldump_path"] = os.path.join(self.tmp, "does-not-exist")
        with open(self.config_path, "w", encoding="utf-8") as fh:
            json.dump(broken, fh)
        response = self.client.post("/api/backup/create", json={"username": "admin"}, headers=self.headers)
        self.assertEqual(response.status_code, 400)
        message = response.get_json().get("error", "")
        self.assertIn("ابزار ساخت نسخه پشتیبان پیدا نشد", message)
        self.assertIn("تنظیمات سرور", message)
        self.assertIn("mysqldump.exe", message)
        self.assertIn("کامپیوتر سرور", message)
        self.assertIn(broken["mysqldump_path"], message)
        self.assertEqual(os.listdir(self.backup_dir), [])

    # ------------------------------------------------------------------ لیست/دانلود/حذف
    def test_list_and_delete_backup(self):
        name = "HY_backup_admin_2026-12-09_10-00-00.sql"
        with open(os.path.join(self.backup_dir, name), "w", encoding="utf-8") as fh:
            fh.write("CREATE TABLE x (id int);\n")
        listed = self.client.get("/api/backup/list", headers=self.headers).get_json()
        self.assertEqual(len(listed), 1)
        self.assertEqual(listed[0]["name"], name)
        self.assertGreater(listed[0]["size"], 0)
        self.assertEqual(self.client.delete(f"/api/backup/delete/{name}", headers=self.headers).status_code, 200)
        self.assertEqual(self.client.get("/api/backup/list", headers=self.headers).get_json(), [])

    def test_download_existing_backup(self):
        name = "HY_backup_admin_2026-12-09_10-00-00.sql"
        with open(os.path.join(self.backup_dir, name), "w", encoding="utf-8") as fh:
            fh.write("SELECT 1;\n")
        response = self.client.get(f"/api/backup/download/{name}", headers=self.headers)
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"SELECT 1", response.data)

    def test_download_missing_backup_is_404(self):
        self.assertEqual(self.client.get("/api/backup/download/nope.sql", headers=self.headers).status_code, 404)

    # ------------------------------------------------------------------ بازگردانی
    def test_restore_rejects_empty_sql(self):
        import io
        data = {"file": (io.BytesIO(b""), "empty.sql")}
        response = self.client.post("/api/backup/restore_upload", data=data,
                                    headers=self.headers, content_type="multipart/form-data")
        self.assertEqual(response.status_code, 400, "فایل خالی نباید بازگردانی شود")

    def test_restore_rejects_wrong_extension(self):
        import io
        data = {"file": (io.BytesIO(b"SELECT 1;"), "dump.txt")}
        response = self.client.post("/api/backup/restore_upload", data=data,
                                    headers=self.headers, content_type="multipart/form-data")
        self.assertEqual(response.status_code, 400)

    def test_restore_empty_stored_backup_rejected(self):
        name = "HY_backup_admin_2026-12-09_10-00-00.sql"
        open(os.path.join(self.backup_dir, name), "w").close()
        response = self.client.post(f"/api/backup/restore/{name}", headers=self.headers)
        self.assertEqual(response.status_code, 400, "بازگردانی فایل خالی باید رد شود")


if __name__ == "__main__":
    unittest.main()
