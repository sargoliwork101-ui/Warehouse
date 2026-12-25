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

    import server.core.database as database_module
    import server.core.config as config_module
    import server.routes.routes as routes_module
    from server.core.auth_session import clear_all_sessions
    from server.core.auth_utils import hash_password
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
        patcher = mock.patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD': 'test-only'})
        patcher.start()
        self.addCleanup(patcher.stop)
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

    def test_backup_download_stays_inside_the_app(self):
        # دانلود پشتیبان نباید با window.open مرورگر خارجی را باز کند (در برنامهٔ نصب‌شده کاربر را بیرون می‌برد)؛
        # باید داخل خود برنامه با Blob دانلود شود (همان الگوی دانلود اکسل).
        code = open(os.path.join(ROOT, 'static/js/admin/backup.js'), encoding='utf-8').read()
        self.assertNotIn('window.open', code, 'دانلود پشتیبان هنوز مرورگر خارجی باز می‌کند')
        self.assertIn('createObjectURL', code, 'دانلود داخل برنامه (Blob) نیست')
        self.assertIn('.download = filename', code, 'نام فایل دانلودی تنظیم نمی‌شود')

    def test_download_missing_backup_is_404(self):
        self.assertEqual(self.client.get("/api/backup/download/nope.sql", headers=self.headers).status_code, 404)

    def test_valid_legacy_sql_and_db_with_persian_and_symbols(self):
        from urllib.parse import quote
        for name in ('پشتیبان قدیمی #1.sql', 'backup 2.db'):
            with self.subTest(name=name):
                path = os.path.join(self.backup_dir, name)
                with open(path, 'w', encoding='utf-8') as fh:
                    fh.write('safe backup')
                listed = self.client.get('/api/backup/list', headers=self.headers).get_json()
                self.assertIn(name, [item['name'] for item in listed])
                response = self.client.get('/api/backup/download/' + quote(name, safe=''), headers=self.headers)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.data, b'safe backup')
                response.close()
                deleted = self.client.delete('/api/backup/delete/' + quote(name, safe=''), headers=self.headers)
                self.assertEqual(deleted.status_code, 200)
                self.assertFalse(os.path.exists(path))

    def test_reject_windows_backslash_name_without_touching_file(self):
        from urllib.parse import quote
        name = r'..\outside.sql'
        path = os.path.join(self.backup_dir, name)
        if os.name == 'nt':
            self.skipTest('این شبیه‌سازی نام لینوکسی فقط برای مسیر ویندوز در تست لینوکس است')
        with open(path, 'w', encoding='utf8') as fh: fh.write('harmless')
        for method, op in (('get','download'), ('post','restore'), ('delete','delete')):
            with self.subTest(op=op):
                response = getattr(self.client, method)('/api/backup/' + op + '/' + quote(name, safe=''), headers=self.headers)
                self.assertIn(response.status_code, (400, 403, 404))
                self.assertTrue(os.path.exists(path))

    def test_reject_direct_paths_and_windows_drive_names(self):
        from server.routes.routes_backup import _resolve_stored_backup
        for name in ('../outside.sql', r'..\outside.sql', r'C:\outside.sql', 'C:outside.sql', '/tmp/outside.sql', r'outside.sql\x', '.', '..', 'file.txt'):
            with self.subTest(name=name):
                with self.assertRaises(ValueError): _resolve_stored_backup(name)

    def test_frontend_encodes_legacy_backup_filenames(self):
        from pathlib import Path
        source = (Path(ROOT) / 'static/js/admin/backup.js').read_text(encoding='utf8')
        self.assertIn('/backup/delete/${encodeURIComponent(filename)}', source)
        self.assertIn('/backup/restore/${encodeURIComponent(filename)}', source)
        self.assertIn('authHeaderOnly()', source)

    def test_symbolic_link_outside_backup_is_not_downloaded_restored_or_deleted(self):
        name = 'linked.sql'
        outside = os.path.join(self.tmp, 'outside.sql')
        with open(outside, 'w', encoding='utf8') as fh: fh.write('harmless external file')
        link = os.path.join(self.backup_dir, name)
        try:
            os.symlink(outside, link)
        except (OSError, NotImplementedError) as exc:
            self.skipTest('ایجاد پیوند نمادین در این محیط ممکن نیست: ' + str(exc))
        for method, op in (('get','download'), ('post','restore'), ('delete','delete')):
            with self.subTest(op=op), mock.patch.object(subprocess, 'run') as run:
                response = getattr(self.client, method)(f'/api/backup/{op}/{name}', headers=self.headers)
                self.assertIn(response.status_code, (400, 403, 404))
                self.assertTrue(os.path.islink(link))
                self.assertTrue(os.path.isfile(outside))
                run.assert_not_called()
        with open(outside, encoding='utf8') as fh: self.assertEqual(fh.read(), 'harmless external file')

    @unittest.skipUnless(hasattr(os, 'O_NOFOLLOW'), 'این سیستم امکان O_NOFOLLOW ندارد')
    def test_download_rejects_link_swapped_during_open(self):
        import errno
        path = os.path.join(self.backup_dir, 'normal.sql')
        outside = os.path.join(self.tmp, 'outside.sql')
        with open(path, 'w', encoding='utf8') as fh: fh.write('inside')
        with open(outside, 'w', encoding='utf8') as fh: fh.write('outside secret')
        original = os.open
        def swap_before_open(filename, flags, *args, **kwargs):
            if filename == path:
                os.unlink(path)
                os.symlink(outside, path)
            return original(filename, flags, *args, **kwargs)
        with mock.patch('server.routes.routes_backup.os.open', side_effect=swap_before_open):
            response = self.client.get('/api/backup/download/normal.sql', headers=self.headers)
        self.assertEqual(response.status_code, 400)
        self.assertNotIn(b'outside secret', response.data)
        self.assertTrue(os.path.islink(path))

    def test_list_ignores_external_and_broken_symlinks_without_hiding_normal_backups(self):
        normal = os.path.join(self.backup_dir, 'normal.sql')
        with open(normal, 'w', encoding='utf8') as fh: fh.write('SELECT 1;')
        outside = os.path.join(self.tmp, 'outside.sql')
        with open(outside, 'w', encoding='utf8') as fh: fh.write('outside')
        try:
            os.symlink(outside, os.path.join(self.backup_dir, 'external.sql'))
            os.symlink(os.path.join(self.tmp, 'nonexistent.sql'), os.path.join(self.backup_dir, 'broken.sql'))
        except (OSError, NotImplementedError) as exc:
            self.skipTest('ایجاد پیوند نمادین در این محیط ممکن نیست: ' + str(exc))
        response = self.client.get('/api/backup/list', headers=self.headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['name'] for item in response.get_json()], ['normal.sql'])

    def test_restore_uploaded_sql_still_reaches_mysql_client(self):
        import io
        payload = {'file': (io.BytesIO(b'SELECT 1;'), 'flash_backup.sql')}
        with mock.patch.object(subprocess, 'run', return_value=FakeCompleted()) as run:
            response = self.client.post('/api/backup/restore_upload', data=payload, headers=self.headers, content_type='multipart/form-data')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.get_json()['success'])
        run.assert_called_once()

    def test_restore_upload_existing_db_format_is_not_currently_supported(self):
        import io
        payload = {'file': (io.BytesIO(b'SQLite format 3'), 'flash_backup.db')}
        with mock.patch.object(subprocess, 'run') as run:
            response = self.client.post('/api/backup/restore_upload', data=payload, headers=self.headers, content_type='multipart/form-data')
        self.assertEqual(response.status_code, 400)
        self.assertIn('.sql', response.get_json()['error'])
        run.assert_not_called()

    def test_restore_stored_valid_sql_is_still_accepted(self):
        name = 'پشتیبان قدیمی.sql'
        from urllib.parse import quote
        with open(os.path.join(self.backup_dir, name), 'w', encoding='utf8') as fh: fh.write('SELECT 1;')
        with mock.patch.object(subprocess, 'run', return_value=FakeCompleted()) as run:
            response = self.client.post('/api/backup/restore/' + quote(name, safe=''), headers=self.headers)
        self.assertEqual(response.status_code, 200)
        run.assert_called_once()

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


    # ------------------------------------- رمز فقط در env، نه در آرگومان فرمان
    def test_backup_source_never_puts_password_on_command_line(self):
        """هیچ فرمان mysqldump/mysql نباید --password داشته باشد (قانون ۶)."""
        src = open(os.path.join(ROOT, "server", "routes", "routes_backup.py"), encoding="utf-8").read()
        self.assertNotIn("--password", src, "رمز در آرگومان فرمان نوشته شده است")
        self.assertIn("MYSQL_PWD", src, "رمز باید از متغیر محیطی MYSQL_PWD داده شود")

    def test_create_dump_passes_password_via_env_only(self):
        with self._save_fake_dump("CREATE TABLE parts (id int);\n") as run:
            response = self.client.post("/api/backup/create", json={"username": "admin"}, headers=self.headers)
        self.assertEqual(response.status_code, 200)
        args, kwargs = run.call_args
        cmd = " ".join(str(a) for a in args[0])
        self.assertNotIn("--password", cmd, "رمز ساخت بک‌آپ روی فرمان است")
        self.assertEqual(kwargs.get("env", {}).get("MYSQL_PWD"), "test-only",
                         "MYSQL_PWD در env ارسال نشده است")
        self.assertIn("PATH", kwargs.get("env", {}), "env باید محیط فعلی را هم داشته باشد")

    def test_restore_upload_passes_password_via_env_only(self):
        import io as _io
        payload = {"file": (_io.BytesIO(b"SELECT 1;"), "flash_backup.sql")}
        with mock.patch.object(subprocess, "run", return_value=FakeCompleted()) as run:
            response = self.client.post("/api/backup/restore_upload", data=payload,
                                        headers=self.headers, content_type="multipart/form-data")
        self.assertEqual(response.status_code, 200)
        args, kwargs = run.call_args
        cmd = " ".join(str(a) for a in args[0])
        self.assertNotIn("--password", cmd, "رمز بازگردانی آپلودی روی فرمان است")
        self.assertEqual(kwargs.get("env", {}).get("MYSQL_PWD"), "test-only")

    def test_restore_stored_passes_password_via_env_only(self):
        name = "پشتیبان قدیمی.sql"
        from urllib.parse import quote
        with open(os.path.join(self.backup_dir, name), "w", encoding="utf8") as fh:
            fh.write("SELECT 1;")
        with mock.patch.object(subprocess, "run", return_value=FakeCompleted()) as run:
            response = self.client.post("/api/backup/restore/" + quote(name, safe=""), headers=self.headers)
        self.assertEqual(response.status_code, 200)
        args, kwargs = run.call_args
        cmd = " ".join(str(a) for a in args[0])
        self.assertNotIn("--password", cmd, "رمز بازگردانی فایل ذخیره‌شده روی فرمان است")
        self.assertEqual(kwargs.get("env", {}).get("MYSQL_PWD"), "test-only")

if __name__ == "__main__":
    unittest.main()
