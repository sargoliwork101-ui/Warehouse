
# server/ — بستهٔ سرور (Python)

تمام منطق سمت سرور H&Y اینجاست؛ **نقطه ورودها در ریشهٔ پروژه می‌مانند** (`warehouse_app.py`، `offline_setup.py`، `reset_users.py`) چون اسکریپت‌های `tools/*.bat` و نشانگرهای اینستالر مستقیماً همین‌ها را صدا می‌زنند.

| پوشه/فایل | چیست؟ |
|---|---|
| [`core/`](core/README.md) | هستهٔ مشترک: تنظیمات، دیتابیس، امنیت، سرویس‌ها، پروفایل چاپ، منابع نرخ دلار |
| [`routes/`](routes/README.md) | مسیرهای API — هر فایل یک حوزه با تابع `register_xxx_routes` |
| `__init__.py` | پکیج بودن مسیر (Python باید `server/` را به‌عنوان بسته ببیند) |

**نکتهٔ معماری (۰.۱۱۳):** import ها به‌صورت `from server.core.config import ...` و `from server.routes.routes_projects import ...` است؛ `BASE_DIR` در `core/config.py` دو سطح بالاتر (ریشهٔ پروژه) حساب می‌شود و `offline_setup.py` هنگام ساخت نسخهٔ اجرایی، همین ساختار پوشه‌ای را در مرحلهٔ stage کپی می‌کند.

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
