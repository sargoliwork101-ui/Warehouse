// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/page.jsx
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
// نسخه: 0.113
// فایل: EntryPage.jsx
// تغییرات: 
// - اضافه شدن حالت Empty State برای جلوگیری از بریده شدن پاپ‌آپ فیلتر در زمان نبود نتیجه.
// - بهینه‌سازی z-index و دسترسی‌های فیلتر.
// ====================================================================================================

var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useRef = _React.useRef;
var _window = window,
  useEntryPageLogic = _window.useEntryPageLogic,
  getPartCode = _window.getPartCode,
  DYNAMIC_FIELDS_MAP = _window.DYNAMIC_FIELDS_MAP;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی]
// ----------------------------------------------------------------------------------------------------
var EntryPage = function EntryPage(props) {
  var _useState = useState([]),
    _useState2 = _slicedToArray(_useState, 2),
    entrySearchTokens = _useState2[0],
    setEntrySearchTokens = _useState2[1];
  var _useState3 = useState(null),
    _useState4 = _slicedToArray(_useState3, 2),
    entrySelection = _useState4[0],
    setEntrySelection = _useState4[1];
  var logic = useEntryPageLogic(_objectSpread(_objectSpread({}, props), {}, {
    entrySearchTokens: entrySearchTokens
  }));
  var formData = logic.formData,
    setFormData = logic.setFormData,
    partsList = logic.partsList,
    codeFilter = logic.codeFilter,
    setCodeFilter = logic.setCodeFilter,
    specConditions = logic.specConditions,
    addSpecCondition = logic.addSpecCondition,
    removeSpecCondition = logic.removeSpecCondition,
    updateSpecCondition = logic.updateSpecCondition,
    toggleSpecLogic = logic.toggleSpecLogic,
    activeFilterPopup = logic.activeFilterPopup,
    toggleFilterPopup = logic.toggleFilterPopup,
    clearFilterGroup = logic.clearFilterGroup,
    errors = logic.errors,
    setErrors = logic.setErrors,
    showSummary = logic.showSummary,
    setShowSummary = logic.setShowSummary,
    linkInput = logic.linkInput,
    setLinkInput = logic.setLinkInput,
    duplicates = logic.duplicates,
    filteredParts = logic.filteredParts,
    entrySearch = logic.entrySearch,
    loadData = logic.loadData,
    vendorOptions = logic.vendorOptions,
    locationOptions = logic.locationOptions,
    currentConfig = logic.currentConfig,
    handleChange = logic.handleChange,
    preventNonNumeric = logic.preventNonNumeric,
    handleAddLink = logic.handleAddLink,
    handleRemoveLink = logic.handleRemoveLink,
    handleSubmit = logic.handleSubmit,
    handleFinalSubmit = logic.handleFinalSubmit,
    handleEdit = logic.handleEdit,
    handleDelete = logic.handleDelete,
    getLabel = logic.getLabel,
    isVisible = logic.isVisible;
  var serverStatus = props.serverStatus,
    globalConfig = props.globalConfig;
  return /*#__PURE__*/React.createElement(ErrorBoundary, null, /*#__PURE__*/React.createElement("div", {
    className: "entry-page-container"
  }, /*#__PURE__*/React.createElement(SummaryModal, {
    isOpen: showSummary,
    onClose: function onClose() {
      return setShowSummary(false);
    },
    onConfirm: handleFinalSubmit,
    data: formData,
    globalConfig: globalConfig
  }), /*#__PURE__*/React.createElement("header", {
    className: "h-16 border-b border-white/5 flex items-center justify-end px-6 bg-black/20 backdrop-blur-md sticky top-0 z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-nexus-accent font-bold"
  }, "\u062A\u0639\u062F\u0627\u062F \u0642\u0637\u0639\u0627\u062A \u0645\u0648\u062C\u0648\u062F: ", partsList.length), /*#__PURE__*/React.createElement("div", {
    className: "w-2 h-2 rounded-full bg-nexus-primary animate-pulse"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-12 gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-span-12 lg:col-span-8 flex flex-col order-2 lg:order-1 entry-list-scroll custom-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel rounded-2xl flex flex-col relative min-h-[450px]"
  }, /*#__PURE__*/React.createElement(window.EntrySearchPanel, {
    tokens: entrySearchTokens,
    setTokens: setEntrySearchTokens,
    error: entrySearch.error,
    oldFiltersActive: Boolean(codeFilter.trim() || specConditions.some(function (c) {
      return c.value && c.value.trim();
    }))
  }), /*#__PURE__*/React.createElement(window.EntryReceipts, {
    selected: entrySelection,
    setSelected: setEntrySelection,
    serverStatus: serverStatus,
    user: props.user,
    onRecorded: loadData,
    vendorOptions: vendorOptions
  }), /*#__PURE__*/React.createElement(ActiveFiltersBar, {
    codeFilter: codeFilter,
    specConditions: specConditions,
    onClearCode: function onClearCode() {
      return clearFilterGroup('code');
    },
    onRemoveSpec: removeSpecCondition
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-12 gap-2 bg-black/30 p-3 border-b border-white/5 text-[11px] text-gray-400 font-bold items-center sticky top-0 z-20"
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-span-2 text-right pr-2 flex items-center gap-2 relative"
  }, /*#__PURE__*/React.createElement("span", null, "\u06A9\u062F \u0627\u062E\u062A\u0635\u0627\u0635\u06CC"), /*#__PURE__*/React.createElement("div", {
    className: "filter-icon-btn ".concat(activeFilterPopup === 'code' ? 'active' : '', " ").concat(codeFilter ? 'has-value' : ''),
    onClick: function onClick(e) {
      e.stopPropagation();
      toggleFilterPopup('code');
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "filter",
    className: "w-3.5 h-3.5"
  })), activeFilterPopup === 'code' && /*#__PURE__*/React.createElement(FilterPopup, {
    title: "\u062C\u0633\u062A\u062C\u0648\u06CC \u06A9\u062F",
    onClear: function onClear() {
      return clearFilterGroup('code');
    }
  }, /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full px-2 py-1.5 text-xs",
    autoFocus: true,
    placeholder: "\u062C\u0633\u062A\u062C\u0648...",
    value: codeFilter,
    onChange: function onChange(e) {
      return setCodeFilter(e.target.value);
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "col-span-5 text-right flex items-center gap-2 relative"
  }, /*#__PURE__*/React.createElement("span", null, "\u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC"), /*#__PURE__*/React.createElement("div", {
    className: "filter-icon-btn ".concat(activeFilterPopup === 'specs' ? 'active' : '', " ").concat(specConditions.some(function (c) {
      return c.value && c.value.trim() !== '';
    }) ? 'has-value' : ''),
    onClick: function onClick(e) {
      e.stopPropagation();
      toggleFilterPopup('specs');
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "filter",
    className: "w-3.5 h-3.5"
  })), activeFilterPopup === 'specs' && /*#__PURE__*/React.createElement(FilterPopup, {
    title: "\u062C\u0633\u062A\u062C\u0648\u06CC \u067E\u06CC\u0634\u0631\u0641\u062A\u0647 \u0645\u0634\u062E\u0635\u0627\u062A",
    width: "300px",
    onClear: function onClear() {
      return clearFilterGroup('specs');
    }
  }, specConditions.map(function (cond, index) {
    return /*#__PURE__*/React.createElement("div", {
      key: cond.id,
      className: "condition-row"
    }, index > 0 && /*#__PURE__*/React.createElement("div", {
      className: "condition-connector"
    }, /*#__PURE__*/React.createElement("button", {
      className: "logic-btn ".concat(cond.logic.toLowerCase()),
      onClick: function onClick(e) {
        e.stopPropagation();
        toggleSpecLogic(cond.id);
      }
    }, cond.logic)), /*#__PURE__*/React.createElement("div", {
      className: "relative"
    }, /*#__PURE__*/React.createElement("input", {
      className: "nexus-input w-full px-2 py-1.5 pl-8 text-xs",
      placeholder: index === 0 ? "مثلاً: 100k 0805" : "شرط بعدی...",
      value: cond.value,
      onChange: function onChange(e) {
        return updateSpecCondition(cond.id, e.target.value);
      },
      autoFocus: index === specConditions.length - 1
    }), specConditions.length > 1 && /*#__PURE__*/React.createElement("button", {
      className: "remove-condition-btn",
      onClick: function onClick(e) {
        e.stopPropagation();
        removeSpecCondition(cond.id);
      },
      title: "\u062D\u0630\u0641 \u0627\u06CC\u0646 \u0634\u0631\u0637"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-3.5 h-3.5"
    }))));
  }), /*#__PURE__*/React.createElement("button", {
    className: "add-condition-btn mt-2",
    onClick: function onClick(e) {
      e.stopPropagation();
      addSpecCondition();
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "plus",
    className: "w-3.5 h-3.5"
  }), /*#__PURE__*/React.createElement("span", null, "\u0627\u0641\u0632\u0648\u062F\u0646 \u0634\u0631\u0637 \u062C\u062F\u06CC\u062F")))), /*#__PURE__*/React.createElement("div", {
    className: "col-span-1 text-center"
  }, "\u062A\u0639\u062F\u0627\u062F"), /*#__PURE__*/React.createElement("div", {
    className: "col-span-2 text-center"
  }, "\u0642\u06CC\u0645\u062A"), /*#__PURE__*/React.createElement("div", {
    className: "col-span-2 text-center"
  }, "\u0639\u0645\u0644\u06CC\u0627\u062A")), /*#__PURE__*/React.createElement("div", {
    className: "p-2 space-y-2 flex-1"
  }, filteredParts.length > 0 ? filteredParts.map(function (p) {
    var pCode = getPartCode(p, globalConfig);
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      className: "grid grid-cols-12 gap-2 items-center p-3 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5 transition-all ".concat(formData.id === p.id ? 'bg-nexus-primary/10 !border-nexus-primary/50' : '')
    }, /*#__PURE__*/React.createElement("div", {
      className: "col-span-2 text-right text-nexus-accent font-mono text-[14px] font-bold tracking-tighter"
    }, pCode), /*#__PURE__*/React.createElement("div", {
      className: "col-span-5 text-right flex flex-col justify-center gap-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-white text-lg font-black ltr font-sans tracking-wide"
    }, p.val), /*#__PURE__*/React.createElement("span", {
      className: "text-xs text-nexus-accent font-bold px-1.5 py-0.5 bg-nexus-accent/10 rounded"
    }, p["package"])), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 text-[10px] text-gray-400 items-center"
    }, p.type && /*#__PURE__*/React.createElement("span", {
      className: "text-blue-300 font-bold"
    }, p.type), p.watt && /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "zap",
      className: "w-3 h-3 text-yellow-500"
    }), p.watt), p.tolerance && /*#__PURE__*/React.createElement("span", {
      className: "text-purple-400 font-bold"
    }, p.tolerance), p.tech && /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500 border-x border-gray-700 px-2"
    }, p.tech), p.storage_location && /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1 text-orange-300 bg-orange-500/10 px-1 rounded border border-orange-500/20"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "map-pin",
      className: "w-3 h-3"
    }), p.storage_location))), /*#__PURE__*/React.createElement("div", {
      className: "col-span-1 text-center"
    }, /*#__PURE__*/React.createElement("span", {
      className: "px-2 py-0.5 rounded text-xs font-bold ".concat(p.quantity < p.min_quantity ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400')
    }, p.quantity)), /*#__PURE__*/React.createElement("div", {
      className: "col-span-2 text-center text-xs text-amber-400 ltr font-mono"
    }, (p.toman_price || 0).toLocaleString()), /*#__PURE__*/React.createElement("div", {
      className: "col-span-2 flex justify-center gap-3"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        e.stopPropagation();
        setEntrySelection(p);
      },
      disabled: !serverStatus,
      title: "\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u0648\u062C\u0648\u062F\u06CC",
      "aria-label": "\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u0648\u062C\u0648\u062F\u06CC",
      className: "w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
    }, /*#__PURE__*/React.createElement("svg", {
      "aria-hidden": "true",
      width: "20",
      height: "20",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M12 5v14M5 12h14"
    }))), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        e.stopPropagation();
        handleEdit(p);
      },
      disabled: !serverStatus,
      title: "\u0648\u06CC\u0631\u0627\u06CC\u0634",
      className: "w-9 h-9 rounded-full bg-nexus-primary/20 text-nexus-primary hover:bg-nexus-primary hover:text-white flex items-center justify-center transition-all shadow-lg hover:shadow-primary/50 disabled:opacity-30 disabled:cursor-not-allowed"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "pencil",
      className: "w-5 h-5"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        e.stopPropagation();
        handleDelete(p.id);
      },
      disabled: !serverStatus,
      title: "\u062D\u0630\u0641",
      className: "w-9 h-9 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-5 h-5"
    }))));
  }) : /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center py-20 text-gray-500 gap-4 opacity-40 animate-in fade-in zoom-in-95"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search-x",
    className: "w-16 h-16"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-bold"
  }, "\u0646\u062A\u06CC\u062C\u0647\u200C\u0627\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F"), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px]"
  }, "\u0634\u0631\u0637\u200C\u0647\u0627\u06CC \u062C\u0633\u062A\u062C\u0648 \u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u06CC\u062F")))))), /*#__PURE__*/React.createElement("div", {
    className: "col-span-12 lg:col-span-4 order-1 lg:order-2 entry-form-scroll custom-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border-white/10 rounded-2xl p-5 flex flex-col shadow-2xl relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-nexus-primary to-purple-600"
  }), /*#__PURE__*/React.createElement("h2", {
    className: "text-lg font-bold text-white mb-6 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("span", null, formData.id ? 'ویرایش قطعه' : 'ثبت قطعه جدید'), /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "entry",
    label: "\u0648\u0631\u0648\u062F \u0642\u0637\u0639\u0647"
  }), formData.id && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setFormData({
        id: null,
        val: "",
        unit: currentConfig.units && currentConfig.units[0] || "",
        watt: "",
        tol: "",
        pkg: "",
        type: "Resistor",
        date: getJalaliDate(),
        qty: "",
        price_toman: "",
        usd_rate: "",
        reason: "",
        part_description: "",
        min_qty: "",
        vendor_name: "",
        location: "",
        tech: "",
        purchase_links: []
      });
    },
    className: "text-xs text-gray-400 hover:text-white bg-white/5 px-2 py-1 rounded transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641")), duplicates.length > 0 && !formData.id && /*#__PURE__*/React.createElement("div", {
    className: "mb-6 bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-4 animate-in slide-in-from-top-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 mb-3 text-yellow-400 font-bold text-sm border-b border-yellow-500/10 pb-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "alert-triangle",
    className: "w-4 h-4"
  }), /*#__PURE__*/React.createElement("span", null, "\u0647\u0634\u062F\u0627\u0631: \u0642\u0637\u0639\u0627\u062A \u0645\u0634\u0627\u0628\u0647 \u06CC\u0627\u0641\u062A \u0634\u062F"), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] bg-yellow-500/20 px-2 py-0.5 rounded-full text-yellow-300 mr-auto"
  }, duplicates.length, " \u0645\u0648\u0631\u062F")), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-3 max-h-60 overflow-y-auto pr-1 custom-scroll"
  }, duplicates.map(function (d) {
    return /*#__PURE__*/React.createElement("div", {
      key: d.id,
      className: "bg-slate-900/50 p-3 rounded-xl border border-white/5 hover:border-yellow-500/30 transition-all group relative overflow-hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-0 right-0 w-1 h-full bg-yellow-500/30"
    }), /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start mb-2 pr-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-white font-bold text-sm"
    }, d.val, " ", d.unit), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-400 bg-white/5 px-1.5 rounded"
    }, d["package"])), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1 text-[11px] text-gray-500"
    }, /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "map-pin",
      className: "w-3 h-3 text-orange-400"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-gray-300"
    }, d.storage_location)), /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "store",
      className: "w-3 h-3 text-blue-400"
    }), /*#__PURE__*/React.createElement("span", null, d.vendor_name || 'فروشنده نامشخص')))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-end gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-emerald-400 font-mono font-bold text-sm bg-emerald-500/10 px-2 py-0.5 rounded-lg"
    }, d.quantity, " \u0639\u062F\u062F"), /*#__PURE__*/React.createElement("span", {
      className: "text-amber-500/60 text-[10px] font-mono ltr"
    }, formatNumberWithCommas(d.toman_price), " T"))), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between mt-3 pt-2 border-t border-white/5 pr-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-600 truncate max-w-[150px]"
    }, d.tech || d.reason || '-'), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleEdit(d);
      },
      className: "bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500 hover:text-white px-3 py-1.5 rounded-lg transition text-xs font-bold flex items-center gap-2 shadow-lg shadow-yellow-500/5"
    }, /*#__PURE__*/React.createElement("span", null, "\u0627\u0646\u062A\u062E\u0627\u0628 \u0648 \u0627\u062F\u063A\u0627\u0645"), /*#__PURE__*/React.createElement("i", {
      "data-lucide": "check-circle-2",
      className: "w-3.5 h-3.5"
    }))));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4 pl-1 pr-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-nexus-accent text-xs mb-1 block font-bold"
  }, "\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0642\u0637\u0639\u0647 (Component Type)"), /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("select", {
    value: formData.type,
    onChange: function onChange(e) {
      return handleChange('type', e.target.value);
    },
    disabled: !serverStatus,
    className: "nexus-input w-full px-3 py-2 text-sm appearance-none cursor-pointer font-bold text-yellow-400 bg-slate-900/80 border-nexus-accent/30"
  }, Object.keys(globalConfig).filter(function (key) {
    return key !== 'General';
  }).sort(function (a, b) {
    return (globalConfig[b].priority || 0) - (globalConfig[a].priority || 0);
  }).map(function (key) {
    return /*#__PURE__*/React.createElement("option", {
      key: key,
      value: key
    }, globalConfig[key].label);
  })))), /*#__PURE__*/React.createElement("div", {
    className: "h-px bg-white/5 my-1"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0645\u0642\u062F\u0627\u0631 (Value) *",
    value: formData.val,
    onChange: function onChange(e) {
      return handleChange('val', e.target.value);
    },
    placeholder: "\u0645\u062B\u0644\u0627 100",
    className: "flex-1",
    disabled: !serverStatus,
    dir: "rtl",
    error: errors.val
  }), isVisible('units') && /*#__PURE__*/React.createElement(SearchableDropdown, {
    label: getLabel('units', 'واحد'),
    options: currentConfig.units,
    value: formData.unit,
    onChange: function onChange(val) {
      return handleChange('unit', val);
    },
    disabled: !serverStatus,
    error: errors.unit
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, isVisible('paramOptions') && /*#__PURE__*/React.createElement(SearchableDropdown, {
    label: getLabel('paramOptions', currentConfig.paramLabel),
    options: currentConfig.paramOptions,
    value: formData.watt,
    onChange: function onChange(val) {
      return handleChange('watt', val);
    },
    disabled: !serverStatus,
    error: errors.watt
  }), isVisible('tolerances') && /*#__PURE__*/React.createElement(SearchableDropdown, {
    label: getLabel('tolerances', 'تولرانس'),
    options: currentConfig.tolerances || [],
    value: formData.tol,
    onChange: function onChange(val) {
      return handleChange('tol', val);
    },
    disabled: !serverStatus,
    error: errors.tol
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, isVisible('packages') && /*#__PURE__*/React.createElement(SearchableDropdown, {
    label: getLabel('packages', 'پکیج (Package)'),
    options: currentConfig.packages,
    value: formData.pkg,
    onChange: function onChange(val) {
      return handleChange('pkg', val);
    },
    disabled: !serverStatus,
    error: errors.pkg
  }), isVisible('techs') && /*#__PURE__*/React.createElement(SearchableDropdown, {
    label: getLabel('techs', 'تکنولوژی/نوع دقیق'),
    options: currentConfig.techs,
    value: formData.tech,
    onChange: function onChange(val) {
      return handleChange('tech', val);
    },
    disabled: !serverStatus,
    error: errors.tech
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-3 mt-3"
  }, DYNAMIC_FIELDS_MAP.filter(function (f) {
    return f.key.startsWith('list');
  }).map(function (field) {
    var _currentConfig$fields;
    var fConfig = (_currentConfig$fields = currentConfig.fields) === null || _currentConfig$fields === void 0 ? void 0 : _currentConfig$fields[field.key];
    if ((fConfig === null || fConfig === void 0 ? void 0 : fConfig.visible) === false) return null;
    var options = currentConfig[field.key] || [];
    var label = getLabel(field.key, field.label);
    return /*#__PURE__*/React.createElement(NexusSelect, {
      key: field.key,
      label: label,
      value: formData[field.stateKey],
      options: options,
      onChange: function onChange(e) {
        return handleChange(field.stateKey, e.target.value);
      },
      disabled: !serverStatus,
      error: errors[field.stateKey]
    });
  })), /*#__PURE__*/React.createElement("label", {
    className: "block text-xs text-gray-400"
  }, "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0642\u0637\u0639\u0647 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)", /*#__PURE__*/React.createElement("textarea", {
    "aria-label": "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0642\u0637\u0639\u0647",
    className: "nexus-input w-full px-3 py-2 mt-1 text-sm",
    rows: "2",
    maxLength: "5000",
    value: formData.part_description || '',
    onChange: function onChange(e) {
      return handleChange('part_description', e.target.value);
    },
    disabled: !serverStatus
  })), /*#__PURE__*/React.createElement("div", {
    className: "h-px bg-white/5 my-2"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u062A\u0639\u062F\u0627\u062F *",
    type: "number",
    value: formData.qty,
    onChange: function onChange(e) {
      return handleChange('qty', e.target.value);
    },
    onKeyPress: preventNonNumeric,
    className: "flex-1",
    disabled: !serverStatus,
    error: errors.qty
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 relative"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u062D\u062F\u0627\u0642\u0644 *",
    type: "number",
    value: formData.min_qty,
    onChange: function onChange(e) {
      return handleChange('min_qty', e.target.value);
    },
    onKeyPress: preventNonNumeric,
    disabled: !serverStatus,
    error: errors.min_qty
  }), /*#__PURE__*/React.createElement("span", {
    className: "absolute left-0 top-0"
  }, /*#__PURE__*/React.createElement(window.MinimumStockGuide, null)))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0642\u06CC\u0645\u062A \u0642\u0637\u0639\u0647 *",
    value: formData.price_toman,
    onChange: function onChange(e) {
      return handleChange('price_toman', e.target.value);
    },
    disabled: !serverStatus,
    error: errors.price_toman,
    className: "flex-1"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0642\u06CC\u0645\u062A \u062F\u0644\u0627\u0631 (\u062A\u0648\u0645\u0627\u0646) *",
    value: formData.usd_rate,
    onChange: function onChange(e) {
      return handleChange('usd_rate', e.target.value);
    },
    disabled: !serverStatus,
    error: errors.usd_rate,
    className: "flex-1"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement(NexusSelect, {
    label: getLabel('location', 'آدرس نگهداری'),
    value: formData.location,
    onChange: function onChange(e) {
      return handleChange('location', e.target.value);
    },
    options: locationOptions,
    disabled: !serverStatus,
    error: errors.location,
    className: "flex-1"
  }), /*#__PURE__*/React.createElement(NexusSelect, {
    label: "\u0646\u0627\u0645 \u0641\u0631\u0648\u0634\u0646\u062F\u0647 *",
    value: formData.vendor_name,
    onChange: function onChange(e) {
      return handleChange('vendor_name', e.target.value);
    },
    options: vendorOptions,
    disabled: !serverStatus,
    error: errors.vendor_name,
    className: "flex-1"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3 items-end"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement(PersianDatePicker, {
    label: "\u062A\u0627\u0631\u06CC\u062E \u062E\u0631\u06CC\u062F/\u0641\u0627\u06A9\u062A\u0648\u0631",
    value: formData.date,
    onChange: function onChange(date) {
      return handleChange('date', date);
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0634\u0645\u0627\u0631\u0647 \u0641\u0627\u06A9\u062A\u0648\u0631",
    value: formData.invoice_number,
    onChange: function onChange(e) {
      return handleChange('invoice_number', e.target.value);
    },
    disabled: !serverStatus,
    placeholder: "\u0645\u062B\u0644\u0627\u064B \u06F1\u06F2\u06F3\u06F4\u06F5"
  }))), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u067E\u0631\u0648\u0698\u0647 / \u062F\u0644\u06CC\u0644 \u062E\u0631\u06CC\u062F",
    value: formData.reason,
    onChange: function onChange(e) {
      return handleChange('reason', e.target.value);
    },
    disabled: !serverStatus
  }), /*#__PURE__*/React.createElement("div", {
    className: "bg-white/5 p-3 rounded-xl border border-white/5"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-nexus-accent text-xs mb-2 block font-bold"
  }, "\u0644\u06CC\u0646\u06A9\u200C\u0647\u0627\u06CC \u062E\u0631\u06CC\u062F (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC - \u062D\u062F\u0627\u06A9\u062B\u0631 \u06F5 \u0645\u0648\u0631\u062F)"), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2 mb-2"
  }, /*#__PURE__*/React.createElement("input", {
    className: "nexus-input flex-1 px-3 py-2 text-xs ltr placeholder-gray-600",
    placeholder: "https://...",
    value: linkInput,
    onChange: function onChange(e) {
      return setLinkInput(e.target.value);
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: handleAddLink,
    className: "bg-nexus-primary hover:bg-indigo-600 text-white p-2 rounded-lg transition disabled:opacity-50",
    disabled: formData.purchase_links.length >= 5
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "plus",
    className: "w-4 h-4"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5"
  }, formData.purchase_links.map(function (link, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      className: "flex items-center justify-between bg-black/20 p-2 rounded-lg text-xs group"
    }, /*#__PURE__*/React.createElement("a", {
      href: link,
      target: "_blank",
      className: "text-blue-400 truncate max-w-[200px] hover:underline",
      rel: "noreferrer"
    }, link), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleRemoveLink(idx);
      },
      className: "text-gray-500 hover:text-red-400 transition"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "x",
      className: "w-3.5 h-3.5"
    })));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 pt-4 border-t border-white/5"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: handleSubmit,
    disabled: !serverStatus,
    className: "w-full h-11 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ".concat(formData.id ? 'bg-gradient-to-r from-orange-500 to-amber-600' : 'bg-gradient-to-r from-nexus-primary to-purple-600', " disabled:opacity-50")
  }, serverStatus ? formData.id ? 'ذخیره تغییرات' : 'ذخیره در انبار' : 'سرور قطع است'))))))));
};
window.EntryPage = EntryPage;
