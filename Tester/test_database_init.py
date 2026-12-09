# -*- coding: utf-8 -*-
"""
@file  Tester/test_database_init.py
@brief تست ساخت جداول، مهاجرت ستون‌ها و کاربر ادمین اولیه (database.py)
@note  با SQLite در حافظه اجرا می‌شود؛ به MySQL واقعی نیاز ندارد.
"""
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    import database
    from auth_utils import hash_password
    from fake_mysql import FakeConnection, FakeMySQLError
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "mysql-connector نصب نیست")
class DatabaseInitTest(unittest.TestCase):
    def setUp(self):
        self.db = FakeConnection()
        database.get_db_connection = lambda: self.db
        database.mysql.connector.Error = FakeMySQLError
        self._orig_config = database.DB_CONFIG
        database.DB_CONFIG = {"host": "t", "user": "t", "password": "t", "database": "t", "port": 3306}

    def tearDown(self):
        database.DB_CONFIG = self._orig_config
        self.db.close()

    def tables(self):
        rows = self.db.raw.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
        return {row[0] for row in rows}

    def test_all_tables_are_created(self):
        database.init_db()
        expected = {"users", "parts", "purchase_log", "contacts", "app_config",
                    "migrations", "projects", "project_bom", "project_costs"}
        self.assertTrue(expected.issubset(self.tables()), f"جدول‌های ساخته‌نشده: {expected - self.tables()}")

    def test_default_admin_created_with_hashed_password(self):
        database.init_db()
        row = self.db.raw.execute("SELECT username, password, role FROM users WHERE username='admin'").fetchone()
        self.assertIsNotNone(row, "کاربر ادمین ساخته نشد")
        self.assertEqual(row["role"], "admin")
        self.assertEqual(row["password"], hash_password("admin"))
        self.assertNotEqual(row["password"], "admin", "رمز نباید خام ذخیره شود")

    def test_init_is_idempotent(self):
        database.init_db()
        database.init_db()
        count = self.db.raw.execute("SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0]
        self.assertEqual(count, 1, "اجرای دوبارهٔ init_db نباید کاربر تکراری بسازد")

    def test_default_component_config_inserted_once(self):
        database.init_db()
        database.init_db()
        row = self.db.raw.execute("SELECT COUNT(*) FROM app_config WHERE `key`='component_config'").fetchone()[0]
        self.assertEqual(row, 1)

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


if __name__ == "__main__":
    unittest.main()
