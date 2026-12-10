// ====================================================================================================
// نسخه: 0.40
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
// تا دریافت نرخ واقعی یا ورود دستی، عدد ۱۰۰ در محاسبات هم به کار می‌رود.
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

// استایل مشترک پنجره‌های نرخ دلار، مطابق ظاهر تیره برنامه.
const USD_DIALOG_THEME = {
    popup: 'usd-dialog-popup', input: 'usd-dialog-input',
    confirmButton: 'usd-dialog-confirm', cancelButton: 'usd-dialog-cancel',
    validationMessage: 'usd-dialog-validation'
};

// فقط وضعیت و قیمت واقعاً موجود نمایش داده می‌شود؛ منبع متصل‌نشده قیمت ساختگی ندارد.
const USD_SOURCE_DIALOG_HTML = `<div class="usd-source-list" aria-label="وضعیت منابع نرخ دلار">
    <div class="usd-source-row"><b>TGJU</b><span data-usd-source-status>دریافت وضعیت نرخ‌ها…</span>
        <button type="button" class="usd-source-choice" data-usd-site-choice disabled>انتخاب قیمت</button></div>
    <div class="usd-source-row"><b>بن‌بست</b><span>هنوز متصل نیست</span></div>
    <div class="usd-source-row"><b>الان‌چند</b><span>هنوز متصل نیست</span></div>
    <small>انتخاب قیمت سایت، عدد را در کادر وارد می‌کند؛ برای اعمال، ثبت را بزنید.</small>
</div>`;

const loadUsdDialogStatus = async (popup) => {
    const status = popup.querySelector('[data-usd-source-status]');
    const choice = popup.querySelector('[data-usd-site-choice]');
    if (!status || !choice) return;
    try {
        const response = await window.fetchAPI('/usd/status');
        if (!popup.isConnected) return;
        if (!response.ok || !response.data) {
            status.textContent = 'دریافت وضعیت از سرور ناموفق بود';
            return;
        }
        const data = response.data;
        const price = Number(data.live_usd_price);
        const time = Number(data.usd_updated_at);
        const when = time > 0 ? new Date(time * 1000).toLocaleString('fa-IR') :
            (data.usd_date || 'زمان دریافت نامشخص');
        const state = data.usd_status === 'online' ? 'آخرین نرخ دریافت‌شده' : 'نرخ ذخیره‌شده؛ آخرین وضعیت آنلاین ناموفق یا نامشخص';
        if (!Number.isFinite(price) || price <= 0) {
            status.textContent = 'قیمت معتبر دریافت نشده است';
            return;
        }
        status.textContent = `${state}: ${price.toLocaleString('en-US')} تومان | ${when}`;
        choice.disabled = false;
        choice.onclick = () => {
            const input = popup.querySelector('.swal2-input');
            if (input) { input.value = String(price); input.dispatchEvent(new Event('input', { bubbles: true })); }
        };
    } catch (error) {
        if (popup.isConnected) status.textContent = 'دریافت وضعیت از سرور ناموفق بود';
    }
};

// نرخ دستی فقط در عمر همین صفحه نگهداری می‌شود و هر پاسخ آنلاین جداگانه تأیید می‌خواهد.
const useManualUsd = (onManual) => {
    const [manual, setManual] = React.useState(null);
    const manualRef = React.useRef(null);
    const offered = React.useRef(false);
    const active = React.useRef(true);
    const revision = React.useRef(0);
    React.useEffect(() => () => { active.current = false; revision.current++; }, []);
    const edit = async () => {
        if (!window.Swal) return;
        let statusTimer;
        const result = await window.Swal.fire({
            title: 'انتخاب نرخ دلار', input: 'text', inputLabel: 'قیمت دستی به تومان',
            html: USD_SOURCE_DIALOG_HTML,
            didOpen: popup => {
                loadUsdDialogStatus(popup);
                statusTimer = setInterval(() => loadUsdDialogStatus(popup), 3000);
            },
            willClose: () => clearInterval(statusTimer),
            customClass: USD_DIALOG_THEME,
            inputValue: manualRef.current || '', showCancelButton: true,
            confirmButtonText: 'ثبت', cancelButtonText: 'انصراف',
            inputValidator: value => {
                const normalized = String(value || '').replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
                    .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,،\s]/g, '');
                const number = Number(normalized);
                if (!normalized || !Number.isFinite(number) || number <= 0 || number > 1000000000)
                    return 'یک عدد معتبر و مثبت وارد کنید';
            }
        });
        if (!active.current || !result.isConfirmed) return;
        const number = Number(String(result.value).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
            .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,،\s]/g, ''));
        if (!Number.isFinite(number) || number <= 0 || number > 1000000000) return;
        manualRef.current = number;
        revision.current++;
        setManual(number);
        onManual(number);
    };
    const offer = async (price, accept) => {
        if (!manualRef.current || offered.current || !window.Swal) return;
        offered.current = true;
        const currentRevision = revision.current;
        const result = await window.Swal.fire({
            title: 'قیمت آنلاین دلار',
            customClass: USD_DIALOG_THEME,
            text: `قیمت سایت TGJU برابر ${Number(price).toLocaleString('en-US')} تومان است. جایگزین نرخ دستی شود؟`,
            showCancelButton: true, confirmButtonText: 'بله', cancelButtonText: 'نه'
        });
        if (active.current && result.isConfirmed && revision.current === currentRevision) {
            manualRef.current = null;
            revision.current++;
            setManual(null);
            accept();
        }
    };
    return { manual, manualRef, edit, offer };
};
window.useManualUsd = useManualUsd;

// ----------------------------------------------------------------------------------------------------
// [تگ: خط نرخ دلار با نشان وضعیت و ساعت آخرین به‌روزرسانی]
// این کامپوننت هم در صفحهٔ موجودی و هم در صفحهٔ پروژه‌ها استفاده می‌شود تا نمایش یکسان باشد.
// @param price عدد نرخ (اگر ۰ باشد، عدد پیش‌فرض ۱۰۰ نمایش داده می‌شود)
// @param status وضعیت سرور (online | fetching | offline_db | offline | init)
// @param loading آیا درخواست در جریان است؟
// @param updatedAt زمان آخرین به‌روزرسانی موفق (epoch)
// ----------------------------------------------------------------------------------------------------
const UsdRateLine = ({ price, status, loading, updatedAt, className, onEdit, manual, errorCode }) => {
    const hasPrice = Number(price) > 0;
    const shownPrice = hasPrice ? Number(price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(USD_PLACEHOLDER_PRICE);
    const updatedLabel = formatUsdUpdatedAt(updatedAt);
    const state = resolveUsdStatus(status, loading);
    const reasons = { timeout: 'مهلت پاسخ سایت تمام شد', connection: 'اتصال به سایت ناموفق بود',
                      http: 'سایت پاسخ ناموفق داد', parse: 'قیمت در پاسخ سایت پیدا نشد',
                      dependencies: 'کتابخانه دریافت نرخ در سرور نصب نیست' };
    const detail = state === 'fetching' ? 'در حال بررسی وضعیت TGJU' :
        (state === 'online' ? 'TGJU: نرخ امروز در دسترس است' :
            `TGJU: ${reasons[errorCode] || 'نرخ آنلاین در دسترس نیست'}`);

    return (
        <span className={className || 'inline-flex items-center flex-wrap gap-1 align-middle'}>
            <button type="button" data-usd-edit onClick={onEdit} className="text-emerald-400 font-mono ltr"
                  title="برای ورود دستی نرخ دلار کلیک کنید">
                {shownPrice} T
            </button>
            {manual && <span className="text-amber-400">دستی</span>}
            {!manual && (!hasPrice || (Number(price) === USD_PLACEHOLDER_PRICE && status !== 'online')) && <span className="text-red-400">نرخ واقعی دریافت نشده</span>}
            {!manual && <UsdRateBadge status={status} loading={loading} />}
            {!manual && <span data-usd-error-code={errorCode || ''} className="text-[10px] text-gray-400">{detail}</span>}
            {updatedLabel && !manual && (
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
