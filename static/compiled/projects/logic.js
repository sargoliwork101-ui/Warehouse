// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/projects/logic.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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
 * فایل: projects/logic.js
 * نسخه: 0.113 (کامل و بدون حذفیات)
 * * توضیحات:
 * این فایل "مغز" صفحه پروژه‌ها است. تمامی محاسبات، ارتباط با سرور و مدیریت وضعیت (State) در اینجا
 * انجام می‌شود.
 * ====================================================================================================
 */

window.useProjectsLogic = function (user, serverStatus) {
  // وارد کردن توابع React از محیط سراسری
  var _React = React,
    useState = _React.useState,
    useEffect = _React.useEffect,
    useCallback = _React.useCallback,
    useMemo = _React.useMemo;

  // ================================================================================================
  // [SECTION 1] ابزارها و توابع کمکی سراسری
  // ================================================================================================
  var fetchAPI = window.fetchAPI;
  var toShamsi = window.toShamsi;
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

  // ================================================================================================
  // [SECTION 2] تعریف وضعیت‌ها (State Definitions)
  // ================================================================================================

  // --- وضعیت‌های کلی صفحه ---
  var _useState = useState('list'),
    _useState2 = _slicedToArray(_useState, 2),
    view = _useState2[0],
    setView = _useState2[1];
  var _useState3 = useState([]),
    _useState4 = _slicedToArray(_useState3, 2),
    projects = _useState4[0],
    setProjects = _useState4[1];
  var _useState5 = useState(""),
    _useState6 = _slicedToArray(_useState5, 2),
    searchTerm = _useState6[0],
    setSearchTerm = _useState6[1];
  var _useState7 = useState(true),
    _useState8 = _slicedToArray(_useState7, 2),
    loading = _useState8[0],
    setLoading = _useState8[1];
  var _useState9 = useState(100),
    _useState0 = _slicedToArray(_useState9, 2),
    baseLiveUsdRate = _useState0[0],
    setLiveUsdRate = _useState0[1];
  var manualUsd = window.useManualUsd(function (price) {
    return setLiveUsdRate(price);
  });
  var liveUsdRate = manualUsd.selection ? manualUsd.selection.price : baseLiveUsdRate;
  // وضعیت نرخ دلار برای نشان کنار قیمت (تیک سبز / دایرهٔ گردان / ضربدر قرمز)
  var _useState1 = useState('init'),
    _useState10 = _slicedToArray(_useState1, 2),
    usdStatus = _useState10[0],
    setUsdStatus = _useState10[1];
  var _useState11 = useState(''),
    _useState12 = _slicedToArray(_useState11, 2),
    usdErrorCode = _useState12[0],
    setUsdErrorCode = _useState12[1];
  var _useState13 = useState(0),
    _useState14 = _slicedToArray(_useState13, 2),
    usdUpdatedAt = _useState14[0],
    setUsdUpdatedAt = _useState14[1];
  var _useState15 = useState(true),
    _useState16 = _slicedToArray(_useState15, 2),
    usdLoading = _useState16[0],
    setUsdLoading = _useState16[1];
  // آخرین نرخ ذخیره‌شده در مرورگر: صفحه بلافاصله با همان عدد بالا می‌آید
  var _useState17 = useState(function () {
      return window.readLastUsdInfo ? window.readLastUsdInfo() : null;
    }),
    _useState18 = _slicedToArray(_useState17, 1),
    lastUsd = _useState18[0];

  // --- وضعیت‌های مربوط به فرم و مودال ---
  var _useState19 = useState(false),
    _useState20 = _slicedToArray(_useState19, 2),
    isModalOpen = _useState20[0],
    setIsModalOpen = _useState20[1];
  var _useState21 = useState({
      id: null,
      name: '',
      description: ''
    }),
    _useState22 = _slicedToArray(_useState21, 2),
    projectForm = _useState22[0],
    setProjectForm = _useState22[1];

  // --- وضعیت‌های پروژه فعال (Active Project) ---
  var _useState23 = useState(null),
    _useState24 = _slicedToArray(_useState23, 2),
    activeProject = _useState24[0],
    setActiveProject = _useState24[1];
  var _useState25 = useState([]),
    _useState26 = _slicedToArray(_useState25, 2),
    bomItems = _useState26[0],
    setBomItems = _useState26[1];
  var _useState27 = useState([]),
    _useState28 = _slicedToArray(_useState27, 2),
    extraCosts = _useState28[0],
    setExtraCosts = _useState28[1];
  var _useState29 = useState([]),
    _useState30 = _slicedToArray(_useState29, 2),
    inventory = _useState30[0],
    setInventory = _useState30[1];
  var _useState31 = useState(""),
    _useState32 = _slicedToArray(_useState31, 2),
    searchInventory = _useState32[0],
    setSearchInventory = _useState32[1];
  var _useState33 = useState(false),
    _useState34 = _slicedToArray(_useState33, 2),
    isSaving = _useState34[0],
    setIsSaving = _useState34[1];

  // --- پارامترهای محاسباتی پروژه ---
  var _useState35 = useState(1),
    _useState36 = _slicedToArray(_useState35, 2),
    productionCount = _useState36[0],
    setProductionCount = _useState36[1];
  var _useState37 = useState(null),
    _useState38 = _slicedToArray(_useState37, 2),
    shortageData = _useState38[0],
    setShortageData = _useState38[1];
  var _useState39 = useState(null),
    _useState40 = _slicedToArray(_useState39, 2),
    shortageInfo = _useState40[0],
    setShortageInfo = _useState40[1];
  var _useState41 = useState({}),
    _useState42 = _slicedToArray(_useState41, 2),
    finalQuantities = _useState42[0],
    setFinalQuantities = _useState42[1];
  var _useState43 = useState(false),
    _useState44 = _slicedToArray(_useState43, 2),
    isDeducting = _useState44[0],
    setIsDeducting = _useState44[1];
  var _useState45 = useState(0),
    _useState46 = _slicedToArray(_useState45, 2),
    conversionRate = _useState46[0],
    setConversionRate = _useState46[1];
  var _useState47 = useState(0),
    _useState48 = _slicedToArray(_useState47, 2),
    partProfit = _useState48[0],
    setPartProfit = _useState48[1];

  // --- وضعیت برای Drag & Drop ---
  var _useState49 = useState(null),
    _useState50 = _slicedToArray(_useState49, 2),
    draggedIndex = _useState50[0],
    setDraggedIndex = _useState50[1];

  // ================================================================================================
  // [SECTION 3] اثرات جانبی (Side Effects / useEffects)
  // ================================================================================================

  // 1. دریافت نرخ دلار زنده
  var fetchLiveRate = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$fetchAPI, ok, data, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          setUsdLoading(true);
          _context.p = 1;
          _context.n = 2;
          return fetchAPI('/inventory/stats');
        case 2:
          _yield$fetchAPI = _context.v;
          ok = _yield$fetchAPI.ok;
          data = _yield$fetchAPI.data;
          if (ok) {
            if (data.live_usd_price) {
              if (manualUsd.manualRef.current && data.usd_status === 'online') {
                manualUsd.offer(data.live_usd_price, function () {
                  return setLiveUsdRate(data.live_usd_price);
                });
              } else if (!manualUsd.manualRef.current) setLiveUsdRate(data.live_usd_price);
              setUsdUpdatedAt(data.usd_updated_at || 0);
              if (window.saveLastUsdInfo) {
                window.saveLastUsdInfo(data.live_usd_price, data.usd_date, data.usd_updated_at);
              }
            }
            setUsdErrorCode(data.usd_error_code || '');
            setUsdStatus(window.resolveUsdStatus ? window.resolveUsdStatus(data.usd_status, false) : 'offline');
          } else {
            setUsdStatus('offline');
          }
          _context.n = 4;
          break;
        case 3:
          _context.p = 3;
          _t = _context.v;
          setUsdStatus('offline');
          console.error("H&Y System: Rate fetch failed");
        case 4:
          _context.p = 4;
          setUsdLoading(false);
          return _context.f(4);
        case 5:
          return _context.a(2);
      }
    }, _callee, null, [[1, 3, 4, 5]]);
  })), [fetchAPI]);

  // 2. به‌روزرسانی آیکون‌های Lucide
  useEffect(function () {
    var timer = setTimeout(function () {
      if (window.lucide) {
        window.lucide.createIcons();
      }
    }, 50);
    return function () {
      return clearTimeout(timer);
    };
  }, [view, projects, isModalOpen, bomItems, extraCosts, shortageData, searchInventory, loading, isSaving, isDeducting]);

  // 3. لود کردن لیست پروژه‌ها
  var loadProjects = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
    var _yield$fetchAPI2, ok, data, _t2;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          if (fetchAPI) {
            _context2.n = 1;
            break;
          }
          return _context2.a(2);
        case 1:
          setLoading(true);
          _context2.p = 2;
          _context2.n = 3;
          return fetchAPI('/projects');
        case 3:
          _yield$fetchAPI2 = _context2.v;
          ok = _yield$fetchAPI2.ok;
          data = _yield$fetchAPI2.data;
          if (ok) setProjects(data || []);
          _context2.n = 5;
          break;
        case 4:
          _context2.p = 4;
          _t2 = _context2.v;
          notify.show('خطا', 'عدم برقراری ارتباط با سرور H&Y', 'error');
        case 5:
          _context2.p = 5;
          setLoading(false);
          return _context2.f(5);
        case 6:
          return _context2.a(2);
      }
    }, _callee2, null, [[2, 4, 5, 6]]);
  })), [fetchAPI, notify]);

  // 4. لود کردن لیست موجودی انبار
  var loadInventory = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
    var _yield$fetchAPI3, ok, data, _t3;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.p = _context3.n) {
        case 0:
          if (fetchAPI) {
            _context3.n = 1;
            break;
          }
          return _context3.a(2);
        case 1:
          _context3.p = 1;
          _context3.n = 2;
          return fetchAPI('/parts');
        case 2:
          _yield$fetchAPI3 = _context3.v;
          ok = _yield$fetchAPI3.ok;
          data = _yield$fetchAPI3.data;
          if (ok) setInventory(data || []);
          _context3.n = 4;
          break;
        case 3:
          _context3.p = 3;
          _t3 = _context3.v;
          console.error("Inventory Load Error");
        case 4:
          return _context3.a(2);
      }
    }, _callee3, null, [[1, 3]]);
  })), [fetchAPI]);

  // 5. اجرای اولیه
  useEffect(function () {
    loadProjects();
    loadInventory();
    fetchLiveRate();
    var timer = setInterval(fetchLiveRate, 600000);
    return function () {
      return clearInterval(timer);
    };
  }, [loadProjects, loadInventory, fetchLiveRate]);

  // ================================================================================================
  // [SECTION 4] هندلرهای Drag & Drop
  // ================================================================================================
  var onDragStart = function onDragStart(e, index) {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };
  var onDragOver = function onDragOver(e, index) {
    e.preventDefault();
  };
  var onDrop = function onDrop(e, index) {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    var newItems = _toConsumableArray(bomItems);
    var itemToMove = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, itemToMove);
    setBomItems(newItems);
    setDraggedIndex(null);
  };

  // ================================================================================================
  // [SECTION 5] کامپوننت‌های کمکی داخلی
  // ================================================================================================
  var SpecBadges = function SpecBadges(_ref4) {
    var item = _ref4.item;
    return /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-1 mt-1"
    }, item["package"] && /*#__PURE__*/React.createElement("span", {
      className: "px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded text-[9px] font-bold border border-blue-500/10"
    }, item["package"]), item.watt && /*#__PURE__*/React.createElement("span", {
      className: "px-1.5 py-0.5 bg-amber-500/10 text-amber-400 rounded text-[9px] font-bold border border-amber-500/10"
    }, item.watt), item.tolerance && /*#__PURE__*/React.createElement("span", {
      className: "px-1.5 py-0.5 bg-purple-500/10 text-purple-400 rounded text-[9px] font-bold border border-purple-500/10"
    }, item.tolerance), item.tech && /*#__PURE__*/React.createElement("span", {
      className: "px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-bold border border-emerald-500/10"
    }, item.tech));
  };

  // ================================================================================================
  // [SECTION 6] سیستم چاپ
  // ================================================================================================
  var handlePrintBOM = function handlePrintBOM() {
    var printWindow = window.open('', '_blank');
    var htmlContent = window.buildBOMPrintHtml({
      bomItems: bomItems,
      productionCount: productionCount,
      activeProject: activeProject,
      liveUsdRate: liveUsdRate,
      totals: totals
    });
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // ================================================================================================
  // [SECTION 7] توابع مدیریت پروژه و عملیات
  // ================================================================================================

  var handleOpenBOM = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(project) {
      var result, data, _t4;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            if (!(!fetchAPI || !(project !== null && project !== void 0 && project.id))) {
              _context4.n = 1;
              break;
            }
            return _context4.a(2);
          case 1:
            setLoading(true);
            _context4.p = 2;
            _context4.n = 3;
            return fetchAPI("/projects/".concat(project.id, "/details"));
          case 3:
            result = _context4.v;
            if (result && result.ok && result.data) {
              data = result.data;
              setActiveProject(data.project || project);
              setBomItems(data.bom || []);
              setExtraCosts(data.costs || []);
              // بازیابی نرخ تسعیر و سود از دیتابیس
              setConversionRate(data.project.conversion_rate || 0);
              setPartProfit(data.project.part_profit || 0);
              setView('editor');
              setProductionCount(1);
            } else {
              notify.show('خطا در بارگذاری', 'پاسخ سرور نامعتبر بود. سیستم H&Y را بررسی کنید.', 'error');
            }
            _context4.n = 5;
            break;
          case 4:
            _context4.p = 4;
            _t4 = _context4.v;
            notify.show('خطای بحرانی', 'خطا در خواندن جزئیات BOM از دیتابیس', 'error');
          case 5:
            _context4.p = 5;
            setLoading(false);
            return _context4.f(5);
          case 6:
            return _context4.a(2);
        }
      }, _callee4, null, [[2, 4, 5, 6]]);
    }));
    return function handleOpenBOM(_x) {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleSaveProject = /*#__PURE__*/function () {
    var _ref6 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5() {
      var _yield$fetchAPI4, ok, _t5;
      return _regenerator().w(function (_context5) {
        while (1) switch (_context5.p = _context5.n) {
          case 0:
            if (projectForm.name.trim()) {
              _context5.n = 1;
              break;
            }
            return _context5.a(2, notify.show('خطا', 'نام پروژه الزامی است', 'error'));
          case 1:
            _context5.p = 1;
            _context5.n = 2;
            return fetchAPI('/projects/save', {
              method: 'POST',
              body: projectForm
            });
          case 2:
            _yield$fetchAPI4 = _context5.v;
            ok = _yield$fetchAPI4.ok;
            if (ok) {
              setIsModalOpen(false);
              loadProjects();
              notify.show('موفقیت', 'پروژه با موفقیت در سیستم H&Y ثبت شد.', 'success');
            }
            _context5.n = 4;
            break;
          case 3:
            _context5.p = 3;
            _t5 = _context5.v;
            notify.show('خطا', 'خطای شبکه در ذخیره پروژه', 'error');
          case 4:
            return _context5.a(2);
        }
      }, _callee5, null, [[1, 3]]);
    }));
    return function handleSaveProject() {
      return _ref6.apply(this, arguments);
    };
  }();
  var handleDeleteProject = /*#__PURE__*/function () {
    var _ref7 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6(e, id) {
      var _yield$fetchAPI5, ok, _t6;
      return _regenerator().w(function (_context6) {
        while (1) switch (_context6.p = _context6.n) {
          case 0:
            e.stopPropagation();
            _context6.n = 1;
            return dialog.ask("حذف پروژه", "آیا از حذف پروژه و لیست BOM آن مطمئن هستید؟", "danger");
          case 1:
            if (!_context6.v) {
              _context6.n = 5;
              break;
            }
            _context6.p = 2;
            _context6.n = 3;
            return fetchAPI("/projects/delete/".concat(id), {
              method: 'DELETE'
            });
          case 3:
            _yield$fetchAPI5 = _context6.v;
            ok = _yield$fetchAPI5.ok;
            if (ok) {
              loadProjects();
              notify.show('حذف شد', 'پروژه حذف گردید.', 'success');
            }
            _context6.n = 5;
            break;
          case 4:
            _context6.p = 4;
            _t6 = _context6.v;
            notify.show('خطا', 'خطا در حذف پروژه', 'error');
          case 5:
            return _context6.a(2);
        }
      }, _callee6, null, [[2, 4]]);
    }));
    return function handleDeleteProject(_x2, _x3) {
      return _ref7.apply(this, arguments);
    };
  }();
  var handleDuplicateProject = /*#__PURE__*/function () {
    var _ref8 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee7(e, id) {
      var _yield$fetchAPI6, ok, _t7;
      return _regenerator().w(function (_context7) {
        while (1) switch (_context7.p = _context7.n) {
          case 0:
            e.stopPropagation();
            _context7.n = 1;
            return dialog.ask("کپی پروژه", "آیا از ایجاد نسخه کپی اطمینان دارید؟");
          case 1:
            if (!_context7.v) {
              _context7.n = 8;
              break;
            }
            setLoading(true); // نمایش لودینگ
            _context7.p = 2;
            _context7.n = 3;
            return fetchAPI("/projects/duplicate/".concat(id), {
              method: 'POST'
            });
          case 3:
            _yield$fetchAPI6 = _context7.v;
            ok = _yield$fetchAPI6.ok;
            if (!ok) {
              _context7.n = 5;
              break;
            }
            _context7.n = 4;
            return loadProjects();
          case 4:
            // حتما صبر میکنیم تا لیست دوباره لود شود
            notify.show('موفقیت', 'پروژه کپی شد.', 'success');
          case 5:
            _context7.n = 7;
            break;
          case 6:
            _context7.p = 6;
            _t7 = _context7.v;
            notify.show('خطا', 'خطا در کپی پروژه', 'error');
          case 7:
            _context7.p = 7;
            setLoading(false);
            return _context7.f(7);
          case 8:
            return _context7.a(2);
        }
      }, _callee7, null, [[2, 6, 7, 8]]);
    }));
    return function handleDuplicateProject(_x4, _x5) {
      return _ref8.apply(this, arguments);
    };
  }();
  var saveBOMDetails = /*#__PURE__*/function () {
    var _ref9 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee8() {
      var bomTotalUSD, extraTotalUSD, unitTotalUSD, totalBatchUSD, totalCount, _yield$fetchAPI7, ok, data, _t8;
      return _regenerator().w(function (_context8) {
        while (1) switch (_context8.p = _context8.n) {
          case 0:
            setIsSaving(true);
            _context8.p = 1;
            // ۱. محاسبه دستی با محافظت در برابر تقسیم بر صفر
            bomTotalUSD = bomItems.reduce(function (sum, item) {
              var price = parseFloat(item.toman_price || 0);
              var rate = parseFloat(item.usd_rate);
              if (!rate || rate <= 0) rate = 1;
              var qty = parseFloat(item.required_qty || 0);
              return sum + price / rate * qty;
            }, 0);
            extraTotalUSD = extraCosts.reduce(function (sum, item) {
              return sum + (parseFloat(item.cost) || 0);
            }, 0);
            unitTotalUSD = bomTotalUSD + extraTotalUSD; // قیمت کل پارت
            totalBatchUSD = unitTotalUSD * productionCount;
            totalCount = bomItems.reduce(function (sum, item) {
              return sum + (parseFloat(item.required_qty) || 0);
            }, 0) * productionCount;
            _context8.n = 2;
            return fetchAPI('/projects/save_details', {
              method: 'POST',
              body: {
                project_id: activeProject.id,
                bom: bomItems,
                costs: extraCosts,
                conversion_rate: parseFloat(conversionRate) || 0,
                part_profit: parseFloat(partProfit) || 0,
                total_price_usd: totalBatchUSD || 0,
                total_count: totalCount || 0
              }
            });
          case 2:
            _yield$fetchAPI7 = _context8.v;
            ok = _yield$fetchAPI7.ok;
            data = _yield$fetchAPI7.data;
            if (!ok) {
              _context8.n = 4;
              break;
            }
            notify.show('موفقیت', 'پروژه با موفقیت ذخیره شد.', 'success');
            _context8.n = 3;
            return loadProjects();
          case 3:
            // رفرش لیست
            setView('list'); // بازگشت قطعی به لیست
            _context8.n = 5;
            break;
          case 4:
            console.error('Server Save Error:', data);
            notify.show('خطا', data && data.error || 'سرور خطا داد اما پیامی نفرستاد.', 'error');
          case 5:
            _context8.n = 7;
            break;
          case 6:
            _context8.p = 6;
            _t8 = _context8.v;
            console.error('Network Error:', _t8);
            notify.show('خطا', 'مشکل در ارتباط با سرور (کنسول را چک کنید)', 'error');
          case 7:
            _context8.p = 7;
            setIsSaving(false);
            return _context8.f(7);
          case 8:
            return _context8.a(2);
        }
      }, _callee8, null, [[1, 6, 7, 8]]);
    }));
    return function saveBOMDetails() {
      return _ref9.apply(this, arguments);
    };
  }();

  // --- توابع کمکی لیست BOM ---

  var addPartToBOM = function addPartToBOM(part) {
    var exists = bomItems.find(function (item) {
      return item.part_id === part.id;
    });
    if (exists) return notify.show('تکراری', 'این قطعه قبلا در لیست موجود است', 'info');
    var newItem = {
      part_id: part.id,
      val: part.val,
      part_code: part.part_code,
      unit: part.unit || 'عدد',
      "package": part["package"],
      watt: part.watt,
      tolerance: part.tolerance,
      tech: part.tech,
      storage_location: part.storage_location,
      vendor_name: part.vendor_name,
      required_qty: 1,
      toman_price: parseFloat(part.toman_price || 0),
      usd_rate: parseFloat(part.usd_rate || 1),
      inventory_qty: part.quantity
    };
    setBomItems([].concat(_toConsumableArray(bomItems), [newItem]));
    setSearchInventory("");
  };
  var updateBOMQty = function updateBOMQty(partId, qty) {
    setBomItems(bomItems.map(function (item) {
      return item.part_id === partId ? _objectSpread(_objectSpread({}, item), {}, {
        required_qty: Math.max(1, parseInt(qty) || 0)
      }) : item;
    }));
  };
  var removeBOMItem = function removeBOMItem(partId) {
    setBomItems(bomItems.filter(function (item) {
      return item.part_id !== partId;
    }));
  };
  var addExtraCost = function addExtraCost() {
    setExtraCosts([].concat(_toConsumableArray(extraCosts), [{
      description: '',
      cost: 0
    }]));
  };
  var updateExtraCost = function updateExtraCost(index, field, value) {
    var newCosts = _toConsumableArray(extraCosts);
    newCosts[index][field] = value;
    setExtraCosts(newCosts);
  };

  // --- تابع کسر موجودی (Deduct) ---

  var handleDeduct = /*#__PURE__*/function () {
    var _ref0 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee9() {
      var requestedCount, requestedProject, _yield$fetchAPI8, ok, data, _t9;
      return _regenerator().w(function (_context9) {
        while (1) switch (_context9.p = _context9.n) {
          case 0:
            requestedCount = productionCount;
            requestedProject = activeProject.name;
            setIsDeducting(true);
            _context9.p = 1;
            _context9.n = 2;
            return fetchAPI('/projects/deduct', {
              method: 'POST',
              body: {
                project_id: activeProject.id,
                count: productionCount,
                expected_bom: bomItems.map(function (item) {
                  return {
                    part_id: item.part_id,
                    quantity: Number(item.required_qty)
                  };
                }),
                username: (user === null || user === void 0 ? void 0 : user.username) || 'Admin'
              }
            });
          case 2:
            _yield$fetchAPI8 = _context9.v;
            ok = _yield$fetchAPI8.ok;
            data = _yield$fetchAPI8.data;
            if (ok && data.success) {
              notify.show('موفقیت', "\u0645\u0648\u062C\u0648\u062F\u06CC \u0627\u0646\u0628\u0627\u0631 \u0628\u0631\u0627\u06CC \u062A\u0648\u0644\u06CC\u062F ".concat(productionCount, " \u0648\u0627\u062D\u062F \u06A9\u0633\u0631 \u0634\u062F."), 'success');
              setShortageData(null);
              loadInventory();
              handleOpenBOM(activeProject);
            } else if (data && data.status === 'shortage') {
              setShortageInfo({
                projectName: requestedProject,
                count: requestedCount,
                checkedAt: Number(data.checked_at) || 0
              });
              setFinalQuantities({});
              setShortageData(data.shortages);
            } else {
              notify.show('خطا', data && data.error || 'خطا در انجام عملیات برداشت', 'error');
            }
            _context9.n = 4;
            break;
          case 3:
            _context9.p = 3;
            _t9 = _context9.v;
            notify.show('خطا', 'مشکل در ارتباط با سرور هنگام کسر موجودی', 'error');
          case 4:
            _context9.p = 4;
            setIsDeducting(false);
            return _context9.f(4);
          case 5:
            return _context9.a(2);
        }
      }, _callee9, null, [[1, 3, 4, 5]]);
    }));
    return function handleDeduct() {
      return _ref0.apply(this, arguments);
    };
  }();
  var updateFinalQuantity = function updateFinalQuantity(id, value) {
    var normalized = window.normalizePurchaseQuantity(value);
    if (normalized === null) return notify.show('تعداد نامعتبر', 'تعداد نهایی باید عدد صحیح و نامنفی باشد.', 'info');
    setFinalQuantities(function (previous) {
      return _objectSpread(_objectSpread({}, previous), {}, _defineProperty({}, id, normalized));
    });
  };
  var handlePrintShortages = function handlePrintShortages() {
    if (!shortageData || !shortageInfo) return;
    try {
      window.openShortagePrint(_objectSpread(_objectSpread({
        items: shortageData
      }, shortageInfo), {}, {
        finalQuantities: finalQuantities,
        liveUsdRate: liveUsdRate
      }));
    } catch (error) {
      notify.show('خطا', 'پنجره چاپ باز نشد؛ اجازه باز شدن پنجره چاپ را بررسی کنید.', 'error');
    }
  };
  var handleExportShortages = /*#__PURE__*/function () {
    var _ref1 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee0() {
      var _t0;
      return _regenerator().w(function (_context0) {
        while (1) switch (_context0.p = _context0.n) {
          case 0:
            if (!(!shortageData || !shortageInfo)) {
              _context0.n = 1;
              break;
            }
            return _context0.a(2);
          case 1:
            _context0.p = 1;
            _context0.n = 2;
            return window.downloadPurchaseXlsx({
              items: shortageData,
              info: shortageInfo,
              finalQuantities: finalQuantities,
              liveUsdRate: liveUsdRate,
              apiUrl: API_URL,
              token: getAuthToken()
            });
          case 2:
            _context0.n = 4;
            break;
          case 3:
            _context0.p = 3;
            _t0 = _context0.v;
            notify.show('خطا', 'ساخت فایل اکسل انجام نشد؛ دوباره تلاش کنید.', 'error');
          case 4:
            return _context0.a(2);
        }
      }, _callee0, null, [[1, 3]]);
    }));
    return function handleExportShortages() {
      return _ref1.apply(this, arguments);
    };
  }();
  // [SECTION 8] محاسبات
  var totals = useMemo(function () {
    var bomUnitUSD = bomItems.reduce(function (sum, item) {
      var unitPriceUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
      return sum + unitPriceUSD * parseFloat(item.required_qty || 0);
    }, 0);
    var extraUnitUSD = extraCosts.reduce(function (sum, item) {
      return sum + (parseFloat(item.cost) || 0);
    }, 0);
    var totalUnitUSD = bomUnitUSD + extraUnitUSD;
    var unitBaseToman = totalUnitUSD * liveUsdRate;
    var afterConversionToman = unitBaseToman * (1 + (parseFloat(conversionRate) || 0) / 100);
    var finalUnitToman = afterConversionToman * (1 + (parseFloat(partProfit) || 0) / 100);
    var totalProfitToman = (finalUnitToman - afterConversionToman) * productionCount;
    var totalProfitUSD = totalProfitToman / liveUsdRate;
    return {
      usdUnit: bomUnitUSD,
      usdBatch: bomUnitUSD * productionCount,
      extraUSD: extraUnitUSD,
      variety: bomItems.length,
      totalParts: bomItems.reduce(function (sum, item) {
        return sum + (parseFloat(item.required_qty) || 0);
      }, 0) * productionCount,
      totalProductionUSD: totalUnitUSD * productionCount,
      totalProductionToman: finalUnitToman * productionCount,
      unitFinalToman: finalUnitToman,
      profitBatchUSD: totalProfitUSD,
      profitBatchToman: totalProfitToman
    };
  }, [bomItems, extraCosts, productionCount, conversionRate, partProfit, liveUsdRate]);

  // فیلتر جستجو
  var filteredInventory = inventory.filter(function (p) {
    return p.val.toLowerCase().includes(searchInventory.toLowerCase()) || p.part_code.toLowerCase().includes(searchInventory.toLowerCase());
  }).slice(0, 10);
  var filteredProjects = projects.filter(function (p) {
    return p.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // ================================================================================================
  // [SECTION 9] خروجی نهایی هوک
  // ================================================================================================
  return {
    view: view,
    setView: setView,
    projects: projects,
    setProjects: setProjects,
    searchTerm: searchTerm,
    setSearchTerm: setSearchTerm,
    loading: loading,
    setLoading: setLoading,
    liveUsdRate: liveUsdRate,
    setLiveUsdRate: setLiveUsdRate,
    usdStatus: usdStatus,
    usdUpdatedAt: usdUpdatedAt,
    usdLoading: usdLoading,
    manualUsd: manualUsd,
    usdDisplay: {
      price: liveUsdRate && liveUsdRate > 0 ? liveUsdRate : lastUsd && lastUsd.price || 0,
      status: usdLoading ? 'fetching' : usdStatus,
      errorCode: usdErrorCode,
      updatedAt: usdUpdatedAt || lastUsd && lastUsd.updatedAt || 0
    },
    isModalOpen: isModalOpen,
    setIsModalOpen: setIsModalOpen,
    projectForm: projectForm,
    setProjectForm: setProjectForm,
    activeProject: activeProject,
    setActiveProject: setActiveProject,
    bomItems: bomItems,
    setBomItems: setBomItems,
    extraCosts: extraCosts,
    setExtraCosts: setExtraCosts,
    inventory: inventory,
    setInventory: setInventory,
    searchInventory: searchInventory,
    setSearchInventory: setSearchInventory,
    isSaving: isSaving,
    setIsSaving: setIsSaving,
    productionCount: productionCount,
    setProductionCount: setProductionCount,
    shortageData: shortageData,
    setShortageData: setShortageData,
    shortageInfo: shortageInfo,
    finalQuantities: finalQuantities,
    updateFinalQuantity: updateFinalQuantity,
    handlePrintShortages: handlePrintShortages,
    handleExportShortages: handleExportShortages,
    isDeducting: isDeducting,
    setIsDeducting: setIsDeducting,
    conversionRate: conversionRate,
    setConversionRate: setConversionRate,
    partProfit: partProfit,
    setPartProfit: setPartProfit,
    draggedIndex: draggedIndex,
    setDraggedIndex: setDraggedIndex,
    fetchLiveRate: fetchLiveRate,
    loadProjects: loadProjects,
    loadInventory: loadInventory,
    onDragStart: onDragStart,
    onDragOver: onDragOver,
    onDrop: onDrop,
    SpecBadges: SpecBadges,
    handlePrintBOM: handlePrintBOM,
    handleOpenBOM: handleOpenBOM,
    handleSaveProject: handleSaveProject,
    handleDeleteProject: handleDeleteProject,
    handleDuplicateProject: handleDuplicateProject,
    saveBOMDetails: saveBOMDetails,
    addPartToBOM: addPartToBOM,
    updateBOMQty: updateBOMQty,
    removeBOMItem: removeBOMItem,
    addExtraCost: addExtraCost,
    updateExtraCost: updateExtraCost,
    handleDeduct: handleDeduct,
    totals: totals,
    filteredInventory: filteredInventory,
    filteredProjects: filteredProjects,
    toShamsi: toShamsi
  };
};
