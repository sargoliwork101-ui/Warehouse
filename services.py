# ==============================================================================
# نسخه: 0.66 (مهاجرت به MySQL - نسخه نهایی)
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