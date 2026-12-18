// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/main-shell.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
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
// فایل: core/main-shell.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// اجزای بصری پوستهٔ برنامه که از «core/main-application.js» جدا شده‌اند تا آن فایل فقط
// منطق App (ورود، وضعیت سراسری، مسیریابی) را نگه دارد:
//   - AppBackground: پس‌زمینهٔ متحرک
//   - NexusToast: سیستم اعلان
//   - LoginPage: صفحهٔ ورود
//   - ChangePasswordModal: مودال تغییر گذرواژه
// منطق هیچ کامپوننتی تغییر نکرده و فقط محل تعریف آن‌ها جابه‌جا شده است.
// این فایل باید قبل از «core/main-application.js» بارگذاری شود.
// ====================================================================================================

// استخراج هوک‌های ضروری از کتابخانه React
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useCallback = _React.useCallback,
  useMemo = _React.useMemo,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت پس‌زمینه]
// این کامپوننت مسئول ایجاد افکت‌های بصری پس‌زمینه در کل برنامه است.
// شامل لایه‌های نوری متحرک (Blobs) و خطوط شبکه‌ای مهندسی است.
// ----------------------------------------------------------------------------------------------------
var AppBackground = function AppBackground() {
  return /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 -z-20 overflow-hidden bg-[#01040f]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[120px] animate-pulse"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full bg-indigo-600/10 blur-[150px] animate-pulse",
    style: {
      animationDelay: '3s'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 opacity-[0.06]",
    style: {
      backgroundImage: "linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)",
      backgroundSize: '40px 40px'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none p-20"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/static/logo.png",
    alt: "",
    className: "w-full max-w-4xl h-auto object-contain grayscale invert",
    onError: function onError(e) {
      e.target.style.display = 'none';
    }
  })));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: سیستم اعلان هوشمند (Toast)]
// کامپوننتی برای نمایش پیام‌های موفقیت، خطا یا هشدار به کاربر.
// این کامپوننت از انیمیشن‌های ورود/خروج و آیکون‌های Lucide استفاده می‌کند.
// ----------------------------------------------------------------------------------------------------
var NexusToast = function NexusToast(_ref) {
  var isOpen = _ref.isOpen,
    onClose = _ref.onClose,
    title = _ref.title,
    message = _ref.message,
    type = _ref.type;
  if (!isOpen) return null;

  // تعیین استایل بر اساس نوع پیام (خطا یا موفقیت)
  var isErr = type === 'error';
  var colorClass = isErr ? 'text-red-400' : 'text-blue-400';
  var borderClass = isErr ? 'border-red-500/30' : 'border-blue-500/30';
  var bgClass = isErr ? 'bg-red-500/20' : 'bg-blue-500/20';

  // ساختار داخلی باکس اعلان
  var toastBox = /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center gap-3 p-6 rounded-[2.5rem] bg-[#0f172a]/95 backdrop-blur-xl border ".concat(borderClass, " shadow-[0_25px_60px_rgba(0,0,0,0.8)] animate-in fade-in zoom-in duration-300 max-w-sm pointer-events-auto text-center relative overflow-hidden"),
    dir: "rtl",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ".concat(bgClass, " ").concat(colorClass, " mb-2 shadow-inner")
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-8 h-8",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, isErr ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M10.3 3.9 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M12 9v4"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M12 17h.01"
  })) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "10"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m8.5 12 2.5 2.5 5-5"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-lg font-black tracking-tight ".concat(colorClass)
  }, title), /*#__PURE__*/React.createElement("span", {
    className: "text-sm text-gray-200 leading-relaxed font-medium"
  }, message)), isErr ? /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold transition-all shadow-lg text-sm active:scale-95"
  }, "\u0645\u062A\u0648\u062C\u0647 \u0634\u062F\u0645") : /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    "aria-label": "\u0628\u0633\u062A\u0646 \u0627\u0639\u0644\u0627\u0646",
    title: "\u0628\u0633\u062A\u0646 \u0627\u0639\u0644\u0627\u0646",
    className: "absolute top-4 right-4 p-1.5 text-gray-500 hover:text-white transition-colors"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M18 6 6 18M6 6l12 12"
  }))));
  return /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 ".concat(isErr ? 'z-[1000] bg-[#020617]/90 backdrop-blur-md' : 'z-[999] pointer-events-none', " flex items-center justify-center p-4 transition-all duration-300")
  }, toastBox);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: صفحه ورود (Login)]
// فرم ورود اختصاصی که قبل از دسترسی به پنل اصلی نمایش داده می‌شود.
// شامل اعتبارسنجی نام کاربری و رمز عبور از طریق API.
// ----------------------------------------------------------------------------------------------------
var LoginPage = function LoginPage(_ref2) {
  var onLogin = _ref2.onLogin;
  var _useState = useState(""),
    _useState2 = _slicedToArray(_useState, 2),
    username = _useState2[0],
    setUsername = _useState2[1];
  var _useState3 = useState(""),
    _useState4 = _slicedToArray(_useState3, 2),
    password = _useState4[0],
    setPassword = _useState4[1];
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var notify = useNotify();
  useLucide([]); // فعال‌سازی آیکون‌ها

  var handleLogin = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(e) {
      var _yield$fetchAPI, ok, data, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            e.preventDefault();
            setLoading(true);
            _context.p = 1;
            _context.n = 2;
            return fetchAPI('/login', {
              method: 'POST',
              body: {
                username: username,
                password: password
              }
            });
          case 2:
            _yield$fetchAPI = _context.v;
            ok = _yield$fetchAPI.ok;
            data = _yield$fetchAPI.data;
            if (ok && data.success) {
              setAuthToken(data.token); // نگه‌داشتن توکن نشست برای بقیه درخواست‌ها
              onLogin(data); // ذخیره اطلاعات کاربر و انتقال به برنامه اصلی
            } else {
              notify.show('خطای ورود', data.message || data.error || "نام کاربری یا رمز عبور اشتباه است", 'error');
            }
            _context.n = 4;
            break;
          case 3:
            _context.p = 3;
            _t = _context.v;
            notify.show('خطای شبکه', "امکان اتصال به سرور وجود ندارد.", 'error');
          case 4:
            _context.p = 4;
            setLoading(false);
            return _context.f(4);
          case 5:
            return _context.a(2);
        }
      }, _callee, null, [[1, 3, 4, 5]]);
    }));
    return function handleLogin(_x) {
      return _ref3.apply(this, arguments);
    };
  }();
  return /*#__PURE__*/React.createElement("div", {
    className: "relative flex h-screen items-center justify-center p-6"
  }, /*#__PURE__*/React.createElement(AppBackground, null), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#020617]/95 backdrop-blur-2xl p-10 rounded-[3rem] w-full max-w-md shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10 relative z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center mb-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative mb-6 group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-blue-500 blur-[40px] opacity-10"
  }), /*#__PURE__*/React.createElement("img", {
    src: "/static/logo.png",
    alt: "H&Y",
    className: "h-28 w-auto object-contain relative z-10 drop-shadow-2xl transition-transform duration-700 hover:scale-105",
    onError: function onError(e) {
      e.target.style.display = 'none';
      e.target.parentElement.innerHTML = '<h1 class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">H&Y</h1>';
    }
  })), /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-black text-white text-center tracking-tighter uppercase"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0647\u0648\u0634\u0645\u0646\u062F \u0627\u0646\u0628\u0627\u0631 H&Y"), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-500 text-[10px] mt-2 uppercase tracking-[0.4em] font-bold"
  }, "Industrial OS System")), /*#__PURE__*/React.createElement("form", {
    onSubmit: handleLogin,
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC",
    value: username,
    onChange: function onChange(e) {
      return setUsername(e.target.value);
    },
    dir: "ltr",
    className: "text-center font-bold !rounded-2xl bg-white/5 border-white/10 focus:border-blue-500/50 transition-all"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0631\u0645\u0632 \u0639\u0628\u0648\u0631",
    type: "password",
    value: password,
    onChange: function onChange(e) {
      return setPassword(e.target.value);
    },
    dir: "ltr",
    className: "text-center font-bold !rounded-2xl bg-white/5 border-white/10 focus:border-blue-500/50 transition-all"
  })), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    disabled: loading,
    className: "w-full h-14 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 rounded-2xl font-black text-white transition-all shadow-xl shadow-blue-900/40 active:scale-95 flex items-center justify-center gap-3"
  }, loading ? /*#__PURE__*/React.createElement("span", {
    className: "w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"
  }) : 'ورود به پنل کاربری'))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال تغییر رمز عبور]
// پنجره پاپ‌آپ برای تغییر رمز عبور توسط کاربر (غیر از ادمین).
// ----------------------------------------------------------------------------------------------------
var ChangePasswordModal = function ChangePasswordModal(_ref4) {
  var isOpen = _ref4.isOpen,
    onClose = _ref4.onClose,
    username = _ref4.username,
    notify = _ref4.notify;
  var _useState7 = useState({
      old: '',
      "new": '',
      confirm: ''
    }),
    _useState8 = _slicedToArray(_useState7, 2),
    d = _useState8[0],
    setD = _useState8[1];
  var _useState9 = useState(false),
    _useState0 = _slicedToArray(_useState9, 2),
    loading = _useState0[0],
    setLoading = _useState0[1];
  var handleSubmit = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var _yield$fetchAPI2, ok, data, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            if (!(!d.old || !d["new"] || !d.confirm)) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2, notify.show('خطا', 'تمامی فیلدها الزامی هستند', 'error'));
          case 1:
            if (!(d["new"] !== d.confirm)) {
              _context2.n = 2;
              break;
            }
            return _context2.a(2, notify.show('خطا', 'تکرار رمز عبور مطابقت ندارد', 'error'));
          case 2:
            setLoading(true);
            _context2.p = 3;
            _context2.n = 4;
            return fetchAPI('/user/change_password', {
              method: 'POST',
              body: {
                username: username,
                old_password: d.old,
                new_password: d["new"]
              }
            });
          case 4:
            _yield$fetchAPI2 = _context2.v;
            ok = _yield$fetchAPI2.ok;
            data = _yield$fetchAPI2.data;
            if (ok && data.success) {
              notify.show('موفقیت', 'رمز عبور با موفقیت تغییر کرد', 'success');
              onClose();
              setD({
                old: '',
                "new": '',
                confirm: ''
              });
            } else notify.show('خطا', data.message || 'خطا در تغییر رمز', 'error');
            _context2.n = 6;
            break;
          case 5:
            _context2.p = 5;
            _t2 = _context2.v;
            notify.show('خطا', 'خطای شبکه', 'error');
          case 6:
            _context2.p = 6;
            setLoading(false);
            return _context2.f(6);
          case 7:
            return _context2.a(2);
        }
      }, _callee2, null, [[3, 5, 6, 7]]);
    }));
    return function handleSubmit() {
      return _ref5.apply(this, arguments);
    };
  }();
  if (!isOpen) return null;
  return /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 p-8 rounded-[2.5rem] max-w-sm w-full shadow-2xl animate-scale-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-black text-white mb-6 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "key-round",
    className: "text-blue-400"
  }), "\u062A\u063A\u06CC\u06CC\u0631 \u06AF\u0630\u0631\u0648\u0627\u0698\u0647"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0631\u0645\u0632 \u0641\u0639\u0644\u06CC",
    type: "password",
    value: d.old,
    onChange: function onChange(e) {
      return setD(_objectSpread(_objectSpread({}, d), {}, {
        old: e.target.value
      }));
    },
    dir: "ltr"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0631\u0645\u0632 \u062C\u062F\u06CC\u062F",
    type: "password",
    value: d["new"],
    onChange: function onChange(e) {
      return setD(_objectSpread(_objectSpread({}, d), {}, {
        "new": e.target.value
      }));
    },
    dir: "ltr"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u062A\u06A9\u0631\u0627\u0631 \u0631\u0645\u0632 \u062C\u062F\u06CC\u062F",
    type: "password",
    value: d.confirm,
    onChange: function onChange(e) {
      return setD(_objectSpread(_objectSpread({}, d), {}, {
        confirm: e.target.value
      }));
    },
    dir: "ltr"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3 mt-8"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm font-bold transition-all border border-white/5"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: handleSubmit,
    disabled: loading,
    className: "flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg transition-all"
  }, loading ? '...' : 'تایید'))));
};

// اتصال کامپوننت‌های پوسته به فضای جهانی (سازگار با الگوی بقیهٔ فایل‌ها)
window.AppBackground = AppBackground;
window.NexusToast = NexusToast;
window.LoginPage = LoginPage;
window.ChangePasswordModal = ChangePasswordModal;
