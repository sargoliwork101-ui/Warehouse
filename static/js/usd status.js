// ====================================================================================================
// نسخه: 0.31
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
const saveLastUsdInfo = (price, date) => {
    try {
        if (!price || price <= 0) return;
        window.localStorage.setItem(USD_LAST_KEY, JSON.stringify({ price, date: date || '' }));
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
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.UsdRateBadge = UsdRateBadge;
window.resolveUsdStatus = resolveUsdStatus;
window.readLastUsdInfo = readLastUsdInfo;
window.saveLastUsdInfo = saveLastUsdInfo;
