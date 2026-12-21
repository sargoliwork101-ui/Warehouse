
# server/core — هستهٔ سرور

| فایل | نقش |
|---|---|
| `config.py` | ثابت‌ها و تنظیمات: `BASE_DIR` (ریشهٔ پروژه)، `DB_CONFIG`، `API_PORT`، `SERVER_URL` |
| `database.py` | اتصال و مهاجرت MySQL، ساخت جداول، کاربر اولیه |
| `local_mysql.py` | مدیریت چرخه حیات MySQL 8.0 x64 قابل‌حمل (`vendor/mysql/`): مقداردهی `--init-file`، اعطای `GRANT ALL PRIVILEGES` روی `127.0.0.1`، ترمیم خودکار نصب `0.124` (`grants_v2`)، `local_mysql.json` و توقف تمیز `mysqld.exe` (۰.۱۲۳ تا ۰.۱۲۵) |
| `services.py` | سرویس‌های جانبی: Watchdog، باز کردن پنجره UI، آیکون پنجره، توقف `local_mysql` هنگام خروج و ثبت/نمایش خطای شروع (`startup_error.log`) |
| `auth_utils.py` | هش رمز (argon2) و بررسی سطح دسترسی |
| `auth_session.py` | ساخت/احساس توکن نشست کاربران |
| `db_secrets.py` | ذخیره/بازیابی رمز اتصال دیتابیس (DPAPI ویندوز) |
| `cors_policy.py` | سیاست CORS و محافظت دسترسی سایت‌ها |
| `usd_sources.py` | منابع دریافت نرخ دلار و وضعیت آنلاین/آفلاین |
| `print_settings.py` | ذخیره و اعتبارسنجی پروفایل چاپ هر کاربر |
| `legacy_backup.py` | پشتیبان‌گیری از دیتابیس‌های قدیمی |
| `purchase_excel.py` | ساخت فایل اکسل سفارش خرید |
| `precompiled.py` | سرو خروجی پیش‌کامپایل JSX از `static/compiled` (مرورگر بدون babel، ۰.۱۱۵) |

**وابستگی‌ها:** `core` به `routes` وابسته نیست؛ `routes` از `core` استفاده می‌کند.

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
