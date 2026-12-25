// ====================================================================================================
// نسخه: 0.162
// فایل: core/parts-compare.jsx
//
// توضیحات کلی فایل:
// انتخاب چند قطعه و نمایش جدول مقایسهٔ آن‌ها؛ مشترک بین فهرست ورود قطعه و تب کسریِ انبار.
// کامپوننت‌ها:
//   - PartsCompareTray: نوار شناور پایین صفحه در حالت انتخاب (تعداد انتخاب‌شده، دکمهٔ مقایسه)
//   - PartsCompareModal: پنجرهٔ جدول مقایسه؛ خانه‌های متفاوت هایلایت می‌شوند
// فیلدها از روی کلیدهای هر دو منبع داده خوانده می‌شوند (ورود قطعه: quantity/package/storage_location
// و انبار: qty/pkg/loc) تا یک جدول برای هر دو صفحه کار کند. سقف انتخاب ۵ قطعه است.
// این فایل باید بعد از core/ui-components.js بارگذاری شود (ModalOverlay).
// ====================================================================================================

const { useState, useCallback } = React;

const PARTS_COMPARE_MAX = 5;

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک حالت مقایسه] انتخاب حداکثر ۵ قطعه؛ بین صفحهٔ ورود قطعه و انبار مشترک است.
// ----------------------------------------------------------------------------------------------------
const usePartsCompare = () => {
    const [compareMode, setCompareMode] = useState(false);
    const [compareParts, setCompareParts] = useState([]);
    const [showCompare, setShowCompare] = useState(false);

    const toggleComparePart = useCallback((part) => {
        setCompareParts(prev => {
            if (prev.some(x => x.id === part.id)) return prev.filter(x => x.id !== part.id);
            if (prev.length >= PARTS_COMPARE_MAX) return prev;
            return [...prev, part];
        });
    }, []);

    const isCompareSelected = useCallback((id) => compareParts.some(x => x.id === id), [compareParts]);

    const removeComparePart = (part) => {
        const next = compareParts.filter(x => x.id !== part.id);
        setCompareParts(next);
        if (next.length < 2) setShowCompare(false);
    };

    const toggleCompareMode = () => {
        if (compareMode) {
            setCompareMode(false);
            setCompareParts([]);
            setShowCompare(false);
        } else {
            setCompareMode(true);
        }
    };

    return { compareMode, compareParts, setCompareParts, showCompare, setShowCompare, toggleComparePart, isCompareSelected, removeComparePart, toggleCompareMode };
};

// ----------------------------------------------------------------------------------------------------
// [تگ: دکمهٔ روشن/خاموش حالت مقایسه در سربرگ فهرست‌ها]
// ----------------------------------------------------------------------------------------------------
const PartsCompareToggleButton = ({ testId, pressed, count, onToggle }) => (
    <button type="button" data-testid={testId} onClick={onToggle} aria-pressed={pressed} aria-label="مقایسه قطعه‌ها" className={`font-bold rounded-lg px-4 py-2 text-xs shadow-lg flex items-center gap-2 transition ${pressed ? 'bg-nexus-accent hover:brightness-110 text-slate-900 border border-nexus-accent' : 'bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10'}`}>
        <i data-lucide="arrow-left-right" className="w-4 h-4"></i>
        <span>مقایسه</span>
        {count > 0 && <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${pressed ? 'bg-slate-900/20 text-slate-900' : 'bg-nexus-accent/20 text-nexus-accent'}`}>{count}</span>}
    </button>
);

// ----------------------------------------------------------------------------------------------------
// [تگ: چک‌باکس انتخاب ردیف در حالت مقایسه]
// ----------------------------------------------------------------------------------------------------
const PartsCompareCheckbox = ({ testId, selected, onToggle }) => (
    <button type="button" data-testid={testId} onClick={onToggle} aria-label={selected ? 'حذف از مقایسه' : 'افزودن به مقایسه'} aria-pressed={selected} className={`inline-flex items-center justify-center w-5 h-5 rounded-md border align-middle ml-2 transition shrink-0 ${selected ? 'bg-nexus-accent border-nexus-accent text-slate-900' : 'border-white/25 text-transparent hover:border-nexus-accent'}`}>
        <i data-lucide="check" className="w-3.5 h-3.5"></i>
    </button>
);

const comparePartCode = (p, globalConfig) => {
    if (window.getPartCode) return window.getPartCode(p, globalConfig);
    if (p && p.part_code) return p.part_code;
    const prefix = (globalConfig && globalConfig[p && p.type]?.prefix) || 'PRT';
    return `${prefix}${String((p && p.id) || 0).padStart(9, '0')}`;
};

const compareText = (v) => (v === null || v === undefined || v === '') ? '—' : String(v);

const compareUsdPrice = (p, globalConfig) => {
    const toman = Number(p && p.toman_price);
    const rate = Number(p && p.usd_rate);
    if (!toman || !rate) return '—';
    const value = toman / rate;
    if (window.formatEntryUsdPrice) return window.formatEntryUsdPrice(value, globalConfig);
    return value.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
};

// ردیف‌های جدول مقایسه: برچسب + خواندن مقدار نمایشی از روی قطعه (هر دو شکل کلیدها پوشش داده می‌شوند).
const buildCompareRows = (globalConfig) => [
    { label: 'کد اختصاصی', mono: true, get: p => compareText(comparePartCode(p, globalConfig)) },
    { label: 'مقدار', get: p => compareText(p.val) },
    { label: 'دسته', get: p => compareText(p.type) },
    { label: 'پکیج', get: p => compareText(p.package ?? p.pkg) },
    { label: 'ولتاژ / توان', get: p => compareText(p.watt) },
    { label: 'تولرانس', get: p => compareText(p.tolerance) },
    { label: 'تکنولوژی', get: p => compareText(p.tech) },
    { label: 'توضیحات', get: p => compareText(p.part_description), long: true },
    { label: 'محل نگهداری', get: p => compareText(p.storage_location ?? p.loc) },
    { label: 'فروشنده', get: p => compareText(p.vendor_name ?? p.vendor) },
    { label: 'علت ثبت', get: p => compareText(p.reason) },
    { label: 'تاریخ خرید', get: p => compareText(p.buy_date) },
    { label: 'شماره فاکتور', get: p => compareText(p.invoice_number) },
    { label: 'موجودی', get: p => { const q = p.quantity ?? p.qty; return q === null || q === undefined ? '—' : `${q} عدد`; } },
    { label: 'حداقل موجودی', get: p => { const m = p.min_quantity ?? p.min; return m === null || m === undefined ? '—' : String(m); } },
    { label: 'قیمت واحد', get: p => (Number(p.toman_price) > 0 ? `${window.formatNumberWithCommas ? window.formatNumberWithCommas(p.toman_price) : Number(p.toman_price).toLocaleString()} تومان` : '—') },
    { label: 'قیمت دلاری', get: p => compareUsdPrice(p, globalConfig) },
];

// ----------------------------------------------------------------------------------------------------
// [تگ: نوار شناور حالت انتخاب]
// ----------------------------------------------------------------------------------------------------
const PartsCompareTray = ({ count, max = PARTS_COMPARE_MAX, onCompare, onClear, onExit }) => (
    <div className="fixed bottom-4 inset-x-0 z-[90] flex justify-center pointer-events-none px-4 animate-in fade-in slide-in-from-bottom-2">
        <div className="pointer-events-auto glass-panel border border-nexus-accent/30 bg-[#0d1320]/95 backdrop-blur rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3 max-w-full">
            <span className="text-nexus-accent shrink-0"><i data-lucide="arrow-left-right" className="w-5 h-5"></i></span>
            <span className="text-sm text-gray-200 font-bold whitespace-nowrap">{count} قطعه انتخاب شده</span>
            {count >= max && <span className="text-[11px] text-blue-300 whitespace-nowrap hidden sm:inline">حداکثر {max} قطعه</span>}
            <button type="button" data-testid="compare-open" disabled={count < 2} onClick={onCompare}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg px-4 py-2 text-xs shadow-lg flex items-center gap-2 transition whitespace-nowrap">
                <i data-lucide="layout-grid" className="w-4 h-4"></i>
                <span>مقایسه</span>
            </button>
            <button type="button" onClick={onClear} className="bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-bold rounded-lg px-3 py-2 text-xs transition whitespace-nowrap">پاک کردن</button>
            <button type="button" onClick={onExit} aria-label="خروج از حالت مقایسه" className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-2 transition shrink-0">
                <i data-lucide="x" className="w-4 h-4"></i>
            </button>
        </div>
    </div>
);

// ----------------------------------------------------------------------------------------------------
// [تگ: پنجرهٔ جدول مقایسه]
// هر قطعه یک ستون است؛ ردیف‌ها مشخصات‌اند و خانه‌هایی که بین قطعه‌ها فرق دارند با رنگ پایهٔ تم
// (پالت آبیِ بازنویسی‌شده در themes.css برای هر تم) هایلایت می‌شوند تا تفاوت در یک نگاه دیده شود.
// ----------------------------------------------------------------------------------------------------
const PartsCompareModal = ({ isOpen, parts, globalConfig, onClose, onRemovePart }) => {
    if (!isOpen || !parts || parts.length < 2) return null;
    const rows = buildCompareRows(globalConfig);

    return (
        <ModalOverlay onClick={onClose}>
            <div className="glass-panel border border-white/10 p-5 rounded-2xl max-w-6xl w-full shadow-2xl animate-scale-in max-h-[88vh] flex flex-col" role="dialog" aria-modal="true" aria-label="مقایسهٔ قطعه‌ها" onClick={e => e.stopPropagation()}>
                <div className="flex flex-wrap items-center gap-3 mb-4 pb-3 border-b border-white/10">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="text-nexus-accent"><i data-lucide="arrow-left-right" className="w-5 h-5"></i></span>
                        مقایسهٔ قطعه‌ها
                    </h3>
                    <span className="text-[11px] bg-nexus-accent/15 text-nexus-accent font-bold px-2 py-0.5 rounded-full">{parts.length} قطعه</span>
                    <span className="flex items-center gap-1.5 text-[11px] text-gray-400 mr-auto">
                        <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/20 border border-blue-500/50 inline-block"></span>
                        خانهٔ متفاوت بین قطعه‌ها
                    </span>
                    <button type="button" onClick={onClose} aria-label="بستن مقایسه" className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-2 transition">
                        <i data-lucide="x" className="w-4 h-4"></i>
                    </button>
                </div>
                <div className="overflow-auto custom-scroll">
                    <table className="w-full text-sm border-separate" style={{ borderSpacing: 0 }}>
                        <thead>
                            <tr>
                                <th className="sticky right-0 top-0 z-30 bg-[#0d1320] text-right text-xs text-gray-400 font-bold px-3 py-3 border-b border-white/10 min-w-[120px]">مشخصه</th>
                                {parts.map(p => (
                                    <th key={p.id} className="sticky top-0 z-20 bg-[#0d1320] text-right px-3 py-3 border-b border-white/10 min-w-[190px]">
                                        <div className="flex items-start justify-between gap-2">
                                            <span dir="ltr" className="text-white font-black text-base inline-block">{compareText(p.val)}</span>
                                            {onRemovePart && (
                                                <button type="button" onClick={() => onRemovePart(p)} aria-label="حذف از مقایسه" title="حذف از مقایسه" className="text-gray-500 hover:text-red-400 transition shrink-0">
                                                    <i data-lucide="x" className="w-3.5 h-3.5"></i>
                                                </button>
                                            )}
                                        </div>
                                        <div dir="ltr" className="text-[11px] font-mono text-nexus-accent font-bold text-right mt-1">{comparePartCode(p, globalConfig)}</div>
                                        {(p.package || p.pkg) && <span className="inline-block mt-1.5 text-[10px] text-gray-300 bg-white/5 border border-white/10 px-1.5 rounded">{p.package || p.pkg}</span>}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(row => {
                                const values = parts.map(p => row.get(p));
                                const differs = new Set(values).size > 1;
                                return (
                                    <tr key={row.label} className="group">
                                        <th className="sticky right-0 z-10 bg-[#0d1320] text-right text-xs font-bold px-3 py-2.5 border-b border-white/5 text-gray-300 whitespace-nowrap">
                                            <span className="flex items-center gap-1.5">
                                                {row.label}
                                                {differs && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block shrink-0" title="متفاوت"></span>}
                                            </span>
                                        </th>
                                        {values.map((value, idx) => (
                                            <td key={parts[idx].id} title={value}
                                                className={`px-3 py-2.5 border-b border-white/5 align-top ${differs ? 'bg-blue-500/10 text-blue-200 font-bold' : 'text-gray-400'} ${value === '—' && !differs ? 'text-gray-600' : ''}`}>
                                                {row.long ? (
                                                    <span className="block truncate max-w-[220px]">{value}</span>
                                                ) : (
                                                    <span dir="ltr" className={`inline-block ${row.mono ? 'font-mono text-[12px]' : ''}`}>{value}</span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </ModalOverlay>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: رابط کامل مقایسه] نوار شناور (در حالت انتخاب) + پنجرهٔ جدول؛ هر صفحه فقط همین را رندر می‌کند.
// ----------------------------------------------------------------------------------------------------
const PartsCompareUi = ({ compare, globalConfig }) => (
    <>
        {compare.compareMode && (
            <PartsCompareTray
                count={compare.compareParts.length}
                max={PARTS_COMPARE_MAX}
                onCompare={() => compare.setShowCompare(true)}
                onClear={() => compare.setCompareParts([])}
                onExit={compare.toggleCompareMode}
            />
        )}
        <PartsCompareModal
            isOpen={compare.showCompare}
            parts={compare.compareParts}
            globalConfig={globalConfig}
            onClose={() => compare.setShowCompare(false)}
            onRemovePart={compare.removeComparePart}
        />
    </>
);

// اتصال اجزای مقایسه به فضای جهانی
window.usePartsCompare = usePartsCompare;
window.PartsCompareToggleButton = PartsCompareToggleButton;
window.PartsCompareCheckbox = PartsCompareCheckbox;
window.PartsCompareUi = PartsCompareUi;
window.PartsCompareModal = PartsCompareModal;
window.PartsCompareTray = PartsCompareTray;
window.PARTS_COMPARE_MAX = PARTS_COMPARE_MAX;
