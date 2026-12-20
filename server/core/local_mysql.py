# ==============================================================================
# نسخه: 0.125
# فایل: server/core/local_mysql.py
# توضیح توابع و ماژول:
# مدیریت MySQL داخلی قابل حمل (Portable) برای سیستم‌های خام بدون MySQL:
# - شناسایی باینری همراه برنامه (mysql/bin یا vendor/mysql/bin)
# - مقداردهی پوشه داده بیرون از پوشه نصب (%LOCALAPPDATA%\HY-Warehouse\mysql-data)
# - تولید رمز تصادفی امن (بدون رمز ثابت در کد؛ ذخیره با Windows DPAPI)
# - اجرای فقط-محلی روی 127.0.0.1 (پورت پیش‌فرض 3307) و توقف مرتب هنگام خروج
# ==============================================================================

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
import re
import secrets
import socket
import string
import subprocess
import tempfile
import threading
import time

from server.core import config
from server.core import db_secrets

logger = logging.getLogger(__name__)

LOCAL_MYSQL_DEFAULT_PORT = 3307
LOCAL_MYSQL_META_FILE = 'local_mysql.json'
ALLOWED_META_KEYS = frozenset({'enabled', 'port', 'data_dir', 'mysql_bin_dir', 'grants_v2'})
_PASSWORD_ALPHABET = string.ascii_letters + string.digits
_VALID_DB_NAME_RE = re.compile(r'^[A-Za-z0-9_$]{1,64}$')
_VALID_HOST_RE = re.compile(r'^[A-Za-z0-9._:-]{1,255}$')
_SYSTEM_SCHEMAS = frozenset({'mysql', 'sys', 'performance_schema', 'information_schema'})
_GRANT_ROOT_LOOPBACK_SQL = (
    "GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION;\n"
    "FLUSH PRIVILEGES;\n"
)

_process_lock = threading.RLock()
_managed_process: subprocess.Popen | None = None
_managed_port: int | None = None
_managed_bin_dir: Path | None = None


def generate_root_password(length: int = 20) -> str:
    """تولید رمز تصادفی قوی بدون کاراکترهای مشکل‌ساز در SQL یا خط فرمان."""
    safe_len = max(16, int(length))
    return ''.join(secrets.choice(_PASSWORD_ALPHABET) for _ in range(safe_len))


def validate_setup_params(host: str, port, user: str, database: str) -> tuple[str, int, str, str]:
    """اعتبارسنجی ورودی‌های اتصال MySQL در راه‌اندازی اولیه."""
    clean_host = (host or '').strip()
    clean_user = (user or '').strip()
    clean_db = (database or '').strip()
    if not clean_host or not _VALID_HOST_RE.fullmatch(clean_host):
        raise ValueError('آدرس سرور MySQL نامعتبر است.')
    if not clean_user:
        raise ValueError('نام کاربری MySQL الزامی است.')
    if not _VALID_DB_NAME_RE.fullmatch(clean_db):
        raise ValueError('نام دیتابیس فقط باید شامل حروف انگلیسی، عدد یا _ باشد.')
    try:
        clean_port = int(port)
    except (TypeError, ValueError) as exc:
        raise ValueError('شماره پورت MySQL نامعتبر است.') from exc
    if not (1 <= clean_port <= 65535):
        raise ValueError('شماره پورت باید بین ۱ تا ۶۵۵۳۵ باشد.')
    return clean_host, clean_port, clean_user, clean_db


def default_data_dir() -> Path:
    """مسیر پوشه داده MySQL داخلی، بیرون از پوشه نصب تا ارتقا داده‌ها را پاک نکند."""
    if os.name == 'nt':
        local_app_data = os.environ.get('LOCALAPPDATA') or str(Path.home() / 'AppData' / 'Local')
        return Path(local_app_data) / 'HY-Warehouse' / 'mysql-data'
    xdg = os.environ.get('XDG_DATA_HOME') or str(Path.home() / '.local' / 'share')
    return Path(xdg) / 'HY-Warehouse' / 'mysql-data'


def find_bundled_mysql_bin(base_dir: str | Path | None = None) -> Path | None:
    """یافتن پوشه bin حاوی mysqld.exe کنار EXE یا داخل vendor/mysql در محیط توسعه."""
    root = Path(base_dir) if base_dir is not None else Path(config.BASE_DIR)
    candidates = (root / 'mysql' / 'bin', root / 'vendor' / 'mysql' / 'bin')
    for candidate in candidates:
        if (candidate / 'mysqld.exe').is_file():
            return candidate.resolve()
    return None


def _meta_path(base_dir: str | Path | None = None) -> Path:
    root = Path(base_dir) if base_dir is not None else Path(config.BASE_DIR)
    return root / LOCAL_MYSQL_META_FILE


def load_local_mysql_meta(base_dir: str | Path | None = None) -> dict:
    """خواندن اطلاعات غیرمحرمانه MySQL داخلی (هیچ رمزی در این فایل نیست)."""
    path = _meta_path(base_dir)
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
        if not isinstance(data, dict):
            return {}
        return {k: v for k, v in data.items() if k in ALLOWED_META_KEYS}
    except (OSError, ValueError, UnicodeError):
        logger.warning('Unable to read %s', path)
        return {}


def save_local_mysql_meta(base_dir: str | Path | None, meta: dict) -> Path:
    """ذخیره اتمی اطلاعات غیرمحرمانه MySQL داخلی؛ کلیدهای حساس هرگز ذخیره نمی‌شوند."""
    clean = {k: v for k, v in (meta or {}).items() if k in ALLOWED_META_KEYS}
    path = _meta_path(base_dir)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temp_name = tempfile.mkstemp(prefix='.local-mysql-', dir=str(path.parent))
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as handle:
            json.dump(clean, handle, ensure_ascii=False, indent=2)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp_name, path)
    finally:
        if os.path.exists(temp_name):
            os.unlink(temp_name)
    return path


def is_local_mysql_enabled(base_dir: str | Path | None = None) -> bool:
    return bool(load_local_mysql_meta(base_dir).get('enabled'))


def is_tcp_port_open(host: str, port: int, timeout: float = 0.5) -> bool:
    try:
        with socket.create_connection((host, int(port)), timeout=timeout):
            return True
    except OSError:
        return False


def _windows_creation_flags() -> int:
    if os.name == 'nt':
        return getattr(subprocess, 'CREATE_NO_WINDOW', 0x08000000)
    return 0


def _mysql_connect(**kwargs):
    """اتصال تنبل به MySQL تا بارگذاری ماژول به در دسترس بودن سرور وابسته نباشد."""
    import mysql.connector
    return mysql.connector.connect(**kwargs)


def _wait_for_port(host: str, port: int, timeout: float = 25.0) -> bool:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if is_tcp_port_open(host, port, timeout=0.5):
            return True
        time.sleep(0.25)
    return False


def _sql_string_literal(value: str) -> str:
    """تبدیل امن مقدار متنی به رشته SQL برای فایل موقت --init-file در MySQL."""
    if not isinstance(value, str) or any(ch in value for ch in ('\x00', '\r', '\n')):
        raise ValueError('رمز مدیر MySQL نباید شامل کاراکتر کنترلی یا خط جدید باشد.')
    escaped = value.replace('\\', '\\\\').replace("'", "\\'")
    return f"'{escaped}'"


def _has_user_schema(data_dir: Path) -> bool:
    """تشخیص وجود دیتابیس کاربری (غیراز جدول‌های سیستمی MySQL) برای محافظت از داده‌ها."""
    if not data_dir.is_dir():
        return False
    return any(
        item.is_dir() and item.name.lower() not in _SYSTEM_SCHEMAS and not item.name.startswith('#')
        for item in data_dir.iterdir()
    )


def _write_temp_sql_file(data_dir: Path, sql: str) -> Path:
    """نوشتن فایل موقت SQL با مجوز محدود داخل پوشه داده برای --init-file."""
    fd, temp_name = tempfile.mkstemp(prefix='.hy-init-', suffix='.sql', dir=str(data_dir))
    path = Path(temp_name)
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as handle:
            handle.write(sql)
            handle.flush()
            os.fsync(handle.fileno())
        try:
            os.chmod(path, 0o600)
        except OSError:
            logger.debug('Skipping POSIX chmod on %s', path)
    except Exception:
        if path.exists():
            path.unlink()
        raise
    return path


def _write_init_sql_file(data_dir: Path, root_password: str) -> Path:
    """ساخت فایل موقت SQL برای تنظیم رمز و مجوز کامل root@127.0.0.1 پیش از پذیرش TCP."""
    literal = _sql_string_literal(root_password)
    sql = (
        f"ALTER USER 'root'@'localhost' IDENTIFIED BY {literal};\n"
        f"CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY {literal};\n"
        f"ALTER USER 'root'@'127.0.0.1' IDENTIFIED BY {literal};\n"
        f"{_GRANT_ROOT_LOOPBACK_SQL}"
    )
    return _write_temp_sql_file(data_dir, sql)


def _spawn_mysqld(bin_dir: Path, data_dir: Path, port: int, init_file: Path | None = None) -> subprocess.Popen:
    global _managed_process, _managed_port, _managed_bin_dir
    mysqld_exe = bin_dir / 'mysqld.exe'
    mysql_base = bin_dir.parent
    cmd = [
        str(mysqld_exe),
        '--no-defaults',
        f'--basedir={mysql_base}',
        f'--datadir={data_dir}',
        '--bind-address=127.0.0.1',
        f'--port={int(port)}',
        '--character-set-server=utf8mb4',
        '--collation-server=utf8mb4_unicode_ci',
        '--skip-name-resolve',
    ]
    if init_file is not None:
        cmd.append(f'--init-file={init_file}')
    proc = subprocess.Popen(
        cmd,
        cwd=str(mysql_base),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=_windows_creation_flags(),
    )
    with _process_lock:
        _managed_process = proc
        _managed_port = int(port)
        _managed_bin_dir = bin_dir
    return proc


def stop_local_mysql() -> None:
    """توقف مرتب فرایند MySQL داخلی که توسط همین برنامه اجرا شده است."""
    global _managed_process, _managed_port, _managed_bin_dir
    with _process_lock:
        proc = _managed_process
        _managed_process = None
        _managed_port = None
        _managed_bin_dir = None
    if proc is None:
        return
    try:
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=3)
    except OSError:
        logger.warning('Unable to stop local MySQL cleanly')


def start_local_mysql_if_configured(base_dir: str | Path | None = None, timeout: float = 25.0) -> dict:
    """اگر MySQL داخلی فعال شده باشد و روی پورت خود گوش ندهد، آن را بالا می‌آورد."""
    meta = load_local_mysql_meta(base_dir)
    if not meta.get('enabled'):
        return {'started': False, 'reason': 'disabled'}
    port = int(meta.get('port') or LOCAL_MYSQL_DEFAULT_PORT)
    if is_tcp_port_open('127.0.0.1', port):
        return {'started': False, 'reason': 'already_running', 'port': port}
    bin_dir_raw = meta.get('mysql_bin_dir')
    bin_dir = Path(bin_dir_raw) if bin_dir_raw else find_bundled_mysql_bin(base_dir)
    if not bin_dir or not (bin_dir / 'mysqld.exe').is_file():
        bin_dir = find_bundled_mysql_bin(base_dir)
    if not bin_dir:
        return {'started': False, 'reason': 'missing_binary', 'port': port}
    data_dir = Path(meta.get('data_dir') or default_data_dir())
    if not (data_dir / 'mysql').is_dir():
        return {'started': False, 'reason': 'missing_data_dir', 'port': port}
    # ترمیم خودکار نصب‌های ۰.۱۲۴ که root@127.0.0.1 بدون مجوز کامل ساخته شده بود (خطای 1044).
    needs_grant_upgrade = not bool(meta.get('grants_v2'))
    init_file_path: Path | None = None
    try:
        if needs_grant_upgrade:
            init_file_path = _write_temp_sql_file(data_dir, _GRANT_ROOT_LOOPBACK_SQL)
        proc = _spawn_mysqld(bin_dir, data_dir, port, init_file=init_file_path)
        if not _wait_for_port('127.0.0.1', port, timeout=timeout):
            stop_local_mysql()
            return {'started': False, 'reason': 'timeout', 'port': port, 'returncode': proc.poll()}
        if needs_grant_upgrade:
            updated = dict(meta)
            updated['grants_v2'] = True
            save_local_mysql_meta(base_dir, updated)
    finally:
        if init_file_path is not None and init_file_path.exists():
            try:
                init_file_path.unlink()
            except OSError:
                logger.warning('Unable to remove temporary MySQL grant file: %s', init_file_path)
    return {'started': True, 'reason': 'ok', 'port': port}


def initialize_local_mysql(
    root_password: str,
    port: int = LOCAL_MYSQL_DEFAULT_PORT,
    database_name: str = 'HY',
    base_dir: str | Path | None = None,
    data_dir: str | Path | None = None,
) -> dict:
    """ساخت و راه‌اندازی کامل MySQL داخلی، ذخیره DPAPI و ایجاد دیتابیس اولیه."""
    if not isinstance(root_password, str) or not root_password.strip():
        raise ValueError('رمز مدیر MySQL نمی‌تواند خالی باشد.')
    if len(root_password) > 128:
        raise ValueError('طول رمز مدیر MySQL بیش از حد مجاز است.')
    _, clean_port, _, clean_db = validate_setup_params('127.0.0.1', port, 'root', database_name)

    app_root = Path(base_dir) if base_dir is not None else Path(config.BASE_DIR)
    bin_dir = find_bundled_mysql_bin(app_root)
    if bin_dir is None:
        raise RuntimeError(
            'فایل‌های MySQL همراه این بیلد نیستند. '
            'ابتدا نسخه ZIP رسمی MySQL 8.0 x64 را در پوشه vendor/mysql/ قرار دهید و دوباره بیلد بگیرید.'
        )
    if is_tcp_port_open('127.0.0.1', clean_port):
        raise RuntimeError(f'پورت {clean_port} هم‌اکنون توسط برنامه دیگری اشغال است؛ پورت دیگری انتخاب کنید.')

    target_data = Path(data_dir) if data_dir is not None else default_data_dir()
    fresh_data = not (target_data / 'mysql').is_dir()
    if fresh_data:
        target_data.mkdir(parents=True, exist_ok=True)
        init_cmd = [
            str(bin_dir / 'mysqld.exe'),
            '--no-defaults',
            '--initialize-insecure',
            f'--basedir={bin_dir.parent}',
            f'--datadir={target_data}',
        ]
        result = subprocess.run(
            init_cmd,
            cwd=str(bin_dir.parent),
            capture_output=True,
            check=False,
            creationflags=_windows_creation_flags(),
        )
        if result.returncode != 0:
            err = (result.stderr or b'').decode('utf-8', errors='replace').strip()
            raise RuntimeError(f'آماده‌سازی پوشه داده MySQL ناموفق بود: {err or result.returncode}')

    # در نصب تازه یا تلاش مجدد پس از ساخت ناقص قبلی (بدون دیتابیس کاربری و بدون local_mysql.json)،
    # رمز root@localhost و root@127.0.0.1 با --init-file قبل از پذیرش اتصال TCP تنظیم می‌شود تا خطای 1130 رخ ندهد.
    apply_init_file = fresh_data or (not is_local_mysql_enabled(app_root) and not _has_user_schema(target_data))
    init_file_path: Path | None = None
    try:
        if apply_init_file:
            init_file_path = _write_init_sql_file(target_data, root_password)
        _spawn_mysqld(bin_dir, target_data, clean_port, init_file=init_file_path)
        if not _wait_for_port('127.0.0.1', clean_port, timeout=30.0):
            raise RuntimeError(f'سرویس MySQL داخلی روی پورت {clean_port} پاسخ نداد.')
        verify_conn = _mysql_connect(
            host='127.0.0.1',
            port=clean_port,
            user='root',
            password=root_password,
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci',
            connection_timeout=10,
        )
        verify_conn.close()

        settings_payload = {
            'host': '127.0.0.1',
            'port': clean_port,
            'user': 'root',
            'database': clean_db,
            'password': root_password,
        }
        mysqldump_exe = bin_dir / 'mysqldump.exe'
        mysql_exe = bin_dir / 'mysql.exe'
        if mysqldump_exe.is_file():
            settings_payload['mysqldump_path'] = str(mysqldump_exe)
        if mysql_exe.is_file():
            settings_payload['mysql_client_path'] = str(mysql_exe)

        db_secrets.save_settings(str(app_root / 'server_config.json'), settings_payload)
        save_local_mysql_meta(app_root, {
            'enabled': True,
            'port': clean_port,
            'data_dir': str(target_data),
            'mysql_bin_dir': str(bin_dir),
            'grants_v2': True,
        })

        from server.core import database
        database.init_db()
        # اطمینان از اینکه دیتابیس مقصد واقعاً ساخته شده و قابل دسترسی است (جلوگیری از خطای 1044 خاموش).
        verify_db = _mysql_connect(
            host='127.0.0.1',
            port=clean_port,
            user='root',
            password=root_password,
            database=clean_db,
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci',
            connection_timeout=10,
        )
        verify_db.close()
    except Exception:
        stop_local_mysql()
        raise
    finally:
        if init_file_path is not None and init_file_path.exists():
            try:
                init_file_path.unlink()
            except OSError:
                logger.warning('Unable to remove temporary MySQL init file: %s', init_file_path)

    return {
        'success': True,
        'host': '127.0.0.1',
        'port': clean_port,
        'database': clean_db,
        'data_dir': str(target_data),
        'admin_username': 'admin',
    }
