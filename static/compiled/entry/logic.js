// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/logic.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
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
// ====================================================================================================
// نسخه: 0.113
// فایل: entry/logic.js
// تغییرات: 
// - رفع خطاهای سینتکسی مربوط به کاراکترهای اسکیپ شده در نسخه قبلی.
// - حفظ کامل منطق فیلتر پیشرفته و موتور جستجوی قطعات.
// ====================================================================================================

var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useMemo = _React.useMemo,
  useCallback = _React.useCallback,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: نگاشت فیلدهای پویا]
// ----------------------------------------------------------------------------------------------------
var DYNAMIC_FIELDS_MAP = [{
  key: 'units',
  stateKey: 'unit',
  label: 'واحد'
}, {
  key: 'tolerances',
  stateKey: 'tol',
  label: 'تولرانس'
}, {
  key: 'paramOptions',
  stateKey: 'watt',
  label: 'پارامتر فنی'
}, {
  key: 'packages',
  stateKey: 'pkg',
  label: 'پکیج'
}, {
  key: 'techs',
  stateKey: 'tech',
  label: 'تکنولوژی'
}, {
  key: 'list5',
  stateKey: 'list5',
  label: 'فیلد ۵'
}, {
  key: 'list6',
  stateKey: 'list6',
  label: 'فیلد ۶'
}, {
  key: 'list7',
  stateKey: 'list7',
  label: 'فیلد ۷'
}, {
  key: 'list8',
  stateKey: 'list8',
  label: 'فیلد ۸'
}, {
  key: 'list9',
  stateKey: 'list9',
  label: 'فیلد ۹'
}, {
  key: 'list10',
  stateKey: 'list10',
  label: 'فیلد ۱۰'
}];
var getPartCode = function getPartCode(p, globalConfig) {
  var _globalConfig$p$type;
  if (p && p.part_code) return p.part_code;
  if (!p || !p.id) return "---";
  var prefix = globalConfig && ((_globalConfig$p$type = globalConfig[p.type]) === null || _globalConfig$p$type === void 0 ? void 0 : _globalConfig$p$type.prefix) || "PRT";
  var numeric = String(p.id).padStart(9, '0');
  return "".concat(prefix).concat(numeric);
};
var useEntryPageLogic = function useEntryPageLogic(_ref) {
  var serverStatus = _ref.serverStatus,
    user = _ref.user,
    globalConfig = _ref.globalConfig,
    _ref$entrySearchToken = _ref.entrySearchTokens,
    entrySearchTokens = _ref$entrySearchToken === void 0 ? [] : _ref$entrySearchToken;
  // --- استیت‌های داده ---
  var _useState = useState({
      id: null,
      val: "",
      unit: "",
      watt: "",
      tol: "",
      pkg: "",
      type: "Resistor",
      date: getJalaliDate(),
      qty: "",
      price_toman: "",
      usd_rate: "",
      reason: "",
      min_qty: 1,
      vendor_name: "",
      location: "",
      tech: "",
      part_description: "",
      purchase_links: [],
      invoice_number: "",
      list5: "",
      list6: "",
      list7: "",
      list8: "",
      list9: "",
      list10: ""
    }),
    _useState2 = _slicedToArray(_useState, 2),
    formData = _useState2[0],
    setFormData = _useState2[1];
  var _useState3 = useState([]),
    _useState4 = _slicedToArray(_useState3, 2),
    partsList = _useState4[0],
    setPartsList = _useState4[1];
  var _useState5 = useState([]),
    _useState6 = _slicedToArray(_useState5, 2),
    contacts = _useState6[0],
    setContacts = _useState6[1];

  // --- استیت‌های فیلتر ---
  var _useState7 = useState(""),
    _useState8 = _slicedToArray(_useState7, 2),
    codeFilter = _useState8[0],
    setCodeFilter = _useState8[1];

  // فیلتر مشخصات: آرایه‌ای از شرط‌ها
  var _useState9 = useState([{
      id: 1,
      value: '',
      logic: 'AND'
    }]),
    _useState0 = _slicedToArray(_useState9, 2),
    specConditions = _useState0[0],
    setSpecConditions = _useState0[1];
  var _useState1 = useState(null),
    _useState10 = _slicedToArray(_useState1, 2),
    activeFilterPopup = _useState10[0],
    setActiveFilterPopup = _useState10[1];
  var _useState11 = useState({}),
    _useState12 = _slicedToArray(_useState11, 2),
    errors = _useState12[0],
    setErrors = _useState12[1];
  var _useState13 = useState(false),
    _useState14 = _slicedToArray(_useState13, 2),
    showSummary = _useState14[0],
    setShowSummary = _useState14[1];
  var _useState15 = useState(""),
    _useState16 = _slicedToArray(_useState15, 2),
    linkInput = _useState16[0],
    setLinkInput = _useState16[1];
  var notify = useNotify();
  var dialog = useDialog();

  // --- بارگذاری اطلاعات ---
  var loadData = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$Promise$all, _yield$Promise$all2, partsRes, contactsRes, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          _context.p = 0;
          _context.n = 1;
          return Promise.all([fetchAPI('/parts'), fetchAPI('/contacts')]);
        case 1:
          _yield$Promise$all = _context.v;
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
          partsRes = _yield$Promise$all2[0];
          contactsRes = _yield$Promise$all2[1];
          if (partsRes.ok) setPartsList(Array.isArray(partsRes.data) ? partsRes.data : []);
          if (contactsRes.ok) setContacts(Array.isArray(contactsRes.data) ? contactsRes.data : []);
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
  useEffect(function () {
    loadData();
  }, [loadData]);
  useEffect(function () {
    var handleClickOutside = function handleClickOutside(e) {
      if (!e.target.closest('.filter-popup') && !e.target.closest('.filter-icon-btn')) {
        setActiveFilterPopup(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return function () {
      return document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // --- تشخیص تکراری ---
  var duplicates = useMemo(function () {
    if (!formData.val || !formData.type) return [];
    var clean = function clean(str) {
      return String(str || '').toLowerCase().replace(/\s+/g, '');
    };
    var formFullVal = clean(formData.val + (formData.unit && formData.unit !== '-' ? formData.unit : ''));
    return partsList.filter(function (p) {
      if (formData.id && p.id === formData.id) return false;
      var pType = clean(p.type);
      var pVal = clean(p.val);
      var matchType = pType === clean(formData.type);
      var matchVal = pVal === formFullVal;
      if (!matchType || !matchVal) return false;
      if (formData.pkg && p["package"]) {
        if (clean(p["package"]) !== clean(formData.pkg)) return false;
      }
      return true;
    });
  }, [formData.val, formData.unit, formData.pkg, formData.type, partsList, formData.id]);

  // --- مدیریت شرط‌های جستجو ---
  var addSpecCondition = function addSpecCondition() {
    setSpecConditions(function (prev) {
      return [].concat(_toConsumableArray(prev), [{
        id: Date.now(),
        value: '',
        logic: 'AND'
      }]);
    });
  };
  var removeSpecCondition = function removeSpecCondition(id) {
    setSpecConditions(function (prev) {
      var newConditions = prev.filter(function (c) {
        return c.id !== id;
      });
      if (newConditions.length === 0) return [{
        id: Date.now(),
        value: '',
        logic: 'AND'
      }];
      return newConditions;
    });
  };
  var updateSpecCondition = function updateSpecCondition(id, newValue) {
    setSpecConditions(function (prev) {
      return prev.map(function (c) {
        return c.id === id ? _objectSpread(_objectSpread({}, c), {}, {
          value: newValue
        }) : c;
      });
    });
  };
  var toggleSpecLogic = function toggleSpecLogic(id) {
    setSpecConditions(function (prev) {
      return prev.map(function (c) {
        return c.id === id ? _objectSpread(_objectSpread({}, c), {}, {
          logic: c.logic === 'AND' ? 'OR' : 'AND'
        }) : c;
      });
    });
  };
  var entrySearch = useMemo(function () {
    return window.EntrySearchEngine.compile(entrySearchTokens, function (p) {
      return getPartCode(p, globalConfig);
    });
  }, [entrySearchTokens, globalConfig]);

  // --- فیلتر کردن لیست (موتور اصلی) ---
  var filteredParts = useMemo(function () {
    var normalize = function normalize(s) {
      return s ? String(s).toLowerCase().replace(/,/g, '').trim() : '';
    };
    var activeCategory = normalize(formData.type);
    var filterCode = normalize(codeFilter);

    // فقط شرط‌هایی که مقدار دارند را در نظر می‌گیریم
    var validConditions = specConditions.filter(function (c) {
      return c.value.trim() !== '';
    });
    if (!Array.isArray(partsList)) return [];
    return partsList.filter(function (p) {
      if (!p) return false;

      // 1. فیلتر دسته‌بندی اصلی (تب بالا)
      if (!entrySearchTokens.length && activeCategory && normalize(p.type) !== activeCategory) return false;
      if (!entrySearch.matches(p)) return false;

      // 2. فیلتر کد اختصاصی (جداگانه)
      if (filterCode) {
        var pCode = normalize(getPartCode(p, globalConfig));
        if (!pCode.includes(filterCode)) return false;
      }

      // 3. فیلتر پیشرفته مشخصات (Query Builder)
      if (validConditions.length > 0) {
        var partAllSpecs = normalize(p.val) + " " + normalize(p["package"]) + " " + normalize(p.storage_location) + " " + normalize(p.tech) + " " + normalize(p.watt) + " " + normalize(p.tolerance);
        var finalResult = false;
        validConditions.forEach(function (condition, index) {
          var term = normalize(condition.value);
          var isMatch = partAllSpecs.includes(term);
          if (index === 0) {
            finalResult = isMatch;
          } else {
            // اعمال منطق نسبت به نتیجه قبلی
            if (condition.logic === 'AND') {
              finalResult = finalResult && isMatch;
            } else {
              finalResult = finalResult || isMatch;
            }
          }
        });
        if (!finalResult) return false;
      }
      return true;
    });
  }, [partsList, specConditions, codeFilter, formData.type, globalConfig, entrySearch, entrySearchTokens]);

  // --- گزینه‌های داینامیک ---
  var vendorOptions = useMemo(function () {
    var names = contacts.map(function (c) {
      return c.name;
    });
    if (formData.vendor_name && !names.includes(formData.vendor_name)) names.push(formData.vendor_name);
    return names;
  }, [contacts, formData.vendor_name]);
  var locationOptions = useMemo(function () {
    var generalConfig = globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig["General"];
    var rawLocs = generalConfig === null || generalConfig === void 0 ? void 0 : generalConfig.locations;
    var sharedLocs = Array.isArray(rawLocs) ? _toConsumableArray(rawLocs) : [];
    if (formData.location && !sharedLocs.includes(formData.location)) sharedLocs.push(formData.location);
    return sharedLocs;
  }, [globalConfig, formData.location]);
  useLucide([filteredParts.length, formData.type, duplicates.length, activeFilterPopup, specConditions.length]);

  // --- مدیریت تغییرات فرم ---
  var handleChange = useCallback(function (key, val) {
    var v = val;
    if (key === 'qty' || key === 'min_qty') {
      v = val.replace(/[^0-9]/g, '');
    } else if (key === 'price_toman' || key === 'usd_rate') {
      v = formatNumberWithCommas(val.replace(/,/g, ''));
    }
    setErrors(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, key, false));
    });
    if (key === 'type') {
      var newConfig = globalConfig !== null && globalConfig !== void 0 && globalConfig[val] ? globalConfig[val] : (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig["Resistor"]) || {};
      var defaultUnit = newConfig.units && newConfig.units.length > 0 ? newConfig.units[0] : "";
      setFormData(function (prev) {
        return _objectSpread(_objectSpread({}, prev), {}, _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty({}, key, v), "unit", defaultUnit), "watt", ""), "pkg", ""), "tech", ""));
      });
    } else {
      setFormData(function (prev) {
        return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, key, v));
      });
    }
  }, [globalConfig]);
  var preventNonNumeric = function preventNonNumeric(e) {
    if (!/[0-9]/.test(e.key) && e.key !== "Backspace" && e.key !== "Delete" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") {
      e.preventDefault();
    }
  };
  var handleAddLink = function handleAddLink() {
    if (!linkInput.trim()) return;
    if (formData.purchase_links.length >= 5) {
      notify.show('محدودیت', 'حداکثر ۵ لینک می‌توانید اضافه کنید.', 'warning');
      return;
    }
    setFormData(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, {
        purchase_links: [].concat(_toConsumableArray(prev.purchase_links), [linkInput.trim()])
      });
    });
    setLinkInput("");
  };
  var handleRemoveLink = function handleRemoveLink(index) {
    setFormData(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, {
        purchase_links: prev.purchase_links.filter(function (_, i) {
          return i !== index;
        })
      });
    });
  };

  // --- توابع کمکی فیلتر ---
  var toggleFilterPopup = function toggleFilterPopup(popupName) {
    setActiveFilterPopup(function (prev) {
      return prev === popupName ? null : popupName;
    });
  };
  var clearFilterGroup = function clearFilterGroup(group) {
    if (group === 'specs') {
      setSpecConditions([{
        id: Date.now(),
        value: '',
        logic: 'AND'
      }]);
    } else if (group === 'code') {
      setCodeFilter("");
    }
  };

  // --- عملیات CRUD ---
  var handleSubmit = function handleSubmit() {
    var _globalConfig$General;
    var newErrors = {};
    var typeConfig = (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig[formData.type]) || {};
    if (!formData.val) newErrors.val = true;
    if (formData.qty === "" || Number(formData.qty) < 0) newErrors.qty = true;
    if (formData.min_qty === "" || Number(formData.min_qty) < 0) newErrors.min_qty = true;
    if (!formData.usd_rate) newErrors.usd_rate = true;
    var locSetting = globalConfig === null || globalConfig === void 0 || (_globalConfig$General = globalConfig["General"]) === null || _globalConfig$General === void 0 || (_globalConfig$General = _globalConfig$General.fields) === null || _globalConfig$General === void 0 ? void 0 : _globalConfig$General['locations'];
    var isLocRequired = locSetting ? locSetting.required : true;
    if (isLocRequired && !formData.location) newErrors.location = true;
    if (!formData.price_toman) newErrors.price_toman = true;
    if (!formData.vendor_name) newErrors.vendor_name = true;
    DYNAMIC_FIELDS_MAP.forEach(function (field) {
      var _typeConfig$fields;
      var fieldConfig = (_typeConfig$fields = typeConfig.fields) === null || _typeConfig$fields === void 0 ? void 0 : _typeConfig$fields[field.key];
      var isDefaultVisible = ['units', 'paramOptions', 'packages', 'techs'].includes(field.key);
      var isVisible = fieldConfig ? fieldConfig.visible : isDefaultVisible;
      var isDefaultRequired = ['units', 'packages'].includes(field.key);
      var isRequired = fieldConfig ? fieldConfig.required : isDefaultRequired;
      if (isVisible && isRequired) {
        if (!formData[field.stateKey]) newErrors[field.stateKey] = true;
      }
    });
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      notify.show('خطای اعتبارسنجی', 'لطفاً فیلدهای ستاره‌دار (الزامی) را پر کنید.', 'error');
      return;
    }
    setShowSummary(true);
  };
  var handleFinalSubmit = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var fullVal, payload, _yield$fetchAPI, ok, data, typeConfig, defUnit, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            fullVal = formData.val;
            if (formData.unit && formData.unit !== "-") fullVal += formData.unit;
            payload = _objectSpread(_objectSpread({}, formData), {}, {
              val: fullVal,
              qty: Number(formData.qty) || 0,
              min_qty: Number(formData.min_qty),
              price: String(formData.price_toman).replace(/,/g, ''),
              usd_rate: String(formData.usd_rate).replace(/,/g, ''),
              username: user.username,
              invoice_number: formData.invoice_number
            });
            _context2.p = 1;
            _context2.n = 2;
            return fetchAPI('/save', {
              method: 'POST',
              body: payload
            });
          case 2:
            _yield$fetchAPI = _context2.v;
            ok = _yield$fetchAPI.ok;
            data = _yield$fetchAPI.data;
            if (ok) {
              loadData();
              typeConfig = (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig[formData.type]) || (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig["Resistor"]) || {};
              defUnit = typeConfig.units && typeConfig.units[0] || "";
              setFormData({
                id: null,
                val: "",
                unit: defUnit,
                watt: "",
                tol: "",
                pkg: "",
                type: formData.type,
                date: getJalaliDate(),
                qty: "",
                price_toman: "",
                usd_rate: "",
                reason: "",
                min_qty: 1,
                vendor_name: "",
                location: "",
                tech: "",
                part_description: "",
                purchase_links: [],
                list5: "",
                list6: "",
                list7: "",
                list8: "",
                list9: "",
                list10: ""
              });
              notify.show('موفقیت', 'قطعه با موفقیت در انبار ذخیره شد.', 'success');
              setShowSummary(false);
            } else {
              notify.show('خطا', data.error || 'خطا در ذخیره اطلاعات', 'error');
            }
            _context2.n = 4;
            break;
          case 3:
            _context2.p = 3;
            _t2 = _context2.v;
            notify.show('خطای سرور', 'خطا در برقراری ارتباط با سرور.', 'error');
          case 4:
            return _context2.a(2);
        }
      }, _callee2, null, [[1, 3]]);
    }));
    return function handleFinalSubmit() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleEdit = function handleEdit(p) {
    var category = p.type || "Resistor";
    if (!(globalConfig !== null && globalConfig !== void 0 && globalConfig[category])) {
      if (p.val.includes("F")) category = "Capacitor";else if (p.val.includes("H")) category = "Inductor";else category = "Resistor";
    }
    var config = globalConfig !== null && globalConfig !== void 0 && globalConfig[category] ? globalConfig[category] : (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig["Resistor"]) || {};
    var u = config.units && config.units.length > 0 ? config.units[0] : "";
    var v = p.val || "";
    if (config.units) {
      var _iterator = _createForOfIteratorHelper(config.units),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var unit = _step.value;
          if (v.endsWith(unit)) {
            u = unit;
            v = v.slice(0, -unit.length);
            break;
          }
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
    }
    var links = [];
    try {
      if (p.purchase_links) {
        links = JSON.parse(p.purchase_links);
        if (!Array.isArray(links)) links = [];
      }
    } catch (e) {
      links = [];
    }
    setFormData(_objectSpread(_objectSpread({}, p), {}, {
      val: v,
      unit: u,
      tol: p.tolerance,
      pkg: p["package"],
      type: category,
      tech: p.tech || "",
      watt: p.watt,
      date: p.buy_date,
      qty: p.quantity === null || p.quantity === undefined ? "" : p.quantity,
      price_toman: formatNumberWithCommas(p.toman_price),
      usd_rate: formatNumberWithCommas(p.usd_rate || ""),
      min_qty: p.min_quantity === null || p.min_quantity === undefined ? "" : p.min_quantity,
      location: p.storage_location || "",
      purchase_links: links,
      invoice_number: p.invoice_number,
      part_code: p.part_code,
      list5: p.list5 || "",
      list6: p.list6 || "",
      list7: p.list7 || "",
      list8: p.list8 || "",
      list9: p.list9 || "",
      list10: p.list10 || ""
    }));
    setErrors({});
  };
  var handleDelete = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(id) {
      var confirmed, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            _context3.n = 1;
            return dialog.ask("حذف قطعه", "آیا از حذف این قطعه از انبار اطمینان دارید؟", "danger");
          case 1:
            confirmed = _context3.v;
            if (!confirmed) {
              _context3.n = 5;
              break;
            }
            _context3.p = 2;
            _context3.n = 3;
            return fetchAPI("/delete/".concat(id, "?username=").concat(user.username), {
              method: 'DELETE'
            });
          case 3:
            loadData();
            notify.show('حذف شد', 'قطعه با موفقیت حذف شد و در تاریخچه ثبت گردید.', 'success');
            _context3.n = 5;
            break;
          case 4:
            _context3.p = 4;
            _t3 = _context3.v;
            notify.show('خطا', 'مشکل در حذف قطعه', 'error');
          case 5:
            return _context3.a(2);
        }
      }, _callee3, null, [[2, 4]]);
    }));
    return function handleDelete(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var currentConfig = globalConfig !== null && globalConfig !== void 0 && globalConfig[formData.type] ? globalConfig[formData.type] : (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig["Resistor"]) || {
    units: [],
    paramOptions: [],
    packages: [],
    techs: [],
    icon: 'circle',
    label: 'Unknown',
    prefix: 'PRT'
  };
  var getLabel = function getLabel(key, defaultLabel) {
    var _targetConfig$fields;
    var isLoc = key === 'location';
    var targetConfig = isLoc ? globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig["General"] : currentConfig;
    var configKey = isLoc ? 'locations' : key;
    var fConfig = targetConfig === null || targetConfig === void 0 || (_targetConfig$fields = targetConfig.fields) === null || _targetConfig$fields === void 0 ? void 0 : _targetConfig$fields[configKey];
    var label = (fConfig === null || fConfig === void 0 ? void 0 : fConfig.label) || defaultLabel;
    var isRequired = fConfig ? fConfig.required : ['units', 'packages', 'location'].includes(key);
    return label + (isRequired ? " *" : "");
  };
  var isVisible = function isVisible(key) {
    var _currentConfig$fields;
    var fConfig = (_currentConfig$fields = currentConfig.fields) === null || _currentConfig$fields === void 0 ? void 0 : _currentConfig$fields[key];
    var isBase = ['units', 'paramOptions', 'packages', 'techs', 'tolerances'].includes(key);
    return fConfig ? fConfig.visible : isBase;
  };
  return {
    formData: formData,
    setFormData: setFormData,
    partsList: partsList,
    codeFilter: codeFilter,
    setCodeFilter: setCodeFilter,
    specConditions: specConditions,
    addSpecCondition: addSpecCondition,
    removeSpecCondition: removeSpecCondition,
    updateSpecCondition: updateSpecCondition,
    toggleSpecLogic: toggleSpecLogic,
    activeFilterPopup: activeFilterPopup,
    toggleFilterPopup: toggleFilterPopup,
    clearFilterGroup: clearFilterGroup,
    errors: errors,
    setErrors: setErrors,
    showSummary: showSummary,
    setShowSummary: setShowSummary,
    linkInput: linkInput,
    setLinkInput: setLinkInput,
    duplicates: duplicates,
    filteredParts: filteredParts,
    entrySearch: entrySearch,
    loadData: loadData,
    vendorOptions: vendorOptions,
    locationOptions: locationOptions,
    currentConfig: currentConfig,
    handleChange: handleChange,
    preventNonNumeric: preventNonNumeric,
    handleAddLink: handleAddLink,
    handleRemoveLink: handleRemoveLink,
    handleSubmit: handleSubmit,
    handleFinalSubmit: handleFinalSubmit,
    handleEdit: handleEdit,
    handleDelete: handleDelete,
    getLabel: getLabel,
    isVisible: isVisible
  };
};
window.DYNAMIC_FIELDS_MAP = DYNAMIC_FIELDS_MAP;
window.getPartCode = getPartCode;
window.useEntryPageLogic = useEntryPageLogic;
