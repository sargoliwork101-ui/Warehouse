// ====================================================================================================
// نسخه: 0.131
// فایل: entry/parts.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// اجزای کوچک صفحهٔ ورود قطعه که از «entry/page.jsx» جدا شده‌اند تا فایل اصلی فقط
// کامپوننت EntryPage و منطق نمایش آن را نگه دارد:
//   - FilterPopup، ActiveFiltersBar، SummaryModal، SearchableDropdown
// منطق هیچ کامپوننتی تغییر نکرده و فقط محل تعریف جابه‌جا شده است.
// این فایل باید قبل از «entry/page.jsx» بارگذاری شود.
// ====================================================================================================

const { useState, useEffect, useRef } = React;

// ----------------------------------------------------------------------------------------------------
// [تگ: ثابت‌های فرم ورود قطعه] (از entry/logic.js به این فایل آمدند تا آن فایل زیر سقف اندازه بماند؛
//  قبل از entry/page.jsx بارگذاری می‌شوند و روی window هم در دسترس‌اند)
// ----------------------------------------------------------------------------------------------------
const DYNAMIC_FIELDS_MAP = [
    { key: 'units', stateKey: 'unit', label: 'واحد' },
    { key: 'tolerances', stateKey: 'tol', label: 'تولرانس' },
    { key: 'paramOptions', stateKey: 'watt', label: 'پارامتر فنی' },
    { key: 'packages', stateKey: 'pkg', label: 'پکیج' },
    { key: 'techs', stateKey: 'tech', label: 'تکنولوژی' },
    { key: 'list5', stateKey: 'list5', label: 'فیلد ۵' },
    { key: 'list6', stateKey: 'list6', label: 'فیلد ۶' },
    { key: 'list7', stateKey: 'list7', label: 'فیلد ۷' },
    { key: 'list8', stateKey: 'list8', label: 'فیلد ۸' },
    { key: 'list9', stateKey: 'list9', label: 'فیلد ۹' },
    { key: 'list10', stateKey: 'list10', label: 'فیلد ۱۰' },
];

const createEmptyEntryForm = (type = "Resistor", defaultUnit = "") => ({
    id: null, part_code: "", val: "", unit: defaultUnit, watt: "", tol: "", pkg: "", type,
    date: getJalaliDate(), qty: "", price_toman: "", usd_rate: "", reason: "",
    min_qty: 1, vendor_name: "", location: "", tech: "", part_description: "", purchase_links: [],
    invoice_number: "",
    list5: "", list6: "", list7: "", list8: "", list9: "", list10: ""
});


// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت پاپ‌آپ فیلتر]
// ----------------------------------------------------------------------------------------------------
const FilterPopup = ({ title, children, onClear, width }) => {
    return (
        <div className="filter-popup" style={width ? {width} : {}} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/10">
                <span className="text-xs font-bold text-nexus-accent">{title}</span>
                <button onClick={onClear} className="text-[10px] text-gray-500 hover:text-red-400 transition">پاک کردن</button>
            </div>
            <div className="custom-scroll max-h-[300px] overflow-y-auto pr-1">
                {children}
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: نوار فیلترهای فعال]
// ----------------------------------------------------------------------------------------------------
const ActiveFiltersBar = ({ codeFilter = '', categoryFilter = '', specConditions = [], onClearCode, onClearCategory, onRemoveSpec }) => {
    const hasCode = codeFilter && codeFilter.trim() !== '';
    const hasCategory = categoryFilter && categoryFilter.trim() !== '';
    const activeSpecs = specConditions.filter(c => c.value && c.value.trim() !== '');

    if (!hasCode && !hasCategory && activeSpecs.length === 0) return null;

    return (
        <div className="active-filters-bar animate-in fade-in slide-in-from-top-2">
            <span className="text-[10px] text-gray-400 ml-2">فیلترهای فعال:</span>
            
            {hasCode && (
                <div className="filter-chip">
                    <span className="label">کد:</span>
                    <span className="value font-mono dir-ltr">{codeFilter}</span>
                    <button onClick={onClearCode}><i data-lucide="x" className="w-2.5 h-2.5"></i></button>
                </div>
            )}

            {hasCategory && (
                <div className="filter-chip" data-filter-chip="category">
                    <span className="label">دسته:</span>
                    <span className="value">{categoryFilter}</span>
                    <button aria-label="پاک کردن فیلتر دسته" onClick={onClearCategory}><i data-lucide="x" className="w-2.5 h-2.5"></i></button>
                </div>
            )}

            {activeSpecs.map((spec, idx) => (
                <div key={spec.id} className="filter-chip">
                    {idx > 0 && <span className="text-[9px] text-gray-500 mx-1">({spec.logic})</span>}
                    <span className="label">شامل:</span>
                    <span className="value font-mono dir-ltr">{spec.value}</span>
                    <button onClick={() => onRemoveSpec(spec.id)}><i data-lucide="x" className="w-2.5 h-2.5"></i></button>
                </div>
            ))}
        </div>
    );
};

// فیلتر دستهٔ قطعه در هدر ستون تازه؛ مثل فیلتر کد، با پیشنهاد دسته‌های موجود.
const EntryCategoryFilter = ({ categoryFilter = '', setCategoryFilter, categoryOptions = [], activeFilterPopup, toggleFilterPopup, clearFilterGroup }) => (
    <div className="col-span-2 text-right flex items-center gap-2 relative" data-testid="entry-category-header">
        <span>دسته‌بندی</span>
        <div
            className={`filter-icon-btn ${activeFilterPopup === 'category' ? 'active' : ''} ${categoryFilter ? 'has-value' : ''}`}
            onClick={event => { event.stopPropagation(); toggleFilterPopup('category'); }}
            aria-label="فیلتر دسته‌بندی" title="فیلتر دسته‌بندی"
        ><i data-lucide="filter" className="w-3.5 h-3.5"></i></div>
        {activeFilterPopup === 'category' && (
            <FilterPopup title="فیلتر دسته‌بندی قطعه" onClear={() => clearFilterGroup('category')}>
                <input
                    className="nexus-input w-full px-2 py-1.5 text-xs" autoFocus list="entry-category-options"
                    aria-label="فیلتر دسته‌بندی قطعه" data-testid="entry-category-filter-input"
                    placeholder="مثلاً Capacitor" value={categoryFilter}
                    onChange={event => setCategoryFilter(event.target.value)}
                />
                <datalist id="entry-category-options">
                    {categoryOptions.map(category => <option key={category} value={category} />)}
                </datalist>
            </FilterPopup>
        )}
    </div>
);

// دستهٔ قطعه جدا از خط مشخصات؛ آیکون همان دستهٔ ذخیره‌شده در تنظیمات نمایش داده می‌شود.
const EntryCategoryCell = ({ part, config = null }) => {
    const type = part && part.type ? String(part.type) : '';
    const label = (config && config[type] && config[type].label) || type;
    const icon = window.IconCatalog ? window.IconCatalog.categoryIcon(config, type) : 'box';
    return (
        <div data-label="دسته‌بندی" data-testid="entry-part-category" data-icon-target="category" data-category={type} className="col-span-2 text-right flex items-center min-w-0">
            {type ? (
                <span className="inline-flex items-center gap-1 min-w-0 text-xs font-bold text-blue-300" title={type}>
                    {window.IconSvg && <window.IconSvg name={icon} className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{label || '—'}</span>
                </span>
            ) : <span className="text-gray-600">—</span>}
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال خلاصه]
// ----------------------------------------------------------------------------------------------------
const SummaryModal = ({ isOpen, onClose, onConfirm, data, globalConfig }) => {
    if (!isOpen) return null;
    const fullCode = getPartCode(data, globalConfig);
    const isCodePending = !data.id && !data.part_code;
    
    return (
        <ModalOverlay>
            <div className="glass-panel border border-white/10 p-6 rounded-2xl max-w-md w-full shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
                <h3 className="text-xl font-bold text-white mb-4 text-center border-b border-white/10 pb-3">پیش‌نمایش ثبت قطعه</h3>
                <div className="space-y-3 text-sm text-gray-300 mb-6">
                    <div className="flex justify-between items-center bg-blue-500/10 p-2 rounded-lg border border-blue-500/20">
                        <span className="text-blue-300 font-bold">کد ۱۲ کاراکتری:</span> 
                        <span dir={isCodePending ? 'rtl' : 'ltr'} className={isCodePending ? 'text-white font-sans text-xs text-right' : 'text-white font-black font-mono tracking-widest'}>{fullCode}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2"><span>نوع:</span> <span className="text-white font-bold">{data.type}</span></div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2"><span>مقدار:</span> <span dir="ltr" className="text-white font-bold ltr font-mono inline-block">{data.val} {data.unit}</span></div>
                    {data.pkg && <div className="flex justify-between items-center border-b border-white/5 pb-2"><span>پکیج:</span> <span className="text-white font-bold">{data.pkg}</span></div>}
                    <div className="flex justify-between items-center border-b border-white/5 pb-2"><span>تعداد:</span> <span className="text-emerald-400 font-bold ltr font-mono">{data.qty}</span></div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2"><span>قیمت کل:</span> <span className="text-amber-400 font-bold ltr font-mono">{data.price_toman} تومان</span></div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2"><span>فروشنده:</span> <span className="text-blue-300 font-bold">{data.vendor_name}</span></div>
                    <div className="flex justify-between items-center"><span>محل نگهداری:</span> <span className="text-orange-300 font-bold">{data.location}</span></div>
                </div>
                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition border border-white/5">بازگشت و اصلاح</button>
                    <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-nexus-primary hover:bg-indigo-600 text-white font-bold transition shadow-lg shadow-indigo-500/20">تایید و ثبت نهایی</button>
                </div>
            </div>
        </ModalOverlay>
    );
};

// [۰.۲.۱۲] `icon` آیکون انتخاب‌شدهٔ همین لیست در «مدیریت لیست‌ها» است (نام آیکون لوکال)؛
// هم کنار برچسب فیلد و هم کنار هر گزینه نمایش داده می‌شود تا کاربر ببیند کدام لیست است.
const SearchableDropdown = ({ label, value, options, onChange, disabled, placeholder, error, icon }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isFiltering, setIsFiltering] = useState(false);
    const wrapperRef = useRef(null);
    const blurTimerRef = useRef(null);
    const notify = useNotify();

    const clearBlurTimer = () => {
        if (blurTimerRef.current) {
            clearTimeout(blurTimerRef.current);
            blurTimerRef.current = null;
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
                setIsFiltering(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            clearBlurTimer();
        };
    }, []);

    useEffect(() => {
        setSearchTerm(value || "");
        setIsFiltering(false);
    }, [value]);

    // هنگام باز کردن فهرست با مقدار قبلی/پیش‌فرض، همهٔ گزینه‌ها دیده شوند؛ فیلتر فقط پس از تایپ فعال شود.
    const filteredOptions = isFiltering
        ? (options || []).filter(item => String(item).toLowerCase().includes(searchTerm.toLowerCase()))
        : (options || []);

    const handleSelect = (item) => {
        clearBlurTimer();
        onChange(item);
        setSearchTerm(item);
        setIsFiltering(false);
        setIsOpen(false);
    };

    const handleBlur = () => {
        clearBlurTimer();
        blurTimerRef.current = setTimeout(() => {
            blurTimerRef.current = null;
            const exactMatch = (options || []).find(opt => String(opt) === searchTerm);
            if (searchTerm && !exactMatch) {
                notify.show('خطای انتخاب', `مقدار "${searchTerm}" در لیست مجاز نیست.`, 'error');
                onChange("");
                setSearchTerm("");
            }
            setIsFiltering(false);
            setIsOpen(false);
        }, 200);
    };

    return (
        <div className="relative flex-1" ref={wrapperRef}>
            <label className={`flex items-center gap-1 text-[10px] font-bold mb-1 pr-1 ${error ? 'text-red-400' : 'text-gray-500'}`}>{icon ? <window.IconSvg name={icon} className="w-3 h-3 shrink-0" /> : null}{label}</label>
            <div className="relative">
                <input
                    type="text"
                    className={`nexus-input w-full px-3 py-2 text-sm transition-all ${error ? '!border-red-500 focus:!border-red-500 bg-red-500/10 placeholder-red-300/50' : 'bg-black/20 border-white/10 focus:border-nexus-primary'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setIsFiltering(true); setIsOpen(true); }}
                    onFocus={() => { clearBlurTimer(); setIsFiltering(false); setIsOpen(true); }}
                    onClick={() => { if (!isOpen) { clearBlurTimer(); setIsFiltering(false); setIsOpen(true); } }}
                    onBlur={handleBlur}
                    placeholder={placeholder || "انتخاب..."}
                    disabled={disabled}
                    dir="rtl"
                />
                <div className={`absolute left-2 top-2.5 pointer-events-none ${error ? 'text-red-400' : 'text-gray-500'}`}>
                    <i data-lucide="chevron-down" className="w-4 h-4"></i>
                </div>
            </div>

            {isOpen && !disabled && (
                <div className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto custom-scroll bg-[#0f172a]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-100">
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((item, idx) => (
                            <div 
                                key={idx}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => handleSelect(item)}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-nexus-primary/20 hover:text-white cursor-pointer transition-colors border-b border-white/5 last:border-0 font-mono"
                            >
                                {icon ? <window.IconSvg name={icon} className="w-3 h-3 shrink-0 opacity-70" /> : null}
                                <span>{item}</span>
                            </div>
                        ))
                    ) : (
                        <div className="px-3 py-3 text-xs text-red-400 text-center bg-red-500/5">یافت نشد</div>
                    )}
                </div>
            )}
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: پیشنهاد ادغام زنده] (۰.۱۸۰)
// قرارداد سرور: GET /api/parts?...&exact={...} ⇒ برابری دقیق روی خانه‌های پرشده (بدون LIKE).
// مرورگر هیچ تصمیمی دربارهٔ «یکسان بودن» نمی‌گیرد؛ فقط نتیجهٔ سرور را نشان می‌دهد و
// آماده‌بودن هر ردیف را از روی همان ردیفِ برگشتی حساب می‌کند.
// ----------------------------------------------------------------------------------------------------
const MERGE_SPEC_CELLS = [
    { form: 'watt', column: 'watt', label: 'توان/ولتاژ', configKey: 'paramOptions' },
    { form: 'tol', column: 'tolerance', label: 'تولرانس', configKey: 'tolerances' },
    { form: 'pkg', column: 'package', label: 'پکیج', configKey: 'packages' },
    { form: 'tech', column: 'tech', label: 'تکنولوژی', configKey: 'techs' },
    { form: 'location', column: 'storage_location', label: 'محل نگهداری', configKey: 'locations' },
];
const MERGE_SUGGESTION_LIMIT = 20;   // سقف ردیف‌های دریافتی از سرور در هر پرس‌وجو
const MERGE_SUGGESTION_ROWS = 5;     // سقف ردیف‌های نمایش‌داده‌شده تا لیست بلند رابط را پر نکند
const MERGE_DEBOUNCE_MS = 250;       // تأخیر کوتاه تا هر تایپ یک پرس‌وجو نسازد
const MERGE_CACHE_SIZE = 30;         // کش کوچک نتیجه‌ها تا Backspace فوری باشد
const MERGE_CACHE_TTL_MS = 60000;    // عمر کش: تغییر قطعه‌ها نباید پیشنهاد کهنه نشان دهد

const toPersianDigits = (value) => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

// خانه‌ای که در فرم اصلاً قابل انتخاب نیست (فهرست گزینه‌هایش خالی است) نباید مانع ادغام شود.
const mergeCellSelectable = (cell, config) => {
    if (!cell.configKey || cell.configKey === 'locations') return true;
    const options = config && config[cell.configKey];
    return Array.isArray(options) && options.length > 0;
};

// خانه‌هایی که قطعهٔ موجود پر کرده ولی فرم هنوز پر نکرده است ⇒ هنوز معلوم نیست یکسان‌اند یا نه.
const mergeRowGaps = (part, formData, config) => (part ? MERGE_SPEC_CELLS.filter(cell => {
    if (!String(part[cell.column] || '').trim()) return false;
    if (String(formData[cell.form] || '').trim()) return false;
    return mergeCellSelectable(cell, config);
}) : []);

const mergeRowReady = (part, formData, config) => mergeRowGaps(part, formData, config).length === 0;

// تفاوت توضیحات/فیلدهای تکمیلی (همان قاعدهٔ ۰.۱۷۹ برای پرسش یک‌باره هنگام ذخیره).
const mergeNotesDiffer = (part, formData) => {
    const clean = (value) => String(value || '').toLowerCase().replace(/\s+/g, '');
    return [[formData.part_description, part.part_description],
        ...['list5', 'list6', 'list7', 'list8', 'list9', 'list10'].map(k => [formData[k], part[k]])]
        .some(([a, b]) => clean(a) !== clean(b));
};

const MergeSuggestions = ({ candidates, hasMore, formData, currentConfig, globalConfig, onMerge }) => {
    if (!candidates || candidates.length === 0) return null;
    const rowsState = candidates.map(part => ({
        part,
        gaps: mergeRowGaps(part, formData, currentConfig),
        notesDiffer: mergeNotesDiffer(part, formData),
    }));
    const hasMergeOffer = rowsState.some(row => row.gaps.length === 0 && row.notesDiffer);
    const visible = rowsState.slice(0, MERGE_SUGGESTION_ROWS);
    const hiddenCount = rowsState.length - visible.length + (hasMore ? 1 : 0);
    const filledCount = MERGE_SPEC_CELLS.filter(cell => String(formData[cell.form] || '').trim()).length;
    const accent = hasMergeOffer ? 'text-yellow-400' : 'text-slate-300';

    return (
        <div data-testid="merge-suggestion-panel" className="bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-4 animate-in slide-in-from-top-2">
            <div className="flex flex-wrap items-center gap-2 mb-3 border-b border-yellow-500/10 pb-2 text-sm font-bold">
                <i data-lucide="layers" className={`w-4 h-4 ${accent}`}></i>
                <span className={accent}>{hasMergeOffer ? 'پیشنهاد ادغام' : 'قطعهٔ همنام پیدا شد'}</span>
                <span data-testid="merge-suggestion-count" className="text-[10px] bg-yellow-500/20 px-2 py-0.5 rounded-full text-yellow-300">{toPersianDigits(rowsState.length)}{hasMore ? '+' : ''} کاندید</span>
                <span data-testid="merge-suggestion-progress" className="text-[10px] text-gray-400 font-normal mr-auto">{toPersianDigits(filledCount)} از {toPersianDigits(MERGE_SPEC_CELLS.length)} مشخصهٔ فنی پر شده — با پر کردن هر خانه دقیق‌تر می‌شود</span>
            </div>
            <div className="grid gap-3 max-h-52 overflow-y-auto pr-1 custom-scroll">
                {visible.map(({ part, gaps, notesDiffer }) => {
                    const ready = gaps.length === 0;
                    const identical = ready && !notesDiffer;
                    return (
                        <div key={part.id} data-testid="merge-suggestion-row" className="bg-slate-900/50 p-3 rounded-xl border border-white/5 hover:border-yellow-500/30 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-1 h-full bg-yellow-500/30"></div>
                            <div className="flex justify-between items-start mb-2 pr-3 gap-2">
                                <div className="flex flex-col gap-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span dir="ltr" className="text-white font-bold text-sm inline-block">{part.val}</span>
                                        {part.package && <span className="text-[10px] text-gray-400 bg-white/5 px-1.5 rounded">{part.package}</span>}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                                        <span>کد اختصاصی:</span>
                                        <span dir="ltr" className="font-mono text-nexus-accent font-bold">{getPartCode(part, globalConfig)}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-[11px] text-gray-500">
                                        {part.type && <span className="text-blue-300 font-bold">{part.type}</span>}
                                        {part.watt && <span className="flex items-center gap-1"><i data-lucide="zap" className="w-3 h-3 text-yellow-500"></i>{part.watt}</span>}
                                        {part.tolerance && <span className="text-purple-400 font-bold">{part.tolerance}</span>}
                                        {part.storage_location && <span className="flex items-center gap-1.5"><i data-lucide="map-pin" className="w-3 h-3 text-orange-400"></i><span className="text-gray-300">{part.storage_location}</span></span>}
                                        <span className="flex items-center gap-1.5"><i data-lucide="store" className="w-3 h-3 text-blue-400"></i><span>{part.vendor_name || 'فروشنده نامشخص'}</span></span>
                                        {part.min_quantity != null && <span>حداقل: {toPersianDigits(part.min_quantity)}</span>}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1 shrink-0">
                                    <span className={`font-mono font-bold text-sm px-2 py-0.5 rounded-lg ${part.quantity < part.min_quantity ? 'bg-red-500/20 text-red-400' : 'text-emerald-400 bg-emerald-500/10'}`}>{toPersianDigits(part.quantity)} عدد</span>
                                    <span className="text-amber-500/60 text-[10px] font-mono ltr">{formatNumberWithCommas(part.toman_price)} T</span>
                                    {part.toman_price > 0 && part.usd_rate > 0 && <span dir="ltr" className="text-sky-400 text-[10px] font-mono">{formatEntryUsdPrice(Number(part.toman_price) / Number(part.usd_rate), globalConfig)}</span>}
                                </div>
                            </div>
                            {part.part_description && (
                                <div className="flex items-center gap-1.5 mt-1 pr-3 text-[11px]">
                                    <span className="text-gray-500 shrink-0">توضیحات:</span>
                                    <span title={part.part_description} className="text-gray-300 truncate min-w-0">{part.part_description}</span>
                                </div>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-white/5 pr-3">
                                <span className="text-[10px] text-gray-400">
                                    {identical ? 'عیناً یکسان — با ذخیره، موجودی همین قطعه زیاد می‌شود'
                                        : ready ? 'آمادهٔ ادغام'
                                            : `خانهٔ خالی در فرم: ${gaps.map(cell => cell.label).join('، ')}`}
                                </span>
                                <button type="button" data-merge-action disabled={!ready} onClick={() => onMerge(part)}
                                    title={ready ? 'انتخاب و ادغام' : 'برای ادغام، خانه‌های نام‌برده را پر کنید'}
                                    className={`px-3 py-1.5 rounded-lg transition text-xs font-bold flex items-center gap-2 ${ready ? 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500 hover:text-white' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}>
                                    <span>{ready ? 'انتخاب و ادغام' : 'کامل کردن مشخصات'}</span>
                                    <i data-lucide={ready ? 'check-circle-2' : 'lock'} className="w-3.5 h-3.5"></i>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
            {hiddenCount > 0 && (
                <div data-testid="merge-suggestion-more" className="mt-2 text-[11px] text-gray-400 text-center">
                    {toPersianDigits(hiddenCount)} مورد دیگر — با پر کردن خانه‌ها فهرست باریک‌تر می‌شود
                </div>
            )}
        </div>
    );
};

// اتصال اجزای صفحه به فضای جهانی
window.FilterPopup = FilterPopup;
window.ActiveFiltersBar = ActiveFiltersBar;
window.EntryCategoryFilter = EntryCategoryFilter;
window.EntryCategoryCell = EntryCategoryCell;
window.SummaryModal = SummaryModal;
window.SearchableDropdown = SearchableDropdown;
window.MergeSuggestions = MergeSuggestions;
window.MERGE_SPEC_CELLS = MERGE_SPEC_CELLS;
window.mergeRowReady = mergeRowReady;
window.mergeNotesDiffer = mergeNotesDiffer;
window.DYNAMIC_FIELDS_MAP = DYNAMIC_FIELDS_MAP;
window.createEmptyEntryForm = createEmptyEntryForm;
