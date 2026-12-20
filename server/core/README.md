
# server/core — هستهٔ سرور

| فایل | نقش |
|---|---|
| `config.py` | ثابت‌ها و تنظیمات: `BASE_DIR` (ریشهٔ پروژه)، `DB_CONFIG`، `API_PORT`، `SERVER_URL` |
| `database.py` | اتصال و مهاجرت MySQL، ساخت جداول، کاربر اولیه |
| `services.py` | سرویس‌های جانبی: Watchdog، باز کردن پنجره UI، آیکون پنجره |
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
