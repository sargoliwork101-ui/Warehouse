// ====================================================================================================
// نسخه: 0.110
// فایل: Projects Page.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// صفحهٔ پروژه‌ها. از نسخهٔ ۰.۲۹ این فایل فقط منطق را به دو نمای جدا وصل می‌کند:
//   - projects page-list.js  → نمای فهرست پروژه‌ها
//   - projects page-bom.js   → نمای جزئیات پروژه و BOM
// خودِ منطق در «projects page-logic.js» است و دست‌نخورده مانده.
// ====================================================================================================

const ProjectsPage = ({ user, serverStatus }) => {
    const logic = window.useProjectsLogic(user, serverStatus);

    if (logic.view === 'list') {
        return window.renderProjectsList(logic);
    }

    return window.renderProjectsBOM(logic);
};

window.ProjectsPage = ProjectsPage;
