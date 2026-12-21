
# تاریخچهٔ تغییرات server/

- ۰.۱۲۳ تا ۰.۱۲۵ — افزودن `core/local_mysql.py` و `routes/routes_setup.py` (راه‌اندازی اولیه و MySQL داخلی روی `127.0.0.1:3307`، `--init-file` برای رفع `1130`، `GRANT ALL PRIVILEGES` و ترمیم خودکار `grants_v2` برای رفع `1044`) و به‌روزرسانی `services.py` (ثبت `startup_error.log` و توقف تمیز `mysqld.exe`).
- ۰.۱۲۱ تا ۰.۱۲۲ — هم‌ترازی سربرگ نسخه‌ها و افزودن `precompiled.py` به `SOURCE_FILES` در `offline_setup.py`.
- ۰.۱۲۰ — هم‌ترازی سربرگ نسخهٔ فایل‌های server؛ رفتار بک‌اند تغییر نکرد.
- ۰.۱۱۹ — هم‌ترازی سربرگ نسخهٔ فایل‌های server؛ منطق سرور تغییر نکرد.
- ۰.۱۱۸ — هماهنگ‌سازی سربرگ نسخهٔ فایل‌های server با نسخهٔ برنامه؛ منطق بک‌اند تغییر نکرد.
- ۱۴۰۵/۰۹/۲۳ — **۰.۱۱۳ — بازآرایی به پکیج ماژولار:** ۲۰ فایل از ریشه به `server/core/` (۱۱ فایل) و `server/routes/` (۹ فایل) منتقل شد؛ همهٔ import ها (۴۷+ خط در کد و تست) به فرم `server.core.*` / `server.routes.*` بازنویسی شد؛ `BASE_DIR` و مسیر ico اصلاح شد؛ `SOURCE_FILES` در offline_setup به مسیرهای جدید + `__init__.py` ها به‌روز شد.
- نسخه‌های قبلی: توسعهٔ routes_* و services و database در همین ریشهٔ پروژه انجام می‌شد (تاریخچهٔ جزئی در `docs/HISTORY.md`).
