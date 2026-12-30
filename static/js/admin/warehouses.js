// ====================================================================================================
// نسخه: 0.195
// فایل: admin/warehouses.js
//
// توضیحات کلی فایل:
// بخش «انبارها» از صفحهٔ مدیریت: فهرست انبارها (راست) و جزئیات انبار انتخاب‌شده (چپ) با
// آدرس‌های مخصوص همان انبار. طبق اصول انبارداری: هر انبار آدرس‌های خودش را دارد و «کشوی A1»
// در دو انبار دو چیز مستقل است. این صفحه فقط دادهٔ پایه می‌سازد و عدد موجودی را عوض نمی‌کند.
// ====================================================================================================

window.AdminWarehouses = ({ notify }) => {
    const { useState, useEffect, useCallback } = React;
    const [warehouses, setWarehouses] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ name: '', note: '' });
    const [newLocation, setNewLocation] = useState('');
    const [saving, setSaving] = useState(false);
    // [۰.۱۹۲] ویرایش و جابه‌جایی آدرس‌ها: ترتیب همین فهرست، ترتیب فهرست آبشاری فرم‌هاست.
    const [transfer, setTransfer] = useState({ code: '', from: '', to: '', qty: '', note: '' });
    const [renameTarget, setRenameTarget] = useState(null);   // {id, name}
    const [renameValue, setRenameValue] = useState('');
    const dragFrom = React.useRef(null);

    const selected = warehouses.find(w => w.id === selectedId) || null;
    const show = (title, message, type) => { if (notify && notify.show) notify.show(title, message, type); };

    const loadWarehouses = useCallback(async () => {
        setLoading(true);
        try {
            const { ok, data } = await window.fetchAPI('/warehouses');
            if (ok && Array.isArray(data)) {
                setWarehouses(data);
                setSelectedId(prev => (data.some(w => w.id === prev) ? prev : (data[0] ? data[0].id : null)));
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const loadLocations = useCallback(async (warehouseId) => {
        if (!warehouseId) { setLocations([]); return; }
        const { ok, data } = await window.fetchAPI(`/warehouses/${warehouseId}/locations`);
        setLocations(ok && Array.isArray(data) ? data : []);
    }, []);

    useEffect(() => { loadWarehouses(); }, [loadWarehouses]);
    useEffect(() => {
        loadLocations(selectedId);
        setForm({ name: selected ? selected.name : '', note: selected ? selected.note : '' });
    }, [selectedId, selected, loadLocations]);

    useEffect(() => { if (window.lucide) window.lucide.createIcons(); }, [warehouses, locations, selectedId]);

    const saveWarehouse = async () => {
        if (!form.name.trim()) return show('خطا', 'نام انبار الزامی است.', 'error');
        setSaving(true);
        try {
            const payload = { name: form.name, note: form.note };
            if (selectedId) payload.id = selectedId;
            const { ok, data } = await window.fetchAPI('/warehouses/save', { method: 'POST', body: payload });
            if (ok && data && data.success) {
                show('ذخیره شد', 'انبار ثبت شد.', 'success');
                await loadWarehouses();
                if (!selectedId && data.id) setSelectedId(data.id);
            } else {
                show('ذخیره نشد', (data && data.error) || 'سرور پیامی نفرستاد.', 'error');
            }
        } finally {
            setSaving(false);
        }
    };

    const makeDefault = async (warehouse) => {
        const { ok, data } = await window.fetchAPI('/warehouses/save', {
            method: 'POST', body: { id: warehouse.id, name: warehouse.name, note: warehouse.note, is_default: true }
        });
        if (ok && data && data.success) { show('ثبت شد', 'این انبار پیش‌فرض شد.', 'success'); await loadWarehouses(); }
        else show('نشد', (data && data.error) || 'خطای نامشخص', 'error');
    };

    const toggleActive = async (warehouse) => {
        const { ok, data } = await window.fetchAPI('/warehouses/toggle', {
            method: 'POST', body: { id: warehouse.id, is_active: !warehouse.is_active }
        });
        if (ok && data && data.success) await loadWarehouses();
        else show('نشد', (data && data.error) || 'خطای نامشخص', 'error');
    };

    const addLocation = async () => {
        const name = newLocation.trim();
        if (!selectedId) return show('خطا', 'اول یک انبار انتخاب کنید.', 'error');
        if (!name) return show('خطا', 'نام آدرس الزامی است.', 'error');
        const { ok, data } = await window.fetchAPI(`/warehouses/${selectedId}/locations/save`, { method: 'POST', body: { name } });
        if (ok && data && data.success) { setNewLocation(''); await loadLocations(selectedId); await loadWarehouses(); }
        else show('ثبت نشد', (data && data.error) || 'خطای نامشخص', 'error');
    };

    const removeLocation = async (name) => {
        const { ok, data } = await window.fetchAPI(`/warehouses/${selectedId}/locations/delete`, { method: 'POST', body: { name } });
        if (ok && data && data.success) { await loadLocations(selectedId); await loadWarehouses(); }
        else show('حذف نشد', (data && data.error) || 'خطای نامشخص', 'error');
    };

    const renameLocation = async () => {
        const name = renameValue.trim();
        if (!renameTarget) return;
        if (!name) return show('خطا', 'نام آدرس الزامی است.', 'error');
        const { ok, data } = await window.fetchAPI(`/warehouses/${selectedId}/locations/save`, {
            method: 'POST', body: { id: renameTarget.id, name }
        });
        if (ok && data && data.success) { setRenameTarget(null); setRenameValue(''); await loadLocations(selectedId); }
        else show('تغییر نام نشد', (data && data.error) || 'خطای نامشخص', 'error');
    };

    const moveLocation = async (fromIndex, toIndex) => {
        if (fromIndex === null || fromIndex === toIndex) return;
        const next = [...locations];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        setLocations(next);
        const { ok, data } = await window.fetchAPI(`/warehouses/${selectedId}/locations/reorder`, {
            method: 'POST', body: { order: next.map(row => row.id) }
        });
        if (!ok || !data || !data.success) {
            show('ترتیب ذخیره نشد', (data && data.error) || 'خطای نامشخص', 'error');
            await loadLocations(selectedId);
        }
    };

    const onDragStart = (event, index) => { dragFrom.current = index; event.target.classList.add('drag-item-active'); };
    const onDragEnter = (index) => { if (dragFrom.current === null || dragFrom.current === index) return; moveLocation(dragFrom.current, index); dragFrom.current = index; };
    const onDragEnd = (event) => { event.target.classList.remove('drag-item-active'); dragFrom.current = null; };

    // [۰.۱۹۴] انتقال بین انبارها: دو سند (خروج از مبدأ، ورود به مقصد) و جمع کل ثابت می‌ماند.
    const runTransfer = async () => {
        const qty = Number(transfer.qty);
        if (!transfer.code.trim()) return show('خطا', 'کد قطعه را وارد کنید.', 'error');
        if (!transfer.from || !transfer.to) return show('خطا', 'انبار مبدأ و مقصد را انتخاب کنید.', 'error');
        if (transfer.from === transfer.to) return show('خطا', 'انبار مبدأ و مقصد باید متفاوت باشند.', 'error');
        if (!Number.isInteger(qty) || qty <= 0) return show('خطا', 'تعداد انتقال باید عدد صحیح و مثبت باشد.', 'error');
        const { ok, data } = await window.fetchAPI('/warehouses/transfer', {
            method: 'POST',
            body: { part_code: transfer.code.trim(), from_warehouse_id: Number(transfer.from), to_warehouse_id: Number(transfer.to), quantity: qty, note: transfer.note }
        });
        if (ok && data && data.success) {
            show('انتقال انجام شد', `${data.part.part_code} — ${data.quantity} عدد از «${data.from.name}» به «${data.to.name}»؛ مبدأ ${data.from.quantity}، مقصد ${data.to.quantity}، جمع کل ${data.total}.`, 'success');
            setTransfer({ ...transfer, qty: '' });
        } else {
            show('انتقال انجام نشد', (data && data.error) || 'خطای نامشخص', 'error');
        }
    };

    const startNew = () => {
        setSelectedId(null);
        setLocations([]);
        setForm({ name: '', note: '' });
    };

    return (
        <div className="h-full grid grid-cols-12 gap-6 min-h-0" dir="rtl">
            {renameTarget && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={() => setRenameTarget(null)}>
                    <div className="glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-white">تغییر نام آدرس</h3>
                            <button onClick={() => setRenameTarget(null)} className="text-gray-400 hover:text-white"><i data-lucide="x" className="w-5 h-5"></i></button>
                        </div>
                        <div className="mb-6">
                            <label className="block text-xs font-bold text-gray-400 mb-2">نام آدرس</label>
                            <input autoFocus value={renameValue} onChange={e => setRenameValue(e.target.value)}
                                   onKeyDown={e => { if (e.key === 'Enter') renameLocation(); if (e.key === 'Escape') setRenameTarget(null); }}
                                   className="nexus-input w-full px-4 py-2 text-sm rounded-xl bg-black/30 border-white/10 text-white focus:border-nexus-primary" />
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setRenameTarget(null)} className="flex-1 py-2 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 text-sm font-bold transition">انصراف</button>
                            <button onClick={renameLocation} className="flex-1 py-2 rounded-xl bg-nexus-primary text-white hover:bg-indigo-600 text-sm font-bold transition shadow-lg">تایید</button>
                        </div>
                    </div>
                </div>
            )}
            {/* فهرست انبارها */}
            <div className="col-span-12 md:col-span-4 lg:col-span-3 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                <div className="p-4 bg-white/5 border-b border-white/5 flex justify-between items-center">
                    <span className="text-sm font-bold text-gray-300">انبارها</span>
                    <button onClick={startNew} className="text-xs bg-nexus-primary hover:bg-indigo-600 text-white px-2 py-1 rounded transition flex items-center gap-1">
                        <i data-lucide="plus" className="w-3 h-3"></i> افزودن
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scroll p-2 space-y-1.5">
                    {loading && <div className="p-3 text-xs text-gray-500">در حال بارگذاری…</div>}
                    {!loading && warehouses.length === 0 && <div className="p-3 text-xs text-gray-500">هنوز انباری تعریف نشده است.</div>}
                    {warehouses.map(w => (
                        <div key={`wh-${w.id}`} onClick={() => setSelectedId(w.id)}
                             className={`p-2.5 rounded-xl cursor-pointer transition-all border ${selectedId === w.id ? 'bg-nexus-primary/20 border-nexus-primary text-white' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'}`}>
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm truncate">{w.name}</span>
                                {w.is_default && <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded px-1.5 py-0.5">پیش‌فرض</span>}
                            </div>
                            <div className="text-[10px] text-gray-500 mt-1">{w.location_count} آدرس {w.is_active ? '' : '· غیرفعال'}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* جزئیات انبار */}
            <div className="col-span-12 md:col-span-8 lg:col-span-9 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                <div className="p-5 border-b border-white/5 flex items-center justify-between gap-3">
                    <h3 className="font-bold text-white flex items-center gap-2">
                        <i data-lucide="warehouse" className="w-5 h-5 text-nexus-primary"></i>
                        {selectedId ? `جزئیات انبار: ${selected ? selected.name : ''}` : 'انبار تازه'}
                    </h3>
                    <div className="flex gap-2">
                        {selected && !selected.is_default && (
                            <button onClick={() => makeDefault(selected)} className="text-xs bg-emerald-600/80 hover:bg-emerald-600 text-white px-3 py-2 rounded-lg font-bold">پیش‌فرض شود</button>
                        )}
                        {selected && (
                            <button onClick={() => toggleActive(selected)} className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 px-3 py-2 rounded-lg font-bold">
                                {selected.is_active ? 'غیرفعال کردن' : 'فعال کردن'}
                            </button>
                        )}
                    </div>
                </div>

                <div className="p-5 space-y-4 overflow-y-auto custom-scroll">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] text-gray-400 font-bold mb-1">نام انبار</label>
                            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="مثلاً انبار اصلی یا شعبه"
                                   className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-nexus-primary" />
                        </div>
                        <div>
                            <label className="block text-[11px] text-gray-400 font-bold mb-1">توضیح/آدرس انبار (اختیاری)</label>
                            <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="مثلاً طبقهٔ دوم، کنار خط تولید"
                                   className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-nexus-primary" />
                        </div>
                    </div>
                    <button onClick={saveWarehouse} disabled={saving} className="bg-nexus-success hover:bg-emerald-600 disabled:opacity-40 text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2">
                        <i data-lucide="save" className="w-4 h-4"></i> {selectedId ? 'ذخیرهٔ تغییرات انبار' : 'ساخت انبار'}
                    </button>

                    <div className="border-t border-white/5 pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-bold text-gray-300">آدرس‌های این انبار</span>
                            <span className="text-[10px] text-gray-500">{selectedId ? 'مخصوص همین انبار · ترتیب همین فهرست، ترتیب لیست آبشاری فرم است' : 'اول انبار را ذخیره کنید'}</span>
                        </div>
                        {selectedId && (
                            <div className="flex gap-2 mb-3">
                                <input value={newLocation} onChange={e => setNewLocation(e.target.value)} placeholder="مثلاً کشوی A1"
                                       onKeyDown={e => { if (e.key === 'Enter') addLocation(); }}
                                       className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-nexus-primary" />
                                <button onClick={addLocation} className="px-4 py-2 rounded-xl bg-nexus-primary hover:bg-indigo-600 text-white text-xs font-bold">افزودن آدرس</button>
                            </div>
                        )}
                        <div className="flex flex-wrap gap-2" onDragOver={e => e.preventDefault()}>
                            {selectedId && locations.length === 0 && <span className="text-[11px] text-gray-500">هنوز آدرسی برای این انبار ثبت نشده است.</span>}
                            {locations.map((loc, idx) => (
                                <div
                                    key={`loc-${loc.id}`}
                                    draggable
                                    onDragStart={e => onDragStart(e, idx)}
                                    onDragEnter={() => onDragEnter(idx)}
                                    onDragEnd={onDragEnd}
                                    className="flex items-center gap-1.5 text-[11px] text-gray-200 bg-white/5 border border-white/10 rounded-lg pl-1 pr-2.5 py-1 group hover:bg-white/10 transition"
                                >
                                    <span className="text-gray-600 group-hover:text-gray-400 cursor-grab"><i data-lucide="grip-vertical" className="w-3 h-3"></i></span>
                                    <i data-lucide="map-pin" className="w-3 h-3 text-orange-300"></i>
                                    <span className="font-mono">{loc.name}</span>
                                    <span className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => { setRenameTarget(loc); setRenameValue(loc.name); }} aria-label={`ویرایش ${loc.name}`} title="ویرایش نام" className="text-blue-400 hover:text-blue-300"><i data-lucide="pencil" className="w-3 h-3"></i></button>
                                        <button onClick={() => removeLocation(loc.name)} aria-label={`حذف ${loc.name}`} title="حذف" className="text-red-400 hover:text-red-300"><i data-lucide="trash-2" className="w-3 h-3"></i></button>
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* [۰.۱۹۴] انتقال بین انبارها */}
                    <div className="border-t border-white/5 pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-bold text-gray-300">انتقال بین انبارها</span>
                            <span className="text-[10px] text-gray-500">جمع کل تغییر نمی‌کند، فقط جای موجودی</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
                            <input value={transfer.code} onChange={e => setTransfer({ ...transfer, code: e.target.value })} placeholder="کد قطعه (مثلاً RES000000001)" dir="ltr"
                                   className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-nexus-primary md:col-span-2" />
                            <select value={transfer.from} onChange={e => setTransfer({ ...transfer, from: e.target.value })} className="nexus-input px-2 py-2 text-xs cursor-pointer">
                                <option value="">از انبار…</option>
                                {warehouses.filter(w => w.is_active).map(w => <option key={`tr-from-${w.id}`} value={w.id}>{w.name}</option>)}
                            </select>
                            <select value={transfer.to} onChange={e => setTransfer({ ...transfer, to: e.target.value })} className="nexus-input px-2 py-2 text-xs cursor-pointer">
                                <option value="">به انبار…</option>
                                {warehouses.filter(w => w.is_active).map(w => <option key={`tr-to-${w.id}`} value={w.id}>{w.name}</option>)}
                            </select>
                            <input value={transfer.qty} onChange={e => setTransfer({ ...transfer, qty: e.target.value })} placeholder="تعداد" inputMode="numeric" dir="ltr"
                                   className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-nexus-primary" />
                            <input value={transfer.note} onChange={e => setTransfer({ ...transfer, note: e.target.value })} placeholder="توضیح (اختیاری)"
                                   className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-nexus-primary md:col-span-2" />
                            <button onClick={runTransfer} className="bg-nexus-primary hover:bg-indigo-600 text-white px-3 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-1">
                                <i data-lucide="arrow-left-right" className="w-4 h-4"></i> انتقال
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
