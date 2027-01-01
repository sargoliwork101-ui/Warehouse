// ====================================================================================================
// نسخه: 0.2.19
// فایل: core/icon-svg.jsx
//
// توضیحات کلی ماژول:
// رندر مشترک آیکون برای همهٔ صفحه‌ها (خواستهٔ صاحب پروژه: آیکون‌هایی که انتخاب می‌شوند باید
// «در برنامه دیده شوند»، نه فقط در پنجرهٔ انتخاب).
//   • `<window.IconSvg name="zap" />` دادهٔ آیکون لوکال را به SVG واقعی تبدیل می‌کند.
//   • چرا `data-lucide` نه؟ لوکال تگ `<i>` را با `<svg>` جایگزین می‌کند و React هنگام رندر
//     مجدد همان گره با خطای removeChild می‌شکند (اشکال ۰.۱۰۵)؛ اینجا هیچ دست‌کاری DOM نمی‌شود.
//   • این فایل هیچ درخواست شبکه‌ای ندارد و پیش از همهٔ صفحه‌ها بارگذاری می‌شود.
// ====================================================================================================

const iconSvgLookup = {};

const iconSvgKebab = (name) => String(name || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const iconSvgFind = (name) => {
    // [۰.۲.۱۵] نمادهای خطی الکترونیک (core/icon-symbols.js) بر کتابخانهٔ عمومی مقدم‌اند
    const symbols = window.IconSymbols || null;
    if (symbols && name && symbols[name]) return symbols[name];
    const library = (window.lucide && window.lucide.icons) || null;
    if (!library || !name) return null;
    if (!Object.keys(iconSvgLookup).length) {
        Object.keys(library).forEach(key => {
            iconSvgLookup[iconSvgKebab(key)] = key;
            iconSvgLookup[String(key).toLowerCase()] = key;
        });
    }
    const key = iconSvgLookup[iconSvgKebab(name)] || iconSvgLookup[String(name).toLowerCase()];
    return key ? library[key] : null;
};

window.IconSvg = ({ name, className = 'w-4 h-4' }) => {
    const node = iconSvgFind(name);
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
