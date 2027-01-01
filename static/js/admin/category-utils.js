// ابزارهای خالص دسته‌ها؛ برای رعایت سقف ۵۰۰ خط از logic.js جدا شده‌اند.
window.AdminCategoryUtils = {
    nextCategoryPrefix(name, config, externalConfig) {
        const used = new Set();
        [config, externalConfig || {}].forEach(group => {
            Object.values(group || {}).forEach(settings => {
                const prefix = String(settings?.prefix || '').trim().toUpperCase();
                if (prefix) used.add(prefix);
            });
        });
        const base = String(name || '').replace(/[\s\-.]+/g, '').toUpperCase().substring(0, 3);
        if (base.length === 3 && !used.has(base)) return base;
        for (let index = 1; index < 1000; index += 1) {
            const candidate = `P${String(index).padStart(2, '0')}`.substring(0, 3);
            if (!used.has(candidate)) return candidate;
        }
        return '';
    },

    prefixConflict(nextConfig, selectedType, prefix, externalConfig) {
        const normalized = String(prefix || '').trim().toUpperCase();
        if (!normalized) return '';
        const conflictIn = (group, skipCategory = '') => {
            for (const [category, settings] of Object.entries(group || {})) {
                if (category === skipCategory) continue;
                const other = String(settings?.prefix || '').trim().toUpperCase();
                if (other && other === normalized) {
                    return `پیشوند «${normalized}» برای دستهٔ «${category}» هم استفاده شده است؛ کد قطعه و پروژه در تمام انبار یکتا است.`;
                }
            }
            return '';
        };
        return conflictIn(nextConfig, selectedType) || conflictIn(externalConfig);
    },
};
