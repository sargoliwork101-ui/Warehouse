// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/dashboard.js
"use strict";

// ====================================================================================================
// نسخه: 0.20
// فایل: core/dashboard.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این صفحه اولین نمایی است که کاربر پس از ورود مشاهده می‌کند (داشبورد اصلی).
// وظیفه آن نمایش کارت‌های میانبر (Shortcuts) برای دسترسی سریع به بخش‌های مختلف سیستم است.
//
// ویژگی‌های کلیدی:
// ۱. نمایش پویا بر اساس سطح دسترسی کاربر (فقط کارت‌هایی که کاربر مجوز دارد نمایش داده می‌شوند).
// ۲. طراحی بصری جذاب با آیکون‌های رنگی و افکت‌های هاور.
// ۳. کارت ویژه "تاریخچه تراکنش‌ها" که به صورت عریض در پایین صفحه قرار می‌گیرد.
// ۴. نمایش اطلاعات کاربر جاری و نقش او در هدر صفحه.
// ====================================================================================================

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت صفحه داشبورد]
// ورودی‌ها (Props):
// - setView: تابعی برای تغییر تب فعال در کامپوننت والد (Main Application).
// - user: اطلاعات کاربر لاگین شده.
// - hasPerm: تابع کمکی برای چک کردن دسترسی کاربر به هر ماژول.
// ----------------------------------------------------------------------------------------------------
var DashboardPage = function DashboardPage(_ref) {
  var setView = _ref.setView,
    user = _ref.user,
    hasPerm = _ref.hasPerm;
  // تشخیص ادمین بودن برای نمایش متن نقش
  var isAdmin = user && (user.role === 'admin' || user.username === 'admin');

  // ------------------------------------------------------------------------------------------------
  // [تگ: تعریف کارت‌های داشبورد]
  // آرایه‌ای از اشیاء که مشخصات هر کارت را تعیین می‌کند.
  // - title: عنوان فارسی کارت
  // - icon: نام آیکون Lucide
  // - color: کلاس رنگی آیکون (Tailwind)
  // - desc: توضیحات کوتاه زیر عنوان
  // - view: نام تب متناظر (که با کلیک روی کارت فعال می‌شود)
  // - reqPerm: کلید دسترسی مورد نیاز برای دیدن این کارت
  // ------------------------------------------------------------------------------------------------
  var allItems = [{
    title: "ورود قطعه",
    icon: "package-plus",
    color: "text-green-400",
    desc: "افزودن و ویرایش قطعات",
    view: "entry",
    reqPerm: 'entry'
  }, {
    title: "برداشت قطعه",
    icon: "arrow-down-circle",
    color: "text-red-400",
    desc: "ثبت خروج قطعات مصرفی",
    view: "withdraw",
    reqPerm: 'withdraw'
  }, {
    title: "موجودی انبار",
    icon: "bar-chart-2",
    color: "text-blue-400",
    desc: "گزارش‌گیری و آمار",
    view: "inventory",
    reqPerm: 'inventory'
  }, {
    title: "تامین‌کنندگان",
    icon: "contact-2",
    color: "text-purple-400",
    desc: "مدیریت لیست فروشندگان",
    view: "contacts",
    reqPerm: 'contacts'
  }, {
    title: "مدیریت کاربران",
    icon: "users",
    color: "text-pink-400",
    desc: "تعریف کاربر و سطح دسترسی",
    view: "users",
    reqPerm: 'users'
  }, {
    title: "مدیریت لیست‌ها",
    icon: "list-checks",
    color: "text-orange-400",
    desc: "ویرایش پکیج‌ها و مشخصات",
    view: "management",
    reqPerm: 'management'
  }, {
    title: "پشتیبان‌گیری",
    icon: "database-backup",
    color: "text-teal-400",
    desc: "مدیریت فایل‌های بک‌آپ",
    view: "backup",
    reqPerm: 'backup'
  },
  // --- کارت تنظیمات سرور (اضافه شده در آپدیت‌های اخیر) ---
  {
    title: "تنظیمات سرور",
    icon: "server",
    color: "text-blue-400",
    desc: "مدیریت اتصال به MySQL",
    view: "server",
    reqPerm: 'server'
  },
  // --- کارت تاریخچه (Full Width) ---
  {
    title: "تاریخچه تراکنش‌ها",
    icon: "history",
    color: "text-amber-400",
    desc: "لاگ کامل خرید و ورود",
    view: "log",
    full: true,
    reqPerm: 'log'
  }];

  // ------------------------------------------------------------------------------------------------
  // [تگ: فیلترینگ دسترسی]
  // فیلتر کردن کارت‌ها بر اساس تابع hasPerm که از والد (Main Application) دریافت شده است.
  // این روش ایمن‌ترین راه است چون منطق دسترسی به صورت مرکزی مدیریت می‌شود.
  // ------------------------------------------------------------------------------------------------
  var visibleItems = allItems.filter(function (item) {
    return hasPerm(item.reqPerm);
  });

  // ------------------------------------------------------------------------------------------------
  // [تگ: اثر جانبی (Effect)]
  // رندر مجدد آیکون‌ها با کمی تاخیر برای اطمینان از اینکه DOM ساخته شده است.
  // ------------------------------------------------------------------------------------------------
  React.useEffect(function () {
    setTimeout(function () {
      if (window.lucide) window.lucide.createIcons();
    }, 100);
  }, [visibleItems]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر رابط کاربری]
  // ------------------------------------------------------------------------------------------------
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 p-8"
  }, /*#__PURE__*/React.createElement("header", {
    className: "mb-8 border-b border-white/5 pb-4"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-bold text-white tracking-tight"
  }, "\u062F\u0627\u0634\u0628\u0648\u0631\u062F \u0633\u06CC\u0633\u062A\u0645", /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "start",
    label: "\u062F\u0627\u0634\u0628\u0648\u0631\u062F"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-4 mt-2 text-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u06A9\u0627\u0631\u0628\u0631 \u0641\u0639\u0627\u0644: ", /*#__PURE__*/React.createElement("span", {
    className: "text-nexus-accent font-bold"
  }, user ? user.full_name || user.username : 'ناشناس')), /*#__PURE__*/React.createElement("span", {
    className: "text-gray-500"
  }, "|"), /*#__PURE__*/React.createElement("span", {
    className: "text-gray-400"
  }, "\u0646\u0642\u0634: ", /*#__PURE__*/React.createElement("span", {
    className: isAdmin ? "text-purple-400" : "text-blue-400"
  }, isAdmin ? 'مدیر سیستم' : 'اپراتور')))), visibleItems.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center h-64 text-gray-500 glass-panel rounded-2xl border border-white/5 animate-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "lock",
    className: "w-8 h-8 opacity-50 text-red-400"
  })), /*#__PURE__*/React.createElement("p", {
    className: "font-bold text-lg text-white"
  }, "\u062F\u0633\u062A\u0631\u0633\u06CC \u0645\u062D\u062F\u0648\u062F \u0634\u062F\u0647 \u0627\u0633\u062A"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs mt-1 text-gray-400"
  }, "\u062D\u0633\u0627\u0628 \u06A9\u0627\u0631\u0628\u0631\u06CC \u0634\u0645\u0627 \u0641\u0639\u0627\u0644 \u0627\u0633\u062A \u0627\u0645\u0627 \u0645\u062C\u0648\u0632 \u062F\u0633\u062A\u0631\u0633\u06CC \u0628\u0647 \u0647\u06CC\u0686 \u0645\u0627\u0698\u0648\u0644\u06CC \u0631\u0627 \u0646\u062F\u0627\u0631\u06CC\u062F."), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] mt-4 text-gray-600 bg-black/20 px-3 py-1 rounded"
  }, "\u0627\u06AF\u0631 \u0641\u06A9\u0631 \u0645\u06CC\u200C\u06A9\u0646\u06CC\u062F \u0627\u0634\u062A\u0628\u0627\u0647\u06CC \u0631\u062E \u062F\u0627\u062F\u0647\u060C \u0628\u0627 \u0645\u062F\u06CC\u0631 \u0633\u06CC\u0633\u062A\u0645 \u062A\u0645\u0627\u0633 \u0628\u06AF\u06CC\u0631\u06CC\u062F.")) :
  /*#__PURE__*/
  /* شبکه کارت‌ها (Grid) */
  React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto animate-in"
  }, visibleItems.map(function (item) {
    return /*#__PURE__*/React.createElement("div", {
      key: item.view,
      onClick: function onClick() {
        return setView(item.view);
      },
      className: "cursor-pointer group relative overflow-hidden glass-panel hover:border-nexus-primary/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] flex flex-col justify-between h-48 ".concat(item.full ? 'col-span-1 md:col-span-2 lg:col-span-4' : '')
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"
    }), /*#__PURE__*/React.createElement("div", {
      className: "relative z-10"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-slate-800/50 group-hover:bg-nexus-primary/20 transition-colors border border-white/5"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": item.icon,
      className: "w-6 h-6 ".concat(item.color)
    })), /*#__PURE__*/React.createElement("h3", {
      className: "text-xl font-bold text-white mb-1"
    }, item.title), /*#__PURE__*/React.createElement("p", {
      className: "text-gray-400 text-xs"
    }, item.desc)));
  })));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.DashboardPage = DashboardPage;
