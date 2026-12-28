
# تاریخچهٔ تغییرات server/routes
- ۰.۱۸۰ — ۲۰۲۶-۱۲-۲۸ — پشتیبانی پارامتر `exact` در `GET /api/parts` (`routes_parts.py`): تجزیهٔ امن، خطای ۴۰۰ برای ستون غیرمجاز/شرط خالی، و تأیید دوبارهٔ ردیف‌ها با `matches_exact` تا کولیشن MySQL لیست را از مسیر ذخیره جدا نکند.

- ۰.۱۳۱ (اصلاح پیام خطای حذف) — ۲۰۲۶-۱۲-۲۳ — استفاده از `SELECT DISTINCT p.name ... ORDER BY p.name LIMIT 6` در `delete_part` (`routes_parts.py`) برای جلوگیری از تکرار نام پروژه، تفکیک متن مفرد/جمع، و اشاره به «و پروژه‌های دیگر» وقتی بیش از ۵ پروژه درگیر هستند.
- ۰.۱۳۱ — ۲۰۲۶-۱۲-۲۳ — Keyset Pagination (`after_id` + `include_counts=0` با `limit+1`) روی `/api/parts` و `/api/log`؛ اصلاح `save_part` (`_PART_WRITE_COLUMNS`، `next_part_code`، `dedup_hash`)، حفاظت BOM در `delete_part` (`409`)، اعتبارسنجی `int` سخت‌گیرانه در `update_log_entry`، تراکنش/rollback در `routes_projects.py` و `rename_item_api` (با بازمحاسبهٔ `dedup_hash`) و حذف افشای `str(e)` روی `500`.
- ۰.۱۳۰ — ۲۰۲۶-۱۲-۲۳ — افزودن شاخهٔ صفحه‌بندی و فیلتر SQL (`paged=1`) به `GET /api/parts` در `routes_parts.py` با پاسخ `{items, total, total_all, limit, offset, has_more}` و حفظ سازگاری پاسخ آرایه‌ای برای درخواست‌های بدون `paged=1`.
- ۰.۱۲۳ — افزودن `routes_setup.py` (`/api/setup/status`، `/api/setup/connect`، `/api/setup/init-local` — محدود به `127.0.0.1` با `403` و قفل‌شونده پس از تنظیم با `409`)؛ شمار کل اندپوینت‌ها از `50` به `53` رسید.
- ۱۴۰۵/۰۹/۲۳ — **۰.۱۱۳:** انتقال از ریشه به `server/routes/` + بازنویسی import ها به `server.routes.*`.
- `routes_entry_receipts` (۰.۱۰x)، `routes_print_settings` (۰.۸۵) و بقیه در نسخه‌های قبلی اضافه شدند — جزئیات در `docs/HISTORY.md`.
