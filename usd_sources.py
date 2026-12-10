"""Extract rate quotes from supported public sources, independently of inventory."""
import re
import json
import time
from datetime import datetime
from database import get_db_connection


def parse_tgju(html):
    """Return a positive dollar rate in toman, or None if no usable rate exists."""
    from bs4 import BeautifulSoup

    match = re.search(r'price_dollar_rl.*?(\d{1,3}(?:,\d{3})+)', html, re.DOTALL | re.IGNORECASE)
    if match:
        raw = match.group(1)
    else:
        element = BeautifulSoup(html, 'html.parser').find('span', {'data-col': 'info.last_trade.prc'})
        if not element:
            return None
        raw = element.get_text(strip=True)
    try:
        value = float(raw.replace(',', '')) / 10
    except ValueError:
        return None
    return value if 0 < value <= 1_000_000_000 else None


# ------------------------------------------------------------------------------
# [تگ: مدیریت حافظه موقت قیمت دلار]
# ذخیره آخرین قیمت دریافت شده به همراه وضعیت و تاریخ جهت جلوگیری از درخواست‌های مکرر.
# ------------------------------------------------------------------------------
USD_CACHE = {
    "price": 0,
    "date_str": "",
    "status": "init",
    # زمان (epoch) که از آن به بعد تلاش تازهٔ شبکه مجاز است؛ بعد از هر شکست پر می‌شود
    "next_try": 0.0,
    # آیا قیمت ذخیره‌شده یک‌بار از دیتابیس خوانده شده است (جلوگیری از کوئری تکراری)
    "db_loaded": False,
    # زمان آخرین به‌روزرسانی موفق (epoch) برای نمایش «آخرین به‌روزرسانی» در رابط کاربری
    "updated_at": 0,
    "error_code": ""
}

# بعد از هر شکست در دریافت آنلاین، این تعداد ثانیه سراغ شبکه نمی‌رویم.
# قبلاً هر درخواست دوباره تلاش می‌کرد و هر بار تا ۳ ثانیه (timeout) برنامه را معطل می‌کرد.
USD_RETRY_SECONDS = 600

# بررسی وجود کتابخانه‌های مورد نیاز برای اسکرپینگ قیمت از وب
try:
    import requests
    from bs4 import BeautifulSoup
    SCRAPING_AVAILABLE = True
except ImportError:
    SCRAPING_AVAILABLE = False


# ------------------------------------------------------------------------------
# [تگ: قیمت ذخیره‌شده در دیتابیس]
# اگر دریافت آنلاین ممکن نبود، آخرین قیمت موفق از app_config خوانده می‌شود.
# این خواندن فقط یک‌بار انجام می‌شود تا هر درخواست یک کوئری اضافه نزند.
# ------------------------------------------------------------------------------
def _use_saved_usd_price():
    """برگرداندن آخرین قیمت ذخیره‌شده؛ فقط یک‌بار از دیتابیس خوانده می‌شود"""
    if USD_CACHE.get("db_loaded"):
        return USD_CACHE["price"]

    USD_CACHE["db_loaded"] = True
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT `value` FROM app_config WHERE `key` = %s", ('last_usd_info',))
        row = cursor.fetchone()
        if row:
            saved_info = json.loads(row['value'])
            USD_CACHE["price"] = saved_info.get("price", 0)
            USD_CACHE["date_str"] = saved_info.get("date_str", "")
            USD_CACHE["status"] = "offline_db"
            USD_CACHE["updated_at"] = saved_info.get("updated_at", 0)
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"[WARNING] USD saved price error: {e}")
    return USD_CACHE["price"]


# ------------------------------------------------------------------------------
# [تگ: ثبت شکست دریافت آنلاین]
# بعد از شکست، تا USD_RETRY_SECONDS ثانیه دیگر تلاش نمی‌کنیم تا برنامه معطل نشود.
# ------------------------------------------------------------------------------
def _mark_usd_failure(reason: str = "", error_code: str = "connection"):
    USD_CACHE["next_try"] = time.time() + USD_RETRY_SECONDS
    USD_CACHE["status"] = "offline"
    USD_CACHE["error_code"] = error_code
    if reason:
        print(f"[WARNING] USD Scraper Error: {reason}")


# ------------------------------------------------------------------------------
# [تگ: دریافت قیمت دلار]
# این تابع تلاش می‌کند قیمت روز دلار را از وب‌سایت TGJU استخراج کند.
# در صورت بروز خطا یا عدم دسترسی به اینترنت، آخرین قیمت ذخیره شده در دیتابیس را برمی‌گرداند.
# ------------------------------------------------------------------------------
def fetch_daily_usd_price():
    """دریافت قیمت لحظه‌ای دلار و مدیریت کش آن"""
    global USD_CACHE
    today_str = datetime.now().strftime("%Y-%m-%d")

    # اگر قیمت امروز قبلاً دریافت شده و معتبر است، از حافظه موقت (کش) استفاده کن
    if USD_CACHE["date_str"] == today_str and USD_CACHE["price"] > 0 and USD_CACHE.get("status") == "online":
        return USD_CACHE["price"]

    # اگر همین چند لحظه پیش شکست خورده‌ایم، سراغ شبکه نرو
    # (قبلاً هر درخواست دوباره تا ۳ ثانیه منتظر شبکه می‌ماند و برنامه کند می‌شد)
    if time.time() < USD_CACHE.get("next_try", 0):
        return _use_saved_usd_price()

    if SCRAPING_AVAILABLE:
        try:
            # تنظیم هدرهای مرورگر برای جلوگیری از مسدود شدن توسط وب‌سایت مقصد
            headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/91.0.4472.124 Safari/537.36'}
            url = "https://www.tgju.org/profile/price_dollar_rl"
            response = requests.get(url, headers=headers, timeout=3)

            if response.status_code == 200:

                price = parse_tgju(response.text)
                if price is not None:
                    # به‌روزرسانی حافظه موقت
                    USD_CACHE["price"] = price
                    USD_CACHE["date_str"] = today_str
                    USD_CACHE["status"] = "online"
                    USD_CACHE["next_try"] = 0.0
                    USD_CACHE["error_code"] = ""
                    USD_CACHE["db_loaded"] = True
                    USD_CACHE["updated_at"] = time.time()

                    # ذخیره آخرین قیمت موفق در تنظیمات دیتابیس (اصلاح شده برای MySQL)
                    try:
                        conn = get_db_connection()
                        cursor = conn.cursor()
                        # در MySQL کلمه key رزرو شده است، از بک‌تیک استفاده می‌کنیم
                        query = "INSERT INTO app_config (`key`, `value`) VALUES (%s, %s) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)"
                        cursor.execute(query, ('last_usd_info', json.dumps(USD_CACHE)))
                        conn.commit()
                        cursor.close()
                        conn.close()
                    except Exception as save_error:
                        print(f"[WARNING] USD save error: {save_error}")
                    return price
            _mark_usd_failure("پاسخ سایت نامعتبر بود", "parse" if response.status_code == 200 else "http")
        except requests.exceptions.Timeout:
            _mark_usd_failure("زمان پاسخ سایت تمام شد", "timeout")
        except Exception as e:
            _mark_usd_failure(str(e), "connection")
    else:
        _mark_usd_failure("کتابخانه دریافت نرخ در دسترس نیست", "dependencies")

    # در صورت شکست در دریافت آنلاین، آخرین قیمت ذخیره‌شده برگردانده می‌شود
    return _use_saved_usd_price()
