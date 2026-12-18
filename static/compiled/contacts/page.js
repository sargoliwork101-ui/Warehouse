// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/contacts/page.js
"use strict";

// ====================================================================================================
// نسخه: 0.113
// فایل: contacts/page.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل فقط شامل کدهای JSX و رابط کاربری صفحه مدیریت تامین‌کنندگان<window.GuideHelp section="contacts" label="تامین‌کنندگان" /> است.
// تمام منطق از طریق هوک useContactsLogic دریافت می‌شود.
// ====================================================================================================

var _React = React,
  useEffect = _React.useEffect;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی ContactsPage]
// ----------------------------------------------------------------------------------------------------
var ContactsPage = function ContactsPage(_ref) {
  var serverStatus = _ref.serverStatus;
  // بررسی بارگذاری فایل منطق (Safety Check)
  if (!window.useContactsLogic) {
    return /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-center justify-center h-full text-white space-y-4"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "loader-2",
      className: "w-10 h-10 animate-spin text-nexus-primary"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-gray-400 font-bold"
    }, "\u062F\u0631 \u062D\u0627\u0644 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0645\u0627\u0698\u0648\u0644 \u0645\u062E\u0627\u0637\u0628\u06CC\u0646..."));
  }

  // اتصال به لایه منطق
  var _window$useContactsLo = window.useContactsLogic(serverStatus),
    newContact = _window$useContactsLo.newContact,
    setNewContact = _window$useContactsLo.setNewContact,
    errors = _window$useContactsLo.errors,
    setErrors = _window$useContactsLo.setErrors,
    searchTerm = _window$useContactsLo.searchTerm,
    setSearchTerm = _window$useContactsLo.setSearchTerm,
    copyFeedback = _window$useContactsLo.copyFeedback,
    dismissCopyFeedback = _window$useContactsLo.dismissCopyFeedback,
    filteredContacts = _window$useContactsLo.filteredContacts,
    handleSave = _window$useContactsLo.handleSave,
    handleDelete = _window$useContactsLo.handleDelete,
    handleEdit = _window$useContactsLo.handleEdit,
    handleChange = _window$useContactsLo.handleChange,
    copyToClipboard = _window$useContactsLo.copyToClipboard,
    preventNonNumeric = _window$useContactsLo.preventNonNumeric;

  // هوک UI برای رفرش آیکون‌ها
  useLucide([filteredContacts.length, newContact.id, errors, searchTerm, copyFeedback]);
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-6 overflow-hidden flex flex-col h-full relative"
  }, copyFeedback && /*#__PURE__*/React.createElement("div", {
    className: "fixed z-[9999] bg-nexus-primary text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg border border-white/20 animate-zoom-in flex items-center gap-1",
    style: {
      top: copyFeedback.y + 15,
      left: copyFeedback.x + 15
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "check",
    className: "w-3 h-3"
  }), " \u06A9\u067E\u06CC \u0634\u062F!", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: dismissCopyFeedback,
    "aria-label": "\u0628\u0633\u062A\u0646 \u067E\u06CC\u0627\u0645 \u06A9\u067E\u06CC",
    title: "\u0628\u0633\u062A\u0646 \u067E\u06CC\u0627\u0645 \u06A9\u067E\u06CC",
    className: "px-1 text-white hover:text-gray-200"
  }, "\xD7")), /*#__PURE__*/React.createElement("header", {
    className: "h-16 shrink-0 border-b border-white/5 flex items-center justify-between mb-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-black text-white flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "contact-2",
    className: "text-nexus-primary w-6 h-6"
  }), "\u0645\u062F\u06CC\u0631\u06CC\u062A \u062A\u0627\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646"), /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-xs mt-1"
  }, "\u0644\u06CC\u0633\u062A \u062F\u0641\u062A\u0631\u0686\u0647 \u062A\u0644\u0641\u0646 \u0648 \u0622\u062F\u0631\u0633\u200C\u0647\u0627\u06CC \u062E\u0631\u06CC\u062F")), /*#__PURE__*/React.createElement("div", {
    className: "w-64 relative"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search",
    className: "absolute left-3 top-2.5 w-4 h-4 text-gray-500"
  }), /*#__PURE__*/React.createElement("input", {
    className: "nexus-input w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-black/20 focus:bg-black/40 border-white/10",
    placeholder: "\u062C\u0633\u062A\u062C\u0648 \u062F\u0631 \u0645\u062E\u0627\u0637\u0628\u06CC\u0646...",
    value: searchTerm,
    onChange: function onChange(e) {
      return setSearchTerm(e.target.value);
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "xl:col-span-8 overflow-y-auto custom-scroll pr-2 pb-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 gap-4"
  }, filteredContacts.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "col-span-full py-20 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/5 text-center"
  }, "\u0645\u062E\u0627\u0637\u0628\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F."), filteredContacts.map(function (c) {
    var isEditing = newContact.id === c.id;
    return /*#__PURE__*/React.createElement("div", {
      key: c.id,
      className: "glass-panel p-5 rounded-3xl border transition-all duration-300 group relative overflow-hidden flex flex-col gap-3 contact-card ".concat(isEditing ? 'border-nexus-primary bg-nexus-primary/5 ring-1 ring-nexus-primary/30' : 'border-white/5 hover:border-white/20')
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold border border-white/10 shadow-inner"
    }, c.name.charAt(0).toUpperCase()), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
      className: "font-bold text-white text-base truncate max-w-[200px]",
      title: c.name
    }, c.name), c.website && /*#__PURE__*/React.createElement("a", {
      href: c.website,
      target: "_blank",
      className: "text-[10px] text-blue-400 hover:underline flex items-center gap-1"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "globe",
      className: "w-3 h-3"
    }), " \u0648\u0628\u200C\u0633\u0627\u06CC\u062A"))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-1"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleEdit(c);
      },
      className: "p-2 rounded-xl transition-colors ".concat(isEditing ? 'bg-amber-500 text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-amber-400 hover:bg-amber-500/10')
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "pencil",
      className: "w-4 h-4"
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleDelete(c.id);
      },
      className: "p-2 rounded-xl bg-white/5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "trash-2",
      className: "w-4 h-4"
    })))), /*#__PURE__*/React.createElement("div", {
      className: "h-px bg-white/5 w-full"
    }), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 gap-2 text-xs"
    }, c.mobile && /*#__PURE__*/React.createElement("div", {
      onClick: function onClick(e) {
        return copyToClipboard(e, c.mobile);
      },
      className: "bg-black/20 p-2 rounded-xl border border-white/5 flex items-center gap-2 cursor-pointer hover:bg-black/40 transition group/item hover:border-nexus-primary/30"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "smartphone",
      className: "w-3 h-3"
    })), /*#__PURE__*/React.createElement("span", {
      className: "font-mono text-gray-300 group-hover/item:text-white transition-colors"
    }, c.mobile)), c.phone && /*#__PURE__*/React.createElement("div", {
      onClick: function onClick(e) {
        return copyToClipboard(e, c.phone);
      },
      className: "bg-black/20 p-2 rounded-xl border border-white/5 flex items-center gap-2 cursor-pointer hover:bg-black/40 transition group/item hover:border-nexus-primary/30"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "phone",
      className: "w-3 h-3"
    })), /*#__PURE__*/React.createElement("span", {
      className: "font-mono text-gray-300 group-hover/item:text-white transition-colors"
    }, c.phone)), c.fax && /*#__PURE__*/React.createElement("div", {
      className: "col-span-2 bg-black/10 p-2 rounded-xl border border-white/5 flex items-center gap-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-6 h-6 rounded-full bg-gray-500/10 flex items-center justify-center text-gray-400"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "printer",
      className: "w-3 h-3"
    })), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] text-gray-400"
    }, "\u0641\u06A9\u0633: "), /*#__PURE__*/React.createElement("span", {
      className: "font-mono text-gray-300"
    }, c.fax))), /*#__PURE__*/React.createElement("div", {
      className: "space-y-2"
    }, c.email && /*#__PURE__*/React.createElement("div", {
      onClick: function onClick(e) {
        return copyToClipboard(e, c.email);
      },
      className: "flex items-center gap-2 text-xs text-gray-400 hover:text-white cursor-pointer transition p-1 rounded hover:bg-white/5 hover:text-nexus-primary"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "mail",
      className: "w-3.5 h-3.5 text-orange-400"
    }), /*#__PURE__*/React.createElement("span", {
      className: "font-mono truncate"
    }, c.email)), /*#__PURE__*/React.createElement("div", {
      className: "flex items-start gap-2 text-xs text-gray-400 bg-white/5 p-2 rounded-xl"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "map-pin",
      className: "w-3.5 h-3.5 text-rose-400 mt-0.5 shrink-0"
    }), /*#__PURE__*/React.createElement("span", {
      className: "leading-relaxed"
    }, c.address))), c.notes && /*#__PURE__*/React.createElement("div", {
      className: "mt-auto pt-2 border-t border-dashed border-white/10 flex items-start gap-2"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": "sticky-note",
      className: "w-3 h-3 text-gray-500 mt-1 shrink-0"
    }), /*#__PURE__*/React.createElement("p", {
      className: "text-[11px] text-gray-400 leading-relaxed whitespace-pre-wrap"
    }, c.notes)));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "xl:col-span-4 h-full overflow-y-auto custom-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-white/10 rounded-2xl p-5 shadow-2xl relative bg-gradient-to-b from-white/5 to-[#020617] animate-fade-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-6 pb-4 border-b border-white/5 sticky top-0 bg-[#0f172a]/95 backdrop-blur z-10 -mx-5 px-5 -mt-5 pt-5 rounded-t-2xl"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-lg font-bold text-white flex items-center gap-2"
  }, newContact.id ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "user-cog",
    className: "text-nexus-accent w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-orange-100"
  }, "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u062E\u0627\u0637\u0628")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "user-plus",
    className: "text-emerald-400 w-5 h-5"
  }), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-100"
  }, "\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u062E\u0627\u0637\u0628"))), newContact.id && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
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
      setErrors({});
    },
    className: "px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-400 hover:text-white transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    dir: "rtl",
    label: "\u0646\u0627\u0645 \u0634\u0631\u06A9\u062A / \u0634\u062E\u0635 *",
    value: newContact.name,
    onChange: function onChange(e) {
      return handleChange('name', e.target.value);
    },
    disabled: !serverStatus,
    error: errors.name,
    placeholder: "\u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u0642\u0637\u0639\u0627\u062A..."
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0645\u0648\u0628\u0627\u06CC\u0644 *",
    dir: "ltr",
    maxLength: 11,
    onKeyPress: preventNonNumeric,
    value: newContact.mobile,
    onChange: function onChange(e) {
      return handleChange('mobile', e.target.value);
    },
    disabled: !serverStatus,
    error: errors.mobile,
    placeholder: "09..."
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u062A\u0644\u0641\u0646 *",
    dir: "ltr",
    maxLength: 11,
    onKeyPress: preventNonNumeric,
    value: newContact.phone,
    onChange: function onChange(e) {
      return handleChange('phone', e.target.value);
    },
    disabled: !serverStatus,
    error: errors.phone,
    placeholder: "021..."
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0641\u06A9\u0633",
    dir: "ltr",
    value: newContact.fax,
    onChange: function onChange(e) {
      return handleChange('fax', e.target.value);
    },
    disabled: !serverStatus
  }), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0648\u0628\u200C\u0633\u0627\u06CC\u062A",
    dir: "ltr",
    value: newContact.website,
    onChange: function onChange(e) {
      return handleChange('website', e.target.value);
    },
    disabled: !serverStatus,
    placeholder: "example.com"
  })), /*#__PURE__*/React.createElement(NexusInput, {
    label: "\u0627\u06CC\u0645\u06CC\u0644",
    dir: "ltr",
    value: newContact.email,
    onChange: function onChange(e) {
      return handleChange('email', e.target.value);
    },
    disabled: !serverStatus,
    placeholder: "info@example.com"
  }), /*#__PURE__*/React.createElement(NexusInput, {
    dir: "rtl",
    label: "\u0622\u062F\u0631\u0633 \u062F\u0642\u06CC\u0642 *",
    value: newContact.address,
    onChange: function onChange(e) {
      return handleChange('address', e.target.value);
    },
    disabled: !serverStatus,
    error: errors.address,
    placeholder: "\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646..."
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs mb-1 block font-medium text-gray-400"
  }, "\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u062A\u06A9\u0645\u06CC\u0644\u06CC"), /*#__PURE__*/React.createElement("textarea", {
    className: "nexus-input w-full px-3 py-2 text-sm min-h-[80px] resize-none bg-black/20 border-white/10 rounded-lg focus:border-nexus-primary/50",
    value: newContact.notes,
    onChange: function onChange(e) {
      return handleChange('notes', e.target.value);
    },
    disabled: !serverStatus
  })), /*#__PURE__*/React.createElement("button", {
    onClick: handleSave,
    disabled: !serverStatus,
    className: "w-full py-4 rounded-xl font-black text-white text-sm shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-2 ".concat(newContact.id ? 'bg-gradient-to-r from-nexus-accent to-blue-600' : 'bg-gradient-to-r from-nexus-primary to-indigo-600')
  }, newContact.id ? 'ذخیره تغییرات' : 'ثبت مخاطب جدید'))))));
};

// اتصال به فضای جهانی
window.ContactsPage = ContactsPage;
