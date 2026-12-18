// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/projects/list.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
// ====================================================================================================
// نسخه: 0.29
// فایل: projects/list.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// نمای «لیست پروژه‌ها» (کارت‌ها، جستجو، مودال ایجاد پروژه) از صفحهٔ پروژه‌ها.
// این بخش از «projects/page.js» جدا شده و یک تابع خالص از شیء logic است؛
// هیچ خطی از منطق یا JSX تغییر نکرده، فقط محل تعریف جابه‌جا شده است.
// ====================================================================================================

window.renderProjectsList = function (logic) {
  var UsdRateLine = window.UsdRateLine;
  var view = logic.view,
    setView = logic.setView,
    usdDisplay = logic.usdDisplay,
    manualUsd = logic.manualUsd,
    searchTerm = logic.searchTerm,
    setSearchTerm = logic.setSearchTerm,
    liveUsdRate = logic.liveUsdRate,
    isModalOpen = logic.isModalOpen,
    setIsModalOpen = logic.setIsModalOpen,
    projectForm = logic.projectForm,
    setProjectForm = logic.setProjectForm,
    activeProject = logic.activeProject,
    bomItems = logic.bomItems,
    setBomItems = logic.setBomItems,
    extraCosts = logic.extraCosts,
    setExtraCosts = logic.setExtraCosts,
    searchInventory = logic.searchInventory,
    setSearchInventory = logic.setSearchInventory,
    isSaving = logic.isSaving,
    productionCount = logic.productionCount,
    setProductionCount = logic.setProductionCount,
    shortageData = logic.shortageData,
    setShortageData = logic.setShortageData,
    isDeducting = logic.isDeducting,
    conversionRate = logic.conversionRate,
    setConversionRate = logic.setConversionRate,
    partProfit = logic.partProfit,
    setPartProfit = logic.setPartProfit,
    draggedIndex = logic.draggedIndex,
    onDragStart = logic.onDragStart,
    onDragOver = logic.onDragOver,
    onDrop = logic.onDrop,
    SpecBadges = logic.SpecBadges,
    handlePrintBOM = logic.handlePrintBOM,
    handleOpenBOM = logic.handleOpenBOM,
    handleSaveProject = logic.handleSaveProject,
    handleDeleteProject = logic.handleDeleteProject,
    handleDuplicateProject = logic.handleDuplicateProject,
    saveBOMDetails = logic.saveBOMDetails,
    addPartToBOM = logic.addPartToBOM,
    updateBOMQty = logic.updateBOMQty,
    removeBOMItem = logic.removeBOMItem,
    addExtraCost = logic.addExtraCost,
    updateExtraCost = logic.updateExtraCost,
    handleDeduct = logic.handleDeduct,
    totals = logic.totals,
    filteredInventory = logic.filteredInventory,
    filteredProjects = logic.filteredProjects,
    toShamsi = logic.toShamsi;
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-8 pb-20 overflow-y-auto custom-scroll text-right ".concat((!manualUsd.selection || manualUsd.selection.kind === 'site') && (manualUsd.selection ? manualUsd.selection.status : usdDisplay.status) === 'offline' ? 'usd-warning-background' : ''),
    dir: "rtl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col md:flex-row items-center justify-between mb-8 gap-4 pb-6 border-b border-white/5"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-3xl font-black text-white tracking-tight flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "briefcase",
    className: "w-8 h-8 text-nexus-primary"
  }), "\u067E\u0631\u0648\u0698\u0647 \u0647\u0627 \u0648 \u0644\u06CC\u0633\u062A BOM", /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "projects",
    label: "\u067E\u0631\u0648\u0698\u0647\u200C\u0647\u0627"
  })), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-sm mt-1"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u062A\u0648\u0644\u06CC\u062F \u0648 \u0622\u0646\u0627\u0644\u06CC\u0632 \u0647\u0632\u06CC\u0646\u0647 \u062F\u0631 \u0633\u06CC\u0633\u062A\u0645 H&Y \u2014 \u0646\u0631\u062E \u062F\u0644\u0627\u0631:", ' ', /*#__PURE__*/React.createElement(UsdRateLine, {
    price: usdDisplay.price,
    status: usdDisplay.status,
    loading: usdDisplay.status === 'fetching',
    updatedAt: usdDisplay.updatedAt,
    errorCode: usdDisplay.errorCode,
    onEdit: manualUsd.edit,
    manual: manualUsd.manual,
    selection: manualUsd.selection
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative w-64"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search",
    className: "absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
  }), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "\u062C\u0633\u062A\u062C\u0648\u06CC \u067E\u0631\u0648\u0698\u0647...",
    className: "w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:border-nexus-primary outline-none",
    value: searchTerm,
    onChange: function onChange(e) {
      return setSearchTerm(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("button", {
    className: "bg-nexus-primary hover:bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2",
    onClick: function onClick() {
      setProjectForm({
        id: null,
        name: '',
        description: ''
      });
      setIsModalOpen(true);
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "plus",
    className: "w-5 h-5"
  }), " \u067E\u0631\u0648\u0698\u0647 \u062C\u062F\u06CC\u062F"), /*#__PURE__*/React.createElement(window.ProjectsBomImport, {
    loadProjects: logic.loadProjects,
    handleOpenBOM: handleOpenBOM
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
  }, filteredProjects.map(function (p) {
    var hasBOM = (p.bom_count || 0) > 0;
    var usdBase = parseFloat(p.total_price_usd || 0);
    var cRate = parseFloat(p.conversion_rate || 0);
    var pProfit = parseFloat(p.part_profit || 0);
    var baseToman = usdBase * liveUsdRate;
    var finalPriceToman = baseToman * (1 + cRate / 100) * (1 + pProfit / 100);
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      onClick: function onClick() {
        return handleOpenBOM(p);
      },
      className: "glass-panel p-5 rounded-[2rem] border border-white/5 hover:border-nexus-primary/40 transition-all group flex flex-col h-[280px] shadow-xl overflow-hidden relative cursor-pointer"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-0 right-0 w-40 h-40 bg-nexus-primary/5 blur-3xl -z-10 group-hover:bg-nexus-primary/10 transition-all"
    }), /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start mb-3 relative z-10"
    }, /*#__PURE__*/React.createElement("h3", {
      className: "text-lg font-black text-white truncate pl-2"
    }, p.name), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-xl p-1 backdrop-blur-md absolute left-0 top-0"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        return handleDuplicateProject(e, p.id);
      },
      title: "\u06A9\u067E\u06CC",
      className: "p-1.5 rounded-lg text-amber-400 hover:bg-amber-500 hover:text-white transition-all"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "copy",
      className: "w-4 h-4"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        e.stopPropagation();
        setProjectForm(p);
        setIsModalOpen(true);
      },
      title: "\u0648\u06CC\u0631\u0627\u06CC\u0634",
      className: "p-1.5 rounded-lg text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "edit-3",
      className: "w-4 h-4"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        return handleDeleteProject(e, p.id);
      },
      title: "\u062D\u0630\u0641",
      className: "p-1.5 rounded-lg text-red-400 hover:bg-red-500 hover:text-white transition-all"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-4 h-4"
    })))), /*#__PURE__*/React.createElement("p", {
      className: "text-gray-400 text-[11px] leading-relaxed line-clamp-2 mb-4 h-8"
    }, p.description || 'توضیحات ثبت نشده...'), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 mb-auto"
    }, /*#__PURE__*/React.createElement("div", {
      className: "px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 flex items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "layers",
      className: "w-3 h-3 text-indigo-400"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-300 font-bold"
    }, p.total_parts_count || 0, " ", /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500 font-normal"
    }, "\u0642\u0637\u0639\u0647"))), /*#__PURE__*/React.createElement("div", {
      className: "px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 flex items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "list",
      className: "w-3 h-3 text-blue-400"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-300 font-bold"
    }, p.bom_count || 0, " ", /*#__PURE__*/React.createElement("span", {
      className: "text-gray-500 font-normal"
    }, "\u062A\u0646\u0648\u0639")))), /*#__PURE__*/React.createElement("div", {
      className: "pt-4 border-t border-white/5 mt-2 flex justify-between items-end relative z-10"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-gray-500 font-bold"
    }, "\u0622\u062E\u0631\u06CC\u0646 \u062A\u063A\u06CC\u06CC\u0631:"), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-400 font-mono bg-white/5 px-2 py-0.5 rounded-md border border-white/5"
    }, toShamsi ? toShamsi(p.last_modified) : p.last_modified)), hasBOM ? /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-end"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-baseline gap-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xl font-black text-emerald-400 tracking-tight"
    }, Math.round(finalPriceToman).toLocaleString()), /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-emerald-500/70 font-bold"
    }, "\u062A\u0648\u0645\u0627\u0646")), /*#__PURE__*/React.createElement("div", {
      className: "text-[9px] text-gray-500 font-mono mt-0.5"
    }, "(Base: $", usdBase.toFixed(2), ")")) : /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1 py-1 px-2 rounded-lg bg-amber-500/10 border border-amber-500/10"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-amber-500 font-bold"
    }, "BOM \u062E\u0627\u0644\u06CC"), /*#__PURE__*/React.createElement("i", {
      "data-lucide": "alert-circle",
      className: "w-3 h-3 text-amber-500"
    }))));
  })), isModalOpen && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-white/10 p-8 rounded-[2.5rem] max-w-md w-full shadow-2xl bg-[#0f172a]/95 text-right animate-scale-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-2xl font-black text-white mb-8 flex items-center gap-3"
  }, projectForm.id ? /*#__PURE__*/React.createElement("i", {
    "data-lucide": "edit-3",
    className: "text-blue-400"
  }) : /*#__PURE__*/React.createElement("i", {
    "data-lucide": "folder-plus",
    className: "text-emerald-400"
  }), projectForm.id ? 'ویرایش پروژه' : 'پروژه جدید'), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs font-bold text-gray-400 mr-2"
  }, "\u0646\u0627\u0645 \u067E\u0631\u0648\u0698\u0647 *"), /*#__PURE__*/React.createElement("input", {
    className: "w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:border-nexus-primary",
    value: projectForm.name,
    onChange: function onChange(e) {
      return setProjectForm(_objectSpread(_objectSpread({}, projectForm), {}, {
        name: e.target.value
      }));
    },
    placeholder: "\u0646\u0627\u0645 \u0645\u062F\u0644 \u06CC\u0627 \u0646\u0627\u0645 \u0645\u0634\u062A\u0631\u06CC..."
  })), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs font-bold text-gray-400 mr-2"
  }, "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A"), /*#__PURE__*/React.createElement("textarea", {
    className: "w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white text-sm min-h-[120px] resize-none outline-none focus:border-nexus-primary",
    value: projectForm.description,
    onChange: function onChange(e) {
      return setProjectForm(_objectSpread(_objectSpread({}, projectForm), {}, {
        description: e.target.value
      }));
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-4 pt-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setIsModalOpen(false);
    },
    className: "flex-1 py-4 rounded-2xl bg-white/5 text-gray-300 font-bold hover:bg-white/10 transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: handleSaveProject,
    className: "flex-[2] py-4 rounded-2xl bg-nexus-primary text-white font-black shadow-lg hover:bg-indigo-600 transition"
  }, "\u0630\u062E\u06CC\u0631\u0647 \u0646\u0647\u0627\u06CC\u06CC"))))));
};
