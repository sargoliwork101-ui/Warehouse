// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/core-utils.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
// ====================================================================================================
// نسخه: 0.113
// فایل: core/core-utils.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل حیاتی‌ترین بخش فرانت‌اند است که قبل از هر فایل دیگری بارگذاری می‌شود.
// 
// وظایف اصلی:
// ۱. تعریف کانتکست‌های سراسری (Context API) برای مدیریت اعلان‌ها و دیالوگ‌ها.
// ۲. تعریف ثابت‌های سیستم مانند آدرس پایه API.
// ۳. توابع کمکی (Utility Functions) برای تبدیل تاریخ شمسی، فرمت‌بندی پول و ...
// ۴. تابع اصلی fetchAPI برای مدیریت تمام درخواست‌های شبکه به سرور پایتون.
// ۵. کامپوننت مدیریت خطا (Error Boundary) برای جلوگیری از کرش کردن کل برنامه.
// ====================================================================================================

// استخراج تمام هوک‌های مورد نیاز از React و در دسترس قرار دادن آن‌ها
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useMemo = _React.useMemo,
  useCallback = _React.useCallback,
  useRef = _React.useRef,
  memo = _React.memo,
  createContext = _React.createContext,
  useContext = _React.useContext;

// ----------------------------------------------------------------------------------------------------
// [تگ: پیکربندی شبکه]
// آدرس پایه سرور پایتون (Flask). تمام درخواست‌ها به این آدرس ارسال می‌شوند.
// اگر پورت سرور تغییر کند، فقط همین یک خط نیاز به ویرایش دارد.
// ----------------------------------------------------------------------------------------------------
var API_URL = "/api";

// ----------------------------------------------------------------------------------------------------
// [تگ: کانتکست‌های سراسری]
// ایجاد Context برای مدیریت stateهای جهانی بدون نیاز به prop drilling.
// - NotificationContext: برای نمایش پیام‌های Toast در هر جای برنامه.
// - DialogContext: برای نمایش پنجره‌های تایید (Confirm) در هر جای برنامه.
// ----------------------------------------------------------------------------------------------------
var NotificationContext = createContext({
  show: function show() {}
});
var DialogContext = createContext({
  ask: function ask() {
    return Promise.resolve(false);
  }
});

// هوک‌های سفارشی برای استفاده آسان‌تر از کانتکست‌ها
var useNotify = function useNotify() {
  return useContext(NotificationContext);
};
var useDialog = function useDialog() {
  return useContext(DialogContext);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: توابع کمکی تاریخ و زمان]
// مجموعه توابعی برای کار با تاریخ شمسی و فرمت‌بندی زمان.
// ----------------------------------------------------------------------------------------------------

// دریافت تاریخ امروز به شمسی (مثلاً: ۱۴۰۳/۱۰/۱۰)
var getJalaliDate = function getJalaliDate() {
  return new Date().toLocaleDateString('fa-IR');
};

// تبدیل یک رشته تاریخ میلادی به شمسی (فقط تاریخ)
var toShamsi = function toShamsi(dateStr) {
  if (!dateStr) return "-";
  try {
    // اگر تاریخ از قبل شمسی است یا فرمت درستی ندارد، همان را برگردان
    if (/[آ-ی]/.test(dateStr) || !/^\d{4}/.test(dateStr)) return dateStr;
    var date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date);
  } catch (e) {
    return dateStr;
  }
};

// تبدیل تاریخ میلادی به شمسی همراه با ساعت و دقیقه
var toShamsiDateTime = function toShamsiDateTime(dateStr) {
  if (!dateStr) return "-";
  try {
    if (/[آ-ی]/.test(dateStr)) return dateStr;
    var date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch (e) {
    return dateStr;
  }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: فرمت‌بندی پول]
// جدا کردن اعداد سه رقم سه رقم با کاما (مثلاً: ۱,۰۰۰,۰۰۰).
// از Regex برای جایگزینی استفاده می‌کند.
// ----------------------------------------------------------------------------------------------------
var formatNumberWithCommas = function formatNumberWithCommas(v) {
  return v ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مدیریت درخواست‌های شبکه]
// یک Wrapper هوشمند روی تابع fetch استاندارد جاوااسکریپت.
// این تابع هدرهای لازم (Content-Type) را تنظیم کرده و خطاها را مدیریت می‌کند.
// ----------------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------------
// [تگ: مدیریت توکن نشست]
// توکن پس از ورود موفق از سرور گرفته می‌شود و در sessionStorage نگه داشته می‌شود.
// بدون این توکن، سرور هیچ درخواست API را قبول نمی‌کند (خطای ۴۰۱).
// ----------------------------------------------------------------------------------------------------
var AUTH_TOKEN_KEY = 'hy_auth_token';
var getAuthToken = function getAuthToken() {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch (e) {
    return '';
  }
};
var setAuthToken = function setAuthToken(token) {
  try {
    if (token) sessionStorage.setItem(AUTH_TOKEN_KEY, token);else sessionStorage.removeItem(AUTH_TOKEN_KEY);
  } catch (e) {/* حافظه مرورگر در دسترس نیست؛ فقط در حافظه برنامه می‌ماند */}
};
var clearAuthToken = function clearAuthToken() {
  return setAuthToken('');
};

// ساخت هدرهای استاندارد درخواست (توکن + نوع محتوا)
var buildAuthHeaders = function buildAuthHeaders() {
  var extra = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  var headers = _objectSpread({
    'Content-Type': 'application/json'
  }, extra);
  var token = getAuthToken();
  if (token) headers['Authorization'] = "Bearer ".concat(token);
  return headers;
};

// برای درخواست‌های FormData: فقط توکن فرستاده می‌شود تا مرورگر خودش boundary را بسازد
var authHeaderOnly = function authHeaderOnly() {
  var token = getAuthToken();
  return token ? {
    'Authorization': "Bearer ".concat(token)
  } : {};
};
var fetchAPI = /*#__PURE__*/function () {
  var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(endpoint) {
    var _ref2,
      _ref2$method,
      method,
      _ref2$body,
      body,
      options,
      res,
      data,
      _args = arguments,
      _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          _ref2 = _args.length > 1 && _args[1] !== undefined ? _args[1] : {}, _ref2$method = _ref2.method, method = _ref2$method === void 0 ? 'GET' : _ref2$method, _ref2$body = _ref2.body, body = _ref2$body === void 0 ? null : _ref2$body;
          options = {
            method: method,
            headers: buildAuthHeaders()
          }; // اگر متدی غیر از GET باشد و بدنه داشته باشد، آن را به JSON تبدیل می‌کند
          if (body) options.body = JSON.stringify(body);
          _context.p = 1;
          _context.n = 2;
          return fetch("".concat(API_URL).concat(endpoint), options);
        case 2:
          res = _context.v;
          // اگر نشست منقضی شده باشد، کاربر به صفحه ورود برمی‌گردد
          if (res.status === 401 && typeof window.__onAuthExpired === 'function') {
            clearAuthToken();
            window.__onAuthExpired();
          }
          // تبدیل پاسخ سرور به JSON
          _context.n = 3;
          return res.json();
        case 3:
          data = _context.v;
          return _context.a(2, {
            ok: res.ok,
            data: data,
            status: res.status
          });
        case 4:
          _context.p = 4;
          _t = _context.v;
          console.error("API Error (".concat(endpoint, "):"), _t);
          // پرتاب خطا برای مدیریت در لایه بالاتر (مثلاً نمایش پیام خطا به کاربر)
          throw _t;
        case 5:
          return _context.a(2);
      }
    }, _callee, null, [[1, 4]]);
  }));
  return function fetchAPI(_x) {
    return _ref.apply(this, arguments);
  };
}();

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک مدیریت آیکون‌ها]
// این هوک اطمینان حاصل می‌کند که بعد از هر بار رندر شدن کامپوننت،
// کتابخانه Lucide اجرا شده و تگ‌های <i> را به SVG تبدیل می‌کند.
// ----------------------------------------------------------------------------------------------------
var useLucide = function useLucide(dependencies) {
  useEffect(function () {
    if (window.lucide) {
      // تاخیر کوچک برای اطمینان از اینکه DOM کاملاً بروز شده است
      var tid = setTimeout(function () {
        return window.lucide.createIcons();
      }, 50);
      return function () {
        return clearTimeout(tid);
      };
    }
  }, dependencies);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مدیریت خطای سراسری (Error Boundary)]
// یک کامپوننت کلاس (Class Component) که دور کل برنامه پیچیده می‌شود.
// اگر خطایی در رندرینگ کامپوننت‌های فرزند رخ دهد، به جای سفید شدن کل صفحه،
// یک پیام خطای دوستانه نمایش می‌دهد.
// ----------------------------------------------------------------------------------------------------
var ErrorBoundary = /*#__PURE__*/function (_React$Component) {
  function ErrorBoundary(props) {
    var _this;
    _classCallCheck(this, ErrorBoundary);
    _this = _callSuper(this, ErrorBoundary, [props]);
    _this.state = {
      hasError: false,
      error: null
    };
    return _this;
  }

  // متد چرخه حیات برای دریافت خطا
  _inherits(ErrorBoundary, _React$Component);
  return _createClass(ErrorBoundary, [{
    key: "componentDidCatch",
    value:
    // لاگ کردن خطا در کنسول برای توسعه‌دهنده
    function componentDidCatch(error, errorInfo) {
      console.error("React Error:", error, errorInfo);
    }
  }, {
    key: "render",
    value: function render() {
      var _this2 = this;
      if (this.state.hasError) {
        var _this$state$error;
        return /*#__PURE__*/React.createElement("div", {
          className: "flex flex-col items-center justify-center h-full text-red-400 p-8 text-center glass-panel rounded-2xl m-4"
        }, /*#__PURE__*/React.createElement("i", {
          "data-lucide": "alert-triangle",
          className: "w-16 h-16 mb-4 opacity-50"
        }), /*#__PURE__*/React.createElement("h2", {
          className: "text-xl font-bold mb-2"
        }, "\u062E\u0637\u0627 \u062F\u0631 \u0646\u0645\u0627\u06CC\u0634 \u0635\u0641\u062D\u0647"), /*#__PURE__*/React.createElement("p", {
          className: "text-sm opacity-70 mb-4 ltr font-mono bg-black/20 p-2 rounded"
        }, (_this$state$error = this.state.error) === null || _this$state$error === void 0 ? void 0 : _this$state$error.message), /*#__PURE__*/React.createElement("button", {
          onClick: function onClick() {
            return _this2.setState({
              hasError: false
            });
          },
          className: "px-4 py-2 bg-white/10 rounded hover:bg-white/20 transition font-bold"
        }, "\u062A\u0644\u0627\u0634 \u0645\u062C\u062F\u062F"));
      }
      return this.props.children;
    }
  }], [{
    key: "getDerivedStateFromError",
    value: function getDerivedStateFromError(error) {
      return {
        hasError: true,
        error: error
      };
    }
  }]);
}(React.Component); // ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// تمام توابع و متغیرهای تعریف شده به شیء window متصل می‌شوند تا
// در سایر فایل‌های اسکریپت (بدون نیاز به ماژول سیستم) قابل دسترس باشند.
// ----------------------------------------------------------------------------------------------------
window.NotificationContext = NotificationContext;
window.DialogContext = DialogContext;
window.useNotify = useNotify;
window.useDialog = useDialog;
window.getJalaliDate = getJalaliDate;
window.toShamsi = toShamsi;
window.toShamsiDateTime = toShamsiDateTime;
window.formatNumberWithCommas = formatNumberWithCommas;
window.fetchAPI = fetchAPI;
window.useLucide = useLucide;
window.getAuthToken = getAuthToken;
window.setAuthToken = setAuthToken;
window.clearAuthToken = clearAuthToken;
window.buildAuthHeaders = buildAuthHeaders;
window.authHeaderOnly = authHeaderOnly;
window.ErrorBoundary = ErrorBoundary;
