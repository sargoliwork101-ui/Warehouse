// ====================================================================================================
// نسخه: 0.131
// فایل: projects/page.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// صفحهٔ پروژه‌ها. از نسخهٔ ۰.۲۹ این فایل فقط منطق را به دو نمای جدا وصل می‌کند:
//   - projects/list.js  → نمای فهرست پروژه‌ها
//   - projects/bom.js   → نمای جزئیات پروژه و BOM
// خودِ منطق در «projects/logic.js» است و دست‌نخورده مانده.
// ====================================================================================================

const ProjectsPage = ({ user, serverStatus, globalConfig, projectConfig }) => {
    const logic = window.useProjectsLogic(user, serverStatus, globalConfig, projectConfig);

    if (logic.view === 'list') {
        return window.renderProjectsList(logic);
    }

    return window.renderProjectsBOM(logic);
};

window.ProjectsPage = ProjectsPage;
