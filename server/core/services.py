# ==============================================================================
# نسخه: 0.2.19 (مهاجرت به MySQL - نسخه نهایی)
# فایل: services.py
# تهیه کننده: ------
# توضیح توابع و ماژول های استفاده شده در برنامه:
# این ماژول مسئول ارائه سرویس‌های جانبی و پس‌زمینه سیستم است.
# وظایف اصلی شامل دریافت خودکار قیمت لحظه‌ای دلار از وب‌سایت‌های مرجع (TGJU)،
# مدیریت کش قیمت ارز و سرویس نظارتی (Watchdog) جهت بستن خودکار سرور
# در صورت عدم فعالیت یا خروج کاربر می‌باشد.
# ==============================================================================

import time
import os
import urllib.error
import urllib.request
import webbrowser

# نام‌های قدیمی برای سازگاری کدهای بیرونی؛ پیاده‌سازی در ماژول نرخ دلار است.
from server.core.usd_sources import USD_CACHE, USD_RETRY_SECONDS, SCRAPING_AVAILABLE
from server.core.usd_sources import fetch_daily_usd_price, _use_saved_usd_price, _mark_usd_failure


# ------------------------------------------------------------------------------
# [تگ: سرویس نظارتی واتچ‌داگ]
# این سرویس در یک ترد (Thread) جداگانه اجرا شده و فعالیت کلاینت را رصد می‌کند.
# اگر کلاینت غیرفعال شود یا سیگنال خروج بفرستد، سرور را متوقف می‌کند.
# ------------------------------------------------------------------------------
def _stop_managed_mysql():
    try:
        from server.core.local_mysql import stop_local_mysql
        stop_local_mysql()
    except Exception as exc:
        print(f"[INFO] local MySQL stop skipped: {exc}")


def watchdog_service(server_state, timeout):
    """سرویس نظارت برای بستن خودکار برنامه در صورت عدم فعالیت کلاینت"""
    time.sleep(3) # وقفه اولیه برای لود شدن کامل برنامه
    server_state["last_heartbeat"] = time.time()
    
    while True:
        current_time = time.time()
        
        # بررسی سیگنال بسته شدن دستی کلاینت
        if server_state["shutdown_trigger"]:
            time.sleep(3) 
            if server_state["shutdown_trigger"]:
                print("--- Graceful Shutdown ---")
                _stop_managed_mysql()
                os._exit(0)
                
        # بررسی انقضای زمان Heartbeat (عدم پاسخگویی کلاینت)
        if current_time - server_state["last_heartbeat"] > timeout:
            print(f"--- Watchdog Timeout ({timeout}s) ---")
            _stop_managed_mysql()
            os._exit(0)
            
        time.sleep(5) # وقفه بین هر نوبت بررسی وضعیت


# ------------------------------------------------------------------------------
# [تگ: پنجره برنامه (WebView2)]
# باز کردن رابط کاربری در پنجره واقعی WebView2 (الگوی پروژه ICT) به‌جای تب
# مرورگر؛ در صورت نبودن کتابخانه یا Runtime، به مرورگر پیش‌فرض سقوط می‌کند.
# ------------------------------------------------------------------------------
# ------------------------------------------------------------------------------
# [تگ: آیکون پنجره WebView]
# آیکون پنجره (تسک‌بار/عنوان) باید لوگوی برنامه باشد، نه آیکون پایتون. در نسخه
# فشرده آیکون EXE کافی است ولی در اجرای از منبع ویندوز آیکون python.exe می‌ماند؛
# پس بعد از نمایش پنجره، صریحاً از فایل warehouse.ico تنظیم می‌کنیم.
# پیاده‌سازی با ctypes و پیام Win32 (WM_SETICON): ترد رویداد shown در پس‌زمینه
# است و خطاهای pythonnet در آن بی‌صدا گم می‌شوند (pywebview #431)؛ همچنین مسیر
# قبلی ممکن است ورودی PNG فایل ico را رد کند. LoadImageW این‌ها را ندارد و از
# کتابخانه استاندارد ویندوز است. همه چیز در try/except است تا اگر فایل ico در
# دسترس نبود، پنجره مثل قبل باز شود.
# ------------------------------------------------------------------------------
def _window_ico_path():
    """مسیر ico در هر دو حالت اجرا: منبع (ریشهٔ پروژه/installer) و نسخه فشرده (_internal)."""
    return os.path.abspath(os.path.join(
        os.path.dirname(os.path.abspath(__file__)), '..', '..', 'installer', 'warehouse.ico'))


def _apply_window_icon(window):
    """اعمال لوگو روی پنجره WebView پس از نمایش (ویندوز فقط، با Win32/ctypes)."""
    try:
        if os.name != 'nt':
            return
        ico_path = _window_ico_path()
        if not os.path.isfile(ico_path):
            return
        native = getattr(window, 'native', None)
        if native is None:
            return
        import ctypes
        user32 = ctypes.windll.user32
        user32.LoadImageW.argtypes = (ctypes.c_void_p, ctypes.c_wchar_p, ctypes.c_uint,
                                      ctypes.c_int, ctypes.c_int, ctypes.c_uint)
        user32.LoadImageW.restype = ctypes.c_void_p
        user32.SendMessageW.argtypes = (ctypes.c_void_p, ctypes.c_uint,
                                        ctypes.c_size_t, ctypes.c_size_t)
        user32.SendMessageW.restype = ctypes.c_size_t
        # IMAGE_ICON=1، LR_LOADFROMFILE=0x10 — بدون pythonnet و بدون محدودیت PNG
        hicon = user32.LoadImageW(None, ico_path, 1, 0, 0, 0x10)
        if not hicon:
            return
        hwnd_value = int(native.Handle.ToInt64())
        if not hwnd_value:
            return
        hwnd = ctypes.c_void_p(hwnd_value)
        WM_SETICON = 0x0080
        user32.SendMessageW(hwnd, WM_SETICON, 1, hicon)  # ICON_BIG (تسک‌بار / Alt-Tab)
        user32.SendMessageW(hwnd, WM_SETICON, 0, hicon)  # ICON_SMALL (نوار عنوان)
    except Exception as error:
        print(f"[INFO] window icon not applied: {error}")


def build_download_bridge():
    """پل ذخیرهٔ فایل پشتیبان روی کامپیوتر کاربر (۰.۲۰۳).

    در پنجرهٔ WebView2 دانلود با لینک Blob کار نمی‌کند، پس دکمهٔ دانلود از این
    پل استفاده می‌کند: پایتون پنجرهٔ «ذخیره در کجا؟» ویندوز را باز می‌کند.
    اگر ساخت پل ممکن نباشد None برمی‌گردد و روش قبلی (Blob) می‌ماند.
    """
    try:
        from server.core.config import BACKUP_FOLDER
        from server.core.desktop_download import DesktopDownloadBridge
        return DesktopDownloadBridge(BACKUP_FOLDER)
    except Exception as error:
        print(f"[INFO] download bridge unavailable: {error}")
        return None


def open_ui_window(url, title='H&Y Warehouse'):
    """باز کردن برنامه در پنجره WebView2؛ خروجی 'webview' یا 'browser'.

    تا بسته شدن پنجره WebView2 صبر می‌کند (مسیر اصلی). اگر کتابخانه webview
    نصب نباشد یا WebView2 Runtime در دسترس نباشد، مرورگر پیش‌فرض باز می‌شود
    و خروجی 'browser' برمی‌گردد تا فراخواننده به رفتار قبلی ادامه دهد.
    """
    try:
        import webview
        window = webview.create_window(title, url, width=1366, height=900, min_size=(1024, 700),
                                       js_api=build_download_bridge())
        try:
            # آیکون لوگو بعد از نمایش پنجره اعمال شود (در mockهای تست window=None است)
            if window is not None and hasattr(window, 'events'):
                window.events.shown += lambda *args, **kwargs: _apply_window_icon(window)
        except Exception:
            pass
        webview.start() # تا بسته شدن پنجره صبر می‌کند
        return 'webview'
    except Exception as error:
        print(f"WebView unavailable ({error}); opening default browser.")
        webbrowser.open(url)
        return 'browser'


def wait_until_ready(url, timeout=20.0, interval=0.25):
    """صبر تا پاسخ‌دادن سرور محلی؛ خروجی True یا False."""
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            urllib.request.urlopen(url, timeout=2)
            return True
        except urllib.error.HTTPError:
            return True # سرور بالا است حتی اگر این مسیر کد خطا برگرداند
        except Exception:
            time.sleep(interval)
    return False