# installer/ — نصب و ساخت اینستالر

همهٔ کار نصب و ساخت خروجی از نسخهٔ ۰.۱۴۹ اینجاست تا ریشهٔ پروژه شلوغ نباشد. **اجرای برنامه** با `run_warehouse.bat` است که در ریشهٔ پروژه قرار دارد.

| فایل | کار |
|---|---|
| `build_all.bat` | ساخت کامل (پوشه + ZIP + EXE + اینستالر) با لاگ زنده؛ لاگ هر اجرا از نو در `installer/build_all.log` نوشته می‌شود |
| `build_offline.bat` | ساخت نسخهٔ پوشه‌ای/ZIP و `HY-Warehouse.exe` آفلاین |
| `build_installer.bat` | ساخت `Setup.exe` با Inno Setup 6 (فقط یک بار روی رایانهٔ ساخت نصب می‌شود؛ بعد از آن بیلد کاملاً آفلاین است) |
| `build_update.bat` | ساخت بستهٔ آپدیت افزایشی `HY-Warehouse-Update-<نسخه>.exe` با Inno Setup 6؛ فقط روی نصب کاملِ موجود اجرا می‌شود و MySQL و WebView2 همراه را دوباره نصب نمی‌کند |
| `build_log.ps1` | ثبت زندهٔ خروجی و خطا با رنگ‌بندی معنایی (فیروزه‌ای/سبز/زرد/قرمز)، تبدیل `NativeCommandError` در PowerShell 5.1 به متن ساده تا پیام‌های `INFO:` قرمز کاذب نشوند، و تشخیص انکودینگ BOM در `build_all.log` بدون کد خام ANSI (۰.۱۲۶) |
| `warehouse-installer.iss` | اسکریپت Inno Setup: نصب برنامه، کپی فایل‌ها، میانبرها و اجرای اولیه |
| `warehouse.ico` | آیکون برنامه (EXE، پنجره و اینستالر) |
| `configure_database.bat` | تنظیم یک‌بارهٔ رمز اتصال MySQL (ذخیرهٔ امن DPAPI) |
| `build_jsx.js` | پیش‌کامپایل JSX از `static/js` به `static/compiled` با node (خودکار هنگام اجرا و بیلد؛ دستی: `node installer/build_jsx.js`) |
| `INSTALL_GUIDE.md` | **راهنمای کامل نصب و ساخت اینستالر: هر فایل کجا باشد و کاربر چه کار کند** |
| `reset_users.bat` | بازگردانی حساب اصلی به admin/admin (فقط با تأیید صریح و روی بانک موجود) |
| `safe_config_update.bat` | به‌روزرسانی امن فایل تنظیمات؛ پیش از به‌روزرسانیِ نسخه‌های قدیمی آن را جداگانه در ریشهٔ پوشهٔ پروژهٔ فعلی کپی کنید (دستور کامل در README اصلی) |

ساخت اینستالر با `build_all.bat` (همه‌چیز) یا بعد از `build_offline.bat` فقط با `build_installer.bat`. خروجی: `release\HY-Warehouse-Setup-<نسخه>.exe`. آپدیت افزایشی روی نصب موجود: بعد از `build_offline.bat` با `installer\build_update.bat` ساخته و خروجی‌اش `release\HY-Warehouse-Update-<نسخه>.exe` است؛ حذف برنامه با حذف‌کنندهٔ Inno (تنظیمات ویندوز یا میانبر «حذف H&Y Warehouse») انجام می‌شود و داده‌ها پیش‌فرض نگه داشته می‌شوند. پیش از ساخت جدید با `vendor/mysql/`، بیلدهای قدیمی داخل `release\` و `%TEMP%\warehouse-build-*` را پاک کنید تا خطای کمبود فضای دیسک (`WinError 112`) رخ ندهد. فایل لاگ به‌دلیل قانون `*.log` وارد Git نمی‌شود.

## جای‌گذاری‌های دستی که باید خودتان انجام دهید (خارج از گیت)

این دو مورد در Git نیستند و با کلون تازه هم نمی‌آیند؛ اگر روی سیستم شما هست، همین مسیرها را چک کنید:

1. **بایگانی MySQL قابل‌حمل (الزامی برای بیلد کاملِ آفلاین):** بستهٔ رسمی `mysql-8.0.x-winx64.zip` را دانلود و **استخراج‌شده** در پوشهٔ `vendor\mysql\` (در ریشهٔ پروژه) بگذارید، طوری که فایل `vendor\mysql\bin\mysqld.exe` وجود داشته باشد. چک: `vendor\mysql\bin\mysqld.exe` را باز کنید/وجودش را ببینید. اگر این پوشه نباشد، اینستالر بدون MySQL داخلی ساخته می‌شود و روی مقصد MySQL جداگانه لازم است.
2. **نصب‌کنندهٔ کامل WebView2 (الزامی برای بیلد کاملِ آفلاین):** از مایکروسافت گزینهٔ Evergreen Standalone Installer ‏(x64) را دانلود و `vendor\webview2\MicrosoftEdgeWebView2RuntimeInstallerX64.exe` را آنجا بگذار (فایل کوچک Bootstrapper آفلاین کار نمی‌کند). بدون آن، بیلد با خطای صریح متوقف می‌شود. راهنمای این پوشه: `vendor/webview2/README.md`.
3. **فایل‌های تنظیم اتصال در ریشهٔ پروژه:** فایل `server_config.json` را در ریشهٔ پروژه داشته باشید (اگر نیست، از روی `server_config.example.json` بسازید؛ رمز را در آن ننویسید) و رمز MySQL را با `configure_database.bat` ثبت کنید تا فایل حفاظت‌شدهٔ `server_config.secure.json` کنارش ساخته شود. چک: هر دو فایل `server_config.json` و `server_config.secure.json` در ریشهٔ پروژه هستند و در Git نیستند (`.gitignore`).

## چرا `offline_setup.py` و `reset_users.py` در ریشه ماندند؟

این دو فایل ماژول اجرایی برنامه‌اند نه اسکریپت نصب: `warehouse_app.py` هنگام اجرا آن‌ها را از ریشه `import` می‌کند و هنگام ساخت EXE هم دقیقاً با چیدمان ریشه داخل بسته می‌روند. جابه‌جایی‌شان اجرای از منبع و ساخت EXE روی ویندوز را می‌شکند؛ برای همین در ریشه ماندند و بقیهٔ قسمت نصب و ساخت اینستالر در همین پوشه جمع شده است.
