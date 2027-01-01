# ==============================================================================
# نسخه: 0.2.24 (مهاجرت کامل به MySQL - به همراه ماژول پروژه‌ها)
# فایل: database.py
# تهیه کننده: ------
# توضیح توابع و ماژول های استفاده شده در برنامه:
# این ماژول مسئولیت مدیریت کامل پایگاه داده MySQL سیستم را بر عهده دارد.
# وظایف اصلی آن شامل ایجاد اتصال امن (Connection)، تعریف جداول (Schema)،
# مدیریت مهاجرت داده‌ها (Migration) و مقداردهی اولیه تنظیمات و کاربر ادمین است.
# ==============================================================================

import mysql.connector
from mysql.connector import pooling
import hashlib
import json
import logging
import os
import re
import threading
from server.core.config import DB_CONFIG, BASE_DIR, legacy_component_config
import server.core.db_secrets as db_secrets
from server.core.auth_utils import hash_password
from server.core.db_migrations import ensure_column_safe, run_migrations
from server.core.custom_icons import custom_icon_table_ddl

logger = logging.getLogger(__name__)

# مسیر فایل تنظیمات سرور برای زمانی که دیتابیس توسط ادمین در پنل تغییر یافته است
SERVER_CONFIG_FILE = os.path.join(BASE_DIR, 'server_config.json')

# استخر اتصال تنبل و نخ‌امن: پیش‌فرض سبک برای سیستم خانگی (۵)، قابل افزایش با env روی سرور آنلاین (تا ۳۲)
_ORIGINAL_CONNECT = mysql.connector.connect
_pool_lock = threading.RLock()
_pool_instance = None
_pool_key = None


def _read_bounded_env_int(name: str, default: int, minimum: int, maximum: int) -> int:
    raw = os.environ.get(name)
    if raw is None or str(raw).strip() == '':
        return default
    try:
        value = int(str(raw).strip())
    except ValueError:
        return default
    return max(minimum, min(maximum, value))


def _read_pool_size() -> int:
    return _read_bounded_env_int('WAREHOUSE_DB_POOL_SIZE', 5, 1, 32)


def _read_connect_timeout() -> int:
    return _read_bounded_env_int('WAREHOUSE_DB_CONNECT_TIMEOUT', 5, 1, 60)


def reset_db_pool() -> None:
    """بازنشانی استخر اتصال هنگام تغییر تنظیمات سرور یا پس از خطای ساختاری اتصال."""
    global _pool_instance, _pool_key
    with _pool_lock:
        _pool_instance = None
        _pool_key = None


def _valid_db_identifier(name):
    """نام دیتابیس/مجموعه نویسه فقط باید شناسه استاندارد MySQL باشد (قانون ۵)."""
    return bool(re.fullmatch(r'[A-Za-z0-9_$]{1,64}', name or ''))


def _build_pool_key(params: dict) -> tuple:
    pw_digest = hashlib.sha256(str(params.get('password', '')).encode('utf-8')).hexdigest()
    return (
        params.get('host'),
        params.get('port'),
        params.get('user'),
        params.get('database'),
        params.get('charset'),
        params.get('collation'),
        params.get('pool_size'),
        params.get('connect_timeout'),
        pw_digest,
    )


def _create_database_if_missing(connection_params: dict) -> None:
    """نصب تازه: اتصال بدون دیتابیس، ساخت دیتابیس خالی utf8mb4، و سپس بستن اتصال."""
    charset = connection_params.get('charset') or 'utf8mb4'
    collation = connection_params.get('collation') or 'utf8mb4_unicode_ci'
    if not _valid_db_identifier(charset) or not _valid_db_identifier(collation):
        raise mysql.connector.Error(errno=1049, msg='charset/collation نامعتبر است؛ دیتابیس ساخته نشد.')
    bare_params = {k: v for k, v in connection_params.items() if k != 'database'}
    admin_conn = mysql.connector.connect(**bare_params)
    try:
        cursor = admin_conn.cursor()
        cursor.execute(
            f"CREATE DATABASE IF NOT EXISTS `{connection_params['database']}` "
            f"CHARACTER SET {charset} COLLATE {collation}")
        cursor.close()
        print(f"Database '{connection_params['database']}' created (fresh install).")
    finally:
        admin_conn.close()


def _borrow_from_pool(connection_params: dict):
    global _pool_instance, _pool_key
    # اگر mysql.connector.connect توسط تست/لایهٔ تزریق جایگزین شده باشد، مستقیم از همان استفاده کن
    if mysql.connector.connect is not _ORIGINAL_CONNECT:
        return mysql.connector.connect(**connection_params)
    pool_size = _read_pool_size()
    pool_params = dict(connection_params)
    pool_params['pool_size'] = pool_size
    key = _build_pool_key(pool_params)

    with _pool_lock:
        if _pool_instance is None or _pool_key != key:
            _pool_instance = pooling.MySQLConnectionPool(
                pool_name=f"hy_pool_{key[-1][:8]}",
                pool_size=pool_size,
                pool_reset_session=True,
                autocommit=False,
                **connection_params,
            )
            _pool_key = key
        pool = _pool_instance

    try:
        conn = pool.get_connection()
    except pooling.PoolError:
        logger.warning("Connection pool exhausted (size=%s); opening temporary direct connection", pool_size)
        return mysql.connector.connect(autocommit=False, **connection_params)

    if not conn.is_connected():
        conn.reconnect(attempts=1, delay=0)
    return conn


def get_db_connection():
    """ایجاد یا امانت‌گرفتن اتصال فعال MySQL از استخر تنبل با timeout استاندارد."""
    config_data = db_secrets.load_connection_settings(SERVER_CONFIG_FILE, DB_CONFIG)
    valid_keys = {'host', 'user', 'password', 'database', 'port', 'charset', 'collation'}
    connection_params = {k: v for k, v in config_data.items() if k in valid_keys}
    connection_params['connect_timeout'] = _read_connect_timeout()

    try:
        return _borrow_from_pool(connection_params)
    except mysql.connector.Error as exc:
        if getattr(exc, 'errno', None) != 1049 or not _valid_db_identifier(connection_params.get('database')):
            raise

    reset_db_pool()
    _create_database_if_missing(connection_params)
    return _borrow_from_pool(connection_params)


# ------------------------------------------------------------------------------
# [تگ: مدیریت ستون‌های جدید]
# این تابع کمکی برای جلوگیری از خطا هنگام آپدیت دیتابیس استفاده می‌شود.
# اگر ستونی وجود نداشته باشد، آن را اضافه می‌کند.
# ------------------------------------------------------------------------------
def add_column_safe(conn, table_name, column_name, column_type):
    """اضافه کردن ایمن ستون به جدول با پرس‌وجوی پارامتری (Migration Helper)."""
    try:
        ensure_column_safe(conn, table_name, column_name, column_type, is_mysql=True)
    except Exception as e:
        logger.warning("Migration Warning (%s.%s): %s", table_name, column_name, e)
        print(f"Migration Warning ({table_name}.{column_name}): {e}")

def primary_admin_id(cursor):
    """فقط شناسه ثبت‌شده را بخوان؛ نبودن آن هرگز بر اساس نام حدس زده نشود."""
    cursor.execute("SELECT `value` FROM app_config WHERE `key`=%s", ('primary_admin_id',))
    row = cursor.fetchone()
    if not row:
        return None
    value = row.get('value') if isinstance(row, dict) else row[0]
    try:
        parsed = int(value)
        return parsed if parsed > 0 else None
    except (TypeError, ValueError):
        return None


# ------------------------------------------------------------------------------
# [تگ: مقداردهی اولیه دیتابیس]
# تابع اصلی که هنگام اجرای برنامه فراخوانی می‌شود تا از وجود جداول اطمینان حاصل کند.
# ------------------------------------------------------------------------------
def init_db():
    """مقداردهی اولیه، ایجاد جداول و مدیریت مهاجرت داده‌ها"""
    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # ۱. ایجاد جدول کاربران
        cursor.execute('''CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role VARCHAR(50) DEFAULT 'operator',
            full_name VARCHAR(255),
            mobile VARCHAR(20),
            permissions TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۲. ایجاد جدول قطعات انبار (اطلاعات فنی و موجودی)
        cursor.execute('''CREATE TABLE IF NOT EXISTS parts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            val TEXT, watt TEXT, tolerance TEXT, package TEXT, type TEXT,
            buy_date TEXT, quantity INT DEFAULT 0, toman_price DOUBLE DEFAULT 0,
            reason TEXT, min_quantity INT DEFAULT 1, vendor_name TEXT,
            last_modified_by TEXT, storage_location TEXT, tech TEXT,
            usd_rate DOUBLE DEFAULT 0, purchase_links TEXT, invoice_number TEXT,
            entry_date TEXT, part_code VARCHAR(100), part_description TEXT,
            list5 TEXT, list6 TEXT, list7 TEXT, list8 TEXT, list9 TEXT, list10 TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۳. ایجاد جدول تاریخچه تراکنش‌ها (لاگ ورود و خروج)
        cursor.execute('''CREATE TABLE IF NOT EXISTS purchase_log (
            log_id INT AUTO_INCREMENT PRIMARY KEY,
            part_id INT, val TEXT, quantity_added INT, unit_price DOUBLE,
            vendor_name TEXT, purchase_date TEXT, reason TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP, operation_type TEXT,
            username TEXT, watt TEXT, tolerance TEXT, package TEXT, type TEXT,
            storage_location TEXT, tech TEXT, usd_rate DOUBLE,
            invoice_number TEXT, part_code VARCHAR(100), edit_reason TEXT,
            list5 TEXT, list6 TEXT, list7 TEXT, list8 TEXT, list9 TEXT, list10 TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # رسیدهای ورود برای چاپ مجدد و پیشگیری از ثبت تکراری.
        cursor.execute('''CREATE TABLE IF NOT EXISTS entry_receipts (
            request_id VARCHAR(36) PRIMARY KEY, username VARCHAR(255) NOT NULL,
            payload_hash VARCHAR(64) NOT NULL, receipt_json LONGTEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۴. ایجاد جدول مخاطبین (تامین‌کنندگان و مشتریان)
        cursor.execute('''CREATE TABLE IF NOT EXISTS contacts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL, phone VARCHAR(50), mobile VARCHAR(50),
            fax VARCHAR(50), website TEXT, email VARCHAR(255),
            address TEXT, notes TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۵. ایجاد جدول تنظیمات سیستمی (ذخیره کانفیگ‌ها بصورت JSON)
        cursor.execute('''CREATE TABLE IF NOT EXISTS app_config (
            `key` VARCHAR(255) PRIMARY KEY,
            `value` LONGTEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۵.۱. جدول تنظیمات چاپ هر کاربر (نسخه ۰.۸۵)
        # جدول مستقل است تا به جدول‌های موجود ستونی اضافه نشود؛ افزودن این جدول
        # داده‌های موجود را تغییر نمی‌دهد و در اجراهای بعدی کاری نمی‌کند.
        cursor.execute('''CREATE TABLE IF NOT EXISTS print_settings (
            username VARCHAR(255) PRIMARY KEY,
            settings_json LONGTEXT NOT NULL,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # آیکون‌های سفارشی در خود دیتابیس می‌مانند؛ بنابراین بک‌آپ mysqldump
        # بدون هیچ فهرست جدول اختصاصی، آنها را هم با بازیابی شامل می‌کند.
        cursor.execute(custom_icon_table_ddl(is_mysql=True))

        # ۶. ایجاد جدول مدیریت نسخه‌های دیتابیس (Migration Tracking)
        cursor.execute('''CREATE TABLE IF NOT EXISTS migrations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            version VARCHAR(100) UNIQUE,
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ----------------------------------------------------------------------
        # [تگ: جداول ماژول مدیریت پروژه‌ها و BOM]
        # این بخش اضافه شده تا قابلیت‌های تعریف پروژه و لیست قطعات فعال شود.
        # از IF NOT EXISTS استفاده شده تا در اجراهای بعدی خطایی رخ ندهد.
        # ----------------------------------------------------------------------
        
        # ۷. ایجاد جدول اصلی پروژه‌ها
        cursor.execute('''CREATE TABLE IF NOT EXISTS projects (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            last_modified DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            conversion_rate DOUBLE DEFAULT 0,
            part_profit DOUBLE DEFAULT 0,
            total_price_usd DOUBLE DEFAULT 0,
            total_parts_count INT DEFAULT 0,
            production_count INT DEFAULT 1,
            code VARCHAR(12) DEFAULT NULL,
            category VARCHAR(255) DEFAULT 'PRJ',
            attributes TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۸. ایجاد جدول لیست قطعات پروژه (BOM)
        # کلید خارجی دارد تا با حذف پروژه، لیست قطعات آن نیز حذف شود (CASCADE)
        cursor.execute('''CREATE TABLE IF NOT EXISTS project_bom (
            id INT AUTO_INCREMENT PRIMARY KEY,
            project_id INT,
            part_id INT,
            quantity INT DEFAULT 1,
            sort_order INT DEFAULT 0,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۸.۱ [۰.۱۸۸] زیرپروژه‌های هر پروژه: هر پروژه می‌تواند چند پروژهٔ دیگر را با تعداد در خود داشته باشد
        cursor.execute('''CREATE TABLE IF NOT EXISTS project_components (
            id INT AUTO_INCREMENT PRIMARY KEY,
            project_id INT NOT NULL,
            child_id INT NOT NULL,
            quantity INT DEFAULT 1,
            sort_order INT DEFAULT 0,
            UNIQUE KEY uniq_project_child (project_id, child_id),
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (child_id) REFERENCES projects(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۹. ایجاد جدول هزینه‌های جانبی پروژه
        cursor.execute('''CREATE TABLE IF NOT EXISTS project_costs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            project_id INT,
            description VARCHAR(255),
            cost DOUBLE DEFAULT 0,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ۹.۱ [۰.۱۸۹] انبار محصول: موجودی هر کالای ساخته‌شده + سابقهٔ حرکات (سند) آن
        cursor.execute('''CREATE TABLE IF NOT EXISTS product_stock (
            project_id INT PRIMARY KEY,
            quantity INT NOT NULL DEFAULT 0,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # [۰.۱۹۸] موجودی محصول به تفکیک انبار: هر ردیف = موجودی یک محصول در یک انبار
        cursor.execute('''CREATE TABLE IF NOT EXISTS product_stock_warehouse (
            project_id INT NOT NULL,
            warehouse_id INT NOT NULL,
            quantity INT NOT NULL DEFAULT 0,
            UNIQUE KEY uniq_product_warehouse (project_id, warehouse_id),
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        cursor.execute('''CREATE TABLE IF NOT EXISTS product_moves (
            id INT AUTO_INCREMENT PRIMARY KEY,
            project_id INT NOT NULL,
            warehouse_id INT,
            kind VARCHAR(16) NOT NULL,
            quantity INT NOT NULL,
            reference VARCHAR(128) DEFAULT '',
            log_id INT,
            note VARCHAR(255),
            username VARCHAR(64),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')
        
        # ۱۰ [۰.۱۹۰] دادهٔ پایهٔ انبارها: انبار، آدرس‌های هر انبار، و موجودی/سندهای هر قلم در هر انبار
        cursor.execute('''CREATE TABLE IF NOT EXISTS warehouses (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(64) NOT NULL,
            note VARCHAR(255),
            is_default TINYINT DEFAULT 0,
            is_active TINYINT DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        cursor.execute('''CREATE TABLE IF NOT EXISTS warehouse_locations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            warehouse_id INT NOT NULL,
            name VARCHAR(64) NOT NULL,
            sort_order INT DEFAULT 0,
            UNIQUE KEY uniq_warehouse_location (warehouse_id, name),
            FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        cursor.execute('''CREATE TABLE IF NOT EXISTS part_stock (
            id INT AUTO_INCREMENT PRIMARY KEY,
            part_id INT NOT NULL,
            warehouse_id INT NOT NULL,
            quantity INT NOT NULL DEFAULT 0,
            location VARCHAR(64) DEFAULT '',
            UNIQUE KEY uniq_part_warehouse (part_id, warehouse_id),
            FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE,
            FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        cursor.execute('''CREATE TABLE IF NOT EXISTS stock_moves (
            id INT AUTO_INCREMENT PRIMARY KEY,
            part_id INT,
            warehouse_id INT,
            kind VARCHAR(16) NOT NULL,
            quantity INT NOT NULL,
            note VARCHAR(255),
            username VARCHAR(64),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;''')

        # ----------------------------------------------------------------------

        # --- بخش مهاجرت داده‌ها (مدیریت تغییرات در نسخه‌های جدید) ---
        extra_fields = ['list5', 'list6', 'list7', 'list8', 'list9', 'list10']
        for field in extra_fields:
            add_column_safe(conn, "parts", field, "TEXT")
            add_column_safe(conn, "purchase_log", field, "TEXT")
        
        add_column_safe(conn, "parts", "part_description", "TEXT")

        # اضافه کردن ستون edit_reason به لاگ اگر وجود ندارد
        add_column_safe(conn, "purchase_log", "edit_reason", "TEXT")

        # ثبت هویت پایدار، بدون حدس درباره بانک قدیمی یا بازسازی حساب حذف‌شده.
        cursor.execute("SELECT `value` FROM app_config WHERE `key`=%s", ('primary_admin_id',))
        marker = cursor.fetchone()
        if not marker:
            cursor.execute("SELECT id FROM users WHERE username=%s AND role=%s", ('admin', 'admin'))
            legacy = cursor.fetchone()
            cursor.execute("SELECT COUNT(*) FROM users WHERE role=%s", ('admin',))
            admin_count = cursor.fetchone()[0]
            if legacy and admin_count == 1:
                primary_id = legacy[0]
            else:
                cursor.execute("SELECT COUNT(*) FROM users")
                if cursor.fetchone()[0] == 0:
                    admin_perms = json.dumps({"entry": True, "withdraw": True, "inventory": True,
                                              "users": True, "management": True, "backup": True,
                                              "contacts": True, "log": True, "projects": True})
                    cursor.execute("INSERT INTO users (username, password, role, full_name, permissions) VALUES (%s, %s, %s, %s, %s)",
                                   ('admin', hash_password('admin'), 'admin', 'مدیر سیستم', admin_perms))
                    primary_id = cursor.lastrowid
                else:
                    primary_id = None
                    print("[هشدار] ادمین اصلی مشخص نیست؛ پیش از تغییر کاربران هویت آن باید بررسی شود.")
            if primary_id is not None:
                cursor.execute("INSERT INTO app_config (`key`, `value`) VALUES (%s, %s)",
                               ('primary_admin_id', str(primary_id)))

        # درج تنظیمات قطعات پیش‌فرض (اگر قبلاً تنظیم نشده باشد)
        cursor.execute("SELECT `key` FROM app_config WHERE `key` = 'component_config'")
        if not cursor.fetchone():
            cursor.execute(
                "INSERT INTO app_config (`key`, `value`) VALUES (%s, %s)", 
                ('component_config', json.dumps(legacy_component_config(), ensure_ascii=False))
            )
        
        # [۰.۱۸۷] ایندکس یکتای کد پروژه (کد محصول) در کنار کد قطعه
        try:
            cursor.execute("CREATE UNIQUE INDEX idx_projects_code_unique ON projects (code)")
        except Exception as exc:
            print(f"Unique project code index skipped: {exc}")

        # ایجاد ایندکس یکتا برای کدهای انبار جهت جلوگیری از تکرار و افزایش سرعت جستجو
        try:
            cursor.execute("CREATE UNIQUE INDEX idx_parts_part_code_unique ON parts (part_code)")
        except Exception as exc:
            # ایندکس ممکن است از قبل وجود داشته باشد؛ خطا باید در لاگ دیده شود، نه بی‌صدا (قانون ۵).
            print(f"Unique part_code index skipped: {exc}")

        conn.commit()
        cursor.close()
        # اجرای مهاجرت‌های نسخه‌دار (ایندکس‌های هسته‌ای، شمارنده کد قطعه و dedup_hash)
        run_migrations(conn, is_mysql=True)
        print("Database initialized successfully.")
    except db_secrets.SecretError as e:
        # نصب خام پیش از تکمیل ویزارد راه‌اندازی اولیه: خطای پیکربندی عادی است، نه کرش برنامه
        logger.info("Database not configured yet; waiting for setup wizard: %s", e)
        print(f"[INFO] Database not configured yet: {e}")
    except Exception as e:
        logger.exception("INIT DB ERROR")
        print(f"[INIT DB ERROR] {e}")
    finally:
        if conn:
            conn.close()