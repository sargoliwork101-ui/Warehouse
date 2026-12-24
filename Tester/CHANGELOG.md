
# تاریخچهٔ تغییرات Tester

- ۰.۱۴۸ — ۲۰۲۶-۱۲-۲۴ — افزودن `test_docs_accuracy.py` (قفل هم‌خوانی اسناد با واقعیت)، اصلاح شمارش فایل‌ها و مسیر اجرای ویندوز در `README.md` و هم‌خوان‌سازی تست اعلان با تایمر ۲٫۵ ثانیه‌ای نسخهٔ ۰.۱۴۴.
- ۰.۱۴۸ — ۲۰۲۶-۱۲-۲۴ — اصلاح انتظار شمار دکمه‌های تلاش مجدد نرخ دلار (۳ ← ۴ منبع از ۰.۱۳۶) و جداسازی تب ورود قطعه در `admin/server-entry.js` برای سقف ۵۰۰ خط.

- ۰.۱۳۱ (اسکرول قطعات داخل کارت) — ۲۰۲۶-۱۲-۲۰ — آزمون ساختاری و مرورگر واقعی برای قرارگیری `.entry-list-scroll` داخل `.entry-list-card`، خارج‌بودن فوتر از scrollport، حفظ sticky دسکتاپ و اجرای صفحه‌بندی روی اسکرول داخلی به‌روز شد.
- ۰.۱۳۱ (واحد تومان و آیکون دلار در لیست قطعات) — ۲۰۲۶-۱۲-۲۰ — آزمون ساختاری برای نمایش واحد «تومان» کنار قیمت و آیکون `dollar-sign` در سمت چپ عدد دلاری اضافه شد.
- ۰.۱۳۱ (دابل‌کلیک ویرایش و شمارندهٔ عنوان جستجو) — ۲۰۲۶-۱۲-۲۰ — آزمون ساختاری و مرورگر `entry` برای بازشدن فرم ویرایش با دابل‌کلیک، نادیده‌گرفتن کنترل‌های داخل ردیف و نمایش تعداد کل قطعات داخل پرانتز کنار عنوان جستجو به‌روز شد.
- ۰.۱۳۱ (حفظ نرخ تاریخی دلار خرید) — ۲۰۲۶-۱۲-۲۰ — افزودن آزمون ضدبازگشت در `test_entry_overlay.py` برای استفادهٔ ستون قیمت دلاری از `usd_rate` ثبت‌شده هنگام خرید و نپذیرفتن `live_usd_price`، مسیر نرخ زنده یا دریافت نرخ روز.
- ۰.۱۳۱ (تست چیدمان شش‌ستونه و قیمت دلاری) — ۲۰۲۶-۱۲-۲۰ — به‌روزرسانی `test_entry_overlay.py` برای قفل ستون‌های «قیمت واحد» و «قیمت دلاری» و ردیف‌های فشرده، و حذف وابستگی آزمون‌های مرورگر به کلاس قدیمی `p-3` و هدر بالای لیست؛ شمارندهٔ کل قطعات اکنون از فوتر پایین باکس بررسی می‌شود.
- ۰.۱۳۱ (حذف پنجرهٔ کنسول EXE) — ۲۰۲۶-۱۲-۲۳ — افزودن تست `--noconsole` و `start "" /wait` در `test_offline_setup.py`، تست `_ensure_windowed_streams`/`_attach_console_for_cli` و تست لاگ آرام `SecretError` در `test_database_init.py`.
- ۰.۱۳۱ (اصلاح پیام خطای حذف) — ۲۰۲۶-۱۲-۲۳ — افزودن `Tester/ui_entry_delete_blocked.js` و `DeleteBlockedUiTest` در `test_sql_infrastructure.py` (اثبات نمایش واقعی خطای قرمز `409` و نبود پیام سبز کاذب) و تقویت تست `DISTINCT`/مفرد/بیش از ۵ پروژه در `delete_part`.
- ۰.۱۳۱ (تست‌های هم‌ارزی و MySQL 8) — ۲۰۲۶-۱۲-۲۳ — افزودن `Tester/test_sql_parity.py` (۶ تست: مقایسهٔ دقیق سطر‌به‌سطر حالت قدیمی/`offset`/`after_id` روی ۹ فیلتر پیچیده شامل پرانتز، `۱۰k`/`10k`، `%`/`_` و `ي`/`ی`؛ ادغام پس از `rename`؛ خودترمیمی `code_counters` پس از درج دستی؛ هم‌ارزی صفحه‌بندی `/api/log`؛ چرخهٔ کامل `MySQLConnectionPool`/`reconnect`/`PoolError`؛ و اعتبارسنجی نحو MySQL 8 با `sqlglot`)، اصلاح نشت `database.get_db_connection` / `database.mysql.connector.Error` در `test_database_init.py` و `test_print_settings.py`، و نصب `exceljs` برای اجرای تست اکسل.
- ۰.۱۳۱ — ۲۰۲۶-۱۲-۲۳ — افزودن `Tester/test_sql_infrastructure.py` (۸ تست)، همگام‌سازی `Tester/fake_mysql.py` و `Tester/ui_entry_pagination.js` (قفل `after_id` + `include_counts=0`).
- ۰.۱۳۰ — ۲۰۲۶-۱۲-۲۳ — افزودن `Tester/test_parts_sql_pagination.py` (۵ تست)، به‌روزرسانی `Tester/ui_entry_pagination.js` و `Tester/test_entry_overlay.py` برای بررسی واقعی درخواست‌های `GET /api/parts?paged=1&limit=100&offset=...` و اجرای کامل ۶۵۹ موفق / ۰ شکست / ۰ خطای اجرا / ۱۵ رد‌شده.
- ۰.۱۲۹ — ۲۰۲۶-۱۲-۲۳ — افزودن `Tester/ui_entry_pagination.js` و دو تست در `Tester/test_entry_overlay.py` برای نمایش همهٔ دسته‌ها بدون فیلتر پنهان و بارگذاری ۱۰۰تایی با اسکرول (۱۵۰ قطعه از ۳ دسته)؛ همگام‌سازی `Tester/ui_entry_search_browser.js`.
- ۰.۱۲۸ — ۲۰۲۶-۱۲-۲۳ — تکمیل `Tester/ui_entry_overlay.js` برای قفل نمایش کامل گزینه‌های لیست `واحد` (`R`/`k`/`M`) هنگام بازکردن، فیلترکردن با تایپ، انتخاب و بازکردن مجدد در هر دو حالت ثبت جدید و ویرایش.
- ۰.۱۲۷ — ۲۰۲۶-۱۲-۲۳ — افزودن `Tester/test_entry_overlay.py` (۸ تست ساختاری + ۱ تست تعاملی `jsdom`) و `Tester/ui_entry_overlay.js` برای قفل نمایش ۵ستونهٔ تمام‌عرض و صفحهٔ ورود بازشونده، و همگام‌سازی `Tester/ui_entry_receipt_layout.js` و `Tester/ui_minimum_zero.js`.
- ۰.۱۲۶ (مستندات و ولیدیشن) — ۲۰۲۶-۱۲-۲۰ — به‌روزرسانی `Tester/README.md` (`۶۰۳ ← ۶۵۸` تست، `۷۷` فایل `test_*.py`، `۳۷` فایل `ui_*.js`، دستور اجرای قانون ۱۵ و قفل‌های جدید) و ایجاد پوشهٔ `validation/` برای تست دستی.
- ۰.۱۲۶ — ۲۰۲۶-۱۲-۲۰ — اصلاح رنگ‌بندی و حذف قرمز کاذب PowerShell 5.1 در `tools/build_log.ps1` و `tools/build_all.bat` (`ConvertTo-PlainLine`، `Get-BuildLineColor`، `Get-LogEncoding`، `Invoke-NativeQuery`، بدون کد ANSI در لاگ)، افزودن ۲ تست به `Tester/test_installer_build.py` و اجرای کامل ۶۵۸ آزمون (۶۵۵ موفق، ۰ شکست، ۳ رد‌شده محیطی).
- ۰.۱۲۵ — ۲۰۲۶-۱۲-۲۰ — رفع خطای MySQL `1044` با `GRANT ALL PRIVILEGES` و ترمیم خودکار `grants_v2`، افزودن تست `test_start_upgrades_existing_local_mysql_missing_grants_v2`، اصلاح بررسی واحد CSS `0.125rem` در `test_release_hygiene.py` و اجرای کامل ۶۵۶ آزمون (۶۵۳ موفق، ۰ شکست، ۳ رد‌شده محیطی).
- ۰.۱۲۴ — ۲۰۲۶-۱۲-۲۰ — رفع خطای MySQL `1130` در راه‌اندازی داخلی با `--init-file`، افزودن تست تلاش مجدد پس از ساخت ناقص و تست `_sql_string_literal`، و اجرای کامل ۶۵۵ آزمون با تمام ابزارهای قانون ۱۵ (۶۵۲ موفق، ۰ شکست، ۳ رد‌شده محیطی).
- ۰.۱۲۳ — ۲۰۲۶-۱۲-۲۰ — افزودن `test_first_run_setup.py` (۱۳ تست برای `local_mysql.py`، `routes_setup.py`، `setup-wizard.jsx` و بسته‌بندی اختیاری `vendor/mysql/`)، به‌روزرسانی `test_endpoint_inventory.py` (`50 → 53`) و اجرای کامل ۶۵۳ آزمون با تمام ابزارهای قانون ۱۵ (۶۵۰ موفق، ۰ شکست، ۳ رد‌شده محیطی).
- ۰.۱۲۲ — ۲۰۲۶-۱۲-۲۰ — افزودن کلاس `PortableStagingAndStartupLogTest` در `test_offline_setup.py` (۵ تست ضدبازگشت برای پوشش `SOURCE_FILES`، اجرای واقعی از پوشه stage، `report_startup_error` و شبیه‌سازی کرش `frozen`) و اجرای کامل ۶۴۰ آزمون با تمام ابزارهای قانون ۱۵ (۶۳۷ موفق، ۰ شکست، ۳ رد‌شده محیطی).
- ۰.۱۲۱ — ۲۰۲۶-۱۲-۲۰ — افزودن `test_guide_covers_recent_features_with_clear_examples`، اصلاح انتظار قدیمی `ui_user_guide.js` مطابق تغییر ۰.۱۰۷، و اجرای کامل ۶۳۵ آزمون با Chromium/jsdom/ExcelJS (۶۳۲ موفق، ۰ شکست، ۳ رد‌شده محیطی).
- ۰.۱۲۰ — تست رگرسیون برای اینکه stderr مرحلهٔ ساخت logger را قطع نکند و footer مرحله حتی هنگام خطا نوشته شود.
- ۰.۱۱۹ — قفل‌کردن رفتار لاگ ساخت: بازنویسی فایل در شروع، ثبت هم‌زمان stdout/stderr، سنجش زمان مراحل و نادیده‌گرفتن فایل لاگ در Git.
- ۰.۱۱۸ — افزودن رگرسیون تست برای اطمینان از وجود دقیقاً یک `UninstallDisplayIcon` در اسکریپت Inno Setup.
- ۱۴۰۵/۰۹/۲۳ — بازنویسی تست‌های ساختاری برای معماری ماژولار (پیمایش بازگشتی، فهرست ماژول‌های مجاز) + ماژول `test_bom_import.py` در ۰.۱۱۱ (۰.۱۱۲).
- ۰.۱۱۱ — افزودن test_bom_import (پارسر ورود BOM، تست رفتاری node).
- ۰.۱۱۰ — ۵۹۸ تست OK.
- نسخه‌های قبل: تست‌های راهنما، چاپ، تم، USD، CORS و … اضافه شدند.
