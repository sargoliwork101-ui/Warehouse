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
    query = re.sub(r"\s+FOR\s+UPDATE\b", "", query, flags=re.IGNORECASE)
    query = query.replace("NOW()", "CURRENT_TIMESTAMP")
    query = query.replace("%s", "?")

    # --- ترجمهٔ DDL مخصوص MySQL برای اجرا روی SQLite (فقط در تست) ---
    query = query.replace("INT AUTO_INCREMENT PRIMARY KEY", "INTEGER PRIMARY KEY AUTOINCREMENT")
    query = re.sub(r"ENGINE=\w+\s*(DEFAULT\s+)?CHARSET=\w+", "", query)
    query = re.sub(r"VARCHAR\(\d+\)|CHAR\(\d+\)|LONGTEXT|TEXT", "TEXT", query)
    query = re.sub(r"DATETIME\s+DEFAULT\s+CURRENT_TIMESTAMP(\s+ON\s+UPDATE\s+CURRENT_TIMESTAMP)?",
                   "TEXT DEFAULT CURRENT_TIMESTAMP", query)
    query = query.replace("DOUBLE", "REAL")
    # SQLite از ایندکس پیشوندی MySQL مثل type(64) پشتیبانی نمی‌کند
    if re.match(r"^\s*CREATE\s+(?:UNIQUE\s+)?INDEX\b", query, flags=re.IGNORECASE):
        query = re.sub(r"\b([A-Za-z_][A-Za-z0-9_]*)\(\d+\)", r"\1", query)
    # [۰.۱۸۸] کلید یکتای نام‌دار MySQL داخل CREATE TABLE (`UNIQUE KEY name (a, b)`) در SQLite قالب بدون نام دارد
    query = re.sub(r"UNIQUE\s+KEY\s+`?\w+`?\s*\(", "UNIQUE (", query, flags=re.IGNORECASE)
    # SQLite نسخهٔ پایتون ۳.۱۱ تابع CONCAT ندارد؛ با || جایگزین می‌شود
    query = re.sub(r"CONCAT\(\s*([^,]+?)\s*,\s*([^)]+?)\s*\)", r"(\1 || \2)", query)
    return query


class FakeCursor:
    def __init__(self, connection, dictionary: bool = False):
        self._connection = connection
        self._raw = connection.raw.cursor()
        self._dictionary = dictionary
        self.lastrowid = 0
        self._precomputed = None

    def execute(self, sql, params=None):
        # پرس‌وجوهای information_schema (بررسی وجود ستون یا ایندکس — هم پارامتری و هم قدیمی) با PRAGMA شبیه‌سازی می‌شوند
        if "information_schema.COLUMNS" in sql:
            table_match = re.search(r"TABLE_NAME\s*=\s*'([^']+)'", sql)
            col_match = re.search(r"COLUMN_NAME\s*=\s*'([^']+)'", sql)
            table_name = table_match.group(1) if table_match else (params[0] if params and len(params) >= 2 else None)
            col_name = col_match.group(1) if col_match else (params[1] if params and len(params) >= 2 else None)
            found = 0
            if table_name and col_name:
                try:
                    info = self._connection.raw.execute(f"PRAGMA table_info(`{table_name}`)").fetchall()
                    found = 1 if any(row[1] == col_name for row in info) else 0
                except sqlite3.Error:
                    found = 0
            self._precomputed = [((found,),)]
            return self
        if "information_schema.STATISTICS" in sql:
            table_name = params[0] if params and len(params) >= 2 else None
            index_name = params[1] if params and len(params) >= 2 else None
            found = 0
            if table_name and index_name:
                try:
                    info = self._connection.raw.execute(f"PRAGMA index_list(`{table_name}`)").fetchall()
                    found = 1 if any(row[1] == index_name for row in info) else 0
                except sqlite3.Error:
                    found = 0
            self._precomputed = [((found,),)]
            return self
        self._precomputed = None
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
        if self._precomputed:
            rows = self._precomputed.pop(0)
            row = rows[0] if rows else None
            if row is None:
                return None
            return self._tuple_to_dict(row) if self._dictionary else tuple(row)
        return self._shape(self._raw.fetchone())

    def fetchall(self):
        if self._precomputed:
            rows = self._precomputed.pop(0)
            return [self._tuple_to_dict(r) if self._dictionary else tuple(r) for r in rows]
        return [self._shape(row) for row in self._raw.fetchall()]

    @staticmethod
    def _tuple_to_dict(row):
        return {f"c{i}": value for i, value in enumerate(row)}

    def close(self):
        self._raw.close()


class FakeConnection:
    def __init__(self, path: str = ":memory:"):
        self.raw = sqlite3.connect(path, check_same_thread=False)
        self.raw.row_factory = sqlite3.Row
        self.raw.execute("PRAGMA foreign_keys = ON")

    def cursor(self, dictionary: bool = False, **_kwargs):
        return FakeCursor(self, dictionary)

    def start_transaction(self):
        self.raw.execute("BEGIN")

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
    entry_date TEXT, part_code TEXT, part_description TEXT,
    list5 TEXT, list6 TEXT, list7 TEXT, list8 TEXT, list9 TEXT, list10 TEXT,
    dedup_hash TEXT
);
CREATE TABLE code_counters (
    prefix TEXT PRIMARY KEY,
    last_num INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version TEXT UNIQUE,
    applied_at TEXT DEFAULT CURRENT_TIMESTAMP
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
CREATE TABLE entry_receipts (
    request_id TEXT PRIMARY KEY, username TEXT NOT NULL, payload_hash TEXT NOT NULL,
    receipt_json TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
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
    total_parts_count INTEGER DEFAULT 0,
    production_count INTEGER DEFAULT 1,
    code VARCHAR(12) DEFAULT NULL,
    category VARCHAR(255) DEFAULT 'PRJ',
    attributes TEXT
);
CREATE TABLE project_bom (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER, part_id INTEGER, quantity INTEGER DEFAULT 1, sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
);
CREATE TABLE warehouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    note TEXT,
    is_default INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE warehouse_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    UNIQUE (warehouse_id, name),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
);
CREATE TABLE part_stock (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    part_id INTEGER NOT NULL,
    warehouse_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    location TEXT DEFAULT '',
    UNIQUE (part_id, warehouse_id),
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
);
CREATE TABLE stock_moves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    part_id INTEGER,
    warehouse_id INTEGER,
    kind TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    reference TEXT DEFAULT '',
    log_id INTEGER,
    note TEXT,
    username TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE product_stock (
    project_id INTEGER PRIMARY KEY,
    quantity INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE product_stock_warehouse (
    project_id INTEGER NOT NULL,
    warehouse_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    UNIQUE (project_id, warehouse_id),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
);
CREATE TABLE product_moves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    warehouse_id INTEGER,
    kind TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    note TEXT,
    username TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE project_components (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL, child_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1, sort_order INTEGER DEFAULT 0,
    UNIQUE (project_id, child_id),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (child_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE project_costs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER, description TEXT, cost REAL DEFAULT 0,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE print_settings (
    username TEXT PRIMARY KEY, settings_json TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE custom_icons (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    svg_text TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
"""


def create_schema(connection: FakeConnection) -> None:
    connection.raw.executescript(SCHEMA)
    connection.commit()
