
# تاریخچهٔ تغییرات server/

- ۱۴۰۵/۰۹/۲۳ — **۰.۱۱۳ — بازآرایی به پکیج ماژولار:** ۲۰ فایل از ریشه به `server/core/` (۱۱ فایل) و `server/routes/` (۹ فایل) منتقل شد؛ همهٔ import ها (۴۷+ خط در کد و تست) به فرم `server.core.*` / `server.routes.*` بازنویسی شد؛ `BASE_DIR` و مسیر ico اصلاح شد؛ `SOURCE_FILES` در offline_setup به مسیرهای جدید + `__init__.py` ها به‌روز شد.
- نسخه‌های قبلی: توسعهٔ routes_* و services و database در همین ریشهٔ پروژه انجام می‌شد (تاریخچهٔ جزئی در `docs/HISTORY.md`).
