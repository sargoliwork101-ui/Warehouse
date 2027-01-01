// ====================================================================================================
// نسخه: 0.2.31
// فایل: entry/project-editor.jsx
// همان فرم مدیریت پروژه، در بازشوندهٔ صفحهٔ ورود؛ BOM این فرم بازنویسی نمی‌شود.
// ====================================================================================================

window.EntryProjectEditor = ({ projectId, projectConfig = null, onClose, onSaved }) => {
    const { useState, useEffect } = React;
    const [project, setProject] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const notify = window.useNotify ? window.useNotify() : { show: (title, message) => console.log(title, message) };
    const form = window.useProjectForm(projectConfig, null);

    useEffect(() => {
        let active = true;
        setProject(null);
        setLoadError('');
        (async () => {
            try {
                const { ok, data } = await window.fetchAPI(`/projects/${projectId}/details`);
                if (!active) return;
                if (ok && data && data.project) {
                    setProject(data.project);
                    form.openProjectForm(data.project);
                } else {
                    setLoadError((data && data.error) || 'جزئیات پروژه خوانده نشد.');
                }
            } catch (error) {
                if (active) setLoadError('ارتباط با سرور برقرار نشد.');
            }
        })();
        return () => { active = false; };
    }, [projectId]);

    window.useLucide([project, form.projectForm.category, isSaving]);

    const save = async () => {
        const current = form.projectForm;
        if (!current.name || !current.name.trim()) {
            notify.show('خطا', 'نام پروژه الزامی است.', 'error');
            return;
        }
        const missingRequired = form.projectFieldKeys.find(key => form.selectedProjectConfig.fields?.[key]?.required
            && !String(current.attributes?.[key] || '').trim());
        if (missingRequired) {
            const message = `فیلد «${form.selectedProjectConfig.fields[missingRequired].label || form.projectListLabels[missingRequired]}» الزامی است.`;
            form.setProjectAttributeError(message);
            notify.show('خطا', message, 'error');
            return;
        }
        if (!current.id && !(current.code || '').trim()) {
            const message = 'کد پروژه الزامی است: سه کاراکتر پیشوند دسته و نه رقم.';
            form.setProjectCodeError(message);
            notify.show('خطا', message, 'error');
            return;
        }
        setIsSaving(true);
        try {
            const { ok, data } = await window.fetchAPI('/projects/save', { method: 'POST', body: current });
            if (ok && data && data.success === true) {
                form.setProjectCodeError('');
                form.setProjectAttributeError('');
                notify.show('موفقیت', 'تغییرات پروژه ذخیره شد.', 'success');
                if (onSaved) onSaved(data);
                else if (onClose) onClose();
            } else {
                const message = (data && data.error) || 'سرور تغییرات را تایید نکرد.';
                if (data?.field === 'attributes') form.setProjectAttributeError(message);
                if (data?.field === 'code' || data?.field === 'prefix') form.setProjectCodeError(message);
                notify.show('ثبت انجام نشد', message, 'error');
            }
        } catch (error) {
            notify.show('خطا', 'ارتباط با سرور برقرار نشد.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    if (!project) {
        return (
            <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70" role="dialog" aria-label="ویرایش پروژه">
                <div className="glass-panel bg-[#0f172a] border border-white/10 rounded-2xl p-6 text-center text-gray-300">
                    <span>{loadError || 'در حال خواندن جزئیات پروژه…'}</span>
                    <div className="mt-4"><button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-white/5 text-white">بستن</button></div>
                </div>
            </div>
        );
    }

    const {
        projectForm, setProjectForm, projectCodeError, setProjectCodeError,
        projectAttributeError, projectCategories, projectFieldKeys, projectListLabels,
        selectedProjectConfig, handleProjectCategoryChange, handleProjectAttributeChange,
    } = form;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" dir="rtl" onClick={onClose}>
            <div role="dialog" aria-label="ویرایش پروژه" className="glass-panel border border-white/10 p-6 rounded-[2rem] max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl bg-[#0f172a]/95 text-right" onClick={event => event.stopPropagation()}>
                <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
                    <i data-lucide="edit-3" className="text-blue-400"></i> ویرایش پروژه
                </h3>
                <div className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 mr-2">نام پروژه *</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-white font-bold outline-none focus:border-nexus-primary" value={projectForm.name} onChange={event => setProjectForm({ ...projectForm, name: event.target.value })} placeholder="نام مدل یا نام مشتری..." />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 mr-2">دستهٔ پروژه *</label>
                        <select data-project-category value={projectForm.category || 'PRJ'} onChange={event => handleProjectCategoryChange(event.target.value)} className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-white outline-none focus:border-nexus-primary">
                            {Object.entries(projectCategories).map(([key, settings]) => <option key={key} value={key}>{settings.label || key} ({key})</option>)}
                        </select>
                    </div>
                    {projectFieldKeys.length > 0 && (
                        <div className="space-y-3 border-t border-white/5 pt-4">
                            <h4 className="text-xs font-bold text-gray-400">مشخصات همین دسته</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {projectFieldKeys.map(key => {
                                    const field = selectedProjectConfig.fields?.[key] || {};
                                    const label = field.label || (key === 'paramOptions' && selectedProjectConfig.paramLabel) || projectListLabels[key];
                                    return <window.NexusSelect key={key} label={`${label}${field.required ? ' *' : ''}`} options={selectedProjectConfig[key] || []} value={projectForm.attributes?.[key] || ''} onChange={event => handleProjectAttributeChange(key, event.target.value)} />;
                                })}
                            </div>
                        </div>
                    )}
                    {projectAttributeError && <p data-project-attribute-error role="alert" className="text-[10px] text-red-300 font-bold">{projectAttributeError}</p>}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 mr-2">کد پروژه <span className="text-amber-400">*</span></label>
                        <div className="flex items-center gap-2">
                            <input dir="ltr" maxLength={12} className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-center text-white font-mono font-bold tracking-widest outline-none focus:border-nexus-primary" value={projectForm.code || ''} data-project-code-error={projectCodeError || undefined} onChange={event => { setProjectCodeError(''); setProjectForm({ ...projectForm, code: event.target.value.toUpperCase().replace(/\s/g, '') }); }} placeholder="PRJ000000001" />
                            <span className="text-[10px] text-gray-500 font-mono shrink-0">{(projectForm.code || '').length} / 12</span>
                        </div>
                        {(() => {
                            const value = (projectForm.code || '').toUpperCase();
                            if (!value) return <p className="text-[10px] text-amber-400/90 font-bold mr-2">سه کاراکتر (حرف/رقم/نماد) + نه رقم (مثل PRJ000000001) — برای پروژهٔ جدید اجباری است.</p>;
                            if (!/^[^\s\-.]{3}[0-9]{9}$/.test(value)) return <p className="text-[10px] text-rose-400 font-bold mr-2">قالب درست نیست: ۳ کاراکتر (حرف/رقم/نماد) + ۹ رقم، بدون فاصله و خط تیره.</p>;
                            return <p className="text-[10px] text-emerald-400 font-bold mr-2">✓ قالب درست است؛ یکتایی را سرور هنگام ذخیره بررسی می‌کند.</p>;
                        })()}
                        {projectCodeError && <p data-project-code-error={projectCodeError} role="alert" className="text-[10px] text-red-300 font-bold mr-2">{projectCodeError}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 mr-2">توضیحات</label>
                        <textarea className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white text-sm min-h-[100px] resize-none outline-none focus:border-nexus-primary" value={projectForm.description} onChange={event => setProjectForm({ ...projectForm, description: event.target.value })} />
                    </div>
                    <div className="flex gap-4 pt-2">
                        <button type="button" onClick={onClose} disabled={isSaving} className="flex-1 py-3 rounded-2xl bg-white/5 text-gray-300 font-bold hover:bg-white/10 transition disabled:opacity-40">انصراف</button>
                        <button type="button" onClick={save} disabled={isSaving} className="flex-[2] py-3 rounded-2xl bg-nexus-primary text-white font-black shadow-lg hover:bg-indigo-600 transition disabled:opacity-40">{isSaving ? 'در حال ذخیره…' : 'ذخیره نهایی'}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
