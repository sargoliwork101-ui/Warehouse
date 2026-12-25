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
const ActiveFiltersBar = ({ codeFilter, specConditions, onClearCode, onRemoveSpec }) => {
    const hasCode = codeFilter && codeFilter.trim() !== '';
    const activeSpecs = specConditions.filter(c => c.value && c.value.trim() !== '');

    if (!hasCode && activeSpecs.length === 0) return null;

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

const SearchableDropdown = ({ label, value, options, onChange, disabled, placeholder, error }) => {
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
            <label className={`block text-[10px] font-bold mb-1 pr-1 ${error ? 'text-red-400' : 'text-gray-500'}`}>{label}</label>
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
                                className="px-3 py-2 text-sm text-gray-300 hover:bg-nexus-primary/20 hover:text-white cursor-pointer transition-colors border-b border-white/5 last:border-0 font-mono"
                            >
                                {item}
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

// اتصال اجزای صفحه به فضای جهانی
window.FilterPopup = FilterPopup;
window.ActiveFiltersBar = ActiveFiltersBar;
window.SummaryModal = SummaryModal;
window.SearchableDropdown = SearchableDropdown;
window.DYNAMIC_FIELDS_MAP = DYNAMIC_FIELDS_MAP;
window.createEmptyEntryForm = createEmptyEntryForm;
