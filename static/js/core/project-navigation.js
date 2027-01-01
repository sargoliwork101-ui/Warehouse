// ====================================================================================================
// نسخه: 0.2.31
// فایل: core/project-navigation.js
// درخواست‌های یک‌بارمصرف ناوبری بین Entry و Projects؛ منطق صفحات در همین دو صفحه می‌ماند.
// ====================================================================================================

window.useProjectNavigation = ({ hasPerm, hasLicenseModule, setActiveTab, showNotify }) => {
    const { useState, useCallback, useRef } = React;
    const [projectRequest, setProjectRequest] = useState(null);
    const [entryProjectRequest, setEntryProjectRequest] = useState(null);
    const sequence = useRef(0);

    const clearProjectRequest = useCallback(() => setProjectRequest(null), []);
    const clearEntryProjectRequest = useCallback(() => setEntryProjectRequest(null), []);

    // Entry -> Projects: همان قرارداد قبلی BOM، کپی و حذف حفظ می‌شود.
    const openProject = useCallback((projectId, action = 'bom') => {
        if (!projectId) return;
        if (!hasPerm('projects')) {
            showNotify('دسترسی لازم نیست', 'برای باز کردن پروژه به مجوز مدیریت پروژه‌ها نیاز دارید.', 'error');
            return;
        }
        sequence.current += 1;
        setProjectRequest({ projectId, action, key: sequence.current });
        setActiveTab('projects');
    }, [hasPerm, showNotify, setActiveTab]);

    // Projects -> Entry: فقط شناسه و عمل ارسال می‌شود؛ کد پروژه از سرور خوانده می‌شود.
    const openProjectEntry = useCallback((projectId, action = 'stock') => {
        if (!projectId) return;
        if (!hasPerm('projects')) {
            showNotify('دسترسی لازم نیست', 'برای باز کردن پروژه به مجوز مدیریت پروژه‌ها نیاز دارید.', 'error');
            return;
        }
        if (!hasPerm('entry')) {
            showNotify('دسترسی لازم نیست', 'برای ورود محصول به مجوز ورود قطعه نیاز دارید.', 'error');
            return;
        }
        if (!hasLicenseModule('projects') || !hasLicenseModule('entry')) {
            showNotify('ماژول در دسترس نیست', 'برای این عملیات باید هر دو ماژول پروژه و ورود قطعه فعال باشند.', 'error');
            return;
        }
        sequence.current += 1;
        setEntryProjectRequest({ projectId, action, key: sequence.current });
        setActiveTab('entry');
    }, [hasPerm, hasLicenseModule, showNotify, setActiveTab]);

    return {
        projectRequest, openProject, clearProjectRequest,
        entryProjectRequest, openProjectEntry, clearEntryProjectRequest,
    };
};
