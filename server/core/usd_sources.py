"""Extract rate quotes from supported public sources, independently of inventory."""
import re
import json
import time
from datetime import datetime
from urllib.parse import urljoin, urlparse
from server.core.database import get_db_connection


def parse_tgju(html):
    """Read only the explicitly identified TGJU live quote, converting rial to toman."""
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, 'html.parser')
    element = soup.find('span', {'data-col': 'info.last_trade.prc'})
    if element:
        raw = element.get_text(strip=True)
        match = re.fullmatch(r'(?:price_dollar_rl:\s*)?([\d,٬]+(?:\.\d+)?)', raw, re.IGNORECASE)
        if match:
            value = _valid_quote(match.group(1))
            return value / 10 if value is not None else None
    # پشتیبان: اگر نشانگر data-col عوض شد، عددِ کنار برچسب «نرخ فعلی» در خود صفحه خوانده می‌شود
    label_match = re.search(r'نرخ فعلی\s*:?\s*([\d,٬]+(?:\.\d+)?)', soup.get_text(' ', strip=True))
    if label_match:
        value = _valid_quote(label_match.group(1))
        return value / 10 if value is not None else None
    return None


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
    "error_code": "",
    # دریافت خودکار از اینترنت (پیش‌فرض روشن)؛ با خاموش شدن، صفر تماس شبکه
    "auto_fetch": True,
    "auto_fetch_loaded": False
}

# بعد از هر شکست در دریافت آنلاین، این تعداد ثانیه سراغ شبکه نمی‌رویم.
# قبلاً هر درخواست دوباره تلاش می‌کرد و هر بار تا ۳ ثانیه (timeout) برنامه را معطل می‌کرد.
USD_RETRY_SECONDS = 600

# هدرهای مرورگر واقعی؛ سایت‌های نرخ با User-Agent حداقلی مثل «Mozilla/5.0» درخواست را رد/خالی برمی‌گردانند
USD_HTTP_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
    'Accept-Language': 'fa-IR,fa;q=0.9,en;q=0.8',
}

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
    if reason and error_code != "timeout":
        print(f"[WARNING] USD Scraper Error: {reason}")


# ------------------------------------------------------------------------------
# [تگ: کلید دریافت خودکار اینترنت (حالت آفلاین کامل)]
# با خاموش شدن این پرچم، برنامه در زمان اجرا هیچ اتصالی به اینترنت نمی‌گیرد:
# هم نرخ روزانه و هم شروع خودکار نقل‌قول منابع متوقف می‌شوند. تلاش دستی
# کاربر (دکمه «تلاش دوباره») عمداً آزاد است چون خودِ کاربر خواسته است.
# ------------------------------------------------------------------------------
def auto_fetch_enabled():
    """آیا دریافت خودکار از اینترنت مجاز است؟ پیش‌فرض بله؛ یک‌بار از دیتابیس خوانده می‌شود."""
    if USD_CACHE.get("auto_fetch_loaded"):
        return USD_CACHE.get("auto_fetch", True)
    USD_CACHE["auto_fetch_loaded"] = True
    USD_CACHE["auto_fetch"] = True
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT `value` FROM app_config WHERE `key` = %s", ('usd_auto_fetch',))
        row = cursor.fetchone()
        cursor.close()
        conn.close()
        if row is not None:
            USD_CACHE["auto_fetch"] = str(row["value"]) != "0"
    except Exception as e:
        print(f"[WARNING] USD auto-fetch flag read error: {e}")
    return USD_CACHE["auto_fetch"]


def set_auto_fetch(enabled):
    """ذخیره پرچم دریافت خودکار در دیتابیس؛ خروجی True یعنی ذخیره و اعمال شد."""
    enabled = bool(enabled)
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO app_config (`key`, `value`) VALUES (%s, %s) "
                       "ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)",
                       ('usd_auto_fetch', '1' if enabled else '0'))
        conn.commit()
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"[WARNING] USD auto-fetch flag save error: {e}")
        return False
    USD_CACHE["auto_fetch"] = enabled
    USD_CACHE["auto_fetch_loaded"] = True
    return True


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

    # حالت آفلاین کامل: کلید دریافت خودکار خاموش است → بدون هیچ تماس شبکه
    if not auto_fetch_enabled():
        return _use_saved_usd_price()

    # اگر همین چند لحظه پیش شکست خورده‌ایم، سراغ شبکه نرو
    # (قبلاً هر درخواست دوباره تا ۳ ثانیه منتظر شبکه می‌ماند و برنامه کند می‌شد)
    if time.time() < USD_CACHE.get("next_try", 0):
        return _use_saved_usd_price()

    if SCRAPING_AVAILABLE:
        try:
            # تنظیم هدرهای مرورگر برای جلوگیری از مسدود شدن توسط وب‌سایت مقصد
            url = "https://www.tgju.org/profile/price_dollar_rl"
            response = requests.get(url, headers=USD_HTTP_HEADERS, timeout=(5, 10))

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

# منابع عمومی مستقل؛ قیمت هر منبع تا انتخاب کاربر در محاسبات استفاده نمی‌شود.
import math
import threading


def _valid_quote(value):
    if isinstance(value, bool):
        return None
    try:
        value = float(str(value).translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789')).replace(',', '').replace('٬', '').strip())
    except (ValueError, TypeError):
        return None
    return value if math.isfinite(value) and 0 < value <= 1_000_000_000 else None


def parse_alanchand(html):
    """Read the Tehran cash USD sell price from alanchand.

    The site serves an English IRR page (`/en/...`, sell/buy) and a Persian toman page
    (`/...`, فروش/خرید, prices already in toman); with a Persian `Accept-Language` the
    server may answer the fa variant even for the /en URL, so both shapes are accepted
    and the page unit decides the conversion (۰.۱۷۳). Table first, hero card as fallback.
    """
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(html, 'html.parser')
    text = soup.get_text(' ', strip=True)
    if re.search(r'\bIRR\b', text):
        divisor = 10
    elif 'تومان' in text:
        divisor = 1
    elif 'ریال' in text:
        divisor = 10
    else:
        return None
    usd_link = re.compile(r'^(?:https://(?:www\.)?alanchand\.com)?/(?:en/)?currencies-price/usd/?$')

    def _cell_value(cell):
        raw = cell.get_text('', strip=True).replace(' ', '').replace('\u200c', '')
        return _valid_quote(raw)

    for table in soup.find_all('table'):
        headers = [' '.join(th.get_text(' ', strip=True).lower().replace('\u200c', ' ').split())
                   for th in table.find_all('th')]
        sell_idx = next((i for i, h in enumerate(headers) if h in ('sell', 'فروش')), None)
        if sell_idx is None or len(headers) < 3:
            continue
        for row in table.find_all('tr'):
            cells = row.find_all('td', recursive=False)
            if len(cells) <= sell_idx:
                continue
            if not cells[0].find('a', href=usd_link):
                continue
            value = _cell_value(cells[sell_idx])
            if value is not None:
                return value / divisor
    for link in soup.find_all('a', href=usd_link):
        card_text = link.get_text(' ', strip=True)
        match = re.search(r'(?:sell price|قیمت فروش)[^0-9۰-۹]{0,40}([0-9۰-۹][0-9۰-۹,٬]*)',
                          card_text, re.IGNORECASE)
        if match:
            value = _valid_quote(match.group(1))
            if value is not None:
                return value / divisor
    return None


def parse_nerkhsanj(payload):
    """Nerkhsanj publishes its rates in toman, with Jalali source date and time."""
    if not isinstance(payload, dict) or not isinstance(payload.get('rates'), dict):
        return None
    rate = _valid_quote(payload['rates'].get('dollar'))
    if rate is None:
        return None
    date, clock = str(payload.get('date') or ''), str(payload.get('time') or '')
    if not re.fullmatch(r'\d{4}/\d{2}/\d{2}', date):
        date = ''
    if not re.fullmatch(r'\d{2}:\d{2}', clock):
        clock = ''
    return rate, ' '.join(part for part in (date, clock) if part)


def parse_rahavard365(html):
    """Read the live dollar quote from rahavard365 (`NumberHandler__price`), converting rial to toman."""
    from bs4 import BeautifulSoup

    element = BeautifulSoup(html, 'html.parser').find('span', class_='NumberHandler__price')
    if not element:
        return None
    raw = element.get_text(strip=True)
    match = re.fullmatch(r'[\d,٬]+(?:\.\d+)?', raw)
    if not match:
        return None
    value = _valid_quote(match.group(0))
    return value / 10 if value is not None else None


def parse_rahavard365_payload(payload):
    """آخرین معاملهٔ API رهاورد (`data.trades[0].close_price`, ریال) را به تومان برمی‌گرداند."""
    if not isinstance(payload, dict):
        return None
    data = payload.get('data') if isinstance(payload.get('data'), dict) else payload
    if not isinstance(data, dict):
        return None
    trades = data.get('trades')
    if isinstance(trades, list):
        for trade in trades:
            if isinstance(trade, dict):
                value = _valid_quote(trade.get('close_price'))
                if value is not None:
                    return value / 10
    header = data.get('header_last_trade')
    if isinstance(header, dict):
        value = _valid_quote(header.get('real_close_price'))
        if value is not None:
            return value / 10
    return None


def _get_public_url(url):
    """دریافت منبع عمومی با دنبال‌کردن ریدایرکت فقط روی همان دامنه (با یا بی www) و فقط https.

    ریشهٔ خطای قبلی: `allow_redirects=False` بود و سایت‌هایی که آدرس را به نسخهٔ
    www/اسلش‌دار/متعارف ریدایرکت می‌کنند با همان 301 رد می‌شدند، هرچند در مرورگر عادی باز می‌شدند."""
    current = url
    original_host = (urlparse(url).hostname or '').lower().removeprefix('www.')
    for _ in range(6):
        response = requests.get(current, headers=USD_HTTP_HEADERS, timeout=(5, 10), allow_redirects=False)
        if response.status_code not in (301, 302, 303, 307, 308):
            return response
        location = response.headers.get('Location') if getattr(response, 'headers', None) else None
        if not location:
            raise ValueError('http')
        nxt = urljoin(current, location)
        parsed = urlparse(nxt)
        if parsed.scheme != 'https' or (parsed.hostname or '').lower().removeprefix('www.') != original_host:
            raise ValueError('redirect')
        current = nxt
    raise ValueError('redirect')


def fetch_public_quote(source):
    """Get one public source without credentials; never return an unparsed quote."""
    if not SCRAPING_AVAILABLE:
        raise RuntimeError('dependencies')
    endpoints = {
        'tgju': 'https://www.tgju.org/profile/price_dollar_rl',
        'alanchand': 'https://alanchand.com/en/currencies-price',
        'nerkhsanj': 'https://nerkh.jahankhahan.shop/data/live.json',
        'rahavard365': 'https://rahavard365.com/api/v2/asset/2',
    }
    url = endpoints[source]
    response = _get_public_url(url)
    if response.status_code != 200:
        raise ValueError('http')
    if source == 'nerkhsanj':
        quote = parse_nerkhsanj(response.json())
    elif source == 'alanchand':
        quote = (parse_alanchand(response.text), '')
    elif source == 'rahavard365':
        try:
            price = parse_rahavard365_payload(response.json())
        except Exception:
            price = None
        if price is None:
            page = _get_public_url('https://rahavard365.com/asset/2/%D8%AF%D9%84%D8%A7%D8%B1-%D8%A2%D9%85%D8%B1%DB%8C%DA%A9%D8%A7')
            price = parse_rahavard365(page.text) if page.status_code == 200 else None
        quote = (price, '')
    else:
        quote = (parse_tgju(response.text), '')
    if not quote or _valid_quote(quote[0]) is None:
        raise ValueError('parse')
    return quote


class SourceQuoteManager:
    """Isolated background requests, with a shared non-blocking deadline and backoff."""
    def __init__(self, names, fetch, retry_seconds=600, deadline_seconds=9):
        self.names = tuple(names)
        self.fetch = fetch
        self.retry_seconds = retry_seconds
        self.deadline_seconds = deadline_seconds
        self.lock = threading.Lock()
        self.items = {name: {'status': 'init', 'price': None, 'fetched_at': 0,
                             'source_time': '', 'started': 0, 'next_try': 0,
                             'generation': 0, 'running': False, 'manual_next_try': 0} for name in names}

    def start_if_due(self):
        if not auto_fetch_enabled():
            return False  # حالت آفلاین کامل: شروع خودکار ممنوع
        started = []
        now = time.monotonic()
        with self.lock:
            for name, item in self.items.items():
                if item['running'] or now < item['next_try']:
                    continue
                item.update(status='fetching', started=now, next_try=now + self.deadline_seconds + self.retry_seconds,
                            manual_next_try=now + 60, generation=item['generation'] + 1, running=True)
                started.append((name, item['generation']))
        for name, generation in started:
            threading.Thread(target=self._worker, args=(name, generation), daemon=True).start()
        return bool(started)

    def manual_retry(self, name):
        """Recheck one known source, limited to once per minute even across users."""
        now = time.monotonic()
        with self.lock:
            if name not in self.items:
                raise ValueError('unknown source')
            item = self.items[name]
            remaining = max(0, math.ceil(item['manual_next_try'] - now))
            if item['running']:
                return {'started': False, 'reason': 'busy', 'retry_after': remaining}
            if remaining:
                return {'started': False, 'reason': 'cooldown', 'retry_after': remaining}
            item.update(status='fetching', started=now, next_try=now + self.deadline_seconds + self.retry_seconds,
                        manual_next_try=now + 60, generation=item['generation'] + 1, running=True)
            generation = item['generation']
        threading.Thread(target=self._worker, args=(name, generation), daemon=True).start()
        return {'started': True, 'reason': '', 'retry_after': 60}

    def _worker(self, name, generation):
        try:
            rate, source_time = self.fetch(name)
            rate = _valid_quote(rate)
            if rate is None:
                raise ValueError('invalid rate')
            source_time = str(source_time or '')[:80]
            result = (rate, source_time)
        except Exception:
            result = None
        with self.lock:
            item = self.items[name]
            if item['generation'] != generation:
                return
            item['running'] = False
            if item['status'] == 'fetching':
                item['next_try'] = time.monotonic() + self.retry_seconds
            if time.monotonic() - item['started'] >= self.deadline_seconds:
                item['status'] = 'offline'
            elif result is None:
                item['status'] = 'offline'
            else:
                item.update(status='online', price=result[0], source_time=result[1], fetched_at=time.time())

    def snapshot(self):
        with self.lock:
            now = time.monotonic()
            for item in self.items.values():
                if item['status'] == 'fetching' and now - item['started'] >= self.deadline_seconds:
                    item['status'] = 'offline'
                    item['next_try'] = now + self.retry_seconds
            return {name: {**{key: item[key] for key in ('status', 'price', 'fetched_at', 'source_time')},
                           'retry_after': max(0, math.ceil(item['manual_next_try'] - now)),
                           'busy': item['running']}
                    for name, item in self.items.items()}


PUBLIC_USD_QUOTES = SourceQuoteManager(('tgju', 'alanchand', 'nerkhsanj', 'rahavard365'), fetch_public_quote, deadline_seconds=20)
