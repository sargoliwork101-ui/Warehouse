// ====================================================================================================
// نسخه: 0.148
// فایل: admin/server-entry.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل حاوی کامپوننت `EntrySettingsTab` (تب «ورود قطعه» در صفحهٔ تنظیمات) است:
// تنظیم تعداد رقم اعشار قیمت دلاری قطعات (General.usd_decimal_places، بین ۰ تا ۶).
// در نسخهٔ ۰.۱۴۸ از server.js جدا شد تا سقف ۵۰۰ خط هر فایل حفظ شود؛
// ترتیب بارگذاری: قبل از admin/server.js.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از کتابخانه React
const { useState, useEffect } = React;

const readEntryUsdDecimalPlaces = (globalConfig) => {
    if (window.getEntryUsdDecimalPlaces) return window.getEntryUsdDecimalPlaces(globalConfig);
    const raw = globalConfig?.General?.usd_decimal_places;
    if (typeof raw === 'number') {
        return Number.isInteger(raw) && raw >= 0 && raw <= 6 ? raw : 3;
    }
    if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) return 3;
    const value = Number(raw);
    return Number.isInteger(value) && value >= 0 && value <= 6 ? value : 3;
};

const isEntryUsdDecimalPlacesValid = (value) => {
    if (window.isValidEntryUsdDecimalPlaces) return window.isValidEntryUsdDecimalPlaces(value);
    if (typeof value === 'number') return Number.isInteger(value) && value >= 0 && value <= 6;
    if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return false;
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 && number <= 6;
};

// تنظیم نمایش قیمت دلاری همان کانفیگ سراسری را به‌روزرسانی می‌کند تا صفحهٔ ورود
// بلافاصله پس از ذخیره، بدون نیاز به refresh از مقدار تازه استفاده کند.
const EntrySettingsTab = ({ globalConfig, onConfigUpdate, serverStatus }) => {
    const notify = useNotify();
    const [decimals, setDecimals] = useState(() => String(readEntryUsdDecimalPlaces(globalConfig)));
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setDecimals(String(readEntryUsdDecimalPlaces(globalConfig)));
    }, [globalConfig]);

    const valid = isEntryUsdDecimalPlacesValid(decimals);
    const previewDecimals = valid ? Number(decimals) : 3;
    const previewConfig = { General: { usd_decimal_places: previewDecimals } };
    const preview = window.formatEntryUsdPrice
        ? window.formatEntryUsdPrice(1.23456, previewConfig)
        : Number(1.23456).toLocaleString(undefined, { minimumFractionDigits: previewDecimals, maximumFractionDigits: previewDecimals });

    const save = async () => {
        if (!valid) {
            notify.show('مقدار نامعتبر', 'تعداد رقم بعد از ممیز باید یک عدد صحیح بین ۰ تا ۶ باشد.', 'error');
            return;
        }
        if (!globalConfig) return;
        const value = Number(decimals);
        const nextConfig = {
            ...globalConfig,
            General: { ...(globalConfig.General || {}), usd_decimal_places: value },
        };
        setSaving(true);
        try {
            const { ok, data } = await fetchAPI('/settings/config', { method: 'POST', body: nextConfig });
            if (!ok) {
                notify.show('خطا', data.error || 'ذخیرهٔ تنظیمات ورود قطعه ممکن نشد.', 'error');
                return;
            }
            if (typeof onConfigUpdate === 'function') onConfigUpdate(nextConfig);
            setDecimals(String(value));
            notify.show('موفقیت', 'تنظیمات نمایش قیمت دلاری ذخیره شد.', 'success');
        } catch (_) {
            notify.show('خطای شبکه', 'ارتباط با سرور برقرار نشد.', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div data-testid="entry-settings-tab" className="max-w-2xl mx-auto glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <i data-lucide="package-plus" className="w-5 h-5 text-blue-400"></i>
                نمایش قیمت دلاری در ورود قطعه
            </h3>
            <p className="text-sm text-gray-400 leading-7 mb-6">تعداد صفر بعد از ممیز را تعیین کنید. این تنظیم فقط قالب نمایش را تغییر می‌دهد و قیمت تومانی، نرخ دلار یا مقادیر ذخیره‌شده را عوض نمی‌کند.</p>
            <label htmlFor="entry-usd-decimal-places" className="block text-sm font-bold text-gray-300 mb-2">تعداد رقم بعد از ممیز</label>
            <input
                id="entry-usd-decimal-places"
                data-testid="entry-usd-decimal-places"
                type="number"
                min="0"
                max="6"
                step="1"
                dir="ltr"
                value={decimals}
                onChange={e => setDecimals(e.target.value)}
                className="nexus-input w-32 px-4 py-2 text-center font-mono font-bold text-blue-300"
            />
            <p className="text-xs text-gray-500 mt-2">مقدار پیش‌فرض ۳ است و مقدار مجاز از ۰ تا ۶ است.</p>
            <div className="mt-6 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-sm text-gray-300">
                نمونهٔ نمایش: <span data-testid="entry-usd-preview" dir="ltr" className="font-mono font-bold text-sky-300">{preview}</span>
            </div>
            <button
                type="button"
                data-testid="entry-settings-save"
                onClick={save}
                disabled={saving || !serverStatus || !globalConfig}
                className="mt-6 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition disabled:opacity-50"
            >{saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات ورود قطعه'}</button>
        </div>
    );
};
