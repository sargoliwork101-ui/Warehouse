// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/admin/server.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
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
// فایل: admin/server.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل حاوی کامپوننت `ServerSettingsPage` است که رابط کاربری تنظیمات هسته سرور را فراهم می‌کند.
// 
// وظایف اصلی:
// ۱. نمایش و ویرایش اطلاعات اتصال به دیتابیس MySQL (آدرس، پورت، نام کاربری، رمز عبور).
// ۲. تنظیم مسیر فایل‌های اجرایی حیاتی برای بک‌آپ و ریستور (mysqldump.exe و mysql.exe).
// ۳. ذخیره تنظیمات در فایل `server_config.json` سمت سرور.
// ۴. نمایش راهنما و هشدارهای امنیتی برای جلوگیری از قطع اتصال اشتباه.
//
// نکته مهم: این تنظیمات مستقیماً بر عملکرد کل سیستم و ارتباط با داده‌ها تاثیر می‌گذارد.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از کتابخانه React
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت تنظیمات سرور]
// ----------------------------------------------------------------------------------------------------
var ServerSettingsPage = function ServerSettingsPage(_ref) {
  var serverStatus = _ref.serverStatus;
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (State)]
  // config: آبجکت حاوی تمام پارامترهای تنظیمات. مقادیر پیش‌فرض برای راهنمایی کاربر قرار داده شده‌اند.
  // showPass: وضعیت نمایش یا مخفی بودن فیلد رمز عبور.
  // loading: وضعیت در حال پردازش بودن درخواست‌ها.
  // ------------------------------------------------------------------------------------------------
  // خط ۴۴ تا ۴۸ فایل admin/server.js را با این جایگزین کنید:
  var _useState = useState({
      host: '',
      user: '',
      password: '',
      password_configured: false,
      password_from_environment: false,
      database: '',
      port: 3306,
      // اینجا آدرس‌های پیش‌فرض را می‌نویسیم تا کاربر ببیند و الگوی صحیح را بداند
      mysqldump_path: 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe',
      mysql_client_path: 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe'
    }),
    _useState2 = _slicedToArray(_useState, 2),
    config = _useState2[0],
    setConfig = _useState2[1];
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    showPass = _useState4[0],
    setShowPass = _useState4[1];
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = useState(''),
    _useState8 = _slicedToArray(_useState7, 2),
    originsText = _useState8[0],
    setOriginsText = _useState8[1];
  var _useState9 = useState(false),
    _useState0 = _slicedToArray(_useState9, 2),
    originsLoading = _useState0[0],
    setOriginsLoading = _useState0[1];
  var _useState1 = useState(false),
    _useState10 = _slicedToArray(_useState1, 2),
    originsReady = _useState10[0],
    setOriginsReady = _useState10[1];
  var _useState11 = useState(true),
    _useState12 = _slicedToArray(_useState11, 2),
    protectionEnabled = _useState12[0],
    setProtectionEnabled = _useState12[1];
  var _useState13 = useState('server'),
    _useState14 = _slicedToArray(_useState13, 2),
    settingsTab = _useState14[0],
    setSettingsTab = _useState14[1]; // تب فعال صفحه تنظیمات: server | appearance

  // ----------------------------------------------------------------------------------------------------
  // [تگ: تم ظاهری]
  // انتخاب تم از فهرست HYTheme؛ ذخیره فقط محلی در localStorage است و به سرور
  // یا حساب کاربری وابسته نیست (کلید hy-theme — جزئیات در core/theme-boot.js).
  // ----------------------------------------------------------------------------------------------------
  var _useState15 = useState(function () {
      return window.HYTheme ? window.HYTheme.get() : 'default';
    }),
    _useState16 = _slicedToArray(_useState15, 2),
    theme = _useState16[0],
    setThemeState = _useState16[1];
  useEffect(function () {
    var timer = setTimeout(function () {
      if (window.lucide) window.lucide.createIcons();
    }, 50);
    return function () {
      return clearTimeout(timer);
    };
  }, [settingsTab]);
  var themeList = window.HYTheme && window.HYTheme.list() || [];
  var applyTheme = function applyTheme(id) {
    if (!window.HYTheme || !window.HYTheme.set(id)) return;
    setThemeState(id);
    var found = themeList.find(function (t) {
      return t.id === id;
    });
    notify.show('موفقیت', "\u062A\u0645 \xAB".concat(found ? found.name : id, "\xBB \u0627\u0639\u0645\u0627\u0644 \u0634\u062F."), 'success');
    // رندر مجدد آیکون‌های Lucide پس از تغییر وضعیت
    setTimeout(function () {
      if (window.lucide) window.lucide.createIcons();
    }, 50);
  };

  // استفاده از توابع کمکی سراسری برای اعلان و دیالوگ (تعریف شده در Main Application)
  var notify = useNotify();
  var dialog = useDialog();

  // ------------------------------------------------------------------------------------------------
  // [تگ: دریافت تنظیمات]
  // دریافت تنظیمات فعلی ذخیره شده در فایل کانفیگ سرور هنگام لود صفحه.
  // ------------------------------------------------------------------------------------------------
  useEffect(function () {
    var loadSettings = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
        var _yield$fetchAPI, ok, data, _t;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.p = _context.n) {
            case 0:
              _context.p = 0;
              _context.n = 1;
              return fetchAPI('/admin/server-settings');
            case 1:
              _yield$fetchAPI = _context.v;
              ok = _yield$fetchAPI.ok;
              data = _yield$fetchAPI.data;
              // ترکیب داده‌های دریافتی با مقادیر پیش‌فرض استیت
              if (ok) setConfig(function (prev) {
                return _objectSpread(_objectSpread({}, prev), data);
              });
              _context.n = 3;
              break;
            case 2:
              _context.p = 2;
              _t = _context.v;
              console.error("Error loading server settings", _t);
            case 3:
              return _context.a(2);
          }
        }, _callee, null, [[0, 2]]);
      }));
      return function loadSettings() {
        return _ref2.apply(this, arguments);
      };
    }();
    loadSettings();
    fetchAPI('/admin/allowed-origins').then(function (_ref3) {
      var ok = _ref3.ok,
        data = _ref3.data;
      if (!ok || !Array.isArray(data.origins)) throw new Error('load failed');
      setOriginsText(data.origins.join('\n'));
      setProtectionEnabled(data.protection_enabled !== false);
      setOriginsReady(true);
    })["catch"](function () {
      return notify.show('خطا', 'دریافت آدرس‌های مجاز ممکن نشد؛ ذخیره غیرفعال است.', 'error');
    });
  }, []);

  // رفرش آیکون‌های Lucide در صورت تغییر وضعیت لودینگ
  useEffect(function () {
    if (window.lucide) window.lucide.createIcons();
  }, [loading]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: ذخیره تنظیمات]
  // ارسال تنظیمات جدید به سرور برای ذخیره‌سازی.
  // شامل نمایش هشدار جدی به کاربر، زیرا تنظیمات غلط باعث از کار افتادن برنامه می‌شود.
  // ------------------------------------------------------------------------------------------------
  var handleSave = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var confirmed, _yield$fetchAPI2, ok, data, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            _context2.n = 1;
            return dialog.ask("تغییر تنظیمات سرور", "هشدار: تغییر اشتباه مشخصات سرور باعث قطع دسترسی کل سیستم به دیتابیس می‌شود. آیا از صحت اطلاعات اطمینان دارید؟", "warning");
          case 1:
            confirmed = _context2.v;
            if (!confirmed) {
              _context2.n = 6;
              break;
            }
            setLoading(true);
            _context2.p = 2;
            _context2.n = 3;
            return fetchAPI('/admin/server-settings', {
              method: 'POST',
              body: config
            });
          case 3:
            _yield$fetchAPI2 = _context2.v;
            ok = _yield$fetchAPI2.ok;
            data = _yield$fetchAPI2.data;
            if (ok) {
              setConfig(function (prev) {
                return _objectSpread(_objectSpread({}, prev), {}, {
                  password: '',
                  password_configured: prev.password_configured || !!prev.password
                });
              });
              notify.show('موفقیت', "تنظیمات با موفقیت در فایل server_config.json ذخیره شد. لطفاً یک بار برنامه پایتون را بازنشانی کنید.", 'success');
            } else {
              notify.show('خطا', data.error || "خطا در ذخیره‌سازی تنظیمات", 'error');
            }
            _context2.n = 5;
            break;
          case 4:
            _context2.p = 4;
            _t2 = _context2.v;
            notify.show('خطای شبکه', "ارتباط با سرور برقرار نشد.", 'error');
          case 5:
            _context2.p = 5;
            setLoading(false);
            return _context2.f(5);
          case 6:
            return _context2.a(2);
        }
      }, _callee2, null, [[2, 4, 5, 6]]);
    }));
    return function handleSave() {
      return _ref4.apply(this, arguments);
    };
  }();
  var saveOrigins = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
      var origins, _yield$fetchAPI3, ok, data, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            origins = originsText.split('\n').map(function (value) {
              return value.trim();
            }).filter(Boolean);
            _context3.n = 1;
            return dialog.ask('دسترسی سایت‌ها', 'فقط آدرس سایت مورد اعتماد را وارد کنید. آدرس اشتباه می‌تواند دسترسی را قطع یا امنیت را کاهش دهد. ادامه می‌دهید؟', 'warning');
          case 1:
            if (_context3.v) {
              _context3.n = 2;
              break;
            }
            return _context3.a(2);
          case 2:
            setOriginsLoading(true);
            _context3.p = 3;
            _context3.n = 4;
            return fetchAPI('/admin/allowed-origins', {
              method: 'POST',
              body: {
                origins: origins
              }
            });
          case 4:
            _yield$fetchAPI3 = _context3.v;
            ok = _yield$fetchAPI3.ok;
            data = _yield$fetchAPI3.data;
            if (ok) {
              _context3.n = 5;
              break;
            }
            notify.show('خطا', data.error || 'ذخیره آدرس‌ها ممکن نشد.', 'error');
            return _context3.a(2);
          case 5:
            setOriginsText(data.origins.join('\n'));
            notify.show('موفقیت', 'آدرس‌های مجاز ذخیره شدند.', 'success');
            _context3.n = 7;
            break;
          case 6:
            _context3.p = 6;
            _t3 = _context3.v;
            notify.show('خطا', 'ارتباط با سرور برقرار نشد؛ نتیجه را دوباره بررسی کنید.', 'error');
          case 7:
            _context3.p = 7;
            setOriginsLoading(false);
            return _context3.f(7);
          case 8:
            return _context3.a(2);
        }
      }, _callee3, null, [[3, 6, 7, 8]]);
    }));
    return function saveOrigins() {
      return _ref5.apply(this, arguments);
    };
  }();
  var toggleOriginProtection = /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4() {
      var next, message, _yield$fetchAPI4, ok, data, _t4;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            next = !protectionEnabled;
            message = next ? 'محافظت دوباره فعال می‌شود و فقط سایت‌های مجاز دسترسی مرورگری دارند.' : 'هشدار: با خاموش‌کردن محافظت، سایت‌های دیگر هم می‌توانند از مرورگر به سرور درخواست بدهند و امنیت کمتر می‌شود. ادامه می‌دهید؟';
            _context4.n = 1;
            return dialog.ask(next ? 'فعال‌کردن محافظت سایت‌ها' : 'خاموش‌کردن محافظت سایت‌ها', message, 'warning');
          case 1:
            if (_context4.v) {
              _context4.n = 2;
              break;
            }
            return _context4.a(2);
          case 2:
            setOriginsLoading(true);
            _context4.p = 3;
            _context4.n = 4;
            return fetchAPI('/admin/allowed-origins', {
              method: 'POST',
              body: {
                protection_enabled: next
              }
            });
          case 4:
            _yield$fetchAPI4 = _context4.v;
            ok = _yield$fetchAPI4.ok;
            data = _yield$fetchAPI4.data;
            if (ok) {
              _context4.n = 5;
              break;
            }
            notify.show('خطا', data.error || 'تغییر وضعیت ممکن نشد.', 'error');
            return _context4.a(2);
          case 5:
            setProtectionEnabled(data.protection_enabled);
            notify.show('موفقیت', next ? 'محافظت سایت‌ها فعال شد.' : 'محافظت سایت‌ها خاموش شد؛ امنیت کمتر است.', 'success');
            _context4.n = 7;
            break;
          case 6:
            _context4.p = 6;
            _t4 = _context4.v;
            notify.show('خطا', 'نتیجه تغییر نامشخص است؛ صفحه را دوباره باز و وضعیت را بررسی کنید.', 'error');
          case 7:
            _context4.p = 7;
            setOriginsLoading(false);
            return _context4.f(7);
          case 8:
            return _context4.a(2);
        }
      }, _callee4, null, [[3, 6, 7, 8]]);
    }));
    return function toggleOriginProtection() {
      return _ref6.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری]
  // ساختار فرم تنظیمات شامل کارت‌های شیشه‌ای، اینپوت‌ها و توضیحات راهنما.
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-8 overflow-y-auto custom-scroll",
    dir: "rtl"
  }, /*#__PURE__*/React.createElement("header", {
    className: "mb-8 pb-6 border-b border-white/5"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-3xl font-black text-white tracking-tight flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "server",
    className: "w-8 h-8 text-blue-400"
  }), settingsTab === 'server' ? 'تنظیمات هسته سیستم' : 'ظاهر برنامه', /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "settings",
    label: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A"
  })), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-sm mt-1 font-medium"
  }, settingsTab === 'server' ? 'پیکربندی پارامترهای اتصال به سرور MySQL' : 'انتخاب تم و ظاهر کلی برنامه')), /*#__PURE__*/React.createElement("div", {
    className: "inline-flex gap-1 p-1.5 mb-6 rounded-2xl bg-white/[0.04] border border-white/10 shadow-inner",
    role: "tablist",
    "aria-label": "\u0628\u062E\u0634\u200C\u0647\u0627\u06CC \u062A\u0646\u0638\u06CC\u0645\u0627\u062A"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "tab",
    "aria-selected": settingsTab === 'server',
    onClick: function onClick() {
      return setSettingsTab('server');
    },
    className: "px-5 py-2.5 rounded-xl text-sm font-black transition-all ".concat(settingsTab === 'server' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-white')
  }, "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0633\u0631\u0648\u0631"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "tab",
    "aria-selected": settingsTab === 'appearance',
    onClick: function onClick() {
      return setSettingsTab('appearance');
    },
    className: "px-5 py-2.5 rounded-xl text-sm font-black transition-all ".concat(settingsTab === 'appearance' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-white')
  }, "\u0638\u0627\u0647\u0631 \u0628\u0631\u0646\u0627\u0645\u0647")), settingsTab === 'server' && /*#__PURE__*/React.createElement("div", {
    className: "max-w-2xl mx-auto glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"
  }), /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-4 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "database",
    className: "w-5 h-5 text-blue-400"
  }), "\u0627\u062A\u0635\u0627\u0644 \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 (MySQL)"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 relative z-10"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0622\u062F\u0631\u0633 \u0633\u0631\u0648\u0631 (Host)",
    value: config.host,
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        host: e.target.value
      }));
    },
    dir: "ltr",
    className: "text-center font-mono text-blue-300",
    placeholder: "127.0.0.1"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u067E\u0648\u0631\u062A (Port)",
    type: "number",
    value: config.port,
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        port: parseInt(e.target.value) || 0
      }));
    },
    dir: "ltr",
    className: "text-center font-mono",
    placeholder: "3306"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633",
    value: config.user,
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        user: e.target.value
      }));
    },
    dir: "ltr",
    className: "text-center",
    placeholder: "root"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0646\u0627\u0645 \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 (Schema)",
    value: config.database,
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        database: e.target.value
      }));
    },
    dir: "ltr",
    className: "text-center text-nexus-accent font-bold",
    placeholder: "HY"
  }), /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-2 relative"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 MySQL",
    type: showPass ? "text" : "password",
    value: config.password,
    disabled: config.password_from_environment,
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        password: e.target.value
      }));
    },
    dir: "rtl",
    className: "nexus-input w-full px-3 py-2 text-sm placeholder-gray-500 text-center font-mono",
    placeholder: config.password_from_environment ? "رمز از محیط سرور تأمین می‌شود" : config.password_configured ? "برای حفظ رمز فعلی خالی بگذارید" : "رمز جدید را وارد کنید"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setShowPass(!showPass);
    },
    className: "absolute left-3 top-9 text-gray-500 hover:text-white transition-colors"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": showPass ? "eye-off" : "eye",
    className: "w-5 h-5"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-6 rounded-[2rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-4 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "folder-cog",
    className: "w-5 h-5 text-orange-400"
  }), "\u0645\u0633\u06CC\u0631 \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC \u0627\u062C\u0631\u0627\u06CC\u06CC (Binaries)"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-orange-500/5 border border-orange-500/20 rounded-xl text-xs text-orange-300 leading-relaxed mb-4"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "info",
    className: "w-4 h-4 inline-block ml-1 align-middle"
  }), "\u0628\u0631\u0627\u06CC \u0628\u06A9\u200C\u0622\u067E \u0648 \u0631\u06CC\u0633\u062A\u0648\u0631\u060C \u0633\u06CC\u0633\u062A\u0645 \u0646\u06CC\u0627\u0632 \u062F\u0627\u0631\u062F \u0628\u062F\u0627\u0646\u062F MySQL \u06A9\u062C\u0627 \u0646\u0635\u0628 \u0634\u062F\u0647 \u0627\u0633\u062A. \u0622\u062F\u0631\u0633 \u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC ", /*#__PURE__*/React.createElement("b", null, "mysqldump.exe"), " \u0648 ", /*#__PURE__*/React.createElement("b", null, "mysql.exe"), " \u0631\u0627 \u062F\u0631 \u0632\u06CC\u0631 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F."), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0645\u0633\u06CC\u0631 \u0641\u0627\u06CC\u0644 mysqldump.exe (\u0628\u0631\u0627\u06CC \u0628\u06A9\u200C\u0622\u067E)",
    value: config.mysqldump_path || '',
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        mysqldump_path: e.target.value
      }));
    },
    dir: "ltr",
    className: "text-left font-mono text-xs text-gray-300",
    placeholder: "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0645\u0633\u06CC\u0631 \u0641\u0627\u06CC\u0644 mysql.exe (\u0628\u0631\u0627\u06CC \u0631\u06CC\u0633\u062A\u0648\u0631)",
    value: config.mysql_client_path || '',
    onChange: function onChange(e) {
      return setConfig(_objectSpread(_objectSpread({}, config), {}, {
        mysql_client_path: e.target.value
      }));
    },
    dir: "ltr",
    className: "text-left font-mono text-xs text-gray-300",
    placeholder: "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-6 rounded-[2rem] border border-white/10 my-6",
    dir: "rtl"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-3"
  }, "\u062F\u0633\u062A\u0631\u0633\u06CC \u0633\u0627\u06CC\u062A\u200C\u0647\u0627"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-gray-300 leading-7"
  }, "\u0628\u0631\u0646\u0627\u0645\u0647 \u0627\u0632 \u0622\u062F\u0631\u0633 \u062E\u0648\u062F\u0634 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0641\u0642\u0637 \u0627\u06AF\u0631 \u0633\u0627\u06CC\u062A \u062C\u062F\u0627\u06AF\u0627\u0646\u0647 \u0648 \u0645\u0648\u0631\u062F \u0627\u0639\u062A\u0645\u0627\u062F\u06CC \u0628\u0627\u06CC\u062F \u0628\u0647 \u0633\u0631\u0648\u0631 \u0648\u0635\u0644 \u0634\u0648\u062F\u060C \u0622\u062F\u0631\u0633 \u062F\u0642\u06CC\u0642 \u0622\u0646 \u0631\u0627 \u0628\u0627 HTTPS \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F\u061B \u0647\u0631 \u0622\u062F\u0631\u0633 \u062F\u0631 \u06CC\u06A9 \u062E\u0637. \u0648\u0642\u062A\u06CC \u0645\u062D\u0627\u0641\u0638\u062A \u0641\u0639\u0627\u0644 \u0627\u0633\u062A\u060C \u0641\u0647\u0631\u0633\u062A \u062E\u0627\u0644\u06CC \u062F\u0633\u062A\u0631\u0633\u06CC \u0633\u0627\u06CC\u062A \u062C\u062F\u0627\u06AF\u0627\u0646\u0647 \u0631\u0627 \u0645\u062C\u0627\u0632 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F."), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-orange-300 leading-6 mt-2"
  }, "\u0622\u062F\u0631\u0633 \u0627\u0634\u062A\u0628\u0627\u0647 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0627\u0631\u062A\u0628\u0627\u0637 \u0631\u0627 \u0642\u0637\u0639 \u06CC\u0627 \u0627\u0645\u0646\u06CC\u062A \u0631\u0627 \u06A9\u0645 \u06A9\u0646\u062F. \u0627\u06CC\u0646 \u062A\u0646\u0638\u06CC\u0645 \u0628\u0647\u200C\u062A\u0646\u0647\u0627\u06CC\u06CC \u0628\u0631\u0646\u0627\u0645\u0647 \u0631\u0627 \u0631\u0648\u06CC \u0627\u06CC\u0646\u062A\u0631\u0646\u062A \u0645\u0646\u062A\u0634\u0631 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F."), /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-sm mt-3 font-bold ".concat(protectionEnabled ? 'text-emerald-300' : 'text-red-300')
  }, protectionEnabled ? 'محافظت سایت‌ها فعال است.' : 'هشدار: محافظت سایت‌ها خاموش است؛ امنیت کمتر است.'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": !protectionEnabled,
    disabled: !originsReady || originsLoading || !serverStatus,
    onClick: toggleOriginProtection,
    className: "mt-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 disabled:opacity-50"
  }, protectionEnabled ? 'خاموش‌کردن محافظت سایت‌ها' : 'فعال‌کردن محافظت سایت‌ها'), /*#__PURE__*/React.createElement("label", {
    htmlFor: "allowed-origins",
    className: "block text-sm text-gray-200 mt-4 mb-2"
  }, "\u0622\u062F\u0631\u0633 \u0633\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u0645\u062C\u0627\u0632"), /*#__PURE__*/React.createElement("textarea", {
    id: "allowed-origins",
    dir: "ltr",
    rows: "3",
    value: originsText,
    onChange: function onChange(e) {
      return setOriginsText(e.target.value);
    },
    disabled: !originsReady,
    placeholder: "https://example.com",
    className: "w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white text-left"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: !originsReady || originsLoading || !serverStatus,
    onClick: saveOrigins,
    className: "mt-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 disabled:opacity-50"
  }, "\u0630\u062E\u06CC\u0631\u0647 \u0622\u062F\u0631\u0633\u200C\u0647\u0627\u06CC \u0645\u062C\u0627\u0632")), /*#__PURE__*/React.createElement("div", {
    className: "bg-blue-500/5 border border-blue-500/20 p-5 rounded-2xl flex items-start gap-4 mb-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-2 bg-blue-500/20 rounded-lg text-blue-400"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "info",
    className: "w-5 h-5"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-blue-200 font-bold text-sm mb-1"
  }, "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0633\u06CC\u0633\u062A\u0645\u06CC:"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-gray-400 leading-relaxed"
  }, "\u0631\u0645\u0632 \u0630\u062E\u06CC\u0631\u0647\u200C\u0634\u062F\u0647 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \u062F\u0631 \u0635\u0648\u0631\u062A \u0642\u0637\u0639 \u0627\u062A\u0635\u0627\u0644\u060C \u0627\u0632 \u0627\u0628\u0632\u0627\u0631 \u062A\u0646\u0638\u06CC\u0645 \u0631\u0645\u0632 \u0628\u0627\u0646\u06A9 \u062F\u0631 \u0631\u0627\u06CC\u0627\u0646\u0647 \u0633\u0631\u0648\u0631 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F\u061B \u062D\u0630\u0641 \u0641\u0627\u06CC\u0644 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0627\u062A\u0635\u0627\u0644 \u0631\u0627 \u0642\u0637\u0639 \u06A9\u0646\u062F."))), /*#__PURE__*/React.createElement("button", {
    onClick: handleSave,
    disabled: loading || !serverStatus,
    className: "w-full py-4 rounded-2xl font-black text-white text-sm shadow-xl transition-all flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:grayscale"
  }, loading ? /*#__PURE__*/React.createElement("i", {
    "data-lucide": "refresh-cw",
    className: "animate-spin w-5 h-5"
  }) : /*#__PURE__*/React.createElement("i", {
    "data-lucide": "save",
    className: "w-5 h-5"
  }), /*#__PURE__*/React.createElement("span", null, "\u0630\u062E\u06CC\u0631\u0647 \u0648 \u062B\u0628\u062A \u0646\u0647\u0627\u06CC\u06CC \u062F\u0631 \u0647\u0633\u062A\u0647"))), settingsTab === 'appearance' && /*#__PURE__*/React.createElement("div", {
    className: "max-w-2xl mx-auto glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mb-8 relative z-10 border-t border-white/5 pt-6"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-1 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "palette",
    className: "w-5 h-5 text-blue-400"
  }), "\u0638\u0627\u0647\u0631 \u0628\u0631\u0646\u0627\u0645\u0647 (\u062A\u0645)"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-gray-400 mb-4"
  }, "\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0645 \u0641\u0642\u0637 \u0631\u0648\u06CC \u0647\u0645\u06CC\u0646 \u0631\u0627\u06CC\u0627\u0646\u0647 \u0630\u062E\u06CC\u0631\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0628\u0647 \u062D\u0633\u0627\u0628 \u06A9\u0627\u0631\u0628\u0631\u06CC \u0648\u0627\u0628\u0633\u062A\u0647 \u0646\u06CC\u0633\u062A\u061B \u062A\u0645 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u0639\u06CC\u0646 \u0638\u0627\u0647\u0631 \u0641\u0639\u0644\u06CC \u0628\u0631\u0646\u0627\u0645\u0647 \u0627\u0633\u062A."), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
    id: "theme-list"
  }, themeList.map(function (t) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: t.id,
      onClick: function onClick() {
        return applyTheme(t.id);
      },
      "aria-pressed": theme === t.id,
      className: "theme-option rounded-xl border px-3 py-3 text-right transition-all ".concat(theme === t.id ? 'border-blue-500/50 bg-blue-500/10' : 'border-white/10 bg-white/5 hover:border-white/20')
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 justify-between"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-sm font-bold text-white"
    }, t.name), theme === t.id && /*#__PURE__*/React.createElement("svg", {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "3",
      className: "w-4 h-4 text-blue-400 shrink-0",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("path", {
      strokeLinecap: "round",
      strokeLinejoin: "round",
      d: "M5 13l4 4L19 7"
    }))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-1.5 mt-2",
      dir: "ltr"
    }, t.swatches.map(function (c, i) {
      return /*#__PURE__*/React.createElement("span", {
        key: i,
        className: "w-4 h-4 rounded-full border border-white/10",
        style: {
          background: c
        }
      });
    })));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center mt-12 opacity-10 grayscale invert pointer-events-none"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/static/logo.png",
    alt: "",
    className: "h-12 w-auto"
  })));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// اتصال کامپوننت به شیء window جهت دسترسی در سایر فایل‌ها بدون نیاز به ایمپورت ماژولار.
// ----------------------------------------------------------------------------------------------------
window.ServerSettingsPage = ServerSettingsPage;
