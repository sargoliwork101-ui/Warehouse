// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/inventory/page.jsx
"use strict";

function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// ====================================================================================================
// نسخه: 0.113
// فایل: inventory/page.jsx
// تهیه کننده: ------
//
// توضیحات کلی ماژول ظاهر:
// این فایل مسئول نمایش داشبورد تحلیلی است و هیچ منطق مستقلی ندارد.
// تمام داده‌ها (آمار، لیست کسری، تنظیمات) از هوک `useInventoryLogic` دریافت می‌شوند.
// ====================================================================================================

// اطمینان از دسترسی به React
var React = window.React;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت کارت KPI]
// کامپوننت نمایشی برای کارت‌های بالای داشبورد
// ----------------------------------------------------------------------------------------------------
var KPICard = function KPICard(_ref) {
  var title = _ref.title,
    value = _ref.value,
    subtitle = _ref.subtitle,
    icon = _ref.icon,
    color = _ref.color,
    _ref$delay = _ref.delay,
    delay = _ref$delay === void 0 ? 0 : _ref$delay;
  return /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-5 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-500 animate-scale-in border border-white/5 hover:border-".concat(color, "-500/30"),
    style: {
      animationDelay: "".concat(delay, "ms")
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute -top-4 -right-4 w-24 h-24 bg-".concat(color, "-500/10 rounded-full blur-2xl group-hover:bg-").concat(color, "-500/20 transition-all duration-700")
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 flex justify-between items-start"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-[11px] font-bold uppercase tracking-wider mb-1"
  }, title), /*#__PURE__*/React.createElement("h3", {
    className: "text-2xl font-black text-white tracking-tight ltr font-mono"
  }, value), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-gray-500 mt-2 truncate max-w-[140px]"
  }, subtitle)), /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-xl bg-gradient-to-br from-".concat(color, "-500/20 to-transparent flex items-center justify-center text-").concat(color, "-400 shadow-lg")
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": icon,
    className: "w-5 h-5"
  }))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت لینک‌های خرید]
// ----------------------------------------------------------------------------------------------------
var PurchaseLinks = function PurchaseLinks(_ref2) {
  var links = _ref2.links;
  if (!links || links.length === 0) return /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-gray-600"
  }, "-");
  return /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-1 items-end"
  }, links.map(function (link, idx) {
    return /*#__PURE__*/React.createElement("a", {
      key: idx,
      href: link,
      target: "_blank",
      rel: "noreferrer",
      className: "text-[10px] bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white px-2 py-1 rounded transition border border-blue-500/20 flex items-center gap-1 max-w-[120px] truncate",
      title: link
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "external-link",
      className: "w-3 h-3 flex-shrink-0"
    }), /*#__PURE__*/React.createElement("span", null, "\u0644\u06CC\u0646\u06A9 ", idx + 1));
  }));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی صفحه موجودی]
// ----------------------------------------------------------------------------------------------------
var InventoryPage = function InventoryPage() {
  // اتصال به هوک منطق
  var _window$useInventoryL = window.useInventoryLogic(),
    stats = _window$useInventoryL.stats,
    config = _window$useInventoryL.config,
    loading = _window$useInventoryL.loading,
    usdLoading = _window$useInventoryL.usdLoading,
    manualUsd = _window$useInventoryL.manualUsd,
    activeTab = _window$useInventoryL.activeTab,
    setActiveTab = _window$useInventoryL.setActiveTab,
    loadStats = _window$useInventoryL.loadStats,
    handlePrintShortages = _window$useInventoryL.handlePrintShortages,
    totalItems = _window$useInventoryL.totalItems,
    totalQty = _window$useInventoryL.totalQty,
    totalCategories = _window$useInventoryL.totalCategories,
    healthScore = _window$useInventoryL.healthScore,
    maxCategoryVal = _window$useInventoryL.maxCategoryVal,
    topCategory = _window$useInventoryL.topCategory,
    avgPrice = _window$useInventoryL.avgPrice,
    usdPrice = _window$useInventoryL.usdPrice,
    usdDate = _window$useInventoryL.usdDate,
    usdStatus = _window$useInventoryL.usdStatus,
    usdUpdatedAt = _window$useInventoryL.usdUpdatedAt,
    usdErrorCode = _window$useInventoryL.usdErrorCode,
    helpers = _window$useInventoryL.helpers;
  var formatDecimal = helpers.formatDecimal,
    formatInteger = helpers.formatInteger,
    getPartCodeInv = helpers.getPartCodeInv,
    toShamsi = helpers.toShamsi;
  var UsdRateLine = window.UsdRateLine;

  // ------------------------------------------------------------------------------------------------
  // [تگ: حالت بارگذاری اولیه]
  // هدر صفحه همیشه بالا می‌آید: اگر نرخ ذخیره‌شده‌ای در مرورگر باشد همان عدد نمایش داده می‌شود
  // و کنارش نشان «در حال دریافت» (دایرهٔ گردان سبز) می‌چرخد تا کاربر بداند قیمت در چه وضعیتی است.
  // ------------------------------------------------------------------------------------------------
  if (!stats) {
    return /*#__PURE__*/React.createElement("div", {
      className: "flex-1 p-6 overflow-y-auto custom-scroll h-full ".concat((!manualUsd.selection || manualUsd.selection.kind === 'site') && !usdLoading && (manualUsd.selection ? manualUsd.selection.status : usdStatus) !== 'online' ? 'usd-warning-background' : '')
    }, /*#__PURE__*/React.createElement("header", {
      className: "mb-8"
    }, /*#__PURE__*/React.createElement("h2", {
      className: "text-3xl font-black text-white tracking-tight flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "bar-chart-2",
      className: "w-8 h-8 text-nexus-primary"
    }), "\u062F\u0627\u0634\u0628\u0648\u0631\u062F \u062A\u062D\u0644\u06CC\u0644 \u0633\u0631\u0645\u0627\u06CC\u0647", /*#__PURE__*/React.createElement(window.GuideHelp, {
      section: "inventory",
      label: "\u0645\u0648\u062C\u0648\u062F\u06CC \u0648 \u0622\u0645\u0627\u0631"
    })), /*#__PURE__*/React.createElement("p", {
      className: "text-gray-400 text-xs mt-1 font-medium"
    }, "\u0646\u0631\u062E \u062F\u0644\u0627\u0631 (", usdDate ? toShamsi(usdDate) : 'نامشخص', "):", ' ', /*#__PURE__*/React.createElement(UsdRateLine, {
      price: usdPrice,
      status: usdStatus,
      loading: usdLoading,
      updatedAt: usdUpdatedAt,
      errorCode: usdErrorCode,
      onEdit: manualUsd.edit,
      manual: manualUsd.manual,
      selection: manualUsd.selection
    }))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-center justify-center gap-4 py-16"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-16 h-16 relative"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute inset-0 border-4 border-nexus-primary/30 rounded-full"
    }), /*#__PURE__*/React.createElement("div", {
      className: "absolute inset-0 border-4 border-nexus-primary border-t-transparent rounded-full animate-spin"
    })), /*#__PURE__*/React.createElement("p", {
      className: "text-gray-400 font-bold animate-pulse text-sm"
    }, "\u062F\u0631 \u062D\u0627\u0644 \u0622\u0646\u0627\u0644\u06CC\u0632 \u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u0627\u0646\u0628\u0627\u0631...")));
  }

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری]
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6 overflow-y-auto custom-scroll h-full ".concat((!manualUsd.selection || manualUsd.selection.kind === 'site') && !usdLoading && (manualUsd.selection ? manualUsd.selection.status : usdStatus) !== 'online' ? 'usd-warning-background' : '')
  }, /*#__PURE__*/React.createElement("header", {
    className: "mb-8 flex flex-col md:flex-row justify-between items-end md:items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-3xl font-black text-white tracking-tight flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "bar-chart-2",
    className: "w-8 h-8 text-nexus-primary"
  }), "\u062F\u0627\u0634\u0628\u0648\u0631\u062F \u062A\u062D\u0644\u06CC\u0644 \u0633\u0631\u0645\u0627\u06CC\u0647", /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "inventory",
    label: "\u0645\u0648\u062C\u0648\u062F\u06CC \u0648 \u0622\u0645\u0627\u0631"
  })), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-xs mt-1 font-medium"
  }, "\u0646\u0631\u062E \u062F\u0644\u0627\u0631 (", usdDate ? toShamsi(usdDate) : 'نامشخص', "):", ' ', /*#__PURE__*/React.createElement(UsdRateLine, {
    price: usdPrice,
    status: usdStatus,
    loading: usdLoading,
    updatedAt: usdUpdatedAt,
    errorCode: usdErrorCode,
    onEdit: manualUsd.edit,
    manual: manualUsd.manual,
    selection: manualUsd.selection
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex bg-slate-900/50 p-1 rounded-xl border border-white/5"
  }, ['overview', 'categories', 'shortages'].map(function (tab) {
    return /*#__PURE__*/React.createElement("button", {
      key: tab,
      onClick: function onClick() {
        return setActiveTab(tab);
      },
      className: "px-4 py-2 rounded-lg text-xs font-bold transition-all ".concat(activeTab === tab ? 'bg-nexus-primary text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5')
    }, {
      'overview': 'نمای کلی',
      'categories': 'دسته‌بندی‌ها',
      'shortages': 'کسری و سفارش'
    }[tab]);
  }), /*#__PURE__*/React.createElement("button", {
    onClick: loadStats,
    className: "px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition ml-1",
    title: "\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "refresh-cw",
    className: "w-4 h-4"
  })))), activeTab === 'overview' && /*#__PURE__*/React.createElement("div", {
    className: "space-y-6 animate-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
  }, /*#__PURE__*/React.createElement(KPICard, {
    title: "\u0627\u0631\u0632\u0634 \u06A9\u0644 \u0627\u0646\u0628\u0627\u0631 (\u062A\u0648\u0645\u0627\u0646)",
    value: formatDecimal(stats.total_value_toman),
    subtitle: "\u0645\u062D\u0627\u0633\u0628\u0647 \u0628\u0627 \u0646\u0631\u062E \u0631\u0648\u0632",
    icon: "wallet",
    color: "blue",
    delay: 0
  }), /*#__PURE__*/React.createElement(KPICard, {
    title: "\u0627\u0631\u0632\u0634 \u062F\u0644\u0627\u0631\u06CC \u06A9\u0644 \u0627\u0646\u0628\u0627\u0631",
    value: "$".concat(formatDecimal(stats.total_value_usd_live)),
    subtitle: "\u0645\u062C\u0645\u0648\u0639 \u0627\u0631\u0632\u0634 \u062F\u0644\u0627\u0631\u06CC \u0642\u0637\u0639\u0627\u062A",
    icon: "globe",
    color: "emerald",
    delay: 100
  }), /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-4 rounded-2xl relative overflow-hidden border border-white/5 hover:border-purple-500/30 transition-all duration-500 animate-scale-in",
    style: {
      animationDelay: '200ms'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute -top-4 -right-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 flex flex-col h-full justify-between"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-3"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-[11px] font-bold uppercase tracking-wider"
  }, "\u0648\u0636\u0639\u06CC\u062A \u0645\u0648\u062C\u0648\u062F\u06CC"), /*#__PURE__*/React.createElement("i", {
    "data-lucide": "layers",
    className: "w-5 h-5 text-purple-400"
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-2 text-center divide-x divide-x-reverse divide-white/10"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-purple-300 block mb-1"
  }, "\u062A\u0646\u0648\u0639"), /*#__PURE__*/React.createElement("span", {
    className: "text-lg font-black text-white ltr font-mono"
  }, totalItems)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-purple-300 block mb-1"
  }, "\u062F\u0633\u062A\u0647\u200C\u0647\u0627"), /*#__PURE__*/React.createElement("span", {
    className: "text-lg font-black text-white ltr font-mono"
  }, totalCategories)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-blue-300 block mb-1"
  }, "\u062A\u0639\u062F\u0627\u062F \u06A9\u0644"), /*#__PURE__*/React.createElement("span", {
    className: "text-lg font-black text-white ltr font-mono"
  }, formatInteger(totalQty)))))), /*#__PURE__*/React.createElement(KPICard, {
    title: "\u0627\u0645\u062A\u06CC\u0627\u0632 \u0633\u0644\u0627\u0645\u062A \u0627\u0646\u0628\u0627\u0631",
    value: "".concat(healthScore, "%"),
    subtitle: "".concat(stats.shortages.length, " \u0642\u0644\u0645 \u06A9\u0633\u0631\u06CC \u0645\u0648\u062C\u0648\u062F\u06CC"),
    icon: "activity",
    color: healthScore > 80 ? "emerald" : healthScore > 50 ? "orange" : "rose",
    delay: 300
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-3 gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-6 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "bar-chart-horizontal",
    className: "w-5 h-5 text-nexus-accent"
  }), "\u062A\u0631\u06A9\u06CC\u0628 \u0633\u0631\u0645\u0627\u06CC\u0647"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, Object.entries(stats.categories).sort(function (_ref3, _ref4) {
    var _ref5 = _slicedToArray(_ref3, 2),
      a = _ref5[1];
    var _ref6 = _slicedToArray(_ref4, 2),
      b = _ref6[1];
    return b.value - a.value;
  }).slice(0, 7).map(function (_ref7, idx) {
    var _ref8 = _slicedToArray(_ref7, 2),
      name = _ref8[0],
      data = _ref8[1];
    return /*#__PURE__*/React.createElement("div", {
      key: name,
      className: "flex items-center gap-4 group"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-24 text-left"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold text-gray-300 block truncate",
      title: name
    }, name)), /*#__PURE__*/React.createElement("div", {
      className: "flex-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-8 bg-slate-800/50 rounded-lg overflow-hidden relative flex items-center px-3 border border-white/5 group-hover:border-white/10 transition"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute left-0 top-0 h-full bg-gradient-to-r from-nexus-primary/40 to-nexus-primary/60 rounded-r-lg transition-all duration-1000 ease-out",
      style: {
        width: "".concat(data.value / maxCategoryVal * 100, "%")
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "relative z-10 text-xs font-mono font-bold text-white ltr"
    }, formatDecimal(data.value), " T"))), /*#__PURE__*/React.createElement("div", {
      className: "w-16 text-right"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400 font-mono"
    }, formatInteger(data.count))));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-2"
  }, "\u062E\u0644\u0627\u0635\u0647 \u0648\u0636\u0639\u06CC\u062A"), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-800/50 p-4 rounded-xl border border-white/5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-gray-400 text-xs mb-1"
  }, "\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646 \u0627\u0631\u0632\u0634 \u0647\u0631 \u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("div", {
    className: "text-xl font-bold text-white ltr font-mono"
  }, formatDecimal(avgPrice), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-gray-500"
  }, "Toman"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-800/50 p-4 rounded-xl border border-white/5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-gray-400 text-xs mb-1"
  }, "\u0627\u0631\u0632\u0634\u0645\u0646\u062F\u062A\u0631\u06CC\u0646 \u06AF\u0631\u0648\u0647"), /*#__PURE__*/React.createElement("div", {
    className: "text-xl font-bold text-nexus-accent truncate",
    title: topCategory
  }, topCategory), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-gray-500 mt-1"
  }, "\u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0633\u0647\u0645 \u0627\u0632 \u0646\u0642\u062F\u06CC\u0646\u06AF\u06CC")), stats.shortages.length > 0 && /*#__PURE__*/React.createElement("div", {
    onClick: function onClick() {
      return setActiveTab('shortages');
    },
    className: "bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 mt-auto animate-pulse-slow cursor-pointer hover:bg-rose-500/20 transition group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-rose-400 font-bold mb-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "alert-octagon",
    className: "w-5 h-5 group-hover:scale-110 transition-transform"
  }), /*#__PURE__*/React.createElement("span", null, "\u0647\u0634\u062F\u0627\u0631 \u06A9\u0633\u0631\u06CC (\u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F)")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-rose-300 leading-relaxed"
  }, "\u062A\u0639\u062F\u0627\u062F ", /*#__PURE__*/React.createElement("b", null, stats.shortages.length), " \u0631\u062F\u06CC\u0641 \u06A9\u0627\u0644\u0627 \u0646\u06CC\u0627\u0632\u0645\u0646\u062F \u0634\u0627\u0631\u0698 \u0641\u0648\u0631\u06CC \u0647\u0633\u062A\u0646\u062F."))))), activeTab === 'categories' && /*#__PURE__*/React.createElement("div", {
    className: "glass-panel p-6 rounded-2xl border border-white/5 animate-in"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-6"
  }, "\u062C\u0632\u0626\u06CC\u0627\u062A \u06A9\u0627\u0645\u0644 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC\u200C\u0647\u0627"), /*#__PURE__*/React.createElement("div", {
    className: "overflow-x-auto"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-sm text-right"
  }, /*#__PURE__*/React.createElement("thead", {
    className: "text-xs text-gray-400 bg-white/5 uppercase font-bold"
  }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 rounded-r-lg"
  }, "\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-center"
  }, "\u062A\u0639\u062F\u0627\u062F \u06A9\u0644"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-center"
  }, "\u0627\u0631\u0632\u0634 \u06A9\u0644 (\u062A\u0648\u0645\u0627\u0646)"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-center"
  }, "\u062F\u0631\u0635\u062F \u0627\u0632 \u0633\u0631\u0645\u0627\u06CC\u0647"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 rounded-l-lg"
  }, "\u0648\u0636\u0639\u06CC\u062A"))), /*#__PURE__*/React.createElement("tbody", {
    className: "divide-y divide-white/5"
  }, Object.entries(stats.categories).sort(function (_ref9, _ref0) {
    var _ref1 = _slicedToArray(_ref9, 2),
      a = _ref1[1];
    var _ref10 = _slicedToArray(_ref0, 2),
      b = _ref10[1];
    return b.value - a.value;
  }).map(function (_ref11) {
    var _ref12 = _slicedToArray(_ref11, 2),
      name = _ref12[0],
      data = _ref12[1];
    var percentage = (data.value / stats.total_value_toman * 100).toFixed(2);
    return /*#__PURE__*/React.createElement("tr", {
      key: name,
      className: "hover:bg-white/5 transition"
    }, /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-4 font-bold text-white flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-2 h-8 bg-nexus-primary rounded-full"
    }), name), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-4 text-center font-mono text-gray-300"
    }, formatInteger(data.count)), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-4 text-center font-mono text-emerald-400 font-bold"
    }, formatDecimal(data.value)), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs w-10 text-left font-mono"
    }, percentage, "%"), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-full bg-nexus-primary",
      style: {
        width: "".concat(percentage, "%")
      }
    })))), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-4 text-center"
    }, /*#__PURE__*/React.createElement("span", {
      className: "px-2 py-1 bg-white/5 rounded text-xs text-gray-400"
    }, "\u0641\u0639\u0627\u0644")));
  }))))), activeTab === 'shortages' && /*#__PURE__*/React.createElement("div", {
    className: "animate-in"
  }, stats.shortages.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center h-96 glass-panel rounded-2xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-4"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "check-circle-2",
    className: "w-10 h-10"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-white"
  }, "\u0648\u0636\u0639\u06CC\u062A \u0639\u0627\u0644\u06CC!"), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 mt-2"
  }, "\u0647\u06CC\u0686 \u06A9\u0645\u0628\u0648\u062F \u0645\u0648\u062C\u0648\u062F\u06CC \u062F\u0631 \u0627\u0646\u0628\u0627\u0631 \u06AF\u0632\u0627\u0631\u0634 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.")) : /*#__PURE__*/React.createElement("div", {
    className: "glass-panel rounded-2xl border border-rose-500/20 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-rose-500/10 border-b border-rose-500/20 flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-bold text-white flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "alert-triangle",
    className: "w-5 h-5 text-rose-500"
  }), "\u0644\u06CC\u0633\u062A \u0633\u0641\u0627\u0631\u0634 \u062E\u0631\u06CC\u062F (\u0627\u0648\u0644\u0648\u06CC\u062A \u0628\u0627\u0644\u0627)"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-3 py-1 bg-rose-500 text-white text-xs font-bold rounded-full"
  }, stats.shortages.length, " \u0645\u0648\u0631\u062F"), /*#__PURE__*/React.createElement("button", {
    onClick: handlePrintShortages,
    className: "px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-2 shadow-lg"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "printer",
    className: "w-4 h-4"
  }), "\u067E\u0631\u06CC\u0646\u062A \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F"))), /*#__PURE__*/React.createElement("div", {
    className: "overflow-x-auto"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-sm"
  }, /*#__PURE__*/React.createElement("thead", {
    className: "text-xs text-gray-400 bg-black/20 uppercase"
  }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-right"
  }, "\u06A9\u062F \u0627\u062E\u062A\u0635\u0627\u0635\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-right"
  }, "\u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-right"
  }, "\u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-center"
  }, "\u0645\u0648\u062C\u0648\u062F\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-2"
  }, "\u0646\u0642\u0637\u0647 \u0633\u0641\u0627\u0631\u0634 ", /*#__PURE__*/React.createElement(window.MinimumStockGuide, null))), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-center"
  }, "\u0648\u0636\u0639\u06CC\u062A"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-right"
  }, "\u0641\u0631\u0648\u0634\u0646\u062F\u0647"), /*#__PURE__*/React.createElement("th", {
    className: "px-4 py-3 text-right"
  }, "\u062E\u0631\u06CC\u062F \u0622\u0646\u0644\u0627\u06CC\u0646"))), /*#__PURE__*/React.createElement("tbody", {
    className: "divide-y divide-white/5"
  }, stats.shortages.map(function (item, idx) {
    var criticalRatio = item.min > 0 ? item.qty / item.min : 0;
    // حالا item.id در دسترس است و کد به درستی تولید می‌شود
    var pCode = getPartCodeInv(item, config);
    return /*#__PURE__*/React.createElement("tr", {
      key: idx,
      className: "hover:bg-white/5 transition group"
    }, /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3 text-nexus-accent font-mono font-bold text-[10px] tracking-tighter"
    }, pCode), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col"
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-bold text-white ltr font-mono text-right"
    }, item.val), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-500"
    }, item.pkg || '-', " | ", item.type))), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3 text-xs text-gray-400"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-1"
    }, item.watt && /*#__PURE__*/React.createElement("span", {
      className: "bg-white/5 px-1 rounded"
    }, item.watt), item.tolerance && /*#__PURE__*/React.createElement("span", {
      className: "text-purple-400 font-bold bg-purple-500/5 px-1.5 rounded"
    }, item.tolerance), item.tech && /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500 block w-full truncate max-w-[100px]"
    }, item.tech))), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3 text-center font-bold text-rose-400 font-mono"
    }, formatInteger(item.qty)), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3 text-center text-gray-500 font-mono"
    }, item.min == null ? 'نامشخص' : formatInteger(item.min)), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden mx-auto"
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-full rounded-full ".concat(criticalRatio === 0 ? 'bg-rose-600' : 'bg-orange-500'),
      style: {
        width: "".concat(Math.min(criticalRatio * 100, 100), "%")
      }
    }))), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3 text-right text-xs text-blue-300 truncate max-w-[100px]"
    }, item.vendor || '-'), /*#__PURE__*/React.createElement("td", {
      className: "px-4 py-3 text-right"
    }, /*#__PURE__*/React.createElement(PurchaseLinks, {
      links: item.links
    })));
  })))))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.InventoryPage = InventoryPage;
