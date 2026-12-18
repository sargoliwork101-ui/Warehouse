// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/receipts.jsx
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
// نسخه: 0.113 — سبد ورود قطعات و برگه انباردار
(function () {
  var snapKeys = ['val', 'part_code', 'package', 'storage_location', 'type', 'watt', 'tolerance', 'tech'];
  var snapshot = function snapshot(part) {
    return Object.fromEntries(snapKeys.map(function (key) {
      return [key, part[key] == null ? null : String(part[key])];
    }));
  };
  var newId = function newId() {
    if (window.crypto.randomUUID) return window.crypto.randomUUID();
    var b = new Uint8Array(16);
    window.crypto.getRandomValues(b);
    b[6] = b[6] & 15 | 64;
    b[8] = b[8] & 63 | 128;
    var hex = Array.from(b, function (x) {
      return x.toString(16).padStart(2, '0');
    }).join('');
    return "".concat(hex.slice(0, 8), "-").concat(hex.slice(8, 12), "-").concat(hex.slice(12, 16), "-").concat(hex.slice(16, 20), "-").concat(hex.slice(20));
  };
  var priorLinks = function priorLinks(value) {
    if (value == null || value === '') return [];
    var links = typeof value === 'string' ? JSON.parse(value) : value;
    if (!Array.isArray(links) || links.some(function (x) {
      return typeof x !== 'string';
    })) throw new Error('invalid purchase links');
    return _toConsumableArray(links);
  };
  var num = function num(value) {
    return Number(String(value).replace(/,/g, '').replace(/[۰-۹]/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);
    }).replace(/[٠-٩]/g, function (d) {
      return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);
    }));
  };
  var validDate = function validDate(value) {
    var text = String(value).replace(/[۰-۹]/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);
    }).replace(/[٠-٩]/g, function (d) {
      return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);
    });
    var match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text.trim());
    if (!match) return false;
    var y = Number(match[1]),
      m = Number(match[2]),
      d = Number(match[3]);
    if (y < 1 || y > 9377 || m < 1 || m > 12 || d < 1 || d > (m <= 6 ? 31 : 30)) return false;
    if (m === 12 && d === 30) {
      var formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        timeZone: 'UTC'
      });
      return Array.from({
        length: 5
      }, function (_, i) {
        return formatter.format(new Date(Date.UTC(y + 622, 2, 18 + i)));
      }).some(function (x) {
        return x.split('/').map(Number).join('/') === "".concat(y, "/12/30");
      });
    }
    return true;
  };
  function EntryReceipts(_ref) {
    var selected = _ref.selected,
      setSelected = _ref.setSelected,
      serverStatus = _ref.serverStatus,
      user = _ref.user,
      onRecorded = _ref.onRecorded,
      vendorOptions = _ref.vendorOptions;
    var _React = React,
      useState = _React.useState,
      useEffect = _React.useEffect,
      useRef = _React.useRef;
    var notify = window.useNotify(),
      dialog = window.useDialog();
    var keyPrefix = 'warehouse-entry-pending:' + encodeURIComponent(user.username) + ':',
      basketKey = 'warehouse-entry-basket:' + user.username;
    var storageKey = function storageKey(payload) {
      return keyPrefix + payload.request_id;
    };
    var readPending = function readPending() {
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i);
          if (!key || !key.startsWith(keyPrefix)) continue;
          var v = JSON.parse(localStorage.getItem(key) || 'null');
          if (v !== null && v !== void 0 && v.request_id && Array.isArray(v.items)) return v;
        }
        return null;
      } catch (_) {
        return null;
      }
    };
    var _useState = useState(readPending),
      _useState2 = _slicedToArray(_useState, 2),
      pending = _useState2[0],
      setPending = _useState2[1];
    var _useState3 = useState(function () {
        try {
          var p = readPending();
          if (p) return p.items;
          var v = JSON.parse(sessionStorage.getItem(basketKey) || '[]');
          return Array.isArray(v) ? v : [];
        } catch (_) {
          return [];
        }
      }),
      _useState4 = _slicedToArray(_useState3, 2),
      items = _useState4[0],
      setItems = _useState4[1];
    var _useState5 = useState(null),
      _useState6 = _slicedToArray(_useState5, 2),
      draft = _useState6[0],
      setDraft = _useState6[1],
      _useState7 = useState(null),
      _useState8 = _slicedToArray(_useState7, 2),
      editing = _useState8[0],
      setEditing = _useState8[1],
      _useState9 = useState(''),
      _useState0 = _slicedToArray(_useState9, 2),
      linkInput = _useState0[0],
      setLinkInput = _useState0[1];
    var _useState1 = useState(function () {
        return !!readPending();
      }),
      _useState10 = _slicedToArray(_useState1, 2),
      basketOpen = _useState10[0],
      setBasketOpen = _useState10[1],
      _useState11 = useState(false),
      _useState12 = _slicedToArray(_useState11, 2),
      recentOpen = _useState12[0],
      setRecentOpen = _useState12[1],
      _useState13 = useState([]),
      _useState14 = _slicedToArray(_useState13, 2),
      recent = _useState14[0],
      setRecent = _useState14[1];
    var _useState15 = useState(false),
      _useState16 = _slicedToArray(_useState15, 2),
      busy = _useState16[0],
      setBusy = _useState16[1],
      _useState17 = useState(null),
      _useState18 = _slicedToArray(_useState17, 2),
      lastReceipt = _useState18[0],
      setLastReceipt = _useState18[1],
      _useState19 = useState({}),
      _useState20 = _slicedToArray(_useState19, 2),
      errors = _useState20[0],
      setErrors = _useState20[1];
    var _useState21 = useState(''),
      _useState22 = _slicedToArray(_useState21, 2),
      search = _useState22[0],
      setSearch = _useState22[1],
      _useState23 = useState(''),
      _useState24 = _slicedToArray(_useState23, 2),
      historyDate = _useState24[0],
      setHistoryDate = _useState24[1],
      _useState25 = useState(1),
      _useState26 = _slicedToArray(_useState25, 2),
      historyPage = _useState26[0],
      setHistoryPage = _useState26[1],
      _useState27 = useState(0),
      _useState28 = _slicedToArray(_useState27, 2),
      historyTotal = _useState28[0],
      setHistoryTotal = _useState28[1],
      _useState29 = useState(false),
      _useState30 = _slicedToArray(_useState29, 2),
      historyLoading = _useState30[0],
      setHistoryLoading = _useState30[1];
    var historyRequest = useRef(0),
      appliedHistory = useRef({
        query: '',
        date: ''
      });
    var lock = useRef(false);
    useEffect(function () {
      try {
        sessionStorage.setItem(basketKey, JSON.stringify(items));
      } catch (_) {}
    }, [items, basketKey]);
    useEffect(function () {
      if (draft && window.lucide) window.lucide.createIcons();
    }, [!!draft]);
    useEffect(function () {
      if (!selected) return;
      if (pending) {
        notify.show('نتیجه ثبت نامشخص', 'ابتدا نتیجه ثبت قبلی را در سبد بررسی کنید.', 'error');
        setSelected(null);
        return;
      }
      var links;
      try {
        links = priorLinks(selected.purchase_links);
      } catch (_) {
        notify.show('خطای لینک‌های خرید', 'خواندن لینک‌های قبلی ممکن نیست؛ برای جلوگیری از حذف اطلاعات، ابتدا لینک‌های قطعه را بررسی کنید.', 'error');
        setSelected(null);
        return;
      }
      setDraft({
        part: selected,
        qty: '',
        price: '',
        usd_rate: '',
        vendor_name: '',
        date: window.getJalaliDate ? window.getJalaliDate() : getJalaliDate(),
        invoice_number: '',
        reason: '',
        part_description: selected.part_description || '',
        part_description_original: selected.part_description || '',
        links: links
      });
      setLinkInput('');
      setErrors({});
      setEditing(null);
      setSelected(null);
    }, [selected, pending]);
    var change = function change(field, value) {
      setDraft(function (old) {
        return _objectSpread(_objectSpread({}, old), {}, _defineProperty({}, field, value));
      });
      setErrors(function (old) {
        return _objectSpread(_objectSpread({}, old), {}, _defineProperty({}, field, false));
      });
    };
    var addLink = function addLink() {
      var link = linkInput.trim();
      if (!link) return;
      if (draft.links.length >= 5) {
        notify.show('محدودیت', 'حداکثر ۵ لینک می‌توانید اضافه کنید.', 'warning');
        return;
      }
      change('links', [].concat(_toConsumableArray(draft.links), [link]));
      setLinkInput('');
    };
    var formatMoney = function formatMoney(value) {
      return window.formatNumberWithCommas(value.replace(/,/g, ''));
    };
    var preventNonNumeric = function preventNonNumeric(e) {
      if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    };
    var add = /*#__PURE__*/function () {
      var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
        var qty, price, rate, invalid, links, res, fresh, current, original, item, _t;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.p = _context.n) {
            case 0:
              if (!(!draft || lock.current || pending)) {
                _context.n = 1;
                break;
              }
              return _context.a(2);
            case 1:
              qty = num(draft.qty), price = num(draft.price), rate = num(draft.usd_rate);
              invalid = {
                qty: !Number.isSafeInteger(qty) || qty < 1 || qty > 2147483647,
                price: !Number.isFinite(price) || price <= 0 || price > 1e15,
                usd_rate: !Number.isFinite(rate) || rate <= 0 || rate > 1e15,
                vendor_name: !draft.vendor_name.trim() || draft.vendor_name.length > 500,
                date: !validDate(draft.date) || draft.date.length > 500,
                invoice_number: draft.invoice_number.length > 500,
                reason: draft.reason.length > 500
              };
              if (!Object.values(invalid).some(Boolean)) {
                _context.n = 2;
                break;
              }
              setErrors(invalid);
              notify.show('اطلاعات ناقص', 'تعداد صحیح و مثبت، قیمت هر عدد، نرخ دلار، فروشنده و تاریخ شمسی معتبر (سال/ماه/روز) را وارد کنید.', 'error');
              return _context.a(2);
            case 2:
              links = draft.links;
              if (!(links.length > 5 || links.some(function (x) {
                return x.length > 2000;
              }))) {
                _context.n = 3;
                break;
              }
              notify.show('خطا', 'حداکثر پنج لینک خرید وارد کنید.', 'error');
              return _context.a(2);
            case 3:
              lock.current = true;
              setBusy(true);
              _context.p = 4;
              _context.n = 5;
              return window.fetchAPI('/parts');
            case 5:
              res = _context.v;
              fresh = res.ok && Array.isArray(res.data) ? res.data.find(function (p) {
                return p.id === draft.part.id;
              }) : null;
              if (fresh) {
                _context.n = 6;
                break;
              }
              notify.show('خطا', 'قطعه پیدا نشد یا بررسی اطلاعات ممکن نبود.', 'error');
              return _context.a(2);
            case 6:
              current = snapshot(fresh), original = snapshot(draft.part);
              if (!snapKeys.some(function (k) {
                return (current[k] || '') !== (original[k] || '');
              })) {
                _context.n = 7;
                break;
              }
              notify.show('مشخصات تغییر کرده', 'مشخصات یا محل قطعه تغییر کرده است؛ پنجره را ببندید و قطعه را دوباره انتخاب کنید.', 'error');
              return _context.a(2);
            case 7:
              _context.n = 8;
              return dialog.ask('تأیید قطعه', "\u0642\u0637\u0639\u0647: ".concat(fresh.val, "\n\u06A9\u062F: ").concat(fresh.part_code || fresh.id, "\n\u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC: ").concat(fresh["package"] || 'ثبت نشده', "\n\u0645\u062D\u0644: ").concat(fresh.storage_location || 'ثبت نشده', "\n\n\u062A\u0639\u062F\u0627\u062F: ").concat(qty, "\n\u0642\u06CC\u0645\u062A \u0647\u0631 \u0639\u062F\u062F: ").concat(price, " \u062A\u0648\u0645\u0627\u0646\n\u0646\u0631\u062E \u062F\u0644\u0627\u0631: ").concat(rate, " \u062A\u0648\u0645\u0627\u0646\n\u0641\u0631\u0648\u0634\u0646\u062F\u0647: ").concat(draft.vendor_name, "\n\u062A\u0627\u0631\u06CC\u062E: ").concat(draft.date, "\n\u0641\u0627\u06A9\u062A\u0648\u0631: ").concat(draft.invoice_number || '—', "\n\u062F\u0644\u06CC\u0644: ").concat(draft.reason || '—', "\n\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0642\u0637\u0639\u0647: ").concat(draft.part_description || '—', "\n\u062A\u0639\u062F\u0627\u062F \u0644\u06CC\u0646\u06A9: ").concat(links.length, "\n\n\u0628\u0647 \u0633\u0628\u062F \u0627\u0636\u0627\u0641\u0647 \u0634\u0648\u062F\u061F"), 'warning');
            case 8:
              if (_context.v) {
                _context.n = 9;
                break;
              }
              return _context.a(2);
            case 9:
              item = {
                part_id: fresh.id,
                qty: qty,
                price: price,
                usd_rate: rate,
                vendor_name: draft.vendor_name.trim(),
                date: draft.date.trim(),
                invoice_number: draft.invoice_number.trim(),
                reason: draft.reason.trim(),
                purchase_links: links,
                snapshot: current
              };
              if (draft.part_description !== draft.part_description_original) {
                item.part_description = draft.part_description;
                item.part_description_original = draft.part_description_original;
              }
              setItems(function (old) {
                return editing === null ? [].concat(_toConsumableArray(old), [item]) : old.map(function (x, i) {
                  return i === editing ? item : x;
                });
              });
              setDraft(null);
              setEditing(null);
              setBasketOpen(true);
              _context.n = 11;
              break;
            case 10:
              _context.p = 10;
              _t = _context.v;
              notify.show('خطا', 'بررسی قطعه ممکن نشد؛ اطلاعات حفظ شده است.', 'error');
            case 11:
              _context.p = 11;
              lock.current = false;
              setBusy(false);
              return _context.f(11);
            case 12:
              return _context.a(2);
          }
        }, _callee, null, [[4, 10, 11, 12]]);
      }));
      return function add() {
        return _ref2.apply(this, arguments);
      };
    }();
    var edit = /*#__PURE__*/function () {
      var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(index) {
        var item, _item$part_descriptio, _item$part_descriptio2, r, part, _t2;
        return _regenerator().w(function (_context2) {
          while (1) switch (_context2.p = _context2.n) {
            case 0:
              if (!(pending || busy)) {
                _context2.n = 1;
                break;
              }
              return _context2.a(2);
            case 1:
              item = items[index];
              setBusy(true);
              _context2.p = 2;
              _context2.n = 3;
              return window.fetchAPI('/parts');
            case 3:
              r = _context2.v;
              part = r.ok && r.data.find(function (p) {
                return p.id === item.part_id;
              });
              if (part) {
                _context2.n = 4;
                break;
              }
              notify.show('خطا', 'قطعه پیدا نشد. ردیف را از سبد حذف کنید.', 'error');
              return _context2.a(2);
            case 4:
              setEditing(index);
              setDraft({
                part: part,
                qty: String(item.qty),
                price: String(item.price),
                usd_rate: String(item.usd_rate),
                vendor_name: item.vendor_name,
                date: item.date,
                invoice_number: item.invoice_number,
                reason: item.reason,
                part_description: (_item$part_descriptio = item.part_description) !== null && _item$part_descriptio !== void 0 ? _item$part_descriptio : part.part_description || '',
                part_description_original: (_item$part_descriptio2 = item.part_description_original) !== null && _item$part_descriptio2 !== void 0 ? _item$part_descriptio2 : part.part_description || '',
                links: _toConsumableArray(item.purchase_links)
              });
              setLinkInput('');
              setErrors({});
              setBasketOpen(false);
              _context2.n = 6;
              break;
            case 5:
              _context2.p = 5;
              _t2 = _context2.v;
              notify.show('خطا', 'خواندن قطعه ممکن نشد.', 'error');
            case 6:
              _context2.p = 6;
              setBusy(false);
              return _context2.f(6);
            case 7:
              return _context2.a(2);
          }
        }, _callee2, null, [[2, 5, 6, 7]]);
      }));
      return function edit(_x) {
        return _ref3.apply(this, arguments);
      };
    }();
    var print = function print(receipt) {
      try {
        if (!window.openEntryReceiptPrint(receipt)) throw Error();
      } catch (_) {
        notify.show('چاپ باز نشد', 'ورود ثبت شده است؛ برای چاپ از دکمه چاپ مجدد استفاده کنید.', 'error');
      }
    };
    var printDraft = function printDraft() {
      if (!items.length || pending || busy) return;
      var receipt = {
        draft: true,
        username: user.username,
        items: items.map(function (item) {
          return _objectSpread(_objectSpread({}, item.snapshot), {}, {
            qty: item.qty
          });
        })
      };
      try {
        if (!window.openEntryReceiptPrint(receipt)) throw Error();
      } catch (_) {
        notify.show('چاپ باز نشد', 'پنجره چاپ پیش‌نویس مسدود شد؛ سبد ثبت نشده و تغییری نکرده است.', 'error');
      }
    };
    var submit = /*#__PURE__*/function () {
      var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
        var payload, _res$data, res, _res$data2, _res$data3, _t3, _t4, _t5, _t6;
        return _regenerator().w(function (_context3) {
          while (1) switch (_context3.p = _context3.n) {
            case 0:
              if (!(lock.current || !items.length)) {
                _context3.n = 1;
                break;
              }
              return _context3.a(2);
            case 1:
              lock.current = true;
              setBusy(true);
              payload = pending;
              _context3.p = 2;
              _t3 = !pending;
              if (!_t3) {
                _context3.n = 4;
                break;
              }
              _context3.n = 3;
              return dialog.ask('تأیید نهایی ورود', "\u0622\u06CC\u0627 ".concat(items.length, " \u0631\u062F\u06CC\u0641 \u0633\u0628\u062F \u062B\u0628\u062A \u0648 \u0628\u0647 \u0645\u0648\u062C\u0648\u062F\u06CC \u0627\u0636\u0627\u0641\u0647 \u0634\u0648\u062F\u061F"), 'warning');
            case 3:
              _t3 = !_context3.v;
            case 4:
              if (!_t3) {
                _context3.n = 5;
                break;
              }
              return _context3.a(2);
            case 5:
              if (payload) {
                _context3.n = 9;
                break;
              }
              payload = {
                request_id: newId(),
                items: items
              };
              // بدون نگهداری امن شناسه، امکان بازیابی نتیجه پس از قطع ارتباط وجود ندارد.
              _context3.p = 6;
              localStorage.setItem(storageKey(payload), JSON.stringify(payload));
              _context3.n = 8;
              break;
            case 7:
              _context3.p = 7;
              _t4 = _context3.v;
              notify.show('ثبت انجام نشد', 'مرورگر اجازه نگهداری شناسه امن ثبت را نمی‌دهد؛ درخواستی ارسال نشد.', 'error');
              return _context3.a(2);
            case 8:
              setPending(payload);
            case 9:
              _context3.n = 10;
              return window.fetchAPI('/entry-receipts', {
                method: 'POST',
                body: payload
              });
            case 10:
              res = _context3.v;
              if (!(res.ok && res.data.receipt)) {
                _context3.n = 11;
                break;
              }
              try {
                sessionStorage.removeItem(basketKey);
              } catch (_) {}
              try {
                localStorage.removeItem(storageKey(payload));
              } catch (_) {}
              setPending(null);
              setItems([]);
              setBasketOpen(false);
              setLastReceipt(res.data.receipt);
              onRecorded();
              notify.show('ثبت شد', 'ورود ثبت شد؛ برگه انباردار آماده است.', 'success');
              print(res.data.receipt);
              _context3.n = 16;
              break;
            case 11:
              if (!((res.status === 400 || res.status === 409) && ((_res$data = res.data) === null || _res$data === void 0 ? void 0 : _res$data.not_committed) === true)) {
                _context3.n = 15;
                break;
              }
              _context3.p = 12;
              localStorage.removeItem(storageKey(payload));
              setPending(null);
              _context3.n = 14;
              break;
            case 13:
              _context3.p = 13;
              _t5 = _context3.v;
              notify.show('خطا', 'پاک‌کردن وضعیت درخواست در مرورگر ممکن نشد؛ سبد قفل مانده است.', 'error');
              return _context3.a(2);
            case 14:
              notify.show('ثبت انجام نشد', (((_res$data2 = res.data) === null || _res$data2 === void 0 ? void 0 : _res$data2.error) || 'سبد را بررسی کنید.') + ((_res$data3 = res.data) !== null && _res$data3 !== void 0 && _res$data3.part_id ? " \u0634\u0646\u0627\u0633\u0647 \u0642\u0637\u0639\u0647: ".concat(res.data.part_id) : ''), 'error');
              _context3.n = 16;
              break;
            case 15:
              notify.show('نتیجه نامشخص', 'اتصال یا ثبت را دوباره با همین سبد بررسی کنید؛ تا مشخص شدن نتیجه سبد قفل است.', 'error');
            case 16:
              _context3.n = 18;
              break;
            case 17:
              _context3.p = 17;
              _t6 = _context3.v;
              notify.show('نتیجه نامشخص', 'نتیجه ثبت مشخص نیست یا نگهداری سبد ممکن نشد؛ پیش از تلاش دوباره تاریخچه را بررسی کنید.', 'error');
            case 18:
              _context3.p = 18;
              lock.current = false;
              setBusy(false);
              return _context3.f(18);
            case 19:
              return _context3.a(2);
          }
        }, _callee3, null, [[12, 13], [6, 7], [2, 17, 18, 19]]);
      }));
      return function submit() {
        return _ref4.apply(this, arguments);
      };
    }();
    var loadRecent = /*#__PURE__*/function () {
      var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4() {
        var page,
          query,
          dateValue,
          requestNumber,
          _r$data,
          params,
          r,
          _args4 = arguments,
          _t7;
        return _regenerator().w(function (_context4) {
          while (1) switch (_context4.p = _context4.n) {
            case 0:
              page = _args4.length > 0 && _args4[0] !== undefined ? _args4[0] : 1;
              query = _args4.length > 1 && _args4[1] !== undefined ? _args4[1] : search;
              dateValue = _args4.length > 2 && _args4[2] !== undefined ? _args4[2] : historyDate;
              requestNumber = ++historyRequest.current;
              setHistoryLoading(true);
              _context4.p = 1;
              params = new URLSearchParams({
                page: String(page),
                q: query,
                date: dateValue
              });
              _context4.n = 2;
              return window.fetchAPI('/entry-receipts?' + params.toString());
            case 2:
              r = _context4.v;
              if (!(requestNumber !== historyRequest.current)) {
                _context4.n = 3;
                break;
              }
              return _context4.a(2);
            case 3:
              if (r.ok) {
                _context4.n = 4;
                break;
              }
              throw Error(((_r$data = r.data) === null || _r$data === void 0 ? void 0 : _r$data.error) || 'فهرست برگه‌ها دریافت نشد.');
            case 4:
              setRecent(r.data.items);
              setHistoryTotal(r.data.total);
              setHistoryPage(page);
              appliedHistory.current = {
                query: query,
                date: dateValue
              };
              setRecentOpen(true);
              _context4.n = 6;
              break;
            case 5:
              _context4.p = 5;
              _t7 = _context4.v;
              if (requestNumber === historyRequest.current) notify.show('خطا', _t7.message || 'فهرست برگه‌ها دریافت نشد.', 'error');
            case 6:
              _context4.p = 6;
              if (requestNumber === historyRequest.current) setHistoryLoading(false);
              return _context4.f(6);
            case 7:
              return _context4.a(2);
          }
        }, _callee4, null, [[1, 5, 6, 7]]);
      }));
      return function loadRecent() {
        return _ref5.apply(this, arguments);
      };
    }();
    var reprint = /*#__PURE__*/function () {
      var _ref6 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5(id) {
        var win, r, _t8;
        return _regenerator().w(function (_context5) {
          while (1) switch (_context5.p = _context5.n) {
            case 0:
              win = window.open('', '_blank');
              if (win) {
                _context5.n = 1;
                break;
              }
              notify.show('چاپ باز نشد', 'پنجره چاپ مسدود شد.', 'error');
              return _context5.a(2);
            case 1:
              _context5.p = 1;
              _context5.n = 2;
              return window.fetchAPI('/entry-receipts/' + encodeURIComponent(id));
            case 2:
              r = _context5.v;
              if (r.ok) {
                _context5.n = 3;
                break;
              }
              throw Error();
            case 3:
              window.writeEntryReceiptWindow(win, r.data.receipt);
              _context5.n = 5;
              break;
            case 4:
              _context5.p = 4;
              _t8 = _context5.v;
              win.close();
              notify.show('خطا', 'برگه دریافت نشد.', 'error');
            case 5:
              return _context5.a(2);
          }
        }, _callee5, null, [[1, 4]]);
      }));
      return function reprint(_x2) {
        return _ref6.apply(this, arguments);
      };
    }();
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 p-3 border-b border-white/10"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "bg-indigo-600 text-white rounded-lg px-3 py-2 text-xs",
      onClick: function onClick() {
        return setBasketOpen(true);
      }
    }, "\u0633\u0628\u062F \u0648\u0631\u0648\u062F (", items.length, ")"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "bg-slate-700 text-white rounded-lg px-3 py-2 text-xs disabled:opacity-40",
      disabled: historyLoading,
      onClick: function onClick() {
        return loadRecent(1);
      }
    }, "\u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0648\u0631\u0648\u062F \u0648 \u0686\u0627\u067E \u0645\u062C\u062F\u062F"), lastReceipt && /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "bg-slate-700 text-white rounded-lg px-3 py-2 text-xs",
      onClick: function onClick() {
        return print(lastReceipt);
      }
    }, "\u0686\u0627\u067E \u0645\u062C\u062F\u062F \u0622\u062E\u0631\u06CC\u0646 \u0628\u0631\u06AF\u0647")), ReactDOM.createPortal(/*#__PURE__*/React.createElement("div", {
      style: {
        position: 'relative',
        zIndex: 90
      }
    }, draft && /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
      className: "glass-panel border border-white/10 p-5 rounded-xl max-w-xl w-full max-h-[85vh] overflow-auto",
      role: "dialog",
      "aria-label": "\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u0648\u062C\u0648\u062F\u06CC"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "font-bold text-white mb-3"
    }, "\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u0648\u062C\u0648\u062F\u06CC \u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("p", {
      className: "text-sm text-cyan-300 mb-3"
    }, draft.part.val, " \u2014 \u06A9\u062F: ", draft.part.part_code || draft.part.id, " \u2014 \u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC: ", draft.part["package"] || '—', " \u2014 \u0645\u062D\u0644: ", draft.part.storage_location || 'ثبت نشده؛ آدرس را پیش از چیدمان بررسی کنید', " \u2014 \u0645\u0648\u062C\u0648\u062F\u06CC \u0641\u0639\u0644\u06CC: ", draft.part.quantity), /*#__PURE__*/React.createElement("p", {
      className: "text-xs text-slate-300 mb-3"
    }, "\u0642\u06CC\u0645\u062A \u062B\u0628\u062A\u200C\u0634\u062F\u0647 \u0642\u0637\u0639\u0647: ", draft.part.toman_price || 'نامشخص', " \u062A\u0648\u0645\u0627\u0646 | \u0646\u0631\u062E \u062B\u0628\u062A\u200C\u0634\u062F\u0647: ", draft.part.usd_rate || 'نامشخص'), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "qty"
    }, /*#__PURE__*/React.createElement(NexusInput, {
      label: "\u062A\u0639\u062F\u0627\u062F \u062E\u0631\u06CC\u062F\u0627\u0631\u06CC\u200C\u0634\u062F\u0647 *",
      type: "number",
      value: draft.qty,
      error: errors.qty,
      onChange: function onChange(e) {
        return change('qty', e.target.value);
      },
      onKeyPress: preventNonNumeric,
      disabled: busy || !serverStatus
    })), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "price"
    }, /*#__PURE__*/React.createElement(NexusInput, {
      label: "\u0642\u06CC\u0645\u062A \u0647\u0631 \u0639\u062F\u062F (\u062A\u0648\u0645\u0627\u0646) *",
      value: draft.price,
      error: errors.price,
      onChange: function onChange(e) {
        return change('price', formatMoney(e.target.value));
      },
      disabled: busy || !serverStatus
    })), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "usd_rate"
    }, /*#__PURE__*/React.createElement(NexusInput, {
      label: "\u0646\u0631\u062E \u062F\u0644\u0627\u0631 \u062E\u0631\u06CC\u062F (\u062A\u0648\u0645\u0627\u0646) *",
      value: draft.usd_rate,
      error: errors.usd_rate,
      onChange: function onChange(e) {
        return change('usd_rate', formatMoney(e.target.value));
      },
      disabled: busy || !serverStatus
    })), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "vendor"
    }, /*#__PURE__*/React.createElement(NexusSelect, {
      label: "\u0646\u0627\u0645 \u0641\u0631\u0648\u0634\u0646\u062F\u0647 *",
      value: draft.vendor_name,
      error: errors.vendor_name,
      onChange: function onChange(e) {
        return change('vendor_name', e.target.value);
      },
      options: _toConsumableArray(new Set([].concat(_toConsumableArray(vendorOptions || []), _toConsumableArray(draft.vendor_name ? [draft.vendor_name] : [])))),
      disabled: busy || !serverStatus
    })), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "date",
      className: "pt-5"
    }, /*#__PURE__*/React.createElement("div", {
      style: errors.date ? {
        outline: '2px solid #ef4444',
        borderRadius: '8px'
      } : undefined
    }, /*#__PURE__*/React.createElement(PersianDatePicker, {
      label: "\u062A\u0627\u0631\u06CC\u062E \u062E\u0631\u06CC\u062F/\u0641\u0627\u06A9\u062A\u0648\u0631",
      value: draft.date,
      onChange: function onChange(value) {
        return change('date', value);
      }
    }))), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "invoice"
    }, /*#__PURE__*/React.createElement(NexusInput, {
      label: "\u0634\u0645\u0627\u0631\u0647 \u0641\u0627\u06A9\u062A\u0648\u0631",
      value: draft.invoice_number,
      error: errors.invoice_number,
      onChange: function onChange(e) {
        return change('invoice_number', e.target.value);
      },
      disabled: busy || !serverStatus,
      placeholder: "\u0645\u062B\u0644\u0627\u064B \u06F1\u06F2\u06F3\u06F4\u06F5"
    })), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "reason",
      className: "col-span-2"
    }, /*#__PURE__*/React.createElement(NexusInput, {
      label: "\u067E\u0631\u0648\u0698\u0647 / \u062F\u0644\u06CC\u0644 \u062E\u0631\u06CC\u062F",
      value: draft.reason,
      error: errors.reason,
      onChange: function onChange(e) {
        return change('reason', e.target.value);
      },
      disabled: busy || !serverStatus
    })), /*#__PURE__*/React.createElement("label", {
      className: "col-span-2 text-xs text-gray-400"
    }, "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0642\u0637\u0639\u0647 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)", /*#__PURE__*/React.createElement("textarea", {
      "aria-label": "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0642\u0637\u0639\u0647",
      className: "nexus-input w-full px-3 py-2 mt-1 text-sm",
      rows: "2",
      maxLength: "5000",
      value: draft.part_description,
      onChange: function onChange(e) {
        return change('part_description', e.target.value);
      },
      disabled: busy || !serverStatus
    })), /*#__PURE__*/React.createElement("div", {
      "data-entry-field": "links",
      className: "col-span-2 bg-white/5 p-3 rounded-xl border border-white/5"
    }, /*#__PURE__*/React.createElement("label", {
      className: "text-nexus-accent text-xs mb-2 block font-bold"
    }, "\u0644\u06CC\u0646\u06A9\u200C\u0647\u0627\u06CC \u062E\u0631\u06CC\u062F (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC - \u062D\u062F\u0627\u06A9\u062B\u0631 \u06F5 \u0645\u0648\u0631\u062F)"), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 mb-2"
    }, /*#__PURE__*/React.createElement("input", {
      className: "nexus-input flex-1 px-3 py-2 text-xs ltr",
      "aria-label": "\u0644\u06CC\u0646\u06A9 \u062E\u0631\u06CC\u062F",
      placeholder: "https://...",
      value: linkInput,
      onChange: function onChange(e) {
        return setLinkInput(e.target.value);
      },
      disabled: busy || !serverStatus
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "bg-nexus-primary hover:bg-indigo-600 text-white p-2 rounded-lg disabled:opacity-50",
      "aria-label": "\u0627\u0641\u0632\u0648\u062F\u0646 \u0644\u06CC\u0646\u06A9 \u062E\u0631\u06CC\u062F",
      onClick: addLink,
      disabled: busy || !serverStatus || draft.links.length >= 5
    }, "+")), /*#__PURE__*/React.createElement("div", {
      className: "space-y-1.5"
    }, draft.links.map(function (link, index) {
      return /*#__PURE__*/React.createElement("div", {
        key: index,
        className: "flex items-center justify-between bg-black/20 p-2 rounded-lg text-xs"
      }, /*#__PURE__*/React.createElement("a", {
        href: link,
        target: "_blank",
        className: "text-blue-400 truncate",
        rel: "noreferrer"
      }, link), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "aria-label": "\u062D\u0630\u0641 \u0644\u06CC\u0646\u06A9 \u062E\u0631\u06CC\u062F",
        title: "\u062D\u0630\u0641 \u0644\u06CC\u0646\u06A9 \u062E\u0631\u06CC\u062F",
        className: "text-red-400 hover:text-red-300 p-1",
        onClick: function onClick() {
          return change('links', draft.links.filter(function (_, i) {
            return i !== index;
          }));
        }
      }, /*#__PURE__*/React.createElement("svg", {
        "aria-hidden": "true",
        width: "18",
        height: "18",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }, /*#__PURE__*/React.createElement("path", {
        d: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"
      }))));
    })))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 mt-4"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: busy,
      className: "bg-indigo-600 text-white rounded-lg px-3 py-2",
      onClick: add
    }, "\u0628\u0631\u0631\u0633\u06CC \u0648 \u062A\u0623\u06CC\u06CC\u062F \u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: busy,
      className: "bg-slate-700 text-white rounded-lg px-3 py-2",
      onClick: function onClick() {
        return setDraft(null);
      }
    }, "\u0627\u0646\u0635\u0631\u0627\u0641")))), basketOpen && /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
      className: "glass-panel border border-white/10 p-5 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-auto shadow-2xl",
      role: "dialog",
      "aria-label": "\u0633\u0628\u062F \u0648\u0631\u0648\u062F"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "font-bold text-white text-lg"
    }, "\u0633\u0628\u062F \u0648\u0631\u0648\u062F \u0642\u0637\u0639\u0627\u062A"), /*#__PURE__*/React.createElement("span", {
      className: "text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-3 py-1"
    }, items.length, " \u0631\u062F\u06CC\u0641")), pending && /*#__PURE__*/React.createElement("p", {
      className: "mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm"
    }, "\u0646\u062A\u06CC\u062C\u0647 \u062B\u0628\u062A \u0642\u0628\u0644\u06CC \u0646\u0627\u0645\u0634\u062E\u0635 \u0627\u0633\u062A\u061B \u0628\u0631\u0627\u06CC \u062C\u0644\u0648\u06AF\u06CC\u0631\u06CC \u0627\u0632 \u062A\u06A9\u0631\u0627\u0631\u060C \u0627\u0628\u062A\u062F\u0627 \u0647\u0645\u0627\u0646 \u062B\u0628\u062A \u0631\u0627 \u062F\u0648\u0628\u0627\u0631\u0647 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F."), !items.length && /*#__PURE__*/React.createElement("p", {
      className: "text-slate-300 text-sm text-center p-6 mt-4 rounded-xl border border-white/10 bg-white/5"
    }, "\u0633\u0628\u062F \u0648\u0631\u0648\u062F \u062E\u0627\u0644\u06CC \u0627\u0633\u062A."), /*#__PURE__*/React.createElement("div", {
      className: "space-y-3 mt-4"
    }, items.map(function (item, i) {
      return /*#__PURE__*/React.createElement("div", {
        "data-entry-basket-row": true,
        className: "rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white flex items-center gap-4 overflow-x-auto custom-scroll",
        key: i
      }, /*#__PURE__*/React.createElement("span", {
        className: "leading-7 whitespace-nowrap"
      }, item.snapshot.val, " \u2014 ", item.snapshot.part_code || item.part_id, " \u2014 \u0645\u062D\u0644: ", item.snapshot.storage_location || 'ثبت نشده', " \u2014 \u062A\u0639\u062F\u0627\u062F: ", item.qty, " \u2014 \u0642\u06CC\u0645\u062A \u0647\u0631 \u0639\u062F\u062F: ", item.price, " \u2014 \u062F\u0644\u0627\u0631: ", item.usd_rate, " \u2014 \u0641\u0631\u0648\u0634\u0646\u062F\u0647: ", item.vendor_name, " \u2014 \u062A\u0627\u0631\u06CC\u062E: ", item.date), /*#__PURE__*/React.createElement("div", {
        className: "flex shrink-0 gap-2"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        disabled: busy || !!pending,
        className: "w-9 h-9 rounded-full bg-nexus-primary/20 text-nexus-primary hover:bg-nexus-primary hover:text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed",
        onClick: function onClick() {
          return edit(i);
        },
        title: "\u0648\u06CC\u0631\u0627\u06CC\u0634",
        "aria-label": "\u0648\u06CC\u0631\u0627\u06CC\u0634"
      }, /*#__PURE__*/React.createElement("svg", {
        "aria-hidden": "true",
        width: "18",
        height: "18",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }, /*#__PURE__*/React.createElement("path", {
        d: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"
      }))), /*#__PURE__*/React.createElement("button", {
        type: "button",
        disabled: busy || !!pending,
        className: "w-9 h-9 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed",
        onClick: function onClick() {
          return setItems(function (old) {
            return old.filter(function (_, n) {
              return n !== i;
            });
          });
        },
        title: "\u062D\u0630\u0641",
        "aria-label": "\u062D\u0630\u0641"
      }, /*#__PURE__*/React.createElement("svg", {
        "aria-hidden": "true",
        width: "18",
        height: "18",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }, /*#__PURE__*/React.createElement("path", {
        d: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"
      })))));
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: busy || !items.length || !serverStatus,
      className: "flex-1 min-w-[135px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed",
      onClick: submit
    }, pending ? 'بررسی دوباره ثبت' : 'تأیید و ثبت نهایی'), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: busy || !items.length || !!pending,
      className: "flex-1 min-w-[135px] bg-slate-700 hover:bg-slate-600 text-white rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed",
      onClick: printDraft
    }, "\u0686\u0627\u067E \u067E\u06CC\u0634\u200C\u0646\u0648\u06CC\u0633"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: busy,
      className: "flex-1 min-w-[135px] bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed",
      onClick: function onClick() {
        return setBasketOpen(false);
      }
    }, "\u0627\u062F\u0627\u0645\u0647 \u06A9\u0627\u0631")))), recentOpen && /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
      className: "glass-panel p-5 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-auto",
      role: "dialog",
      "aria-label": "\u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0648\u0631\u0648\u062F"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "text-white font-bold"
    }, "\u0628\u0631\u06AF\u0647\u200C\u0647\u0627\u06CC \u0648\u0631\u0648\u062F"), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-end gap-2 mt-4 mb-3"
    }, /*#__PURE__*/React.createElement("label", {
      className: "text-xs text-gray-300 flex-1"
    }, "\u0646\u0627\u0645 \u062B\u0628\u062A\u200C\u06A9\u0646\u0646\u062F\u0647 \u06CC\u0627 \u0634\u0646\u0627\u0633\u0647", /*#__PURE__*/React.createElement("input", {
      className: "nexus-input w-full p-2 mt-1",
      "aria-label": "\u062C\u0633\u062A\u062C\u0648\u06CC \u0628\u0631\u06AF\u0647",
      value: search,
      onChange: function onChange(e) {
        return setSearch(e.target.value);
      },
      onKeyDown: function onKeyDown(e) {
        if (e.key === 'Enter') loadRecent(1);
      }
    })), /*#__PURE__*/React.createElement("div", {
      className: "w-48"
    }, /*#__PURE__*/React.createElement(PersianDatePicker, {
      label: "\u062A\u0627\u0631\u06CC\u062E \u062B\u0628\u062A",
      value: historyDate,
      onChange: setHistoryDate
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: historyLoading,
      className: "bg-indigo-600 text-white rounded-lg px-3 py-2 disabled:opacity-40",
      onClick: function onClick() {
        return loadRecent(1);
      }
    }, "\u062C\u0633\u062A\u062C\u0648"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: historyLoading,
      className: "bg-slate-700 text-white rounded-lg px-3 py-2 disabled:opacity-40",
      onClick: function onClick() {
        setSearch('');
        setHistoryDate('');
        loadRecent(1, '', '');
      }
    }, "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646")), !recent.length && /*#__PURE__*/React.createElement("p", {
      className: "text-slate-300"
    }, "\u0628\u0631\u06AF\u0647\u200C\u0627\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F."), recent.map(function (r) {
      return /*#__PURE__*/React.createElement("div", {
        key: r.id,
        className: "flex flex-wrap items-center justify-between gap-2 p-3 text-white text-sm border-b border-white/10"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex flex-wrap gap-3"
      }, /*#__PURE__*/React.createElement("span", null, "\u062A\u0627\u0631\u06CC\u062E: ", window.toShamsiDateTime(r.timestamp)), /*#__PURE__*/React.createElement("span", null, "\u062B\u0628\u062A\u200C\u06A9\u0646\u0646\u062F\u0647: ", r.username), /*#__PURE__*/React.createElement("span", {
        title: r.id,
        dir: "ltr"
      }, r.id.slice(0, 8), "\u2026")), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "bg-slate-700 rounded-lg px-3 py-2",
        onClick: function onClick() {
          return reprint(r.id);
        }
      }, "\u0686\u0627\u067E \u0645\u062C\u062F\u062F"));
    }), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2 mt-4 text-sm text-slate-300"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: historyLoading || historyPage <= 1,
      onClick: function onClick() {
        return loadRecent(historyPage - 1, appliedHistory.current.query, appliedHistory.current.date);
      },
      className: "bg-slate-700 rounded px-3 py-2 disabled:opacity-40"
    }, "\u0642\u0628\u0644\u06CC"), /*#__PURE__*/React.createElement("span", null, "\u0635\u0641\u062D\u0647 ", historyPage, " \u0627\u0632 ", Math.max(1, Math.ceil(historyTotal / 20)), " \u2014 ", historyTotal, " \u0628\u0631\u06AF\u0647"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: historyLoading || historyPage * 20 >= historyTotal,
      onClick: function onClick() {
        return loadRecent(historyPage + 1, appliedHistory.current.query, appliedHistory.current.date);
      },
      className: "bg-slate-700 rounded px-3 py-2 disabled:opacity-40"
    }, "\u0628\u0639\u062F\u06CC")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "bg-slate-700 text-white rounded px-3 py-2 mt-3",
      onClick: function onClick() {
        historyRequest.current++;
        setHistoryLoading(false);
        setRecentOpen(false);
      }
    }, "\u0628\u0633\u062A\u0646")))), document.body));
  }
  window.EntryReceipts = EntryReceipts;
})();
