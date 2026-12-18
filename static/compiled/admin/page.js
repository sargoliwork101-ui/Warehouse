// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/admin/page.jsx
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
// ====================================================================================================
// نسخه: 0.23
// فایل: admin/page.jsx
// توضیح: این فایل مسئول نمایش ظاهر (JSX) است و منطق را از هوک دریافت می‌کند.
// نکته: در این نسخه کامپوننت‌های مودال به صورت داخلی تعریف شده‌اند تا کنترل کامل روی کیبورد داشته باشیم.
// ====================================================================================================

// اطمینان از دسترسی به React برای پردازش JSX
var React = window.React;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت‌های کمکی داخلی]
// تعریف مودال‌ها در همین فایل برای تضمین ظاهر و عملکرد صحیح کلیدهای میانبر
// ----------------------------------------------------------------------------------------------------
var CustomModal = function CustomModal(_ref) {
  var isOpen = _ref.isOpen,
    onClose = _ref.onClose,
    onConfirm = _ref.onConfirm,
    title = _ref.title,
    label = _ref.label,
    value = _ref.value,
    _onChange = _ref.onChange,
    placeholder = _ref.placeholder;
  if (!isOpen) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/10 shadow-2xl animate-zoom-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-4"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white"
  }, title), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "text-gray-400 hover:text-white"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "x",
    className: "w-5 h-5"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "mb-6"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-bold text-gray-400 mb-2"
  }, label), /*#__PURE__*/React.createElement("input", {
    autoFocus: true,
    className: "nexus-input w-full px-4 py-2 text-sm rounded-xl bg-black/30 border-white/10 text-white focus:border-nexus-primary",
    value: value,
    onChange: function onChange(e) {
      return _onChange(e.target.value);
    },
    placeholder: placeholder,
    onKeyDown: function onKeyDown(e) {
      if (e.key === 'Enter') onConfirm(value);
      if (e.key === 'Escape') onClose();
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "flex-1 py-2 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 text-sm font-bold transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return onConfirm(value);
    },
    className: "flex-1 py-2 rounded-xl bg-nexus-primary text-white hover:bg-indigo-600 text-sm font-bold transition shadow-lg"
  }, "\u062A\u0627\u06CC\u06CC\u062F"))));
};
var ConfirmModal = function ConfirmModal(_ref2) {
  var isOpen = _ref2.isOpen,
    onClose = _ref2.onClose,
    onConfirm = _ref2.onConfirm,
    title = _ref2.title,
    message = _ref2.message;
  if (!isOpen) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/10 shadow-2xl animate-zoom-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 mb-4 text-red-400"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-red-500/10 p-2 rounded-full"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "alert-triangle",
    className: "w-6 h-6"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white"
  }, title)), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-gray-300 mb-6 leading-relaxed"
  }, message), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "flex-1 py-2 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 text-sm font-bold transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: onConfirm,
    className: "flex-1 py-2 rounded-xl bg-red-500/80 text-white hover:bg-red-600 text-sm font-bold transition shadow-lg"
  }, "\u062D\u0630\u0641 \u0634\u0648\u062F"))));
};
var ManagementPage = function ManagementPage(_ref3) {
  var _config$deleteCategor, _listLabels$deleteIte, _config$selectedType;
  var globalConfig = _ref3.globalConfig,
    onConfigUpdate = _ref3.onConfigUpdate;
  // ------------------------------------------------------------------------------------------------
  // [تگ: اتصال به منطق]
  // فراخوانی هوک منطق برای دریافت داده‌ها و توابع مورد نیاز
  // ------------------------------------------------------------------------------------------------
  var _window$useAdminManag = window.useAdminManagementLogic({
      globalConfig: globalConfig,
      onConfigUpdate: onConfigUpdate
    }),
    sortedKeys = _window$useAdminManag.sortedKeys,
    selectedType = _window$useAdminManag.selectedType,
    config = _window$useAdminManag.config,
    newItems = _window$useAdminManag.newItems,
    listLabels = _window$useAdminManag.listLabels,
    listKeys = _window$useAdminManag.listKeys,
    renameModal = _window$useAdminManag.renameModal,
    addCategoryModal = _window$useAdminManag.addCategoryModal,
    deleteCategoryModal = _window$useAdminManag.deleteCategoryModal,
    inputValue = _window$useAdminManag.inputValue,
    deleteItemModal = _window$useAdminManag.deleteItemModal,
    setSelectedType = _window$useAdminManag.setSelectedType,
    setNewItems = _window$useAdminManag.setNewItems,
    setInputValue = _window$useAdminManag.setInputValue,
    handleDragStart = _window$useAdminManag.handleDragStart,
    handleDragEnter = _window$useAdminManag.handleDragEnter,
    handleDragEnd = _window$useAdminManag.handleDragEnd,
    handleFieldConfigChange = _window$useAdminManag.handleFieldConfigChange,
    handleAddItem = _window$useAdminManag.handleAddItem,
    handleDeleteItem = _window$useAdminManag.handleDeleteItem,
    handleItemDragStart = _window$useAdminManag.handleItemDragStart,
    handleItemDragEnter = _window$useAdminManag.handleItemDragEnter,
    handleItemDragEnd = _window$useAdminManag.handleItemDragEnd,
    handleSave = _window$useAdminManag.handleSave,
    handleDeleteCategory = _window$useAdminManag.handleDeleteCategory,
    handleRenameSubmit = _window$useAdminManag.handleRenameSubmit,
    handleAddCategorySubmit = _window$useAdminManag.handleAddCategorySubmit,
    handlePrefixChange = _window$useAdminManag.handlePrefixChange,
    openRenameModal = _window$useAdminManag.openRenameModal,
    openAddCategoryModal = _window$useAdminManag.openAddCategoryModal,
    confirmDeleteCategory = _window$useAdminManag.confirmDeleteCategory,
    confirmDeleteItem = _window$useAdminManag.confirmDeleteItem,
    setRenameModal = _window$useAdminManag.setRenameModal,
    setAddCategoryModal = _window$useAdminManag.setAddCategoryModal,
    setDeleteCategoryModal = _window$useAdminManag.setDeleteCategoryModal,
    setDeleteItemModal = _window$useAdminManag.setDeleteItemModal;

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری]
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6 overflow-hidden h-full flex flex-col"
  }, /*#__PURE__*/React.createElement(CustomModal, {
    isOpen: renameModal.open,
    onClose: function onClose() {
      return setRenameModal(_objectSpread(_objectSpread({}, renameModal), {}, {
        open: false
      }));
    },
    onConfirm: handleRenameSubmit,
    title: "\u062A\u063A\u06CC\u06CC\u0631 \u0646\u0627\u0645",
    label: "\u0646\u0627\u0645 \u062C\u062F\u06CC\u062F:",
    value: inputValue,
    onChange: setInputValue
  }), /*#__PURE__*/React.createElement(CustomModal, {
    isOpen: addCategoryModal,
    onClose: function onClose() {
      return setAddCategoryModal(false);
    },
    onConfirm: handleAddCategorySubmit,
    title: "\u0627\u0641\u0632\u0648\u062F\u0646 \u062F\u0633\u062A\u0647",
    label: "\u0646\u0627\u0645 \u0627\u0646\u06AF\u0644\u06CC\u0633\u06CC:",
    value: inputValue,
    onChange: setInputValue,
    placeholder: "ExampleCategory"
  }), /*#__PURE__*/React.createElement(ConfirmModal, {
    isOpen: deleteCategoryModal.open,
    onClose: function onClose() {
      return setDeleteCategoryModal({
        open: false,
        key: ''
      });
    },
    onConfirm: confirmDeleteCategory,
    title: "\u062D\u0630\u0641 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC",
    message: "\u0622\u06CC\u0627 \u0627\u0632 \u062D\u0630\u0641 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \"".concat(deleteCategoryModal.key ? (_config$deleteCategor = config[deleteCategoryModal.key]) === null || _config$deleteCategor === void 0 ? void 0 : _config$deleteCategor.label : '', "\" \u0648 \u062A\u0645\u0627\u0645 \u0645\u062D\u062A\u0648\u06CC\u0627\u062A \u0622\u0646 \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062F\u0627\u0631\u06CC\u062F\u061F \u0627\u06CC\u0646 \u0639\u0645\u0644\u06CC\u0627\u062A \u0642\u0627\u0628\u0644 \u0628\u0627\u0632\u06AF\u0634\u062A \u0646\u06CC\u0633\u062A.")
  }), /*#__PURE__*/React.createElement(ConfirmModal, {
    isOpen: deleteItemModal.open,
    onClose: function onClose() {
      return setDeleteItemModal(_objectSpread(_objectSpread({}, deleteItemModal), {}, {
        open: false
      }));
    },
    onConfirm: confirmDeleteItem,
    title: "\u062D\u0630\u0641 \u0622\u06CC\u062A\u0645",
    message: "\u0622\u06CC\u0627 \u0627\u0632 \u062D\u0630\u0641 \u0622\u06CC\u062A\u0645 \xAB".concat(deleteItemModal.value, "\xBB \u0627\u0632 \u0644\u06CC\u0633\u062A \xAB").concat(((_listLabels$deleteIte = listLabels[deleteItemModal.listName]) === null || _listLabels$deleteIte === void 0 ? void 0 : _listLabels$deleteIte.label) || deleteItemModal.listName, "\xBB \u0645\u0631\u0628\u0648\u0637 \u0628\u0647 \u062F\u0633\u062A\u0647 \xAB").concat((_config$selectedType = config[selectedType]) === null || _config$selectedType === void 0 ? void 0 : _config$selectedType.label, "\xBB \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062F\u0627\u0631\u06CC\u062F\u061F")
  }), /*#__PURE__*/React.createElement("header", {
    className: "h-16 flex justify-between items-center shrink-0"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-bold text-white"
  }, "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0644\u06CC\u0633\u062A\u200C\u0647\u0627 \u0648 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC\u200C\u0647\u0627"), /*#__PURE__*/React.createElement("button", {
    onClick: handleSave,
    className: "bg-nexus-success hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg transition"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "save",
    className: "w-4 h-4"
  }), " \u0630\u062E\u06CC\u0631\u0647 \u0647\u0645\u0647 \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A")), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 grid grid-cols-12 gap-6 min-h-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-span-12 md:col-span-4 lg:col-span-3 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-white/5 border-b border-white/5 flex justify-between items-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-bold text-gray-300"
  }, "\u062A\u0631\u062A\u06CC\u0628 \u062F\u0633\u062A\u0647\u200C\u0647\u0627"), /*#__PURE__*/React.createElement("button", {
    onClick: openAddCategoryModal,
    className: "text-xs bg-nexus-primary hover:bg-indigo-600 text-white px-2 py-1 rounded transition flex items-center gap-1"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "plus",
    className: "w-3 h-3"
  }), " \u0627\u0641\u0632\u0648\u062F\u0646")), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-y-auto custom-scroll p-2 space-y-1.5"
  }, sortedKeys.map(function (key, index) {
    return /*#__PURE__*/React.createElement("div", {
      key: key,
      draggable: true,
      onDragStart: function onDragStart(e) {
        return handleDragStart(e, index);
      },
      onDragEnter: function onDragEnter(e) {
        return handleDragEnter(e, index);
      },
      onDragEnd: handleDragEnd,
      onClick: function onClick() {
        return setSelectedType(key);
      },
      className: "flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ".concat(selectedType === key ? 'bg-nexus-primary/20 border-nexus-primary text-white' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10')
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "cursor-grab text-gray-600 hover:text-gray-400 p-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "grip-vertical",
      className: "w-4 h-4"
    })), /*#__PURE__*/React.createElement("span", {
      className: "font-bold text-sm truncate max-w-[120px]"
    }, config[key].label)), key !== 'General' && /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        e.stopPropagation();
        openRenameModal('category', key, key);
      },
      className: "text-blue-400 p-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "pencil",
      className: "w-3.5 h-3.5"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick(e) {
        e.stopPropagation();
        handleDeleteCategory(key);
      },
      className: "text-red-400 p-1.5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-3.5 h-3.5"
    }))));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "col-span-12 md:col-span-8 lg:col-span-9 glass-panel rounded-2xl border border-white/10 p-6 overflow-y-auto custom-scroll"
  }, selectedType && config[selectedType] ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-6 pb-4 border-b border-white/5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-xl bg-nexus-primary/20 flex items-center justify-center text-nexus-primary"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": config[selectedType].icon || 'box',
    className: "w-6 h-6"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-white"
  }, config[selectedType].label), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-gray-500"
  }, "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0644\u06CC\u0633\u062A\u200C\u0647\u0627\u06CC \u0632\u06CC\u0631\u0645\u062C\u0645\u0648\u0639\u0647"))), selectedType !== 'General' && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-end"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-[10px] text-nexus-accent font-bold uppercase tracking-widest mb-1"
  }, "\u067E\u06CC\u0634\u0648\u0646\u062F \u06A9\u062F\u06CC\u0646\u06AF (3 \u06A9\u0627\u0631\u0627\u06A9\u062A\u0631)"), /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-24 px-3 py-1.5 text-center font-mono font-bold text-nexus-accent uppercase",
    maxLength: 3,
    placeholder: "ABC",
    value: config[selectedType].prefix || '',
    onChange: function onChange(e) {
      return handlePrefixChange(e.target.value);
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 gap-6"
  }, listKeys.map(function (listName) {
    var _config$selectedType$;
    var meta = listLabels[listName] || {
      label: listName,
      icon: 'list'
    };
    // دریافت تنظیمات ذخیره شده برای این فیلد
    var fieldSettings = ((_config$selectedType$ = config[selectedType].fields) === null || _config$selectedType$ === void 0 ? void 0 : _config$selectedType$[listName]) || {};
    var displayLabel = fieldSettings.label || meta.label;
    var isRequired = !!fieldSettings.required;
    var isVisible = fieldSettings.visible !== false; // پیش‌فرض نمایش داده شود

    return /*#__PURE__*/React.createElement("div", {
      key: listName,
      className: "bg-slate-900/50 p-4 rounded-xl border border-white/5 hover:border-white/10 transition group/card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-2 mb-4 border-b border-white/5 pb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 flex-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": meta.icon,
      className: "w-4 h-4 text-nexus-accent"
    }), /*#__PURE__*/React.createElement("input", {
      className: "bg-transparent border-b border-transparent hover:border-white/20 focus:border-nexus-accent text-sm font-bold text-gray-300 focus:text-white outline-none w-full transition-colors placeholder-gray-600",
      value: displayLabel,
      placeholder: meta.label,
      onChange: function onChange(e) {
        return handleFieldConfigChange(listName, 'label', e.target.value);
      },
      title: "\u0628\u0631\u0627\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u0646\u0627\u0645 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F"
    }))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleFieldConfigChange(listName, 'required', !isRequired);
      },
      className: "flex-1 text-[10px] py-1 rounded border transition font-bold ".concat(isRequired ? 'bg-red-500/20 text-red-300 border-red-500/50' : 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10')
    }, isRequired ? '* الزامی' : 'اختیاری'), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleFieldConfigChange(listName, 'visible', !isVisible);
      },
      className: "flex-1 text-[10px] py-1 rounded border transition font-bold ".concat(isVisible ? 'bg-blue-500/20 text-blue-300 border-blue-500/50' : 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10')
    }, isVisible ? 'نمایش' : 'مخفی'))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 mb-3"
    }, /*#__PURE__*/React.createElement("input", {
      className: "nexus-input flex-1 px-3 py-1.5 text-xs",
      placeholder: "\u0622\u06CC\u062A\u0645 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636...",
      value: newItems[listName] || '',
      onChange: function onChange(e) {
        return setNewItems(_objectSpread(_objectSpread({}, newItems), {}, _defineProperty({}, listName, e.target.value)));
      },
      onKeyDown: function onKeyDown(e) {
        return e.key === 'Enter' && handleAddItem(listName, newItems[listName]);
      }
    }), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleAddItem(listName, newItems[listName]);
      },
      className: "bg-nexus-primary hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "plus",
      className: "w-4 h-4"
    }))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1 custom-scroll",
      onDragOver: function onDragOver(e) {
        return e.preventDefault();
      }
    }, (config[selectedType][listName] || []).map(function (item, idx) {
      return /*#__PURE__*/React.createElement("div", {
        key: "".concat(selectedType, "-").concat(listName, "-").concat(item, "-").concat(idx),
        draggable: true,
        onDragStart: function onDragStart(e) {
          return handleItemDragStart(e, idx);
        },
        onDragEnter: function onDragEnter() {
          return handleItemDragEnter(listName, idx);
        },
        onDragEnd: handleItemDragEnd,
        className: "flex items-center gap-2 bg-white/5 pl-1 pr-2.5 py-1.5 rounded-lg border border-white/5 group hover:bg-white/10 transition"
      }, /*#__PURE__*/React.createElement("div", {
        className: "text-gray-700 group-hover:text-gray-400 transition-colors cursor-grab pointer-events-none"
      }, /*#__PURE__*/React.createElement("i", {
        "data-lucide": "grip-vertical",
        className: "w-3.5 h-3.5"
      })), /*#__PURE__*/React.createElement("span", {
        className: "text-xs text-gray-300 font-mono pointer-events-none flex-1"
      }, item), /*#__PURE__*/React.createElement("div", {
        className: "flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto"
      }, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return openRenameModal('item', item, selectedType, listName);
        },
        className: "text-blue-400 hover:text-blue-300"
      }, /*#__PURE__*/React.createElement("i", {
        "data-lucide": "pencil",
        className: "w-3 h-3"
      })), /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return handleDeleteItem(listName, item);
        },
        className: "text-red-400 hover:text-red-300"
      }, /*#__PURE__*/React.createElement("i", {
        "data-lucide": "trash-2",
        className: "w-3 h-3"
      }))));
    })));
  }))) : /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center h-full text-gray-500"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "layout-grid",
    className: "w-16 h-16 mb-4 opacity-20"
  }), /*#__PURE__*/React.createElement("p", null, "\u0644\u0637\u0641\u0627\u064B \u06CC\u06A9 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0631\u0627 \u0627\u0632 \u0644\u06CC\u0633\u062A \u0633\u0645\u062A \u0631\u0627\u0633\u062A \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.")))));
};

// اتصال به فضای سراسری پنجره مرورگر
window.ManagementPage = ManagementPage;
