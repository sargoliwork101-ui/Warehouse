// ====================================================================================================
// نسخه: 0.2.31
// فایل: projects/page.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// صفحهٔ پروژه‌ها. از نسخهٔ ۰.۲۹ این فایل فقط منطق را به دو نمای جدا وصل می‌کند:
//   - projects/list.js  → نمای فهرست پروژه‌ها
//   - projects/bom.js   → نمای جزئیات پروژه و BOM
// خودِ منطق در «projects/logic.js» است و دست‌نخورده مانده.
// ====================================================================================================

const ProjectsPage = ({ user, serverStatus, globalConfig, projectConfig, projectRequest = null, onProjectRequestHandled = null, onProjectEntryRequest = null }) => {
    const logic = window.useProjectsLogic(user, serverStatus, globalConfig, projectConfig);
    const handledRequest = React.useRef(null);

    // هر درخواست از Entry فقط یک‌بار اجرا می‌شود؛ سپس درخواست از App پاک می‌شود.
    React.useEffect(() => {
        if (!projectRequest || handledRequest.current === projectRequest.key) return;
        handledRequest.current = projectRequest.key;
        const { projectId, action } = projectRequest;
        const event = { stopPropagation() {} };
        if (action === 'bom') logic.handleOpenBOM({ id: projectId });
        if (action === 'delete') logic.handleDeleteProject(event, projectId);
        if (action === 'duplicate') logic.handleDuplicateProject(event, projectId);
        if (onProjectRequestHandled) onProjectRequestHandled();
    }, [projectRequest, onProjectRequestHandled]);

    if (logic.view === 'list') {
        return window.renderProjectsList(logic, onProjectEntryRequest);
    }

    return window.renderProjectsBOM(logic);
};

window.ProjectsPage = ProjectsPage;
