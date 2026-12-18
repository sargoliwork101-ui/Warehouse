// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/admin/users.js
"use strict";

function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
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
// فایل: admin/users.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل حاوی کامپوننت `UsersPage` است که برای مدیریت کاربران سیستم<window.GuideHelp section="users" label="کاربران" /> (CRUD) طراحی شده است.
// 
// وظایف اصلی:
// ۱. مشاهده لیست کاربران موجود و سطح دسترسی آن‌ها.
// ۲. افزودن کاربر جدید با نام کاربری، رمز عبور و مشخصات فردی.
// ۳. ویرایش کاربران موجود (تغییر نقش، بازنشانی دسترسی‌ها و اطلاعات).
// ۴. حذف کاربران (به جز ادمین اصلی).
// ۵. مدیریت دقیق سطوح دسترسی (Permissions) برای هر ماژول به صورت جداگانه.
//
// این ماژول از فایل یکپارچه قدیمی جدا شده تا امنیت و مدیریت کد بهتر شود.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از کتابخانه React
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useCallback = _React.useCallback;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت صفحه مدیریت کاربران]
// ----------------------------------------------------------------------------------------------------
var UsersPage = function UsersPage(_ref) {
  var serverStatus = _ref.serverStatus,
    user = _ref.user;
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (State)]
  // users: لیست کاربران دریافتی از سرور.
  // defaultPerms: آبجکت پیش‌فرض دسترسی‌ها (همه دسترسی‌ها در ابتدا غیرفعال هستند).
  // newUser: آبجکت نگهداری اطلاعات فرم (برای افزودن یا ویرایش کاربر).
  // ------------------------------------------------------------------------------------------------
  var _useState = useState([]),
    _useState2 = _slicedToArray(_useState, 2),
    users = _useState2[0],
    setUsers = _useState2[1];
  var defaultPerms = {
    entry: false,
    withdraw: false,
    inventory: false,
    contacts: false,
    log: false,
    users: false,
    management: false,
    backup: false,
    server: false,
    projects: false // اضافه شد
  };
  var _useState3 = useState({
      id: null,
      username: '',
      password: '',
      role: 'operator',
      full_name: '',
      mobile: '',
      permissions: defaultPerms
    }),
    _useState4 = _slicedToArray(_useState3, 2),
    newUser = _useState4[0],
    setNewUser = _useState4[1];
  var _useState5 = useState(''),
    _useState6 = _slicedToArray(_useState5, 2),
    primaryChoice = _useState6[0],
    setPrimaryChoice = _useState6[1];
  var _useState7 = useState(''),
    _useState8 = _slicedToArray(_useState7, 2),
    primaryPassword = _useState8[0],
    setPrimaryPassword = _useState8[1];
  var primaryUnresolved = users.some(function (u) {
    return u.primary_admin_unresolved;
  });
  var isMainAdmin = !!newUser.id && users.some(function (u) {
    return u.id === newUser.id && u.is_primary_admin;
  });

  // هوک‌های اعلان و دیالوگ
  var notify = useNotify();
  var dialog = useDialog();

  // ------------------------------------------------------------------------------------------------
  // [تگ: بارگذاری کاربران]
  // دریافت لیست کاربران از API.
  // ------------------------------------------------------------------------------------------------
  var loadUsers = useCallback(/*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var _yield$fetchAPI, ok, data, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          _context.p = 0;
          _context.n = 1;
          return fetchAPI('/users');
        case 1:
          _yield$fetchAPI = _context.v;
          ok = _yield$fetchAPI.ok;
          data = _yield$fetchAPI.data;
          if (ok) setUsers(data);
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
    loadUsers();
  }, [loadUsers]);

  // بروزرسانی آیکون‌ها پس از تغییر لیست کاربران
  // توجه: تابع useLucide باید در سطح گلوبال در دسترس باشد
  if (typeof useLucide === 'function') {
    useLucide([users, newUser.id]);
  }

  // ------------------------------------------------------------------------------------------------
  // [تگ: ذخیره کاربر]
  // ارسال اطلاعات فرم به سرور برای ایجاد یا آپدیت کاربر.
  // شامل اعتبارسنجی اولیه (نام کاربری و رمز عبور).
  // ------------------------------------------------------------------------------------------------
  var handleSaveUser = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var _yield$fetchAPI2, ok, data, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            if (!(!newUser.username || !newUser.id && !newUser.password)) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2, notify.show('خطای اعتبارسنجی', "نام کاربری و رمز عبور (برای کاربر جدید) الزامی است.", 'error'));
          case 1:
            _context2.p = 1;
            _context2.n = 2;
            return fetchAPI('/users/save', {
              method: 'POST',
              body: newUser
            });
          case 2:
            _yield$fetchAPI2 = _context2.v;
            ok = _yield$fetchAPI2.ok;
            data = _yield$fetchAPI2.data;
            if (ok) {
              loadUsers();
              // ریست کردن فرم به حالت اولیه
              setNewUser({
                id: null,
                username: '',
                password: '',
                role: 'operator',
                full_name: '',
                mobile: '',
                permissions: defaultPerms
              });
              notify.show('موفقیت', "اطلاعات کاربر با موفقیت ذخیره شد.", 'success');
            } else notify.show('خطا', data.error || "خطا در ذخیره کاربر", 'error');
            _context2.n = 4;
            break;
          case 3:
            _context2.p = 3;
            _t2 = _context2.v;
            notify.show('خطای سرور', "ارتباط با سرور برقرار نشد.", 'error');
          case 4:
            return _context2.a(2);
        }
      }, _callee2, null, [[1, 3]]);
    }));
    return function handleSaveUser() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleSelectPrimary = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
      var candidate, _yield$fetchAPI3, ok, data, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            candidate = users.find(function (u) {
              return String(u.id) === primaryChoice && u.role === 'admin';
            });
            if (!(!candidate || !primaryPassword)) {
              _context3.n = 1;
              break;
            }
            return _context3.a(2, notify.show('خطا', 'مدیر اصلی را انتخاب کنید و رمز عبور خود را وارد کنید.', 'error'));
          case 1:
            _context3.n = 2;
            return dialog.ask('تعیین ادمین اصلی', "\u0622\u06CC\u0627 \u062D\u0633\u0627\u0628 \xAB".concat(candidate.username, "\xBB \u0627\u062F\u0645\u06CC\u0646 \u0627\u0635\u0644\u06CC \u0627\u0633\u062A\u061F \u0627\u06CC\u0646 \u0627\u0646\u062A\u062E\u0627\u0628 \u0628\u0639\u062F\u0627\u064B \u0627\u0632 \u0627\u06CC\u0646 \u0635\u0641\u062D\u0647 \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A."), 'warning');
          case 2:
            if (_context3.v) {
              _context3.n = 3;
              break;
            }
            return _context3.a(2);
          case 3:
            _context3.p = 3;
            _context3.n = 4;
            return fetchAPI('/users/primary-admin', {
              method: 'POST',
              body: {
                id: candidate.id,
                password: primaryPassword
              }
            });
          case 4:
            _yield$fetchAPI3 = _context3.v;
            ok = _yield$fetchAPI3.ok;
            data = _yield$fetchAPI3.data;
            setPrimaryPassword('');
            if (!ok) {
              _context3.n = 6;
              break;
            }
            setPrimaryChoice('');
            _context3.n = 5;
            return loadUsers();
          case 5:
            notify.show('موفقیت', 'ادمین اصلی تعیین شد.', 'success');
            _context3.n = 7;
            break;
          case 6:
            notify.show('خطا', data.error || 'تعیین ادمین اصلی انجام نشد.', 'error');
          case 7:
            _context3.n = 9;
            break;
          case 8:
            _context3.p = 8;
            _t3 = _context3.v;
            setPrimaryPassword('');
            notify.show('خطا', 'ارتباط با سرور برقرار نشد.', 'error');
          case 9:
            return _context3.a(2);
        }
      }, _callee3, null, [[3, 8]]);
    }));
    return function handleSelectPrimary() {
      return _ref4.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: آماده‌سازی ویرایش]
  // پر کردن فرم با اطلاعات کاربر انتخاب شده.
  // نکته: رمز عبور خالی گذاشته می‌شود تا اگر کاربر نخواهد تغییر دهد، تغییری نکند.
  // دسترسی‌ها از فرمت JSON یا استرینگ پارس می‌شوند.
  // ------------------------------------------------------------------------------------------------
  var handleEditUser = function handleEditUser(user) {
    var userPerms = user.permissions;
    if (typeof userPerms === 'string') {
      try {
        userPerms = JSON.parse(userPerms);
      } catch (e) {
        userPerms = {};
      }
    }
    if (!userPerms || _typeof(userPerms) !== 'object') userPerms = defaultPerms;else userPerms = _objectSpread(_objectSpread({}, defaultPerms), userPerms);
    setNewUser(_objectSpread(_objectSpread({}, user), {}, {
      password: '',
      permissions: userPerms
    }));
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: حذف کاربر]
  // ارسال درخواست حذف به سرور پس از تایید کاربر.
  // ------------------------------------------------------------------------------------------------
  var handleDeleteUser = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(id) {
      var _yield$fetchAPI4, ok, data, _t4;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            _context4.n = 1;
            return dialog.ask("حذف کاربر", "آیا از حذف این کاربر اطمینان دارید؟", "danger");
          case 1:
            if (!_context4.v) {
              _context4.n = 5;
              break;
            }
            _context4.p = 2;
            _context4.n = 3;
            return fetchAPI("/users/delete/".concat(id), {
              method: 'DELETE'
            });
          case 3:
            _yield$fetchAPI4 = _context4.v;
            ok = _yield$fetchAPI4.ok;
            data = _yield$fetchAPI4.data;
            if (ok) {
              loadUsers();
              notify.show('حذف شد', 'کاربر حذف گردید.', 'success');
            } else notify.show('خطا', data.error || 'خطا در حذف کاربر', 'error');
            _context4.n = 5;
            break;
          case 4:
            _context4.p = 4;
            _t4 = _context4.v;
            notify.show('خطای سرور', 'ارتباط با سرور برقرار نشد.', 'error');
          case 5:
            return _context4.a(2);
        }
      }, _callee4, null, [[2, 4]]);
    }));
    return function handleDeleteUser(_x) {
      return _ref5.apply(this, arguments);
    };
  }();

  // ------------------------------------------------------------------------------------------------
  // [تگ: تغییر دسترسی]
  // تغییر وضعیت (Toggle) یک دسترسی خاص در آبجکت permissions.
  // ------------------------------------------------------------------------------------------------
  var togglePermission = function togglePermission(key) {
    setNewUser(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, {
        permissions: _objectSpread(_objectSpread({}, prev.permissions), {}, _defineProperty({}, key, !prev.permissions[key]))
      });
    });
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: وضعیت نمایشی کاربر]
  // تعیین برچسب و رنگ وضعیت کاربر بر اساس سطح دسترسی‌ها (ادمین، ارشد، عادی).
  // این تابع صرفاً جنبه بصری دارد.
  // ------------------------------------------------------------------------------------------------
  var getUserStatusBadge = function getUserStatusBadge(u) {
    var _perms, _perms2, _perms3;
    var perms = u.permissions;
    if (typeof perms === 'string') {
      try {
        perms = JSON.parse(perms);
      } catch (e) {
        perms = {};
      }
    }
    var activePermsCount = perms && _typeof(perms) === 'object' ? Object.values(perms).filter(function (v) {
      return v === true || v === 'true';
    }).length : 0;

    // شرط تشخیص ادمین کل: داشتن دسترسی به مدیریت کاربران، تنظیمات و بک‌آپ
    var isAdminAccess = ((_perms = perms) === null || _perms === void 0 ? void 0 : _perms.users) && ((_perms2 = perms) === null || _perms2 === void 0 ? void 0 : _perms2.management) && ((_perms3 = perms) === null || _perms3 === void 0 ? void 0 : _perms3.backup);
    if (isAdminAccess) return {
      label: 'مدیر کل (Admin)',
      style: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    };else if (activePermsCount > 4) return {
      label: 'کاربر ارشد',
      style: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    };else if (activePermsCount > 0) return {
      label: 'کاربر عادی',
      style: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    };
    return {
      label: 'بدون دسترسی',
      style: 'bg-red-500/20 text-red-300 border-red-500/30'
    };
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری]
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-8 pb-20 overflow-y-auto custom-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-8 pb-6 border-b border-white/5"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-3xl font-black text-white tracking-tight"
  }, "\u06A9\u0627\u0631\u0628\u0631\u0627\u0646 \u0633\u06CC\u0633\u062A\u0645"), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-sm mt-1"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u062F\u0633\u062A\u0631\u0633\u06CC\u200C\u0647\u0627")), /*#__PURE__*/React.createElement("div", {
    className: "bg-white/5 px-5 py-3 rounded-2xl border border-white/10 flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-full bg-nexus-primary/20 flex items-center justify-center text-nexus-primary"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "users",
    className: "w-5 h-5"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-400"
  }, "\u062A\u0639\u062F\u0627\u062F \u06A9\u0644"), /*#__PURE__*/React.createElement("span", {
    className: "text-white font-bold text-lg"
  }, users.length, " \u06A9\u0627\u0631\u0628\u0631")))), primaryUnresolved && /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-5 mb-6 border border-orange-500/40 rounded-2xl space-y-3",
    role: "alert"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-orange-200 text-sm"
  }, "\u0627\u062F\u0645\u06CC\u0646 \u0627\u0635\u0644\u06CC \u0645\u0634\u062E\u0635 \u0646\u06CC\u0633\u062A. \u067E\u06CC\u0634 \u0627\u0632 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u06CC\u0627 \u062D\u0630\u0641 \u06A9\u0627\u0631\u0628\u0631\u0627\u0646\u060C \u0635\u0627\u062D\u0628 \u0633\u06CC\u0633\u062A\u0645 \u0628\u0627\u06CC\u062F \u062D\u0633\u0627\u0628 \u0627\u0635\u0644\u06CC \u0631\u0627 \u062A\u0639\u06CC\u06CC\u0646 \u06A9\u0646\u062F."), (user === null || user === void 0 ? void 0 : user.role) === 'admin' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("label", {
    className: "text-sm text-gray-200"
  }, "\u0627\u0646\u062A\u062E\u0627\u0628 \u0627\u062F\u0645\u06CC\u0646 \u0627\u0635\u0644\u06CC", /*#__PURE__*/React.createElement("select", {
    "aria-label": "\u0627\u0646\u062A\u062E\u0627\u0628 \u0627\u062F\u0645\u06CC\u0646 \u0627\u0635\u0644\u06CC",
    value: primaryChoice,
    onChange: function onChange(e) {
      return setPrimaryChoice(e.target.value);
    },
    className: "block w-full bg-slate-800 text-white p-2 rounded-lg mt-2"
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F"), users.filter(function (u) {
    return u.role === 'admin';
  }).map(function (u) {
    return /*#__PURE__*/React.createElement("option", {
      key: u.id,
      value: u.id
    }, u.username);
  }))), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0645\u062F\u06CC\u0631 \u0648\u0627\u0631\u062F\u0634\u062F\u0647",
    type: "password",
    value: primaryPassword,
    onChange: function onChange(e) {
      return setPrimaryPassword(e.target.value);
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleSelectPrimary,
    disabled: !serverStatus,
    className: "bg-orange-600 text-white rounded-lg px-4 py-2"
  }, "\u062A\u0639\u06CC\u06CC\u0646 \u0627\u062F\u0645\u06CC\u0646 \u0627\u0635\u0644\u06CC"))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"
  }, /*#__PURE__*/React.createElement("div", {
    className: "xl:col-span-7 space-y-4"
  }, users.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "text-center py-10 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/5"
  }, "\u06A9\u0627\u0631\u0628\u0631\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F."), users.map(function (u) {
    var badge = getUserStatusBadge(u);
    var isEditing = newUser.id === u.id;
    var isSuperAdmin = !!u.is_primary_admin;
    var displayPerms = u.permissions;
    if (typeof displayPerms === 'string') {
      try {
        displayPerms = JSON.parse(displayPerms);
      } catch (e) {
        displayPerms = {};
      }
    }
    return /*#__PURE__*/React.createElement("div", {
      key: u.id,
      className: "group relative overflow-hidden glass-panel p-5 rounded-3xl border transition-all duration-300 ".concat(isEditing ? 'border-nexus-primary bg-nexus-primary/5' : 'border-white/5 hover:border-nexus-primary/30 hover:shadow-lg hover:-translate-y-1')
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full -mr-12 -mt-12 opacity-30 pointer-events-none"
    }), /*#__PURE__*/React.createElement("div", {
      className: "relative z-10 flex items-center justify-between gap-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-5"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-inner border border-white/10 ".concat(isSuperAdmin ? 'bg-gradient-to-br from-purple-600 to-indigo-700' : 'bg-gradient-to-br from-slate-700 to-slate-800')
    }, u.username.charAt(0).toUpperCase()), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("h3", {
      className: "text-xl font-bold text-white"
    }, u.username), /*#__PURE__*/React.createElement("span", {
      className: "px-3 py-1 rounded-lg text-[10px] font-bold border ".concat(badge.style)
    }, badge.label)), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1 text-xs text-gray-400 mt-1"
    }, u.full_name && /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "user",
      className: "w-3.5 h-3.5 opacity-70"
    }), " ", u.full_name), !u.full_name && /*#__PURE__*/React.createElement("span", {
      className: "italic opacity-40"
    }, "\u0628\u062F\u0648\u0646 \u0646\u0627\u0645")))), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 pl-2"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleEditUser(u);
      },
      disabled: !serverStatus,
      className: "p-3 rounded-xl transition-all shadow-lg flex items-center justify-center ".concat(isEditing ? 'bg-nexus-primary text-white' : 'bg-white/5 text-blue-400 hover:bg-blue-500 hover:text-white')
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": isEditing ? "edit-3" : "pencil",
      className: "w-5 h-5"
    })), !isSuperAdmin && /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleDeleteUser(u.id);
      },
      disabled: !serverStatus,
      className: "p-3 rounded-xl bg-white/5 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-lg"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-5 h-5"
    })))), /*#__PURE__*/React.createElement("div", {
      className: "mt-5 pt-4 border-t border-white/5 flex flex-wrap gap-2"
    }, Object.entries(displayPerms || {}).filter(function (_ref6) {
      var _ref7 = _slicedToArray(_ref6, 2),
        k = _ref7[0],
        v = _ref7[1];
      return v === true || v === 'true';
    }).length > 0 ? Object.entries(displayPerms || {}).filter(function (_ref8) {
      var _ref9 = _slicedToArray(_ref8, 2),
        k = _ref9[0],
        v = _ref9[1];
      return v === true || v === 'true';
    }).map(function (_ref0) {
      var _ref1 = _slicedToArray(_ref0, 2),
        k = _ref1[0],
        v = _ref1[1];
      return /*#__PURE__*/React.createElement("span", {
        key: k,
        className: "px-2.5 py-1 rounded-md text-[10px] font-medium border ".concat(['users', 'management', 'backup'].includes(k) ? 'bg-red-500/10 text-red-300 border-red-500/20' : 'bg-blue-500/5 text-blue-200 border-blue-500/10')
      }, k);
    }) : /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-500 flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "lock",
      className: "w-3 h-3"
    }), " \u0628\u062F\u0648\u0646 \u062F\u0633\u062A\u0631\u0633\u06CC \u0648\u06CC\u0698\u0647")));
  })), /*#__PURE__*/React.createElement("div", {
    className: "xl:col-span-5 relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sticky top-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-1 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-gradient-to-b from-white/10 to-transparent"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#0f172a]/90 backdrop-blur-xl rounded-[2.3rem] p-6 sm:p-8 border border-white/5 h-full"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-8 pb-4 border-b border-white/5"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-black text-white flex items-center gap-3"
  }, newUser.id ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "user-cog",
    className: "w-6 h-6"
  })), " \u0648\u06CC\u0631\u0627\u06CC\u0634") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "user-plus",
    className: "w-6 h-6"
  })), " \u062C\u062F\u06CC\u062F")), newUser.id && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setNewUser({
        id: null,
        username: '',
        password: '',
        role: 'operator',
        full_name: '',
        mobile: '',
        permissions: defaultPerms
      });
    },
    className: "px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-400 hover:text-white flex items-center gap-1"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "x",
    className: "w-3 h-3"
  }), " \u0627\u0646\u0635\u0631\u0627\u0641")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC *",
    value: newUser.username,
    onChange: function onChange(e) {
      return setNewUser(_objectSpread(_objectSpread({}, newUser), {}, {
        username: e.target.value
      }));
    },
    dir: "ltr",
    disabled: !serverStatus,
    className: "text-center font-bold tracking-wide text-nexus-accent"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: newUser.id ? "تغییر رمز" : "رمز عبور *",
    type: "password",
    value: newUser.password,
    onChange: function onChange(e) {
      return setNewUser(_objectSpread(_objectSpread({}, newUser), {}, {
        password: e.target.value
      }));
    },
    dir: "ltr",
    disabled: !serverStatus,
    className: "text-center font-mono"
  })), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0646\u0627\u0645 \u06A9\u0627\u0645\u0644",
    value: newUser.full_name,
    onChange: function onChange(e) {
      return setNewUser(_objectSpread(_objectSpread({}, newUser), {}, {
        full_name: e.target.value
      }));
    },
    disabled: !serverStatus
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0645\u0648\u0628\u0627\u06CC\u0644",
    value: newUser.mobile,
    onChange: function onChange(e) {
      return setNewUser(_objectSpread(_objectSpread({}, newUser), {}, {
        mobile: e.target.value
      }));
    },
    dir: "ltr",
    disabled: !serverStatus,
    className: "font-mono text-left"
  })), /*#__PURE__*/React.createElement("div", {
    className: "bg-white/5 rounded-3xl p-5 border border-white/5"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-xs font-bold text-nexus-accent mb-4 flex items-center gap-2 uppercase tracking-wider"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "shield-check",
    className: "w-4 h-4"
  }), " \u0633\u0637\u0648\u062D \u062F\u0633\u062A\u0631\u0633\u06CC"), isMainAdmin && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-gray-400 mb-4"
  }, "\u062F\u0633\u062A\u0631\u0633\u06CC\u200C\u0647\u0627\u06CC \u0627\u062F\u0645\u06CC\u0646 \u0627\u0635\u0644\u06CC \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A."), /*#__PURE__*/React.createElement("div", {
    className: "space-y-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-2"
  }, [{
    k: 'entry',
    l: 'ورود کالا'
  }, {
    k: 'withdraw',
    l: 'خروج کالا'
  }, {
    k: 'inventory',
    l: 'موجودی'
  }, {
    k: 'contacts',
    l: 'فروشندگان'
  }, {
    k: 'log',
    l: 'لاگ سیستم'
  }, {
    k: 'projects',
    l: 'مدیریت پروژه‌ها (BOM)'
  }].map(function (p) {
    var _newUser$permissions;
    var active = !!((_newUser$permissions = newUser.permissions) !== null && _newUser$permissions !== void 0 && _newUser$permissions[p.k]);
    return /*#__PURE__*/React.createElement("label", {
      key: p.k,
      className: "cursor-pointer group flex items-center gap-3 p-3 rounded-2xl transition-all border ".concat(active ? 'bg-nexus-primary/20 border-nexus-primary/50' : 'bg-black/20 border-white/5 hover:bg-white/5')
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ".concat(active ? 'bg-nexus-primary border-transparent text-white' : 'border-gray-600/50 text-transparent')
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "check",
      className: "w-3.5 h-3.5 stroke-[4]"
    })), /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      className: "hidden",
      checked: active,
      disabled: isMainAdmin,
      onChange: function onChange() {
        return togglePermission(p.k);
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold ".concat(active ? 'text-white' : 'text-gray-500')
    }, p.l));
  })), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 border-t border-white/10 relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0f172a] px-2 text-[10px] text-red-400/80 font-bold uppercase border border-red-500/20 rounded-full"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 gap-2 mt-2"
  }, [{
    k: 'users',
    l: 'مدیریت کاربران'
  }, {
    k: 'management',
    l: 'تنظیمات پایه'
  }, {
    k: 'backup',
    l: 'دیتابیس و بک‌آپ'
  }, {
    k: 'server',
    l: 'تنظیمات سرور'
  }].map(function (p) {
    var _newUser$permissions2;
    var active = !!((_newUser$permissions2 = newUser.permissions) !== null && _newUser$permissions2 !== void 0 && _newUser$permissions2[p.k]);
    return /*#__PURE__*/React.createElement("label", {
      key: p.k,
      className: "cursor-pointer group flex items-center gap-3 p-3 rounded-2xl transition-all border ".concat(active ? 'bg-red-500/10 border-red-500/40' : 'bg-red-500/5 border-transparent hover:bg-red-500/10')
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ".concat(active ? 'bg-red-500 border-transparent text-white' : 'border-red-900/30 text-transparent')
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "check",
      className: "w-3.5 h-3.5 stroke-[4]"
    })), /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      className: "hidden",
      checked: active,
      disabled: isMainAdmin,
      onChange: function onChange() {
        return togglePermission(p.k);
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold ".concat(active ? 'text-red-100' : 'text-red-400/60')
    }, p.l));
  }))))), /*#__PURE__*/React.createElement("button", {
    onClick: handleSaveUser,
    className: "w-full py-4 rounded-2xl font-black text-white text-sm shadow-xl transition-all flex items-center justify-center gap-3 ".concat(newUser.id ? 'bg-gradient-to-r from-orange-500 to-red-600' : 'bg-gradient-to-r from-nexus-primary to-purple-600')
  }, newUser.id ? 'ذخیره تغییرات' : 'ثبت کاربر جدید'))))))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.UsersPage = UsersPage;
