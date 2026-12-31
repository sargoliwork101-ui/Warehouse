// ====================================================================================================
// نسخه: 0.2.06
// فایل: projects/stock.js
//
// توضیحات کلی فایل:
// «ورود محصول به انبار» — دکمه و مودال مستقل. همراستا با نرم‌افزارهای انبارداری دنیا:
// موجودی فقط با سندِ ثبت‌شده توسط خود کاربر ساخته می‌شود و هرگز خودکار نیست.
// این فایل state خودش را دارد و هیچ خطی از منطق پروژه‌ها (logic.js) را تغییر نمی‌دهد.
// ====================================================================================================

// بازکنندهٔ مودال برای دکمه‌های داخل کارت پروژه (یک نمونهٔ زنده در صفحه وجود دارد)
let openStockEntry = null;
window.openProjectStockEntry = (project) => {
    if (typeof openStockEntry === 'function') openStockEntry(project || null);
};

window.ProjectsStockEntry = ({ projects, onSaved }) => {
    const { useState, useEffect } = React;
    const notify = window.useNotify ? window.useNotify() : { show: (t, m) => console.log(t, m) };

    const [isOpen, setIsOpen] = useState(false);
    const [targetId, setTargetId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [note, setNote] = useState('');
    const [warehouseId, setWarehouseId] = useState('');
    const [warehouses, setWarehouses] = useState([]);
    const [isSaving, setIsSaving] = useState(false);

    const coded = (projects || []).filter(p => p && p.code);
    const target = coded.find(p => String(p.id) === String(targetId)) || null;

    useEffect(() => {
        openStockEntry = (project) => {
            const id = project && project.code ? String(project.id) : (coded[0] ? String(coded[0].id) : '');
            setTargetId(id);
            setQuantity('');
            setNote('');
            setIsOpen(true);
        };
        return () => { openStockEntry = null; };
    }, [projects]);

    // [۰.۱۹۸] موجودی محصول در هر انبار جداست؛ پس انبار باید انتخاب شود (پیش‌فرض = انبار اصلی)
    useEffect(() => {
        if (!isOpen || warehouses.length) return;
        (async () => {
            try {
                const { ok, data } = await window.fetchAPI('/warehouses');
                if (ok && Array.isArray(data)) setWarehouses(data.filter(w => w.is_active !== 0));
            } catch (error) {
                setWarehouses([]);
            }
        })();
    }, [isOpen]);

    const close = () => { if (!isSaving) setIsOpen(false); };

    const submit = async () => {
        if (!targetId) return notify.show('خطا', 'اول پروژهٔ دارای کد را انتخاب کنید.', 'error');
        const amount = parseInt(quantity, 10);
        if (!amount || amount <= 0) return notify.show('خطا', 'تعداد باید عدد صحیح و بزرگ‌تر از صفر باشد.', 'error');
        setIsSaving(true);
        try {
            const { ok, data } = await window.fetchAPI(`/projects/${targetId}/stock_in`, {
                method: 'POST',
                body: { quantity: amount, note, warehouse_id: warehouseId || null }
            });
            // تایید فقط با پاسخ خودِ سرور
            if (ok && data && data.success === true) {
                const place = data.warehouse && data.warehouse.name ? ` در انبار «${data.warehouse.name}»` : '';
                notify.show('ثبت شد', `${amount} عدد${place} به موجودی «${target ? target.name : ''}» اضافه شد؛ موجودی فعلی: ${data.stock_quantity} عدد.`, 'success');
                setIsOpen(false);
                if (typeof onSaved === 'function') await onSaved();
            } else {
                notify.show('ثبت نشد', (data && data.error) || 'سرور پیامی نفرستاد.', 'error');
            }
        } catch (e) {
            notify.show('خطا', 'ارتباط با سرور برقرار نشد.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => window.openProjectStockEntry(null)}
                className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 px-4 py-3 rounded-2xl font-bold text-xs transition-all flex items-center gap-2"
            >
                <i data-lucide="package-plus" className="w-4 h-4"></i>
                ورود محصول به انبار
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" dir="rtl" onClick={close}>
                    <div className="glass-panel border border-emerald-500/30 rounded-[2rem] w-full max-w-lg shadow-2xl bg-[#0f172a] text-right p-6 animate-scale-in"
                         onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-5">
                            <h3 className="text-lg font-black text-white flex items-center gap-2">
                                <i data-lucide="package-plus" className="w-5 h-5 text-emerald-400"></i>
                                ورود محصول به انبار
                            </h3>
                            <button type="button" onClick={close} aria-label="بستن" className="p-1 text-gray-400 hover:text-white text-xl">×</button>
                        </div>

                        {coded.length === 0 ? (
                            <p className="text-xs text-amber-300 leading-relaxed">
                                هیچ پروژه‌ای کد محصول ندارد. اول در ویرایش پروژه کد را ثبت کنید تا بشود محصول را وارد انبار کرد.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                <label className="block text-[11px] text-gray-400 font-bold">محصول (فقط پروژه‌های دارای کد)</label>
                                <select
                                    value={targetId}
                                    onChange={e => setTargetId(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                                >
                                    <option value="">— انتخاب پروژه —</option>
                                    {coded.map(p => (
                                        <option key={`stock-opt-${p.id}`} value={p.id}>{p.code} — {p.name} (موجودی: {p.stock_quantity || 0})</option>
                                    ))}
                                </select>

                                <label className="block text-[11px] text-gray-400 font-bold">تعداد ساخته‌شده و وارد‌شده به انبار</label>
                                <input
                                    type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)}
                                    placeholder="مثلاً ۲۰"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                                />

                                <label className="block text-[11px] text-gray-400 font-bold">انبار</label>
                                <select
                                    value={warehouseId}
                                    onChange={e => setWarehouseId(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                                >
                                    <option value="">انبار پیش‌فرض</option>
                                    {warehouses.map(w => (
                                        <option key={`stock-wh-${w.id}`} value={w.id}>{w.name}</option>
                                    ))}
                                </select>

                                <label className="block text-[11px] text-gray-400 font-bold">توضیح (اختیاری)</label>
                                <input
                                    type="text" value={note} onChange={e => setNote(e.target.value)}
                                    placeholder="مثلاً بچ اول تولید"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                                />

                                {target && (
                                    <p className="text-[10px] text-gray-500 leading-relaxed">
                                        موجودی فعلی {target.name}: {target.stock_quantity || 0} عدد — هر ثبت، یک سند در سابقهٔ محصول می‌گذارد.
                                    </p>
                                )}

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button" onClick={submit} disabled={isSaving}
                                        className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition-all disabled:opacity-40 flex items-center justify-center gap-2"
                                    >
                                        {isSaving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <i data-lucide="save" className="w-4 h-4"></i>}
                                        ثبت ورود
                                    </button>
                                    <button type="button" onClick={close} className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 font-bold text-sm hover:bg-white/10">انصراف</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};
