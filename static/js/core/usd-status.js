// ====================================================================================================
// نسخه: 0.131
// فایل: core/usd-status.js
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
const USD_SELECTED_KEY = 'hy_selected_usd_source';
const USD_SOURCE_NAMES = { tgju: 'TGJU', alanchand: 'الان‌چند', nerkhsanj: 'نرخ‌سنج', rahavard365: 'رهاورد۳۶۵' };
const readUsdSelection = () => {
    try {
        const selected = JSON.parse(localStorage.getItem(USD_SELECTED_KEY) || 'null');
        if (selected && USD_SOURCE_NAMES[selected.source] && Number.isFinite(Number(selected.price)) && Number(selected.price) > 0 && Number(selected.price) <= 1000000000)
            return { kind: 'site', source: selected.source, price: Number(selected.price), fetchedAt: Number(selected.fetchedAt) || 0, sourceTime: String(selected.sourceTime || ''), status: 'offline' };
    } catch (_) {}
    return null;
};
let sharedUsdSelection = readUsdSelection();
let offeredManualSelection = null;
const setSharedUsdSelection = (selection) => {
    sharedUsdSelection = selection;
    try {
        if (selection && selection.kind === 'site') localStorage.setItem(USD_SELECTED_KEY, JSON.stringify(selection));
        else if (!selection) localStorage.removeItem(USD_SELECTED_KEY);
        // نرخ دستی هرگز ذخیره نمی‌شود؛ انتخاب سایت قبلی برای راه‌اندازی بعدی باقی می‌ماند.
    } catch (_) {}
    window.dispatchEvent(new Event('usd-selection-change'));
};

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

// وضعیت منابع عمومی مستقل و زمان دریافت هرکدام؛ انتخاب با کاربر است.
const USD_SOURCE_DIALOG_HTML = `<div class="usd-source-list" aria-label="وضعیت منابع نرخ دلار">
    <div class="usd-auto-fetch-row"><label class="usd-auto-fetch-label"><input type="checkbox" data-usd-auto-fetch> دریافت خودکار نرخ از اینترنت</label>
        <small data-usd-auto-fetch-hint>با خاموش بودن، برنامه در زمان اجرا به اینترنت وصل نمی‌شود و همان نرخ ذخیره‌شده نمایش داده می‌شود.</small></div>
    <div class="usd-source-row" data-usd-source="tgju"><b>TGJU</b><span data-usd-source-status>در حال بررسی…</span>
        <button type="button" class="usd-source-choice" data-usd-site-choice disabled>انتخاب قیمت</button>
        <button type="button" class="usd-source-retry" data-usd-retry disabled>تلاش دوباره</button></div>
    <div class="usd-source-row" data-usd-source="alanchand"><b>الان‌چند</b><span data-usd-source-status>در حال بررسی…</span>
        <button type="button" class="usd-source-choice" data-usd-site-choice disabled>انتخاب قیمت</button>
        <button type="button" class="usd-source-retry" data-usd-retry disabled>تلاش دوباره</button></div>
    <div class="usd-source-row" data-usd-source="nerkhsanj"><b>نرخ‌سنج</b><span data-usd-source-status>در حال بررسی…</span>
        <button type="button" class="usd-source-choice" data-usd-site-choice disabled>انتخاب قیمت</button>
        <button type="button" class="usd-source-retry" data-usd-retry disabled>تلاش دوباره</button></div>
    <div class="usd-source-row" data-usd-source="rahavard365"><b>رهاورد۳۶۵</b><span data-usd-source-status>در حال بررسی…</span>
        <button type="button" class="usd-source-choice" data-usd-site-choice disabled>انتخاب قیمت</button>
        <button type="button" class="usd-source-retry" data-usd-retry disabled>تلاش دوباره</button></div>
    <small>زمان دریافت توسط برنامه نمایش داده می‌شود؛ زمان خود سایت ممکن است قدیمی‌تر یا نامشخص باشد. برای اعمال، ثبت را بزنید.</small>
</div>`;

const loadUsdDialogStatus = async (popup) => {
    try {
        const response = await window.fetchAPI('/usd/quotes');
        if (!popup.isConnected) return;
        if (!response.ok || !response.data) throw new Error('unavailable');
        // همگام‌سازی کلید «دریافت خودکار» (حالت آفلاین کامل)؛ هنگام ارسال دستی، دست نمی‌زنیم
        const autoBox = popup.querySelector('[data-usd-auto-fetch]');
        if (autoBox && autoBox.dataset.pending !== 'true') {
            autoBox.checked = response.data.auto_fetch !== false;
            autoBox.onchange = async () => {
                autoBox.dataset.pending = 'true';
                autoBox.disabled = true;
                try {
                    const result = await window.fetchAPI('/usd/auto_fetch', { method: 'POST', body: { enabled: autoBox.checked } });
                    if (!result.ok) {
                        autoBox.checked = !autoBox.checked;
                        if (popup.isConnected) {
                            const hint = popup.querySelector('[data-usd-auto-fetch-hint]');
                            if (hint) hint.textContent = (result.data && result.data.error) || 'ذخیره وضعیت دریافت خودکار ناموفق بود.';
                        }
                    }
                } catch (_) {
                    autoBox.checked = !autoBox.checked;
                } finally {
                    autoBox.dataset.pending = 'false';
                    autoBox.disabled = false;
                }
            };
        }
        const current = sharedUsdSelection;
        if (current && current.kind === 'site') {
            const quote = response.data[current.source];
            const next = quote && quote.status === 'online' && Number(quote.fetched_at) === current.fetchedAt && Number(quote.price) === current.price ? 'online' : 'offline';
            if (next !== current.status) setSharedUsdSelection({ ...current, status: next });
        }
        const chosen = popup._selectedUsdSource;
        if (chosen) {
            const quote = response.data[chosen.source];
            chosen.status = quote && quote.status === 'online' && Number(quote.fetched_at) === chosen.fetchedAt && Number(quote.price) === chosen.price ? 'online' : 'offline';
        }
        for (const name of ['tgju', 'alanchand', 'nerkhsanj', 'rahavard365']) {
            const row = popup.querySelector(`[data-usd-source="${name}"]`);
            const status = row.querySelector('[data-usd-source-status]');
            const choice = row.querySelector('[data-usd-site-choice]');
            const retry = row.querySelector('[data-usd-retry]');
            const data = response.data[name] || {};
            const price = Number(data.price);
            const hasPrice = Number.isFinite(price) && price > 0;
            const state = data.status === 'fetching' ? 'در حال دریافت' :
                (data.status === 'online' ? 'دریافت شد' : 'ارتباط یا دریافت ناموفق');
            const when = Number(data.fetched_at) > 0 ? new Date(Number(data.fetched_at) * 1000).toLocaleString('fa-IR') : 'نامشخص';
            const sourceTime = data.source_time || 'نامشخص';
            status.textContent = hasPrice ? `${state}${data.status === 'online' ? '' : '، نرخ ذخیره‌شده در حافظه'}: ${price.toLocaleString('en-US')} تومان | زمان دریافت: ${when} | زمان سایت: ${sourceTime}` : `${state}؛ قیمت در دسترس نیست`;
            const remaining = Math.max(0, Number(data.retry_after) || 0);
            const busy = data.busy === true || data.status === 'fetching';
            const pending = retry.dataset.pending === 'true';
            retry.disabled = busy || remaining > 0 || pending;
            retry.textContent = busy ? 'در حال دریافت…' :
                (remaining > 0 ? `تلاش دوباره (${Math.ceil(remaining)} ثانیه)` : 'تلاش دوباره');
            retry.onclick = async () => {
                if (retry.disabled) return;
                retry.dataset.pending = 'true';
                retry.disabled = true;
                retry.textContent = 'درخواست دوباره…';
                try {
                    const result = await window.fetchAPI('/usd/retry', { method: 'POST', body: { source: name } });
                    if (!result.ok && result.status !== 429) status.textContent = 'درخواست تلاش دوباره ناموفق بود';
                } catch (error) {
                    status.textContent = 'ارتباط با سرور برای تلاش دوباره ناموفق بود';
                } finally {
                    retry.dataset.pending = 'false';
                    if (popup.isConnected) loadUsdDialogStatus(popup);
                }
            };
            choice.disabled = !hasPrice;
            choice.onclick = hasPrice ? () => {
                const input = popup.querySelector('.swal2-input');
                if (input) {
                    input.value = String(price);
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    popup._selectedUsdSource = { kind: 'site', source: name, price, fetchedAt: Number(data.fetched_at) || 0,
                        sourceTime: data.source_time || '', status: data.status === 'online' ? 'online' : 'offline' };
                }
            } : null;
        }
    } catch (error) {
        if (sharedUsdSelection && sharedUsdSelection.kind === 'site' && sharedUsdSelection.status !== 'offline')
            setSharedUsdSelection({ ...sharedUsdSelection, status: 'offline' });
        if (popup.isConnected) {
            popup.querySelectorAll('[data-usd-source-status]').forEach(status => { status.textContent = 'دریافت وضعیت از سرور ناموفق بود'; });
            popup.querySelectorAll('[data-usd-site-choice], [data-usd-retry]').forEach(button => { button.disabled = true; });
        }
    }
};

// نرخ دستی تا بستن یا تازه‌سازی برنامه در حافظه مشترک است؛ انتخاب سایت در مرورگر می‌ماند.
const useManualUsd = (onManual) => {
    const [selection, setSelection] = React.useState(() => sharedUsdSelection);
    const manual = selection ? selection.price : null;
    const manualRef = React.useRef(manual);
    const callback = React.useRef(onManual);
    callback.current = onManual;
    const editing = React.useRef(false);
    const active = React.useRef(true);
    const revision = React.useRef(0);
    React.useEffect(() => {
        const sync = () => {
            const current = sharedUsdSelection;
            manualRef.current = current ? current.price : null;
            revision.current++;
            setSelection(current);
            if (current) callback.current(current.price);
        };
        window.addEventListener('usd-selection-change', sync);
        if (sharedUsdSelection) sync();
        const start = async () => {
            if (!window.fetchAPI) return;
            try {
                const result = await window.fetchAPI('/usd/quotes');
                const current = sharedUsdSelection;
                if (!current || current.kind !== 'site') return;
                const quote = result.ok && result.data && result.data[current.source];
                const status = quote && quote.status === 'online' && Number(quote.fetched_at) === current.fetchedAt && Number(quote.price) === current.price ? 'online' : 'offline';
                if (current.status !== status) setSharedUsdSelection({ ...current, status });
            } catch (_) {
                const current = sharedUsdSelection;
                if (current && current.kind === 'site' && current.status !== 'offline') setSharedUsdSelection({ ...current, status: 'offline' });
            }
        };
        start();
        const timer = setInterval(start, 600000);
        return () => { window.removeEventListener('usd-selection-change', sync); clearInterval(timer); active.current = false; revision.current++; };
    }, []);
    const edit = async () => {
        if (!window.Swal) return;
        let statusTimer;
        let result;
        let dialogPopup;
        editing.current = true;
        try {
            result = await window.Swal.fire({
            title: 'انتخاب نرخ دلار', input: 'text', inputLabel: 'قیمت دستی به تومان',
            html: USD_SOURCE_DIALOG_HTML,
            didOpen: popup => {
                dialogPopup = popup;
                if (sharedUsdSelection && sharedUsdSelection.kind === 'site') popup._selectedUsdSource = { ...sharedUsdSelection };
                const input = popup.querySelector('.swal2-input');
                if (input) input.addEventListener('input', () => { popup._selectedUsdSource = null; });
                loadUsdDialogStatus(popup);
                statusTimer = setInterval(() => loadUsdDialogStatus(popup), 1000);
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
        } finally {
            editing.current = false;
            clearInterval(statusTimer);
        }
        if (!active.current || !result.isConfirmed) return;
        const number = Number(String(result.value).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
            .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,،\s]/g, ''));
        if (!Number.isFinite(number) || number <= 0 || number > 1000000000) return;
        const chosen = dialogPopup && dialogPopup._selectedUsdSource;
        setSharedUsdSelection(chosen && chosen.price === number ? chosen : { kind: 'manual', price: number });
    };
    const offer = async (price, accept) => {
        if (!manualRef.current || !sharedUsdSelection || sharedUsdSelection.kind !== 'manual' || offeredManualSelection === sharedUsdSelection || editing.current || !window.Swal) return;
        offeredManualSelection = sharedUsdSelection;
        const currentRevision = revision.current;
        const result = await window.Swal.fire({
            title: 'قیمت آنلاین دلار',
            customClass: USD_DIALOG_THEME,
            text: `قیمت سایت TGJU برابر ${Number(price).toLocaleString('en-US')} تومان است. جایگزین نرخ دستی شود؟`,
            showCancelButton: true, confirmButtonText: 'بله', cancelButtonText: 'نه'
        });
        if (active.current && result.isConfirmed && revision.current === currentRevision) {
            const last = readLastUsdInfo();
            setSharedUsdSelection({ kind: 'site', source: 'tgju', price: Number(price), fetchedAt: last ? Number(last.updatedAt) || 0 : 0, sourceTime: '', status: 'online' });
            accept();
        }
    };
    return { manual, manualRef, selection, edit, offer };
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
const UsdRateLine = ({ price, status, loading, updatedAt, className, onEdit, manual, selection, errorCode }) => {
    const hasPrice = Number(price) > 0;
    const shownPrice = hasPrice ? Number(price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(USD_PLACEHOLDER_PRICE);
    const updatedLabel = formatUsdUpdatedAt(updatedAt);

    return (
        <span className={className || 'inline-flex items-center flex-wrap gap-1 align-middle'}>
            <button type="button" data-usd-edit onClick={onEdit} className="text-emerald-400 font-mono ltr"
                  title="برای ورود دستی نرخ دلار کلیک کنید">
                {shownPrice} T
            </button>
            {selection && selection.kind === 'manual' && <span className="text-amber-400">دستی</span>}
            {selection && selection.kind === 'site' && <span className="text-[10px] text-gray-400">{selection.status === 'online' ? 'برگرفته از سایت' : 'ذخیره‌شده از سایت'} {USD_SOURCE_NAMES[selection.source]}{selection.fetchedAt > 0 ? ` — زمان دریافت: ${new Date(selection.fetchedAt * 1000).toLocaleString('fa-IR')}` : ''}</span>}
            {!selection && hasPrice && (Number(price) !== USD_PLACEHOLDER_PRICE || Number(updatedAt) > 0) && <span className="text-[10px] text-gray-400">{status === 'online' ? 'برگرفته از سایت TGJU' : 'ذخیره‌شده از سایت TGJU'}</span>}
            {!manual && (!hasPrice || (Number(price) === USD_PLACEHOLDER_PRICE && status !== 'online')) && <span className="text-red-400">نرخ واقعی دریافت نشده</span>}
            {(!selection || selection.kind === 'site') && <UsdRateBadge status={selection ? selection.status : status} loading={selection ? false : loading} />}
            {updatedLabel && !selection && (
                <span className="text-[10px] text-gray-500 font-bold mr-1" title="زمان آخرین به‌روزرسانی موفق نرخ">
                    آخرین به‌روزرسانی: {new Date(Number(updatedAt) * 1000).toLocaleString('fa-IR')}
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
