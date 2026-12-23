
# تاریخچهٔ تغییرات ماژول `entry`

- ۰.۱۳۱ — ۲۰۲۶-۱۲-۲۳ — ارتقای اسکرول `logic.js` (۴۵۸ خط) به Keyset Cursor (`after_id` + `include_counts=0`) برای دریافت مرحلهٔ بعدی در ۱ کوئری SQL بدون `COUNT(*)` تکراری.
- ۰.۱۳۰ — ۲۰۲۶-۱۲-۲۳ — جایگزینی دریافت کامل `/parts` با فیلتر و صفحه‌بندی مرحله‌ای ۱۰۰تایی مستقیم از SQL (`paged=1&limit=100&offset=...`، `requestSeqRef`، `dupCandidates` در کل جدول SQL در `logic.js` ۴۵۰ خط؛ حذف `.slice` و نمایش `totalPartsCount`/`filteredTotal`/`isLoadingMore` در `page.jsx` ۴۰۴ خط).
- ۰.۱۲۹ — ۲۰۲۶-۱۲-۲۳ — حذف فیلتر پنهان دسته‌بندی از `filteredParts` (`logic.js`) تا بدون فیلتر همهٔ دسته‌ها نمایش داده شوند، و افزودن بارگذاری ۱۰۰تایی با اسکرول (`ENTRY_PAGE_BATCH_SIZE = 100`، `onScroll` + `IntersectionObserver` + دکمهٔ کمکی و بازآفرینی `useLucide` در `page.jsx`).
- ۰.۱۲۸ — ۲۰۲۶-۱۲-۲۳ — رفع فیلتر شدن گزینه‌های `SearchableDropdown` هنگام باز کردن فهرست با مقدار قبلی/پیش‌فرض (مثلاً `واحد` مقاومت فقط `R` یا `k` نشان می‌داد) با افزودن `isFiltering`، `onClick` و لغو ایمن تایمر `onBlur` در `parts.js`.
- ۰.۱۲۷ — ۲۰۲۶-۱۲-۲۳ — فهرست تمام‌عرض ۵ستونه با دکمهٔ «ثبت قطعه جدید» و انتقال فرم ورود/ویرایش به صفحهٔ بازشوندهٔ وسط‌چین (Overlay) با پیش‌نمایش کد، فوتر ثابت و محافظت از تغییرات ذخیره‌نشده (`page.jsx` ۳۷۸ خط، `logic.js`: `createEmptyEntryForm`/`resetForm`/`onSaved`، `styles.css`: `.entry-overlay-*`).
- ۰.۱۱۲ — ۱۴۰۵/۰۹/۲۳ — بازآرایی به پوشهٔ entry/.
- رسید ورود و جستجوی کشویی در نسخه‌های ۰.۹x اضافه شد.
