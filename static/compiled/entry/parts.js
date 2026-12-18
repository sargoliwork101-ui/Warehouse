// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/parts.js
"use strict";

function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// ====================================================================================================
// نسخه: 0.29
// فایل: entry/parts.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// اجزای کوچک صفحهٔ ورود قطعه که از «entry/page.jsx» جدا شده‌اند تا فایل اصلی فقط
// کامپوننت EntryPage و منطق نمایش آن را نگه دارد:
//   - FilterPopup، ActiveFiltersBar، SummaryModal، SearchableDropdown
// منطق هیچ کامپوننتی تغییر نکرده و فقط محل تعریف جابه‌جا شده است.
// این فایل باید قبل از «entry/page.jsx» بارگذاری شود.
// ====================================================================================================

var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useRef = _React.useRef;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت پاپ‌آپ فیلتر]
// ----------------------------------------------------------------------------------------------------
var FilterPopup = function FilterPopup(_ref) {
  var title = _ref.title,
    children = _ref.children,
    onClear = _ref.onClear,
    width = _ref.width;
  return /*#__PURE__*/React.createElement("div", {
    className: "filter-popup",
    style: width ? {
      width: width
    } : {},
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-3 pb-2 border-b border-white/10"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-nexus-accent"
  }, title), /*#__PURE__*/React.createElement("button", {
    onClick: onClear,
    className: "text-[10px] text-gray-500 hover:text-red-400 transition"
  }, "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646")), /*#__PURE__*/React.createElement("div", {
    className: "custom-scroll max-h-[300px] overflow-y-auto pr-1"
  }, children));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: نوار فیلترهای فعال]
// ----------------------------------------------------------------------------------------------------
var ActiveFiltersBar = function ActiveFiltersBar(_ref2) {
  var codeFilter = _ref2.codeFilter,
    specConditions = _ref2.specConditions,
    onClearCode = _ref2.onClearCode,
    onRemoveSpec = _ref2.onRemoveSpec;
  var hasCode = codeFilter && codeFilter.trim() !== '';
  var activeSpecs = specConditions.filter(function (c) {
    return c.value && c.value.trim() !== '';
  });
  if (!hasCode && activeSpecs.length === 0) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "active-filters-bar animate-in fade-in slide-in-from-top-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-400 ml-2"
  }, "\u0641\u06CC\u0644\u062A\u0631\u0647\u0627\u06CC \u0641\u0639\u0627\u0644:"), hasCode && /*#__PURE__*/React.createElement("div", {
    className: "filter-chip"
  }, /*#__PURE__*/React.createElement("span", {
    className: "label"
  }, "\u06A9\u062F:"), /*#__PURE__*/React.createElement("span", {
    className: "value font-mono dir-ltr"
  }, codeFilter), /*#__PURE__*/React.createElement("button", {
    onClick: onClearCode
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "x",
    className: "w-2.5 h-2.5"
  }))), activeSpecs.map(function (spec, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: spec.id,
      className: "filter-chip"
    }, idx > 0 && /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-gray-500 mx-1"
    }, "(", spec.logic, ")"), /*#__PURE__*/React.createElement("span", {
      className: "label"
    }, "\u0634\u0627\u0645\u0644:"), /*#__PURE__*/React.createElement("span", {
      className: "value font-mono dir-ltr"
    }, spec.value), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return onRemoveSpec(spec.id);
      }
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "x",
      className: "w-2.5 h-2.5"
    })));
  }));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال خلاصه]
// ----------------------------------------------------------------------------------------------------
var SummaryModal = function SummaryModal(_ref3) {
  var isOpen = _ref3.isOpen,
    onClose = _ref3.onClose,
    onConfirm = _ref3.onConfirm,
    data = _ref3.data,
    globalConfig = _ref3.globalConfig;
  if (!isOpen) return null;
  var fullCode = getPartCode(data, globalConfig);
  return /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-white/10 p-6 rounded-2xl max-w-md w-full shadow-2xl animate-scale-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-white mb-4 text-center border-b border-white/10 pb-3"
  }, "\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u062B\u0628\u062A \u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-3 text-sm text-gray-300 mb-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center bg-blue-500/10 p-2 rounded-lg border border-blue-500/20"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-blue-300 font-bold"
  }, "\u06A9\u062F \u06F1\u06F2 \u06A9\u0627\u0631\u0627\u06A9\u062A\u0631\u06CC:"), /*#__PURE__*/React.createElement("span", {
    className: "text-white font-black font-mono tracking-widest"
  }, fullCode)), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center border-b border-white/5 pb-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u0646\u0648\u0639:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-white font-bold"
  }, data.type)), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center border-b border-white/5 pb-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u0645\u0642\u062F\u0627\u0631:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-white font-bold ltr font-mono"
  }, data.val, " ", data.unit)), data.pkg && /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center border-b border-white/5 pb-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u067E\u06A9\u06CC\u062C:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-white font-bold"
  }, data.pkg)), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center border-b border-white/5 pb-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u062A\u0639\u062F\u0627\u062F:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-400 font-bold ltr font-mono"
  }, data.qty)), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center border-b border-white/5 pb-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u0642\u06CC\u0645\u062A \u06A9\u0644:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-amber-400 font-bold ltr font-mono"
  }, data.price_toman, " \u062A\u0648\u0645\u0627\u0646")), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center border-b border-white/5 pb-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u0641\u0631\u0648\u0634\u0646\u062F\u0647:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-blue-300 font-bold"
  }, data.vendor_name)), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("span", null, "\u0645\u062D\u0644 \u0646\u06AF\u0647\u062F\u0627\u0631\u06CC:"), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-orange-300 font-bold"
  }, data.location))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition border border-white/5"
  }, "\u0628\u0627\u0632\u06AF\u0634\u062A \u0648 \u0627\u0635\u0644\u0627\u062D"), /*#__PURE__*/React.createElement("button", {
    onClick: onConfirm,
    className: "flex-1 py-3 rounded-xl bg-nexus-primary hover:bg-indigo-600 text-white font-bold transition shadow-lg shadow-indigo-500/20"
  }, "\u062A\u0627\u06CC\u06CC\u062F \u0648 \u062B\u0628\u062A \u0646\u0647\u0627\u06CC\u06CC"))));
};
var SearchableDropdown = function SearchableDropdown(_ref4) {
  var label = _ref4.label,
    value = _ref4.value,
    options = _ref4.options,
    onChange = _ref4.onChange,
    disabled = _ref4.disabled,
    placeholder = _ref4.placeholder,
    error = _ref4.error;
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    isOpen = _useState2[0],
    setIsOpen = _useState2[1];
  var _useState3 = useState(""),
    _useState4 = _slicedToArray(_useState3, 2),
    searchTerm = _useState4[0],
    setSearchTerm = _useState4[1];
  var wrapperRef = useRef(null);
  var notify = useNotify();
  useEffect(function () {
    var handleClickOutside = function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return function () {
      return document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  useEffect(function () {
    setSearchTerm(value || "");
  }, [value]);
  var filteredOptions = (options || []).filter(function (item) {
    return String(item).toLowerCase().includes(searchTerm.toLowerCase());
  });
  var handleBlur = function handleBlur() {
    setTimeout(function () {
      var exactMatch = (options || []).find(function (opt) {
        return String(opt) === searchTerm;
      });
      if (searchTerm && !exactMatch) {
        notify.show('خطای انتخاب', "\u0645\u0642\u062F\u0627\u0631 \"".concat(searchTerm, "\" \u062F\u0631 \u0644\u06CC\u0633\u062A \u0645\u062C\u0627\u0632 \u0646\u06CC\u0633\u062A."), 'error');
        onChange("");
        setSearchTerm("");
      }
      setIsOpen(false);
    }, 200);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1",
    ref: wrapperRef
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold mb-1 pr-1 ".concat(error ? 'text-red-400' : 'text-gray-500')
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    className: "nexus-input w-full px-3 py-2 text-sm transition-all ".concat(error ? '!border-red-500 focus:!border-red-500 bg-red-500/10 placeholder-red-300/50' : 'bg-black/20 border-white/10 focus:border-nexus-primary', " ").concat(disabled ? 'opacity-50 cursor-not-allowed' : ''),
    value: searchTerm,
    onChange: function onChange(e) {
      setSearchTerm(e.target.value);
      setIsOpen(true);
    },
    onFocus: function onFocus() {
      return setIsOpen(true);
    },
    onBlur: handleBlur,
    placeholder: placeholder || "انتخاب...",
    disabled: disabled,
    dir: "rtl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute left-2 top-2.5 pointer-events-none ".concat(error ? 'text-red-400' : 'text-gray-500')
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "chevron-down",
    className: "w-4 h-4"
  }))), isOpen && !disabled && /*#__PURE__*/React.createElement("div", {
    className: "absolute z-50 w-full mt-1 max-h-48 overflow-y-auto custom-scroll bg-[#0f172a]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-100"
  }, filteredOptions.length > 0 ? filteredOptions.map(function (item, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      onClick: function onClick() {
        onChange(item);
        setSearchTerm(item);
        setIsOpen(false);
      },
      className: "px-3 py-2 text-sm text-gray-300 hover:bg-nexus-primary/20 hover:text-white cursor-pointer transition-colors border-b border-white/5 last:border-0 font-mono"
    }, item);
  }) : /*#__PURE__*/React.createElement("div", {
    className: "px-3 py-3 text-xs text-red-400 text-center bg-red-500/5"
  }, "\u06CC\u0627\u0641\u062A \u0646\u0634\u062F")));
};

// اتصال اجزای صفحه به فضای جهانی
window.FilterPopup = FilterPopup;
window.ActiveFiltersBar = ActiveFiltersBar;
window.SummaryModal = SummaryModal;
window.SearchableDropdown = SearchableDropdown;
