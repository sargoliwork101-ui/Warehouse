// ====================================================================================================
// نسخه: 0.2.31
// فایل: entry/project-stock.jsx
// پنجرهٔ بزرگ ورود محصول: مشخصات پروژه فقط خواندنی است و فقط سند موجودی ساخته می‌شود.
// ====================================================================================================

window.EntryProjectStock = ({
    project, projectConfig = null, warehouses = [], onReceive, onClose, onSaved, serverStatus = true,
}) => {
    const { useState, useEffect, useRef } = React;
    const [details, setDetails] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [draft, setDraft] = useState({ quantity: '', warehouseId: '', note: '' });
    const [isSaving, setIsSaving] = useState(false);
    const notify = window.useNotify ? window.useNotify() : { show: (title, message) => console.log(title, message) };
    const form = window.useProjectForm(projectConfig, null);
    const formRef = useRef(form);
    formRef.current = form;

    useEffect(() => {
        let active = true;
        setDetails(null);
        setLoadError('');
        window.fetchAPI(`/projects/${project.id}/details`)
            .then(({ ok, data }) => {
                if (!active) return;
                if (ok && data && data.project) {
                    setDetails(data.project);
                    formRef.current.openProjectForm(data.project);
                } else {
                    setLoadError((data && data.error) || 'جزئیات پروژه خوانده نشد.');
                }
            })
            .catch(() => { if (active) setLoadError('ارتباط با سرور برقرار نشد.'); });
        return () => { active = false; };
    }, [project.id]);

    useEffect(() => {
        const onKeyDown = event => {
            if (event.key === 'Escape' && !isSaving) onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isSaving, onClose]);

    const update = (key, value) => setDraft(previous => ({ ...previous, [key]: value }));
    const close = () => { if (!isSaving) onClose(); };
    const submit = async () => {
        const amount = parseInt(draft.quantity, 10);
        if (!amount || amount <= 0) {
            notify.show('تعداد نامعتبر', 'تعداد باید عدد صحیح و بزرگ‌تر از صفر باشد.', 'error');
            return;
        }
        setIsSaving(true);
        try {
            const result = await onReceive(project, { ...draft, quantity: amount });
            if (result && result.ok) {
                onClose();
                if (onSaved) await onSaved();
            }
        } finally {
            setIsSaving(false);
        }
    };

    const current = details || project;
    const formData = form.projectForm;
    const category = formData.category || current.category || 'PRJ';
    const settings = form.selectedProjectConfig || {};
    const currentStock = current.stock_quantity ?? current.quantity ?? 0;
    const optionsFor = key => {
        const value = formData.attributes?.[key] || '';
        const options = Array.isArray(settings[key]) ? settings[key] : [];
        return value && !options.includes(value) ? [value, ...options] : options;
    };

    return ReactDOM.createPortal(
        <div className="entry-overlay-backdrop" onClick={event => { if (event.target === event.currentTarget) close(); }}>
            <div className="entry-overlay-dialog" role="dialog" aria-modal="true" aria-label={`افزودن موجودی ${project.name}`} data-testid="entry-project-stock-dialog">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-nexus-primary shrink-0"></div>
                <div className="entry-overlay-header">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-base lg:text-lg font-bold text-white flex items-center gap-2">
                            <i data-lucide="package-plus" className="w-5 h-5 text-emerald-400"></i>
                            <span>افزودن موجودی پروژه</span>
                        </h2>
                        <span dir="ltr" className="text-[10px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-1 font-mono">{project.code || current.code || 'بدون کد'}</span>
                    </div>
                    <button type="button" onClick={close} aria-label="بستن فرم افزودن موجودی" className="text-xs text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition">بستن ×</button>
                </div>

                <div className="entry-overlay-body entry-form-scroll custom-scroll space-y-4">
                    {loadError ? (
                        <div className="p-6 text-center text-red-300" role="alert">{loadError}</div>
                    ) : !details ? (
                        <div className="p-8 text-center text-gray-400">در حال خواندن مشخصات پروژه…</div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
                                    <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2">۱. مشخصات پروژه (فقط خواندنی)</div>
                                    <div>
                                        <h3 className="text-lg font-black text-white">{current.name}</h3>
                                        <p className="text-xs text-gray-400 mt-1">{current.description || 'توضیحی ثبت نشده است.'}</p>
                                    </div>
                                    <label className="block text-xs text-gray-400">دستهٔ پروژه</label>
                                    <select value={category} disabled className="nexus-input w-full px-3 py-2 text-sm disabled:opacity-70">
                                        {Object.entries(form.projectCategories).map(([key, value]) => <option key={key} value={key}>{value.label || key} ({key})</option>)}
                                    </select>
                                    {form.projectFieldKeys.length > 0 && (
                                        <div className="space-y-3 border-t border-white/5 pt-4">
                                            <h4 className="text-xs font-bold text-gray-400">لیست‌های همین دسته</h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {form.projectFieldKeys.map(key => {
                                                    const field = settings.fields?.[key] || {};
                                                    const label = field.label || (key === 'paramOptions' && settings.paramLabel) || form.projectListLabels[key];
                                                    return <window.NexusSelect key={key} label={label} options={optionsFor(key)} value={formData.attributes?.[key] || ''} onChange={() => {}} disabled />;
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </section>

                                <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
                                    <div className="text-xs font-bold text-emerald-300 border-b border-white/10 pb-2">۲. ورود به موجودی</div>
                                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-200">
                                        موجودی فعلی این پروژه: <strong className="font-mono text-base">{currentStock}</strong> عدد
                                    </div>
                                    <window.NexusInput label="تعداد ورود *" type="number" value={draft.quantity} onChange={event => update('quantity', event.target.value)} placeholder="مثلاً ۵" disabled={!serverStatus || isSaving} />
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">انبار</label>
                                        <select value={draft.warehouseId} onChange={event => update('warehouseId', event.target.value)} disabled={!serverStatus || isSaving} className="nexus-input w-full px-3 py-2 text-sm">
                                            <option value="">انبار پیش‌فرض</option>
                                            {warehouses.filter(warehouse => warehouse.is_active).map(warehouse => <option key={`stock-dialog-wh-${warehouse.id}`} value={warehouse.id}>{warehouse.name}</option>)}
                                        </select>
                                    </div>
                                    <window.NexusInput label="توضیح (اختیاری)" value={draft.note} onChange={event => update('note', event.target.value)} placeholder="مثلاً سری اول تولید" dir="rtl" disabled={!serverStatus || isSaving} />
                                </section>
                            </div>
                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 text-xs text-blue-200">
                                با ثبت این فرم فقط یک سند ورود برای موجودی همین پروژه ساخته می‌شود؛ مشخصات پروژه و BOM آن تغییر نمی‌کنند.
                            </div>
                        </>
                    )}
                </div>

                <div className="entry-overlay-footer">
                    <span className="text-[11px] text-gray-400">مشخصات و لیست‌ها از تنظیمات پروژه خوانده می‌شوند.</span>
                    <div className="flex items-center gap-2">
                        <button type="button" onClick={close} disabled={isSaving} className="h-10 px-5 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition disabled:opacity-40">انصراف</button>
                        <button type="button" onClick={submit} disabled={!serverStatus || !details || isSaving} className="h-10 px-7 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-600 to-nexus-primary shadow-lg transition disabled:opacity-40 flex items-center justify-center gap-2">
                            {isSaving ? 'در حال ثبت…' : 'ثبت ورود به انبار'}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};
