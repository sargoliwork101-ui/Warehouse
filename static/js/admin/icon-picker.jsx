// ====================================================================================================
// نسخه: 0.2.11
// فایل: admin/icon-picker.jsx
//
// توضیحات کلی ماژول:
// «انتخاب آیکون» برای دسته‌ها و برای هر لیست داخل هر دسته (خواستهٔ صاحب پروژه: آیکون فقط برای
// دسته‌ها کافی نیست؛ هر لیستی که کاربر فعال می‌کند باید آیکون خودش را داشته باشد).
//   • فهرست آیکون‌ها از `core/icon-catalog.js` می‌آید (۲۶۷ آیکون آفلاین با کلیدواژهٔ فارسی).
//   • آیکون‌ها با `<window.IconSvg>` به شکل SVG واقعی رندر می‌شوند، نه با `data-lucide`؛
//     دلیل: لوکال تگ `<i>` را با `<svg>` جایگزین می‌کند و React هنگام رندر مجدد
//     (تغییر جستجو یا انتخاب) با خطای removeChild می‌شکست (همان اشکال ۰.۱۰۵).
//   • خودِ این فایل هیچ درخواست شبکه‌ای ندارد؛ انتخاب فقط در state صفحهٔ مدیریت می‌نشیند و
//     با دکمهٔ «ذخیرهٔ تنظیمات» همان‌جا در `fields[list].icon` یا `icon` دسته ذخیره می‌شود.
// ====================================================================================================

// ----------------------------------------------------------------------------------------------------
// [تگ: آیکون SVG]
// تبدیل دادهٔ آیکون لوکال (`[[tag, attrs], …]`) به یک عنصر React — بدون دست‌کاری DOM توسط لوکال.
// ----------------------------------------------------------------------------------------------------
const iconLookup = {};

const kebab = (name) => name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const findIconNode = (name) => {
    const library = (window.lucide && window.lucide.icons) || null;
    if (!library || !name) return null;
    if (!Object.keys(iconLookup).length) {
        Object.keys(library).forEach(key => {
            iconLookup[kebab(key)] = key;
            iconLookup[key.toLowerCase()] = key;
        });
    }
    const key = iconLookup[kebab(String(name))] || iconLookup[String(name).toLowerCase()];
    return key ? library[key] : null;
};

window.IconSvg = ({ name, className = 'w-4 h-4' }) => {
    const node = findIconNode(name);
    if (!node) return <span className={className} aria-hidden="true"></span>;
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            data-icon-name={name}
        >
            {node.map(([tag, attrs], index) => React.createElement(tag, { key: index, ...attrs }))}
        </svg>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: پنجرهٔ انتخاب آیکون]
// جستجو روی نام انگلیسی و کلیدواژه‌های فارسی؛ کلیک روی هر آیکون همان لحظه انتخاب می‌شود.
// ----------------------------------------------------------------------------------------------------
window.IconPicker = ({ open, title = 'انتخاب آیکون', hint = '', current = '', onSelect, onClose }) => {
    const { useState, useEffect, useMemo, useRef } = React;
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);

    useEffect(() => { if (open) setQuery(''); }, [open]);
    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => { if (inputRef.current) inputRef.current.focus(); }, 40);
        const onKey = (event) => { if (event.key === 'Escape' && onClose) onClose(); };
        document.addEventListener('keydown', onKey);
        return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); };
    }, [open, onClose]);

    const catalog = window.IconCatalog;
    const items = useMemo(() => (catalog ? catalog.search(query) : []), [query]);
    if (!open || !catalog) return null;

    return (
        <div
            data-icon-picker
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                className="glass-panel w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/10 bg-white/[0.02]">
                    <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <window.IconSvg name={current || 'box'} className="w-5 h-5 text-nexus-accent" />
                            {title}
                        </h3>
                        {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="بستن پنجرهٔ انتخاب آیکون"
                        className="text-gray-400 hover:text-white text-lg leading-none px-2"
                    >×</button>
                </div>

                <div className="px-5 py-3 border-b border-white/10 space-y-2">
                    <input
                        ref={inputRef}
                        data-icon-search
                        className="nexus-input w-full px-3 py-2 text-sm"
                        placeholder="جستجو: مثلاً مقاومت، ولتاژ، وزن، بسته، قفل…"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>{items.length} آیکون از {catalog.total}</span>
                        <span>آیکون فعلی: <span className="font-mono text-nexus-accent">{current || '—'}</span></span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scroll px-5 py-4">
                    {items.length === 0 && (
                        <p className="text-sm text-gray-400 text-center py-10">آیکونی با این عبارت پیدا نشد؛ واژهٔ دیگری بنویسید.</p>
                    )}
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                        {items.map(item => {
                            const selected = item.name === current;
                            return (
                                <button
                                    key={item.name}
                                    type="button"
                                    data-icon-option={item.name}
                                    title={`${item.name} — ${item.keywords}`}
                                    onClick={() => onSelect && onSelect(item.name)}
                                    className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl border transition ${selected
                                        ? 'bg-nexus-primary/25 border-nexus-primary text-white shadow-lg'
                                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
                                >
                                    <window.IconSvg name={item.name} className="w-5 h-5" />
                                    <span className="text-[9px] leading-none truncate w-full text-center px-0.5">
                                        {item.keywords.split(' ')[0]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="px-5 py-3 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-3">
                    <p className="text-[11px] text-gray-400">انتخاب هر آیکون همان لحظه اعمال می‌شود؛ برای ثبت دائمی، دکمهٔ «ذخیرهٔ تنظیمات» این صفحه را بزنید.</p>
                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 px-4 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold"
                    >بستن</button>
                </div>
            </div>
        </div>
    );
};
