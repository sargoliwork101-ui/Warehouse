// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/usd-status.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _regeneratorValues(e) { if (null != e) { var t = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], r = 0; if (t) return t.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) return { next: function next() { return e && r >= e.length && (e = void 0), { value: e && e[r++], done: !e }; } }; } throw new TypeError(_typeof(e) + " is not iterable"); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
// ====================================================================================================
// نسخه: 0.113
// فایل: core/usd-status.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// نمایش «وضعیت نرخ دلار» کنار قیمت، تا کاربر بداند عددی که می‌بیند چقدر تازه است:
//   ✅ تیک سبز       → نرخ امروز از سایت گرفته و به‌روز شده است (status = online)
//   🟢 دایرهٔ گردان  → همین حالا در حال دریافت از سرور است (status = fetching)
//   ❌ ضربدر قرمز    → دریافت ممکن نشد؛ عدد نمایش‌داده‌شده همان قیمت ذخیره‌شدهٔ سرور است
// هیچ کتابخانهٔ تازه‌ای اضافه نشده؛ آیکون‌ها SVG درون‌خطی هستند.
// ====================================================================================================

// کلید ذخیرهٔ آخرین نرخ موفق در مرورگر، تا صفحه بلافاصله با همان عدد بالا بیاید
var USD_LAST_KEY = 'hy_last_usd_info';

// عدد پیش‌فرض روز اول: وقتی هیچ نرخی دریافت نشده، جای خالی نمایش داده نشود.
// تا دریافت نرخ واقعی یا ورود دستی، عدد ۱۰۰ در محاسبات هم به کار می‌رود.
var USD_PLACEHOLDER_PRICE = 100;
var USD_SELECTED_KEY = 'hy_selected_usd_source';
var USD_SOURCE_NAMES = {
  tgju: 'TGJU',
  alanchand: 'الان‌چند',
  nerkhsanj: 'نرخ‌سنج'
};
var readUsdSelection = function readUsdSelection() {
  try {
    var selected = JSON.parse(localStorage.getItem(USD_SELECTED_KEY) || 'null');
    if (selected && USD_SOURCE_NAMES[selected.source] && Number.isFinite(Number(selected.price)) && Number(selected.price) > 0 && Number(selected.price) <= 1000000000) return {
      kind: 'site',
      source: selected.source,
      price: Number(selected.price),
      fetchedAt: Number(selected.fetchedAt) || 0,
      sourceTime: String(selected.sourceTime || ''),
      status: 'offline'
    };
  } catch (_) {}
  return null;
};
var sharedUsdSelection = readUsdSelection();
var offeredManualSelection = null;
var setSharedUsdSelection = function setSharedUsdSelection(selection) {
  sharedUsdSelection = selection;
  try {
    if (selection && selection.kind === 'site') localStorage.setItem(USD_SELECTED_KEY, JSON.stringify(selection));else if (!selection) localStorage.removeItem(USD_SELECTED_KEY);
    // نرخ دستی هرگز ذخیره نمی‌شود؛ انتخاب سایت قبلی برای راه‌اندازی بعدی باقی می‌ماند.
  } catch (_) {}
  window.dispatchEvent(new Event('usd-selection-change'));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: قالب ساعت «آخرین به‌روزرسانی»]
// @param epoch زمان به ثانیه (یا ۰ اگر نامشخص)
// @return ساعت به شکل HH:MM یا رشتهٔ خالی
// ----------------------------------------------------------------------------------------------------
var formatUsdUpdatedAt = function formatUsdUpdatedAt(epoch) {
  var seconds = Number(epoch) || 0;
  if (seconds <= 0) return '';
  var d = new Date(seconds * 1000);
  if (isNaN(d.getTime())) return '';
  var hh = String(d.getHours()).padStart(2, '0');
  var mm = String(d.getMinutes()).padStart(2, '0');
  return "".concat(hh, ":").concat(mm);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: خواندن آخرین نرخ ذخیره‌شده در مرورگر]
// ----------------------------------------------------------------------------------------------------
var readLastUsdInfo = function readLastUsdInfo() {
  try {
    var raw = window.localStorage ? window.localStorage.getItem(USD_LAST_KEY) : null;
    if (!raw) return null;
    var info = JSON.parse(raw);
    return info && info.price > 0 ? info : null;
  } catch (e) {
    return null;
  }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: ذخیرهٔ آخرین نرخ موفق در مرورگر]
// ----------------------------------------------------------------------------------------------------
var saveLastUsdInfo = function saveLastUsdInfo(price, date, updatedAt) {
  try {
    if (!price || price <= 0) return;
    window.localStorage.setItem(USD_LAST_KEY, JSON.stringify({
      price: price,
      date: date || '',
      updatedAt: updatedAt || 0
    }));
  } catch (e) {
    // ذخیره‌نشدن حافظهٔ مرورگر نباید چیزی را خراب کند
  }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: تعیین وضعیت نمایش]
// @param status وضعیت سرور: online | fetching | offline_db | offline | init
// @param loading آیا درخواست همین حالا در جریان است؟
// @return یکی از سه حالت: online | fetching | offline
// ----------------------------------------------------------------------------------------------------
var resolveUsdStatus = function resolveUsdStatus(status, loading) {
  if (loading || status === 'fetching') return 'fetching';
  if (status === 'online') return 'online';
  return 'offline';
};

// ----------------------------------------------------------------------------------------------------
// [تگ: نشان وضعیت نرخ دلار]
// ----------------------------------------------------------------------------------------------------
var UsdRateBadge = function UsdRateBadge(_ref) {
  var status = _ref.status,
    loading = _ref.loading;
  var state = resolveUsdStatus(status, loading);
  if (state === 'fetching') {
    return /*#__PURE__*/React.createElement("span", {
      "data-usd-status": "fetching",
      title: "\u062F\u0631 \u062D\u0627\u0644 \u062F\u0631\u06CC\u0627\u0641\u062A \u0646\u0631\u062E \u0627\u0632 \u0633\u0631\u0648\u0631\u2026",
      className: "inline-flex items-center align-middle ml-2"
    }, /*#__PURE__*/React.createElement("svg", {
      className: "w-4 h-4 text-emerald-400 animate-spin",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "3",
      "aria-label": "\u062F\u0631 \u062D\u0627\u0644 \u062F\u0631\u06CC\u0627\u0641\u062A"
    }, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9",
      strokeOpacity: "0.25"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M21 12a9 9 0 0 0-9-9",
      strokeLinecap: "round"
    })));
  }
  if (state === 'online') {
    return /*#__PURE__*/React.createElement("span", {
      "data-usd-status": "online",
      title: "\u0646\u0631\u062E \u0627\u0645\u0631\u0648\u0632 \u0627\u0632 \u0633\u0627\u06CC\u062A \u062F\u0631\u06CC\u0627\u0641\u062A \u0648 \u0628\u0647\u200C\u0631\u0648\u0632 \u0634\u062F",
      className: "inline-flex items-center align-middle ml-2"
    }, /*#__PURE__*/React.createElement("svg", {
      className: "w-4 h-4 text-emerald-400",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "3",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-label": "\u0628\u0647\u200C\u0631\u0648\u0632"
    }, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9",
      strokeOpacity: "0.35"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M8 12.5l2.5 2.5L16 9.5"
    })));
  }
  return /*#__PURE__*/React.createElement("span", {
    "data-usd-status": "offline",
    title: "\u062F\u0631\u06CC\u0627\u0641\u062A \u0646\u0631\u062E \u0645\u0645\u06A9\u0646 \u0646\u0634\u062F\u061B \u0639\u062F\u062F \u0646\u0645\u0627\u06CC\u0634\u200C\u062F\u0627\u062F\u0647\u200C\u0634\u062F\u0647 \u0630\u062E\u06CC\u0631\u0647\u200C\u0634\u062F\u0647\u0654 \u0633\u0631\u0648\u0631 \u0627\u0633\u062A",
    className: "inline-flex items-center align-middle ml-2"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-red-500",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "3",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-label": "\u062F\u0631\u06CC\u0627\u0641\u062A \u0646\u0634\u062F"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "9",
    strokeOpacity: "0.35"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M9 9l6 6M15 9l-6 6"
  })));
};

// استایل مشترک پنجره‌های نرخ دلار، مطابق ظاهر تیره برنامه.
var USD_DIALOG_THEME = {
  popup: 'usd-dialog-popup',
  input: 'usd-dialog-input',
  confirmButton: 'usd-dialog-confirm',
  cancelButton: 'usd-dialog-cancel',
  validationMessage: 'usd-dialog-validation'
};

// وضعیت منابع عمومی مستقل و زمان دریافت هرکدام؛ انتخاب با کاربر است.
var USD_SOURCE_DIALOG_HTML = "<div class=\"usd-source-list\" aria-label=\"\u0648\u0636\u0639\u06CC\u062A \u0645\u0646\u0627\u0628\u0639 \u0646\u0631\u062E \u062F\u0644\u0627\u0631\">\n    <div class=\"usd-auto-fetch-row\"><label class=\"usd-auto-fetch-label\"><input type=\"checkbox\" data-usd-auto-fetch> \u062F\u0631\u06CC\u0627\u0641\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u0646\u0631\u062E \u0627\u0632 \u0627\u06CC\u0646\u062A\u0631\u0646\u062A</label>\n        <small data-usd-auto-fetch-hint>\u0628\u0627 \u062E\u0627\u0645\u0648\u0634 \u0628\u0648\u062F\u0646\u060C \u0628\u0631\u0646\u0627\u0645\u0647 \u062F\u0631 \u0632\u0645\u0627\u0646 \u0627\u062C\u0631\u0627 \u0628\u0647 \u0627\u06CC\u0646\u062A\u0631\u0646\u062A \u0648\u0635\u0644 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0647\u0645\u0627\u0646 \u0646\u0631\u062E \u0630\u062E\u06CC\u0631\u0647\u200C\u0634\u062F\u0647 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.</small></div>\n    <div class=\"usd-source-row\" data-usd-source=\"tgju\"><b>TGJU</b><span data-usd-source-status>\u062F\u0631 \u062D\u0627\u0644 \u0628\u0631\u0631\u0633\u06CC\u2026</span>\n        <button type=\"button\" class=\"usd-source-choice\" data-usd-site-choice disabled>\u0627\u0646\u062A\u062E\u0627\u0628 \u0642\u06CC\u0645\u062A</button>\n        <button type=\"button\" class=\"usd-source-retry\" data-usd-retry disabled>\u062A\u0644\u0627\u0634 \u062F\u0648\u0628\u0627\u0631\u0647</button></div>\n    <div class=\"usd-source-row\" data-usd-source=\"alanchand\"><b>\u0627\u0644\u0627\u0646\u200C\u0686\u0646\u062F</b><span data-usd-source-status>\u062F\u0631 \u062D\u0627\u0644 \u0628\u0631\u0631\u0633\u06CC\u2026</span>\n        <button type=\"button\" class=\"usd-source-choice\" data-usd-site-choice disabled>\u0627\u0646\u062A\u062E\u0627\u0628 \u0642\u06CC\u0645\u062A</button>\n        <button type=\"button\" class=\"usd-source-retry\" data-usd-retry disabled>\u062A\u0644\u0627\u0634 \u062F\u0648\u0628\u0627\u0631\u0647</button></div>\n    <div class=\"usd-source-row\" data-usd-source=\"nerkhsanj\"><b>\u0646\u0631\u062E\u200C\u0633\u0646\u062C</b><span data-usd-source-status>\u062F\u0631 \u062D\u0627\u0644 \u0628\u0631\u0631\u0633\u06CC\u2026</span>\n        <button type=\"button\" class=\"usd-source-choice\" data-usd-site-choice disabled>\u0627\u0646\u062A\u062E\u0627\u0628 \u0642\u06CC\u0645\u062A</button>\n        <button type=\"button\" class=\"usd-source-retry\" data-usd-retry disabled>\u062A\u0644\u0627\u0634 \u062F\u0648\u0628\u0627\u0631\u0647</button></div>\n    <small>\u0632\u0645\u0627\u0646 \u062F\u0631\u06CC\u0627\u0641\u062A \u062A\u0648\u0633\u0637 \u0628\u0631\u0646\u0627\u0645\u0647 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0632\u0645\u0627\u0646 \u062E\u0648\u062F \u0633\u0627\u06CC\u062A \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0642\u062F\u06CC\u0645\u06CC\u200C\u062A\u0631 \u06CC\u0627 \u0646\u0627\u0645\u0634\u062E\u0635 \u0628\u0627\u0634\u062F. \u0628\u0631\u0627\u06CC \u0627\u0639\u0645\u0627\u0644\u060C \u062B\u0628\u062A \u0631\u0627 \u0628\u0632\u0646\u06CC\u062F.</small>\n</div>";
var _loadUsdDialogStatus = /*#__PURE__*/function () {
  var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(popup) {
    var response, autoBox, current, quote, next, chosen, _quote, _loop, _i, _arr, _t3;
    return _regenerator().w(function (_context4) {
      while (1) switch (_context4.p = _context4.n) {
        case 0:
          _context4.p = 0;
          _context4.n = 1;
          return window.fetchAPI('/usd/quotes');
        case 1:
          response = _context4.v;
          if (popup.isConnected) {
            _context4.n = 2;
            break;
          }
          return _context4.a(2);
        case 2:
          if (!(!response.ok || !response.data)) {
            _context4.n = 3;
            break;
          }
          throw new Error('unavailable');
        case 3:
          // همگام‌سازی کلید «دریافت خودکار» (حالت آفلاین کامل)؛ هنگام ارسال دستی، دست نمی‌زنیم
          autoBox = popup.querySelector('[data-usd-auto-fetch]');
          if (autoBox && autoBox.dataset.pending !== 'true') {
            autoBox.checked = response.data.auto_fetch !== false;
            autoBox.onchange = /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
              var result, hint, _t;
              return _regenerator().w(function (_context) {
                while (1) switch (_context.p = _context.n) {
                  case 0:
                    autoBox.dataset.pending = 'true';
                    autoBox.disabled = true;
                    _context.p = 1;
                    _context.n = 2;
                    return window.fetchAPI('/usd/auto_fetch', {
                      method: 'POST',
                      body: {
                        enabled: autoBox.checked
                      }
                    });
                  case 2:
                    result = _context.v;
                    if (!result.ok) {
                      autoBox.checked = !autoBox.checked;
                      if (popup.isConnected) {
                        hint = popup.querySelector('[data-usd-auto-fetch-hint]');
                        if (hint) hint.textContent = result.data && result.data.error || 'ذخیره وضعیت دریافت خودکار ناموفق بود.';
                      }
                    }
                    _context.n = 4;
                    break;
                  case 3:
                    _context.p = 3;
                    _t = _context.v;
                    autoBox.checked = !autoBox.checked;
                  case 4:
                    _context.p = 4;
                    autoBox.dataset.pending = 'false';
                    autoBox.disabled = false;
                    return _context.f(4);
                  case 5:
                    return _context.a(2);
                }
              }, _callee, null, [[1, 3, 4, 5]]);
            }));
          }
          current = sharedUsdSelection;
          if (current && current.kind === 'site') {
            quote = response.data[current.source];
            next = quote && quote.status === 'online' && Number(quote.fetched_at) === current.fetchedAt && Number(quote.price) === current.price ? 'online' : 'offline';
            if (next !== current.status) setSharedUsdSelection(_objectSpread(_objectSpread({}, current), {}, {
              status: next
            }));
          }
          chosen = popup._selectedUsdSource;
          if (chosen) {
            _quote = response.data[chosen.source];
            chosen.status = _quote && _quote.status === 'online' && Number(_quote.fetched_at) === chosen.fetchedAt && Number(_quote.price) === chosen.price ? 'online' : 'offline';
          }
          _loop = /*#__PURE__*/_regenerator().m(function _loop() {
            var name, row, status, choice, retry, data, price, hasPrice, state, when, sourceTime, remaining, busy, pending;
            return _regenerator().w(function (_context3) {
              while (1) switch (_context3.n) {
                case 0:
                  name = _arr[_i];
                  row = popup.querySelector("[data-usd-source=\"".concat(name, "\"]"));
                  status = row.querySelector('[data-usd-source-status]');
                  choice = row.querySelector('[data-usd-site-choice]');
                  retry = row.querySelector('[data-usd-retry]');
                  data = response.data[name] || {};
                  price = Number(data.price);
                  hasPrice = Number.isFinite(price) && price > 0;
                  state = data.status === 'fetching' ? 'در حال دریافت' : data.status === 'online' ? 'دریافت شد' : 'ارتباط یا دریافت ناموفق';
                  when = Number(data.fetched_at) > 0 ? new Date(Number(data.fetched_at) * 1000).toLocaleString('fa-IR') : 'نامشخص';
                  sourceTime = data.source_time || 'نامشخص';
                  status.textContent = hasPrice ? "".concat(state).concat(data.status === 'online' ? '' : '، نرخ ذخیره‌شده در حافظه', ": ").concat(price.toLocaleString('en-US'), " \u062A\u0648\u0645\u0627\u0646 | \u0632\u0645\u0627\u0646 \u062F\u0631\u06CC\u0627\u0641\u062A: ").concat(when, " | \u0632\u0645\u0627\u0646 \u0633\u0627\u06CC\u062A: ").concat(sourceTime) : "".concat(state, "\u061B \u0642\u06CC\u0645\u062A \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0646\u06CC\u0633\u062A");
                  remaining = Math.max(0, Number(data.retry_after) || 0);
                  busy = data.busy === true || data.status === 'fetching';
                  pending = retry.dataset.pending === 'true';
                  retry.disabled = busy || remaining > 0 || pending;
                  retry.textContent = busy ? 'در حال دریافت…' : remaining > 0 ? "\u062A\u0644\u0627\u0634 \u062F\u0648\u0628\u0627\u0631\u0647 (".concat(Math.ceil(remaining), " \u062B\u0627\u0646\u06CC\u0647)") : 'تلاش دوباره';
                  retry.onclick = /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
                    var result, _t2;
                    return _regenerator().w(function (_context2) {
                      while (1) switch (_context2.p = _context2.n) {
                        case 0:
                          if (!retry.disabled) {
                            _context2.n = 1;
                            break;
                          }
                          return _context2.a(2);
                        case 1:
                          retry.dataset.pending = 'true';
                          retry.disabled = true;
                          retry.textContent = 'درخواست دوباره…';
                          _context2.p = 2;
                          _context2.n = 3;
                          return window.fetchAPI('/usd/retry', {
                            method: 'POST',
                            body: {
                              source: name
                            }
                          });
                        case 3:
                          result = _context2.v;
                          if (!result.ok && result.status !== 429) status.textContent = 'درخواست تلاش دوباره ناموفق بود';
                          _context2.n = 5;
                          break;
                        case 4:
                          _context2.p = 4;
                          _t2 = _context2.v;
                          status.textContent = 'ارتباط با سرور برای تلاش دوباره ناموفق بود';
                        case 5:
                          _context2.p = 5;
                          retry.dataset.pending = 'false';
                          if (popup.isConnected) _loadUsdDialogStatus(popup);
                          return _context2.f(5);
                        case 6:
                          return _context2.a(2);
                      }
                    }, _callee2, null, [[2, 4, 5, 6]]);
                  }));
                  choice.disabled = !hasPrice;
                  choice.onclick = hasPrice ? function () {
                    var input = popup.querySelector('.swal2-input');
                    if (input) {
                      input.value = String(price);
                      input.dispatchEvent(new Event('input', {
                        bubbles: true
                      }));
                      popup._selectedUsdSource = {
                        kind: 'site',
                        source: name,
                        price: price,
                        fetchedAt: Number(data.fetched_at) || 0,
                        sourceTime: data.source_time || '',
                        status: data.status === 'online' ? 'online' : 'offline'
                      };
                    }
                  } : null;
                case 1:
                  return _context3.a(2);
              }
            }, _loop);
          });
          _i = 0, _arr = ['tgju', 'alanchand', 'nerkhsanj'];
        case 4:
          if (!(_i < _arr.length)) {
            _context4.n = 6;
            break;
          }
          return _context4.d(_regeneratorValues(_loop()), 5);
        case 5:
          _i++;
          _context4.n = 4;
          break;
        case 6:
          _context4.n = 8;
          break;
        case 7:
          _context4.p = 7;
          _t3 = _context4.v;
          if (sharedUsdSelection && sharedUsdSelection.kind === 'site' && sharedUsdSelection.status !== 'offline') setSharedUsdSelection(_objectSpread(_objectSpread({}, sharedUsdSelection), {}, {
            status: 'offline'
          }));
          if (popup.isConnected) {
            popup.querySelectorAll('[data-usd-source-status]').forEach(function (status) {
              status.textContent = 'دریافت وضعیت از سرور ناموفق بود';
            });
            popup.querySelectorAll('[data-usd-site-choice], [data-usd-retry]').forEach(function (button) {
              button.disabled = true;
            });
          }
        case 8:
          return _context4.a(2);
      }
    }, _callee3, null, [[0, 7]]);
  }));
  return function loadUsdDialogStatus(_x) {
    return _ref2.apply(this, arguments);
  };
}();

// نرخ دستی تا بستن یا تازه‌سازی برنامه در حافظه مشترک است؛ انتخاب سایت در مرورگر می‌ماند.
var useManualUsd = function useManualUsd(onManual) {
  var _React$useState = React.useState(function () {
      return sharedUsdSelection;
    }),
    _React$useState2 = _slicedToArray(_React$useState, 2),
    selection = _React$useState2[0],
    setSelection = _React$useState2[1];
  var manual = selection ? selection.price : null;
  var manualRef = React.useRef(manual);
  var callback = React.useRef(onManual);
  callback.current = onManual;
  var editing = React.useRef(false);
  var active = React.useRef(true);
  var revision = React.useRef(0);
  React.useEffect(function () {
    var sync = function sync() {
      var current = sharedUsdSelection;
      manualRef.current = current ? current.price : null;
      revision.current++;
      setSelection(current);
      if (current) callback.current(current.price);
    };
    window.addEventListener('usd-selection-change', sync);
    if (sharedUsdSelection) sync();
    var start = /*#__PURE__*/function () {
      var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4() {
        var result, current, quote, status, _current, _t4;
        return _regenerator().w(function (_context5) {
          while (1) switch (_context5.p = _context5.n) {
            case 0:
              if (window.fetchAPI) {
                _context5.n = 1;
                break;
              }
              return _context5.a(2);
            case 1:
              _context5.p = 1;
              _context5.n = 2;
              return window.fetchAPI('/usd/quotes');
            case 2:
              result = _context5.v;
              current = sharedUsdSelection;
              if (!(!current || current.kind !== 'site')) {
                _context5.n = 3;
                break;
              }
              return _context5.a(2);
            case 3:
              quote = result.ok && result.data && result.data[current.source];
              status = quote && quote.status === 'online' && Number(quote.fetched_at) === current.fetchedAt && Number(quote.price) === current.price ? 'online' : 'offline';
              if (current.status !== status) setSharedUsdSelection(_objectSpread(_objectSpread({}, current), {}, {
                status: status
              }));
              _context5.n = 5;
              break;
            case 4:
              _context5.p = 4;
              _t4 = _context5.v;
              _current = sharedUsdSelection;
              if (_current && _current.kind === 'site' && _current.status !== 'offline') setSharedUsdSelection(_objectSpread(_objectSpread({}, _current), {}, {
                status: 'offline'
              }));
            case 5:
              return _context5.a(2);
          }
        }, _callee4, null, [[1, 4]]);
      }));
      return function start() {
        return _ref5.apply(this, arguments);
      };
    }();
    start();
    var timer = setInterval(start, 600000);
    return function () {
      window.removeEventListener('usd-selection-change', sync);
      clearInterval(timer);
      active.current = false;
      revision.current++;
    };
  }, []);
  var edit = /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5() {
      var statusTimer, result, dialogPopup, number, chosen;
      return _regenerator().w(function (_context6) {
        while (1) switch (_context6.p = _context6.n) {
          case 0:
            if (window.Swal) {
              _context6.n = 1;
              break;
            }
            return _context6.a(2);
          case 1:
            editing.current = true;
            _context6.p = 2;
            _context6.n = 3;
            return window.Swal.fire({
              title: 'انتخاب نرخ دلار',
              input: 'text',
              inputLabel: 'قیمت دستی به تومان',
              html: USD_SOURCE_DIALOG_HTML,
              didOpen: function didOpen(popup) {
                dialogPopup = popup;
                if (sharedUsdSelection && sharedUsdSelection.kind === 'site') popup._selectedUsdSource = _objectSpread({}, sharedUsdSelection);
                var input = popup.querySelector('.swal2-input');
                if (input) input.addEventListener('input', function () {
                  popup._selectedUsdSource = null;
                });
                _loadUsdDialogStatus(popup);
                statusTimer = setInterval(function () {
                  return _loadUsdDialogStatus(popup);
                }, 1000);
              },
              willClose: function willClose() {
                return clearInterval(statusTimer);
              },
              customClass: USD_DIALOG_THEME,
              inputValue: manualRef.current || '',
              showCancelButton: true,
              confirmButtonText: 'ثبت',
              cancelButtonText: 'انصراف',
              inputValidator: function inputValidator(value) {
                var normalized = String(value || '').replace(/[۰-۹]/g, function (c) {
                  return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c);
                }).replace(/[٠-٩]/g, function (c) {
                  return '٠١٢٣٤٥٦٧٨٩'.indexOf(c);
                }).replace(/[,،\s]/g, '');
                var number = Number(normalized);
                if (!normalized || !Number.isFinite(number) || number <= 0 || number > 1000000000) return 'یک عدد معتبر و مثبت وارد کنید';
              }
            });
          case 3:
            result = _context6.v;
          case 4:
            _context6.p = 4;
            editing.current = false;
            clearInterval(statusTimer);
            return _context6.f(4);
          case 5:
            if (!(!active.current || !result.isConfirmed)) {
              _context6.n = 6;
              break;
            }
            return _context6.a(2);
          case 6:
            number = Number(String(result.value).replace(/[۰-۹]/g, function (c) {
              return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c);
            }).replace(/[٠-٩]/g, function (c) {
              return '٠١٢٣٤٥٦٧٨٩'.indexOf(c);
            }).replace(/[,،\s]/g, ''));
            if (!(!Number.isFinite(number) || number <= 0 || number > 1000000000)) {
              _context6.n = 7;
              break;
            }
            return _context6.a(2);
          case 7:
            chosen = dialogPopup && dialogPopup._selectedUsdSource;
            setSharedUsdSelection(chosen && chosen.price === number ? chosen : {
              kind: 'manual',
              price: number
            });
          case 8:
            return _context6.a(2);
        }
      }, _callee5, null, [[2,, 4, 5]]);
    }));
    return function edit() {
      return _ref6.apply(this, arguments);
    };
  }();
  var offer = /*#__PURE__*/function () {
    var _ref7 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6(price, accept) {
      var currentRevision, result, last;
      return _regenerator().w(function (_context7) {
        while (1) switch (_context7.n) {
          case 0:
            if (!(!manualRef.current || !sharedUsdSelection || sharedUsdSelection.kind !== 'manual' || offeredManualSelection === sharedUsdSelection || editing.current || !window.Swal)) {
              _context7.n = 1;
              break;
            }
            return _context7.a(2);
          case 1:
            offeredManualSelection = sharedUsdSelection;
            currentRevision = revision.current;
            _context7.n = 2;
            return window.Swal.fire({
              title: 'قیمت آنلاین دلار',
              customClass: USD_DIALOG_THEME,
              text: "\u0642\u06CC\u0645\u062A \u0633\u0627\u06CC\u062A TGJU \u0628\u0631\u0627\u0628\u0631 ".concat(Number(price).toLocaleString('en-US'), " \u062A\u0648\u0645\u0627\u0646 \u0627\u0633\u062A. \u062C\u0627\u06CC\u06AF\u0632\u06CC\u0646 \u0646\u0631\u062E \u062F\u0633\u062A\u06CC \u0634\u0648\u062F\u061F"),
              showCancelButton: true,
              confirmButtonText: 'بله',
              cancelButtonText: 'نه'
            });
          case 2:
            result = _context7.v;
            if (active.current && result.isConfirmed && revision.current === currentRevision) {
              last = readLastUsdInfo();
              setSharedUsdSelection({
                kind: 'site',
                source: 'tgju',
                price: Number(price),
                fetchedAt: last ? Number(last.updatedAt) || 0 : 0,
                sourceTime: '',
                status: 'online'
              });
              accept();
            }
          case 3:
            return _context7.a(2);
        }
      }, _callee6);
    }));
    return function offer(_x2, _x3) {
      return _ref7.apply(this, arguments);
    };
  }();
  return {
    manual: manual,
    manualRef: manualRef,
    selection: selection,
    edit: edit,
    offer: offer
  };
};
window.useManualUsd = useManualUsd;

// ----------------------------------------------------------------------------------------------------
// [تگ: خط نرخ دلار با نشان وضعیت و ساعت آخرین به‌روزرسانی]
// این کامپوننت هم در صفحهٔ موجودی و هم در صفحهٔ پروژه‌ها استفاده می‌شود تا نمایش یکسان باشد.
// @param price عدد نرخ (اگر ۰ باشد، عدد پیش‌فرض ۱۰۰ نمایش داده می‌شود)
// @param status وضعیت سرور (online | fetching | offline_db | offline | init)
// @param loading آیا درخواست در جریان است؟
// @param updatedAt زمان آخرین به‌روزرسانی موفق (epoch)
// ----------------------------------------------------------------------------------------------------
var UsdRateLine = function UsdRateLine(_ref8) {
  var price = _ref8.price,
    status = _ref8.status,
    loading = _ref8.loading,
    updatedAt = _ref8.updatedAt,
    className = _ref8.className,
    onEdit = _ref8.onEdit,
    manual = _ref8.manual,
    selection = _ref8.selection,
    errorCode = _ref8.errorCode;
  var hasPrice = Number(price) > 0;
  var shownPrice = hasPrice ? Number(price).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) : String(USD_PLACEHOLDER_PRICE);
  var updatedLabel = formatUsdUpdatedAt(updatedAt);
  return /*#__PURE__*/React.createElement("span", {
    className: className || 'inline-flex items-center flex-wrap gap-1 align-middle'
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-usd-edit": true,
    onClick: onEdit,
    className: "text-emerald-400 font-mono ltr",
    title: "\u0628\u0631\u0627\u06CC \u0648\u0631\u0648\u062F \u062F\u0633\u062A\u06CC \u0646\u0631\u062E \u062F\u0644\u0627\u0631 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F"
  }, shownPrice, " T"), selection && selection.kind === 'manual' && /*#__PURE__*/React.createElement("span", {
    className: "text-amber-400"
  }, "\u062F\u0633\u062A\u06CC"), selection && selection.kind === 'site' && /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-400"
  }, selection.status === 'online' ? 'برگرفته از سایت' : 'ذخیره‌شده از سایت', " ", USD_SOURCE_NAMES[selection.source], selection.fetchedAt > 0 ? " \u2014 \u0632\u0645\u0627\u0646 \u062F\u0631\u06CC\u0627\u0641\u062A: ".concat(new Date(selection.fetchedAt * 1000).toLocaleString('fa-IR')) : ''), !selection && hasPrice && (Number(price) !== USD_PLACEHOLDER_PRICE || Number(updatedAt) > 0) && /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-400"
  }, status === 'online' ? 'برگرفته از سایت TGJU' : 'ذخیره‌شده از سایت TGJU'), !manual && (!hasPrice || Number(price) === USD_PLACEHOLDER_PRICE && status !== 'online') && /*#__PURE__*/React.createElement("span", {
    className: "text-red-400"
  }, "\u0646\u0631\u062E \u0648\u0627\u0642\u0639\u06CC \u062F\u0631\u06CC\u0627\u0641\u062A \u0646\u0634\u062F\u0647"), (!selection || selection.kind === 'site') && /*#__PURE__*/React.createElement(UsdRateBadge, {
    status: selection ? selection.status : status,
    loading: selection ? false : loading
  }), updatedLabel && !selection && /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-500 font-bold mr-1",
    title: "\u0632\u0645\u0627\u0646 \u0622\u062E\u0631\u06CC\u0646 \u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0645\u0648\u0641\u0642 \u0646\u0631\u062E"
  }, "\u0622\u062E\u0631\u06CC\u0646 \u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC: ", new Date(Number(updatedAt) * 1000).toLocaleString('fa-IR')));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.UsdRateBadge = UsdRateBadge;
window.UsdRateLine = UsdRateLine;
window.formatUsdUpdatedAt = formatUsdUpdatedAt;
window.USD_PLACEHOLDER_PRICE = USD_PLACEHOLDER_PRICE;
window.resolveUsdStatus = resolveUsdStatus;
window.readLastUsdInfo = readLastUsdInfo;
window.saveLastUsdInfo = saveLastUsdInfo;
