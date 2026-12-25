# tools/ — پیش‌کامپایل فرانت

| فایل | کار |
|---|---|
| `build_jsx.js` | پیش‌کامپایل JSX از `static/js` به `static/compiled` با node (`node tools/build_jsx.js`؛ بررسی تازگی با `--check`) — ۰.۱۱۵ |

`build_jsx.js` فقط به Node.js نیاز دارد (بدون npm — از babel خود پروژه استفاده می‌کند) و بعد از هر تغییر در `static/js` اجرا می‌شود؛ فایل‌های bat اجرا و بیلد هم آن را خودکار با محافظ node صدا می‌زنند.

از نسخهٔ ۰.۱۴۹ اسکریپت‌های نصب/بیلد (`build_all.bat`، `build_offline.bat`، `build_installer.bat`، `build_log.ps1`، `configure_database.bat`، `reset_users.bat`، `safe_config_update.bat`) و اسکریپت Inno Setup در پوشهٔ [`../installer/`](../installer/README.md) هستند و فایل اجرای برنامه `../run_warehouse.bat` در ریشهٔ پروژه است؛ لاگ ساخت هم از آن پس در `installer/build_all.log` نوشته می‌شود.
