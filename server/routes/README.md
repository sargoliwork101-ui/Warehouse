
# server/routes — مسیرهای API

هر فایل یک حوزه از سرویس است و تابع `register_xxx_routes(app, server_state)` دارد؛ `routes.py` فقط **سیم‌کشی** است (هیچ `@app.route` داخلش نیست — تست قفل کرده).

| فایل | حوزه |
|---|---|
| `routes.py` | سیم‌کشی کل: فراخوانی register همهٔ ماژول‌ها + نصب CORS |
| `routes_common.py` | ابزارهای مشترک (تاریخ شمسی، پاسخ‌های استاندارد) |
| `routes_auth.py` | ورود/خروج، ضربان نشست، خروج امن برنامه و تغییر رمز |
| `routes_setup.py` | راه‌اندازی اولیه روی سیستم خام (`/api/setup/status`, `/api/setup/connect`, `/api/setup/init-local`) — محدود به `127.0.0.1` (`403`) و قفل‌شونده پس از تنظیم (`409`) (۰.۱۲۳) |
| `routes_parts.py` | قطعات انبار (ورود، ویرایش، حذف، گزارش‌ها) |
| `routes_entry_receipts.py` | رسیدهای ورود |
| `routes_projects.py` | پروژه‌ها، BOM، کسر موجودی |
| `routes_admin.py` | مدیریت ادمین، تنظیمات سرور، مجاز بودن سایت‌ها |
| `routes_backup.py` | ساخت/بازیابی/دانلود پشتیبان |
| `routes_print_settings.py` | ذخیرهٔ تنظیمات چاپ |

**تست‌ها:** `test_endpoint_inventory` (فهرست دقیق **۵۳ اندپوینت**)، `test_api_contract` (هر `fetchAPI` فرانت باید روت داشته باشد)، `test_first_run_setup` (قراردادهای `routes_setup.py`).

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
