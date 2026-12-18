// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/admin/logic.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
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
// نسخه: 0.23
// فایل: admin_management_logic.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول منطق:
// این فایل حاوی هوک سفارشی `useAdminManagementLogic` است که تمام منطق تجاری، مدیریت وضعیت (State)
// و توابع پردازشی صفحه مدیریت را در خود جای داده است.
//
// وظایف اصلی:
// ۱. مدیریت State ها (داده‌ها، مودال‌ها، انتخاب‌ها).
// ۲. مدیریت عملیات Drag & Drop.
// ۳. ارتباط با API برای ذخیره، حذف و تغییر نام.
// ۴. آماده‌سازی داده‌ها برای نمایش در لایه View.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از کتابخانه React
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: تعاریف ثابت]
// نگاشت نام‌های فنی لیست‌ها به برچسب‌های فارسی و آیکون‌های مربوطه جهت نمایش در UI.
// این آبجکت ثابت است و نیازی به تعریف مجدد در هر رندر ندارد.
// ----------------------------------------------------------------------------------------------------
var listLabels = {
  'units': {
    label: 'واحدها',
    icon: 'ruler'
  },
  'paramOptions': {
    label: 'مقادیر پارامتر',
    icon: 'sliders'
  },
  'tolerances': {
    label: 'تولرانس / ویژگی فنی',
    icon: 'list'
  },
  'packages': {
    label: 'پکیج‌ها',
    icon: 'box'
  },
  'techs': {
    label: 'تکنولوژی‌ها',
    icon: 'cpu'
  },
  'list5': {
    label: 'فیلد ۵',
    icon: 'list'
  },
  'list6': {
    label: 'فیلد ۶',
    icon: 'list'
  },
  'list7': {
    label: 'فیلد ۷',
    icon: 'list'
  },
  'list8': {
    label: 'فیلد ۸',
    icon: 'list'
  },
  'list9': {
    label: 'فیلد ۹',
    icon: 'list'
  },
  'list10': {
    label: 'فیلد ۱۰',
    icon: 'list'
  },
  'locations': {
    label: 'آدرس‌های انبار (General)',
    icon: 'map-pin'
  }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک منطق اصلی]
// این تابع تمام لاجیک را کپسوله کرده و خروجی‌های لازم برای View را برمی‌گرداند.
// ----------------------------------------------------------------------------------------------------
window.useAdminManagementLogic = function (_ref) {
  var globalConfig = _ref.globalConfig,
    onConfigUpdate = _ref.onConfigUpdate;
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (State)]
  // تعریف تمام متغیرهای واکنشی مورد نیاز برای صفحه.
  // ------------------------------------------------------------------------------------------------
  var _useState = useState([]),
    _useState2 = _slicedToArray(_useState, 2),
    sortedKeys = _useState2[0],
    setSortedKeys = _useState2[1];
  var _useState3 = useState(null),
    _useState4 = _slicedToArray(_useState3, 2),
    selectedType = _useState4[0],
    setSelectedType = _useState4[1];
  var _useState5 = useState(globalConfig || {}),
    _useState6 = _slicedToArray(_useState5, 2),
    config = _useState6[0],
    setConfig = _useState6[1];
  var _useState7 = useState({}),
    _useState8 = _slicedToArray(_useState7, 2),
    newItems = _useState8[0],
    setNewItems = _useState8[1];

  // مدیریت مودال‌ها و مقادیر ورودی
  var _useState9 = useState({
      open: false,
      type: '',
      oldVal: '',
      category: '',
      listName: ''
    }),
    _useState0 = _slicedToArray(_useState9, 2),
    renameModal = _useState0[0],
    setRenameModal = _useState0[1];
  var _useState1 = useState(false),
    _useState10 = _slicedToArray(_useState1, 2),
    addCategoryModal = _useState10[0],
    setAddCategoryModal = _useState10[1];
  var _useState11 = useState({
      open: false,
      key: ''
    }),
    _useState12 = _slicedToArray(_useState11, 2),
    deleteCategoryModal = _useState12[0],
    setDeleteCategoryModal = _useState12[1];
  var _useState13 = useState({
      open: false,
      listName: '',
      value: ''
    }),
    _useState14 = _slicedToArray(_useState13, 2),
    deleteItemModal = _useState14[0],
    setDeleteItemModal = _useState14[1]; // جدید: مودال حذف آیتم
  var _useState15 = useState(''),
    _useState16 = _slicedToArray(_useState15, 2),
    inputValue = _useState16[0],
    setInputValue = _useState16[1];

  // رفرنس‌ها برای مدیریت Drag & Drop
  var dragItem = useRef();
  var dragOverItem = useRef();
  var dragItemIdx = useRef(null);
  var dragOverItemIdx = useRef(null);

  // هوک‌های سفارشی (فرض بر این است که در محیط موجود هستند)
  var notify = useNotify();
  var dialog = useDialog();

  // ------------------------------------------------------------------------------------------------
  // [تگ: همگام‌سازی اولیه]
  // دریافت تنظیمات اولیه و مرتب‌سازی دسته‌ها.
  // ------------------------------------------------------------------------------------------------
  useEffect(function () {
    if (globalConfig && Object.keys(globalConfig).length > 0) {
      setConfig(globalConfig);
      var keys = Object.keys(globalConfig);
      // مرتب‌سازی کلیدها بر اساس فیلد priority به صورت نزولی
      var sorted = keys.sort(function (a, b) {
        return (globalConfig[b].priority || 0) - (globalConfig[a].priority || 0);
      });
      setSortedKeys(sorted);
      // انتخاب اولین دسته در صورتی که هیچ دسته‌ای انتخاب نشده باشد
      if (!selectedType && sorted.length > 0) setSelectedType(sorted[0]);
    }
  }, [globalConfig]);

  // بروزرسانی آیکون‌ها
  if (typeof useLucide === 'function') {
    useLucide([selectedType, config, sortedKeys]);
  }

  // ------------------------------------------------------------------------------------------------
  // [تگ: توابع باز کردن مودال‌ها]
  // این توابع مقدار اولیه ورودی را تنظیم می‌کنند تا کنترل شده باشد
  // ------------------------------------------------------------------------------------------------
  var openRenameModal = function openRenameModal(type, oldVal, category) {
    var listName = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : '';
    setInputValue(oldVal);
    setRenameModal({
      open: true,
      type: type,
      oldVal: oldVal,
      category: category,
      listName: listName
    });
  };
  var openAddCategoryModal = function openAddCategoryModal() {
    setInputValue('');
    setAddCategoryModal(true);
  };
  var openDeleteCategoryModal = function openDeleteCategoryModal(key) {
    if (key === 'General') return notify.show('خطا', 'حذف تنظیمات عمومی مجاز نیست.', 'error');
    setDeleteCategoryModal({
      open: true,
      key: key
    });
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت کلیدهای میانبر (Esc و Enter)]
  // شنود رویداد کیبورد برای بستن مودال‌ها یا تایید عملیات
  // ------------------------------------------------------------------------------------------------
  useEffect(function () {
    var handleKeyDown = function handleKeyDown(e) {
      // بستن تمام مودال‌ها با ESC
      if (e.key === 'Escape') {
        setRenameModal(function (prev) {
          return _objectSpread(_objectSpread({}, prev), {}, {
            open: false
          });
        });
        setAddCategoryModal(false);
        setDeleteCategoryModal({
          open: false,
          key: ''
        });
        setDeleteItemModal({
          open: false,
          listName: '',
          value: ''
        }); // جدید
      }
      // تایید عملیات با Enter
      if (e.key === 'Enter') {
        if (renameModal.open) {
          handleRenameSubmit(inputValue);
        } else if (addCategoryModal) {
          handleAddCategorySubmit(inputValue);
        } else if (deleteCategoryModal.open) {
          confirmDeleteCategory();
        } else if (deleteItemModal.open) {
          // جدید
          confirmDeleteItem();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return function () {
      return window.removeEventListener('keydown', handleKeyDown);
    };
  }, [renameModal.open, addCategoryModal, deleteCategoryModal.open, deleteItemModal.open, inputValue]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: منطق Drag & Drop دسته‌ها]
  // ------------------------------------------------------------------------------------------------
  var handleDragStart = function handleDragStart(e, position) {
    dragItem.current = position;
    e.target.classList.add('drag-category-active');
  };
  var handleDragEnter = function handleDragEnter(e, position) {
    dragOverItem.current = position;
    var copyListItems = _toConsumableArray(sortedKeys);
    var dragItemContent = copyListItems[dragItem.current];
    copyListItems.splice(dragItem.current, 1);
    copyListItems.splice(dragOverItem.current, 0, dragItemContent);
    dragItem.current = position;
    setSortedKeys(copyListItems);
  };
  var handleDragEnd = function handleDragEnd(e) {
    e.target.classList.remove('drag-category-active');
    dragItem.current = null;
    dragOverItem.current = null;
    var newConfig = _objectSpread({}, config);
    sortedKeys.forEach(function (key, index) {
      if (newConfig[key]) newConfig[key].priority = sortedKeys.length - index;
    });
    setConfig(newConfig);
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: تغییر تنظیمات فیلد]
  // ------------------------------------------------------------------------------------------------
  var handleFieldConfigChange = function handleFieldConfigChange(listName, key, value) {
    if (key === 'visible' && value === true || key === 'required' && value === true) {
      var currentList = config[selectedType][listName] || [];
      if (currentList.length === 0) {
        notify.show('لیست خالی است', "\u0627\u0628\u062A\u062F\u0627 \u0628\u0627\u06CC\u062F \u062D\u062F\u0627\u0642\u0644 \u06CC\u06A9 \u0622\u06CC\u062A\u0645 \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0641\u06CC\u0644\u062F \u062A\u0639\u0631\u06CC\u0641 \u06A9\u0646\u06CC\u062F \u062A\u0627 \u0628\u062A\u0648\u0627\u0646\u06CC\u062F \u0622\u0646 \u0631\u0627 \u0641\u0639\u0627\u0644 \u06CC\u0627 \u0627\u0644\u0632\u0627\u0645\u06CC \u0646\u0645\u0627\u06CC\u06CC\u062F.", 'error');
        return;
      }
    }
    var newConfig = _objectSpread({}, config);
    if (!newConfig[selectedType].fields) newConfig[selectedType].fields = {};
    if (!newConfig[selectedType].fields[listName]) newConfig[selectedType].fields[listName] = {};
    newConfig[selectedType].fields[listName][key] = value;
    if (key === 'required' && value === true) {
      newConfig[selectedType].fields[listName]['visible'] = true;
    }
    if (key === 'visible' && value === false) {
      newConfig[selectedType].fields[listName]['required'] = false;
    }
    setConfig(newConfig);
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت آیتم‌های لیست]
  // ------------------------------------------------------------------------------------------------
  var handleAddItem = function handleAddItem(listName, value) {
    if (!value || !value.trim()) return;
    var newConfig = _objectSpread({}, config);
    if (!newConfig[selectedType][listName]) newConfig[selectedType][listName] = [];
    if (!newConfig[selectedType][listName].includes(value)) {
      newConfig[selectedType][listName].push(value);
      setConfig(newConfig);
      setNewItems(_objectSpread(_objectSpread({}, newItems), {}, _defineProperty({}, listName, '')));
    }
  };

  // باز کردن مودال تایید برای حذف آیتم
  var handleDeleteItem = function handleDeleteItem(listName, value) {
    setDeleteItemModal({
      open: true,
      listName: listName,
      value: value
    });
  };

  // انجام عملیات حذف آیتم پس از تایید
  var confirmDeleteItem = function confirmDeleteItem() {
    var listName = deleteItemModal.listName,
      value = deleteItemModal.value;
    if (!value) return;
    var newConfig = _objectSpread({}, config);
    newConfig[selectedType][listName] = newConfig[selectedType][listName].filter(function (item) {
      return item !== value;
    });
    setConfig(newConfig);
    setDeleteItemModal({
      open: false,
      listName: '',
      value: ''
    });
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: Drag & Drop آیتم‌های لیست]
  // ------------------------------------------------------------------------------------------------
  var handleItemDragStart = function handleItemDragStart(e, index) {
    dragItemIdx.current = index;
    e.target.classList.add('drag-item-active');
  };
  var handleItemDragEnter = function handleItemDragEnter(listName, index) {
    if (dragItemIdx.current === null || dragItemIdx.current === index) return;
    var newConfig = _objectSpread({}, config);
    var list = _toConsumableArray(newConfig[selectedType][listName]);
    var draggedItemContent = list[dragItemIdx.current];
    list.splice(dragItemIdx.current, 1);
    list.splice(index, 0, draggedItemContent);
    dragItemIdx.current = index;
    newConfig[selectedType][listName] = list;
    setConfig(newConfig);
  };
  var handleItemDragEnd = function handleItemDragEnd(e) {
    e.target.classList.remove('drag-item-active');
    dragItemIdx.current = null;
    dragOverItemIdx.current = null;
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: عملیات ذخیره‌سازی]
  // ------------------------------------------------------------------------------------------------
  var handleSave = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var _yield$fetchAPI, ok, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            _context.n = 1;
            return dialog.ask("ذخیره تنظیمات", "آیا از ذخیره تغییرات اطمینان دارید؟", "warning");
          case 1:
            if (!_context.v) {
              _context.n = 5;
              break;
            }
            _context.p = 2;
            _context.n = 3;
            return fetchAPI('/settings/config', {
              method: 'POST',
              body: config
            });
          case 3:
            _yield$fetchAPI = _context.v;
            ok = _yield$fetchAPI.ok;
            if (ok) {
              onConfigUpdate(config);
              notify.show('موفقیت', "تنظیمات ذخیره شد.", 'success');
            }
            _context.n = 5;
            break;
          case 4:
            _context.p = 4;
            _t = _context.v;
            notify.show('خطا', "مشکل شبکه", 'error');
          case 5:
            return _context.a(2);
        }
      }, _callee, null, [[2, 4]]);
    }));
    return function handleSave() {
      return _ref2.apply(this, arguments);
    };
  }();
  var handleDeleteCategory = function handleDeleteCategory(key) {
    openDeleteCategoryModal(key);
  };
  var confirmDeleteCategory = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var keyToDelete, newConfig, _yield$fetchAPI2, ok, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            keyToDelete = deleteCategoryModal.key;
            if (keyToDelete) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2);
          case 1:
            _context2.p = 1;
            newConfig = _objectSpread({}, config);
            delete newConfig[keyToDelete];
            _context2.n = 2;
            return fetchAPI('/settings/config', {
              method: 'POST',
              body: newConfig
            });
          case 2:
            _yield$fetchAPI2 = _context2.v;
            ok = _yield$fetchAPI2.ok;
            if (ok) {
              setConfig(newConfig);
              setSortedKeys(sortedKeys.filter(function (k) {
                return k !== keyToDelete;
              }));
              if (selectedType === keyToDelete) setSelectedType(sortedKeys[0]);
              onConfigUpdate(newConfig);
              notify.show('موفقیت', 'حذف شد.', 'success');
            }
            _context2.n = 4;
            break;
          case 3:
            _context2.p = 3;
            _t2 = _context2.v;
            notify.show('خطا', 'مشکل سرور', 'error');
          case 4:
            setDeleteCategoryModal({
              open: false,
              key: ''
            });
          case 5:
            return _context2.a(2);
        }
      }, _callee2, null, [[1, 3]]);
    }));
    return function confirmDeleteCategory() {
      return _ref3.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: تغییر نام و افزودن دسته]
  // ------------------------------------------------------------------------------------------------
  var handleRenameSubmit = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(newVal) {
      var _yield$fetchAPI3, ok, newConfig, priority, newSorted, list, idx, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            if (!(!newVal || newVal === renameModal.oldVal)) {
              _context3.n = 1;
              break;
            }
            return _context3.a(2, setRenameModal(_objectSpread(_objectSpread({}, renameModal), {}, {
              open: false
            })));
          case 1:
            _context3.p = 1;
            _context3.n = 2;
            return fetchAPI('/settings/rename', {
              method: 'POST',
              body: {
                mode: renameModal.type,
                oldVal: renameModal.oldVal,
                newVal: newVal,
                category: renameModal.category,
                listName: renameModal.listName
              }
            });
          case 2:
            _yield$fetchAPI3 = _context3.v;
            ok = _yield$fetchAPI3.ok;
            if (ok) {
              notify.show('موفقیت', 'تغییر نام انجام شد.', 'success');
              newConfig = _objectSpread({}, config);
              if (renameModal.type === 'category') {
                priority = newConfig[renameModal.oldVal].priority;
                newConfig[newVal] = newConfig[renameModal.oldVal];
                delete newConfig[renameModal.oldVal];
                newConfig[newVal].label = newVal;
                newConfig[newVal].priority = priority;
                newSorted = sortedKeys.map(function (k) {
                  return k === renameModal.oldVal ? newVal : k;
                });
                setSortedKeys(newSorted);
                setConfig(newConfig);
                onConfigUpdate(newConfig);
                setSelectedType(newVal);
              } else {
                list = newConfig[renameModal.category][renameModal.listName];
                idx = list.indexOf(renameModal.oldVal);
                if (idx !== -1) list[idx] = newVal;
                setConfig(newConfig);
                onConfigUpdate(newConfig);
              }
            }
            _context3.n = 4;
            break;
          case 3:
            _context3.p = 3;
            _t3 = _context3.v;
            notify.show('خطا', 'مشکل شبکه', 'error');
          case 4:
            setRenameModal(_objectSpread(_objectSpread({}, renameModal), {}, {
              open: false
            }));
          case 5:
            return _context3.a(2);
        }
      }, _callee3, null, [[1, 3]]);
    }));
    return function handleRenameSubmit(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var handleAddCategorySubmit = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(newVal) {
      var newConfig, _yield$fetchAPI4, ok, _t4;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            if (!(!newVal || config[newVal])) {
              _context4.n = 1;
              break;
            }
            return _context4.a(2, setAddCategoryModal(false));
          case 1:
            newConfig = _objectSpread(_objectSpread({}, config), {}, _defineProperty({}, newVal, {
              label: newVal,
              icon: 'box',
              tolerances: [],
              units: [],
              packages: [],
              techs: [],
              paramOptions: [],
              list5: [],
              list6: [],
              list7: [],
              list8: [],
              list9: [],
              list10: [],
              paramLabel: 'Parameter',
              priority: 0,
              prefix: 'PRT'
            }));
            _context4.p = 2;
            _context4.n = 3;
            return fetchAPI('/settings/config', {
              method: 'POST',
              body: newConfig
            });
          case 3:
            _yield$fetchAPI4 = _context4.v;
            ok = _yield$fetchAPI4.ok;
            if (ok) {
              setConfig(newConfig);
              onConfigUpdate(newConfig);
              setSortedKeys([].concat(_toConsumableArray(sortedKeys), [newVal]));
              setSelectedType(newVal);
              notify.show('موفقیت', 'اضافه شد.', 'success');
            }
            _context4.n = 5;
            break;
          case 4:
            _context4.p = 4;
            _t4 = _context4.v;
          case 5:
            setAddCategoryModal(false);
          case 6:
            return _context4.a(2);
        }
      }, _callee4, null, [[2, 4]]);
    }));
    return function handleAddCategorySubmit(_x2) {
      return _ref5.apply(this, arguments);
    };
  }();
  var listKeys = selectedType ? Object.keys(listLabels).filter(function (key) {
    return selectedType === 'General' ? key === 'locations' : key !== 'locations';
  }) : [];
  var handlePrefixChange = function handlePrefixChange(val) {
    if (!selectedType) return;
    var newConfig = _objectSpread({}, config);
    newConfig[selectedType].prefix = (val || "").toUpperCase().substring(0, 3);
    setConfig(newConfig);
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: خروجی هوک]
  // بازگرداندن تمام توابع و متغیرها برای استفاده در View
  // ------------------------------------------------------------------------------------------------
  return {
    // وضعیت‌ها (States)
    sortedKeys: sortedKeys,
    selectedType: selectedType,
    config: config,
    newItems: newItems,
    renameModal: renameModal,
    addCategoryModal: addCategoryModal,
    deleteCategoryModal: deleteCategoryModal,
    deleteItemModal: deleteItemModal,
    // اضافه شده
    inputValue: inputValue,
    listLabels: listLabels,
    listKeys: listKeys,
    // توابع تغییر وضعیت (Setters)
    setSelectedType: setSelectedType,
    setRenameModal: setRenameModal,
    setAddCategoryModal: setAddCategoryModal,
    setNewItems: setNewItems,
    setInputValue: setInputValue,
    setDeleteItemModal: setDeleteItemModal,
    // اضافه شده

    // توابع هندلر (Handlers)
    handleDragStart: handleDragStart,
    handleDragEnter: handleDragEnter,
    handleDragEnd: handleDragEnd,
    handleFieldConfigChange: handleFieldConfigChange,
    handleAddItem: handleAddItem,
    handleDeleteItem: handleDeleteItem,
    handleItemDragStart: handleItemDragStart,
    handleItemDragEnter: handleItemDragEnter,
    handleItemDragEnd: handleItemDragEnd,
    handleSave: handleSave,
    handleDeleteCategory: handleDeleteCategory,
    handleRenameSubmit: handleRenameSubmit,
    handleAddCategorySubmit: handleAddCategorySubmit,
    handlePrefixChange: handlePrefixChange,
    openRenameModal: openRenameModal,
    openAddCategoryModal: openAddCategoryModal,
    confirmDeleteCategory: confirmDeleteCategory,
    confirmDeleteItem: confirmDeleteItem // اضافه شده
  };
};
