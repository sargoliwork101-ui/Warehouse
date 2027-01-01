// ====================================================================================================
// نسخه: 0.2.19
// فایل: core/spec-line.jsx
//
// توضیحات کلی ماژول:
// یک «خط مشخصات» مشترک برای همهٔ جاهایی که مشخصات یک قطعه نمایش داده می‌شود
// (ردیف‌های ورود، جدول کسری انبار، ردیف‌های BOM، سبد و کارت‌های برداشت).
//   • خواستهٔ صاحب پروژه: آیکون همهٔ لیست‌ها باید کنار مقدار خودش دیده شود، نه فقط چند تا؛
//     این کامپوننت همان ۱۲ لیست (واحد، پارامتر، تولرانس، پکیج، تکنولوژی، فیلد ۵ تا ۱۰ و آدرس)
//     را با آیکون همان لیست رندر می‌کند.
//   • آیکون از `IconCatalog.listIcon(config دسته, نام لیست)` می‌آید؛ پس انتخاب کاربر در
//     «مدیریت لیست‌ها» در همهٔ صفحه‌ها یکسان دیده می‌شود.
//   • آیکون با `<window.IconSvg>` رسم می‌شود (نه `data-lucide`) تا با رندر مجدد React
//     خطای removeChild نسخهٔ ۰.۱۰۵ پیش نیاید.
// ====================================================================================================

// مقدار یک ردیف؛ بعضی نماها (مثل جدول کسری) نام کلید کوتاه `pkg` دارند.
const specValue = (item, key) => {
    const raw = item[key] !== undefined && item[key] !== null ? item[key] : (key === 'package' ? item.pkg : null);
    return raw === undefined || raw === null || String(raw).trim() === '' ? '' : String(raw);
};

// هر ردیف: [کلید لیست در تنظیمات، کلید مقدار در شیء قطعه، رنگ متن]
const SPEC_ROWS = [
    ['packages', 'package', 'text-sky-300'],
    ['paramOptions', 'watt', 'text-amber-400'],
    ['tolerances', 'tolerance', 'text-purple-400'],
    ['techs', 'tech', 'text-gray-400'],
    ['list5', 'list5', 'text-teal-300'],
    ['list6', 'list6', 'text-teal-300'],
    ['list7', 'list7', 'text-teal-300'],
    ['list8', 'list8', 'text-teal-300'],
    ['list9', 'list9', 'text-teal-300'],
    ['list10', 'list10', 'text-teal-300'],
    ['locations', 'storage_location', 'text-orange-300'],
];

// [تگ: خط مشخصات]
// variant='inline'  → متن کوچک بدون کادر (ردیف ورود، کارت‌های برداشت)
// variant='badges'  → نشان‌های کوچک با پس‌زمینه (BOM و جدول‌های انبار)
window.SpecLine = ({ item, config = null, variant = 'inline', showType = false, className = '', testId }) => {
    if (!item) return null;
    const catalog = window.IconCatalog;
    const typeConfig = config && item.type ? config[item.type] : null;
    const iconOf = (list) => (catalog ? catalog.listIcon(typeConfig, list) : 'tag');

    const parts = SPEC_ROWS
        .map(([list, key, tone]) => ({ list, value: specValue(item, key), icon: iconOf(list), tone }))
        .filter(part => part.value !== '');

    const typePart = showType && item.type
        ? { list: 'category', value: String(item.type), icon: catalog ? catalog.categoryIcon(config, item.type) : 'box', tone: 'text-blue-300' }
        : null;
    const all = (typePart ? [typePart] : []).concat(parts);
    if (!all.length) return null;

    const chip = variant === 'badges';
    return (
        <div data-testid={testId} data-spec-line={variant} className={className || (chip ? 'flex flex-wrap gap-1 mt-1' : 'flex flex-wrap gap-2 text-[11px] text-gray-400 items-center')}>
            {all.map(part => (
                <span
                    key={part.list}
                    data-spec-list={part.list}
                    title={part.value}
                    className={chip
                        ? `inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-white/10 bg-white/5 text-[10px] font-bold ${part.tone}`
                        : `flex items-center gap-1 ${part.tone}`}
                >
                    {/* [۰.۲.۱۹] آیکون‌ها ۱۲→۱۴ پیکسل (+۱۷٪) و نشان‌های کادردار ۱۰→۱۲ (+۲۰٪) درشت شدند */}
                    <window.IconSvg name={part.icon} className={chip ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
                    <span className="truncate max-w-[110px]">{part.value}</span>
                </span>
            ))}
        </div>
    );
};

// برای چاپ و گزارش‌های HTML: همان مقدارها با آیکون به شکل رشتهٔ SVG
window.specEntries = (item, config) => {
    if (!item) return [];
    const catalog = window.IconCatalog;
    const typeConfig = config && item.type ? config[item.type] : null;
    const rows = SPEC_ROWS
        .map(([list, key]) => ({ list, value: specValue(item, key), icon: catalog ? catalog.listIcon(typeConfig, list) : '' }))
        .filter(row => row.value !== '');
    if (item.type) rows.unshift({ list: 'category', value: String(item.type), icon: catalog ? catalog.categoryIcon(config, item.type) : '' });
    return rows;
};

// چاپ: همان مقدارها با آیکون SVG (برای حواله/BOM/گزارش کسری) + فرار از کاراکترهای خطرناک
window.specPrintText = (item, config) => {
    const esc = (text) => String(text === null || text === undefined ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    return (window.specEntries(item, config) || []).map(entry => {
        const icon = entry.icon && window.IconCatalog && window.IconCatalog.svgMarkup
            ? window.IconCatalog.svgMarkup(entry.icon, 12) + ' ' : '';
        return icon + esc(entry.value);
    }).join(' | ');
};

window.SPEC_ROWS = SPEC_ROWS;
