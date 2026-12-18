// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/withdraw/page.js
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
// ====================================================================================================
// نسخه: 0.113
// فایل: withdraw/page.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این صفحه، "میز کار برداشت" یا همان سبد خروج کالا از انبار است.
// کاربر در این بخش می‌تواند قطعات را جستجو کرده، به لیست خروج اضافه کند و در نهایت یک حواله خروج صادر نماید.
// 
// ویژگی‌های کلیدی:
// ۱. جستجوی پیشرفته و فیلترینگ قطعات بر اساس دسته‌بندی.
// ۲. مدیریت سبد کالا (افزودن، کاهش، تغییر دستی تعداد).
// ۳. کنترل موجودی (جلوگیری از برداشت بیش از حد موجودی).
// ۴. تولید و چاپ خودکار "حواله خروج" (Pick List) پس از تایید نهایی.
// ۵. کسر موجودی از دیتابیس سرور.
// ====================================================================================================

// ----------------------------------------------------------------------------------------------------
// [تگ: تولید کد قطعه محلی]
// تابع کمکی برای نمایش کد اختصاصی قطعه در لیست‌های این صفحه.
// اگر کد در دیتابیس باشد آن را برمی‌گرداند، در غیر این صورت آن را بر اساس الگوی تنظیمات می‌سازد.
// ----------------------------------------------------------------------------------------------------
var getPartCodeLocal = function getPartCodeLocal(p, config) {
  var _config$p$type;
  if (!p) return "---";
  // اولویت با کد اختصاصی ذخیره شده در دیتابیس
  if (p.part_code) return p.part_code;

  // حالت رزرو برای قطعات قدیمی که هنوز کد ندارند
  if (!p.id) return "---";
  // دریافت پیشوند از تنظیمات (مثلاً IC برای آی‌سی‌ها)
  var prefix = config && ((_config$p$type = config[p.type]) === null || _config$p$type === void 0 ? void 0 : _config$p$type.prefix) || "PRT";
  var numeric = String(p.id).padStart(9, '0');
  return "".concat(prefix).concat(numeric);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی صفحه برداشت]
// ----------------------------------------------------------------------------------------------------
var WithdrawPage = function WithdrawPage(_ref) {
  var user = _ref.user,
    serverStatus = _ref.serverStatus;
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (State)]
  // searchTerm: عبارت جستجو شده توسط کاربر.
  // selectedCategory: فیلتر دسته‌بندی انتخاب شده (پیش‌فرض: All).
  // cart: آرایه‌ای از اشیاء که اقلام موجود در سبد خروج را نگهداری می‌کند.
  // partsList: لیست کل قطعات موجود در انبار.
  // projectReason: دلیل مصرف یا نام پروژه (الزامی برای خروج).
  // globalConfig: تنظیمات سیستم برای تولید کدها.
  // ------------------------------------------------------------------------------------------------
  var _useState = useState(""),
    _useState2 = _slicedToArray(_useState, 2),
    searchTerm = _useState2[0],
    setSearchTerm = _useState2[1];
  var _useState3 = useState("All"),
    _useState4 = _slicedToArray(_useState3, 2),
    selectedCategory = _useState4[0],
    setSelectedCategory = _useState4[1];
  var _useState5 = useState([]),
    _useState6 = _slicedToArray(_useState5, 2),
    cart = _useState6[0],
    setCart = _useState6[1];
  var _useState7 = useState([]),
    _useState8 = _slicedToArray(_useState7, 2),
    partsList = _useState8[0],
    setPartsList = _useState8[1];
  var _useState9 = useState(""),
    _useState0 = _slicedToArray(_useState9, 2),
    projectReason = _useState0[0],
    setProjectReason = _useState0[1];
  var _useState1 = useState(null),
    _useState10 = _slicedToArray(_useState1, 2),
    globalConfig = _useState10[0],
    setGlobalConfig = _useState10[1];
  var _useState11 = useState([]),
    _useState12 = _slicedToArray(_useState11, 2),
    shortages = _useState12[0],
    setShortages = _useState12[1];
  var _useState13 = useState(false),
    _useState14 = _slicedToArray(_useState13, 2),
    isSubmitting = _useState14[0],
    setIsSubmitting = _useState14[1];
  var submitting = React.useRef(false);

  // هوک‌های اعلان و دیالوگ
  var notify = useNotify();
  var dialog = useDialog();

  // ------------------------------------------------------------------------------------------------
  // [تگ: بارگذاری اطلاعات]
  // دریافت لیست قطعات و تنظیمات سیستم در لحظه ورود به صفحه.
  // ------------------------------------------------------------------------------------------------
  var loadParts = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$Promise$all, _yield$Promise$all2, partsRes, configRes, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          _context.p = 0;
          _context.n = 1;
          return Promise.all([fetchAPI('/parts'), fetchAPI('/settings/config')]);
        case 1:
          _yield$Promise$all = _context.v;
          _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
          partsRes = _yield$Promise$all2[0];
          configRes = _yield$Promise$all2[1];
          if (partsRes.ok) setPartsList(partsRes.data);
          if (configRes.ok) setGlobalConfig(configRes.data);
          _context.n = 3;
          break;
        case 2:
          _context.p = 2;
          _t = _context.v;
          console.error(_t);
        case 3:
          return _context.a(2);
      }
    }, _callee, null, [[0, 2]]);
  })), []);
  useEffect(function () {
    loadParts();
  }, [loadParts]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: محاسبات دسته‌بندی]
  // استخراج لیست دسته‌بندی‌های موجود از لیست قطعات برای نمایش در فیلترها.
  // ------------------------------------------------------------------------------------------------
  var categories = useMemo(function () {
    var cats = ["All"].concat(_toConsumableArray(new Set(partsList.map(function (p) {
      return p.type || "Other";
    }))));
    return cats.sort();
  }, [partsList]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: فیلترینگ لیست قطعات]
  // فیلتر کردن قطعات بر اساس متن جستجو (نام، کد، آدرس، پکیج) و دسته‌بندی انتخاب شده.
  // نتایج به ۵۰ مورد محدود می‌شوند تا عملکرد UI حفظ شود.
  // ------------------------------------------------------------------------------------------------
  var filteredParts = useMemo(function () {
    var res = partsList;
    // فیلتر دسته‌بندی
    if (selectedCategory !== "All") {
      res = res.filter(function (p) {
        return (p.type || "Other") === selectedCategory;
      });
    }
    // فیلتر جستجو
    if (searchTerm) {
      var lower = searchTerm.toLowerCase();
      res = res.filter(function (p) {
        return p.val && p.val.toLowerCase().includes(lower) || p["package"] && p["package"].toLowerCase().includes(lower) || p.storage_location && p.storage_location.toLowerCase().includes(lower) || p.type && p.type.toLowerCase().includes(lower) || getPartCodeLocal(p, globalConfig).toLowerCase().includes(lower);
      });
    }
    return res.slice(0, 50);
  }, [searchTerm, partsList, selectedCategory, globalConfig]);

  // بروزرسانی آیکون‌ها هنگام تغییر نتایج
  useLucide([cart, filteredParts, selectedCategory]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: تعیین وضعیت موجودی]
  // تعیین رنگ و متن وضعیت موجودی (ناموجود: قرمز، کم: نارنجی، موجود: سبز).
  // ------------------------------------------------------------------------------------------------
  var getStockStatus = function getStockStatus(qty, minQty) {
    if (qty <= 0) return {
      color: 'bg-red-500',
      text: 'text-red-500',
      label: 'ناموجود'
    };
    if (qty <= minQty) return {
      color: 'bg-orange-500',
      text: 'text-orange-500',
      label: 'کم'
    };
    return {
      color: 'bg-emerald-500',
      text: 'text-emerald-500',
      label: 'موجود'
    };
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: افزودن به سبد]
  // اضافه کردن یک قطعه به لیست خروج.
  // این تابع بررسی می‌کند که موجودی کافی باشد و اگر قطعه قبلاً در سبد باشد، تعداد آن را افزایش می‌دهد.
  // ------------------------------------------------------------------------------------------------
  var addToCart = function addToCart(part) {
    var exactQty = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
    if (submitting.current) return;
    var qtyToAdd = 1;
    var existing = cart.find(function (i) {
      return i.id === part.id;
    });
    var currentInCart = existing ? existing.qty : 0;
    var remainingStock = part.quantity - currentInCart;

    // اگر موجودی تمام شده باشد
    if (remainingStock <= 0) {
      // استفاده از نوع info برای اطمینان از ناپدید شدن خودکار (طبق منطق Core) با متن هشدار
      return notify.show('موجودی ناکافی', 'تمام موجودی این قطعه در لیست خروج قرار دارد.', 'info');
    }

    // اگر مقدار دقیق درخواست شده باشد (برای حالت‌های خاص)
    if (exactQty !== null) {
      qtyToAdd = exactQty;
      if (qtyToAdd > remainingStock) {
        return notify.show('محدودیت موجودی', "\u0641\u0642\u0637 ".concat(remainingStock, " \u0639\u062F\u062F \u062F\u06CC\u06AF\u0631 \u0642\u0627\u0628\u0644 \u0627\u0641\u0632\u0648\u062F\u0646 \u0627\u0633\u062A."), 'info');
      }
    }
    if (existing) {
      setCart(cart.map(function (i) {
        return i.id === part.id ? _objectSpread(_objectSpread({}, i), {}, {
          qty: i.qty + qtyToAdd
        }) : i;
      }));
    } else {
      setCart([].concat(_toConsumableArray(cart), [_objectSpread(_objectSpread({}, part), {}, {
        qty: qtyToAdd
      })]));
    }
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: تغییر تعداد در سبد]
  // افزایش یا کاهش تعداد یک آیتم در سبد با دکمه‌های + و -.
  // ------------------------------------------------------------------------------------------------
  var updateCartQty = function updateCartQty(id, delta) {
    if (submitting.current) return;
    var item = cart.find(function (i) {
      return i.id === id;
    });
    var part = partsList.find(function (p) {
      return p.id === id;
    });
    if (!item || !part) return;
    var newQty = item.qty + delta;
    // حذف از سبد اگر تعداد صفر شود
    if (newQty <= 0) {
      setCart(cart.filter(function (i) {
        return i.id !== id;
      }));
      return;
    }
    // جلوگیری از افزایش بیش از موجودی انبار
    if (delta > 0 && newQty > part.quantity) {
      return notify.show('هشدار موجودی', "\u0645\u0648\u062C\u0648\u062F\u06CC \u0646\u0627\u06A9\u0627\u0641\u06CC. \u062D\u062F\u0627\u06A9\u062B\u0631 \u0645\u0642\u062F\u0627\u0631: ".concat(part.quantity), 'info');
    }
    setCart(cart.map(function (i) {
      return i.id === id ? _objectSpread(_objectSpread({}, i), {}, {
        qty: newQty
      }) : i;
    }));
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: تغییر دستی تعداد]
  // تغییر تعداد با تایپ مستقیم عدد در اینپوت سبد.
  // فقط عدد صحیح مثبت یا کادر خالیِ موقت و در محدوده موجودی پذیرفته می‌شود.
  // ------------------------------------------------------------------------------------------------
  var handleManualQtyChange = function handleManualQtyChange(id, value) {
    if (submitting.current) return;
    var part = partsList.find(function (p) {
      return p.id === id;
    });
    if (!part) return;
    var normalized = value.replace(/[۰-۹]/g, function (c) {
      return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c);
    }).replace(/[٠-٩]/g, function (c) {
      return '٠١٢٣٤٥٦٧٨٩'.indexOf(c);
    });
    if (normalized !== '' && !/^[0-9]+$/.test(normalized)) {
      notify.show('تعداد نامعتبر', 'فقط عدد صحیح مثبت وارد کنید.', 'info');
      return;
    }
    var newQty = normalized === '' ? 0 : Number(normalized);
    if (normalized !== '' && (!Number.isSafeInteger(newQty) || newQty <= 0)) {
      notify.show('تعداد نامعتبر', 'فقط عدد صحیح مثبت وارد کنید.', 'info');
      return;
    }
    if (newQty > part.quantity) {
      notify.show('موجودی محدود', "\u062A\u0639\u062F\u0627\u062F \u0648\u0627\u0631\u062F \u0634\u062F\u0647 \u0628\u06CC\u0634\u062A\u0631 \u0627\u0632 \u0645\u0648\u062C\u0648\u062F\u06CC \u0627\u0646\u0628\u0627\u0631 (".concat(part.quantity, ") \u0627\u0633\u062A."), 'info');
      return;
    }
    setCart(cart.map(function (i) {
      return i.id === id ? _objectSpread(_objectSpread({}, i), {}, {
        qty: newQty
      }) : i;
    }));
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: چاپ حواله خروج]
  // تولید یک صفحه HTML ساده و استاندارد برای پرینت فاکتور خروج (حواله).
  // این صفحه در یک پنجره جدید باز شده و دستور پرینت به صورت خودکار اجرا می‌شود.
  // ------------------------------------------------------------------------------------------------
  var handlePrintPickList = function handlePrintPickList() {
    var currentCart = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : cart;
    var reason = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : projectReason;
    if (currentCart.length === 0) return;
    var printWindow = window.open('', '_blank');
    if (!printWindow) throw new Error('print window blocked');
    var htmlContent = window.buildWithdrawPrintHtml(currentCart, reason, getJalaliDate(), globalConfig, user);
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: ثبت نهایی خروج]
  // ارسال اطلاعات سبد خروج به سرور، کسر موجودی و صدور پرینت.
  // ------------------------------------------------------------------------------------------------
  var handleCheckout = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var confirmed, cartToPrint, reasonToPrint, _yield$fetchAPI, ok, data, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            if (!(cart.length === 0)) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2);
          case 1:
            if (!cart.some(function (i) {
              return i.qty <= 0;
            })) {
              _context2.n = 2;
              break;
            }
            return _context2.a(2, notify.show('خطا', 'تعداد قطعات برداشتی نمی‌تواند صفر باشد.', 'info'));
          case 2:
            if (projectReason.trim()) {
              _context2.n = 3;
              break;
            }
            return _context2.a(2, notify.show('توجه', 'لطفاً نام پروژه یا دلیل مصرف را وارد کنید', 'info'));
          case 3:
            if (!submitting.current) {
              _context2.n = 4;
              break;
            }
            return _context2.a(2);
          case 4:
            submitting.current = true;
            setIsSubmitting(true);
            _context2.p = 5;
            _context2.n = 6;
            return dialog.ask('تایید نهایی خروج', "\u0622\u06CC\u0627 \u0627\u0632 \u062E\u0631\u0648\u062C ".concat(cart.length, " \u0631\u062F\u06CC\u0641 \u0642\u0637\u0639\u0647 \u0628\u0631\u0627\u06CC \"").concat(projectReason, "\" \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062F\u0627\u0631\u06CC\u062F\u061F"), 'warning');
          case 6:
            confirmed = _context2.v;
            if (!confirmed) {
              _context2.n = 10;
              break;
            }
            _context2.p = 7;
            // ذخیره موقت سبد برای پرینت، چون بعد از موفقیت سبد خالی می‌شود
            cartToPrint = _toConsumableArray(cart);
            reasonToPrint = projectReason;
            _context2.n = 8;
            return fetchAPI('/withdraw', {
              method: 'POST',
              body: {
                items: cart,
                project: projectReason,
                username: user.username
              }
            });
          case 8:
            _yield$fetchAPI = _context2.v;
            ok = _yield$fetchAPI.ok;
            data = _yield$fetchAPI.data;
            if (ok) {
              // ثبت سرور موفق است؛ حتی در صورت خطای چاپ، ارسال دوباره مجاز نیست.
              setCart([]);
              setShortages([]);
              setProjectReason("");
              loadParts();
              try {
                handlePrintPickList(cartToPrint, reasonToPrint);
                notify.show('موفقیت', 'خروج با موفقیت ثبت شد و حواله صادر گردید.', 'success');
              } catch (printError) {
                console.error(printError);
                notify.show('توجه', 'برداشت ثبت شد، اما حواله باز نشد. دوباره برداشت نکنید.', 'error');
              }
            } else if (data && data.status === 'shortage' && Array.isArray(data.shortages)) {
              setShortages(data.shortages);
              setPartsList(function (previous) {
                return previous.map(function (part) {
                  var shortage = data.shortages.find(function (row) {
                    return row.id === part.id;
                  });
                  return shortage ? _objectSpread(_objectSpread({}, part), {}, {
                    quantity: shortage.in_stock
                  }) : part;
                });
              });
              notify.show('موجودی ناکافی', 'تعداد قطعات مشخص‌شده را اصلاح یا از لیست حذف کنید؛ هیچ برداشتی ثبت نشد.', 'info');
            } else {
              notify.show('خطا در سرور', data && data.error || 'خطا در ثبت خروج', 'error');
            }
            _context2.n = 10;
            break;
          case 9:
            _context2.p = 9;
            _t2 = _context2.v;
            notify.show('وضعیت برداشت نامشخص', 'ممکن است برداشت ثبت شده باشد؛ پیش از تلاش دوباره، تاریخچه را بررسی کنید.', 'error');
          case 10:
            _context2.p = 10;
            submitting.current = false;
            setIsSubmitting(false);
            return _context2.f(10);
          case 11:
            return _context2.a(2);
        }
      }, _callee2, null, [[7, 9], [5,, 10, 11]]);
    }));
    return function handleCheckout() {
      return _ref3.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری]
  // ساختار صفحه شامل هدر، پنل سبد خروج (چپ/بالا) و لیست قطعات (راست/پایین).
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6 flex flex-col h-full overflow-hidden"
  }, /*#__PURE__*/React.createElement("header", {
    className: "mb-4 flex flex-col gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-bold text-white flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "shopping-cart",
    className: "w-6 h-6 text-nexus-primary"
  }), "\u0645\u06CC\u0632 \u06A9\u0627\u0631 \u0648 \u0628\u0631\u062F\u0627\u0634\u062A \u0642\u0637\u0639\u0647", /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "withdraw",
    label: "\u0628\u0631\u062F\u0627\u0634\u062A \u0642\u0637\u0639\u0647"
  })), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-400 font-mono bg-white/5 px-3 py-1 rounded-full"
  }, partsList.length, " \u0642\u0637\u0639\u0647 \u062F\u0631 \u0627\u0646\u0628\u0627\u0631")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col md:flex-row gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search",
    className: "w-5 h-5"
  })), /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full pr-10 pl-4 py-3 text-sm shadow-lg border-white/10 focus:border-nexus-primary/50",
    placeholder: "\u062C\u0633\u062A\u062C\u0648\u06CC \u0647\u0648\u0634\u0645\u0646\u062F (\u06A9\u062F\u060C \u0646\u0627\u0645\u060C \u067E\u06A9\u06CC\u062C\u060C \u0622\u062F\u0631\u0633...)",
    value: searchTerm,
    onChange: function onChange(e) {
      return setSearchTerm(e.target.value);
    },
    autoFocus: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2 overflow-x-auto pb-1 md:pb-0 max-w-full md:max-w-md custom-scroll items-center"
  }, categories.map(function (cat) {
    return /*#__PURE__*/React.createElement("button", {
      key: cat,
      onClick: function onClick() {
        return setSelectedCategory(cat);
      },
      className: "whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold transition border ".concat(selectedCategory === cat ? 'bg-nexus-primary text-white border-nexus-primary shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10 hover:text-gray-200')
    }, cat === "All" ? "همه" : cat);
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-4 lg:col-span-3 flex flex-col gap-4 order-2 md:order-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel flex-1 flex flex-col rounded-2xl border border-white/10 overflow-hidden shadow-2xl relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500"
  }), /*#__PURE__*/React.createElement("div", {
    className: "p-4 border-b border-white/5 bg-[#020617]/40 flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-bold text-gray-200 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "clipboard-list",
    className: "w-4 h-4 text-orange-400"
  }), "\u0644\u06CC\u0633\u062A \u062E\u0631\u0648\u062C"), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, cart.length > 0 && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return handlePrintPickList();
    },
    title: "\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u062D\u0648\u0627\u0644\u0647",
    className: "p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "printer",
    className: "w-4 h-4"
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full font-mono"
  }, cart.length))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto custom-scroll p-3 space-y-2 bg-[#020617]/20"
  }, cart.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "h-full flex flex-col items-center justify-center text-gray-500 opacity-40 gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-16 h-16 rounded-full bg-white/5 flex items-center justify-center"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "package-open",
    className: "w-8 h-8"
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-xs"
  }, "\u0644\u06CC\u0633\u062A \u062E\u0627\u0644\u06CC \u0627\u0633\u062A"), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px]"
  }, "\u0642\u0637\u0639\u0627\u062A \u0631\u0627 \u0627\u0632 \u0644\u06CC\u0633\u062A \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F")) : cart.map(function (item) {
    var shortage = shortages.find(function (row) {
      return row.id === item.id;
    });
    var remainingMissing = shortage ? item.qty === shortage.required ? shortage.missing : Math.max(0, item.qty - shortage.in_stock) : 0;
    return /*#__PURE__*/React.createElement("div", {
      key: item.id,
      className: "bg-[#1e293b] p-3 rounded-xl border border-white/5 group relative overflow-hidden transition hover:border-orange-500/30"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start mb-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-white font-bold text-sm ltr font-mono text-right"
    }, item.val), /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-nexus-accent font-mono font-bold tracking-tighter"
    }, getPartCodeLocal(item, globalConfig))), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return updateCartQty(item.id, -item.qty);
      },
      className: "text-gray-600 hover:text-red-400 transition"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "x",
      className: "w-4 h-4"
    }))), shortage && remainingMissing > 0 && /*#__PURE__*/React.createElement("div", {
      "data-withdraw-shortage": true,
      role: "alert",
      className: "mb-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200"
    }, /*#__PURE__*/React.createElement("div", null, "\u0645\u0648\u062C\u0648\u062F\u06CC \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A\u061B \u062A\u0639\u062F\u0627\u062F \u0631\u0627 \u0627\u0635\u0644\u0627\u062D \u06CC\u0627 \u0642\u0637\u0639\u0647 \u0631\u0627 \u062D\u0630\u0641 \u06A9\u0646\u06CC\u062F."), /*#__PURE__*/React.createElement("div", null, "\u062F\u0631\u062E\u0648\u0627\u0633\u062A: ", item.qty, " | \u0645\u0648\u062C\u0648\u062F\u06CC \u0632\u0645\u0627\u0646 \u0628\u0631\u0631\u0633\u06CC: ", shortage.in_stock, " | \u06A9\u0633\u0631\u06CC: ", remainingMissing)), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between bg-black/20 rounded-lg p-1"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return updateCartQty(item.id, 1);
      },
      className: "w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-emerald-500/20 hover:text-emerald-400 rounded transition"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "plus",
      className: "w-3 h-3"
    })), /*#__PURE__*/React.createElement("input", {
      type: "text",
      disabled: isSubmitting,
      className: "w-14 bg-white/5 text-center font-mono font-bold text-orange-400 text-sm focus:outline-none border border-white/10 rounded-md focus:border-orange-500 transition-colors",
      value: item.qty === 0 ? "" : item.qty,
      onChange: function onChange(e) {
        return handleManualQtyChange(item.id, e.target.value);
      }
    }), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return updateCartQty(item.id, -1);
      },
      className: "w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-red-500/20 hover:text-red-400 rounded transition"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "minus",
      className: "w-3 h-3"
    }))));
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-[#1e293b] border-t border-white/5 space-y-3 z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-500"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "briefcase",
    className: "w-4 h-4"
  })), /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full pr-9 pl-3 py-2.5 text-xs bg-black/30 border-white/10",
    placeholder: "\u0646\u0627\u0645 \u067E\u0631\u0648\u0698\u0647 / \u062F\u0644\u06CC\u0644 \u0645\u0635\u0631\u0641...",
    disabled: isSubmitting,
    value: projectReason,
    onChange: function onChange(e) {
      return setProjectReason(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("button", {
    onClick: handleCheckout,
    disabled: cart.length === 0 || !serverStatus || isSubmitting,
    className: "w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold shadow-lg shadow-red-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 group"
  }, /*#__PURE__*/React.createElement("span", null, "\u062B\u0628\u062A \u0648 \u0635\u062F\u0648\u0631 \u062D\u0648\u0627\u0644\u0647"), /*#__PURE__*/React.createElement("i", {
    "data-lucide": "arrow-left",
    className: "w-4 h-4 group-hover:-translate-x-1 transition-transform"
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-8 lg:col-span-9 order-1 md:order-2 flex flex-col"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto custom-scroll pr-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20"
  }, filteredParts.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "col-span-full flex flex-col items-center justify-center py-20 text-gray-500"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search-x",
    className: "w-16 h-16 mb-4 opacity-20"
  }), /*#__PURE__*/React.createElement("p", null, "\u0645\u0648\u0631\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F")) : filteredParts.map(function (part) {
    var status = getStockStatus(part.quantity, part.min_quantity);
    var inCart = cart.find(function (c) {
      return c.id === part.id;
    });
    var pCode = getPartCodeLocal(part, globalConfig);
    return /*#__PURE__*/React.createElement("div", {
      key: part.id,
      className: "glass-panel p-4 rounded-2xl border transition-all duration-200 group relative flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl ".concat(inCart ? 'border-nexus-primary/50 bg-nexus-primary/5' : 'border-white/5 hover:border-white/20')
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-0 inset-x-4 h-0.5 rounded-b-full ".concat(status.color, " opacity-50")
    }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start mb-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] font-bold text-nexus-accent font-mono tracking-tighter"
    }, pCode), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ".concat(status.color.replace('bg-', 'bg-').replace('500', '500/10'), " ").concat(status.text)
    }, status.label === 'ناموجود' ? /*#__PURE__*/React.createElement("i", {
      "data-lucide": "alert-octagon",
      className: "w-3 h-3"
    }) : /*#__PURE__*/React.createElement("i", {
      "data-lucide": "box",
      className: "w-3 h-3"
    }), /*#__PURE__*/React.createElement("span", null, part.quantity))), /*#__PURE__*/React.createElement("h4", {
      className: "text-xl font-black text-white ltr font-mono mb-1 truncate",
      title: part.val
    }, part.val, " ", /*#__PURE__*/React.createElement("span", {
      className: "text-sm font-normal text-gray-400"
    }, part.unit)), /*#__PURE__*/React.createElement("div", {
      className: "space-y-1 mb-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] bg-white/5 text-gray-300 px-1.5 py-0.5 rounded-md border border-white/5"
    }, part["package"]), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-blue-400 font-bold uppercase"
    }, part.type)), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-1.5"
    }, part.watt && /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-yellow-500/80 font-bold bg-yellow-500/5 px-1.5 rounded flex items-center gap-0.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "zap",
      className: "w-2.5 h-2.5"
    }), part.watt), part.tolerance && /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-purple-400 font-bold bg-purple-500/5 px-1.5 rounded"
    }, part.tolerance), part.tech && /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-gray-500 bg-black/20 px-1.5 rounded truncate max-w-[100px]"
    }, part.tech)), /*#__PURE__*/React.createElement("div", {
      className: "pt-1.5 flex items-center gap-1 text-[10px] text-orange-300/70"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "map-pin",
      className: "w-3 h-3 text-orange-400"
    }), /*#__PURE__*/React.createElement("span", {
      className: "font-bold"
    }, part.storage_location)))), /*#__PURE__*/React.createElement("div", {
      className: "mt-auto pt-3 border-t border-white/5 flex gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return addToCart(part, 1);
      },
      disabled: part.quantity <= 0,
      className: "flex-1 bg-white/5 hover:bg-nexus-primary hover:text-white text-gray-300 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed group-hover:bg-white/10"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "plus",
      className: "w-4 h-4"
    }), "\u0627\u0641\u0632\u0648\u062F\u0646 \u0628\u0647 \u0633\u0628\u062F"), inCart && /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-center w-10 h-10 rounded-xl bg-nexus-primary/20 text-nexus-primary font-mono font-bold border border-nexus-primary/30 animate-in zoom-in"
    }, inCart.qty)));
  }))))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.WithdrawPage = WithdrawPage;
