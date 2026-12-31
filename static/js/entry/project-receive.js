// ====================================================================================================
// نسخه: 0.2.09
// فایل: entry/project-receive.js
//
// توضیحات کلی ماژول:
// «ورود محصول از همان صفحهٔ ورود قطعه» (فاز ۱).
// تا ۰.۱۹۶ ورود محصول فقط از کارت پروژه در صفحهٔ مدیریت پروژه‌ها ممکن بود؛ حالا همان کادر
// جست‌وجوی صفحهٔ ورود، هم قطعه و هم پروژه را با «نام یا کد» پیدا می‌کند و ردیف پروژه در
// همان فهرست با پس‌زمینهٔ متفاوت (نیلی، هم‌خانوادهٔ تم) نشان داده می‌شود.
//   • کد پروژه فقط در صفحهٔ مدیریت پروژه‌ها تعیین می‌شود؛ این‌جا فقط تعداد و انبار وارد می‌شود.
//   • سند ورود همان اندپوینت محصول است (`POST /api/projects/<id>/stock_in`) و نام انبار در
//     متن سند می‌آید. موجودی محصول هنوز یک عدد کل است (تفکیک انبار در فاز ۲).
//   • هیچ موجودی خودکار ساخته نمی‌شود؛ فقط با ثبت خود کاربر (قانون ۱۶).
// ====================================================================================================

window.useProjectEntry = ({ tokens = [], codeFilter = '', notify } = {}) => {
    const { useState, useEffect, useMemo } = React;
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);

    // عبارت جست‌وجو: اولین شرط متنی (نام/کد/مشخصات/توضیحات) یا فیلتر کد
    const query = useMemo(() => {
        const fromTokens = (tokens || []).find(t => t && t.type === 'condition' && t.value && String(t.value).trim());
        if (fromTokens) return String(fromTokens.value).trim();
        return String(codeFilter || '').trim();
    }, [tokens, codeFilter]);

    useEffect(() => {
        if (!query) { setRows([]); return undefined; }
        let cancelled = false;
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const { ok, data } = await window.fetchAPI(`/projects/search?q=${encodeURIComponent(query)}`);
                if (cancelled) return;
                setRows(ok && Array.isArray(data) ? data : []);
            } catch (error) {
                if (!cancelled) setRows([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 250);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [query]);

    // ثبت ورود محصول؛ تایید فقط از پاسخ سرور
    const receive = async (project, { quantity, warehouseId, note }) => {
        const amount = parseInt(quantity, 10);
        if (!project) return { ok: false, error: 'پروژه انتخاب نشده است.' };
        if (!amount || amount <= 0) return { ok: false, error: 'تعداد باید عدد صحیح و بزرگ‌تر از صفر باشد.' };
        if (!project.has_code) return { ok: false, error: 'این پروژه کد محصول ندارد؛ اول در صفحهٔ مدیریت پروژه‌ها کدش را ثبت کنید.' };
        const { ok, data } = await window.fetchAPI(`/projects/${project.id}/stock_in`, {
            method: 'POST',
            body: { quantity: amount, note, warehouse_id: warehouseId || null },
        });
        if (ok && data && data.success === true) {
            setRows(previous => previous.map(row => (
                row.id === project.id ? { ...row, quantity: data.stock_quantity } : row
            )));
            const place = data.warehouse && data.warehouse.name ? ` در انبار «${data.warehouse.name}»` : '';
            if (notify && notify.show) {
                notify.show('ثبت شد', `${amount} عدد${place} به موجودی «${project.name}» اضافه شد؛ موجودی فعلی: ${data.stock_quantity} عدد.`, 'success');
            }
            return { ok: true, data };
        }
        const message = (data && data.error) || 'ثبت ورود محصول انجام نشد.';
        if (notify && notify.show) notify.show('ثبت نشد', message, 'error');
        return { ok: false, error: message };
    };

    return { query, rows, loading, receive };
};

// ردیف‌های پروژه در همان فهرست قطعات؛ پس‌زمینهٔ متفاوت تا با یک نگاه معلوم باشد پروژه است
window.EntryProjectRows = ({ rows = [], warehouses = [], onReceive }) => {
    const { useState } = React;
    const [openId, setOpenId] = useState(null);
    const [drafts, setDrafts] = useState({});

    if (!rows.length) return null;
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

    return (
        <>
            {rows.map(project => {
                const draft = draftOf(project.id);
                const isOpen = String(openId) === String(project.id);
                return (
                    <div key={`project-row-${project.id}`} className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-500/15 transition-all">
                        <div
                            data-testid="entry-project-row"
                            onClick={() => setOpenId(isOpen ? null : project.id)}
                            className="grid grid-cols-12 gap-2 items-center py-1.5 px-2 cursor-pointer"
                        >
                            <div dir="ltr" className="col-span-2 text-right text-indigo-300 font-mono text-[14px] font-bold tracking-tighter">
                                {project.code || '—'}
                            </div>
                            <div className="col-span-3 text-right flex flex-col justify-center gap-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-white text-lg font-black">{project.name}</span>
                                    <span className="text-[10px] font-bold text-indigo-200 bg-indigo-500/25 border border-indigo-400/40 rounded px-1.5 py-0.5">پروژه</span>
                                </div>
                                <div className="text-[10px] text-indigo-200/70">
                                    {project.has_code ? 'کد محصول ثبت شده است' : 'بدون کد محصول — اول در صفحهٔ پروژه‌ها کد بدهید'}
                                </div>
                            </div>
                            <div data-label="توضیحات" className="col-span-2 text-right text-xs text-gray-300">محصول ساخته‌شده</div>
                            <div data-label="تعداد" className="col-span-1 text-center">
                                {/* [۰.۱۹۸] عدد جمع کل است؛ با کلیک، سهم هر انبار باز می‌شود */}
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
                            <div className="col-span-2 text-center text-[11px] text-indigo-200/80">موجودی محصول</div>
                            <div className="col-span-1 text-center text-[11px] text-indigo-200/80">قیمت پروژه‌ای</div>
                            <div className="col-span-1 text-center">
                                <button
                                    type="button"
                                    onClick={(event) => { event.stopPropagation(); setOpenId(isOpen ? null : project.id); }}
                                    aria-label={`ورود محصول ${project.name}`}
                                    className="px-2 py-1 rounded-lg bg-indigo-500/30 hover:bg-indigo-500 text-white text-[11px] font-bold transition"
                                >
                                    ورود
                                </button>
                            </div>
                        </div>
                        {isOpen && (
                            <div className="grid grid-cols-12 gap-2 items-end px-2 pb-2 pt-1 border-t border-indigo-500/20">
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
        </>
    );
};
