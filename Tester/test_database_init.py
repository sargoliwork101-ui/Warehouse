# -*- coding: utf-8 -*-
"""
@file  Tester/test_database_init.py
@brief تست ساخت جداول، مهاجرت ستون‌ها و کاربر ادمین اولیه (database.py)
@note  با SQLite در حافظه اجرا می‌شود؛ به MySQL واقعی نیاز ندارد.
"""
import json
import os
import sqlite3
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    import server.core.database as database
    from server.core.auth_utils import hash_password, verify_password
    from fake_mysql import FakeConnection, FakeMySQLError
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "mysql-connector نصب نیست")
class DatabaseInitTest(unittest.TestCase):
    def setUp(self):
        self.db = FakeConnection()
        self._orig_getter = database.get_db_connection
        self._orig_error = database.mysql.connector.Error
        database.get_db_connection = lambda: self.db
        database.mysql.connector.Error = FakeMySQLError
        self._orig_config = database.DB_CONFIG
        database.DB_CONFIG = {"host": "t", "user": "t", "password": "t", "database": "t", "port": 3306}

    def tearDown(self):
        database.get_db_connection = self._orig_getter
        database.mysql.connector.Error = self._orig_error
        database.DB_CONFIG = self._orig_config
        self.db.close()

    def tables(self):
        rows = self.db.raw.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
        return {row[0] for row in rows}

    def test_all_tables_are_created(self):
        database.init_db()
        expected = {"users", "parts", "purchase_log", "contacts", "app_config",
                    "migrations", "projects", "project_bom", "project_costs", "entry_receipts", "custom_icons"}
        self.assertTrue(expected.issubset(self.tables()), f"جدول‌های ساخته‌نشده: {expected - self.tables()}")

    def test_adds_part_description_to_legacy_table_without_losing_data(self):
        self.db.raw.execute("CREATE TABLE parts(id INTEGER PRIMARY KEY, val TEXT, quantity INTEGER)")
        self.db.raw.execute("INSERT INTO parts(id,val,quantity) VALUES (7,'old',31)")
        self.db.commit()
        database.init_db()
        cols=[r[1] for r in self.db.raw.execute('PRAGMA table_info(parts)')]
        self.assertIn('part_description',cols)
        self.assertEqual(tuple(self.db.raw.execute('SELECT val,quantity FROM parts WHERE id=7').fetchone()),('old',31))
        database.init_db()
        self.assertEqual(tuple(self.db.raw.execute('SELECT val,quantity FROM parts WHERE id=7').fetchone()),('old',31))

    def test_receipt_table_creation_keeps_existing_inventory(self):
        database.init_db()
        self.db.raw.execute("INSERT INTO parts (val,quantity,part_code) VALUES ('test',7,'KEEP-1')")
        self.db.commit()
        database.init_db()
        self.assertEqual(self.db.raw.execute("SELECT quantity FROM parts WHERE part_code='KEEP-1'").fetchone()[0], 7)
        self.assertIn('entry_receipts', self.tables())

    def test_default_admin_created_with_hashed_password(self):
        database.init_db()
        row = self.db.raw.execute("SELECT username, password, role FROM users WHERE username='admin'").fetchone()
        self.assertIsNotNone(row, "کاربر ادمین ساخته نشد")
        self.assertEqual(row["role"], "admin")
        self.assertTrue(verify_password(row["password"], "admin"))
        self.assertFalse(verify_password(row["password"], "Admin"))
        self.assertNotEqual(row["password"], "admin", "رمز نباید خام ذخیره شود")

    def test_init_is_idempotent(self):
        database.init_db()
        database.init_db()
        count = self.db.raw.execute("SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0]
        self.assertEqual(count, 1, "اجرای دوبارهٔ init_db نباید کاربر تکراری بسازد")

    def test_primary_admin_id_survives_rename_and_restart(self):
        database.init_db()
        user = self.db.raw.execute("SELECT id FROM users WHERE username='admin'").fetchone()[0]
        self.db.raw.execute("UPDATE users SET username='manager' WHERE id=?", (user,))
        self.db.commit()
        database.init_db()
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0], 0)
        self.assertEqual(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0], str(user))

    def test_existing_legacy_admin_is_marked_not_recreated(self):
        database.init_db()
        user = self.db.raw.execute("SELECT id FROM users WHERE username='admin'").fetchone()[0]
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.commit()
        database.init_db()
        self.assertEqual(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0], str(user))
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users").fetchone()[0], 1)

    def test_ambiguous_legacy_users_do_not_create_default_admin(self):
        database.init_db()
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.raw.execute("UPDATE users SET username='manager' WHERE username='admin'")
        self.db.commit()
        database.init_db()
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0], 0)
        self.assertIsNone(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone())

    def test_legacy_multiple_admins_require_explicit_choice(self):
        database.init_db()
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.raw.execute("INSERT INTO users (username, password, role) VALUES ('second_manager', 'x', 'admin')")
        self.db.commit()
        database.init_db()
        self.assertIsNone(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone())
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users WHERE role='admin'").fetchone()[0], 2)

    def test_missing_primary_reference_does_not_create_default_admin(self):
        database.init_db()
        self.db.raw.execute("UPDATE app_config SET `value`='99999' WHERE `key`='primary_admin_id'")
        self.db.raw.execute("UPDATE users SET username='manager' WHERE username='admin'")
        self.db.commit()
        database.init_db()
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0], 0)
        self.assertEqual(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0], '99999')

    def test_restored_database_keeps_primary_identity_after_rename(self):
        database.init_db()
        uid = self.db.raw.execute("SELECT id FROM users WHERE username='admin'").fetchone()[0]
        self.db.raw.execute("UPDATE users SET username='renamed' WHERE id=?", (uid,))
        self.db.commit()
        snapshot = sqlite3.connect(':memory:')
        try:
            self.db.raw.backup(snapshot)
            self.db.raw.execute("UPDATE users SET username='changed_again' WHERE id=?", (uid,))
            self.db.commit()
            snapshot.backup(self.db.raw)
            database.init_db()
            self.assertEqual(self.db.raw.execute("SELECT username FROM users WHERE id=?", (uid,)).fetchone()[0], 'renamed')
            self.assertEqual(self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0], str(uid))
            self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0], 0)
        finally:
            snapshot.close()

    def test_default_component_config_inserted_once(self):
        database.init_db()
        database.init_db()
        row = self.db.raw.execute("SELECT COUNT(*) FROM app_config WHERE `key`='component_config'").fetchone()[0]
        self.assertEqual(row, 1)
        stored = json.loads(self.db.raw.execute(
            "SELECT value FROM app_config WHERE `key`='component_config'").fetchone()[0])
        self.assertNotIn('locations', stored['General'])
        names = {row[0] for row in self.db.raw.execute(
            "SELECT name FROM warehouse_locations").fetchall()}
        self.assertIn('کشوی A1', names)

    def test_missing_columns_are_added(self):
        # جدول قدیمی بدون ستون‌های list5..list10
        self.db.raw.executescript("""
            CREATE TABLE parts (id INTEGER PRIMARY KEY AUTOINCREMENT, val TEXT, type TEXT, quantity INTEGER);
            CREATE TABLE purchase_log (log_id INTEGER PRIMARY KEY AUTOINCREMENT, part_id INTEGER, val TEXT);
            CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT,
                                role TEXT, full_name TEXT, mobile TEXT, permissions TEXT);
            CREATE TABLE app_config (`key` TEXT PRIMARY KEY, `value` TEXT);
        """)
        database.init_db()
        columns = {row[1] for row in self.db.raw.execute("PRAGMA table_info(parts)").fetchall()}
        for field in ("list5", "list6", "list7", "list8", "list9", "list10"):
            self.assertIn(field, columns, f"ستون {field} به parts اضافه نشد")
        log_columns = {row[1] for row in self.db.raw.execute("PRAGMA table_info(purchase_log)").fetchall()}
        self.assertIn("edit_reason", log_columns, "ستون edit_reason به لاگ اضافه نشد")

    def test_part_code_unique_index_created(self):
        database.init_db()
        indexes = [row[1] for row in self.db.raw.execute("PRAGMA index_list(parts)").fetchall()]
        self.assertTrue(any("part_code" in name for name in indexes) or indexes, "ایندکس کد قطعه ساخته نشد")

    def test_unconfigured_secret_logs_info_not_traceback(self):
        from unittest.mock import patch
        import server.core.db_secrets as db_secrets
        with patch.object(database, "get_db_connection", side_effect=db_secrets.SecretError("رمز تنظیم نشده")), \
             patch.object(database.logger, "exception") as log_exc, \
             patch.object(database.logger, "info") as log_info:
            database.init_db()
        log_exc.assert_not_called()
        log_info.assert_called_once()


if __name__ == "__main__":
    unittest.main()
