# ==============================================================================
# نسخه: 0.101 (مهاجرت به MySQL - نسخه نهایی)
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
from usd_sources import USD_CACHE, USD_RETRY_SECONDS, SCRAPING_AVAILABLE
from usd_sources import fetch_daily_usd_price, _use_saved_usd_price, _mark_usd_failure


# ------------------------------------------------------------------------------
# [تگ: سرویس نظارتی واتچ‌داگ]
# این سرویس در یک ترد (Thread) جداگانه اجرا شده و فعالیت کلاینت را رصد می‌کند.
# اگر کلاینت غیرفعال شود یا سیگنال خروج بفرستد، سرور را متوقف می‌کند.
# ------------------------------------------------------------------------------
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
                os._exit(0)
                
        # بررسی انقضای زمان Heartbeat (عدم پاسخگویی کلاینت)
        if current_time - server_state["last_heartbeat"] > timeout:
            print(f"--- Watchdog Timeout ({timeout}s) ---")
            os._exit(0)
            
        time.sleep(5) # وقفه بین هر نوبت بررسی وضعیت


# ------------------------------------------------------------------------------
# [تگ: پنجره برنامه (WebView2)]
# باز کردن رابط کاربری در پنجره واقعی WebView2 (الگوی پروژه ICT) به‌جای تب
# مرورگر؛ در صورت نبودن کتابخانه یا Runtime، به مرورگر پیش‌فرض سقوط می‌کند.
# ------------------------------------------------------------------------------
def open_ui_window(url, title='H&Y Warehouse'):
    """باز کردن برنامه در پنجره WebView2؛ خروجی 'webview' یا 'browser'.

    تا بسته شدن پنجره WebView2 صبر می‌کند (مسیر اصلی). اگر کتابخانه webview
    نصب نباشد یا WebView2 Runtime در دسترس نباشد، مرورگر پیش‌فرض باز می‌شود
    و خروجی 'browser' برمی‌گردد تا فراخواننده به رفتار قبلی ادامه دهد.
    """
    try:
        import webview
        webview.create_window(title, url, width=1366, height=900, min_size=(1024, 700))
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