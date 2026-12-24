// ====================================================================================================
// نسخه: 0.131
// فایل: core/theme-boot.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// سیستم چندتمی (Themes) برنامه — انتخاب، ذخیره و اعمال تم ظاهری.
//   - ذخیره‌سازی: فقط محلی در localStorage با کلید «hy-theme» (بدون سرور و بدون
//     وابستگی به حساب کاربری؛ هر رایانه تم خودش را نگه می‌دارد).
//   - اعمال: ویژگی data-theme روی <html>؛ فایل static/themes.css فقط با این
//     ویژگی فعال می‌شود. تم پیش‌فرض (default) یعنی حذف ویژگی = ظاهر فعلی عیناً.
//   - زمان اجرا: این فایل معمولی (بدون JSX) است و باید در <head> و قبل از رندر
//     لود شود تا هنگام باز شدن برنامه پرش بصری (Flash) پیش نیاید.
//
// نکته: بدون data-theme هیچ حکمی از themes.css اجرا نمی‌شود؛ پس ظاهر پیش‌فرض
// در برابر این ماژول کاملاً بی‌اثر و حفظ‌شده است.
// ====================================================================================================
(function () {
    'use strict';

    var STORAGE_KEY = 'hy-theme';

    // فهرست رسمی تم‌ها: شناسه، نام فارسی و سه نمونه رنگ برای نمایش در کارت انتخاب
    var THEMES = [
        { id: 'default', name: 'پیش‌فرض (آبی صنعتی)', swatches: ['#0f172a', '#6366f1', '#0ea5e9'] },
        { id: 'violet', name: 'بنفش مدرن', swatches: ['#1a1030', '#8b5cf6', '#a78bfa'] },
        { id: 'emerald', name: 'زمردی', swatches: ['#0a2a20', '#10b981', '#34d399'] },
        { id: 'rose', name: 'رز', swatches: ['#2b0d1a', '#f43f5e', '#fb7185'] },
        { id: 'amber', name: 'کهربایی', swatches: ['#2b1d08', '#f59e0b', '#fbbf24'] }
    ];

    function isValid(id) {
        return THEMES.some(function (t) { return t.id === id; });
    }

    // اعمال تم روی <html>: تم‌های غیرپیش‌فرض data-theme می‌گیرند؛ default یعنی حذف
    function apply(id) {
        if (id && id !== 'default') document.documentElement.setAttribute('data-theme', id);
        else document.documentElement.removeAttribute('data-theme');
    }

    function get() {
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            return isValid(saved) ? saved : 'default';
        } catch (e) {
            return 'default'; // localStorage در دسترس نیست → پیش‌فرض
        }
    }

    function set(id) {
        if (!isValid(id)) return false;
        try { localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* حالت خصوصی مرورگر */ }
        apply(id);
        return true;
    }

    function boot() { apply(get()); }

    window.HYTheme = {
        list: function () { return THEMES.slice(); },
        get: get,
        set: set,
        boot: boot
    };

    boot(); // اجرای فوری هنگام لود فایل در <head> (قبل از رندر صفحه)

    // مقیاس نمایش و ابعاد (Display Scale) — ذخیره محلی در localStorage برای هر مانیتور
    var SCALE_KEY = 'hy-display-scale';
    function clampScale(val) {
        var n = parseInt(val, 10);
        if (isNaN(n)) return 100;
        if (n < 70) return 70;
        if (n > 140) return 140;
        return n;
    }
    function applyScale(pct) {
        var s = clampScale(pct);
        if (s === 100) document.documentElement.style.zoom = '';
        else document.documentElement.style.zoom = s + '%';
    }
    function getScale() {
        try { return clampScale(localStorage.getItem(SCALE_KEY) || '100'); }
        catch (e) { return 100; }
    }
    function setScale(pct) {
        var s = clampScale(pct);
        try { localStorage.setItem(SCALE_KEY, String(s)); } catch (e) {}
        applyScale(s);
        return s;
    }
    window.HYDisplayScale = { get: getScale, set: setScale, reset: function () { return setScale(100); } };
    applyScale(getScale());
})();
