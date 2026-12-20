# -*- coding: utf-8 -*-
"""
@file  Tester/test_create_missing_database.py
@brief ۰.۹۰ — اگر دیتابیس MySQL (گزینه ب) وجود نداشته باشد، هنگام اتصال
       به‌صورت خودکار یک دیتابیس خالی ساخته می‌شود تا نصب تازه بالا بیاید.
@note  پیش از پیاده‌سازی نوشته شد و باید قرمز باشد.
"""
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

try:
    import mysql.connector
    import server.core.database as database
    # کلاس خطای واقعی در لحظه import ذخیره می‌شود؛ چون برخی تست‌های دیگر
    # (مثلاً test_backup_routes) آن را سراسری به فیک عوض می‌کنند و برمی‌گردانند.
    REAL_ERROR = mysql.connector.Error
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "mysql-connector نصب نیست")
class CreateMissingDatabaseTest(unittest.TestCase):
    PARAMS = {'host': '127.0.0.1', 'user': 'root', 'password': 'x',
              'database': 'HY', 'port': 3306, 'charset': 'utf8mb4',
              'collation': 'utf8mb4_unicode_ci'}

    def setUp(self):
        # جداسازی از نشت سراسری `mysql.connector.Error` توسط تست‌های دیگر
        self._saved_error = mysql.connector.Error
        mysql.connector.Error = REAL_ERROR

    def tearDown(self):
        mysql.connector.Error = self._saved_error

    def _run_with_connect(self):
        with mock.patch.object(database.db_secrets, 'load_connection_settings',
                               return_value=dict(self.PARAMS)):
            return database.get_db_connection()

    def test_unknown_database_is_created_and_connection_retried(self):
        state = {'admin': 0, 'sql': []}

        class FakeCursor:
            def execute(self, sql, *a, **k):
                state['sql'].append(sql)
            def close(self):
                pass

        class FakeAdminConn:
            def cursor(self):
                return FakeCursor()
            def close(self):
                pass

        def fake_connect(**params):
            if 'database' in params:
                if state['admin'] == 0:
                    raise mysql.connector.Error(errno=1049, msg="Unknown database 'HY'")
                return 'final-conn'
            state['admin'] += 1
            return FakeAdminConn()

        with mock.patch.object(mysql.connector, 'connect', side_effect=fake_connect) as m:
            conn = self._run_with_connect()

        self.assertEqual(conn, 'final-conn', 'اتصال بعد از ساخت دیتابیس تکرار نشد')
        self.assertEqual(state['admin'], 1, 'اتصال ادمین برای CREATE DATABASE برقرار نشد')
        self.assertTrue(state['sql'], 'دستور CREATE DATABASE اجرا نشد')
        # ۱) شکست اول ۲) اتصال ادمین ۳) اتصال مجدد با دیتابیس
        self.assertEqual(m.call_count, 3)

    def test_create_database_statement_is_issued(self):
        executed = []

        class FakeCursor:
            def execute(self, sql, *a, **k):
                executed.append(sql)
            def close(self):
                pass

        class FakeAdminConn:
            def cursor(self):
                return FakeCursor()
            def close(self):
                pass

        def fake_connect(**params):
            if 'database' in params:
                if not executed:
                    raise mysql.connector.Error(errno=1049, msg="Unknown database 'HY'")
                return 'ok'
            return FakeAdminConn()

        with mock.patch.object(mysql.connector, 'connect', side_effect=fake_connect):
            self._run_with_connect()

        self.assertEqual(len(executed), 1, 'دستور CREATE DATABASE صادر نشد')
        self.assertIn('CREATE DATABASE IF NOT EXISTS', executed[0])
        self.assertIn('HY', executed[0])

    def test_other_errors_are_not_swallowed(self):
        def fake_connect(**params):
            raise mysql.connector.Error(errno=1045, msg='Access denied')

        with mock.patch.object(mysql.connector, 'connect', side_effect=fake_connect):
            with self.assertRaises(mysql.connector.Error) as ctx:
                self._run_with_connect()
        self.assertEqual(ctx.exception.errno, 1045)

    def test_no_database_creation_when_database_exists(self):
        calls = []

        def fake_connect(**params):
            calls.append(params)
            return 'ok'

        with mock.patch.object(mysql.connector, 'connect', side_effect=fake_connect):
            self._run_with_connect()

        self.assertEqual(len(calls), 1, 'اتصال بدون نیاز تکرار شد')
        self.assertIn('database', calls[0])


if __name__ == '__main__':
    unittest.main()
