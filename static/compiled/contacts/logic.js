// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/contacts/logic.js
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
/**
 * ====================================================================================================
 * فایل: contacts/logic.js
 * نسخه: 0.113 (Logic Layer - مغز متفکر صفحه مخاطبین)
 * توضیحات:
 * تمام توابع ذخیره‌سازی، ویرایش، حذف و اعتبارسنجی فرم مخاطبین در این فایل قرار دارد.
 * این فایل کاملاً مستقل است و به فایل‌های دیگر (جز هسته اصلی) وابسته نیست.
 * ====================================================================================================
 */

window.useContactsLogic = function (serverStatus) {
  // استخراج هوک‌های مورد نیاز از React
  var _React = React,
    useState = _React.useState,
    useEffect = _React.useEffect,
    useCallback = _React.useCallback,
    useMemo = _React.useMemo,
    useRef = _React.useRef;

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
  // [تگ: توابع کمکی مستقل]
  // این توابع عیناً حفظ شده‌اند تا منطق برنامه تغییر نکند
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

  // ------------------------------------------------------------------------------------------------
  // [تگ: State Management]
  // ------------------------------------------------------------------------------------------------
  var _useState = useState([]),
    _useState2 = _slicedToArray(_useState, 2),
    contacts = _useState2[0],
    setContacts = _useState2[1];
  var _useState3 = useState({
      id: null,
      name: '',
      phone: '',
      mobile: '',
      fax: '',
      website: '',
      email: '',
      address: '',
      notes: ''
    }),
    _useState4 = _slicedToArray(_useState3, 2),
    newContact = _useState4[0],
    setNewContact = _useState4[1];
  var _useState5 = useState({}),
    _useState6 = _slicedToArray(_useState5, 2),
    errors = _useState6[0],
    setErrors = _useState6[1];
  var _useState7 = useState(""),
    _useState8 = _slicedToArray(_useState7, 2),
    searchTerm = _useState8[0],
    setSearchTerm = _useState8[1];
  var _useState9 = useState(null),
    _useState0 = _slicedToArray(_useState9, 2),
    copyFeedback = _useState0[0],
    setCopyFeedback = _useState0[1];
  var copyTimer = useRef(null);
  var dismissCopyFeedback = useCallback(function () {
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = null;
    setCopyFeedback(null);
  }, []);
  useEffect(function () {
    return function () {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  // ------------------------------------------------------------------------------------------------
  // [تگ: لود داده‌ها]
  // ------------------------------------------------------------------------------------------------
  var loadContacts = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$fetchAPI, ok, data, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          _context.p = 0;
          _context.n = 1;
          return fetchAPI('/contacts');
        case 1:
          _yield$fetchAPI = _context.v;
          ok = _yield$fetchAPI.ok;
          data = _yield$fetchAPI.data;
          if (ok) setContacts(data);
          _context.n = 3;
          break;
        case 2:
          _context.p = 2;
          _t = _context.v;
          console.error("Error loading contacts:", _t);
        case 3:
          return _context.a(2);
      }
    }, _callee, null, [[0, 2]]);
  })), []);
  useEffect(function () {
    loadContacts();
  }, [loadContacts]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: فیلترینگ و جستجو]
  // ------------------------------------------------------------------------------------------------
  var filteredContacts = useMemo(function () {
    if (!searchTerm) return contacts;
    var lower = toEnglishDigits(searchTerm.toLowerCase());
    return contacts.filter(function (c) {
      return c.name && c.name.toLowerCase().includes(lower) || c.mobile && c.mobile.includes(lower) || c.phone && c.phone.includes(lower) || c.notes && c.notes.includes(lower);
    });
  }, [contacts, searchTerm]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: عملیات کپی در کلیپ‌بورد]
  // ------------------------------------------------------------------------------------------------
  var copyToClipboard = function copyToClipboard(e, text) {
    if (!text) return;
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    setCopyFeedback({
      x: e.clientX,
      y: e.clientY
    });
    copyTimer.current = setTimeout(function () {
      return setCopyFeedback(null);
    }, 8000);
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: اعتبارسنجی و فرم]
  // ------------------------------------------------------------------------------------------------
  var validatePhoneFormat = function validatePhoneFormat(num) {
    if (!num) return true;
    if (!num.startsWith('0')) return false;
    if (num.length > 11) return false;
    return true;
  };
  var handleChange = function handleChange(field, value) {
    setNewContact(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, field, value));
    });
    if (errors[field]) {
      setErrors(function (prev) {
        var newErrs = _objectSpread({}, prev);
        delete newErrs[field];
        return newErrs;
      });
    }
  };
  var preventNonNumeric = function preventNonNumeric(e) {
    if (!/[0-9]/.test(e.key) && e.key !== "Backspace" && e.key !== "Delete" && e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Tab") {
      e.preventDefault();
    }
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: عملیات CRUD (ذخیره، حذف، ویرایش)]
  // ------------------------------------------------------------------------------------------------
  var handleSave = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var newErrors, isValid, hasPhone, hasMobile, _yield$fetchAPI2, ok, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            newErrors = {};
            isValid = true; // اعتبارسنجی‌های اجباری
            if (!newContact.name.trim()) {
              newErrors.name = true;
              isValid = false;
            }
            if (!newContact.address.trim()) {
              newErrors.address = true;
              isValid = false;
            }
            hasPhone = newContact.phone && newContact.phone.trim();
            hasMobile = newContact.mobile && newContact.mobile.trim();
            if (!hasPhone && !hasMobile) {
              newErrors.phone = true;
              newErrors.mobile = true;
              isValid = false;
              notify.show('خطا', "حداقل یک شماره تماس (موبایل یا ثابت) الزامی است", 'error');
            } else {
              if (hasPhone && !validatePhoneFormat(newContact.phone)) {
                newErrors.phone = true;
                isValid = false;
                notify.show('خطا', "فرمت تلفن ثابت اشتباه است (باید با 0 شروع شود)", 'error');
              }
              if (hasMobile && !validatePhoneFormat(newContact.mobile)) {
                newErrors.mobile = true;
                isValid = false;
                notify.show('خطا', "فرمت موبایل اشتباه است (باید با 0 شروع شود)", 'error');
              }
            }
            setErrors(newErrors);
            if (isValid) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2);
          case 1:
            _context2.p = 1;
            _context2.n = 2;
            return fetchAPI('/contacts/save', {
              method: 'POST',
              body: newContact
            });
          case 2:
            _yield$fetchAPI2 = _context2.v;
            ok = _yield$fetchAPI2.ok;
            if (ok) {
              loadContacts();
              setNewContact({
                id: null,
                name: '',
                phone: '',
                mobile: '',
                fax: '',
                website: '',
                email: '',
                address: '',
                notes: ''
              });
              notify.show('موفقیت', "اطلاعات مخاطب با موفقیت ذخیره شد.", 'success');
            }
            _context2.n = 4;
            break;
          case 3:
            _context2.p = 3;
            _t2 = _context2.v;
            notify.show('خطا', "مشکل در ارتباط با سرور", 'error');
          case 4:
            return _context2.a(2);
        }
      }, _callee2, null, [[1, 3]]);
    }));
    return function handleSave() {
      return _ref2.apply(this, arguments);
    };
  }();
  var handleDelete = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(id) {
      var _yield$fetchAPI3, ok, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            _context3.n = 1;
            return dialog.ask("حذف مخاطب", "آیا از حذف این تامین‌کننده از لیست اطمینان دارید؟", "danger");
          case 1:
            if (!_context3.v) {
              _context3.n = 5;
              break;
            }
            _context3.p = 2;
            _context3.n = 3;
            return fetchAPI("/contacts/delete/".concat(id), {
              method: 'DELETE'
            });
          case 3:
            _yield$fetchAPI3 = _context3.v;
            ok = _yield$fetchAPI3.ok;
            if (ok) {
              loadContacts();
              if (newContact.id === id) {
                setNewContact({
                  id: null,
                  name: '',
                  phone: '',
                  mobile: '',
                  fax: '',
                  website: '',
                  email: '',
                  address: '',
                  notes: ''
                });
              }
            }
            _context3.n = 5;
            break;
          case 4:
            _context3.p = 4;
            _t3 = _context3.v;
            notify.show('خطا', "مشکل در حذف مخاطب", 'error');
          case 5:
            return _context3.a(2);
        }
      }, _callee3, null, [[2, 4]]);
    }));
    return function handleDelete(_x) {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleEdit = function handleEdit(c) {
    setNewContact(c);
    setErrors({});
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: خروجی]
  // ------------------------------------------------------------------------------------------------
  return {
    contacts: contacts,
    newContact: newContact,
    setNewContact: setNewContact,
    errors: errors,
    setErrors: setErrors,
    searchTerm: searchTerm,
    setSearchTerm: setSearchTerm,
    copyFeedback: copyFeedback,
    dismissCopyFeedback: dismissCopyFeedback,
    filteredContacts: filteredContacts,
    loadContacts: loadContacts,
    handleSave: handleSave,
    handleDelete: handleDelete,
    handleEdit: handleEdit,
    handleChange: handleChange,
    copyToClipboard: copyToClipboard,
    preventNonNumeric: preventNonNumeric,
    toPersianDigits: toPersianDigits
  };
};
