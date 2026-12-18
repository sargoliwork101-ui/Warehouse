// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/main-application.js
"use strict";

function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// ====================================================================================================
// نسخه: 0.113
// فایل: core/main-application.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// این فایل نقطه ورود اصلی (Entry Point) منطق جاوااسکریپت در سمت کلاینت است.
// تمام کامپوننت‌های اصلی برنامه در اینجا تجمیع و مدیریت می‌شوند.
//
// وظایف کلیدی:
// ۱. مدیریت احراز هویت (Login/Logout) و نمایش صفحه ورود در صورت عدم دسترسی.
// ۲. پیاده‌سازی ساختار کلی Layout (سایدبار، هدر و ناحیه محتوای اصلی).
// ۳. مدیریت مسیریابی داخلی (Routing) بین صفحات مختلف (داشبورد، ورود کالا و...).
// ۴. مدیریت وضعیت‌های جهانی برنامه (Global State) مثل اطلاعات کاربر، تنظیمات سرور و اعلان‌ها.
// ۵. پیاده‌سازی اجزای بصری مشترک مانند پس‌زمینه متحرک (AppBackground) و سیستم اعلان (Toast).
// ====================================================================================================

// [تگ: MAIN_APP]
// طراحی بصری اختصاصی H&Y با منطق دقیق فایل مرجع
// اصلاح شده: استفاده از لوگو در پس‌زمینه و افزایش غلظت پنل‌های شیشه‌ای
// تغییر جدید: عدم نمایش گزینه تغییر گذرواژه برای ادمین در منوی پروفایل
// سازگاری با MySQL: اضافه شدن روت صفحه تنظیمات سرور

// استخراج هوک‌های ضروری از کتابخانه React
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useCallback = _React.useCallback,
  useMemo = _React.useMemo,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی (App)]
// این بخش مغز اصلی برنامه است که تمام بخش‌ها را به هم متصل می‌کند.
// شامل مدیریت State های سراسری، روتینگ و رندرینگ نهایی.
// ----------------------------------------------------------------------------------------------------
var App = function App() {
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (Global State)]
  // ------------------------------------------------------------------------------------------------
  var _useState = useState({
      isOpen: false,
      title: '',
      message: '',
      type: 'success'
    }),
    _useState2 = _slicedToArray(_useState, 2),
    notifyState = _useState2[0],
    setNotifyState = _useState2[1];
  var _useState3 = useState({
      isOpen: false,
      title: "",
      message: "",
      type: "danger",
      resolve: null
    }),
    _useState4 = _slicedToArray(_useState3, 2),
    dialogConfig = _useState4[0],
    setDialogConfig = _useState4[1];
  var _useState5 = useState('dashboard'),
    _useState6 = _slicedToArray(_useState5, 2),
    activeTab = _useState6[0],
    setActiveTab = _useState6[1]; // تب فعال فعلی (صفحه‌ای که کاربر می‌بیند)
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    serverStatus = _useState8[0],
    setServerStatus = _useState8[1]; // وضعیت اتصال به سرور (آنلاین/آفلاین)
  var _useState9 = useState(null),
    _useState0 = _slicedToArray(_useState9, 2),
    user = _useState0[0],
    setUser = _useState0[1]; // اطلاعات کاربر لاگین شده
  var _useState1 = useState(null),
    _useState10 = _slicedToArray(_useState1, 2),
    globalConfig = _useState10[0],
    setGlobalConfig = _useState10[1]; // تنظیمات دریافتی از سرور
  var _useState11 = useState(false),
    _useState12 = _slicedToArray(_useState11, 2),
    showExitConfirm = _useState12[0],
    setShowExitConfirm = _useState12[1]; // نمایش مودال خروج
  var _useState13 = useState(false),
    _useState14 = _slicedToArray(_useState13, 2),
    exitLoading = _useState14[0],
    setExitLoading = _useState14[1]; // وضعیت لودینگ هنگام خروج
  var _useState15 = useState(new Date()),
    _useState16 = _slicedToArray(_useState15, 2),
    currentTime = _useState16[0],
    setCurrentTime = _useState16[1]; // ساعت سیستم
  var _useState17 = useState(false),
    _useState18 = _slicedToArray(_useState17, 2),
    showPassModal = _useState18[0],
    setShowPassModal = _useState18[1]; // نمایش مودال تغییر رمز
  var _useState19 = useState(false),
    _useState20 = _slicedToArray(_useState19, 2),
    userMenuOpen = _useState20[0],
    setUserMenuOpen = _useState20[1]; // باز/بسته بودن منوی دراپ‌داون کاربر

  var toastTimerRef = useRef(null);
  var userMenuRef = useRef(null);

  // بستن منوی کاربر هنگام کلیک در خارج از آن
  useEffect(function () {
    var handleOutside = function handleOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return function () {
      return document.removeEventListener('mousedown', handleOutside);
    };
  }, []);

  // ------------------------------------------------------------------------------------------------
  // [تگ: توابع کمکی سراسری]
  // این توابع از طریق Context به تمام زیرمجموعه‌ها پاس داده می‌شوند.
  // ------------------------------------------------------------------------------------------------
  var showNotify = useCallback(function (title, message) {
    var type = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 'success';
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setNotifyState({
      isOpen: true,
      title: title,
      message: message,
      type: type
    });
    if (type === 'success' || type === 'info') {
      toastTimerRef.current = setTimeout(function () {
        setNotifyState(function (prev) {
          return _objectSpread(_objectSpread({}, prev), {}, {
            isOpen: false
          });
        });
      }, 8000);
    }
  }, []);
  var closeNotify = useCallback(function () {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = null;
    setNotifyState(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, {
        isOpen: false
      });
    });
  }, []);
  useEffect(function () {
    return function () {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);
  var notifyValue = useMemo(function () {
    return {
      show: showNotify
    };
  }, [showNotify]);

  // تابع پرسش دیالوگ (Promise-based) که منتظر پاسخ کاربر می‌ماند
  var ask = useCallback(function (title, message) {
    var type = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : "danger";
    return new Promise(function (resolve) {
      return setDialogConfig({
        isOpen: true,
        title: title,
        message: message,
        type: type,
        resolve: resolve
      });
    });
  }, []);
  var dialogValue = useMemo(function () {
    return {
      ask: ask
    };
  }, [ask]);
  var closeDialog = function closeDialog(result) {
    if (dialogConfig.resolve) dialogConfig.resolve(result);
    setDialogConfig(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, {
        isOpen: false,
        resolve: null
      });
    });
  };

  // تابع بررسی سطح دسترسی کاربر (Permission Check)
  var hasPerm = useCallback(function (key) {
    if (!user) return false;
    if (user.role === 'admin') return true; // ادمین دسترسی کامل دارد
    if (!user.permissions || _typeof(user.permissions) !== 'object') return false;
    return !!user.permissions[key];
  }, [user]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: اثرات جانبی (Effects)]
  // ------------------------------------------------------------------------------------------------

  // ۱. بروزرسانی ساعت سیستم هر ثانیه
  useEffect(function () {
    var t = setInterval(function () {
      return setCurrentTime(new Date());
    }, 1000);
    return function () {
      return clearInterval(t);
    };
  }, []);

  // ۲. بازگشت خودکار به صفحه ورود وقتی نشست منقضی یا نامعتبر شود
  useEffect(function () {
    window.__onAuthExpired = function () {
      clearAuthToken();
      setUser(null);
      setActiveTab('dashboard');
    };
    return function () {
      delete window.__onAuthExpired;
    };
  }, []);

  // ۳. بررسی وضعیت سرور (Heartbeat) هر ۵ ثانیه
  useEffect(function () {
    var check = function check() {
      return fetchAPI('/heartbeat', {
        method: 'POST'
      }).then(function () {
        return setServerStatus(true);
      })["catch"](function () {
        return setServerStatus(false);
      });
    };
    check();
    var i = setInterval(check, 5000);
    return function () {
      return clearInterval(i);
    };
  }, []);

  // ۴. دریافت تنظیمات پس از ورود (این مسیر توکن لازم دارد؛ قبل از ورود ۴۰۱ می‌شود)
  useEffect(function () {
    if (!user) return undefined;
    var cancelled = false;
    fetchAPI('/settings/config').then(function (_ref) {
      var ok = _ref.ok,
        data = _ref.data;
      if (ok && !cancelled) setGlobalConfig(data);
    })["catch"](function () {});
    return function () {
      cancelled = true;
    };
  }, [user]);

  // ۵. ارسال سیگنال بسته شدن کلاینت به سرور هنگام بستن پنجره
  useEffect(function () {
    var h = function h() {
      return fetch("".concat(API_URL, "/client_closed"), {
        method: 'POST',
        keepalive: true,
        body: JSON.stringify({
          reason: 'unload'
        })
      });
    };
    window.addEventListener('beforeunload', h);
    return function () {
      return window.removeEventListener('beforeunload', h);
    };
  }, []);

  // ۶. رفرش کردن آیکون‌ها هنگام تغییر تب
  useEffect(function () {
    setTimeout(function () {
      if (window.lucide) window.lucide.createIcons();
    }, 50);
  }, [activeTab, user, userMenuOpen]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: توابع خروج]
  // ------------------------------------------------------------------------------------------------
  var handleExitRequest = function handleExitRequest() {
    setUserMenuOpen(false);
    setShowExitConfirm(true);
  };
  var performExit = function performExit() {
    return fetchAPI('/exit_app', {
      method: 'POST'
    })["finally"](function () {
      return window.close();
    });
  };
  var performBackupAndExit = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var _yield$fetchAPI, ok, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            setExitLoading(true);
            _context.p = 1;
            _context.n = 2;
            return fetchAPI('/backup/create', {
              method: 'POST',
              body: {
                username: user ? user.username : 'System'
              }
            });
          case 2:
            _yield$fetchAPI = _context.v;
            ok = _yield$fetchAPI.ok;
            if (ok) performExit();else {
              showNotify('خطا', 'مشکل در ایجاد بک‌آپ', 'error');
              setExitLoading(false);
              setShowExitConfirm(false);
            }
            _context.n = 4;
            break;
          case 3:
            _context.p = 3;
            _t = _context.v;
            showNotify('خطا', 'خطای شبکه در بک‌آپ گیری', 'error');
            setExitLoading(false);
            setShowExitConfirm(false);
          case 4:
            return _context.a(2);
        }
      }, _callee, null, [[1, 3]]);
    }));
    return function performBackupAndExit() {
      return _ref2.apply(this, arguments);
    };
  }();
  var handleLogout = function handleLogout() {
    // ابطال نشست در سرور و پاک کردن توکن، بعد بازگشت به صفحه ورود
    fetchAPI('/logout', {
      method: 'POST'
    })["catch"](function () {});
    clearAuthToken();
    setUserMenuOpen(false);
    setUser(null);
    setActiveTab('dashboard');
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر شرطی - صفحه لاگین]
  // اگر کاربری لاگین نکرده باشد، فقط صفحه لاگین نمایش داده می‌شود.
  // ------------------------------------------------------------------------------------------------
  if (!user) return /*#__PURE__*/React.createElement(NotificationContext.Provider, {
    value: notifyValue
  }, /*#__PURE__*/React.createElement(LoginPage, {
    onLogin: setUser
  }), /*#__PURE__*/React.createElement(NexusToast, {
    isOpen: notifyState.isOpen,
    onClose: closeNotify,
    title: notifyState.title,
    message: notifyState.message,
    type: notifyState.type
  }));

  // اگر تنظیمات هنوز لود نشده باشد، صفحه لودینگ نمایش داده می‌شود
  if (user && !globalConfig) return /*#__PURE__*/React.createElement("div", {
    className: "flex h-screen items-center justify-center text-white font-black animate-pulse bg-[#020617]"
  }, "H&Y SYSTEM INITIALIZING...");

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر اصلی برنامه (Layout)]
  // ساختار اصلی شامل سایدبار، هدر و ناحیه محتوا
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement(NotificationContext.Provider, {
    value: notifyValue
  }, /*#__PURE__*/React.createElement(DialogContext.Provider, {
    value: dialogValue
  }, /*#__PURE__*/React.createElement(AppBackground, null), /*#__PURE__*/React.createElement(NexusToast, {
    isOpen: notifyState.isOpen,
    onClose: closeNotify,
    title: notifyState.title,
    message: notifyState.message,
    type: notifyState.type
  }), /*#__PURE__*/React.createElement(ConfirmDialog, {
    isOpen: dialogConfig.isOpen,
    title: dialogConfig.title,
    message: dialogConfig.message,
    type: dialogConfig.type,
    onConfirm: function onConfirm() {
      return closeDialog(true);
    },
    onCancel: function onCancel() {
      return closeDialog(false);
    }
  }), /*#__PURE__*/React.createElement(ExitDialog, {
    isOpen: showExitConfirm,
    onClose: function onClose() {
      return setShowExitConfirm(false);
    },
    onConfirm: performExit,
    onBackupAndExit: performBackupAndExit,
    title: "\u062E\u0631\u0648\u062C \u0627\u0632 \u0633\u06CC\u0633\u062A\u0645",
    message: "\u0622\u06CC\u0627 \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u06CC\u062F \u0642\u0628\u0644 \u0627\u0632 \u062E\u0631\u0648\u062C\u060C \u0646\u0633\u062E\u0647 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u062A\u0647\u06CC\u0647 \u0634\u0648\u062F\u061F",
    loading: exitLoading
  }), /*#__PURE__*/React.createElement(UserGuideModal, null), /*#__PURE__*/React.createElement("div", {
    className: "flex min-h-screen text-gray-300 font-sans relative z-10"
  }, /*#__PURE__*/React.createElement("aside", {
    className: "w-72 flex flex-col border-l border-white/5 bg-[#020617]/95 backdrop-blur-3xl shrink-0 sticky top-0 h-screen shadow-2xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center border-b border-white/5 py-10 relative"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/static/logo.png",
    alt: "H&Y",
    className: "h-16 w-auto object-contain drop-shadow-xl",
    onError: function onError(e) {
      e.target.style.display = 'none';
      e.target.parentElement.innerHTML = '<h1 class="text-3xl font-black text-blue-500">H&Y</h1>';
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 mt-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-2 h-2 rounded-full ".concat(serverStatus ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-red-500', " animate-pulse")
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase tracking-[0.2em] ".concat(serverStatus ? 'text-blue-400' : 'text-red-400')
  }, serverStatus ? 'System Online' : 'Offline'))), /*#__PURE__*/React.createElement("nav", {
    className: "flex-1 p-6 space-y-1 overflow-y-auto custom-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] font-black text-gray-500 uppercase tracking-widest px-4 mb-4 flex justify-between"
  }, /*#__PURE__*/React.createElement("span", null, "Workspace"), /*#__PURE__*/React.createElement("span", {
    className: "text-blue-400"
  }, user.username)), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] font-black text-gray-500 px-4 mb-3"
  }, "\u06A9\u0627\u0631 \u0631\u0648\u0632\u0645\u0631\u0647"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('dashboard');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'dashboard' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "layout-grid",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u062F\u0627\u0634\u0628\u0648\u0631\u062F")), hasPerm('entry') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('entry');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'entry' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "package-plus",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u0648\u0631\u0648\u062F \u0642\u0637\u0639\u0647")), hasPerm('withdraw') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('withdraw');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'withdraw' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "arrow-down-circle",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u0628\u0631\u062F\u0627\u0634\u062A \u0642\u0637\u0639\u0647")), hasPerm('inventory') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('inventory');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'inventory' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "bar-chart-2",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u0645\u0648\u062C\u0648\u062F\u06CC \u0648 \u0622\u0645\u0627\u0631")), /*#__PURE__*/React.createElement("div", {
    className: "h-px bg-white/5 my-6 mx-4"
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] font-black text-gray-500 px-4 mb-3"
  }, "\u067E\u0631\u0648\u0698\u0647\u200C\u0647\u0627"), hasPerm('projects') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('projects');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'projects' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "briefcase",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u067E\u0631\u0648\u0698\u0647\u200C\u0647\u0627")), /*#__PURE__*/React.createElement("div", {
    className: "h-px bg-white/5 my-6 mx-4"
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] font-black text-gray-500 px-4 mb-3"
  }, "\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0648 \u06AF\u0632\u0627\u0631\u0634\u200C\u0647\u0627"), hasPerm('contacts') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('contacts');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'contacts' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "contact-2",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u062A\u0627\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646")), hasPerm('log') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('log');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'log' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "history",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u062A\u0627\u0631\u06CC\u062E\u0686\u0647")), /*#__PURE__*/React.createElement("div", {
    className: "h-px bg-white/5 my-6 mx-4"
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] font-black text-gray-500 px-4 mb-3"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0633\u06CC\u0633\u062A\u0645"), hasPerm('users') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('users');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'users' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "users",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u06A9\u0627\u0631\u0628\u0631\u0627\u0646")), hasPerm('management') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('management');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'management' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "list-checks",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0644\u06CC\u0633\u062A\u200C\u0647\u0627")), hasPerm('backup') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('backup');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'backup' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "database-backup",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u200C\u06AF\u06CC\u0631\u06CC")), hasPerm('server') && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setActiveTab('server');
    },
    className: "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ".concat(activeTab === 'server' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "server",
    className: "w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "font-bold"
  }, "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A"))), /*#__PURE__*/React.createElement("div", {
    className: "p-6 border-t border-white/5 bg-black/40"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-gray-400 text-center font-bold tracking-widest uppercase"
  }, "H&Y Warehouse v1.0"))), /*#__PURE__*/React.createElement("main", {
    className: "flex-1 flex flex-col min-w-0 bg-transparent"
  }, /*#__PURE__*/React.createElement("header", {
    className: "h-24 border-b border-white/5 flex items-center justify-between px-12 bg-[#020617]/90 backdrop-blur-3xl sticky top-0 z-40"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]"
  }, "\u0627\u0645\u0631\u0648\u0632"), /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-black text-white mt-1",
    dir: "ltr"
  }, new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(currentTime))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-end font-mono"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]"
  }, "System Time"), /*#__PURE__*/React.createElement("span", {
    className: "text-2xl font-black text-blue-400 tracking-tighter",
    dir: "ltr"
  }, new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(currentTime))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0628\u0631\u0646\u0627\u0645\u0647",
    title: "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0628\u0631\u0646\u0627\u0645\u0647 (F1)",
    onClick: function onClick() {
      return window.dispatchEvent(new CustomEvent('open-user-guide'));
    },
    className: "w-11 h-11 rounded-2xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-blue-500/20 hover:border-blue-500/40 flex items-center justify-center transition-all shrink-0"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "book-open",
    className: "w-5 h-5"
  })), /*#__PURE__*/React.createElement("div", {
    className: "relative",
    ref: userMenuRef
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setUserMenuOpen(!userMenuOpen);
    },
    className: "flex items-center gap-4 pl-4 border-r border-white/10 group transition-all"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-right"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-black text-white group-hover:text-blue-400 transition-colors"
  }, user.username), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-blue-500 font-bold uppercase tracking-tighter"
  }, user.role)), /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg border border-white/10 group-hover:shadow-blue-500/40 transition-all ".concat(userMenuOpen ? 'ring-2 ring-blue-500 scale-105' : '')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "user",
    className: "w-6 h-6 text-white"
  }))), userMenuOpen && /*#__PURE__*/React.createElement("div", {
    className: "absolute top-full left-0 mt-3 w-56 bg-[#0f172a]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
  }, user.role !== 'admin' && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      setShowPassModal(true);
      setUserMenuOpen(false);
    },
    className: "w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-blue-500/20 hover:text-white transition-all font-bold"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "key",
    className: "w-4 h-4 text-blue-400"
  }), " \u062A\u063A\u06CC\u06CC\u0631 \u06AF\u0630\u0631\u0648\u0627\u0698\u0647"), /*#__PURE__*/React.createElement("button", {
    onClick: handleLogout,
    className: "w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-amber-500/20 hover:text-white transition-all font-bold"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "log-out",
    className: "w-4 h-4 text-amber-400"
  }), " \u062E\u0631\u0648\u062C \u0627\u0632 \u062D\u0633\u0627\u0628"), /*#__PURE__*/React.createElement("div", {
    className: "h-px bg-white/5 my-1"
  }), /*#__PURE__*/React.createElement("button", {
    onClick: handleExitRequest,
    className: "w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/20 transition-all font-bold"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "power",
    className: "w-4 h-4"
  }), " \u0628\u0633\u062A\u0646 \u0628\u0631\u0646\u0627\u0645\u0647"))))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-10 overflow-y-auto custom-scroll relative"
  }, /*#__PURE__*/React.createElement(ErrorBoundary, null, activeTab === 'dashboard' && /*#__PURE__*/React.createElement(DashboardPage, {
    setView: setActiveTab,
    user: user,
    hasPerm: hasPerm
  }), activeTab === 'entry' && hasPerm('entry') && /*#__PURE__*/React.createElement(EntryPage, {
    setView: setActiveTab,
    serverStatus: serverStatus,
    user: user,
    globalConfig: globalConfig
  }), activeTab === 'withdraw' && hasPerm('withdraw') && /*#__PURE__*/React.createElement(WithdrawPage, {
    user: user,
    serverStatus: serverStatus
  }), activeTab === 'inventory' && hasPerm('inventory') && /*#__PURE__*/React.createElement(InventoryPage, null), activeTab === 'users' && hasPerm('users') && /*#__PURE__*/React.createElement(UsersPage, {
    serverStatus: serverStatus,
    user: user
  }), activeTab === 'management' && hasPerm('management') && /*#__PURE__*/React.createElement(ManagementPage, {
    globalConfig: globalConfig,
    onConfigUpdate: setGlobalConfig
  }), activeTab === 'backup' && hasPerm('backup') && /*#__PURE__*/React.createElement(BackupPage, null), activeTab === 'projects' && hasPerm('projects') && /*#__PURE__*/React.createElement(ProjectsPage, {
    user: user,
    serverStatus: serverStatus,
    globalConfig: globalConfig
  }), activeTab === 'server' && hasPerm('management') && /*#__PURE__*/React.createElement(ServerSettingsPage, {
    serverStatus: serverStatus
  }), activeTab === 'contacts' && hasPerm('contacts') && /*#__PURE__*/React.createElement(ContactsPage, {
    serverStatus: serverStatus
  }), activeTab === 'log' && hasPerm('log') && /*#__PURE__*/React.createElement(LogPage, null))))), user && user.role !== 'admin' && /*#__PURE__*/React.createElement(ChangePasswordModal, {
    isOpen: showPassModal,
    onClose: function onClose() {
      return setShowPassModal(false);
    },
    username: user.username,
    notify: {
      show: showNotify
    }
  })));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: ریشه React]
// اتصال کل اپلیکیشن به المان root در فایل HTML
// ----------------------------------------------------------------------------------------------------
var root = ReactDOM.createRoot(document.getElementById('root'));
root.render(/*#__PURE__*/React.createElement(App, null));
