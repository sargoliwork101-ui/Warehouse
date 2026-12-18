// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/admin/backup.js
"use strict";

function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// ====================================================================================================
// نسخه: 0.113
// فایل: admin/backup.js
// تهیه کننده: ------
// 
// توضیحات کلی ماژول:
// این فایل حاوی کامپوننت `BackupPage` است که وظیفه مدیریت سیستم پشتیبان‌گیری و بازیابی<window.GuideHelp section="backup" label="پشتیبان‌گیری" /> اطلاعات را بر عهده دارد.
// این ماژول از فایل یکپارچه قدیمی `Admin Pages.js` جدا شده تا نگهداری کد آسان‌تر شود.
// 
// قابلیت‌های اصلی:
// ۱. مشاهده لیست فایل‌های پشتیبان موجود در سرور.
// ۲. ایجاد نسخه پشتیبان جدید (Backup) از دیتابیس فعلی.
// ۳. آپلود فایل پشتیبان دستی (با فرمت .sql یا .db) از سیستم کاربر.
// ۴. بازگردانی (Restore) اطلاعات از روی یک فایل پشتیبان (بسیار حیاتی).
// ۵. دانلود یا حذف فایل‌های پشتیبان.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از آبجکت React
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useCallback = _React.useCallback,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت صفحه پشتیبان‌گیری]
// کامپوننت اصلی که در پنل ادمین رندر می‌شود.
// ----------------------------------------------------------------------------------------------------
var BackupPage = function BackupPage() {
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (State)]
  // backups: آرایه‌ای برای ذخیره لیست فایل‌های پشتیبان دریافتی از سرور.
  // loading: وضعیت بارگذاری (نمایش اسپینر) هنگام انجام عملیات‌های طولانی.
  // fileInputRef: ارجاع به المان مخفی input type="file" برای باز کردن پنجره انتخاب فایل.
  // notify: هوک سفارشی برای نمایش پیام‌های اعلان (Toast).
  // dialog: هوک سفارشی برای نمایش پنجره‌های تایید (Confirm Dialog).
  // ------------------------------------------------------------------------------------------------
  var _useState = useState([]),
    _useState2 = _slicedToArray(_useState, 2),
    backups = _useState2[0],
    setBackups = _useState2[1];
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    loading = _useState4[0],
    setLoading = _useState4[1];
  var fileInputRef = useRef(null);
  var notify = useNotify();
  var dialog = useDialog();

  // ------------------------------------------------------------------------------------------------
  // [تگ: دریافت لیست پشتیبان‌ها]
  // این تابع با فراخوانی API، لیست فایل‌های موجود در پوشه بک‌آپ سرور را دریافت می‌کند.
  // هم فایل‌های .sql (مخصوص MySQL) و هم .db (مخصوص SQLite) پشتیبانی می‌شوند.
  // ------------------------------------------------------------------------------------------------
  var loadBackups = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$fetchAPI, ok, data, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          _context.p = 0;
          _context.n = 1;
          return fetchAPI('/backup/list');
        case 1:
          _yield$fetchAPI = _context.v;
          ok = _yield$fetchAPI.ok;
          data = _yield$fetchAPI.data;
          if (ok) setBackups(data);
          _context.n = 3;
          break;
        case 2:
          _context.p = 2;
          _t = _context.v;
        case 3:
          return _context.a(2);
      }
    }, _callee, null, [[0, 2]]);
  })), []);

  // اجرای تابع دریافت لیست در لحظه لود شدن کامپوننت
  useEffect(function () {
    loadBackups();
  }, [loadBackups]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: آپلود و بازگردانی فایل دستی]
  // این تابع زمانی فراخوانی می‌شود که کاربر یک فایل را از سیستم خود انتخاب کند.
  // مراحل:
  // ۱. بررسی فرمت فایل (باید .sql یا .db باشد).
  // ۲. نمایش دیالوگ تایید به کاربر (چون دیتابیس فعلی پاک می‌شود).
  // ۳. ارسال فایل به سرور جهت جایگزینی.
  // ------------------------------------------------------------------------------------------------
  var handleFileUpload = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(e) {
      var file, isSQL, confirmed, formData, res, result, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            file = e.target.files[0];
            if (file) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2);
          case 1:
            // اعتبارسنجی فرمت فایل: فقط SQL یا DB پذیرفته می‌شود
            isSQL = file.name.endsWith('.sql');
            if (!(!isSQL && !file.name.endsWith('.db'))) {
              _context2.n = 2;
              break;
            }
            return _context2.a(2, notify.show('فرمت نامعتبر', 'لطفاً فقط فایل‌های .sql یا .db انتخاب کنید.', 'error'));
          case 2:
            _context2.n = 3;
            return dialog.ask("تایید بازگردانی", "\u0622\u06CC\u0627 \u0627\u0632 \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646\u06CC \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 \u0628\u0627 \u0641\u0627\u06CC\u0644 \"".concat(file.name, "\" \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062F\u0627\u0631\u06CC\u062F\u061F"), "warning");
          case 3:
            confirmed = _context2.v;
            if (!confirmed) {
              _context2.n = 9;
              break;
            }
            setLoading(true);
            formData = new FormData();
            formData.append('file', file);
            _context2.p = 4;
            _context2.n = 5;
            return fetch("".concat(API_URL, "/backup/restore_upload"), {
              method: 'POST',
              body: formData,
              headers: authHeaderOnly()
            });
          case 5:
            res = _context2.v;
            _context2.n = 6;
            return res.json();
          case 6:
            result = _context2.v;
            if (result.success) {
              notify.show('موفقیت', 'بازگردانی انجام شد. برنامه مجدد بارگذاری می‌شود.', 'success');
              // رفرش کردن صفحه پس از ۲ ثانیه برای اعمال تغییرات دیتابیس
              setTimeout(function () {
                return window.location.reload();
              }, 2000);
            } else {
              notify.show('خطا', result.error, 'error');
            }
            _context2.n = 8;
            break;
          case 7:
            _context2.p = 7;
            _t2 = _context2.v;
            notify.show('خطا', 'خطای شبکه', 'error');
          case 8:
            _context2.p = 8;
            setLoading(false);
            e.target.value = null; // ریست کردن اینپوت فایل برای استفاده مجدد
            return _context2.f(8);
          case 9:
            return _context2.a(2);
        }
      }, _callee2, null, [[4, 7, 8, 9]]);
    }));
    return function handleFileUpload(_x) {
      return _ref2.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: بروزرسانی آیکون‌ها]
  // اطمینان از اینکه آیکون‌های Lucide بعد از تغییر لیست بک‌آپ‌ها مجدداً رندر می‌شوند.
  // ------------------------------------------------------------------------------------------------
  if (typeof useLucide === 'function') {
    useLucide([backups]);
  }

  // ------------------------------------------------------------------------------------------------
  // [تگ: ایجاد بک‌آپ جدید]
  // ارسال درخواست به سرور برای ساخت یک کپی جدید (Dump) از دیتابیس فعلی.
  // نام فایل معمولاً شامل تاریخ و زمان است.
  // ------------------------------------------------------------------------------------------------
  var handleCreateBackup = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
      var currentUser, _yield$fetchAPI2, ok, data, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            setLoading(true);
            _context3.p = 1;
            currentUser = "Admin"; // در سیستم واقعی، این نام از کانتکست کاربر خوانده می‌شود
            _context3.n = 2;
            return fetchAPI('/backup/create', {
              method: 'POST',
              body: {
                username: currentUser
              }
            });
          case 2:
            _yield$fetchAPI2 = _context3.v;
            ok = _yield$fetchAPI2.ok;
            data = _yield$fetchAPI2.data;
            if (ok) {
              notify.show('موفقیت', "\u0628\u06A9\u200C\u0622\u067E \u062C\u062F\u06CC\u062F \u0628\u0627 \u0641\u0631\u0645\u062A .sql \u062F\u0631 \u0633\u0631\u0648\u0631 \u0627\u06CC\u062C\u0627\u062F \u0634\u062F.", 'success');
              loadBackups(); // بروزرسانی لیست نمایش داده شده
            } else {
              notify.show('خطا', data.error || 'عملیات لغو شد', 'error');
            }
            _context3.n = 4;
            break;
          case 3:
            _context3.p = 3;
            _t3 = _context3.v;
            notify.show('خطا', 'مشکل در ارتباط با سرور', 'error');
          case 4:
            _context3.p = 4;
            setLoading(false);
            return _context3.f(4);
          case 5:
            return _context3.a(2);
        }
      }, _callee3, null, [[1, 3, 4, 5]]);
    }));
    return function handleCreateBackup() {
      return _ref3.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: بازگردانی از لیست سرور]
  // بازگردانی اطلاعات از روی یکی از فایل‌هایی که قبلاً در سرور ذخیره شده است.
  // ------------------------------------------------------------------------------------------------
  var handleRestore = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(filename) {
      var _yield$fetchAPI3, ok, data, _t4;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            _context4.n = 1;
            return dialog.ask("بازگردانی", "با بازگردانی، اطلاعات فعلی MySQL جایگزین می‌شود. ادامه می‌دهید؟", "warning");
          case 1:
            if (!_context4.v) {
              _context4.n = 6;
              break;
            }
            setLoading(true);
            _context4.p = 2;
            _context4.n = 3;
            return fetchAPI("/backup/restore/".concat(encodeURIComponent(filename)), {
              method: 'POST'
            });
          case 3:
            _yield$fetchAPI3 = _context4.v;
            ok = _yield$fetchAPI3.ok;
            data = _yield$fetchAPI3.data;
            if (ok) {
              notify.show('موفقیت', "اطلاعات با موفقیت بازیابی شد. صفحه رفرش می‌شود.", 'success');
              setTimeout(function () {
                return window.location.reload();
              }, 2000);
            } else {
              notify.show('خطا', data.error, 'error');
            }
            _context4.n = 5;
            break;
          case 4:
            _context4.p = 4;
            _t4 = _context4.v;
            notify.show('خطا', 'مشکل در بازگردانی', 'error');
          case 5:
            _context4.p = 5;
            setLoading(false);
            return _context4.f(5);
          case 6:
            return _context4.a(2);
        }
      }, _callee4, null, [[2, 4, 5, 6]]);
    }));
    return function handleRestore(_x2) {
      return _ref4.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: حذف فایل بک‌آپ]
  // حذف فیزیکی فایل از روی سرور. این عملیات غیرقابل بازگشت است.
  // ------------------------------------------------------------------------------------------------
  var handleDelete = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5(filename) {
      var _yield$fetchAPI4, ok, data, _t5;
      return _regenerator().w(function (_context5) {
        while (1) switch (_context5.p = _context5.n) {
          case 0:
            _context5.n = 1;
            return dialog.ask("حذف بک‌آپ", "این فایل غیرقابل بازگشت است. حذف شود؟", "danger");
          case 1:
            if (!_context5.v) {
              _context5.n = 5;
              break;
            }
            _context5.p = 2;
            _context5.n = 3;
            return fetchAPI("/backup/delete/".concat(encodeURIComponent(filename)), {
              method: 'DELETE'
            });
          case 3:
            _yield$fetchAPI4 = _context5.v;
            ok = _yield$fetchAPI4.ok;
            data = _yield$fetchAPI4.data;
            if (ok) {
              loadBackups();
              notify.show('حذف شد', "فایل بک‌آپ حذف گردید", 'info');
            } else notify.show('خطا', data.error || 'حذف بک‌آپ انجام نشد.', 'error');
            _context5.n = 5;
            break;
          case 4:
            _context5.p = 4;
            _t5 = _context5.v;
            notify.show('خطا', 'ارتباط با سرور برقرار نشد.', 'error');
          case 5:
            return _context5.a(2);
        }
      }, _callee5, null, [[2, 4]]);
    }));
    return function handleDelete(_x3) {
      return _ref5.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: فرمت‌دهی تاریخ]
  // تبدیل رشته تاریخ میلادی به تاریخ شمسی همراه با ساعت و ثانیه.
  // ------------------------------------------------------------------------------------------------
  var toShamsiWithSeconds = function toShamsiWithSeconds(dateStr) {
    if (!dateStr) return "-";
    try {
      var date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(date);
    } catch (e) {
      return dateStr;
    }
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: دانلود فایل]
  // باز کردن لینک دانلود فایل در یک تب جدید مرورگر.
  // ------------------------------------------------------------------------------------------------
  var handleDownload = function handleDownload(filename) {
    // مرورگر در باز کردن لینک هدر نمی‌فرستد؛ توکن به‌صورت پارامتر در آدرس فرستاده می‌شود
    window.open("".concat(API_URL, "/backup/download/").concat(encodeURIComponent(filename), "?token=").concat(encodeURIComponent(getAuthToken())), '_blank');
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری (JSX)]
  // ساختار ظاهری صفحه شامل هدر، دکمه‌های عملیاتی و گرید لیست بک‌آپ‌ها.
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6 overflow-hidden flex flex-col h-full"
  }, /*#__PURE__*/React.createElement("header", {
    className: "mb-6 flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-bold text-white flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "database-backup",
    className: "w-8 h-8 text-nexus-warning"
  }), "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u200C\u06AF\u06CC\u0631\u06CC \u0648 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC"), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-xs mt-1"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 (MySQL & SQLite)")), /*#__PURE__*/React.createElement("input", {
    type: "file",
    ref: fileInputRef,
    onChange: handleFileUpload,
    accept: ".sql,.db",
    className: "hidden"
  }), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return fileInputRef.current.click();
    },
    disabled: loading,
    className: "bg-white/5 hover:bg-amber-500/20 text-amber-500 border border-amber-500/20 px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all duration-300 shadow-lg backdrop-blur-sm group"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "upload",
    className: "w-4 h-4"
  }), "\u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u06CC \u0641\u0627\u06CC\u0644 \u062F\u0633\u062A\u06CC (.sql)"), /*#__PURE__*/React.createElement("button", {
    onClick: handleCreateBackup,
    disabled: loading,
    className: "px-6 py-2 bg-nexus-primary hover:bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-900/20 transition flex items-center gap-2 disabled:opacity-50"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "plus-circle",
    className: "w-5 h-5 ".concat(loading ? 'animate-spin' : '')
  }), loading ? 'در حال ایجاد...' : 'ایجاد بک‌آپ جدید')), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto custom-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
  }, backups.map(function (b) {
    return /*#__PURE__*/React.createElement("div", {
      key: b.name,
      className: "glass-panel p-4 rounded-xl border border-white/5 hover:border-nexus-warning/30 transition group relative overflow-hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-0 right-0 w-16 h-16 bg-nexus-warning/5 rounded-bl-full -mr-4 -mt-4"
    }), /*#__PURE__*/React.createElement("div", {
      className: "relative z-10"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-400 border border-white/5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "file-clock",
      className: "w-5 h-5"
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 min-w-0"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1 mb-0.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "user",
      className: "w-3 h-3 text-gray-500"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold text-gray-300 truncate"
    }, b.creator || 'سیستم')), /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] text-nexus-warning font-mono bg-nexus-warning/10 px-1.5 py-0.5 rounded inline-block",
      dir: "ltr"
    }, toShamsiWithSeconds(b.date)))), /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-center text-[10px] text-gray-500 mb-3 px-1"
    }, /*#__PURE__*/React.createElement("span", null, "\u062D\u062C\u0645: ", b.size, " KB"), /*#__PURE__*/React.createElement("span", {
      className: "font-mono ltr text-gray-600"
    }, b.name.replace('HY_backup_', '').replace('.sql', '').replace('.db', ''))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleDownload(b.name);
      },
      className: "px-3 py-2 bg-white/5 hover:bg-blue-500 hover:text-white text-blue-400 border border-blue-500/20 rounded-lg transition",
      title: "\u062F\u0627\u0646\u0644\u0648\u062F \u0631\u0648\u06CC \u0633\u06CC\u0633\u062A\u0645"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "download",
      className: "w-4 h-4"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleRestore(b.name);
      },
      className: "flex-1 py-2 bg-white/5 hover:bg-nexus-warning hover:text-black text-nexus-warning border border-nexus-warning/20 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "rotate-ccw",
      className: "w-3 h-3"
    }), "\u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u06CC"), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleDelete(b.name);
      },
      className: "px-3 py-2 bg-white/5 hover:bg-red-500 hover:text-white text-gray-400 border border-white/5 rounded-lg transition"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-4 h-4"
    })))));
  }), backups.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "col-span-full flex flex-col items-center justify-center py-20 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/5"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "hard-drive",
    className: "w-12 h-12 mb-3 opacity-50"
  }), /*#__PURE__*/React.createElement("span", null, "\u0647\u06CC\u0686 \u0641\u0627\u06CC\u0644 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.")))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به شیء global]
// اتصال کامپوننت به window برای دسترسی در سایر فایل‌های اسکریپت بدون نیاز به ماژول لودر.
// ----------------------------------------------------------------------------------------------------
window.BackupPage = BackupPage;
