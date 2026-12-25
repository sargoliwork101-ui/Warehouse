// ====================================================================================================
// نسخه: 0.131
// فایل: core/print-profile.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// خواندن و اعتبارسنجی «پروفایل چاپ» از نوع فایلJSON روی سیستم کاربر.
// اعتبارسنجی قبل از اعمال انجام می‌شود؛ فایل نامعتبر هیچ تغییری در پیش‌نمایش نمی‌دهد.
// منطق مشترک است تا در همه گزارش‌ها یکسان اجرا شود (قانون ۴).
// ====================================================================================================
(function () {
    'use strict';
    const REPORT_NAMES = ['bom', 'purchase', 'inventory', 'withdraw', 'entry'];
    const MAX_FILE_BYTES = 64 * 1024;
    const MAX_TITLE_LENGTH = 60;
    const MAX_HIDDEN = 30;
    const MAX_WIDTH_KEYS = 60;
    const MIN_WIDTH = 2;
    const MAX_WIDTH = 100;
    const ARRAY_LIKE = ['[object Array]', '[object Object]'];

    // خروجی باید در HTML escape شود؛ نام پروفایل از فایل کاربر می‌آید.
    const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const fail = message => { throw new Error(message); };

    const isNumber = value => typeof value === 'number' && Number.isFinite(value);

    function cleanReport(name, value) {
        if (REPORT_NAMES.indexOf(name) === -1) fail('گزارش ناشناخته در پروفایل: ' + name);
        if (!ARRAY_LIKE.includes(Object.prototype.toString.call(value))) fail('تنظیمات گزارش نامعتبر است.');
        const keys = Object.keys(value);
        if (keys.some(key => key !== 'hidden' && key !== 'widths')) fail('کلید ناشناخته در پروفایل.');
        const cleaned = {};
        if (Object.prototype.hasOwnProperty.call(value, 'hidden')) {
            if (!Array.isArray(value.hidden) || value.hidden.length > MAX_HIDDEN) fail('فهرست ستون‌های پنهان نامعتبر است.');
            cleaned.hidden = [];
            value.hidden.forEach(item => {
                if (typeof item !== 'string' || !item.trim() || item.length > MAX_TITLE_LENGTH) fail('نام ستون در پروفایل نامعتبر است.');
                if (!cleaned.hidden.includes(item.trim())) cleaned.hidden.push(item.trim());
            });
        }
        if (Object.prototype.hasOwnProperty.call(value, 'widths')) {
            if (!ARRAY_LIKE.includes(Object.prototype.toString.call(value.widths))) fail('فهرست عرض ستون‌ها نامعتبر است.');
            const entries = Object.keys(value.widths);
            if (entries.length > MAX_WIDTH_KEYS) fail('تعداد عرض‌ها بیش از حد مجاز است.');
            cleaned.widths = {};
            entries.forEach(key => {
                const width = value.widths[key];
                if (!key.trim() || key.length > MAX_TITLE_LENGTH) fail('نام ستون در پروفایل نامعتبر است.');
                if (!isNumber(width) || width < MIN_WIDTH || width > MAX_WIDTH) fail('عرض ستون در پروفایل نامعتبر است.');
                cleaned.widths[key.trim()] = width;
            });
        }
        return cleaned;
    }

    // اعتبارسنجی کامل پروفایل؛ خروجی فقط کلیدهای شناخته‌شده و مقادیر سالم را دارد.
    function validateProfile(payload) {
        const parsed = typeof payload === 'string' ? (() => {
            try { return JSON.parse(payload); } catch (_) { return fail('فایل پروفایل JSON معتبر نیست.'); }
        })() : payload;
        if (!ARRAY_LIKE.includes(Object.prototype.toString.call(parsed))) fail('ساختار پروفایل نامعتبر است.');
        const keys = Object.keys(parsed);
        if (keys.some(key => key !== 'reports' && key !== 'title')) fail('کلید ناشناخته در پروفایل.');
        const profile = {};
        if (typeof parsed.title === 'string' && parsed.title.trim()) {
            if (parsed.title.length > MAX_TITLE_LENGTH) fail('نام پروفایل بیش از حد طولانی است.');
            profile.title = parsed.title.trim();
        }
        if (Object.prototype.hasOwnProperty.call(parsed, 'reports')) {
            if (!ARRAY_LIKE.includes(Object.prototype.toString.call(parsed.reports))) fail('بخش گزارش‌های پروفایل نامعتبر است.');
            profile.reports = {};
            Object.keys(parsed.reports).forEach(name => { profile.reports[name] = cleanReport(name, parsed.reports[name]); });
        }
        return profile;
    }

    // خواندن فایل انتخابی کاربر با سقف حجم؛ هیچ محتوایی اجرا نمی‌شود، فقط JSON.parse.
    function readProfileFile(file) {
        return new Promise((resolve, reject) => {
            if (!file || typeof file.size !== 'number') { reject(new Error('فایلی انتخاب نشده است.')); return; }
            if (file.size > MAX_FILE_BYTES) { reject(new Error('حجم فایل پروفایل بیش از حد مجاز است.')); return; }
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('خواندن فایل پروفایل ممکن نشد.'));
            reader.onload = () => {
                try { resolve(validateProfile(String(reader.result || ''))); }
                catch (error) { reject(error); }
            };
            reader.readAsText(file, 'utf-8');
        });
    }

    // چاپ بدون پنجرهٔ جدید: در WebView2 مقدار window.open('', '_blank') به برنامهٔ خارجی
    // سپرده می‌شود و برای about:blank خطای «Get an app to open this 'about' link» می‌دهد.
    // iframe مخفی داخل همان پنجرهٔ برنامه بعد از load و آماده‌شدن فونت‌ها چاپ می‌شود.
    window.printHtmlDocument = htmlContent => {
        const frame = document.createElement('iframe');
        frame.setAttribute('aria-hidden', 'true');
        frame.style.cssText = 'position:fixed;top:0;left:-10000px;width:800px;height:600px;border:0;visibility:hidden';
        document.body.appendChild(frame);
        const cleanup = () => { try { frame.remove(); } catch (_) {} };
        const startPrint = () => {
            try {
                frame.contentWindow.focus();
                frame.contentWindow.print();
            } catch (error) {
                console.error('چاپ سند انجام نشد', error);
            }
            setTimeout(cleanup, 1000);
        };
        frame.addEventListener('load', () => {
            const ready = frame.contentWindow.document.fonts ? frame.contentWindow.document.fonts.ready : Promise.resolve();
            Promise.resolve(ready).then(startPrint, startPrint);
        }, {once: true});
        const doc = frame.contentWindow.document;
        doc.open();
        doc.write(String(htmlContent));
        doc.close();
        return true;
    };

    window.PrintProfile = { REPORT_NAMES, MAX_FILE_BYTES, validateProfile, readProfileFile, escape };
})();
