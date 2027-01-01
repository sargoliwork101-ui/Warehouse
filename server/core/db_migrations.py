# -*- coding: utf-8 -*-
# نسخه: 0.131
"""
مهاجرت‌های نسخه‌دار پایگاه‌داده و ابزارهای هم‌زمانی امن (سازگار با MySQL 8 و تست‌های SQLite).
- ثبت تاریخچهٔ مهاجرت‌ها در جدول `migrations` (idempotent)
- ساخت ایندکس‌های هسته‌ای برای جستجو، BOM و گزارش‌های تاریخی
- شمارندهٔ اتمی کد قطعه (`code_counters`) برای جلوگیری از Race Condition ثبت هم‌زمان
- هش یکپارچهٔ تشخیص تکراری (`dedup_hash`) برای حذف قفل اسکن کل جدول در InnoDB
"""
from __future__ import annotations

import hashlib
import json
import logging
import re
from datetime import datetime
from typing import Any

from server.core.product_stock import opening_balances as product_opening_balances
from server.core.warehouse_stock import opening_balances, reconcile_with_totals
from server.core.warehouses import import_legacy_addresses, retire_general_locations
from server.core.custom_icons import custom_icon_table_ddl

logger = logging.getLogger(__name__)

_IDENT_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]{0,63}$")

DEDUP_COLUMNS: tuple[str, ...] = (
    "val",
    "watt",
    "tolerance",
    "package",
    "type",
    "tech",
    "storage_location",
)


def _check_ident(name: str) -> str:
    if not _IDENT_RE.fullmatch(name or ""):
        raise ValueError(f"شناسه SQL نامعتبر است: {name!r}")
    return name


def compute_part_dedup_hash(
    val: Any = "",
    watt: Any = "",
    tolerance: Any = "",
    package: Any = "",
    part_type: Any = "",
    tech: Any = "",
    storage_location: Any = "",
) -> str:
    """محاسبهٔ SHA-256 قطعی روی ۷ فیلد کلیدی ادغام قطعه."""
    canonical = [
        "" if field is None else str(field)
        for field in (val, watt, tolerance, package, part_type, tech, storage_location)
    ]
    raw = json.dumps(canonical, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def _column_exists(cursor, table: str, column: str, is_mysql: bool) -> bool:
    table = _check_ident(table)
    column = _check_ident(column)
    if is_mysql:
        cursor.execute(
            "SELECT COUNT(*) FROM information_schema.COLUMNS "
            "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s AND COLUMN_NAME = %s",
            (table, column),
        )
        row = cursor.fetchone()
        return bool(row and (row[0] if not isinstance(row, dict) else next(iter(row.values()))))
    cursor.execute(f"PRAGMA table_info(`{table}`)")
    return any(r[1] == column for r in cursor.fetchall())


def _index_exists(cursor, table: str, index_name: str, is_mysql: bool) -> bool:
    table = _check_ident(table)
    index_name = _check_ident(index_name)
    if is_mysql:
        cursor.execute(
            "SELECT COUNT(*) FROM information_schema.STATISTICS "
            "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s AND INDEX_NAME = %s",
            (table, index_name),
        )
        row = cursor.fetchone()
        return bool(row and (row[0] if not isinstance(row, dict) else next(iter(row.values()))))
    cursor.execute(f"PRAGMA index_list(`{table}`)")
    return any(r[1] == index_name for r in cursor.fetchall())


def ensure_column_safe(conn, table: str, column: str, column_ddl: str, is_mysql: bool = True) -> None:
    """افزودن ایمن ستون با بررسی قبلی وجود آن و اعتبارسنجی شناسه."""
    table = _check_ident(table)
    column = _check_ident(column)
    cursor = conn.cursor()
    try:
        if not _column_exists(cursor, table, column, is_mysql):
            logger.info("Adding missing column %s.%s", table, column)
            cursor.execute(f"ALTER TABLE `{table}` ADD COLUMN `{column}` {column_ddl}")
            conn.commit()
    finally:
        cursor.close()


def ensure_index_safe(
    conn,
    table: str,
    index_name: str,
    mysql_cols_ddl: str,
    sqlite_cols_ddl: str | None = None,
    is_mysql: bool = True,
) -> None:
    """ساخت ایمن ایندکس بدون خطا در اجراهای تکراری."""
    table = _check_ident(table)
    index_name = _check_ident(index_name)
    cols_ddl = mysql_cols_ddl if is_mysql else (sqlite_cols_ddl or mysql_cols_ddl)
    cursor = conn.cursor()
    try:
        if not _index_exists(cursor, table, index_name, is_mysql):
            try:
                cursor.execute(f"CREATE INDEX `{index_name}` ON `{table}` ({cols_ddl})")
                conn.commit()
            except Exception as exc:
                # در دیتابیس‌های MySQL قدیمی، ستون‌های متنی (TEXT/BLOB) بدون طول کلید خطای 1170 می‌دهند؛
                # این ایندکس را با هشدار رد می‌کنیم تا مهاجرت‌های بعدی (مثل dedup_hash) متوقف نشوند.
                if is_mysql and (getattr(exc, "errno", None) == 1170 or "1170" in str(exc)):
                    logger.warning("Index %s on %s skipped due to MySQL 1170: %s", index_name, table, exc)
                else:
                    raise
    finally:
        cursor.close()


def _migration_001_core_indexes(conn, is_mysql: bool) -> None:
    ensure_index_safe(conn, "purchase_log", "idx_purchase_log_part_op_id", "part_id, log_id", is_mysql=is_mysql)
    ensure_index_safe(conn, "purchase_log", "idx_purchase_log_timestamp", "timestamp", is_mysql=is_mysql)
    ensure_index_safe(
        conn,
        "entry_receipts",
        "idx_entry_receipts_created_req",
        "created_at, request_id",
        is_mysql=is_mysql,
    )
    ensure_index_safe(
        conn,
        "parts",
        "idx_parts_type_code",
        "type(64), part_code",
        sqlite_cols_ddl="type, part_code",
        is_mysql=is_mysql,
    )
    ensure_index_safe(conn, "project_bom", "idx_project_bom_project_sort", "project_id, sort_order", is_mysql=is_mysql)
    ensure_index_safe(conn, "project_bom", "idx_project_bom_part_id", "part_id", is_mysql=is_mysql)
    ensure_index_safe(conn, "project_costs", "idx_project_costs_project_id", "project_id", is_mysql=is_mysql)


def _migration_002_part_code_counters(conn, is_mysql: bool) -> None:
    cursor = conn.cursor()
    try:
        ddl = (
            "CREATE TABLE IF NOT EXISTS code_counters ("
            "prefix VARCHAR(32) PRIMARY KEY, "
            "last_num INT NOT NULL DEFAULT 0"
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            if is_mysql
            else "CREATE TABLE IF NOT EXISTS code_counters ("
            "prefix TEXT PRIMARY KEY, "
            "last_num INTEGER NOT NULL DEFAULT 0"
            ")"
        )
        cursor.execute(ddl)
        conn.commit()
    finally:
        cursor.close()


def backfill_parts_dedup_hash(conn, batch_size: int = 500) -> int:
    """پر کردن مقدار `dedup_hash` برای ردیف‌های قدیمی در دسته‌های کوچک تا جدول قفل نشود."""
    updated_total = 0
    read_cur = conn.cursor(dictionary=True)
    write_cur = conn.cursor()
    try:
        while True:
            read_cur.execute(
                "SELECT id, val, watt, tolerance, package, type, tech, storage_location "
                "FROM parts WHERE dedup_hash IS NULL OR dedup_hash = '' LIMIT %s",
                (batch_size,),
            )
            rows = read_cur.fetchall()
            if not rows:
                break
            updates = [
                (
                    compute_part_dedup_hash(
                        r.get("val"),
                        r.get("watt"),
                        r.get("tolerance"),
                        r.get("package"),
                        r.get("type"),
                        r.get("tech"),
                        r.get("storage_location"),
                    ),
                    r["id"],
                )
                for r in rows
            ]
            write_cur.executemany("UPDATE parts SET dedup_hash = %s WHERE id = %s", updates)
            conn.commit()
            updated_total += len(updates)
    finally:
        read_cur.close()
        write_cur.close()
    return updated_total


def _migration_003_parts_dedup_hash(conn, is_mysql: bool) -> None:
    col_ddl = "CHAR(64)" if is_mysql else "TEXT"
    ensure_column_safe(conn, "parts", "dedup_hash", col_ddl, is_mysql=is_mysql)
    ensure_index_safe(conn, "parts", "idx_parts_dedup_hash", "dedup_hash", is_mysql=is_mysql)
    backfill_parts_dedup_hash(conn)


def _migration_004_parts_type_val_index(conn, is_mysql: bool) -> None:
    """ایندکس ترکیبیِ «دسته + مقدار» برای جستجوی برابری دقیقِ پیشنهاد ادغام (۰.۱۸۰).

    ستون `type` در ایندکس موجود `idx_parts_type_code` هست، ولی جستجوی پیشنهاد ادغام همیشه
    با `type` و `val` شروع می‌شود؛ این ایندکس همان مسیر را پوشش می‌دهد تا با کتابخانهٔ بزرگ
    هم پاسخ هر تایپ سریع بماند. افزودنی و بی‌خطر است و هیچ داده‌ای را تغییر نمی‌دهد.
    """
    ensure_index_safe(
        conn,
        "parts",
        "idx_parts_type_val",
        "type(64), val(64)",
        sqlite_cols_ddl="type, val",
        is_mysql=is_mysql,
    )


def _migration_005_projects_production_count(conn, is_mysql: bool) -> None:
    """ستون «تعداد تولید» برای پروژه‌ها (۰.۱۸۵).

    چرا: مبلغ نهایی پروژه = (قطعات + هزینه‌های جانبی) × تعداد تولید. این تعداد تا امروز
    فقط در حالت صفحه ذخیره می‌شد و با بستن پروژه فراموش می‌شد؛ در نتیجه مبلغ کارت پروژه
    (که عکسِ ذخیره‌شده است) با مبلغ لحظه‌ای داخل پروژه یکی نمی‌شد. حالا هم ذخیره می‌شود و
    هم برای پروژه‌های قدیمی از نسبت `total_parts_count` به مجموع تعداد BOM بازسازی می‌شود.
    """
    ensure_column_safe(conn, "projects", "production_count", "INT DEFAULT 1", is_mysql=is_mysql)

    # بازسازی پروژه‌های قدیمی: تعداد تولید = مجموع قطعات کل ÷ مجموع تعداد ردیف‌های BOM
    cursor = conn.cursor()
    try:
        cursor.execute(
            "SELECT p.id, p.total_parts_count, "
            "(SELECT SUM(b.quantity) FROM project_bom b WHERE b.project_id = p.id) AS bom_qty "
            "FROM projects p"
        )
        rows = cursor.fetchall()
        updates = []
        for row in rows:
            if isinstance(row, dict):
                project_id, total_count, bom_qty = row["id"], row["total_parts_count"], row["bom_qty"]
            else:
                project_id, total_count, bom_qty = row[0], row[1], row[2]
            total_count = int(total_count or 0)
            bom_qty = int(bom_qty or 0)
            count = max(1, round(total_count / bom_qty)) if bom_qty > 0 and total_count > 0 else 1
            updates.append((count, project_id))
        if updates:
            write_cur = conn.cursor()
            try:
                write_cur.executemany("UPDATE projects SET production_count = %s WHERE id = %s", updates)
                conn.commit()
            finally:
                write_cur.close()
    finally:
        cursor.close()


def _migration_006_projects_code(conn, is_mysql: bool) -> None:
    """ستون کد پروژه (کد محصول) و ایندکس یکتا (۰.۱۸۷).

    چرا: هر پروژه باید در انبار شناسه داشته باشد تا محصول ساخته‌شده با همان کد وارد انبار شود
    و واحد فروش با همان کد خروج بزند. قالب کد مثل کدینگ انبار است (سه حرف + نه رقم = ۱۲ کاراکتر)
    و مقدارش را کاربر وارد می‌کند؛ پروژه‌های قدیمی خالی می‌مانند و بعداً کد می‌گیرند
    (تصمیم صاحب پروژه)، پس هیچ کدی حدس زده یا بازسازی نمی‌شود.
    """
    ensure_column_safe(conn, "projects", "code", "VARCHAR(12) DEFAULT NULL", is_mysql=is_mysql)
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE UNIQUE INDEX idx_projects_code_unique ON projects (code)")
    except Exception as exc:  # ایندکس ممکن است از قبل باشد؛ خطا باید دیده شود، نه بی‌صدا
        logger.info("Unique project code index skipped: %s", exc)
    finally:
        cursor.close()


def _migration_007_project_components(conn, is_mysql: bool) -> None:
    """جدول زیرپروژه‌ها (۰.۱۸۸).

    چرا: هر پروژه باید بتواند چند پروژهٔ کوچک‌تر را با تعداد در خود داشته باشد و بهای هر عدد
    از خود آن زیرپروژه خوانده شود. جدول تازه و افزودنی است؛ هیچ ستونی به جدول‌های موجود اضافه
    نمی‌شود تا BOM فعلی و گزارش‌های موجود دست‌نخورده بمانند.
    """
    cursor = conn.cursor()
    try:
        if is_mysql:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS project_components ("
                "id INT AUTO_INCREMENT PRIMARY KEY, "
                "project_id INT NOT NULL, child_id INT NOT NULL, "
                "quantity INT DEFAULT 1, sort_order INT DEFAULT 0, "
                "UNIQUE KEY uniq_project_child (project_id, child_id), "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE, "
                "FOREIGN KEY (child_id) REFERENCES projects(id) ON DELETE CASCADE"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
        else:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS project_components ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "project_id INTEGER NOT NULL, child_id INTEGER NOT NULL, "
                "quantity INTEGER DEFAULT 1, sort_order INTEGER DEFAULT 0, "
                "UNIQUE (project_id, child_id), "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE, "
                "FOREIGN KEY (child_id) REFERENCES projects(id) ON DELETE CASCADE)"
            )
    finally:
        cursor.close()


def _migration_008_product_stock(conn, is_mysql: bool) -> None:
    """انبار محصول (۰.۱۸۹).

    چرا: تا این نسخه موجودی فقط برای قطعه بود و محصول ساخته‌شده هیچ جایی ثبت نمی‌شد؛ در نتیجه
    زیرپروژه نمی‌توانست موجودی نشان دهد. دو جدول تازه و افزودنی: `product_stock` (موجودی هر
    محصول) و `product_moves` (سند هر ورود/خروج). هیچ جدول یا ستون موجودی تغییر نمی‌کند و
    هیچ موجودی خودکار ساخته نمی‌شود.
    """
    cursor = conn.cursor()
    try:
        if is_mysql:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS product_stock ("
                "project_id INT PRIMARY KEY, quantity INT NOT NULL DEFAULT 0, "
                "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS product_moves ("
                "id INT AUTO_INCREMENT PRIMARY KEY, project_id INT NOT NULL, "
                "kind VARCHAR(16) NOT NULL, quantity INT NOT NULL, note VARCHAR(255), "
                "username VARCHAR(64), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
        else:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS product_stock ("
                "project_id INTEGER PRIMARY KEY, quantity INTEGER NOT NULL DEFAULT 0, "
                "updated_at TEXT DEFAULT CURRENT_TIMESTAMP, "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE)"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS product_moves ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, project_id INTEGER NOT NULL, "
                "kind TEXT NOT NULL, quantity INTEGER NOT NULL, note TEXT, "
                "username TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE)"
            )
    finally:
        cursor.close()


def _migration_009_warehouses(conn, is_mysql: bool) -> None:
    """دادهٔ پایهٔ انبارها (۰.۱۹۰).

    چرا: آدرس نگهداری همهٔ قطعات در یک فهرست مشترک (`component_config.General.locations`) بود و
    هیچ انباری تعریف نشده بود؛ پس نه چند انبار ممکن بود، نه آدرس مخصوص هر انبار. این مهاجرت
    جدول‌های انبار، آدرس‌های هر انبار، موجودی هر قلم در هر انبار و سند حرکات را می‌سازد، یک انبار
    پیش‌فرض «انبار اصلی» می‌سازد، آدرس‌های فعلی را به آن منتقل می‌کند و موجودی فعلی قطعات را در
    همان انبار می‌نشاند. همه‌چیز افزودنی است و هیچ ستون یا عددی از جدول‌های موجود عوض نمی‌شود.
    """
    cursor = conn.cursor(dictionary=True)
    try:
        if is_mysql:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS warehouses ("
                "id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(64) NOT NULL, note VARCHAR(255), "
                "is_default TINYINT DEFAULT 0, is_active TINYINT DEFAULT 1, "
                "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS warehouse_locations ("
                "id INT AUTO_INCREMENT PRIMARY KEY, warehouse_id INT NOT NULL, name VARCHAR(64) NOT NULL, "
                "sort_order INT DEFAULT 0, UNIQUE KEY uniq_warehouse_location (warehouse_id, name), "
                "FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS part_stock ("
                "id INT AUTO_INCREMENT PRIMARY KEY, part_id INT NOT NULL, warehouse_id INT NOT NULL, "
                "quantity INT NOT NULL DEFAULT 0, UNIQUE KEY uniq_part_warehouse (part_id, warehouse_id), "
                "FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE, "
                "FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS stock_moves ("
                "id INT AUTO_INCREMENT PRIMARY KEY, part_id INT, warehouse_id INT, "
                "kind VARCHAR(16) NOT NULL, quantity INT NOT NULL, note VARCHAR(255), "
                "username VARCHAR(64), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
        else:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS warehouses ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, note TEXT, "
                "is_default INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1, "
                "created_at TEXT DEFAULT CURRENT_TIMESTAMP)"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS warehouse_locations ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, warehouse_id INTEGER NOT NULL, "
                "name TEXT NOT NULL, sort_order INTEGER DEFAULT 0, UNIQUE (warehouse_id, name), "
                "FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE)"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS part_stock ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, part_id INTEGER NOT NULL, "
                "warehouse_id INTEGER NOT NULL, quantity INTEGER NOT NULL DEFAULT 0, "
                "UNIQUE (part_id, warehouse_id), "
                "FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE, "
                "FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE)"
            )
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS stock_moves ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, part_id INTEGER, warehouse_id INTEGER, "
                "kind TEXT NOT NULL, quantity INTEGER NOT NULL, note TEXT, username TEXT, "
                "created_at TEXT DEFAULT CURRENT_TIMESTAMP)"
            )

        # --- دادهٔ اولیه: یک انبار پیش‌فرض، آدرس‌های فعلی و موجودی فعلی قطعات
        # نکته: برخی تست‌ها اتصال ساختگی دارند که نتیجهٔ SELECT برنمی‌گرداند؛ در آن حالت
        # فقط DDL انجام می‌شود و ساخت انبار پیش‌فرض به زمان اجرا (ensure_default_warehouse) می‌ماند.
        cursor.execute("SELECT COUNT(*) AS total FROM warehouses")
        count_row = cursor.fetchone()
        if not count_row or int((count_row or {}).get("total", 0) or 0) == 0:
            cursor.execute(
                "INSERT INTO warehouses (name, note, is_default, is_active) VALUES (%s, %s, 1, 1)",
                ("انبار اصلی", "انبار پیش‌فرض برنامه"),
            )
        cursor.execute("SELECT id FROM warehouses WHERE is_default=1")
        row = cursor.fetchone()
        if not row:
            cursor.execute("SELECT id FROM warehouses ORDER BY id")
            row = cursor.fetchone()
        if not row:
            return
        default_id = int(row["id"])
        cursor.execute("UPDATE warehouses SET is_default=1 WHERE id=%s", (default_id,))

        cursor.execute("SELECT value FROM app_config WHERE `key`='component_config'")
        config_row = cursor.fetchone()
        addresses = []
        if config_row and config_row.get("value"):
            try:
                import json
                config = json.loads(config_row["value"])
                addresses = (config.get("General") or {}).get("locations") or []
            except (ValueError, AttributeError):
                addresses = []
        cursor.execute("SELECT COUNT(*) AS total FROM warehouse_locations WHERE warehouse_id=%s", (default_id,))
        if int((cursor.fetchone() or {}).get("total", 0) or 0) == 0:
            for order, name in enumerate(addresses):
                clean = " ".join(str(name or "").split())[:64]
                if not clean:
                    continue
                cursor.execute(
                    "INSERT INTO warehouse_locations (warehouse_id, name, sort_order) VALUES (%s, %s, %s)",
                    (default_id, clean, order),
                )

        cursor.execute("SELECT p.id AS part_id, p.quantity AS quantity FROM parts p "
                       "LEFT JOIN part_stock pem ON pem.part_id = p.id AND pem.warehouse_id = %s "
                       "WHERE pem.id IS NULL", (default_id,))
        for part in (cursor.fetchall() or []):
            # ردیف‌های بدون شناسه (دادهٔ قدیمی/آزمایشی) موجودی ندارند و نادیده گرفته می‌شوند.
            if part.get("part_id") is None:
                continue
            cursor.execute(
                "INSERT INTO part_stock (part_id, warehouse_id, quantity) VALUES (%s, %s, %s)",
                (int(part["part_id"]), default_id, int(part["quantity"] or 0)),
            )
    finally:
        cursor.close()


def _migration_010_warehouse_stock(conn, is_mysql: bool) -> None:
    """موجودی هر انبار (۰.۱۹۱).

    چرا: در نسخهٔ ۰.۱۹۰ جدول‌های انبار ساخته شد ولی عددها دست نخوردند. این مهاجرت
    ستون‌های لازم برای سند کامل (`stock_moves.reference`) و آدرس هر قلم در هر انبار
    (`part_stock.location`) را اضافه می‌کند و موجودی قبلی هر قطعه را یک‌بار به شکل
    «سند افتتاحیه» در انبار پیش‌فرض می‌نشاند تا از این پس جمع اسناد = موجودی کل باشد.
    """
    ensure_column_safe(conn, "stock_moves", "reference", "VARCHAR(128) DEFAULT ''", is_mysql=is_mysql)
    ensure_column_safe(conn, "part_stock", "location", "VARCHAR(64) DEFAULT ''", is_mysql=is_mysql)
    ensure_column_safe(conn, "stock_moves", "log_id", "INT", is_mysql=is_mysql)
    cursor = conn.cursor()
    try:
        opening_balances(cursor)
        conn.commit()
    finally:
        cursor.close()


def _migration_011_legacy_addresses(conn, is_mysql: bool) -> None:
    """آدرس‌های قدیمی (۰.۱۹۲).

    چرا: تا ۰.۱۹۱ آدرس‌ها یک فهرست مشترک در `component_config.General.locations` بودند و
    روی خود قطعه هم متن آزاد ثبت می‌شد. این مهاجرت همهٔ آن‌ها را یک‌بار و بدون تکرار به
    «انبار اصلی» می‌آورد تا هیچ آدرسی گم نشود و ترتیب موجود هم دست نخورد.
    """
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT value FROM app_config WHERE `key`='component_config'")
        row = cursor.fetchone()
        config_locations = []
        if row:
            raw = row["value"] if isinstance(row, dict) else row[0]
            if raw:
                try:
                    config_locations = (json.loads(raw).get("General") or {}).get("locations") or []
                except (ValueError, AttributeError):
                    config_locations = []
        import_legacy_addresses(cursor, config_locations)
        conn.commit()
    finally:
        cursor.close()


def _migration_012_stock_to_main_warehouse(conn, is_mysql: bool) -> None:
    """موجودی قبلی در «انبار اصلی» (۰.۱۹۵).

    چرا: در برخی نصب‌ها تراز افتتاحیهٔ مهاجرت ۰.۱۹۱ انجام نشده بود و کاربر روی عدد
    موجودی کلیک می‌کرد و در همهٔ انبارها صفر می‌دید. این مهاجرت یک‌بار همهٔ موجودی
    قبلی را در انبار اصلی می‌نشاند (با سند `opening`) و اگر جمع انبارها از عدد کل
    بیشتر بود، مازاد را برمی‌دارد. بعد از این، جمع انبارها همیشه = عدد لیست است.
    """
    cursor = conn.cursor()
    try:
        fixed = reconcile_with_totals(cursor, datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
        conn.commit()
        if fixed:
            print(f"[MIGRATION] 012_stock_to_main_warehouse: {fixed} part(s) moved into main warehouse")
    finally:
        cursor.close()


def _migration_013_product_stock_warehouse(conn, is_mysql: bool) -> None:
    """موجودی محصول به تفکیک انبار (۰.۱۹۸ - فاز ۲).

    چرا: تا ۰.۱۹۷ موجودی هر محصول یک عدد کل بود، در حالی که قطعه‌ها از ۰.۱۹۱ در هر انبار جدا
    شمرده می‌شوند. این مهاجرت جدول `product_stock_warehouse` و ستون `warehouse_id` روی سندهای
    محصول را می‌سازد و موجودی قبلی را با یک سند `opening` به «انبار اصلی» می‌برد؛ هیچ عددی
    پاک یا صفر نمی‌شود و اجرای دوباره بی‌اثر است.
    """
    cursor = conn.cursor()
    try:
        if is_mysql:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS product_stock_warehouse ("
                "project_id INT NOT NULL, warehouse_id INT NOT NULL, "
                "quantity INT NOT NULL DEFAULT 0, "
                "UNIQUE KEY uniq_product_warehouse (project_id, warehouse_id), "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE, "
                "FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE"
                ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            )
        else:
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS product_stock_warehouse ("
                "project_id INTEGER NOT NULL, warehouse_id INTEGER NOT NULL, "
                "quantity INTEGER NOT NULL DEFAULT 0, "
                "UNIQUE (project_id, warehouse_id), "
                "FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE, "
                "FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE)"
            )
        conn.commit()
        ensure_column_safe(conn, "product_moves", "warehouse_id", "INT NULL", is_mysql)
        moved = product_opening_balances(cursor, datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
        conn.commit()
        if moved:
            print(f"[MIGRATION] 013_product_stock_warehouse: {moved} product(s) moved into main warehouse")
    finally:
        cursor.close()


def _migration_014_project_categories(conn, is_mysql: bool) -> None:
    """دستهٔ مستقل پروژه و انتقال همهٔ پروژه‌های موجود به `PRJ` (۰.۲.۲۱).

    ستون‌ها افزودنی و idempotent‌اند. کد موجود پروژه بازنویسی نمی‌شود؛ اصلاح
    پیشوند در اولین ویرایش یا تغییر پیشوند دسته، با حفظ نه رقم انجام می‌شود.
    """
    from server.core.config import DEFAULT_PROJECT_CONFIG
    from server.core.project_categories import PROJECT_CONFIG_KEY

    ensure_column_safe(conn, "projects", "category", "VARCHAR(255) DEFAULT 'PRJ'", is_mysql=is_mysql)
    ensure_column_safe(conn, "projects", "attributes", "TEXT", is_mysql=is_mysql)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT `key` FROM app_config WHERE `key` = %s", (PROJECT_CONFIG_KEY,))
        config_row = cursor.fetchone()
        if not config_row:
            cursor.execute(
                "INSERT INTO app_config (`key`, `value`) VALUES (%s, %s)",
                (PROJECT_CONFIG_KEY, json.dumps(DEFAULT_PROJECT_CONFIG, ensure_ascii=False)),
            )
            # در اولین اجرای این مهاجرت، همهٔ پروژه‌های قدیمی (حتی اگر ستون
            # category از قبل با مقدار دیگری وجود داشته باشد) به PRJ می‌روند.
            cursor.execute("UPDATE projects SET category = 'PRJ'")
        else:
            # اجراهای بعدی idempotent‌اند و دسته‌های کاربرپسند را بازنویسی نمی‌کنند.
            cursor.execute("UPDATE projects SET category = 'PRJ' WHERE category IS NULL OR category = ''")
        cursor.execute("UPDATE projects SET attributes = '{}' WHERE attributes IS NULL")
        conn.commit()
    finally:
        cursor.close()


def _migration_015_move_general_locations(conn, is_mysql: bool) -> None:
    """انتقال فهرست مشترک آدرس‌ها و بازنشستگی کلید قدیمی `General.locations`.

    مهاجرت‌های 009 و 011 پیش‌تر این آدرس‌ها را به `warehouse_locations` آورده‌اند.
    این مهاجرت برای دیتابیس‌هایی که آن مهاجرت‌ها قبلاً ثبت شده‌اند هم اجرا می‌شود:
    هر آدرسی که هنوز در جدول انبار نیست اضافه می‌کند و فقط بعد از موفقیت انتقال،
    کلید قدیمی را از JSON تنظیمات حذف می‌کند. `parts.storage_location` و سایر
    تنظیمات General دست‌نخورده می‌مانند.
    """
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT `value` FROM app_config WHERE `key` = %s", ('component_config',))
        row = cursor.fetchone()
        if not row or not row.get('value'):
            conn.commit()
            return
        try:
            stored = json.loads(row['value'])
        except (TypeError, ValueError):
            # JSON خراب را بازنویسی نمی‌کنیم؛ دادهٔ کاربر نباید با یک مهاجرت از بین برود.
            conn.commit()
            return
        general = stored.get('General') if isinstance(stored, dict) else None
        if not isinstance(general, dict) or 'locations' not in general:
            conn.commit()
            return

        # اگر انتقال استثنا بدهد، به‌روزرسانی JSON و ثبت migration انجام نمی‌شود.
        if retire_general_locations(cursor, stored):
            cursor.execute(
                "UPDATE app_config SET `value` = %s WHERE `key` = %s",
                (json.dumps(stored, ensure_ascii=False), 'component_config'),
            )
        conn.commit()
    finally:
        cursor.close()


def _migration_016_custom_icons(conn, is_mysql: bool) -> None:
    """جدول آیکون‌های سفارشیِ امن؛ بدون نوشتن در تنظیمات کاربر."""
    cursor = conn.cursor()
    try:
        cursor.execute(custom_icon_table_ddl(is_mysql=is_mysql))
        conn.commit()
    finally:
        cursor.close()


MIGRATIONS = (
    ("001_core_indexes", _migration_001_core_indexes),
    ("002_part_code_counters", _migration_002_part_code_counters),
    ("003_parts_dedup_hash", _migration_003_parts_dedup_hash),
    ("004_parts_type_val_index", _migration_004_parts_type_val_index),
    ("005_projects_production_count", _migration_005_projects_production_count),
    ("006_projects_code", _migration_006_projects_code),
    ("007_project_components", _migration_007_project_components),
    ("008_product_stock", _migration_008_product_stock),
    ("009_warehouses", _migration_009_warehouses),
    ("010_warehouse_stock", _migration_010_warehouse_stock),
    ("011_legacy_addresses", _migration_011_legacy_addresses),
    ("012_stock_to_main_warehouse", _migration_012_stock_to_main_warehouse),
    ("013_product_stock_warehouse", _migration_013_product_stock_warehouse),
    ("014_project_categories", _migration_014_project_categories),
    ("015_move_general_locations", _migration_015_move_general_locations),
    ("016_custom_icons", _migration_016_custom_icons),
)


def run_migrations(conn, is_mysql: bool = True) -> list[str]:
    """اجرای idempotent مهاجرت‌های ثبت‌نشده و ذخیره در جدول `migrations`."""
    cursor = conn.cursor()
    try:
        table_ddl = (
            "CREATE TABLE IF NOT EXISTS migrations ("
            "id INT AUTO_INCREMENT PRIMARY KEY, "
            "version VARCHAR(100) UNIQUE, "
            "applied_at DATETIME DEFAULT CURRENT_TIMESTAMP"
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
            if is_mysql
            else "CREATE TABLE IF NOT EXISTS migrations ("
            "id INTEGER PRIMARY KEY AUTOINCREMENT, "
            "version TEXT UNIQUE, "
            "applied_at TEXT DEFAULT CURRENT_TIMESTAMP"
            ")"
        )
        cursor.execute(table_ddl)
        conn.commit()
        cursor.execute("SELECT version FROM migrations")
        applied = {r[0] for r in cursor.fetchall()}
    finally:
        cursor.close()

    newly_applied: list[str] = []
    for version, fn in MIGRATIONS:
        if version in applied:
            continue
        fn(conn, is_mysql=is_mysql)
        rec_cur = conn.cursor()
        try:
            rec_cur.execute("INSERT INTO migrations (version) VALUES (%s)", (version,))
            conn.commit()
        finally:
            rec_cur.close()
        newly_applied.append(version)
        logger.info("Applied DB migration: %s", version)
    return newly_applied


def next_part_code(cursor, prefix: str, part_type: str | None = None) -> str:
    """تولید اتمی و ضد-مسابقهٔ کد قطعه داخل تراکنش جاری با قفل ردیف روی `code_counters`."""
    clean_prefix = (prefix or "PRT").strip()[:32]
    cursor.execute("SELECT last_num FROM code_counters WHERE prefix = %s FOR UPDATE", (clean_prefix,))
    row = cursor.fetchone()
    counter_num = int(row["last_num"] if isinstance(row, dict) else row[0]) if row is not None else 0

    # ایندکس یکتا روی part_code سراسری است، اما شمارنده هم فقط با prefix
    # گروه‌بندی می‌شود. بنابراین جست‌وجوی همگام‌سازی باید همهٔ دسته‌ها را
    # ببیند؛ محدود کردن آن به part_type می‌تواند کد دستهٔ دیگر را تکرار کند.
    # part_type برای سازگاری با فراخوان‌های قدیمی نگه داشته شده است.
    cursor.execute(
        "SELECT part_code FROM parts WHERE UPPER(SUBSTR(part_code, 1, %s)) = UPPER(%s)",
        (len(clean_prefix), clean_prefix),
    )
    existing_nums = []
    used_codes = set()
    for existing_row in cursor.fetchall() or []:
        existing_code = existing_row["part_code"] if isinstance(existing_row, dict) else existing_row[0]
        if not existing_code:
            continue
        if not isinstance(existing_code, str):
            raise ValueError("کد قطعه قبلی نامعتبر است؛ پیش از ثبت قطعه جدید آن را بررسی کنید.")
        normalized_code = existing_code.strip().upper()
        used_codes.add(normalized_code)
        suffix = normalized_code[len(clean_prefix):] if normalized_code.startswith(clean_prefix.upper()) else ""
        if suffix and suffix.isdigit():
            existing_nums.append(int(suffix))
            continue
        # اگر کد با پیشوندی طولانی‌تر شروع شده باشد (مثلاً TRA… برای پیشوند T)،
        # متعلق به آن پیشوند است و نباید به‌عنوان کد خراب پیشوند کوتاه‌تر رد شود.
        if re.fullmatch(r".+?\d+", normalized_code):
            continue
        raise ValueError(
            "کد قطعه قبلی نامعتبر است؛ پیش از ثبت قطعه جدید آن را بررسی کنید."
        )

    # کد پروژه هم در همان فضای یکتای انبار است. شمارندهٔ قطعه به‌تنهایی
    # نمی‌تواند از برخورد با کد پروژه جلوگیری کند؛ بنابراین پروژه‌ها هم در
    # حداکثر عدد و فهرست کدهای استفاده‌شده دیده می‌شوند.
    cursor.execute("SELECT code FROM projects")
    for project_row in cursor.fetchall() or []:
        project_code = project_row["code"] if isinstance(project_row, dict) else project_row[0]
        if not project_code or not isinstance(project_code, str):
            continue
        normalized_code = project_code.strip().upper()
        used_codes.add(normalized_code)
        if normalized_code.startswith(clean_prefix.upper()):
            suffix = normalized_code[len(clean_prefix):]
            if suffix.isdigit():
                existing_nums.append(int(suffix))
    existing_num = max(existing_nums, default=0)

    next_num = max(counter_num, existing_num) + 1
    while f"{clean_prefix}{str(next_num).zfill(9)}".upper() in used_codes:
        next_num += 1
    if row is not None:
        cursor.execute("UPDATE code_counters SET last_num = %s WHERE prefix = %s", (next_num, clean_prefix))
    else:
        cursor.execute("INSERT INTO code_counters (prefix, last_num) VALUES (%s, %s)", (clean_prefix, next_num))
    return f"{clean_prefix}{str(next_num).zfill(9)}"
