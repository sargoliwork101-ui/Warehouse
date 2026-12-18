// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/log/logic.js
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
/**
 * ====================================================================================================
 * فایل: log page-logic.js
 * نسخه: 0.113 (Logic Layer - مغز متفکر صفحه لاگ)
 * توضیحات:
 * این فایل تمامی محاسبات، ارتباط با سرور و مدیریت وضعیت (State) صفحه تاریخچه را بر عهده دارد.
 * هیچ کد UI (تگ‌های HTML/JSX) در این فایل وجود ندارد.
 * ====================================================================================================
 */

window.useLogLogic = function () {
  // استخراج هوک‌های مورد نیاز از React
  var _React = React,
    useState = _React.useState,
    useEffect = _React.useEffect,
    useCallback = _React.useCallback,
    useMemo = _React.useMemo;

  // دسترسی به ابزارهای سراسری
  var fetchAPI = window.fetchAPI;
  var notify = window.useNotify ? window.useNotify() : {
    show: function show(t, m) {
      return console.log(t, m);
    }
  };
  var dialog = window.useDialog ? window.useDialog() : {
    ask: function ask() {
      return Promise.resolve(true);
    }
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: توابع کمکی داخلی]
  // این توابع عیناً از Extra Pages کپی شده‌اند تا این ماژول کاملاً مستقل باشد.
  // ------------------------------------------------------------------------------------------------
  var toEnglishDigits = function toEnglishDigits(str) {
    if (!str) return str;
    return String(str).replace(/[۰-۹]/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);
    }).replace(/\//g, '/');
  };
  var toPersianDigits = function toPersianDigits(str) {
    if (!str) return str;
    return String(str).replace(/[0-9]/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹"[d];
    });
  };
  var getPartCodeLog = function getPartCodeLog(l, config) {
    var _config$l$type;
    if (!l) return "---";
    // اولویت با کد ذخیره شده در دیتابیس است
    if (l.part_code) return l.part_code;

    // حالت رزرو برای لاگ‌های قدیمی (تولید از روی ID)
    var prefix = config && ((_config$l$type = config[l.type]) === null || _config$l$type === void 0 ? void 0 : _config$l$type.prefix) || "PRT";
    var numeric = String(l.part_id || 0).padStart(9, '0');
    return "".concat(prefix).concat(numeric);
  };

  // لیست ماه‌های شمسی برای استفاده در فیلترها
  var persianMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

  // ------------------------------------------------------------------------------------------------
  // [تگ: State Management]
  // ------------------------------------------------------------------------------------------------
  var _useState = useState([]),
    _useState2 = _slicedToArray(_useState, 2),
    logList = _useState2[0],
    setLogList = _useState2[1];
  var _useState3 = useState(null),
    _useState4 = _slicedToArray(_useState3, 2),
    config = _useState4[0],
    setConfig = _useState4[1];
  var _useState5 = useState(true),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = useState({
      general: "",
      user: "",
      operation: "",
      startDate: "",
      endDate: ""
    }),
    _useState8 = _slicedToArray(_useState7, 2),
    filters = _useState8[0],
    setFilters = _useState8[1];
  var _useState9 = useState({
      open: false,
      log: null
    }),
    _useState0 = _slicedToArray(_useState9, 2),
    editModal = _useState0[0],
    setEditModal = _useState0[1];

  // ------------------------------------------------------------------------------------------------
  // [تگ: ارتباط با سرور - لود دیتا]
  // ------------------------------------------------------------------------------------------------
  var loadLogs = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$Promise$all, _yield$Promise$all2, logRes, configRes, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          setLoading(true);
          _context.p = 1;
          _context.n = 2;
          return Promise.all([fetchAPI('/log'), fetchAPI('/settings/config')]);
        case 2:
          _yield$Promise$all = _context.v;
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
          logRes = _yield$Promise$all2[0];
          configRes = _yield$Promise$all2[1];
          if (logRes.ok) setLogList(logRes.data);
          if (configRes.ok) setConfig(configRes.data);
          setLoading(false);
          _context.n = 4;
          break;
        case 3:
          _context.p = 3;
          _t = _context.v;
          setLoading(false);
        case 4:
          return _context.a(2);
      }
    }, _callee, null, [[1, 3]]);
  })), []);
  useEffect(function () {
    loadLogs();
  }, [loadLogs]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: حذف لاگ]
  // ------------------------------------------------------------------------------------------------
  var handleDeleteLog = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(log) {
      var text, _yield$fetchAPI, ok, data, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            text = "\u0622\u06CC\u0627 \u0627\u0632 \u062D\u0630\u0641 \u0627\u06CC\u0646 \u062A\u0631\u0627\u06A9\u0646\u0634 \u0648 \u0627\u0635\u0644\u0627\u062D \"\u0645\u0639\u06A9\u0648\u0633\" \u0645\u0648\u062C\u0648\u062F\u06CC \u0627\u0646\u0628\u0627\u0631 \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062F\u0627\u0631\u06CC\u062F\u061F\n\u0645\u0642\u062F\u0627\u0631: ".concat(log.quantity_added, " \u0639\u062F\u062F");
            _context2.n = 1;
            return dialog.ask("حذف و واگردانی تراکنش", text, "danger");
          case 1:
            if (!_context2.v) {
              _context2.n = 5;
              break;
            }
            _context2.p = 2;
            _context2.n = 3;
            return fetchAPI("/log/delete/".concat(log.log_id), {
              method: 'DELETE'
            });
          case 3:
            _yield$fetchAPI = _context2.v;
            ok = _yield$fetchAPI.ok;
            data = _yield$fetchAPI.data;
            if (ok) {
              notify.show('تراکنش حذف شد', 'موجودی انبار به صورت خودکار اصلاح گردید.', 'success');
              loadLogs();
            } else {
              notify.show('خطا', (data === null || data === void 0 ? void 0 : data.error) || 'خطا در حذف گزارش', 'error');
            }
            _context2.n = 5;
            break;
          case 4:
            _context2.p = 4;
            _t2 = _context2.v;
            notify.show('خطا', 'مشکل در ارتباط با سرور', 'error');
          case 5:
            return _context2.a(2);
        }
      }, _callee2, null, [[2, 4]]);
    }));
    return function handleDeleteLog(_x) {
      return _ref2.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: ویرایش لاگ]
  // ------------------------------------------------------------------------------------------------
  var handleUpdateLog = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(updatedData) {
      var result, _result$data, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            _context3.p = 0;
            _context3.n = 1;
            return fetchAPI('/log/update', {
              method: 'POST',
              body: updatedData // ارسال کل آبجکت شامل edit_reason
            });
          case 1:
            result = _context3.v;
            if (result.ok) {
              notify.show('تراکنش اصلاح شد', 'تغییرات با موفقیت ثبت گردید.', 'success');
              setEditModal({
                open: false,
                log: null
              });
              loadLogs();
            } else {
              notify.show('خطا', ((_result$data = result.data) === null || _result$data === void 0 ? void 0 : _result$data.error) || 'خطای ناشناخته در ذخیره‌سازی', 'error');
            }
            _context3.n = 3;
            break;
          case 2:
            _context3.p = 2;
            _t3 = _context3.v;
            notify.show('خطا', 'مشکل در ارتباط با سرور', 'error');
          case 3:
            return _context3.a(2);
        }
      }, _callee3, null, [[0, 2]]);
    }));
    return function handleUpdateLog(_x2) {
      return _ref3.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: فیلترینگ لاگ‌ها]
  // ------------------------------------------------------------------------------------------------
  var filteredLogs = useMemo(function () {
    return logList.filter(function (l) {
      var logDateObj = new Date(l.timestamp);
      var logShamsi = new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(logDateObj);

      // فیلتر تاریخ
      if (filters.startDate && logShamsi < filters.startDate) return false;
      if (filters.endDate && logShamsi > filters.endDate) return false;

      // فیلتر جستجوی عمومی (در تمام فیلدها)
      var terms = filters.general ? toEnglishDigits(filters.general.toLowerCase()).trim().split(/\s+/) : [];
      var searchableText = toEnglishDigits("".concat(l.val || '', " ").concat(l.username || '', " ").concat(l.operation_type || '', " ").concat(l.reason || '', " ").concat(l.invoice_number || '', " ").concat(getPartCodeLog(l, config)).toLowerCase());
      var generalMatch = terms.length === 0 || terms.every(function (term) {
        return searchableText.includes(term);
      });

      // فیلتر کاربر و نوع عملیات
      var userMatch = !filters.user || l.username && l.username.toLowerCase().includes(filters.user.toLowerCase());
      var opMatch = !filters.operation || l.operation_type && l.operation_type.toLowerCase().includes(filters.operation.toLowerCase());
      return generalMatch && userMatch && opMatch;
    });
  }, [logList, filters, config]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: خروجی]
  // تمام متغیرها و توابعی که UI به آنها نیاز دارد
  // ------------------------------------------------------------------------------------------------
  return {
    logList: logList,
    config: config,
    loading: loading,
    filters: filters,
    setFilters: setFilters,
    editModal: editModal,
    setEditModal: setEditModal,
    filteredLogs: filteredLogs,
    handleDeleteLog: handleDeleteLog,
    handleUpdateLog: handleUpdateLog,
    loadLogs: loadLogs,
    // Utils
    toEnglishDigits: toEnglishDigits,
    toPersianDigits: toPersianDigits,
    getPartCodeLog: getPartCodeLog,
    persianMonths: persianMonths
  };
};
