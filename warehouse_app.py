# ==============================================================================
# نسخه: 0.2.20
# فایل: warehouse_app.py
# تهیه کننده: ------
# توضیح توابع و ماژول های استفاده شده در برنامه:
# این فایل هسته مرکزی و نقطه ورود (Entry Point) اپلیکیشن است.
# وظایف اصلی آن شامل پیکربندی سرور Flask، مدیریت پوشه‌های سیستمی،
# فراخوانی توابع مقداردهی اولیه دیتابیس، ثبت مسیرهای API و در نهایت
# اجرای همزمان سرویس نظارتی (Watchdog) و باز کردن مرورگر کلاینت می‌باشد.
# ==============================================================================

import atexit
from datetime import datetime, timezone
import logging
import os
from pathlib import Path
import tempfile
import threading
import time
import traceback
import sys


def _startup_base_dir():
    """مسیر پوشه برنامه برای ثبت لاگ خطای شروع (فقط کتابخانه استاندارد)."""
    if getattr(sys, 'frozen', False):
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent


def report_startup_error(exc, base_dir=None, show_dialog=True):
    """ثبت جزئیات کامل خطای شروع در startup_error.log و نمایش پیام در EXE ویندوز."""
    target_dir = Path(base_dir) if base_dir is not None else _startup_base_dir()
    stamp = datetime.now(timezone.utc).isoformat(timespec='seconds')
    tb_text = ''.join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    entry = (
        f'[{stamp}] executable={sys.executable} frozen={bool(getattr(sys, "frozen", False))}\n'
        f'{tb_text}\n'
    )
    log_path = target_dir / 'startup_error.log'
    try:
        target_dir.mkdir(parents=True, exist_ok=True)
        with log_path.open('a', encoding='utf-8') as handle:
            handle.write(entry)
    except OSError:
        # اگر پوشه برنامه قابل نوشتن نباشد، لاگ در پوشه موقت سیستم ذخیره می‌شود.
        fallback_dir = Path(tempfile.gettempdir())
        log_path = fallback_dir / 'startup_error.log'
        try:
            with log_path.open('a', encoding='utf-8') as handle:
                handle.write(entry)
        except OSError:
            pass
    if sys.stderr is not None:
        try:
            print(f'Startup failed: {type(exc).__name__}: {exc}\nLog: {log_path}', file=sys.stderr)
        except OSError:
            pass
    if show_dialog and os.name == 'nt' and getattr(sys, 'frozen', False):
        try:
            import ctypes
            message = (
                'برنامه نتوانست اجرا شود.\n\n'
                f'{type(exc).__name__}: {exc}\n\n'
                f'جزئیات خطا در فایل زیر ثبت شد:\n{log_path}'
            )
            ctypes.windll.user32.MessageBoxW(None, message, 'H&Y Warehouse - Startup Error', 0x10)
        except Exception:
            pass
    return str(log_path)


def _ensure_windowed_streams():
    """در EXE بدون کنسول ویندوز، stdout/stderr برابر None است؛ stream امن جایگزین می‌شود."""
    if sys.stdout is None:
        sys.stdout = open(os.devnull, 'w', encoding='utf-8', errors='replace')
    if sys.stderr is None:
        sys.stderr = open(os.devnull, 'w', encoding='utf-8', errors='replace')


def _attach_console_for_cli():
    """برای دستورات تعاملی (--configure-db / --reset-users) در EXE بدون کنسول، کنسول متصل یا ایجاد می‌شود."""
    if os.name != 'nt' or not getattr(sys, 'frozen', False):
        return False
    allocated = False
    try:
        import ctypes
        kernel32 = ctypes.windll.kernel32
        if not kernel32.AttachConsole(-1):  # ATTACH_PARENT_PROCESS
            allocated = bool(kernel32.AllocConsole())
    except Exception:
        _ensure_windowed_streams()
        return False
    try:
        if sys.stdin is None:
            sys.stdin = open('CONIN$', 'r', encoding='utf-8', errors='replace')
        if sys.stdout is None:
            sys.stdout = open('CONOUT$', 'w', encoding='utf-8', errors='replace')
        if sys.stderr is None:
            sys.stderr = open('CONOUT$', 'w', encoding='utf-8', errors='replace')
    except OSError:
        _ensure_windowed_streams()
    return allocated


# بازیابی رمز، حتی وقتی اتصال بانک و صفحه ورود در دسترس نیست.
if __name__ == '__main__' and sys.argv[1:] == ['--configure-db']:
    _allocated = _attach_console_for_cli()
    from server.core.config import BASE_DIR
    import server.core.db_secrets as db_secrets
    exit_code = 0
    try:
        db_secrets.configure_interactively(os.path.join(BASE_DIR, 'server_config.json'))
        print('Database password saved for this Windows account.')
    except (db_secrets.SecretError, OSError) as exc:
        print('Database password setup failed:', exc, file=sys.stderr)
        exit_code = 1
    if _allocated and sys.stdin is not None:
        try:
            input('Press Enter to close...')
        except EOFError:
            pass
    raise SystemExit(exit_code)

# فقط در اجرای مستقیم فایل منبع، وابستگی‌های کمبود از بسته محلی آماده می‌شوند.
# در فایل اجرایی، همه وابستگی‌ها باید هنگام ساخت داخل بسته قرار گرفته باشند.
if __name__ == '__main__' and not getattr(sys, 'frozen', False):
    from offline_setup import ensure_runtime_for_script
    try:
        ensure_runtime_for_script()
    except Exception as exc:
        print(f'Offline startup failed: {exc}', file=sys.stderr)
        raise SystemExit(1)

# بازنشانی کاربران فقط با فراخوانی محلی و تأیید صریح اجرا می‌شود، نه هنگام شروع عادی.
if __name__ == '__main__' and sys.argv[1:] == ['--reset-users']:
    _allocated = _attach_console_for_cli()
    import reset_users
    exit_code = reset_users.main()
    if _allocated and sys.stdin is not None:
        try:
            input('Press Enter to close...')
        except EOFError:
            pass
    raise SystemExit(exit_code)

if __name__ == '__main__':
    _ensure_windowed_streams()

try:
    from flask import Flask

    # ایمپورت ماژول‌های داخلی پروژه جهت پیکربندی و اجرا
    from server.core.config import API_PORT, UPLOAD_FOLDER, BACKUP_FOLDER, SERVER_URL, HEARTBEAT_TIMEOUT, BASE_DIR
    from server.core.database import init_db
    from server.core.legacy_backup import backup_legacy_databases
    from server.core.local_mysql import start_local_mysql_if_configured, stop_local_mysql
    from server.routes.routes import register_routes
    from server.core.services import watchdog_service, open_ui_window, wait_until_ready
except Exception as exc:
    # در اجرای مستقیم (EXE یا اسکریپت)، کرش import باید ثبت و نمایش داده شود؛ در تست‌ها بالا می‌رود.
    if __name__ == '__main__':
        report_startup_error(exc)
        raise SystemExit(1)
    raise

# ------------------------------------------------------------------------------
# [تگ: پیکربندی اپلیکیشن Flask]
# تنظیم مسیر فایل‌های استاتیک؛ سیاست دسترسی سایت‌ها هنگام ثبت مسیرها فعال می‌شود.
# ------------------------------------------------------------------------------
app = Flask(__name__, static_folder=os.path.join(BASE_DIR, 'static'), static_url_path='/static')
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# تنظیمات لاگ سرور: جهت کاهش شلوغی کنسول، فقط خطاهای سطح ERROR نمایش داده می‌شوند.
log = logging.getLogger('werkzeug')
log.setLevel(logging.ERROR)

# ------------------------------------------------------------------------------
# [تگ: مدیریت وضعیت سرور]
# متغیری برای ذخیره زمان آخرین سیگنال زنده بودن کلاینت و وضعیت خاموش شدن.
# ------------------------------------------------------------------------------
server_state = {
    "last_heartbeat": time.time(),
    "shutdown_trigger": False
}

# ------------------------------------------------------------------------------
# [تگ: تابع راه‌اندازی اپلیکیشن]
# این تابع زنجیره‌ای از عملیات پیش‌نیاز را برای اجرای صحیح برنامه انجام می‌دهد.
# ------------------------------------------------------------------------------
def start_app():
    """آماده‌سازی محیط و اجرای کامل سرویس‌های برنامه"""
    
    # ۱. ایجاد پوشه‌های مورد نیاز (آپلود و بک‌آپ) در صورت عدم وجود
    for folder in [UPLOAD_FOLDER, BACKUP_FOLDER]:
        os.makedirs(folder, exist_ok=True)

    # بک‌آپ خودکار فایل بانک قدیمی ریشه، قبل از هر اقدام دیگر (گزینه الف)
    backup_legacy_databases(BASE_DIR, BACKUP_FOLDER)

    # ۱.۵. اگر MySQL داخلی در راه‌اندازی اولیه فعال شده، پیش از init_db بالا آورده شود
    atexit.register(stop_local_mysql)
    mysql_status = start_local_mysql_if_configured(BASE_DIR)
    if mysql_status.get('started'):
        print(f"Local MySQL started on 127.0.0.1:{mysql_status.get('port')}")

    # ۲. مقداردهی اولیه دیتابیس (ساخت جداول و مهاجرت داده‌ها)
    init_db()

    # ۳. ثبت تمامی مسیرهای API و نقاط پایانی تعریف شده در ماژول روت
    register_routes(app, server_state)

    # ۴. راه‌اندازی سرویس نظارتی (Watchdog) در یک ترد جداگانه (Daemon)
    # این سرویس در صورت بسته شدن کلاینت، سرور را متوقف می‌کند.
    threading.Thread(target=watchdog_service, args=(server_state, HEARTBEAT_TIMEOUT), daemon=True).start()

    # ۵. اجرای سرور Flask در ترد پس‌زمینه (تا ترد اصلی برای پنجره برنامه آزاد باشد)
    # استفاده از threaded=True برای مدیریت درخواست‌های همزمان
    server_errors = []

    def _run_server():
        try:
            app.run(port=API_PORT, debug=False, use_reloader=False, threaded=True)
        except Exception as exc:
            server_errors.append(exc)

    server_thread = threading.Thread(target=_run_server, daemon=True)
    server_thread.start()

    # ۶. صبر تا آماده شدن سرور، سپس باز کردن پنجره WebView2
    # (در صورت نبودن WebView2 به مرورگر پیش‌فرض سقوط می‌کند)
    if not wait_until_ready(SERVER_URL):
        if server_errors:
            raise RuntimeError(f'Local server failed to start at {SERVER_URL}: {server_errors[0]}') from server_errors[0]
        raise RuntimeError(f'Server did not become ready at {SERVER_URL}')
    mode = open_ui_window(SERVER_URL, title='H&Y Warehouse')
    if mode == 'browser':
        # رفتار قبلی: تا بسته شدن کلاینت صبر می‌کنیم؛ واچ‌داگ سرور را می‌بندد
        server_thread.join()

# ------------------------------------------------------------------------------
# [تگ: نقطه شروع اجرا]
# بررسی اینکه فایل مستقیماً اجرا شده است و فراخوانی تابع شروع.
# ------------------------------------------------------------------------------
if __name__ == '__main__':
    try:
        start_app()
    except Exception as exc:
        report_startup_error(exc)
        raise SystemExit(1)