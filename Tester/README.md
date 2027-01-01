# Tester/ — مجموعه تست خودکار (۱۲۴ فایل `test_*.py` و ۵۰ اسکریپت `ui_*.js`)

شامل **۱۲۴ فایل `test_*.py`** و **۵۰ اسکریپت `ui_*.js`**.

## اجرا (قوانین ۱۳ و ۱۵)
از **ریشهٔ پروژه** (نه داخل `Tester`)، اجرای کامل با تمام ابزارهای آماده خارج از گیت:
```bash
PYTHONPATH=.venv/test-deps RUN_PRINT_BROWSER_TEST=1 EXCELJS_MODULE=<repo>/node_modules/exceljs LD_LIBRARY_PATH=/tmp/al2023-libs/lib ./.warehouse-venv/bin/python Tester/run_all_tests.py
```
اجرای یک ماژول واحد روی ویندوز:
```bat
.\.warehouse-venv\Scripts\python.exe -m unittest Tester.test_first_run_setup
```
(در لینوکس اگر بدون `run_all_tests.py` اجرا می‌کنید، `PYTHONPATH=.:Tester` بگذارید.)

## وضعیت مرجع
- آخرین نتیجهٔ اجرای کامل مجموعه در مدخل‌های `docs/HISTORY.md` ثبت می‌شود؛ در این فایل عدد ثابتِ جمع کل نگه داشته نمی‌شود تا با افزودن تست تازه کهنه نشود.
- سه ردشدهٔ محیطیِ معمول (وقتی ابزار بیرونی آن‌ها در دسترس نیست): `test_tracked_database_has_no_personal_data` (فایل بانک محلی در گیت نیست)، `test_generated_xlsx_conforms_to_ooxml_schema` (نیازمند `OOXML_XSD_DIR`) و `test_real_spreadsheet_engine_renders_form_and_decimals` (نیازمند LibreOffice).

## قواعد و قفل‌های مهم
- **تست اول، بعد کد (قرمز → سبز).**
- `test_frontend_inventory.py` فرانت را قفل می‌کند (نبود فایل مرده، سقف ۵۰۰ خط، فهرست ماژول‌های `static/js`).
- `test_endpoint_inventory.py` فهرست دقیق **۷۵ اندپوینت** API را قفل می‌کند (شامل ۳ مسیر `routes_setup.py`).
- `test_first_run_setup.py` راه‌اندازی اولیه، `local_mysql.py` (`--init-file`، `GRANT ALL PRIVILEGES`، `grants_v2`)، مسیرهای `routes_setup.py` و `setup-wizard.jsx` را می‌آزماید.
- `test_offline_setup.py` staging، `precompiled.py`، `startup_error.log` و بسته‌بندی اختیاری `vendor/mysql/` را قفل می‌کند.
- `test_installer_build.py` زنجیره ساخت، `build_log.ps1` (حذف قرمز کاذب PowerShell 5.1 و رنگ‌بندی معنایی) و `build_all.bat` را قفل می‌کند.
- `test_backup_download_bridge.py` پل ذخیرهٔ فایل پشتیبان روی کامپیوتر کاربر (`server/core/desktop_download.py`)، اعتبارسنجی نام فایل، انصراف کاربر و اتصال `js_api` پنجرهٔ WebView2 را قفل می‌کند.
- `test_drag_sort.py` موتور کشیدنِ shared (`core/drag-sort.js`) را با pointer events می‌آزماید؛ ردیف جدول (BOM پروژه) باید جابه‌جا شود و کلیک روی ورودی‌ها نباید کشیدن شود.
- `test_inventory_warehouse_scope.py` دارایی هر انبار در «موجودی و آمار» را قفل می‌کند: جمع هر انبار از `part_stock`، سهم هر انبار، عدد «بدون انبار» و اینکه کارت‌ها از دامنهٔ انتخاب‌شده بخوانند.
- `test_part_code_live_check.py` بررسی زندهٔ کد قطعه حین تایپ را قفل می‌کند: چهار حالت `empty/invalid/duplicate/ok`، معاف بودن کد خودِ قطعه، صاحب‌داشتن کد پروژه‌ها، نبودِ نوشتن در دیتابیس، دیبانس و رنگ سبز/قرمز کادر.
- `test_part_code_rename.py` اصلاح خودکار ارجاع‌های کد را قفل می‌کند: تاریخچه، برگه‌های ورود ثبت‌شده، ردیف پروژه‌ها، عدد اصلاح‌شده در پیام موفقیت و بی‌اثر بودن کد خالی/ناموجود.
- `test_installer_full_version.py` نوشتن **کامل** نسخه را قفل می‌کند: الگوی سه‌بخشی در `build_installer.bat`/`build_update.bat`، استخراج واقعی نسخه از `config.py` (برابر با نسخهٔ جاری)، پیش‌فرض سه‌بخشی و `VersionInfoVersion` در `warehouse-installer.iss`، و نمونهٔ نام فایل در راهنماها (هیچ‌جا «Setup-0.2» دو‌بخشی).
- `test_list_icons.py` آیکون دسته‌ها، «هر لیست داخل هر دسته» و «آیکون از نام فیلد» را قفل می‌کند (۰.۲.۱۷: نام فیلد «توان/قطر/ضخامت/رزوه/پیچ/مهره/واشر» آیکون معنادار می‌گیرد و ۲۹ نماد نقشه‌ای تازه با شکل واقعی بررسی می‌شود): فهرست ۲۶۷ آیکون آفلاین با جستجوی فارسی، وجود واقعی هر نام در `lucide.min.js`، یکتا بودن پیش‌فرض لیست‌ها، اولویت انتخاب کاربر بر پیش‌فرض، تفاوت آیکون یک لیست بین دو دسته، پنجرهٔ انتخاب با SVG واقعی (بدون `data-lucide`) و ذخیرهٔ انتخاب در همان config؛ مدیریت SVG سفارشی جدا و با migration/اندپوینت اختصاصی در `test_custom_icons.py` آزموده می‌شود.
- `test_entry_render_step.py` ساخت تدریجی فهرست «ورود قطعه» را قفل می‌کند: گام ۲۰تایی، ماندن درخواست سرور روی ۱۰۰، سبک بودن صفحه هنگام باز شدن، نمایش ۲۰تایی با دکمه/اسکرول، نرفتن درخواست تازه تا ساخته شدن همهٔ ردیف‌های گرفته‌شده، و یک‌بار اجرا شدن ساخت آیکن‌ها برای همهٔ ردیف‌های یک گام.
- `test_release_hygiene.py` دست‌نخوردن `static/libs/` (شامل `lucide.min.js` و مقادیر `0.125rem` در `tailwind.js`) را قفل می‌کند.
- `test_test_deps_rule.py`، `test_full_suite_rule.py` و `test_user_guide_rule.py` قواعد ۱۱ تا ۱۵ در `docs/WORK_RULES.md` را قفل می‌کنند.
- برای **تست دستی روی ویندوز واقعی** به پوشه [`../validation/`](../validation/README.md) مراجعه کنید.
