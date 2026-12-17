// نسخه: 0.105
// موتور مستقل جستجوی قطعات؛ ترتیب ارزیابی در هر پرانتز از اولین شرط به بعد است.
(function (root) {
    'use strict';
    const fields = {
        name: p => p.val,
        code: (p, getCode) => getCode(p),
        category: p => p.type,
        package: p => p.package,
        location: p => p.storage_location,
        vendor: p => p.vendor_name,
        description: p => p.part_description,
        specs: p => [p.watt, p.tolerance, p.tech, p.list5, p.list6, p.list7, p.list8, p.list9, p.list10].filter(v => v != null).join(' ')
    };
    function normalize(value) {
        return String(value == null ? '' : value).toLowerCase()
            .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
            .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
            .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
            .replace(/\s+/g, ' ').trim();
    }
    function compile(tokens, getCode) {
        const fail = () => ({error: 'شرط‌ها یا پرانتزها کامل نیستند؛ جستجو را بررسی کنید.', matches: () => false});
        if (!Array.isArray(tokens) || tokens.length > 200) return fail();
        if (!tokens.length) return {error: null, matches: () => true};
        let index = 0;
        function atom(depth) {
            if (depth > 30 || index >= tokens.length) throw new Error('invalid');
            const token = tokens[index++];
            if (token.type === '(') {
                const inner = expression(depth + 1);
                if (!tokens[index] || tokens[index++].type !== ')') throw new Error('parenthesis');
                return inner;
            }
            if (token.type !== 'condition' || !Object.prototype.hasOwnProperty.call(fields, token.field)) throw new Error('field');
            const term = normalize(token.value);
            if (!term) throw new Error('empty');
            return p => normalize(fields[token.field](p, getCode)).includes(term);
        }
        function expression(depth) {
            let left = atom(depth);
            while (index < tokens.length && tokens[index].type !== ')') {
                const op = tokens[index++].type;
                if (op !== 'AND' && op !== 'OR') throw new Error('operator');
                const right = atom(depth), previous = left;
                left = op === 'AND' ? p => previous(p) && right(p) : p => previous(p) || right(p);
            }
            return left;
        }
        try {
            const predicate = expression(0);
            if (index !== tokens.length) return fail();
            return {error: null, matches: predicate};
        } catch (_) { return fail(); }
    }
    root.EntrySearchEngine = {compile, normalize};
})(window);
