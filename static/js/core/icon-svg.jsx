// ====================================================================================================
// نسخه: 0.2.31
// فایل: core/icon-svg.jsx
// رندر مشترک آیکون برای همهٔ صفحه‌ها؛ آیکون سفارشی فقط از shape پاک‌شدهٔ سرور خوانده می‌شود.
// ====================================================================================================

const iconSvgLookup = {};

const iconSvgKebab = (name) => String(name || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const iconSvgFind = (name) => {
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

const customIconShapeNode = (node, index) => {
    const children = (node.children || []).map(customIconShapeNode);
    return React.createElement(node.tag, { key: index, ...node.attrs }, children);
};

window.IconSvg = ({ name, className = 'w-4 h-4' }) => {
    const [, setCustomIconRevision] = React.useState(0);
    React.useEffect(() => {
        const custom = window.CustomIcons;
        if (!name || String(name).indexOf('custom:') !== 0 || !custom || !custom.subscribe) return undefined;
        return custom.subscribe(() => setCustomIconRevision(revision => revision + 1));
    }, [name]);

    const custom = window.CustomIcons;
    const shape = custom && name ? custom.shapeFor(name) : null;
    if (shape) {
        return (
            <svg
                viewBox={shape.viewBox}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={className}
                aria-hidden="true"
                data-icon-name={name}
                data-custom-icon="true"
            >
                {shape.nodes.map(customIconShapeNode)}
            </svg>
        );
    }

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
