
# tools/ — اسکریپت‌های ویندوز

| فایل | کار |
|---|---|
| `run_warehouse.bat` | اجرای برنامه روی سرور محلی (چک پایتون ۳.۱۲/۳.۱۳ ۶۴بیتی ← نصب کتابخانه‌ها ← بالا آوردن سرور روی 127.0.0.1:8090 ← باز کردن WebView2) |
| `build_offline.bat` | ساخت نسخهٔ پوشه‌ای/ZIP آفلاین |
| `build_all.bat` | ساخت کامل (برنامه + اینستالر)، با ثبت لاگِ هر اجرا در `tools/build_all.log` |
| `build_log.ps1` | ثبت زندهٔ خروجی و خطا با رنگ‌بندی معنایی (فیروزه‌ای/سبز/زرد/قرمز)، تبدیل `NativeCommandError` در PowerShell 5.1 به متن ساده تا پیام‌های `INFO:` قرمز کاذب نشوند، و تشخیص انکودینگ BOM در `build_all.log` بدون کد خام ANSI (۰.۱۲۶) |
| `build_installer.bat` | ساخت Setup.exe با Inno Setup |
| `configure_database.bat` | تنظیم یک‌بارهٔ رمز اتصال MySQL (ذخیرهٔ امن DPAPI) |
| `reset_users.bat` | بازگردانی حساب اصلی به admin/admin |
| `safe_config_update.bat` | به‌روزرسانی امن فایل تنظیمات |
| `build_jsx.js` | پیش‌کامپایل JSX از `static/js` به `static/compiled` با node (`node tools/build_jsx.js`؛ بررسی تازگی با `--check`) — ۰.۱۱۵ |

فایل‌های bat با دو بار کلیک اجرا می‌شوند و هیچ وابستگی به اینترنت ندارند؛ `build_jsx.js` فقط به Node.js نیاز دارد (بدون npm — از babel خود پروژه استفاده می‌کند) و بعد از هر تغییر در `static/js` اجرا می‌شود. لاگ `build_all.log` با هر بار اجرای `build_all.bat` از نو نوشته می‌شود و خروجی و خطای هر دو مرحله را ثبت می‌کند؛ با PowerShell زنده و رنگی روی صفحه می‌آید و بدون کد ANSI یا شکستگی ۸۰ ستونه در فایل ذخیره می‌شود (وقتی لاگر رنگی فعال است، بنرهای سادهٔ تکراری در `build_all.bat` چاپ نمی‌شوند). بدون PowerShell هم بیلد با ثبت فایل‌محور (`WAREHOUSE_BUILD_NO_TEE`) ادامه می‌یابد. فایل لاگ به‌دلیل قانون `*.log` وارد Git نمی‌شود. پیش از ساخت جدید با `vendor/mysql/`، بیلدهای قدیمی داخل `release\` و `%TEMP%\warehouse-build-*` را پاک کنید تا خطای کمبود فضای دیسک (`WinError 112`) رخ ندهد.
