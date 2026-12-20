
# server/routes — مسیرهای API

هر فایل یک حوزه از سرویس است و تابع `register_xxx_routes(app, server_state)` دارد؛ `routes.py` فقط **سیم‌کشی** است (هیچ `@app.route` داخلش نیست — تست قفل کرده).

| فایل | حوزه |
|---|---|
| `routes.py` | سیم‌کشی کل: فراخوانی register همهٔ ماژول‌ها + نصب CORS |
| `routes_common.py` | ابزارهای مشترک (تاریخ شمسی، پاسخ‌های استاندارد) |
| `routes_auth.py` | ورود/خروج، ثبت‌نام، کاربران |
| `routes_parts.py` | قطعات انبار (ورود، ویرایش، حذف، گزارش‌ها) |
| `routes_entry_receipts.py` | رسیدهای ورود |
| `routes_projects.py` | پروژه‌ها، BOM، کسر موجودی |
| `routes_admin.py` | مدیریت ادمین، تنظیمات سرور، مجاز بودن سایت‌ها |
| `routes_backup.py` | ساخت/بازیابی/دانلود پشتیبان |
| `routes_print_settings.py` | ذخیرهٔ تنظیمات چاپ |

**تست‌ها:** `test_endpoint_inventory` (فهرست دقیق ۵۰ اندپوینت)، `test_api_contract` (هر `fetchAPI` فرانت باید روت داشته باشد).

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
