// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/log/page.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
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
// نسخه: 0.25
// فایل: log/page.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل فقط شامل کدهای JSX و رابط کاربری صفحه لاگ است.
// تمام منطق از طریق هوک useLogLogic دریافت می‌شود.
// کامپوننت‌های EditLogModal و PersianDatePicker نیز به اینجا منتقل شده‌اند تا ماژول کامل باشد.
// ====================================================================================================

var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: توابع کمکی داخلی UI]
// این توابع برای کامپوننت‌های UI داخلی (مثل DatePicker) نیاز هستند.
// ما این‌ها را اینجا هم نگه می‌داریم تا UI کاملاً مستقل کار کند.
// ----------------------------------------------------------------------------------------------------
var toEnglishDigitsUI = function toEnglishDigitsUI(str) {
  if (!str) return str;
  return String(str).replace(/[۰-۹]/g, function (d) {
    return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);
  }).replace(/\//g, '/');
};
var toPersianDigitsUI = function toPersianDigitsUI(str) {
  if (!str) return str;
  return String(str).replace(/[0-9]/g, function (d) {
    return "۰۱۲۳۴۵۶۷۸۹"[d];
  });
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال ویرایش لاگ]
// کامپوننت EditLogModal که قبلاً در Extra Pages بود.
// ----------------------------------------------------------------------------------------------------
var EditLogModal = function EditLogModal(_ref) {
  var isOpen = _ref.isOpen,
    onClose = _ref.onClose,
    onSave = _ref.onSave,
    log = _ref.log;
  var _useState = useState(0),
    _useState2 = _slicedToArray(_useState, 2),
    qty = _useState2[0],
    setQty = _useState2[1];
  var _useState3 = useState(""),
    _useState4 = _slicedToArray(_useState3, 2),
    reason = _useState4[0],
    setReason = _useState4[1];
  var _useState5 = useState(""),
    _useState6 = _slicedToArray(_useState5, 2),
    editReason = _useState6[0],
    setEditReason = _useState6[1];
  useEffect(function () {
    if (log) {
      setQty(log.quantity_added);
      setReason(log.reason || "");
      setEditReason(log.edit_reason || "");
    }
  }, [log, isOpen]);
  if (!isOpen || !log) return null;
  var handleConfirm = function handleConfirm() {
    onSave({
      log_id: log.log_id,
      quantity_added: qty,
      reason: reason,
      edit_reason: editReason
    });
  };
  return /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-white/10 p-6 rounded-2xl max-w-sm w-full shadow-2xl animate-scale-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-4 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "pencil-line",
    className: "text-nexus-accent w-5 h-5"
  }), "\u0627\u0635\u0644\u0627\u062D \u062A\u0631\u0627\u06A9\u0646\u0634"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "text-xs text-gray-400 block mb-1"
  }, "\u0645\u0642\u062F\u0627\u0631 \u062A\u063A\u06CC\u06CC\u0631 (\u062A\u0639\u062F\u0627\u062F)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    className: "nexus-input w-full px-3 py-2 text-sm font-mono ltr",
    value: qty,
    onChange: function onChange(e) {
      return setQty(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "text-xs text-gray-400 block mb-1"
  }, "\u062F\u0644\u06CC\u0644 \u0627\u0635\u0644\u06CC / \u067E\u0631\u0648\u0698\u0647"), /*#__PURE__*/React.createElement("textarea", {
    className: "nexus-input w-full px-3 py-2 text-sm min-h-[50px] resize-none",
    value: reason,
    onChange: function onChange(e) {
      return setReason(e.target.value);
    },
    placeholder: "\u0645\u062B\u0644\u0627\u064B: \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u062F\u0631 \u067E\u0631\u0648\u0698\u0647 X"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 border-t border-white/10"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs text-yellow-500/80 block mb-1"
  }, "\u062F\u0644\u06CC\u0644 \u0648\u06CC\u0631\u0627\u06CC\u0634 (\u0686\u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u0645\u06CC\u200C\u062F\u0647\u06CC\u062F\u061F)"), /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full px-3 py-2 text-sm bg-yellow-500/5 border-yellow-500/20 focus:border-yellow-500/50 text-yellow-100 placeholder-yellow-500/30",
    value: editReason,
    onChange: function onChange(e) {
      return setEditReason(e.target.value);
    },
    placeholder: "\u0645\u062B\u0644\u0627\u064B: \u0627\u0634\u062A\u0628\u0627\u0647 \u062A\u0627\u06CC\u067E\u06CC..."
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2 pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-bold transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: handleConfirm,
    className: "flex-1 py-2 rounded-xl bg-nexus-primary hover:bg-indigo-600 text-white text-sm font-bold transition shadow-lg"
  }, "\u0630\u062E\u06CC\u0631\u0647 \u0648 \u0627\u0635\u0644\u0627\u062D")))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: انتخابگر تاریخ شمسی]
// کامپوننت PersianDatePicker که قبلاً در Extra Pages بود و در Log Page کاربرد دارد.
// ----------------------------------------------------------------------------------------------------
var PersianDatePicker = function PersianDatePicker(_ref2) {
  var label = _ref2.label,
    value = _ref2.value,
    onChange = _ref2.onChange;
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    isOpen = _useState8[0],
    setIsOpen = _useState8[1];
  var _useState9 = useState({
      y: 1403,
      m: 1,
      d: 1
    }),
    _useState0 = _slicedToArray(_useState9, 2),
    tempDate = _useState0[0],
    setTempDate = _useState0[1];
  var popupRef = useRef(null);
  var persianMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  useEffect(function () {
    var handleClickOutside = function handleClickOutside(event) {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return function () {
      return document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  useEffect(function () {
    if (value) {
      var parts = toEnglishDigitsUI(value).split('/');
      if (parts.length === 3) {
        setTempDate({
          y: parseInt(parts[0]),
          m: parseInt(parts[1]),
          d: parseInt(parts[2])
        });
      }
    } else {
      var now = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/');
      if (now.length === 3) {
        setTempDate({
          y: parseInt(now[0]),
          m: parseInt(now[1]),
          d: parseInt(now[2])
        });
      }
    }
  }, [value, isOpen]);
  var handleConfirm = function handleConfirm() {
    var mStr = tempDate.m.toString().padStart(2, '0');
    var dStr = tempDate.d.toString().padStart(2, '0');
    var dateStr = "".concat(tempDate.y, "/").concat(mStr, "/").concat(dStr);
    onChange(dateStr);
    setIsOpen(false);
  };
  var handleClear = function handleClear() {
    onChange("");
    setIsOpen(false);
  };
  var years = Array.from({
    length: 21
  }, function (_, i) {
    return 1395 + i;
  });
  var days = Array.from({
    length: 31
  }, function (_, i) {
    return 1 + i;
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "relative",
    ref: popupRef
  }, /*#__PURE__*/React.createElement("span", {
    className: "absolute -top-2 right-2 text-[9px] text-gray-400 bg-[#1e293b] px-1 z-10"
  }, label), /*#__PURE__*/React.createElement("div", {
    onClick: function onClick() {
      return setIsOpen(!isOpen);
    },
    className: "nexus-input w-full h-[38px] px-3 py-2 text-sm bg-black/20 border-white/10 cursor-pointer flex items-center justify-between hover:bg-white/5 transition"
  }, /*#__PURE__*/React.createElement("span", {
    className: value ? "text-white" : "text-gray-500"
  }, value ? toPersianDigitsUI(value) : "انتخاب کنید..."), /*#__PURE__*/React.createElement("i", {
    "data-lucide": "calendar",
    className: "w-4 h-4 text-gray-400"
  })), isOpen && /*#__PURE__*/React.createElement("div", {
    className: "absolute top-full right-0 mt-2 w-64 bg-[#1e293b] border border-white/10 rounded-xl shadow-2xl z-50 p-4 animate-in fade-in zoom-in-95 duration-200"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] text-gray-500 mb-1 text-center"
  }, "\u0633\u0627\u0644"), /*#__PURE__*/React.createElement("select", {
    className: "w-full bg-black/30 border border-white/10 rounded-lg text-sm p-1 text-center text-white",
    value: tempDate.y,
    onChange: function onChange(e) {
      return setTempDate(_objectSpread(_objectSpread({}, tempDate), {}, {
        y: parseInt(e.target.value)
      }));
    }
  }, years.map(function (y) {
    return /*#__PURE__*/React.createElement("option", {
      key: y,
      value: y
    }, toPersianDigitsUI(y));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-[1.5]"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] text-gray-500 mb-1 text-center"
  }, "\u0645\u0627\u0647"), /*#__PURE__*/React.createElement("select", {
    className: "w-full bg-black/30 border border-white/10 rounded-lg text-sm p-1 text-center text-white",
    value: tempDate.m,
    onChange: function onChange(e) {
      return setTempDate(_objectSpread(_objectSpread({}, tempDate), {}, {
        m: parseInt(e.target.value)
      }));
    }
  }, persianMonths.map(function (m, i) {
    return /*#__PURE__*/React.createElement("option", {
      key: i,
      value: i + 1
    }, m);
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] text-gray-500 mb-1 text-center"
  }, "\u0631\u0648\u0632"), /*#__PURE__*/React.createElement("select", {
    className: "w-full bg-black/30 border border-white/10 rounded-lg text-sm p-1 text-center text-white",
    value: tempDate.d,
    onChange: function onChange(e) {
      return setTempDate(_objectSpread(_objectSpread({}, tempDate), {}, {
        d: parseInt(e.target.value)
      }));
    }
  }, days.map(function (d) {
    return /*#__PURE__*/React.createElement("option", {
      key: d,
      value: d
    }, toPersianDigitsUI(d));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: handleClear,
    className: "flex-1 py-1.5 rounded-lg border border-white/10 text-xs text-gray-400 hover:bg-white/5 transition"
  }, "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646"), /*#__PURE__*/React.createElement("button", {
    onClick: handleConfirm,
    className: "flex-1 py-1.5 rounded-lg bg-nexus-primary hover:bg-indigo-600 text-xs text-white font-bold transition shadow-lg"
  }, "\u062A\u0627\u06CC\u06CC\u062F"))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی LogPage]
// ----------------------------------------------------------------------------------------------------
var LogPage = function LogPage() {
  // اتصال به هوک منطق
  if (!window.useLogLogic) return /*#__PURE__*/React.createElement("div", null, "\u062F\u0631 \u062D\u0627\u0644 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0645\u0627\u0698\u0648\u0644 \u0644\u0627\u06AF...");
  var _window$useLogLogic = window.useLogLogic(),
    loading = _window$useLogLogic.loading,
    filters = _window$useLogLogic.filters,
    setFilters = _window$useLogLogic.setFilters,
    editModal = _window$useLogLogic.editModal,
    setEditModal = _window$useLogLogic.setEditModal,
    filteredLogs = _window$useLogLogic.filteredLogs,
    config = _window$useLogLogic.config,
    handleDeleteLog = _window$useLogLogic.handleDeleteLog,
    handleUpdateLog = _window$useLogLogic.handleUpdateLog,
    toEnglishDigits = _window$useLogLogic.toEnglishDigits,
    toPersianDigits = _window$useLogLogic.toPersianDigits,
    getPartCodeLog = _window$useLogLogic.getPartCodeLog;

  // هوک‌های UI سراسری
  useLucide([filteredLogs, filters, editModal.open]);
  if (loading) return /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center items-center h-full text-white"
  }, "\u062F\u0631 \u062D\u0627\u0644 \u062F\u0631\u06CC\u0627\u0641\u062A \u062A\u0627\u0631\u06CC\u062E\u0686\u0647...");
  var formatMoney = function formatMoney(val) {
    return val ? Number(val).toLocaleString() : '0';
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6 h-full flex flex-col"
  }, /*#__PURE__*/React.createElement(EditLogModal, {
    isOpen: editModal.open,
    log: editModal.log,
    onClose: function onClose() {
      return setEditModal({
        open: false,
        log: null
      });
    },
    onSave: handleUpdateLog
  }), /*#__PURE__*/React.createElement("header", {
    className: "mb-6 flex flex-col gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-bold text-white flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "history",
    className: "w-6 h-6 text-nexus-primary"
  }), "\u062A\u0627\u0631\u06CC\u062E\u0686\u0647 \u062A\u0631\u0627\u06A9\u0646\u0634\u200C\u0647\u0627\u06CC \u0627\u0646\u0628\u0627\u0631", /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "log",
    label: "\u062A\u0627\u0631\u06CC\u062E\u0686\u0647"
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-gray-400 bg-white/5 px-3 py-1 rounded-full whitespace-nowrap"
  }, filteredLogs.length, " \u062A\u0631\u0627\u06A9\u0646\u0634")), /*#__PURE__*/React.createElement("div", {
    className: "bg-white/5 p-3 rounded-xl border border-white/5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-3"
  }, /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full px-3 py-2 text-sm bg-black/20 border-white/10 focus:bg-black/40",
    placeholder: "\u062C\u0633\u062A\u062C\u0648 (\u06A9\u062F\u060C \u0646\u0627\u0645\u060C \u062F\u0644\u06CC\u0644)...",
    value: filters.general,
    onChange: function onChange(e) {
      return setFilters(_objectSpread(_objectSpread({}, filters), {}, {
        general: e.target.value
      }));
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-2"
  }, /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full px-3 py-2 text-sm bg-black/20 border-white/10 focus:bg-black/40",
    placeholder: "\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631",
    value: filters.user,
    onChange: function onChange(e) {
      return setFilters(_objectSpread(_objectSpread({}, filters), {}, {
        user: e.target.value
      }));
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-2"
  }, /*#__PURE__*/React.createElement("select", {
    className: "nexus-input w-full px-3 py-2 text-sm bg-black/20 border-white/10 focus:bg-black/40 appearance-none cursor-pointer",
    value: filters.operation,
    onChange: function onChange(e) {
      return setFilters(_objectSpread(_objectSpread({}, filters), {}, {
        operation: e.target.value
      }));
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u0647\u0645\u0647 \u0639\u0645\u0644\u06CC\u0627\u062A\u200C\u0647\u0627"), /*#__PURE__*/React.createElement("option", {
    value: "ENTRY"
  }, "\u0648\u0631\u0648\u062F (ENTRY)"), /*#__PURE__*/React.createElement("option", {
    value: "EXIT"
  }, "\u062E\u0631\u0648\u062C (EXIT)"), /*#__PURE__*/React.createElement("option", {
    value: "UPDATE"
  }, "\u0648\u06CC\u0631\u0627\u06CC\u0634 (UPDATE)"), /*#__PURE__*/React.createElement("option", {
    value: "DELETE"
  }, "\u062D\u0630\u0641 (DELETE)"))), /*#__PURE__*/React.createElement("div", {
    className: "md:col-span-5 flex gap-2 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement(PersianDatePicker, {
    label: "\u0627\u0632 \u062A\u0627\u0631\u06CC\u062E",
    value: filters.startDate,
    onChange: function onChange(date) {
      return setFilters(_objectSpread(_objectSpread({}, filters), {}, {
        startDate: date
      }));
    }
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-gray-600"
  }, "-"), /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement(PersianDatePicker, {
    label: "\u062A\u0627 \u062A\u0627\u0631\u06CC\u062E",
    value: filters.endDate,
    onChange: function onChange(date) {
      return setFilters(_objectSpread(_objectSpread({}, filters), {}, {
        endDate: date
      }));
    }
  })), (filters.startDate || filters.endDate || filters.general || filters.user || filters.operation) && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setFilters({
        general: "",
        user: "",
        operation: "",
        startDate: "",
        endDate: ""
      });
    },
    className: "p-2 bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition h-[38px] w-[38px] flex items-center justify-center"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "filter-x",
    className: "w-4 h-4"
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto custom-scroll pr-2 relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 right-[27px] w-0.5 h-full bg-white/10 z-0"
  }), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6 relative z-10 pb-10"
  }, filteredLogs.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "text-center text-gray-500 py-20 bg-white/5 rounded-2xl border border-dashed border-white/10"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search-x",
    className: "w-12 h-12 mx-auto mb-3 opacity-50"
  }), /*#__PURE__*/React.createElement("p", null, "\u0645\u0648\u0631\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.")) : filteredLogs.map(function (l) {
    // ------------------------------------------------------------------------
    // [تگ: آخرین فیکس منطق رنگ‌بندی]
    // این بخش دقیقا طبق آخرین توافق اصلاح شده است:
    // ۱. اگر تعداد کم شده (منفی) -> قرمز (خروج)
    // ۲. اگر تعداد اضافه شده یا ثبت اولیه است -> سبز (ورود)
    // ۳. اگر فقط اطلاعات عوض شده و تعداد صفر است -> زرد (ویرایش)
    // ------------------------------------------------------------------------

    var isNew = l.operation_type === 'ENTRY (New)';
    var isDelete = l.operation_type && l.operation_type.includes('DELETE');

    // ورود: اگر موجودی اضافه شده یا "ثبت اولیه" است (حتی با تعداد صفر) -> سبز شود
    var isEntry = l.quantity_added > 0 || isNew;

    // ویرایش: فقط و فقط زمانی که تغییر موجودی "صفر" باشد (و حذف یا ثبت اولیه هم نباشد) -> زرد شود
    var isEdit = !isNew && !isDelete && l.quantity_added === 0;

    // متغیرهای استایل
    var colorClass = '',
      iconName = '',
      borderColor = '',
      bgClass = '',
      titleText = '';
    if (isDelete) {
      colorClass = 'text-red-700';
      bgClass = 'bg-red-950/60';
      borderColor = 'border-red-900';
      iconName = 'trash-2';
      titleText = 'حذف قطعه';
    } else if (isEdit) {
      colorClass = 'text-yellow-400';
      bgClass = 'bg-[#0f172a]';
      borderColor = 'border-yellow-500/50';
      iconName = 'pencil-line';
      titleText = 'ویرایش اطلاعات';
    } else if (isEntry) {
      colorClass = 'text-emerald-400';
      bgClass = 'bg-[#0f172a]';
      borderColor = 'border-emerald-500';
      iconName = 'arrow-down-left';
      titleText = 'ورود به انبار';
    } else {
      // حالت پیش‌فرض (کاهش موجودی / خروج)
      colorClass = 'text-rose-400';
      bgClass = 'bg-[#0f172a]';
      borderColor = 'border-rose-500';
      iconName = 'arrow-up-right';
      titleText = 'خروج از انبار';
    }
    var pCode = getPartCodeLog(l, config);
    return /*#__PURE__*/React.createElement("div", {
      key: l.log_id,
      className: "flex gap-4 group animate-in slide-in-from-right-2 duration-300"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center border-2 shadow-lg transition-all duration-300 group-hover:scale-110 ".concat(bgClass, " ").concat(borderColor, " ").concat(colorClass)
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": iconName,
      className: "w-6 h-6"
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 glass-panel p-4 rounded-2xl border transition-all hover:bg-white/[0.02] ".concat(isEdit ? 'border-yellow-500/20' : 'border-white/5')
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start mb-3"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 mb-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-sm font-bold ".concat(colorClass)
    }, titleText), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-nexus-accent font-mono font-bold bg-nexus-accent/10 px-2 py-0.5 rounded-full border border-nexus-accent/20 tracking-tighter"
    }, pCode), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-full"
    }, l.operation_type), l.invoice_number && /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 mr-1"
    }, "\u0641\u0627\u06A9\u062A\u0648\u0631: ", l.invoice_number)), /*#__PURE__*/React.createElement("h3", {
      className: "text-lg font-black text-white ltr font-mono text-right flex items-center gap-2"
    }, l.val, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-normal text-gray-400 bg-white/5 px-2 py-1 rounded"
    }, l["package"] || '-'))), /*#__PURE__*/React.createElement("div", {
      className: "text-left flex flex-col items-end"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return setEditModal({
          open: true,
          log: l
        });
      },
      title: "\u0627\u0635\u0644\u0627\u062D \u062A\u0631\u0627\u06A9\u0646\u0634",
      className: "p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "pencil",
      className: "w-3.5 h-3.5"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleDeleteLog(l);
      },
      title: "\u062D\u0630\u0641 \u0648 \u0648\u0627\u06AF\u0631\u062F\u0627\u0646\u06CC",
      className: "p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-3.5 h-3.5"
    }))), /*#__PURE__*/React.createElement("span", {
      className: "text-xs text-gray-300 font-mono bg-white/5 px-2 py-1 rounded"
    }, toShamsiDateTime(l.timestamp)), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-nexus-primary mt-1 flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "user",
      className: "w-3 h-3"
    }), " ", l.username || 'سیستم'))), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 md:grid-cols-5 gap-3 bg-black/20 p-3 rounded-xl border border-white/5 text-xs"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500"
    }, "\u0646\u0648\u0639 \u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("span", {
      className: "text-white font-bold"
    }, l.type || '-')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500"
    }, "\u062A\u06A9\u0646\u0648\u0644\u0648\u0698\u06CC/\u0648\u0627\u062A"), /*#__PURE__*/React.createElement("span", {
      className: "text-white dir-ltr"
    }, l.tech || l.watt || '-')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500"
    }, "\u0645\u062D\u0644 \u0646\u06AF\u0647\u062F\u0627\u0631\u06CC"), /*#__PURE__*/React.createElement("span", {
      className: "text-orange-300 flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "map-pin",
      className: "w-3 h-3"
    }), " ", l.storage_location || '-')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500"
    }, "\u062F\u0644\u06CC\u0644/\u067E\u0631\u0648\u0698\u0647"), /*#__PURE__*/React.createElement("span", {
      className: "text-white truncate font-medium",
      title: l.reason
    }, l.reason || '-')), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500"
    }, "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0627\u0635\u0644\u0627\u062D"), l.edit_reason ? /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1 items-start"
    }, l.edit_reason.split(' | ').map(function (change, idx) {
      return /*#__PURE__*/React.createElement("span", {
        key: idx,
        className: "text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded border border-yellow-400/20 text-[10px] whitespace-normal leading-tight text-right w-full"
      }, "\u2022 ", change);
    })) : /*#__PURE__*/React.createElement("span", {
      className: "text-gray-600"
    }, "-"))), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 flex justify-between items-center border-t border-white/5 pt-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-4 text-xs text-gray-400"
    }, l.vendor_name && /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "store",
      className: "w-3 h-3 text-blue-400"
    }), " ", l.vendor_name), l.unit_price > 0 && /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1 font-mono text-amber-400"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "tag",
      className: "w-3 h-3"
    }), " ", formatMoney(l.unit_price), " T")), isEdit ? /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-500"
    }, "\u062A\u063A\u06CC\u06CC\u0631 \u0645\u0648\u062C\u0648\u062F\u06CC:"), l.quantity_added !== 0 ? /*#__PURE__*/React.createElement("div", {
      className: "px-3 py-1 rounded border bg-yellow-500/10 border-yellow-500/50 text-yellow-400 font-bold font-mono shadow-[0_0_10px_rgba(234,179,8,0.2)]"
    }, l.quantity_added > 0 ? "+".concat(l.quantity_added) : l.quantity_added) : /*#__PURE__*/React.createElement("span", {
      className: "text-xs text-yellow-500/80 font-bold"
    }, "\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0627\u0637\u0644\u0627\u0639\u0627\u062A")) : /*#__PURE__*/React.createElement("div", {
      className: "text-lg font-black font-mono flex items-center gap-2 ".concat(isEntry ? 'text-emerald-400' : isDelete ? 'text-gray-500' : 'text-rose-400')
    }, l.quantity_added > 0 ? '+' : '', l.quantity_added, " ", /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-normal text-gray-500"
    }, "\u0639\u062F\u062F")))));
  }))));
};

// اتصال به فضای جهانی
window.LogPage = LogPage;
