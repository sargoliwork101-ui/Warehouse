# -*- coding: utf-8 -*-
"""
@file  Tester/fake_mysql.py
@brief جایگزین موقت MySQL با SQLite برای تست جریان‌های برنامه (فقط در تست، نه در برنامه)
@note  هیچ فایلی از برنامه با این ماژول اجرا نمی‌شود؛ تست‌ها آن را به‌جای mysql.connector می‌گذارند.
"""
import re
import sqlite3


class FakeMySQLError(Exception):
    """خطای شبیه‌سازی‌شدهٔ MySQL (برای تست مسیرهای خطا)"""

    def __init__(self, errno: int, message: str):
        super().__init__(message)
        self.errno = errno


def translate(sql: str) -> str:
    """تبدیل سادهٔ لهجهٔ MySQL به SQLite برای همان کوئری‌های برنامه"""
    query = sql
    query = re.sub(
        r"ON DUPLICATE KEY UPDATE\s+`?(\w+)`?\s*=\s*VALUES\(\s*`?(\w+)`?\s*\)",
        r"ON CONFLICT DO UPDATE SET `\1` = excluded.`\2`",
        query,
    )
    query = query.replace("NOW()", "CURRENT_TIMESTAMP")
    query = query.replace("%s", "?")
    return query


class FakeCursor:
    def __init__(self, connection, dictionary: bool = False):
        self._connection = connection
        self._raw = connection.raw.cursor()
        self._dictionary = dictionary
        self.lastrowid = 0

    def execute(self, sql, params=None):
        try:
            self._raw.execute(translate(sql), tuple(params or ()))
        except sqlite3.IntegrityError as exc:
            raise FakeMySQLError(1062, str(exc)) from exc
        self.lastrowid = self._raw.lastrowid
        return self

    def executemany(self, sql, seq):
        self._raw.executemany(translate(sql), [tuple(p) for p in seq])
        return self

    def _shape(self, row):
        if row is None:
            return None
        return dict(row) if self._dictionary else tuple(row)

    def fetchone(self):
        return self._shape(self._raw.fetchone())

    def fetchall(self):
        return [self._shape(row) for row in self._raw.fetchall()]

    def close(self):
        self._raw.close()


class FakeConnection:
    def __init__(self, path: str = ":memory:"):
        self.raw = sqlite3.connect(path, check_same_thread=False)
        self.raw.row_factory = sqlite3.Row
        self.raw.execute("PRAGMA foreign_keys = ON")

    def cursor(self, dictionary: bool = False, **_kwargs):
        return FakeCursor(self, dictionary)

    def commit(self):
        self.raw.commit()

    def rollback(self):
        self.raw.rollback()

    def close(self):
        # در برنامه هر درخواست اتصال خودش را می‌بندد؛ در تست اتصال مشترک باید باز بماند
        return None

    def is_connected(self):
        return True


SCHEMA = """
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'operator',
    full_name TEXT,
    mobile TEXT,
    permissions TEXT
);
CREATE TABLE parts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    val TEXT, watt TEXT, tolerance TEXT, package TEXT, type TEXT,
    buy_date TEXT, quantity INTEGER DEFAULT 0, toman_price REAL DEFAULT 0,
    reason TEXT, min_quantity INTEGER DEFAULT 1, vendor_name TEXT,
    last_modified_by TEXT, storage_location TEXT, tech TEXT,
    usd_rate REAL DEFAULT 0, purchase_links TEXT, invoice_number TEXT,
    entry_date TEXT, part_code TEXT,
    list5 TEXT, list6 TEXT, list7 TEXT, list8 TEXT, list9 TEXT, list10 TEXT
);
CREATE TABLE purchase_log (
    log_id INTEGER PRIMARY KEY AUTOINCREMENT,
    part_id INTEGER, val TEXT, quantity_added INTEGER, unit_price REAL,
    vendor_name TEXT, purchase_date TEXT, reason TEXT,
    timestamp TEXT DEFAULT CURRENT_TIMESTAMP, operation_type TEXT,
    username TEXT, watt TEXT, tolerance TEXT, package TEXT, type TEXT,
    storage_location TEXT, tech TEXT, usd_rate REAL,
    invoice_number TEXT, part_code TEXT, edit_reason TEXT,
    list5 TEXT, list6 TEXT, list7 TEXT, list8 TEXT, list9 TEXT, list10 TEXT
);
CREATE TABLE contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, phone TEXT, mobile TEXT, fax TEXT,
    website TEXT, email TEXT, address TEXT, notes TEXT
);
CREATE TABLE app_config (`key` TEXT PRIMARY KEY, `value` TEXT);
CREATE TABLE projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    last_modified TEXT DEFAULT CURRENT_TIMESTAMP,
    conversion_rate REAL DEFAULT 0,
    part_profit REAL DEFAULT 0,
    total_price_usd REAL DEFAULT 0,
    total_parts_count INTEGER DEFAULT 0
);
CREATE TABLE project_bom (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER, part_id INTEGER, quantity INTEGER DEFAULT 1, sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
);
CREATE TABLE project_costs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER, description TEXT, cost REAL DEFAULT 0,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
"""


def create_schema(connection: FakeConnection) -> None:
    connection.raw.executescript(SCHEMA)
    connection.commit()
