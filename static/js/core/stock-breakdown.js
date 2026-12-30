// ====================================================================================================
// نسخه: 0.192
// فایل: core/stock-breakdown.js
//
// توضیحات کلی ماژول:
// نمایش «جمع کل + تفکیک هر انبار» برای موجودی یک قطعه.
// در لیست‌ها همان عدد جمع کل دیده می‌شود؛ با کلیک روی آن، کارت کوچکی باز می‌شود که
// می‌گوید این قطعه در هر انبار چند عدد است (و آدرس ثبت‌شده در همان انبار).
// داده از سرور می‌آید (`GET /api/parts/<id>/stock`) تا عدد نمایشی با اسناد یکی باشد.
// ====================================================================================================

const StockBreakdown = ({ partId, quantity, isLow = false, className = "" }) => {
    const [open, setOpen] = useState(false);
    const [rows, setRows] = useState(null);
    const [total, setTotal] = useState(quantity);
    const [failed, setFailed] = useState(false);

    useLucide([open, rows, failed]);

    const load = async () => {
        if (typeof fetchAPI !== 'function') { setFailed(true); return; }
        const { ok, data } = await fetchAPI(`/parts/${partId}/stock`);
        if (ok && data && Array.isArray(data.warehouses)) {
            setRows(data.warehouses);
            setTotal(typeof data.total === 'number' ? data.total : quantity);
            setFailed(false);
        } else {
            setFailed(true);
        }
    };

    const toggle = () => {
        const next = !open;
        setOpen(next);
        if (next) load();
    };

    return (
        <div className={`relative inline-block ${className}`}>
            <button
                type="button"
                onClick={toggle}
                title="تفکیک موجودی در انبارها"
                className={`px-2 py-0.5 rounded text-xs font-bold cursor-pointer ${isLow ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}
            >
                {quantity}
            </button>
            {open && (
                <div className="absolute z-50 mt-1 right-0 w-56 glass-panel rounded-xl border border-white/10 shadow-2xl p-2 text-right" dir="rtl">
                    <div className="flex items-center justify-between mb-1 px-1">
                        <span className="text-[10px] text-gray-400 font-bold">موجودی در انبارها</span>
                        <button type="button" onClick={() => setOpen(false)} className="text-gray-500 hover:text-white"><i data-lucide="x" className="w-3 h-3"></i></button>
                    </div>
                    {failed && <div className="text-[10px] text-red-400 px-1 py-1">تفکیک خوانده نشد؛ دوباره تلاش کنید.</div>}
                    {!failed && !rows && <div className="text-[10px] text-gray-500 px-1 py-1">در حال خواندن...</div>}
                    {!failed && rows && rows.map(row => (
                        <div key={`sb-${partId}-${row.id}`} className="flex items-center justify-between gap-2 px-1 py-1 border-t border-white/5 first:border-t-0">
                            <span className="text-[11px] text-gray-300 truncate">
                                {row.name}
                                {row.location ? <span className="text-[9px] text-orange-300/80"> · {row.location}</span> : null}
                            </span>
                            <span className={`text-[11px] font-bold font-mono ${row.quantity > 0 ? 'text-emerald-400' : 'text-gray-500'}`}>{row.quantity}</span>
                        </div>
                    ))}
                    {!failed && rows && (
                        <div className="flex items-center justify-between px-1 pt-1 mt-1 border-t border-white/10">
                            <span className="text-[10px] text-gray-400">جمع کل</span>
                            <span className="text-[11px] font-bold font-mono text-white">{total}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

window.StockBreakdown = StockBreakdown;
