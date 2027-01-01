# تاریخچه تغییرات static/compiled

- ۰.۲.۳۱ — ۲۰۲۶-۱۲-۲۸ — خروجی‌های `core/project-navigation.js`، `core/main-application.js`، `entry/page.js`، `entry/project-receive.js`، `projects/list.js` و `projects/page.js` بازسازی شدند؛ `node installer/build_jsx.js --check` تازه است.
- ۰.۲.۳۰ — ۲۰۲۶-۱۲-۲۸ — خروجی `withdraw/allocations.js` و بازسازی `core/user-guide.js` برای برداشت محصول چندانباری با تأیید کاربر.
- ۰.۲.۲۹ — ۲۰۲۶-۱۲-۲۸ — خروجی `entry/project-stock.js` و ناوبری پروژهٔ Entry به Projects بازسازی شد؛ `node installer/build_jsx.js --check` تازه است.
- ۰.۱۸۱ — ۲۰۲۶-۱۲-۲۸ — بازسازی `core/license.js` پس از عرض ۷۰٪ و چیدمان دوستونی صفحهٔ فعال‌سازی لایسنس (`node installer/build_jsx.js --check` تازه است).

- ۰.۱۸۰ — ۲۰۲۶-۱۲-۲۸ — بازسازی `entry/logic.js`، `entry/page.js`، `entry/parts.js` و `core/user-guide.js` پس از انتقال «پیشنهاد ادغام» به جستجوی دقیق سروری و به‌روزرسانی راهنمای کاربر (`node installer/build_jsx.js --check` تازه است).

- ۰.۱۷۹ — ۲۰۲۶-۱۲-۲۸ — بازسازی `entry/logic.js`، `entry/page.js` و `core/user-guide.js` پس از اصلاح دامنهٔ هشدار قطعهٔ مشابه و به‌روزرسانی راهنمای کاربر.

- ۰.۱۷۸ — ۲۰۲۶-۱۲-۲۸ — بازسازی `core/license.js` پس از چیدمان دوستونی مودال حساب و لایسنس (`node installer/build_jsx.js --check` تازه است).

- ۰.۱۷۷ — ۲۰۲۶-۱۲-۲۸ — بازسازی `core/license.js` پس از تغییر عرض مودال حساب و لایسنس (تنها همان فایل دوباره نوشته شد؛ `node installer/build_jsx.js --check` تازه است).

- ۰.۱۴۸ — ۲۰۲۶-۱۲-۲۴ — افزودن خروجی `admin/server-entry.js` (جداسازی تب «ورود قطعه» از `server.js` برای سقف ۵۰۰ خط؛ مجموع ۳۹ فایل).

- ۰.۱۲۳ — افزودن خروجی پیش‌کامپایل `core/setup-wizard.js` (مجموع ۳۸ فایل) و بازسازی `core/main-shell.js` و `core/user-guide.js`.
- ۰.۱۲۱ تا ۰.۱۲۲ — بازسازی `core/user-guide.js` پس از به‌روزرسانی راهنمای کاربر و پیام `startup_error.log`.
- ۱۴۰۵/۰۹/۲۳ — خروجی فشرده و بدون کامنت شد (`compact` + `comments:false`) و
  منابع خوانای `static/js` از `offline-assets.txt` حذف شدند تا کدِ خوانا در
  بستهٔ نهایی نباشد (مورد ۰).
- ۱۴۰۵/۰۹/۲۳ — ساخت اولیهٔ ۳۷ فایل خروجی از کل static/js (۰.۱۱۵، پیش‌کامپایل
  JSX در build؛ سازنده `tools/build_jsx.js`).
