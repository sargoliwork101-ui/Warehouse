
# تاریخچهٔ تغییرات server/core
- ۰.۱۸۰ — ۲۰۲۶-۱۲-۲۸ — افزودن `parse_exact_conditions`/`matches_exact` و پارامتر `exact` به `build_parts_where` در `parts_query.py` (برابری دقیق روی allowlist هفت‌ستونی، مقدار خالی = شرط‌نشده، بدون LIKE) و مهاجرت افزودنی `004_parts_type_val_index` (ایندکس `type(64), val(64)`) در `db_migrations.py`.

- ۰.۱۳۱ (حذف پنجرهٔ کنسول EXE) — ۲۰۲۶-۱۲-۲۳ — ثبت آرام `SecretError` با سطح `INFO` به‌جای traceback ترسناک `INIT DB ERROR` در `database.py` (در نصب خام قبل از ویزارد راه‌اندازی اولیه).
- ۰.۱۳۱ — ۲۰۲۶-۱۲-۲۳ — افزودن `MySQLConnectionPool` تنبل و قابل تنظیم با `WAREHOUSE_DB_POOL_SIZE`/`WAREHOUSE_DB_CONNECT_TIMEOUT`، پارامترسازی `add_column_safe` در `database.py` و افزودن `db_migrations.py` (`migrations`، ایندکس‌های هسته‌ای، `code_counters` خودترمیم، `dedup_hash`) + ثبت در `offline_setup.py`.
- ۰.۱۳۰ — ۲۰۲۶-۱۲-۲۳ — افزودن `parts_query.py` (سازندهٔ پارامتری کوئری SQL با `LIMIT`/`OFFSET`، allowlist ستون‌ها، پرانتزها، نرمال‌سازی ارقام فارسی/انگلیسی و `ESCAPE '!'`) و اضافه کردن آن به `offline_setup.py`.
- ۰.۱۲۵ — در `local_mysql.py`: افزودن `GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION;` در `--init-file`، تأیید واقعی اتصال با `database=clean_db` پس از `init_db()` و ترمیم خودکار نصب‌های `0.124` با نشانگر `grants_v2` در `local_mysql.json` (رفع خطای `1044`).
- ۰.۱۲۴ — در `local_mysql.py`: راه‌اندازی اولیه با `--init-file` و بازیابی ساخت ناقص (رفع خطای `1130`).
- ۰.۱۲۳ — افزودن `local_mysql.py` (چرخه حیات MySQL 8.0 x64 قابل‌حمل) و ثبت `stop_local_mysql()` در `services.py`.
- ۰.۱۲۲ — ثبت و نمایش خطای شروع برنامه (`startup_error.log` و دیالوگ ویندوز در حالت frozen).
- ۱۴۰۵/۰۹/۲۳ — **۰.۱۱۵:** ماژول جدید `precompiled.py` — درخواست‌های `/static/js/...` را به خروجی `static/compiled` هدایت می‌کند تا مرورگر babel را لود نکند (≈۱.۱ ثانیه کمتر هر باز شدن صفحه)؛ در `register_routes` وصل می‌شود.
- ۱۴۰۵/۰۹/۲۳ — **۰.۱۱۳:** انتقال از ریشه به `server/core/` + اصلاح `BASE_DIR` (دو سطح بالاتر) و مسیر آیکون در `services.py`.
- نسخه‌های قبلی: `db_secrets` (۰.۱۰۸)، `cors_policy` (۰.۹x)، پروفایل چاپ (۰.۸۵) و … — جزئیات در `docs/HISTORY.md`.
