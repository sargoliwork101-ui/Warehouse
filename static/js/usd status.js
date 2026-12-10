// ====================================================================================================
// نسخه: 0.32
// فایل: usd status.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// نمایش «وضعیت نرخ دلار» کنار قیمت، تا کاربر بداند عددی که می‌بیند چقدر تازه است:
//   ✅ تیک سبز       → نرخ امروز از سایت گرفته و به‌روز شده است (status = online)
//   🟢 دایرهٔ گردان  → همین حالا در حال دریافت از سرور است (status = fetching)
//   ❌ ضربدر قرمز    → دریافت ممکن نشد؛ عدد نمایش‌داده‌شده همان قیمت ذخیره‌شدهٔ سرور است
// هیچ کتابخانهٔ تازه‌ای اضافه نشده؛ آیکون‌ها SVG درون‌خطی هستند.
// ====================================================================================================

// کلید ذخیرهٔ آخرین نرخ موفق در مرورگر، تا صفحه بلافاصله با همان عدد بالا بیاید
const USD_LAST_KEY = 'hy_last_usd_info';

// عدد پیش‌فرض روز اول: وقتی هیچ نرخی دریافت نشده، جای خالی نمایش داده نشود.
// این عدد فقط «نمایشی» است؛ محاسبات سرور همچنان با نرخ واقعی (صفر) انجام می‌شود
// و ضربدر قرمز کنارش نشان می‌دهد که این نرخ واقعی نیست.
const USD_PLACEHOLDER_PRICE = 100;

// ----------------------------------------------------------------------------------------------------
// [تگ: قالب ساعت «آخرین به‌روزرسانی»]
// @param epoch زمان به ثانیه (یا ۰ اگر نامشخص)
// @return ساعت به شکل HH:MM یا رشتهٔ خالی
// ----------------------------------------------------------------------------------------------------
const formatUsdUpdatedAt = (epoch) => {
    const seconds = Number(epoch) || 0;
    if (seconds <= 0) return '';
    const d = new Date(seconds * 1000);
    if (isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
};

// ----------------------------------------------------------------------------------------------------
// [تگ: خواندن آخرین نرخ ذخیره‌شده در مرورگر]
// ----------------------------------------------------------------------------------------------------
const readLastUsdInfo = () => {
    try {
        const raw = window.localStorage ? window.localStorage.getItem(USD_LAST_KEY) : null;
        if (!raw) return null;
        const info = JSON.parse(raw);
        return (info && info.price > 0) ? info : null;
    } catch (e) {
        return null;
    }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: ذخیرهٔ آخرین نرخ موفق در مرورگر]
// ----------------------------------------------------------------------------------------------------
const saveLastUsdInfo = (price, date, updatedAt) => {
    try {
        if (!price || price <= 0) return;
        window.localStorage.setItem(USD_LAST_KEY,
            JSON.stringify({ price, date: date || '', updatedAt: updatedAt || 0 }));
    } catch (e) {
        // ذخیره‌نشدن حافظهٔ مرورگر نباید چیزی را خراب کند
    }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: تعیین وضعیت نمایش]
// @param status وضعیت سرور: online | fetching | offline_db | offline | init
// @param loading آیا درخواست همین حالا در جریان است؟
// @return یکی از سه حالت: online | fetching | offline
// ----------------------------------------------------------------------------------------------------
const resolveUsdStatus = (status, loading) => {
    if (loading || status === 'fetching') return 'fetching';
    if (status === 'online') return 'online';
    return 'offline';
};

// ----------------------------------------------------------------------------------------------------
// [تگ: نشان وضعیت نرخ دلار]
// ----------------------------------------------------------------------------------------------------
const UsdRateBadge = ({ status, loading }) => {
    const state = resolveUsdStatus(status, loading);

    if (state === 'fetching') {
        return (
            <span data-usd-status="fetching" title="در حال دریافت نرخ از سرور…"
                  className="inline-flex items-center align-middle ml-2">
                <svg className="w-4 h-4 text-emerald-400 animate-spin" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" strokeWidth="3" aria-label="در حال دریافت">
                    <circle cx="12" cy="12" r="9" strokeOpacity="0.25" />
                    <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
                </svg>
            </span>
        );
    }

    if (state === 'online') {
        return (
            <span data-usd-status="online" title="نرخ امروز از سایت دریافت و به‌روز شد"
                  className="inline-flex items-center align-middle ml-2">
                <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                     aria-label="به‌روز">
                    <circle cx="12" cy="12" r="9" strokeOpacity="0.35" />
                    <path d="M8 12.5l2.5 2.5L16 9.5" />
                </svg>
            </span>
        );
    }

    return (
        <span data-usd-status="offline" title="دریافت نرخ ممکن نشد؛ عدد نمایش‌داده‌شده ذخیره‌شدهٔ سرور است"
              className="inline-flex items-center align-middle ml-2">
            <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                 aria-label="دریافت نشد">
                <circle cx="12" cy="12" r="9" strokeOpacity="0.35" />
                <path d="M9 9l6 6M15 9l-6 6" />
            </svg>
        </span>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: خط نرخ دلار با نشان وضعیت و ساعت آخرین به‌روزرسانی]
// این کامپوننت هم در صفحهٔ موجودی و هم در صفحهٔ پروژه‌ها استفاده می‌شود تا نمایش یکسان باشد.
// @param price عدد نرخ (اگر ۰ باشد، عدد پیش‌فرض ۱۰۰ نمایش داده می‌شود)
// @param status وضعیت سرور (online | fetching | offline_db | offline | init)
// @param loading آیا درخواست در جریان است؟
// @param updatedAt زمان آخرین به‌روزرسانی موفق (epoch)
// ----------------------------------------------------------------------------------------------------
const UsdRateLine = ({ price, status, loading, updatedAt, className }) => {
    const hasPrice = Number(price) > 0;
    const shownPrice = hasPrice ? Number(price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(USD_PLACEHOLDER_PRICE);
    const updatedLabel = formatUsdUpdatedAt(updatedAt);

    return (
        <span className={className || 'inline-flex items-center flex-wrap gap-1 align-middle'}>
            <span className="text-emerald-400 font-mono ltr"
                  title={hasPrice ? 'نرخ جاری سیستم' : 'قیمت پیش‌فرض نمایشی؛ نرخ واقعی دریافت نشده است'}>
                {shownPrice} T
            </span>
            <UsdRateBadge status={status} loading={loading} />
            {updatedLabel && (
                <span className="text-[10px] text-gray-500 font-bold mr-1" title="زمان آخرین به‌روزرسانی موفق نرخ">
                    آخرین به‌روزرسانی: {updatedLabel}
                </span>
            )}
        </span>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.UsdRateBadge = UsdRateBadge;
window.UsdRateLine = UsdRateLine;
window.formatUsdUpdatedAt = formatUsdUpdatedAt;
window.USD_PLACEHOLDER_PRICE = USD_PLACEHOLDER_PRICE;
window.resolveUsdStatus = resolveUsdStatus;
window.readLastUsdInfo = readLastUsdInfo;
window.saveLastUsdInfo = saveLastUsdInfo;
