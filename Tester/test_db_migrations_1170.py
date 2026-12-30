# -*- coding: utf-8 -*-
"""
@file  Tester/test_db_migrations_1170.py
@brief آزمون مهار خطای MySQL 1170 در ensure_index_safe تا مهاجرت‌های بعدی (مثل dedup_hash) متوقف نشوند
"""
import unittest

from server.core.db_migrations import ensure_index_safe, run_migrations


class _FakeMySQLError1170(Exception):
    def __init__(self, msg="1170 (42000): BLOB/TEXT column 'timestamp' used in key specification without a key length"):
        super().__init__(msg)
        self.errno = 1170


class _FakeCursor:
    def __init__(self, state):
        self.state = state
        self._rows = []
        # [۰.۱۹۵] کورسر واقعی MySQL بعد از INSERT شناسهٔ ردیف را می‌دهد؛ مهاجرت‌های
        # انبار (۰۱۲) انبار پیش‌فرض را با همین شناسه برمی‌گردانند، پس فیک هم باید داشته باشد.
        self.lastrowid = 1

    def execute(self, sql, params=None):
        self.state["executed"].append(sql)
        if "information_schema.statistics" in sql:
            self._rows = [(0,)]
        elif "information_schema.columns" in sql:
            # dedup_hash هنوز وجود ندارد تا ببینیم آیا مهاجرت 003 اجرا می‌شود یا نه
            self._rows = [(0,)]
        elif "SELECT version FROM migrations" in sql:
            self._rows = []
        elif "SELECT id, val" in sql:
            self._rows = []
        elif "CREATE INDEX `idx_purchase_log_timestamp`" in sql:
            raise _FakeMySQLError1170()
        elif "INSERT INTO migrations" in sql and params:
            self.state["applied"].append(params[0])

    def fetchone(self):
        return self._rows[0] if self._rows else None

    def fetchall(self):
        return list(self._rows)

    def executemany(self, sql, seq):
        pass

    def close(self):
        pass


class _FakeConn:
    def __init__(self):
        self.state = {"executed": [], "applied": [], "commits": 0}

    def cursor(self, dictionary=False):
        return _FakeCursor(self.state)

    def commit(self):
        self.state["commits"] += 1


class Migration1170Test(unittest.TestCase):
    def test_ensure_index_safe_skips_mysql_error_1170(self):
        conn = _FakeConn()
        ensure_index_safe(conn, "purchase_log", "idx_purchase_log_timestamp", "timestamp", is_mysql=True)

    def test_run_migrations_continues_to_003_after_1170(self):
        conn = _FakeConn()
        newly = run_migrations(conn, is_mysql=True)
        self.assertIn("001_core_indexes", newly)
        self.assertIn("002_part_code_counters", newly)
        self.assertIn("003_parts_dedup_hash", newly)
        self.assertTrue(
            any("ADD COLUMN `dedup_hash`" in sql for sql in conn.state["executed"]),
            "ستون dedup_hash باید حتی پس از خطای 1170 روی timestamp اضافه شود",
        )


if __name__ == "__main__":
    unittest.main()
