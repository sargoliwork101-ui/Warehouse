// ====================================================================================================
// نسخه: 0.2.24
// آیکون‌های SVG سفارشی؛ دادهٔ سرور فقط از طریق shape پاک‌شده برای React و چاپ استفاده می‌شود.
// ====================================================================================================
window.CustomIcons = (() => {
    let items = [];
    let loaded = false;
    let loading = null;
    let admin = false;
    const listeners = new Set();
    const ID = /^[a-f0-9]{32}$/;
    const REF = /^custom:([a-f0-9]{32})$/;
    const TAGS = {
        g: [], path: ['d'], rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
        circle: ['cx', 'cy', 'r'], ellipse: ['cx', 'cy', 'rx', 'ry'],
        line: ['x1', 'y1', 'x2', 'y2'], polyline: ['points'], polygon: ['points'],
    };
    const COMMON = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
        'stroke-opacity', 'fill-opacity', 'opacity', 'transform', 'vector-effect',
        'shape-rendering', 'color'];
    const DANGEROUS = /(?:javascript\s*:|vbscript\s*:|data\s*:|https?\s*:|ftp\s*:|file\s*:|url\s*\(|@import|expression\s*\(|\/\/|\\\\|<|>)/i;

    const changed = () => listeners.forEach(listener => {
        try { listener(); } catch (error) { console.error('Custom icon listener:', error); }
    });
    const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };
    const validRef = (name) => typeof name === 'string' && REF.test(name);
    const get = (name) => validRef(name) ? items.find(item => item.name === name) || null : null;
    const exists = (name) => !!get(name);

    // حتی اگر دادهٔ DB یا global دست‌کاری شده باشد، رندر فقط allowlist همین‌جا را می‌پذیرد.
    const safeShape = (shape) => {
        if (!shape || typeof shape.viewBox !== 'string' || !Array.isArray(shape.nodes)
            || !shape.nodes.length || shape.nodes.length > 500) return null;
        const viewParts = shape.viewBox.replace(/,/g, ' ').trim().split(/\s+/);
        if (viewParts.length !== 4 || !viewParts.every(part => Number.isFinite(Number(part)))
            || Number(viewParts[2]) <= 0 || Number(viewParts[3]) <= 0) return null;
        const cleanNode = (node, depth) => {
            if (!node || depth > 32 || !Object.prototype.hasOwnProperty.call(TAGS, node.tag)
                || !node.attrs || typeof node.attrs !== 'object'
                || (node.children != null && !Array.isArray(node.children))) return null;
            const attrs = {};
            const allowed = COMMON.concat(TAGS[node.tag]);
            for (const [key, value] of Object.entries(node.attrs)) {
                if (!allowed.includes(key) || typeof value !== 'string' || value.length > 4096 || DANGEROUS.test(value)) return null;
                attrs[key] = value;
            }
            const children = [];
            for (const child of node.children || []) {
                const clean = cleanNode(child, depth + 1);
                if (!clean) return null;
                children.push(clean);
            }
            return { tag: node.tag, attrs, children };
        };
        const nodes = [];
        for (const node of shape.nodes) {
            const clean = cleanNode(node, 1);
            if (!clean) return null;
            nodes.push(clean);
        }
        return { viewBox: viewParts.join(' '), nodes };
    };

    const validItem = (item) => item && typeof item.id === 'string' && ID.test(item.id)
        && item.name === `custom:${item.id}` && typeof item.label === 'string'
        && !!safeShape(item.shape);
    const replaceItems = (next) => {
        items = (Array.isArray(next) ? next : []).filter(validItem);
        loaded = true;
        changed();
    };

    const load = () => {
        if (loading) return loading;
        loading = fetchAPI('/icons').then(result => {
            if (result.ok && Array.isArray(result.data)) replaceItems(result.data);
            else if (result.ok && result.data && Array.isArray(result.data.icons)) replaceItems(result.data.icons);
            return result;
        }).catch(error => {
            console.error('Custom icons load:', error);
            return { ok: false, data: { error: 'بارگذاری آیکون‌های سفارشی ممکن نشد.' }, status: 0 };
        }).finally(() => { loading = null; });
        return loading;
    };

    const activate = (user) => {
        admin = !!user && user.role === 'admin';
        if (!user) {
            items = [];
            loaded = false;
            changed();
            return Promise.resolve({ ok: true, data: [] });
        }
        return load();
    };

    const responseData = async (response) => {
        let data = null;
        try { data = await response.json(); } catch (error) { data = { error: 'پاسخ سرور JSON نیست.' }; }
        if (response.status === 401 && typeof window.__onAuthExpired === 'function') {
            try { sessionStorage.removeItem(AUTH_TOKEN_KEY); } catch (error) { /* مرورگر بدون storage */ }
            window.__onAuthExpired();
        }
        return { ok: response.ok, data, status: response.status };
    };

    const upload = async (file) => {
        if (!admin || !file) return { ok: false, status: 403, data: { error: 'مدیریت آیکون فقط برای ادمین است.' } };
        const body = new FormData();
        body.append('file', file);
        try {
            const response = await fetch('/api/icons/upload', {
                method: 'POST', headers: authHeaderOnly(), body,
            });
            const result = await responseData(response);
            if (result.ok && result.data && result.data.icon) {
                const icon = result.data.icon;
                if (validItem(icon)) replaceItems([icon].concat(items.filter(item => item.id !== icon.id)));
            }
            if (result.ok) await load();
            return result;
        } catch (error) {
            return { ok: false, status: 0, data: { error: 'آپلود آیکون انجام نشد.' } };
        }
    };

    const remove = async (id) => {
        if (!admin || !ID.test(String(id || ''))) return { ok: false, status: 403, data: { error: 'حذف آیکون فقط برای ادمین است.' } };
        try {
            const result = await fetchAPI(`/icons/${encodeURIComponent(id)}`, { method: 'DELETE' });
            if (result.ok) replaceItems(items.filter(item => item.id !== id));
            return result;
        } catch (error) {
            return { ok: false, status: 0, data: { error: 'حذف آیکون انجام نشد.' } };
        }
    };

    const escapeXml = (value) => String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
    })[char]);
    const attributes = (attrs) => Object.entries(attrs || {})
        .map(([key, value]) => ` ${key}="${escapeXml(value)}"`).join('');
    const shapeMarkup = (shape, size = 14) => {
        const safe = safeShape(shape);
        if (!safe) return '';
        const pixels = Math.max(1, Math.min(256, Number(size) || 14));
        const draw = (node) => `<${node.tag}${attributes(node.attrs)}>${(node.children || []).map(draw).join('')}</${node.tag}>`;
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="${escapeXml(safe.viewBox)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px">${safe.nodes.map(draw).join('')}</svg>`;
    };
    const svgMarkup = (name, size = 14) => {
        const icon = get(name);
        return icon ? shapeMarkup(icon.shape, size) : '';
    };
    const pickerItems = () => items.map(item => ({
        id: item.id, name: item.name, label: item.label, custom: true,
        keywords: `${item.label} آیکون سفارشی SVG`,
    }));

    return {
        load, activate, setUser: activate, upload, remove, subscribe,
        get, exists, shapeFor: (name) => { const icon = get(name); return icon ? safeShape(icon.shape) : null; },
        svgMarkup, shapeMarkup, pickerItems, isAdmin: () => admin,
        get items() { return items.slice(); }, get loaded() { return loaded; },
    };
})();
