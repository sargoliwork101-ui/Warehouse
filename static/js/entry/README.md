
# ماژول `entry` — صفحهٔ ورود قطعات به انبار

صفحهٔ ورود قطعات به انبار: فرم، جستجوی پیشرفته، تشخیص تکراری و رسید.

## فایل‌ها

| فایل | نقش |
|---|---|
| `page.jsx` | ورودی صفحه (ترکیب نماها) |
| `logic.js` | هوک اصلی: state، فیلترها، CRUD، تشخیص تکراری |
| `parts.js` | اجزای کوچک داخلی صفحه (قبل از page لود می‌شود) |
| `search.js` | موتور جستجو (بدون Babel) |
| `search-panel.jsx` | پنل جستجوی کشویی |
| `receipts.jsx` | رسید/حوالهٔ ورود |
| `receipts-print.js` | سازندهٔ HTML رسید چاپی (بدون Babel) |
| `project-receive.js` | جست‌وجو، عملیات ردیف پروژه و مصرف درخواست `stock` از Projects برای باز کردن فرم inline |
| `project-stock.jsx` | پنجرهٔ بزرگ ورود موجودی پروژه با تنظیمات دسته |
| `project-editor.jsx` | fallback ویرایشگر پروژه هنگام نبود ناوبری Projects |
| `styles.css` | استایل اختصاصی صفحه |

## ترتیب لود در index.html
`search ← search-panel ← logic ← parts ← receipts-print ← project-stock ← project-receive ← project-editor ← receipts ← page`

## وابستگی‌ها
از core (fetchAPI, notify, …) استفاده می‌کند.

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
