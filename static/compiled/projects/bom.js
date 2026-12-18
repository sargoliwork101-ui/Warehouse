// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/projects/bom.js
"use strict";

// ====================================================================================================
// نسخه: 0.113
// فایل: projects/bom.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// نمای «جزئیات پروژه / BOM Editor» از صفحهٔ پروژه‌ها.
// این بخش از «projects/page.js» جدا شده و یک تابع خالص از شیء logic است؛
// هیچ خطی از منطق یا JSX تغییر نکرده، فقط محل تعریف جابه‌جا شده است.
// ====================================================================================================

window.renderProjectsBOM = function (logic) {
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
    shortageInfo = logic.shortageInfo,
    finalQuantities = logic.finalQuantities,
    updateFinalQuantity = logic.updateFinalQuantity,
    handlePrintShortages = logic.handlePrintShortages,
    handleExportShortages = logic.handleExportShortages,
    isDeducting = logic.isDeducting,
    conversionRate = logic.conversionRate,
    setConversionRate = logic.setConversionRate,
    partProfit = logic.partProfit,
    setPartProfit = logic.setPartProfit,
    draggedIndex = logic.draggedIndex,
    _onDragStart = logic.onDragStart,
    _onDragOver = logic.onDragOver,
    _onDrop = logic.onDrop,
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
    className: "flex items-center justify-between mb-8 pb-6 border-b border-white/5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setView('list');
    },
    className: "p-3 rounded-2xl bg-white/5 text-gray-400 hover:text-white transition-all hover:bg-white/10"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "arrow-right",
    className: "w-6 h-6"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-black text-white"
  }, activeProject === null || activeProject === void 0 ? void 0 : activeProject.name), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-nexus-accent font-bold mt-1 tracking-widest uppercase italic"
  }, "BOM Editor Mode | H&Y System"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-gray-400 mt-1 font-medium"
  }, "\u0646\u0631\u062E \u062F\u0644\u0627\u0631:", ' ', /*#__PURE__*/React.createElement(UsdRateLine, {
    price: usdDisplay.price,
    status: usdDisplay.status,
    loading: usdDisplay.status === 'fetching',
    updatedAt: usdDisplay.updatedAt,
    errorCode: usdDisplay.errorCode,
    onEdit: manualUsd.edit,
    manual: manualUsd.manual,
    selection: manualUsd.selection
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    key: "save-btn-".concat(isSaving),
    onClick: saveBOMDetails,
    disabled: isSaving,
    className: "bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2"
  }, isSaving ? /*#__PURE__*/React.createElement("div", {
    className: "w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"
  }) : /*#__PURE__*/React.createElement("i", {
    "data-lucide": "save",
    className: "w-5 h-5 text-nexus-accent"
  }), "\u0630\u062E\u06CC\u0631\u0647 \u0646\u0647\u0627\u06CC\u06CC \u0648 \u062E\u0631\u0648\u062C"))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"
  }, /*#__PURE__*/React.createElement("div", {
    className: "xl:col-span-8 space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel rounded-[2rem] border border-white/5 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-6 bg-white/5 border-b border-white/5 flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-bold text-white flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "package",
    className: "w-5 h-5 text-nexus-primary"
  }), " \u0644\u06CC\u0633\u062A \u0642\u0637\u0639\u0627\u062A \u067E\u0631\u0648\u0698\u0647"), /*#__PURE__*/React.createElement("div", {
    className: "relative w-80"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search",
    className: "absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500"
  }), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "\u0627\u0641\u0632\u0648\u062F\u0646 \u0642\u0637\u0639\u0647 (\u0646\u0627\u0645\u060C \u06A9\u062F \u06CC\u0627 \u0645\u0634\u062E\u0635\u0627\u062A)...",
    className: "w-full bg-black/40 border border-white/5 rounded-xl py-2 pr-9 pl-3 text-xs text-white outline-none focus:border-nexus-primary",
    value: searchInventory,
    onChange: function onChange(e) {
      return setSearchInventory(e.target.value);
    }
  }), searchInventory && /*#__PURE__*/React.createElement("div", {
    className: "absolute top-full mt-2 left-0 right-0 glass-panel rounded-xl border border-white/10 shadow-2xl z-50 p-2 overflow-hidden bg-[#1e293b]"
  }, filteredInventory.length > 0 ? filteredInventory.map(function (p) {
    return /*#__PURE__*/React.createElement("div", {
      key: "search-item-".concat(p.id),
      onClick: function onClick() {
        return addPartToBOM(p);
      },
      className: "p-3 hover:bg-nexus-primary/20 rounded-lg cursor-pointer flex justify-between items-center border-b border-white/5 last:border-0 transition-colors"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col text-right flex-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-bold text-white"
    }, p.val), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 items-center mt-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] font-mono text-gray-400"
    }, p.part_code), /*#__PURE__*/React.createElement(SpecBadges, {
      item: p
    }))), /*#__PURE__*/React.createElement("i", {
      "data-lucide": "plus",
      className: "w-4 h-4 text-nexus-primary"
    }));
  }) : /*#__PURE__*/React.createElement("div", {
    className: "p-4 text-center text-[10px] text-gray-500 italic"
  }, "\u0642\u0637\u0639\u0647\u200C\u0627\u06CC \u0628\u0627 \u0627\u06CC\u0646 \u0645\u0634\u062E\u0635\u0627\u062A \u06CC\u0627\u0641\u062A \u0646\u0634\u062F")))), /*#__PURE__*/React.createElement("div", {
    className: "overflow-x-auto"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-right border-collapse"
  }, /*#__PURE__*/React.createElement("thead", {
    className: "text-[10px] text-gray-500 uppercase tracking-widest bg-black/20 font-black"
  }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "p-4 w-10"
  }), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black"
  }, "\u06A9\u062F \u0627\u062E\u062A\u0635\u0627\u0635\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-right font-black"
  }, "\u0646\u0627\u0645 \u0648 \u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center"
  }, "\u0648\u0627\u062D\u062F"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center"
  }, "\u062A\u0639\u062F\u0627\u062F"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center"
  }, "\u0645\u0648\u062C\u0648\u062F\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center"
  }, "\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F ($)"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center"
  }, "\u0642\u06CC\u0645\u062A \u06A9\u0644 ($)"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center font-black"
  }, "\u0642\u06CC\u0645\u062A \u06A9\u0644 (\u062A\u0648\u0645\u0627\u0646)"), /*#__PURE__*/React.createElement("th", {
    className: "p-4 font-black text-center"
  }, "\u0639\u0645\u0644\u06CC\u0627\u062A"))), /*#__PURE__*/React.createElement("tbody", {
    className: "text-sm divide-y divide-white/5"
  }, bomItems.map(function (item, idx) {
    var unitPriceUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
    var rowTotalPriceUSD = unitPriceUSD * parseFloat(item.required_qty || 0);
    var rowTotalPriceToman = rowTotalPriceUSD * liveUsdRate;
    var totalRequiredInBatch = item.required_qty * productionCount;
    var isLowStock = (item.inventory_qty || 0) < totalRequiredInBatch;
    return /*#__PURE__*/React.createElement("tr", {
      key: "bom-item-".concat(item.part_id),
      draggable: true,
      onDragStart: function onDragStart(e) {
        return _onDragStart(e, idx);
      },
      onDragOver: function onDragOver(e) {
        return _onDragOver(e, idx);
      },
      onDrop: function onDrop(e) {
        return _onDrop(e, idx);
      }
      /* [اصلاح شد] اتصال کلاس CSS برای درگ و دراپ */,
      className: "bom-item-row hover:bg-white/5 cursor-move group font-medium ".concat(draggedIndex === idx ? 'dragging' : '')
    }, /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-gray-600"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "grip-vertical",
      className: "w-4 h-4 opacity-0 group-hover:opacity-100"
    })), /*#__PURE__*/React.createElement("td", {
      className: "p-4 font-mono text-[10px] text-nexus-accent"
    }, item.part_code), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-right"
    }, /*#__PURE__*/React.createElement("div", {
      className: "font-bold text-white text-base leading-none"
    }, item.val), /*#__PURE__*/React.createElement(SpecBadges, {
      item: item
    })), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center text-gray-400"
    }, item.unit || 'عدد'), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-center"
    }, /*#__PURE__*/React.createElement("input", {
      type: "number",
      className: "w-16 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-black outline-none focus:border-nexus-primary transition-all",
      value: item.required_qty,
      onChange: function onChange(e) {
        return updateBOMQty(item.part_id, e.target.value);
      }
    }), productionCount > 1 && /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] text-gray-500 mt-1"
    }, "\u06A9\u0644 \u067E\u0627\u0631\u062A: ", totalRequiredInBatch))), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center font-black ".concat(isLowStock ? 'text-rose-400' : 'text-emerald-400')
    }, item.inventory_qty || 0, isLowStock && /*#__PURE__*/React.createElement("div", {
      className: "text-[8px] font-black uppercase text-rose-500 flex items-center justify-center gap-0.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "alert-triangle",
      className: "w-2 h-2"
    }), " \u06A9\u0633\u0631\u06CC")), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center font-mono text-[11px] text-blue-300 font-bold"
    }, "$", unitPriceUSD.toFixed(6)), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center font-mono text-[11px] text-nexus-accent font-bold"
    }, "$", rowTotalPriceUSD.toFixed(6)), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center font-black text-emerald-400 text-base"
    }, Math.round(rowTotalPriceToman).toLocaleString()), /*#__PURE__*/React.createElement("td", {
      className: "p-4 text-center"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return removeBOMItem(item.part_id);
      },
      className: "p-2 text-gray-500 hover:text-red-400 transition-colors"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash",
      className: "w-4 h-4"
    }))));
  }), bomItems.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: "10",
    className: "p-12 text-center text-gray-600 italic"
  }, "\u0644\u06CC\u0633\u062A \u0642\u0637\u0639\u0627\u062A \u067E\u0631\u0648\u0698\u0647 \u062E\u0627\u0644\u06CC \u0627\u0633\u062A. \u0627\u0632 \u0628\u062E\u0634 \u062C\u0633\u062A\u062C\u0648 \u0642\u0637\u0639\u0627\u062A \u0645\u0648\u0631\u062F \u0646\u06CC\u0627\u0632 \u0631\u0627 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F.")))))), /*#__PURE__*/React.createElement("div", {
    className: "glass-panel rounded-[2rem] border border-white/5 p-6 shadow-lg"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-6"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-bold text-white flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "calculator",
    className: "w-5 h-5 text-nexus-primary"
  }), " \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u062C\u0627\u0646\u0628\u06CC \u062A\u0648\u0644\u06CC\u062F (\u062F\u0644\u0627\u0631)"), /*#__PURE__*/React.createElement("button", {
    onClick: addExtraCost,
    className: "text-[10px] font-black text-nexus-accent hover:text-white flex items-center gap-1 uppercase tracking-tighter transition-all"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "plus",
    className: "w-3 h-3"
  }), " \u0627\u0641\u0632\u0648\u062F\u0646 \u0631\u062F\u06CC\u0641 \u0647\u0632\u06CC\u0646\u0647")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, extraCosts.map(function (cost, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: "extra-cost-".concat(idx),
      className: "flex gap-3 animate-in fade-in slide-in-from-right-2"
    }, /*#__PURE__*/React.createElement("input", {
      className: "flex-[3] bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-nexus-primary",
      placeholder: "\u0634\u0631\u062D \u0647\u0632\u06CC\u0646\u0647 (\u0645\u0648\u0646\u062A\u0627\u0698\u060C \u0686\u0627\u067E \u0628\u0631\u062F\u060C \u0637\u0631\u0627\u062D\u06CC \u062C\u0639\u0628\u0647 \u0648...)",
      value: cost.description,
      onChange: function onChange(e) {
        return updateExtraCost(idx, 'description', e.target.value);
      }
    }), /*#__PURE__*/React.createElement("input", {
      type: "number",
      className: "flex-[1] bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white text-center font-bold outline-none focus:border-nexus-primary",
      placeholder: "\u0645\u0628\u0644\u063A ($)",
      value: cost.cost,
      onChange: function onChange(e) {
        return updateExtraCost(idx, 'cost', e.target.value);
      }
    }), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return setExtraCosts(extraCosts.filter(function (_, i) {
          return i !== idx;
        }));
      },
      className: "p-2 text-gray-600 hover:text-red-400 transition-colors"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "x",
      className: "w-4 h-4"
    })));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "xl:col-span-4 sticky top-8 space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel rounded-[2.5rem] p-8 border border-white/10 shadow-2xl bg-gradient-to-b from-white/5 to-transparent"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-black text-white mb-6 border-b border-white/5 pb-4"
  }, "\u0622\u0646\u0627\u0644\u06CC\u0632 \u0646\u0647\u0627\u06CC\u06CC \u0647\u0632\u06CC\u0646\u0647 \u067E\u0631\u0648\u0698\u0647 (\u062F\u0642\u06CC\u0642)"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm font-bold text-gray-400"
  }, /*#__PURE__*/React.createElement("span", null, "\u062A\u0639\u062F\u0627\u062F \u0648\u0627\u062D\u062F \u062A\u0648\u0644\u06CC\u062F \u062F\u0631 \u0627\u06CC\u0646 \u067E\u0627\u0631\u062A:"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 bg-black/40 rounded-xl p-1 border border-white/5"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setProductionCount(Math.max(1, productionCount - 1));
    },
    className: "w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold transition-all"
  }, "-"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    className: "w-12 bg-transparent text-center text-white font-black outline-none",
    value: productionCount,
    onChange: function onChange(e) {
      return setProductionCount(Math.max(1, parseInt(e.target.value) || 1));
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setProductionCount(productionCount + 1);
    },
    className: "w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold transition-all"
  }, "+"))), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u062A\u0646\u0648\u0639 \u0642\u0637\u0639\u0627\u062A:"), /*#__PURE__*/React.createElement("span", {
    className: "text-white font-bold"
  }, totals.variety, " \u0642\u0644\u0645")), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u062A\u0639\u062F\u0627\u062F \u0642\u0637\u0639\u0627\u062A \u0645\u0635\u0631\u0641\u06CC (\u067E\u0627\u0631\u062A):"), /*#__PURE__*/React.createElement("span", {
    className: "text-white font-bold"
  }, totals.totalParts, " \u0639\u062F\u062F")), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u0645\u062C\u0645\u0648\u0639 \u0647\u0632\u06CC\u0646\u0647 \u0642\u0637\u0639\u0627\u062A (\u067E\u0627\u0631\u062A):"), /*#__PURE__*/React.createElement("span", {
    className: "text-white font-mono font-bold"
  }, "$", totals.usdBatch.toFixed(6))), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400 font-bold"
  }, "\u06A9\u0644 \u0647\u0632\u06CC\u0646\u0647 \u0627\u0631\u0632\u06CC \u067E\u0627\u0631\u062A (\u0628\u0627 \u062C\u0627\u0646\u0628\u06CC):"), /*#__PURE__*/React.createElement("span", {
    className: "text-nexus-accent font-mono font-black text-xl"
  }, "$", totals.totalProductionUSD.toFixed(6))), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u0646\u0631\u062E \u062A\u0633\u0639\u06CC\u0631 (%):"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    className: "w-16 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-bold outline-none focus:border-nexus-primary transition-all",
    value: conversionRate,
    onChange: function onChange(e) {
      return setConversionRate(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u0633\u0648\u062F \u0642\u0637\u0639\u0647 (%):"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    className: "w-16 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-bold outline-none focus:border-nexus-primary transition-all",
    value: partProfit,
    onChange: function onChange(e) {
      return setPartProfit(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 space-y-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u0633\u0648\u062F \u06A9\u0644 \u067E\u0627\u0631\u062A (\u0627\u0631\u0632\u06CC):"), /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-400 font-mono font-bold"
  }, "$", totals.profitBatchUSD.toFixed(6))), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center text-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u0633\u0648\u062F \u06A9\u0644 \u067E\u0627\u0631\u062A (\u062A\u0648\u0645\u0627\u0646):"), /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-400 font-black"
  }, Math.round(totals.profitBatchToman).toLocaleString(), " \u062A\u0648\u0645\u0627\u0646"))), /*#__PURE__*/React.createElement("div", {
    className: "pt-6 border-t border-white/10 space-y-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-gray-500 font-black uppercase mb-1 tracking-widest"
  }, "\u0642\u06CC\u0645\u062A \u0646\u0647\u0627\u06CC\u06CC \u062A\u0648\u0644\u06CC\u062F (\u0647\u0631 \u0648\u0627\u062D\u062F)"), /*#__PURE__*/React.createElement("div", {
    className: "text-4xl font-black text-white leading-tight"
  }, Math.round(totals.unitFinalToman).toLocaleString(), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-normal text-gray-500 mr-2"
  }, "\u062A\u0648\u0645\u0627\u0646"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-nexus-accent font-black uppercase mb-1 tracking-widest"
  }, "\u0642\u06CC\u0645\u062A \u0646\u0647\u0627\u06CC\u06CC \u062A\u0648\u0644\u06CC\u062F (\u06A9\u0644 \u067E\u0627\u0631\u062A)"), /*#__PURE__*/React.createElement("div", {
    className: "text-5xl font-black text-white leading-tight bg-nexus-primary/10 p-3 rounded-2xl border border-nexus-primary/20 shadow-inner"
  }, Math.round(totals.totalProductionToman).toLocaleString(), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-normal text-gray-500 mr-2 text-right"
  }, "\u062A\u0648\u0645\u0627\u0646")))), /*#__PURE__*/React.createElement("div", {
    className: "bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex gap-3 items-start"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "alert-circle",
    className: "w-5 h-5 text-blue-400 shrink-0 mt-0.5"
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-blue-200/70 leading-relaxed font-medium"
  }, "\u0645\u062D\u0627\u0633\u0628\u0647 \u0646\u0647\u0627\u06CC\u06CC \u0628\u0631 \u0627\u0633\u0627\u0633 \u0646\u0631\u062E \u062F\u0644\u0627\u0631 \u062C\u0627\u0631\u06CC \u0633\u06CC\u0633\u062A\u0645 ($", liveUsdRate.toLocaleString(), " \u062A\u0648\u0645\u0627\u0646) \u0648 \u0636\u0631\u0627\u06CC\u0628 \u062F\u0642\u06CC\u0642 \u062A\u0639\u06CC\u06CC\u0646 \u0634\u062F\u0647 \u062F\u0631 \u0633\u06CC\u0633\u062A\u0645 H&Y \u0627\u0646\u062C\u0627\u0645 \u0634\u062F\u0647 \u0627\u0633\u062A.")), /*#__PURE__*/React.createElement("button", {
    onClick: handlePrintBOM,
    className: "w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-gray-300 font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2 font-black"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "printer",
    className: "w-5 h-5"
  }), " \u0686\u0627\u067E \u0631\u0633\u0645\u06CC \u0644\u06CC\u0633\u062A BOM"))), /*#__PURE__*/React.createElement("div", {
    className: "glass-panel rounded-[2.5rem] p-8 border border-white/10 shadow-2xl bg-emerald-500/5"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-black text-white mb-4 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "shopping-cart",
    className: "w-5 h-5 text-emerald-400"
  }), " \u0639\u0645\u0644\u06CC\u0627\u062A \u0628\u0631\u062F\u0627\u0634\u062A \u0627\u0632 \u0627\u0646\u0628\u0627\u0631"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-gray-400 mb-6 leading-relaxed"
  }, "\u0628\u0627 \u06A9\u0633\u0631 \u0645\u0648\u062C\u0648\u062F\u06CC \u067E\u0627\u0631\u062A \u0627\u0632 \u0627\u0646\u0628\u0627\u0631\u060C \u062A\u0645\u0627\u0645\u06CC \u062A\u0631\u0627\u06A9\u0646\u0634 \u0647\u0627 \u0628\u0627 \u0642\u06CC\u0645\u062A \u062F\u0642\u06CC\u0642 \u062F\u0644\u0627\u0631 \u0631\u0648\u0632 \u062F\u0631 \u0644\u0627\u06AF \u0633\u06CC\u0633\u062A\u0645 H&Y \u062B\u0628\u062A \u0645\u06CC \u06AF\u0631\u062F\u0646\u062F."), /*#__PURE__*/React.createElement("button", {
    key: "deduct-btn-".concat(isDeducting),
    disabled: isDeducting || bomItems.length === 0,
    onClick: function onClick() {
      return handleDeduct();
    },
    className: "w-full py-5 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-30"
  }, isDeducting ? /*#__PURE__*/React.createElement("div", {
    className: "w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
  }) : /*#__PURE__*/React.createElement("i", {
    "data-lucide": "layout-list",
    className: "w-5 h-5"
  }), "\u06A9\u0633\u0631 \u0645\u0648\u062C\u0648\u062F\u06CC \u067E\u0627\u0631\u062A \u0627\u0632 \u0627\u0646\u0628\u0627\u0631")))), shortageData && shortageInfo && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md",
    dir: "rtl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-rose-500/30 rounded-[2rem] w-full shadow-2xl bg-[#0f172a] text-right animate-scale-in flex flex-col",
    style: {
      maxWidth: '1450px',
      maxHeight: '92vh'
    },
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center gap-4 p-5 border-b border-white/10"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-black text-white flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-rose-400"
  }, "\u25CF"), " \u0645\u0648\u062C\u0648\u062F\u06CC \u0627\u0646\u0628\u0627\u0631 \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A!"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-gray-300 mt-2"
  }, "\u067E\u0631\u0648\u0698\u0647: ", shortageInfo.projectName, " | \u062A\u0639\u062F\u0627\u062F \u062A\u0648\u0644\u06CC\u062F: ", shortageInfo.count, " | \u0642\u0637\u0639\u0627\u062A \u06A9\u0633\u0631\u06CC: ", shortageData.length), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-gray-400 mt-1"
  }, "\u0632\u0645\u0627\u0646 \u0628\u0631\u0631\u0633\u06CC: ", shortageInfo.checkedAt > 0 ? new Date(shortageInfo.checkedAt * 1000).toLocaleString('fa-IR') : 'نامشخص', " \u2014 \u0645\u0648\u062C\u0648\u062F\u06CC \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0628\u0639\u062F\u0627\u064B \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0646\u062F.")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "\u0628\u0633\u062A\u0646 \u067E\u0646\u062C\u0631\u0647 \u06A9\u0633\u0631\u06CC",
    onClick: function onClick() {
      return setShortageData(null);
    },
    className: "p-2 text-gray-400 hover:text-white text-2xl"
  }, "\xD7")), /*#__PURE__*/React.createElement("div", {
    className: "overflow-auto custom-scroll mx-5 mt-4 rounded-xl border border-white/10",
    style: {
      minHeight: '100px',
      maxHeight: '65vh'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-right text-xs",
    style: {
      minWidth: '1050px'
    }
  }, /*#__PURE__*/React.createElement("thead", {
    className: "text-gray-200 bg-[#1e293b]",
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 1
    }
  }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "p-3"
  }, "\u0646\u0627\u0645 \u0648 \u06A9\u062F \u0642\u0637\u0639\u0647"), /*#__PURE__*/React.createElement("th", {
    className: "p-3"
  }, "\u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "p-3"
  }, "\u0641\u0631\u0648\u0634\u0646\u062F\u0647"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-center"
  }, "\u0646\u06CC\u0627\u0632 \u06A9\u0644"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-center"
  }, "\u0645\u0648\u062C\u0648\u062F"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-center"
  }, "\u062A\u0639\u062F\u0627\u062F \u062E\u0631\u06CC\u062F"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-center"
  }, "\u0628\u0627 \u06F1\u06F0\u066A \u0628\u06CC\u0634\u062A\u0631"), /*#__PURE__*/React.createElement("th", {
    className: "p-3 text-center"
  }, "\u062A\u0639\u062F\u0627\u062F \u0646\u0647\u0627\u06CC\u06CC"), /*#__PURE__*/React.createElement("th", {
    className: "p-3"
  }, "\u0645\u062D\u0644 \u0627\u0646\u0628\u0627\u0631"))), /*#__PURE__*/React.createElement("tbody", {
    className: "divide-y divide-white/10"
  }, shortageData.map(function (s) {
    var _finalQuantities$s$id;
    return /*#__PURE__*/React.createElement("tr", {
      key: s.id,
      className: "text-white hover:bg-white/5",
      "data-purchase-row": s.id
    }, /*#__PURE__*/React.createElement("td", {
      className: "p-3 font-bold"
    }, s.val, /*#__PURE__*/React.createElement("span", {
      className: "text-gray-400 font-mono block mt-1"
    }, s.part_code || '—')), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-gray-300"
    }, [s["package"], s.watt, s.tolerance, s.tech].filter(Boolean).join(' | ') || '—'), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-gray-300"
    }, s.vendor_name || '—'), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-center font-mono"
    }, s.required), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-center font-mono"
    }, s.in_stock), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-center font-black text-rose-400"
    }, s.missing), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-center font-bold text-amber-300",
      "data-purchase-suggested": true
    }, Math.ceil(Number(s.missing) * 11 / 10)), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-center"
    }, /*#__PURE__*/React.createElement("input", {
      type: "text",
      inputMode: "numeric",
      "aria-label": "\u062A\u0639\u062F\u0627\u062F \u0646\u0647\u0627\u06CC\u06CC ".concat(s.val),
      className: "w-20 bg-black/40 border border-white/20 rounded-lg p-2 text-center text-white",
      value: (_finalQuantities$s$id = finalQuantities[s.id]) !== null && _finalQuantities$s$id !== void 0 ? _finalQuantities$s$id : '',
      onChange: function onChange(e) {
        return updateFinalQuantity(s.id, e.target.value);
      }
    })), /*#__PURE__*/React.createElement("td", {
      className: "p-3 text-cyan-300"
    }, s.location || '—'));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "p-5 flex flex-wrap items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-gray-400 flex-1"
  }, "\u062A\u0639\u062F\u0627\u062F \u0646\u0647\u0627\u06CC\u06CC \u0627\u062E\u062A\u06CC\u0627\u0631\u06CC \u0648 \u0645\u0648\u0642\u062A \u0627\u0633\u062A\u061B \u0641\u0642\u0637 \u062F\u0631 \u0627\u06CC\u0646 \u0628\u0631\u06AF\u0647 \u062E\u0631\u06CC\u062F \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F."), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleExportShortages,
    className: "px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold"
  }, "\u062F\u0627\u0646\u0644\u0648\u062F \u0627\u06A9\u0633\u0644"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handlePrintShortages,
    className: "px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
  }, "\u0686\u0627\u067E \u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setShortageData(null);
    },
    className: "px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-200 font-bold hover:bg-white/10"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641")))));
};
