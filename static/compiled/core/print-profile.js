// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/print-profile.js
"use strict";

// ====================================================================================================
// نسخه: 0.113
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

  var REPORT_NAMES = ['bom', 'purchase', 'inventory', 'withdraw', 'entry'];
  var MAX_FILE_BYTES = 64 * 1024;
  var MAX_TITLE_LENGTH = 60;
  var MAX_HIDDEN = 30;
  var MAX_WIDTH_KEYS = 60;
  var MIN_WIDTH = 2;
  var MAX_WIDTH = 100;
  var ARRAY_LIKE = ['[object Array]', '[object Object]'];

  // خروجی باید در HTML escape شود؛ نام پروفایل از فایل کاربر می‌آید.
  var escape = function escape(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c];
    });
  };
  var fail = function fail(message) {
    throw new Error(message);
  };
  var isNumber = function isNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
  };
  function cleanReport(name, value) {
    if (REPORT_NAMES.indexOf(name) === -1) fail('گزارش ناشناخته در پروفایل: ' + name);
    if (!ARRAY_LIKE.includes(Object.prototype.toString.call(value))) fail('تنظیمات گزارش نامعتبر است.');
    var keys = Object.keys(value);
    if (keys.some(function (key) {
      return key !== 'hidden' && key !== 'widths';
    })) fail('کلید ناشناخته در پروفایل.');
    var cleaned = {};
    if (Object.prototype.hasOwnProperty.call(value, 'hidden')) {
      if (!Array.isArray(value.hidden) || value.hidden.length > MAX_HIDDEN) fail('فهرست ستون‌های پنهان نامعتبر است.');
      cleaned.hidden = [];
      value.hidden.forEach(function (item) {
        if (typeof item !== 'string' || !item.trim() || item.length > MAX_TITLE_LENGTH) fail('نام ستون در پروفایل نامعتبر است.');
        if (!cleaned.hidden.includes(item.trim())) cleaned.hidden.push(item.trim());
      });
    }
    if (Object.prototype.hasOwnProperty.call(value, 'widths')) {
      if (!ARRAY_LIKE.includes(Object.prototype.toString.call(value.widths))) fail('فهرست عرض ستون‌ها نامعتبر است.');
      var entries = Object.keys(value.widths);
      if (entries.length > MAX_WIDTH_KEYS) fail('تعداد عرض‌ها بیش از حد مجاز است.');
      cleaned.widths = {};
      entries.forEach(function (key) {
        var width = value.widths[key];
        if (!key.trim() || key.length > MAX_TITLE_LENGTH) fail('نام ستون در پروفایل نامعتبر است.');
        if (!isNumber(width) || width < MIN_WIDTH || width > MAX_WIDTH) fail('عرض ستون در پروفایل نامعتبر است.');
        cleaned.widths[key.trim()] = width;
      });
    }
    return cleaned;
  }

  // اعتبارسنجی کامل پروفایل؛ خروجی فقط کلیدهای شناخته‌شده و مقادیر سالم را دارد.
  function validateProfile(payload) {
    var parsed = typeof payload === 'string' ? function () {
      try {
        return JSON.parse(payload);
      } catch (_) {
        return fail('فایل پروفایل JSON معتبر نیست.');
      }
    }() : payload;
    if (!ARRAY_LIKE.includes(Object.prototype.toString.call(parsed))) fail('ساختار پروفایل نامعتبر است.');
    var keys = Object.keys(parsed);
    if (keys.some(function (key) {
      return key !== 'reports' && key !== 'title';
    })) fail('کلید ناشناخته در پروفایل.');
    var profile = {};
    if (typeof parsed.title === 'string' && parsed.title.trim()) {
      if (parsed.title.length > MAX_TITLE_LENGTH) fail('نام پروفایل بیش از حد طولانی است.');
      profile.title = parsed.title.trim();
    }
    if (Object.prototype.hasOwnProperty.call(parsed, 'reports')) {
      if (!ARRAY_LIKE.includes(Object.prototype.toString.call(parsed.reports))) fail('بخش گزارش‌های پروفایل نامعتبر است.');
      profile.reports = {};
      Object.keys(parsed.reports).forEach(function (name) {
        profile.reports[name] = cleanReport(name, parsed.reports[name]);
      });
    }
    return profile;
  }

  // خواندن فایل انتخابی کاربر با سقف حجم؛ هیچ محتوایی اجرا نمی‌شود، فقط JSON.parse.
  function readProfileFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || typeof file.size !== 'number') {
        reject(new Error('فایلی انتخاب نشده است.'));
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        reject(new Error('حجم فایل پروفایل بیش از حد مجاز است.'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () {
        return reject(new Error('خواندن فایل پروفایل ممکن نشد.'));
      };
      reader.onload = function () {
        try {
          resolve(validateProfile(String(reader.result || '')));
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsText(file, 'utf-8');
    });
  }
  window.PrintProfile = {
    REPORT_NAMES: REPORT_NAMES,
    MAX_FILE_BYTES: MAX_FILE_BYTES,
    validateProfile: validateProfile,
    readProfileFile: readProfileFile,
    escape: escape
  };
})();
