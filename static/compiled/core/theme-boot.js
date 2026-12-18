// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/theme-boot.js
"use strict";

// ====================================================================================================
// نسخه: 0.113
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
  var THEMES = [{
    id: 'default',
    name: 'پیش‌فرض (آبی صنعتی)',
    swatches: ['#0f172a', '#6366f1', '#0ea5e9']
  }, {
    id: 'violet',
    name: 'بنفش مدرن',
    swatches: ['#1a1030', '#8b5cf6', '#a78bfa']
  }, {
    id: 'emerald',
    name: 'زمردی',
    swatches: ['#0a2a20', '#10b981', '#34d399']
  }, {
    id: 'rose',
    name: 'رز',
    swatches: ['#2b0d1a', '#f43f5e', '#fb7185']
  }, {
    id: 'amber',
    name: 'کهربایی',
    swatches: ['#2b1d08', '#f59e0b', '#fbbf24']
  }];
  function isValid(id) {
    return THEMES.some(function (t) {
      return t.id === id;
    });
  }

  // اعمال تم روی <html>: تم‌های غیرپیش‌فرض data-theme می‌گیرند؛ default یعنی حذف
  function apply(id) {
    if (id && id !== 'default') document.documentElement.setAttribute('data-theme', id);else document.documentElement.removeAttribute('data-theme');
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
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (e) {/* حالت خصوصی مرورگر */}
    apply(id);
    return true;
  }
  function boot() {
    apply(get());
  }
  window.HYTheme = {
    list: function list() {
      return THEMES.slice();
    },
    get: get,
    set: set,
    boot: boot
  };
  boot(); // اجرای فوری هنگام لود فایل در <head> (قبل از رندر صفحه)
})();
