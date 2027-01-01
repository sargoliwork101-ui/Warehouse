// state و هندلرهای فرم پروژه؛ جدا از محاسبات BOM برای رعایت سقف خط فایل.
window.useProjectForm = (projectConfig = null, setIsModalOpen = null) => {
    const { useState } = React;
    const fallbackProjectConfig = {
        PRJ: {
            label: 'PRJ', icon: 'briefcase', prefix: 'PRJ', fields: {},
            units: [], paramOptions: [], tolerances: [], packages: [], techs: [],
            list5: [], list6: [], list7: [], list8: [], list9: [], list10: [],
        },
    };
    const projectCategories = projectConfig && Object.keys(projectConfig).length ? projectConfig : fallbackProjectConfig;
    const projectListLabels = {
        units: 'واحد', paramOptions: 'مقدار پارامتر', tolerances: 'تولرانس / ویژگی فنی',
        packages: 'پکیج', techs: 'تکنولوژی', list5: 'فیلد ۵', list6: 'فیلد ۶',
        list7: 'فیلد ۷', list8: 'فیلد ۸', list9: 'فیلد ۹', list10: 'فیلد ۱۰',
    };
    const projectListKeys = Object.keys(projectListLabels);
    const [projectForm, setProjectForm] = useState({ id: null, name: '', description: '', code: '', category: 'PRJ', attributes: {} });
    const [projectCodeError, setProjectCodeError] = useState('');
    const [projectAttributeError, setProjectAttributeError] = useState('');
    const selectedProjectCategory = projectForm.category || Object.keys(projectCategories)[0] || 'PRJ';
    const selectedProjectConfig = projectCategories[selectedProjectCategory] || {};
    const projectFieldKeys = projectListKeys.filter(key => {
        const field = selectedProjectConfig.fields?.[key] || {};
        if (field.visible === false) return false;
        return (Array.isArray(selectedProjectConfig[key]) && selectedProjectConfig[key].length > 0)
            || field.visible === true || field.required === true || !!field.label;
    });

    const openProjectForm = (project = null) => {
        setProjectCodeError('');
        setProjectAttributeError('');
        if (project) {
            let attributes = project.attributes || {};
            if (typeof attributes === 'string') {
                try { attributes = JSON.parse(attributes || '{}'); } catch (_) { attributes = {}; }
            }
            setProjectForm({
                ...project,
                category: project.category || 'PRJ',
                attributes: attributes && typeof attributes === 'object' ? attributes : {},
            });
        } else {
            const category = Object.keys(projectCategories)[0] || 'PRJ';
            setProjectForm({ id: null, name: '', description: '', code: '', category, attributes: {} });
        }
        if (setIsModalOpen) setIsModalOpen(true);
    };

    const handleProjectCategoryChange = (category) => {
        const settings = projectCategories[category] || {};
        const prefix = String(settings.prefix || (category === 'PRJ' ? 'PRJ' : '')).toUpperCase().substring(0, 3);
        setProjectForm(previous => {
            let code = previous.code || '';
            const compact = code.replace(/\s/g, '').toUpperCase();
            if (prefix && compact.length === 12 && /^\d{9}$/.test(compact.slice(-9))) {
                code = `${prefix}${compact.slice(-9)}`;
            } else if (prefix && compact.length === 9 && /^\d{9}$/.test(compact)) {
                code = `${prefix}${compact}`;
            }
            return { ...previous, category, attributes: {}, code };
        });
        setProjectCodeError('');
        setProjectAttributeError('');
    };

    const handleProjectAttributeChange = (key, value) => {
        setProjectForm(previous => ({
            ...previous,
            attributes: { ...(previous.attributes || {}), [key]: value },
        }));
        setProjectAttributeError('');
    };

    return {
        projectForm, setProjectForm,
        projectCodeError, setProjectCodeError,
        projectAttributeError, setProjectAttributeError,
        projectCategories, projectFieldKeys, projectListLabels, selectedProjectConfig,
        openProjectForm, handleProjectCategoryChange, handleProjectAttributeChange,
    };
};
