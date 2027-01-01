// ====================================================================================================
// نسخه: 0.2.31
// فایل: entry/project-receive.js
//
// ردیف پروژه در همان فهرست ورود قطعه؛ قیمت هر عدد از پاسخ سرور می‌آید.
// جست‌وجو، ورود محصول، ویرایش، کپی و حذف همان قابلیت‌های ردیف قطعه را دارند.
// این فایل هیچ محاسبهٔ قیمتی در مرورگر انجام نمی‌دهد و BOM را تغییر نمی‌دهد.
// ====================================================================================================

window.useProjectEntry = ({ tokens = [], codeFilter = '', notify, projectConfig, onProjectAction = null, projectRequest = null, onProjectRequestHandled = null, onSearchCode = null } = {}) => {
    const { useState, useEffect, useMemo, useCallback, useRef } = React;
    const [rows, setRows] = useState([]);
    const [requestedProject, setRequestedProject] = useState(null);
    const [openRequest, setOpenRequest] = useState(null);
    const [loading, setLoading] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const handledRequest = useRef(null);
    const requestCallbacks = useRef({});
    const dialog = window.useDialog ? window.useDialog() : {
        ask: (title, message) => Promise.resolve(typeof window.confirm === 'function' ? window.confirm(`${title}\n\n${message}`) : false),
    };
    const notifyApi = notify || (window.useNotify ? window.useNotify() : { show: (title, message) => console.log(title, message) });
    requestCallbacks.current = { onSearchCode, onProjectRequestHandled, notifyApi };
    // نرخ انتخابی کاربر فقط به عنوان ورودی به سرور فرستاده می‌شود؛ قیمت در سرور حساب می‌شود.
    const manualUsd = window.useManualUsd ? window.useManualUsd(() => {}) : { selection: null };
    const lastUsd = window.readLastUsdInfo ? window.readLastUsdInfo() : null;
    const selectedRate = Number(manualUsd.selection?.price || (lastUsd && lastUsd.price) || 0);
    const refresh = useCallback(() => setReloadKey(value => value + 1), []);

    // عبارت جست‌وجو: اولین شرط متنی (نام/کد/مشخصات/توضیحات) یا فیلتر کد
    const query = useMemo(() => {
        const fromTokens = (tokens || []).find(t => t && t.type === 'condition' && t.value && String(t.value).trim());
        if (fromTokens) return String(fromTokens.value).trim();
        return String(codeFilter || '').trim();
    }, [tokens, codeFilter]);

    // اگر نتیجهٔ جست‌وجو هنوز پروژهٔ مقصد را نداد، همان پروژه با جزئیاتش نمایش داده می‌شود.
    const displayRows = useMemo(() => {
        if (!requestedProject) return rows;
        const matches = row => String(row.id) === String(requestedProject.id);
        if (!rows.some(matches)) return [requestedProject, ...rows];
        return rows.map(row => matches(row) ? { ...requestedProject, ...row } : row);
    }, [rows, requestedProject]);
    const rowsRef = useRef(displayRows);
    rowsRef.current = displayRows;

    useEffect(() => {
        if (!query) { setRows([]); return undefined; }
        let cancelled = false;
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const rateQuery = Number.isFinite(selectedRate) && selectedRate > 0
                    ? `&usd_rate=${encodeURIComponent(String(selectedRate))}` : '';
                const { ok, data } = await window.fetchAPI(`/projects/search?q=${encodeURIComponent(query)}${rateQuery}`);
                if (cancelled) return;
                setRows(ok && Array.isArray(data) ? data : []);
            } catch (error) {
                if (!cancelled) setRows([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 250);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [query, selectedRate, reloadKey]);

    // درخواست Projects -> Entry فقط یک‌بار مصرف می‌شود. جست‌وجو با کد همان پروژه انجام می‌شود.
    useEffect(() => {
        if (!projectRequest || handledRequest.current === projectRequest.key) return undefined;
        handledRequest.current = projectRequest.key;
        if (projectRequest.action !== 'stock') {
            if (requestCallbacks.current.onProjectRequestHandled) requestCallbacks.current.onProjectRequestHandled();
            return undefined;
        }
        let cancelled = false;
        const loadTarget = async () => {
            const callbacks = requestCallbacks.current;
            const existing = rowsRef.current.find(row => String(row.id) === String(projectRequest.projectId));
            let project = existing && existing.code ? existing : null;
            if (!project) {
                try {
                    const { ok, data } = await window.fetchAPI(`/projects/${projectRequest.projectId}/details`);
                    if (cancelled) return;
                    if (ok && data && data.project) project = data.project;
                    else {
                        callbacks.notifyApi.show('پروژه پیدا نشد', (data && data.error) || 'پروژهٔ مقصد خوانده نشد.', 'error');
                        if (callbacks.onProjectRequestHandled) callbacks.onProjectRequestHandled();
                        return;
                    }
                } catch (error) {
                    if (!cancelled) {
                        callbacks.notifyApi.show('خطای ارتباط', 'پروژهٔ مقصد از سرور خوانده نشد.', 'error');
                        if (callbacks.onProjectRequestHandled) callbacks.onProjectRequestHandled();
                    }
                    return;
                }
            }
            if (cancelled) return;
            if (!project.code) {
                callbacks.notifyApi.show('کد محصول لازم است', 'اول در صفحهٔ مدیریت پروژه‌ها کد محصول را ثبت کنید.', 'error');
                if (callbacks.onProjectRequestHandled) callbacks.onProjectRequestHandled();
                return;
            }
            const source = project === existing ? existing : project;
            const target = { ...source };
            target.has_code = true;
            target.quantity = existing && existing.quantity != null ? existing.quantity : (project.stock_quantity ?? project.quantity ?? 0);
            setRequestedProject(target);
            setOpenRequest({ projectId: target.id, key: projectRequest.key });
            if (callbacks.onSearchCode) callbacks.onSearchCode(target.code);
            if (callbacks.onProjectRequestHandled) callbacks.onProjectRequestHandled();
        };
        loadTarget();
        return () => { cancelled = true; };
    }, [projectRequest]);

    // ویرایش از Entry به BOM همان پروژه در صفحهٔ Projects هدایت می‌شود.
    const edit = (project) => {
        if (!onProjectAction) return false;
        onProjectAction(project, 'bom');
        return true;
    };

    // ثبت ورود محصول؛ تایید فقط از پاسخ سرور
    const receive = async (project, { quantity, warehouseId, note }) => {
        const amount = parseInt(quantity, 10);
        if (!project) return { ok: false, error: 'پروژه انتخاب نشده است.' };
        if (!amount || amount <= 0) return { ok: false, error: 'تعداد باید عدد صحیح و بزرگ‌تر از صفر باشد.' };
        if (!project.has_code) return { ok: false, error: 'این پروژه کد محصول ندارد؛ اول در صفحهٔ مدیریت پروژه‌ها کدش را ثبت کنید.' };
        try {
            const { ok, data } = await window.fetchAPI(`/projects/${project.id}/stock_in`, {
                method: 'POST',
                body: { quantity: amount, note, warehouse_id: warehouseId || null },
            });
            if (ok && data && data.success === true) {
                setRows(previous => {
                    const exists = previous.some(row => String(row.id) === String(project.id));
                    if (!exists) return [{ ...project, quantity: data.stock_quantity }, ...previous];
                    return previous.map(row => (
                        String(row.id) === String(project.id) ? { ...row, quantity: data.stock_quantity } : row
                    ));
                });
                setRequestedProject(previous => previous && String(previous.id) === String(project.id)
                    ? { ...previous, quantity: data.stock_quantity } : previous);
                const place = data.warehouse && data.warehouse.name ? ` در انبار «${data.warehouse.name}»` : '';
                if (notifyApi && notifyApi.show) {
                    notifyApi.show('ثبت شد', `${amount} عدد${place} به موجودی «${project.name}» اضافه شد؛ موجودی فعلی: ${data.stock_quantity} عدد.`, 'success');
                }
                return { ok: true, data };
            }
            const message = (data && data.error) || 'ثبت ورود محصول انجام نشد.';
            if (notifyApi && notifyApi.show) notifyApi.show('ثبت نشد', message, 'error');
            return { ok: false, error: message };
        } catch (error) {
            const message = 'ارتباط با سرور برقرار نشد.';
            if (notifyApi && notifyApi.show) notifyApi.show('ثبت نشد', message, 'error');
            return { ok: false, error: message };
        }
    };

    const duplicate = async (project) => {
        if (!project) return { ok: false };
        if (onProjectAction) {
            onProjectAction(project, 'duplicate');
            return { ok: true, handled: true };
        }
        if (!await dialog.ask('کپی پروژه', 'آیا از ایجاد نسخه کپی از این پروژه و BOM آن مطمئن هستید؟')) return { ok: false, cancelled: true };
        try {
            const { ok, data } = await window.fetchAPI(`/projects/duplicate/${project.id}`, { method: 'POST' });
            if (ok && data && data.success === true) {
                refresh();
                if (notifyApi && notifyApi.show) notifyApi.show('کپی شد', 'نسخهٔ کپی پروژه با BOM آن ساخته شد.', 'success');
                return { ok: true, data };
            }
            const message = (data && data.error) || 'کپی پروژه انجام نشد.';
            if (notifyApi && notifyApi.show) notifyApi.show('خطا', message, 'error');
            return { ok: false, error: message };
        } catch (error) {
            if (notifyApi && notifyApi.show) notifyApi.show('خطا', 'ارتباط با سرور برقرار نشد.', 'error');
            return { ok: false };
        }
    };

    const remove = async (project) => {
        if (!project) return { ok: false };
        if (onProjectAction) {
            onProjectAction(project, 'delete');
            return { ok: true, handled: true };
        }
        if (!await dialog.ask('حذف پروژه', 'آیا از حذف این پروژه و لیست BOM آن مطمئن هستید؟', 'danger')) return { ok: false, cancelled: true };
        try {
            const { ok, data } = await window.fetchAPI(`/projects/delete/${project.id}`, { method: 'DELETE' });
            if (ok && data && data.success === true) {
                refresh();
                if (notifyApi && notifyApi.show) notifyApi.show('حذف شد', 'پروژه و BOM آن حذف گردید.', 'success');
                return { ok: true, data };
            }
            const message = (data && data.error) || 'حذف پروژه انجام نشد.';
            if (notifyApi && notifyApi.show) notifyApi.show('خطا', message, 'error');
            return { ok: false, error: message };
        } catch (error) {
            if (notifyApi && notifyApi.show) notifyApi.show('خطا', 'ارتباط با سرور برقرار نشد.', 'error');
            return { ok: false };
        }
    };

    return { query, rows: displayRows, loading, edit, receive, duplicate, remove, refresh, projectConfig, openRequest };
};

// ردیف‌های پروژه در همان فهرست قطعات؛ ستون‌ها و عملیات هم‌خانوادهٔ ردیف قطعه‌اند.
window.EntryProjectRows = ({
    rows = [], warehouses = [], onReceive, onEdit, onDuplicate, onDelete, openRequest = null,
    projectConfig = null, globalConfig = null, serverStatus = true, onChanged,
}) => {
    const { useState, useEffect } = React;
    const [openId, setOpenId] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [stockProject, setStockProject] = useState(null);
    const [drafts, setDrafts] = useState({});

    // ناوبری Projects -> Entry همیشه فرم inline همین ردیف را باز می‌کند، نه مودال.
    useEffect(() => {
        if (!openRequest) return;
        setStockProject(null);
        setOpenId(openRequest.projectId);
    }, [openRequest]);

    const draftOf = (id) => drafts[id] || { quantity: '', warehouseId: '', note: '' };
    const update = (id, patch) => setDrafts(previous => ({ ...previous, [id]: { ...draftOf(id), ...patch } }));

    const submit = async (project) => {
        const draft = draftOf(project.id);
        const result = await onReceive(project, draft);
        if (result && result.ok) {
            setOpenId(null);
            update(project.id, { quantity: '', note: '' });
        }
    };

    const editProject = (project) => {
        if (onEdit && onEdit(project) !== false) return;
        setEditingId(project.id);
    };
    const openStock = (project) => {
        if (window.EntryProjectStock) setStockProject(project);
        else setOpenId(project.id);
    };

    const closeEditor = () => setEditingId(null);
    const savedEditor = () => {
        setEditingId(null);
        if (onChanged) onChanged();
    };

    return (
        <>
            {rows.map(project => {
                const draft = draftOf(project.id);
                const isOpen = String(openId) === String(project.id);
                const tomanPrice = project.unit_cost_toman_live;
                const usdPrice = project.unit_cost_usd_live;
                const usdLabel = window.formatEntryUsdPrice
                    ? window.formatEntryUsdPrice(usdPrice, globalConfig)
                    : (usdPrice == null ? '—' : Number(usdPrice).toFixed(3));
                return (
                    <div key={`project-row-${project.id}`} className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-500/15 transition-all">
                        <div
                            data-testid="entry-project-row"
                            onClick={() => setOpenId(isOpen ? null : project.id)}
                            onDoubleClick={event => {
                                if (event.target.closest('button, a, input, select, textarea')) return;
                                editProject(project);
                            }}
                            className="grid grid-cols-12 gap-2 items-center py-1.5 px-2 cursor-pointer"
                        >
                            <div dir="ltr" className="col-span-2 text-right text-indigo-300 font-mono text-[14px] font-bold tracking-tighter">
                                {project.code || '—'}
                            </div>
                            <div className="col-span-4 text-right flex flex-col justify-center gap-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-white text-lg font-black ltr font-sans tracking-wide">{project.name}</span>
                                    <span className="text-[10px] font-bold text-indigo-200 bg-indigo-500/25 border border-indigo-400/40 rounded px-1.5 py-0.5">پروژه</span>
                                </div>
                                <div className="text-[10px] text-indigo-200/70">
                                    {project.has_code ? 'کد محصول ثبت شده است' : 'بدون کد محصول — اول در صفحهٔ پروژه‌ها کد بدهید'}
                                </div>
                            </div>
                            <div data-label="توضیحات" className="col-span-2 text-right text-xs text-gray-300 entry-description-cell">
                                {project.description ? <span title={project.description} className="block truncate">{project.description}</span> : <span className="text-gray-600">—</span>}
                            </div>
                            <div data-label="تعداد" className="col-span-1 text-center">
                                {/* عدد جمع کل است؛ با کلیک، سهم هر انبار باز می‌شود */}
                                {window.StockBreakdown ? (
                                    <window.StockBreakdown
                                        partId={project.id}
                                        quantity={project.quantity}
                                        endpoint={`/projects/${project.id}/stock_breakdown`}
                                        title="موجودی محصول در انبارها"
                                    />
                                ) : (
                                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold font-mono">{project.quantity}</span>
                                )}
                            </div>
                            <div data-label="قیمت واحد" className="col-span-1 text-center text-[10px] text-amber-400 ltr font-mono whitespace-nowrap" data-project-price-toman={project.id}>
                                {tomanPrice != null ? (
                                    <>{Number(tomanPrice).toLocaleString()} <span className="text-[10px]">تومان</span></>
                                ) : <span className="text-[10px] text-gray-500">در انتظار نرخ دلار…</span>}
                            </div>
                            <div data-label="قیمت دلاری" className="col-span-1 text-center text-xs text-sky-400 font-mono" data-project-price-usd={project.id}>
                                <span dir="ltr" className="inline-flex items-center justify-center gap-1">
                                    {usdPrice != null && <i data-lucide="dollar-sign" aria-hidden="true" className="w-3 h-3 shrink-0"></i>}
                                    <span>{usdLabel}</span>
                                </span>
                            </div>
                            <div className="col-span-1 flex justify-center gap-1" data-project-actions={project.id}>
                                <button
                                    type="button"
                                    onClick={event => { event.stopPropagation(); openStock(project); }}
                                    disabled={!serverStatus || !project.has_code}
                                    title={project.has_code ? 'افزودن موجودی' : 'ابتدا کد محصول را در صفحهٔ پروژه‌ها ثبت کنید'}
                                    aria-label={`ورود محصول ${project.name}`}
                                    className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                                </button>
                                <button
                                    type="button"
                                    onClick={event => { event.stopPropagation(); editProject(project); }}
                                    disabled={!serverStatus}
                                    title="ویرایش پروژه"
                                    aria-label={`ویرایش پروژه ${project.name}`}
                                    className="w-7 h-7 rounded-full bg-nexus-primary/20 text-nexus-primary hover:bg-nexus-primary hover:text-white flex items-center justify-center transition-all shadow-lg hover:shadow-primary/50 disabled:opacity-30 disabled:cursor-not-allowed"
                                ><i data-lucide="pencil" className="w-5 h-5"></i></button>
                                <button
                                    type="button"
                                    onClick={event => { event.stopPropagation(); if (onDuplicate) onDuplicate(project); }}
                                    disabled={!serverStatus}
                                    title="کپی پروژه"
                                    aria-label={`کپی پروژه ${project.name}`}
                                    className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                                ><svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg></button>
                                <button
                                    type="button"
                                    onClick={event => { event.stopPropagation(); if (onDelete) onDelete(project); }}
                                    disabled={!serverStatus}
                                    title="حذف پروژه"
                                    aria-label={`حذف پروژه ${project.name}`}
                                    className="w-7 h-7 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                ><i data-lucide="trash-2" className="w-5 h-5"></i></button>
                            </div>
                        </div>
                        {isOpen && (
                            <div data-testid="entry-project-stock-inline" data-project-stock-id={project.id} className="grid grid-cols-12 gap-2 items-end px-2 pb-2 pt-1 border-t border-indigo-500/20">
                                <div className="col-span-3">
                                    <label className="block text-[10px] text-indigo-200/80 font-bold mb-1">تعداد ورود</label>
                                    <input
                                        type="number" min="1" value={draft.quantity} dir="ltr"
                                        onChange={event => update(project.id, { quantity: event.target.value })}
                                        className="w-full bg-black/40 border border-indigo-400/30 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-400"
                                        placeholder="مثلاً ۵"
                                    />
                                </div>
                                <div className="col-span-3">
                                    <label className="block text-[10px] text-indigo-200/80 font-bold mb-1">انبار</label>
                                    <select
                                        value={draft.warehouseId}
                                        onChange={event => update(project.id, { warehouseId: event.target.value })}
                                        className="nexus-input w-full px-2 py-1.5 text-xs cursor-pointer"
                                    >
                                        <option value="">انبار پیش‌فرض</option>
                                        {warehouses.filter(w => w.is_active).map(w => (
                                            <option key={`project-wh-${w.id}`} value={w.id}>{w.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-span-4">
                                    <label className="block text-[10px] text-indigo-200/80 font-bold mb-1">توضیح (اختیاری)</label>
                                    <input
                                        value={draft.note}
                                        onChange={event => update(project.id, { note: event.target.value })}
                                        className="w-full bg-black/40 border border-indigo-400/30 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-400"
                                        placeholder="مثلاً سری اول تولید"
                                    />
                                </div>
                                <div className="col-span-2 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => submit(project)}
                                        className="w-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                                    >
                                        ثبت ورود
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
            {stockProject && window.EntryProjectStock && (
                <window.EntryProjectStock
                    project={stockProject}
                    projectConfig={projectConfig}
                    warehouses={warehouses}
                    onReceive={onReceive}
                    onClose={() => setStockProject(null)}
                    onSaved={onChanged}
                    serverStatus={serverStatus}
                />
            )}
            {editingId && window.EntryProjectEditor && (
                <window.EntryProjectEditor
                    projectId={editingId}
                    projectConfig={projectConfig}
                    onClose={closeEditor}
                    onSaved={savedEditor}
                />
            )}
        </>
    );
};
