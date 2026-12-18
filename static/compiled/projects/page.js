// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/projects/page.js
"use strict";

// ====================================================================================================
// نسخه: 0.113
// فایل: projects/page.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// صفحهٔ پروژه‌ها. از نسخهٔ ۰.۲۹ این فایل فقط منطق را به دو نمای جدا وصل می‌کند:
//   - projects/list.js  → نمای فهرست پروژه‌ها
//   - projects/bom.js   → نمای جزئیات پروژه و BOM
// خودِ منطق در «projects/logic.js» است و دست‌نخورده مانده.
// ====================================================================================================

var ProjectsPage = function ProjectsPage(_ref) {
  var user = _ref.user,
    serverStatus = _ref.serverStatus;
  var logic = window.useProjectsLogic(user, serverStatus);
  if (logic.view === 'list') {
    return window.renderProjectsList(logic);
  }
  return window.renderProjectsBOM(logic);
};
window.ProjectsPage = ProjectsPage;
