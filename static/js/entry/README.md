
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
| `styles.css` | استایل اختصاصی صفحه |

## ترتیب لود در index.html
`search ← search-panel ← logic ← parts ← receipts-print ← receipts ← page`

## وابستگی‌ها
از core (fetchAPI, notify, …) استفاده می‌کند.

## تاریخچه
[CHANGELOG.md](CHANGELOG.md)
