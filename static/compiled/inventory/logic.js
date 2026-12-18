// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/inventory/logic.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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
// فایل: inventory/logic.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول منطق:
// این فایل حاوی هوک سفارشی `useInventoryLogic` است که مغز متفکر داشبورد انبار محسوب می‌شود.
// تمام محاسبات آماری، ارتباط با API، تولید لیست خرید و مدیریت وضعیت‌ها در اینجا انجام می‌شود
// و داده‌های آماده نمایش را به لایه View (فایل JSX) ارسال می‌کند.
// ====================================================================================================

var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useCallback = _React.useCallback,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: توابع کمکی فرمت‌دهی]
// این توابع خارج از هوک تعریف شده‌اند تا مستقل باشند و در صورت نیاز مجدداً استفاده شوند.
// ----------------------------------------------------------------------------------------------------
var formatDecimal = function formatDecimal(num) {
  if (num === undefined || num === null || isNaN(num)) return '0.00';
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};
var formatInteger = function formatInteger(num) {
  if (num === undefined || num === null || isNaN(num)) return '0';
  return Number(num).toLocaleString('en-US');
};
var getPartCodeInv = function getPartCodeInv(item, config) {
  var _config$item$type;
  if (!item) return "---";
  if (item.part_code) return item.part_code;
  var prefix = config && ((_config$item$type = config[item.type]) === null || _config$item$type === void 0 ? void 0 : _config$item$type.prefix) || "PRT";
  var numeric = String(item.id || 0).padStart(9, '0');
  return "".concat(prefix).concat(numeric);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک منطق اصلی]
// ----------------------------------------------------------------------------------------------------
window.useInventoryLogic = function () {
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (State)]
  // ------------------------------------------------------------------------------------------------
  var _useState = useState(null),
    _useState2 = _slicedToArray(_useState, 2),
    stats = _useState2[0],
    setStats = _useState2[1];
  var _useState3 = useState(null),
    _useState4 = _slicedToArray(_useState3, 2),
    config = _useState4[0],
    setConfig = _useState4[1];
  var _useState5 = useState(true),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = useState(true),
    _useState8 = _slicedToArray(_useState7, 2),
    usdLoading = _useState8[0],
    setUsdLoading = _useState8[1];
  var loadSequence = useRef(0);
  // آخرین نرخ ذخیره‌شده در مرورگر: صفحه بلافاصله با همین عدد بالا می‌آید و بعد تازه می‌شود
  var _useState9 = useState(function () {
      return window.readLastUsdInfo ? window.readLastUsdInfo() : null;
    }),
    _useState0 = _slicedToArray(_useState9, 2),
    lastUsd = _useState0[0],
    setLastUsd = _useState0[1];
  var _useState1 = useState('overview'),
    _useState10 = _slicedToArray(_useState1, 2),
    activeTab = _useState10[0],
    setActiveTab = _useState10[1];
  var manualRequest = useRef(0);
  var manualUsd = window.useManualUsd(/*#__PURE__*/function () {
    var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(price) {
      var seq, _result$data, result, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            seq = ++manualRequest.current;
            _context.p = 1;
            _context.n = 2;
            return fetchAPI('/inventory/stats?manual_usd=' + encodeURIComponent(price));
          case 2:
            result = _context.v;
            if (result.ok && seq === manualRequest.current) setStats(result.data);else if (!result.ok) notify.show('خطا', ((_result$data = result.data) === null || _result$data === void 0 ? void 0 : _result$data.code) === 'INVALID_PURCHASE_LINKS' ? result.data.error : 'محاسبه با نرخ دستی انجام نشد', 'error');
            _context.n = 4;
            break;
          case 3:
            _context.p = 3;
            _t = _context.v;
            console.error(_t);
            notify.show('خطا', 'محاسبه با نرخ دستی انجام نشد', 'error');
          case 4:
            return _context.a(2);
        }
      }, _callee, null, [[1, 3]]);
    }));
    return function (_x) {
      return _ref.apply(this, arguments);
    };
  }());

  // استفاده از هوک نوتیفیکیشن (فرض بر وجود آن در محیط)
  var notify = typeof useNotify === 'function' ? useNotify() : {
    show: console.log
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: دریافت اطلاعات]
  // ------------------------------------------------------------------------------------------------
  var loadStats = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
    var sequence, applyStats, _statsRes$data, _yield$Promise$all, _yield$Promise$all2, statsRes, configRes, fresh, _fresh$data, _t2;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          sequence = ++loadSequence.current;
          setLoading(true);
          setUsdLoading(true);
          applyStats = function applyStats(data) {
            setStats(data);
            if (data && data.live_usd_price > 0) {
              if (window.saveLastUsdInfo) {
                window.saveLastUsdInfo(data.live_usd_price, data.usd_date, data.usd_updated_at);
              }
              setLastUsd({
                price: data.live_usd_price,
                date: data.usd_date || '',
                updatedAt: data.usd_updated_at || 0
              });
            }
          };
          _context2.p = 1;
          _context2.n = 2;
          return Promise.all([fetchAPI('/inventory/stats?cached=1'), fetchAPI('/settings/config')]);
        case 2:
          _yield$Promise$all = _context2.v;
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
          statsRes = _yield$Promise$all2[0];
          configRes = _yield$Promise$all2[1];
          if (!(sequence !== loadSequence.current)) {
            _context2.n = 3;
            break;
          }
          return _context2.a(2);
        case 3:
          if (!(!statsRes.ok && ((_statsRes$data = statsRes.data) === null || _statsRes$data === void 0 ? void 0 : _statsRes$data.code) === 'INVALID_PURCHASE_LINKS')) {
            _context2.n = 4;
            break;
          }
          notify.show('خطا', statsRes.data.error, 'error');
          return _context2.a(2);
        case 4:
          if (statsRes.ok && !manualUsd.manualRef.current) applyStats(statsRes.data);
          if (configRes.ok) setConfig(configRes.data);else notify.show('خطا', 'عدم دریافت اطلاعات آماری', 'error');
          setLoading(false);
          // پس از نمایش آمار، نرخ روز و محاسبات تازه در پس‌زمینه دریافت می‌شوند.
          _context2.n = 5;
          return fetchAPI('/inventory/stats');
        case 5:
          fresh = _context2.v;
          if (!(sequence !== loadSequence.current)) {
            _context2.n = 6;
            break;
          }
          return _context2.a(2);
        case 6:
          if (fresh.ok) {
            if (manualUsd.manualRef.current) {
              if (fresh.data.usd_status === 'online' && fresh.data.live_usd_price > 0) {
                if (window.saveLastUsdInfo) window.saveLastUsdInfo(fresh.data.live_usd_price, fresh.data.usd_date, fresh.data.usd_updated_at);
                manualUsd.offer(fresh.data.live_usd_price, function () {
                  manualRequest.current++;
                  applyStats(fresh.data);
                });
              }
            } else applyStats(fresh.data);
          } else {
            if (((_fresh$data = fresh.data) === null || _fresh$data === void 0 ? void 0 : _fresh$data.code) === 'INVALID_PURCHASE_LINKS') notify.show('خطا', fresh.data.error, 'error');
            setStats(function (previous) {
              return previous ? _objectSpread(_objectSpread({}, previous), {}, {
                usd_status: 'offline'
              }) : previous;
            });
          }
          _context2.n = 8;
          break;
        case 7:
          _context2.p = 7;
          _t2 = _context2.v;
          console.error(_t2);
          if (sequence === loadSequence.current) {
            setStats(function (previous) {
              return previous ? _objectSpread(_objectSpread({}, previous), {}, {
                usd_status: 'offline'
              }) : previous;
            });
          }
        case 8:
          _context2.p = 8;
          if (sequence === loadSequence.current) {
            setLoading(false);
            setUsdLoading(false);
          }
          return _context2.f(8);
        case 9:
          return _context2.a(2);
      }
    }, _callee2, null, [[1, 7, 8, 9]]);
  })), []);
  useEffect(function () {
    loadStats();
    var timer = setInterval(loadStats, 600000);
    return function () {
      clearInterval(timer);
      loadSequence.current++;
    };
  }, [loadStats]);

  // رندر مجدد آیکون‌ها هنگام تغییر تب یا دریافت داده جدید
  useEffect(function () {
    if (window.lucide) window.lucide.createIcons();
  }, [stats, activeTab]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: چاپ لیست کسری]
  // منطق تولید HTML برای پرینت در اینجا کپسوله شده است.
  // ------------------------------------------------------------------------------------------------
  var handlePrintShortages = function handlePrintShortages() {
    if (!stats || !stats.shortages || stats.shortages.length === 0) return;
    var printWindow = window.open('', '_blank');
    var today = typeof getJalaliDate === 'function' ? getJalaliDate() : new Date().toLocaleDateString('fa-IR');
    var htmlContent = "\n            <html lang=\"fa\" dir=\"rtl\">\n            <head>\n                <title>\u0644\u06CC\u0633\u062A \u0633\u0641\u0627\u0631\u0634 \u062E\u0631\u06CC\u062F - ".concat(today, "</title>\n                <style>\n                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }\n                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }\n\n                    body { font-family: 'Vazirmatn', sans-serif; padding: 20px; color: #000; }\n                    h2 { text-align: center; margin-bottom: 5px; border-bottom: 2px solid #333; padding-bottom: 10px; }\n                    .meta { text-align: center; font-size: 12px; margin-bottom: 20px; color: #555; }\n                    table { width: 100%; border-collapse: collapse; font-size: 10px; }\n                    th, td { border: 1px solid #444; padding: 6px; text-align: center; vertical-align: middle; }\n                    th { background-color: #eee; font-weight: bold; }\n                    .ltr { direction: ltr; display: inline-block; font-family: 'Vazirmatn', sans-serif; font-weight: bold; }\n                    .text-right { text-align: right; }\n                    .empty-col { background-color: #fff; }\n                    @media print { \n                        body { -webkit-print-color-adjust: exact; }\n                        th { background-color: #eee !important; }\n                    }\n                </style>\n            </head>\n            <body data-report-name=\"inventory\">\n                <h2>\u0644\u06CC\u0633\u062A \u0633\u0641\u0627\u0631\u0634 \u062E\u0631\u06CC\u062F \u0642\u0637\u0639\u0627\u062A (\u06A9\u0633\u0631\u06CC \u0627\u0646\u0628\u0627\u0631)</h2>\n                <div class=\"meta\">\u062A\u0627\u0631\u06CC\u062E \u06AF\u0632\u0627\u0631\u0634: ").concat(today, " | \u062A\u0639\u062F\u0627\u062F \u0627\u0642\u0644\u0627\u0645: ").concat(stats.shortages.length, "</div>\n                <table>\n                    <thead>\n                        <tr>\n                            <th style=\"width: 5%\">#</th>\n                            <th style=\"width: 11%\">\u06A9\u062F \u0627\u062E\u062A\u0635\u0627\u0635\u06CC</th>\n                            <th style=\"width: 16%\">\u0642\u0637\u0639\u0647 / \u0645\u0642\u062F\u0627\u0631</th>\n                            <th style=\"width: 9%\">\u067E\u06A9\u06CC\u062C</th>\n                            <th style=\"width: 16%\">\u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC</th>\n                            <th style=\"width: 9%\">\u0641\u0631\u0648\u0634\u0646\u062F\u0647 \u0642\u0628\u0644\u06CC</th>\n                            <th style=\"width: 9%\">\u0645\u062D\u0644 \u0627\u0646\u0628\u0627\u0631</th>\n                            <th style=\"width: 7%\">\u0645\u0648\u062C\u0648\u062F\u06CC</th>\n                            <th style=\"width: 8%\">\u0646\u0642\u0637\u0647 \u0633\u0641\u0627\u0631\u0634</th>\n                            <th style=\"width: 10%\">\u062A\u0639\u062F\u0627\u062F \u062E\u0631\u06CC\u062F (\u062F\u0633\u062A\u06CC)</th>\n                        </tr>\n                    </thead>\n                    <tbody>\n        ");
    stats.shortages.forEach(function (item, index) {
      var specs = [item.type, item.watt ? item.watt : null, item.tolerance ? item.tolerance : null, item.tech ? item.tech : null].filter(Boolean).join(' | ');
      var pCode = getPartCodeInv(item, config);
      // مقدار خالی در یک قطعه واقعی نباید ستون‌های چاپ را جابه‌جا کند؛ پس همان خط تیره می‌آید.
      var field = function field(value) {
        return value == null || value === '' ? '—' : String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      };
      htmlContent += "\n                <tr>\n                    <td>".concat(index + 1, "</td>\n                    <td><span class=\"ltr\">").concat(field(pCode), "</span></td>\n                    <td class=\"text-right\"><span class=\"ltr\">").concat(field(item.val), "</span></td>\n                    <td><span class=\"ltr\">").concat(field(item.pkg), "</span></td>\n                    <td class=\"text-right\">").concat(field(specs), "</td>\n                    <td>").concat(field(item.vendor), "</td>\n                    <td>").concat(field(item.loc), "</td>\n                    <td>").concat(field(item.qty), "</td>\n                    <td>").concat(field(item.min), "</td>\n                    <td class=\"empty-col\"></td>\n                </tr>\n            ");
    });

    // توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
    var authToken = typeof getAuthToken === 'function' ? getAuthToken() : '';
    var authHeader = authToken ? "<meta name=\"print-auth-token\" content=\"".concat(authToken, "\">") : '';
    htmlContent += "</tbody></table>".concat(authHeader, "<script src=\"/static/js/core/print-profile.js\"></script><script src=\"/static/js/core/print-preview.js\"></script></body></html>");
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: محاسبات آماری]
  // این مقادیر از روی داده‌های خام (stats) محاسبه شده و به View پاس داده می‌شوند.
  // ------------------------------------------------------------------------------------------------
  var derivedStats = function derivedStats() {
    var _stats$shortages;
    if (!stats) return {};
    var totalItems = stats.total_items || 0;
    var totalQty = stats.total_quantity || 0;
    var totalCategories = stats.categories ? Object.keys(stats.categories).length : 0;
    var healthScore = totalItems > 0 ? Math.round((totalItems - (((_stats$shortages = stats.shortages) === null || _stats$shortages === void 0 ? void 0 : _stats$shortages.length) || 0)) / totalItems * 100) : 100;
    var categories = stats.categories || {};
    var maxCategoryVal = Math.max.apply(Math, _toConsumableArray(Object.values(categories).map(function (c) {
      return c.value;
    }))) || 1;
    var topCategory = "---";
    Object.entries(categories).forEach(function (_ref3) {
      var _ref4 = _slicedToArray(_ref3, 2),
        name = _ref4[0],
        data = _ref4[1];
      if (data.value === maxCategoryVal) topCategory = name;
    });
    var avgPrice = totalQty > 0 ? stats.total_value_toman / totalQty : 0;
    return {
      totalItems: totalItems,
      totalQty: totalQty,
      totalCategories: totalCategories,
      healthScore: healthScore,
      maxCategoryVal: maxCategoryVal,
      topCategory: topCategory,
      avgPrice: avgPrice
    };
  };

  // قیمت نمایشی: اگر پاسخ سرور آمده باشد از آن، وگرنه از حافظهٔ مرورگر
  var usdPrice = manualUsd.selection && manualUsd.selection.price || (stats ? stats.live_usd_price || 0 : lastUsd && lastUsd.price || 0);
  var usdDate = stats && stats.usd_date || lastUsd && lastUsd.date || '';
  var usdUpdatedAt = stats && Number(stats.usd_updated_at) || lastUsd && lastUsd.updatedAt || 0;
  var usdStatus = window.resolveUsdStatus ? window.resolveUsdStatus(stats && stats.usd_status, usdLoading) : usdLoading ? 'fetching' : 'offline';
  return _objectSpread(_objectSpread({
    // داده‌ها و وضعیت‌ها
    stats: stats,
    config: config,
    loading: loading,
    usdLoading: usdLoading,
    manualUsd: manualUsd,
    activeTab: activeTab,
    lastUsd: lastUsd,
    // وضعیت نرخ دلار (برای نشان تیک/دایره/ضربدر کنار قیمت)
    usdPrice: usdPrice,
    usdDate: usdDate,
    usdStatus: usdStatus,
    usdUpdatedAt: usdUpdatedAt,
    usdErrorCode: stats && stats.usd_error_code || '',
    // توابع تغییر وضعیت
    setActiveTab: setActiveTab,
    loadStats: loadStats,
    handlePrintShortages: handlePrintShortages
  }, derivedStats()), {}, {
    // توابع کمکی
    helpers: {
      formatDecimal: formatDecimal,
      formatInteger: formatInteger,
      getPartCodeInv: getPartCodeInv,
      toShamsi: window.toShamsi || function (d) {
        return d;
      } // اطمینان از وجود تابع تبدیل تاریخ
    }
  });
};
