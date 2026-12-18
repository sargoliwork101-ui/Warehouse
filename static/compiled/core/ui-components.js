// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/ui-components.js
"use strict";

function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// ====================================================================================================
// نسخه: 0.113
// فایل: core/ui-components.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل کتابخانه‌ای از کامپوننت‌های رابط کاربری (UI) مشترک است که در سراسر برنامه استفاده می‌شوند.
// هدف از این فایل، ایجاد یکپارچگی بصری و جلوگیری از تکرار کد برای المان‌های پرکاربرد است.
//
// لیست کامپوننت‌های موجود:
// ۱. ModalOverlay: لایه تاریک پس‌زمینه برای تمام مودال‌ها.
// ۲. ConfirmDialog: پنجره پرسش و تایید با استایل‌های متنوع (خطر، هشدار، موفقیت).
// ۳. NotificationModal: پنجره اطلاع‌رسانی ساده (Alert).
// ۴. ExitDialog: دیالوگ اختصاصی خروج با قابلیت پشتیبان‌گیری سریع.
// ۵. InputModal: دیالوگ دریافت ورودی متنی از کاربر.
// ۶. NexusInput: فیلد ورودی متن با استایل اختصاصی نکسوس.
// ۷. NexusSelect: لیست کشویی با استایل اختصاصی نکسوس.
// ====================================================================================================

// [TAG: UI_COMPONENTS]
// کامپوننت‌های رابط کاربری عمومی (Modal, Input, Select, etc)

// ----------------------------------------------------------------------------------------------------
// [تگ: لایه زیرین مودال]
// این کامپوننت یک لایه تمام صفحه نیمه‌شفاف ایجاد می‌کند که روی سایر محتوا قرار می‌گیرد.
// وظیفه آن تمرکز کاربر روی مودال و بستن مودال با کلیک روی فضای خالی است.
// ----------------------------------------------------------------------------------------------------
var ModalOverlay = function ModalOverlay(_ref) {
  var children = _ref.children,
    onClick = _ref.onClick;
  return /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in",
    onClick: onClick
  }, children);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: دیالوگ تایید عملیات]
// یک پنجره استاندارد برای گرفتن تایید از کاربر قبل از انجام عملیات‌های حساس.
// 
// پارامتر type ظاهر دیالوگ را تعیین می‌کند:
// - danger: قرمز (حذف، خروج)
// - warning: زرد (تغییرات مهم)
// - info: آبی (اطلاع‌رسانی)
// - success: سبز (تایید موفقیت)
// ----------------------------------------------------------------------------------------------------
var ConfirmDialog = function ConfirmDialog(_ref2) {
  var isOpen = _ref2.isOpen,
    title = _ref2.title,
    message = _ref2.message,
    _ref2$type = _ref2.type,
    type = _ref2$type === void 0 ? 'danger' : _ref2$type,
    onConfirm = _ref2.onConfirm,
    onCancel = _ref2.onCancel;
  if (!isOpen) return null;

  // پیکربندی استایل‌ها بر اساس نوع دیالوگ
  var config = {
    danger: {
      icon: 'alert-triangle',
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      btn: 'bg-red-500 hover:bg-red-600'
    },
    warning: {
      icon: 'alert-circle',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      btn: 'bg-amber-500 hover:bg-amber-600'
    },
    info: {
      icon: 'help-circle',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      btn: 'bg-blue-500 hover:bg-blue-600'
    },
    success: {
      icon: 'check-circle',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      btn: 'bg-emerald-500 hover:bg-emerald-600'
    }
  }[type] || config.danger;
  return /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border ".concat(config.border, " p-6 rounded-2xl max-w-sm w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-scale-in"),
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center text-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-16 h-16 rounded-full flex items-center justify-center ".concat(config.bg, " ").concat(config.color, " mb-2")
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": config.icon,
    className: "w-8 h-8"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-white"
  }, title), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-300 text-sm leading-relaxed whitespace-pre-line"
  }, message), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3 w-full mt-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onCancel,
    className: "flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition border border-white/5"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: onConfirm,
    className: "flex-1 py-2.5 rounded-xl text-white font-bold transition shadow-lg ".concat(config.btn)
  }, "\u062A\u0627\u06CC\u06CC\u062F")))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال اعلان پیام]
// نسخه ساده‌تر دیالوگ که فقط برای نمایش پیام (Alert) استفاده می‌شود و فقط یک دکمه "متوجه شدم" دارد.
// ----------------------------------------------------------------------------------------------------
var NotificationModal = function NotificationModal(_ref3) {
  var isOpen = _ref3.isOpen,
    onClose = _ref3.onClose,
    title = _ref3.title,
    message = _ref3.message,
    type = _ref3.type;
  if (!isOpen) return null;
  var config = type === 'error' ? {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/50',
    icon: 'alert-triangle'
  } : {
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/50',
    icon: 'check-circle-2'
  };
  return /*#__PURE__*/React.createElement(ModalOverlay, {
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border ".concat(config.border, " p-6 rounded-2xl max-w-md w-full shadow-2xl animate-scale-in"),
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center text-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-16 h-16 rounded-full flex items-center justify-center ".concat(config.bg, " ").concat(config.color)
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": config.icon,
    className: "w-8 h-8"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold ".concat(config.color)
  }, title), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-300 text-sm leading-relaxed whitespace-pre-line"
  }, message), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "mt-4 w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all border border-white/5 shadow-lg"
  }, "\u0645\u062A\u0648\u062C\u0647 \u0634\u062F\u0645"))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: دیالوگ اختصاصی خروج]
// این مودال هنگام درخواست خروج نمایش داده می‌شود و گزینه "بک‌آپ گیری و خروج" را ارائه می‌دهد.
// طراحی آن برای جلب توجه بیشتر به رنگ قرمز/سبز متمایز شده است.
// ----------------------------------------------------------------------------------------------------
var ExitDialog = function ExitDialog(_ref4) {
  var isOpen = _ref4.isOpen,
    onClose = _ref4.onClose,
    onConfirm = _ref4.onConfirm,
    onBackupAndExit = _ref4.onBackupAndExit,
    title = _ref4.title,
    message = _ref4.message,
    loading = _ref4.loading;
  if (!isOpen) return null;
  return /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-red-500/30 p-6 rounded-2xl max-w-sm w-full shadow-2xl animate-scale-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center text-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-16 h-16 rounded-full flex items-center justify-center bg-red-500/10 text-red-500 mb-2 shadow-inner border border-red-500/20"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "power",
    className: "w-8 h-8"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-white"
  }, title), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-300 text-sm leading-relaxed whitespace-pre-line"
  }, message), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-3 w-full mt-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onBackupAndExit,
    disabled: loading,
    className: "w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg flex justify-center items-center gap-2 disabled:opacity-50 border border-emerald-500/20"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "save",
    className: "w-4 h-4 ".concat(loading ? 'animate-spin' : '')
  }), loading ? 'در حال ایجاد بک‌آپ...' : 'بک‌آپ گیری و خروج'), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    disabled: loading,
    className: "flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition border border-white/5 disabled:opacity-50"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: onConfirm,
    disabled: loading,
    className: "flex-1 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 border border-red-500/20 font-bold transition shadow-lg disabled:opacity-50"
  }, "\u0641\u0642\u0637 \u062E\u0631\u0648\u062C"))))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال دریافت ورودی]
// یک فرم ساده مودال برای دریافت متن از کاربر (مثلاً برای تغییر نام دسته‌ها).
// ----------------------------------------------------------------------------------------------------
var InputModal = function InputModal(_ref5) {
  var isOpen = _ref5.isOpen,
    onClose = _ref5.onClose,
    onConfirm = _ref5.onConfirm,
    title = _ref5.title,
    label = _ref5.label,
    _ref5$initialValue = _ref5.initialValue,
    initialValue = _ref5$initialValue === void 0 ? "" : _ref5$initialValue;
  var _useState = useState(initialValue),
    _useState2 = _slicedToArray(_useState, 2),
    value = _useState2[0],
    setValue = _useState2[1];
  useEffect(function () {
    if (isOpen) setValue(initialValue);
  }, [isOpen, initialValue]);
  if (!isOpen) return null;
  return /*#__PURE__*/React.createElement(ModalOverlay, null, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-white/10 p-5 rounded-2xl max-w-sm w-full shadow-2xl animate-scale-in",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white mb-4"
  }, title), /*#__PURE__*/React.createElement("div", {
    className: "mb-4"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs text-gray-400 block mb-1"
  }, label), /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full px-3 py-2 text-sm",
    value: value,
    onChange: function onChange(e) {
      return setValue(e.target.value);
    },
    autoFocus: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return onConfirm(value);
    },
    className: "flex-1 py-2 rounded-lg bg-nexus-primary hover:bg-indigo-600 text-white text-xs font-bold transition"
  }, "\u062A\u0627\u06CC\u06CC\u062F"))));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: ورودی متنی نکسوس]
// کامپوننت Input سفارشی شده با استایل‌های پروژه (Glassmorphism).
// با استفاده از memo جهت بهینه‌سازی رندرینگ.
// ----------------------------------------------------------------------------------------------------
var NexusInput = memo(function (_ref6) {
  var label = _ref6.label,
    value = _ref6.value,
    onChange = _ref6.onChange,
    placeholder = _ref6.placeholder,
    _ref6$dir = _ref6.dir,
    dir = _ref6$dir === void 0 ? "ltr" : _ref6$dir,
    _ref6$type = _ref6.type,
    type = _ref6$type === void 0 ? "text" : _ref6$type,
    _ref6$className = _ref6.className,
    className = _ref6$className === void 0 ? "" : _ref6$className,
    list = _ref6.list,
    disabled = _ref6.disabled,
    onKeyPress = _ref6.onKeyPress,
    error = _ref6.error;
  return /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col ".concat(className)
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "text-xs mb-1 block font-medium ".concat(error ? 'text-red-400' : 'text-gray-400')
  }, label), /*#__PURE__*/React.createElement("input", {
    type: type,
    value: value === null || value === undefined ? "" : value,
    onChange: onChange,
    onKeyPress: onKeyPress,
    dir: dir,
    placeholder: placeholder,
    list: list,
    disabled: disabled,
    className: "nexus-input w-full px-3 py-2 text-sm placeholder-gray-500 ".concat(error ? '!border-red-500 focus:!border-red-500 !bg-red-500/10 placeholder-red-300/50' : '')
  }));
});

// ----------------------------------------------------------------------------------------------------
// [تگ: لیست کشویی نکسوس]
// کامپوننت Select سفارشی شده با استایل‌های پروژه.
// ----------------------------------------------------------------------------------------------------
var NexusSelect = memo(function (_ref7) {
  var label = _ref7.label,
    options = _ref7.options,
    value = _ref7.value,
    onChange = _ref7.onChange,
    _ref7$className = _ref7.className,
    className = _ref7$className === void 0 ? "" : _ref7$className,
    disabled = _ref7.disabled,
    error = _ref7.error;
  return /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col ".concat(className)
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs mb-1 block font-medium ".concat(error ? 'text-red-400' : 'text-gray-400')
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("select", {
    value: value === null || value === undefined ? "" : value,
    onChange: onChange,
    disabled: disabled,
    className: "nexus-input w-full px-3 py-2 text-sm appearance-none cursor-pointer disabled:cursor-not-allowed ".concat(error ? '!border-red-500 focus:!border-red-500 !bg-red-500/10' : ''),
    dir: "ltr"
  }, /*#__PURE__*/React.createElement("option", {
    value: "",
    className: "bg-slate-900 text-gray-400"
  }, "..."), (Array.isArray(options) ? options : []).map(function (opt) {
    return /*#__PURE__*/React.createElement("option", {
      key: opt,
      value: opt,
      className: "bg-slate-900"
    }, opt);
  })), /*#__PURE__*/React.createElement("i", {
    "data-lucide": "chevron-down",
    className: "absolute left-2 top-2.5 w-4 h-4 pointer-events-none ".concat(error ? 'text-red-400' : 'text-gray-500')
  })));
});

// راهنمای کوچک کنار متن («؟»): کلیک = باز شدن پاپ‌آپ راهنما روی همان بخش.
// اندازه عمداً هم‌اندازهٔ متن است تا کنار لیبل‌ها جا شود.
var GuideHelp = function GuideHelp(_ref8) {
  var section = _ref8.section,
    label = _ref8.label;
  if (!section) return null;
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": label ? "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC ".concat(label) : 'راهنمای بخش',
    title: "\u0645\u0634\u0627\u0647\u062F\u0647 \u062F\u0631 \u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0628\u0631\u0646\u0627\u0645\u0647",
    onClick: function onClick(event) {
      event.preventDefault();
      event.stopPropagation();
      window.dispatchEvent(new CustomEvent('open-user-guide', {
        detail: section
      }));
    },
    className: "inline-flex items-center justify-center h-4 min-w-[1rem] px-1 mx-1 rounded-full border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/20 text-[10px] leading-none font-bold align-middle shrink-0"
  }, "\u061F");
};

// سازگاری با کدهای قبلی: همان «؟» کنار حداقل موجودی، مستقیم به بخش minimum.
var MinimumStockGuide = function MinimumStockGuide() {
  return /*#__PURE__*/React.createElement(GuideHelp, {
    section: "minimum",
    label: "\u062D\u062F\u0627\u0642\u0644 \u0645\u0648\u062C\u0648\u062F\u06CC"
  });
};

// ----------------------------------------------------------------------------------------------------
// [تگ: صادرات جهانی]
// اتصال کامپوننت‌ها به شیء window جهت دسترسی در سایر فایل‌ها (بدون نیاز به ماژول لودر).
// ----------------------------------------------------------------------------------------------------
window.GuideHelp = GuideHelp;
window.MinimumStockGuide = MinimumStockGuide;
window.ModalOverlay = ModalOverlay;
window.ConfirmDialog = ConfirmDialog;
window.NotificationModal = NotificationModal;
window.ExitDialog = ExitDialog;
window.InputModal = InputModal;
window.NexusInput = NexusInput;
window.NexusSelect = NexusSelect;
