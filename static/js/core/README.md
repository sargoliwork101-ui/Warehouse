
# ماژول `core` — هستهٔ مشترک همهٔ صفحات — چیزی که بدون آن هیچ صفحه‌ای بالا نمی‌آید.

هستهٔ مشترک همهٔ صفحات — چیزی که بدون آن هیچ صفحه‌ای بالا نمی‌آید.

## فایل‌ها

| فایل | نقش |
|---|---|
| `theme-boot.js` | اعمال تم کاربر قبل از رندر (در head، پیش از بارگذاری اپ) |
| `core-utils.js` | حیاتی‌ترین ابزارها: context های سراسری، fetchAPI، notify، توابع کمکی (منبع کامپایل‌شده در `static/compiled/`) |
| `ui-components.js` | کامپوننت‌های مشترک UI (دیالوگ، مودال، تأییدیه) |
| `dashboard.js` | صفحهٔ داشبورد: کارت‌های میانبر بعد از ورود |
| `usd-status.js` | نشان وضعیت نرخ دلار (تیک/دایره/ضربدر) کنار قیمت‌ها |
| `print-preview.js` | منطق پیش‌نمایش و پنجرهٔ چاپ — داخل پنجره‌های چاپ هم لود می‌شود |
| `print-profile.js` | خواندن و اعتبارسنجی پروفایل چاپ JSON (مشترک همهٔ گزارش‌ها) |
| `user-guide.jsx` | راهنمای آفلاین برنامه (F1) با دسته‌بندی، مثال و جستجو |
| `setup-wizard.jsx` | صفحهٔ راه‌اندازی اولیه روی سیستم خام («MySQL دارم» / «MySQL ندارم» با رمز تصادفی قابل کپی و ویرایش) — ۰.۱۲۳ |
| `main-shell.js` | اجزای پوسته: پس‌زمینه، toast، صفحهٔ ورود (متصل به `SetupWizard`)، مودال گذرواژه |
| `project-navigation.js` | هوک درخواست‌های یک‌بارمصرف Entry ↔ Projects با بررسی مجوز و لایسنس |
| `main-application.js` | نقطه ورود اصلی اپ: ورود، وضعیت سراسری، مسیریابی صفحات |

## ترتیب لود در index.html
`theme-boot (head) ← core-utils ← ui-components ← dashboard ← … ← user-guide ← setup-wizard ← main-shell ← project-navigation ← main-application ← admin/server`

## نکتهٔ پیش‌کامپایل (۰.۱۱۵+)
از نسخه ۰.۱۱۵، سرور با `server/core/precompiled.py` فایل‌های `/static/js/...` را از خروجی فشردهٔ `static/compiled/` تحویل می‌دهد تا مرورگر بدون Babel اجرا شود؛ پس از هر تغییر در این پوشه `node installer/build_jsx.js` را اجرا کنید.

## وابستگی‌ها
به هیچ ماژول دیگری وابسته نیست؛ همه از اینجا شروع می‌شوند.

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
