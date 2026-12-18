
# tools/ — اسکریپت‌های ویندوز

| فایل | کار |
|---|---|
| `run_warehouse.bat` | اجرای برنامه روی سرور محلی (چک پایتون ۳.۱۲/۳.۱۳ ۶۴بیتی ← نصب کتابخانه‌ها ← بالا آوردن سرور روی 127.0.0.1:8090 ← باز کردن WebView2) |
| `build_offline.bat` | ساخت نسخهٔ پوشه‌ای/ZIP آفلاین |
| `build_all.bat` | ساخت کامل (برنامه + اینستالر) |
| `build_installer.bat` | ساخت Setup.exe با Inno Setup |
| `configure_database.bat` | تنظیم یک‌بارهٔ رمز اتصال MySQL (ذخیرهٔ امن DPAPI) |
| `reset_users.bat` | بازگردانی حساب اصلی به admin/admin |
| `safe_config_update.bat` | به‌روزرسانی امن فایل تنظیمات |
| `build_jsx.js` | پیش‌کامپایل JSX از `static/js` به `static/compiled` با node (`node tools/build_jsx.js`؛ بررسی تازگی با `--check`) — ۰.۱۱۵ |

فایل‌های bat با دو بار کلیک اجرا می‌شوند و هیچ وابستگی به اینترنت ندارند؛ `build_jsx.js` فقط به Node.js نیاز دارد (بدون npm — از babel خود پروژه استفاده می‌کند) و بعد از هر تغییر در `static/js` اجرا می‌شود.
