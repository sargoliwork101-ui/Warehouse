// ====================================================================================================
// نسخه: 0.198
// فایل: core/stock-breakdown.js
//
// توضیحات کلی ماژول:
// نمایش «جمع کل + تفکیک هر انبار» برای موجودی یک قطعه.
// در لیست‌ها همان عدد جمع کل دیده می‌شود؛ با کلیک روی آن، کارت کوچکی باز می‌شود که
// می‌گوید این قطعه در هر انبار چند عدد است (و آدرس ثبت‌شده در همان انبار).
// داده از سرور می‌آید (`GET /api/parts/<id>/stock`) تا عدد نمایشی با اسناد یکی باشد.
//
// [۰.۱۹۵] دو ایرادی که صاحب پروژه گزارش کرد و این‌جا حل شد:
//   ۱) «کند و پله‌پله باز می‌شد»: نتیجهٔ هر قطعه یک‌بار خوانده و در حافظه نگه داشته می‌شود
//      (و با بردن ماوس روی عدد، از قبل خوانده می‌شود)؛ باز شدن دوباره فوری است و
//      «در حال خواندن» فقط بار اول دیده می‌شود.
//   ۲) «افتادن روی قیمت واحد»: کارت داخل ردیف جدول نمی‌ماند؛ با `ReactDOM.createPortal`
//      مستقیم به `document.body` می‌رود (پس هیچ کادرِ overflow/transform آن را نمی‌بُرد)
//      و با `position: fixed` دقیقاً زیر همان عدد و داخل کادر مرورگر جا می‌گیرد.
// ====================================================================================================

// [۰.۱۹۸] همین کارت برای موجودی محصول هم استفاده می‌شود؛ با `endpoint` هر کالا مسیر خودش را
// می‌دهد (قطعه: /parts/<id>/stock، محصول: /projects/<id>/stock_breakdown).
// حافظهٔ مشترک تفکیک‌ها: { endpoint: { rows, total, at } }
const STOCK_BREAKDOWN_CACHE = window.__stockBreakdownCache
    || (window.__stockBreakdownCache = new Map());

const BREAKDOWN_WIDTH = 240;   // px
const BREAKDOWN_GAP = 6;       // px فاصله از عدد

const StockBreakdown = ({ partId, quantity, isLow = false, className = "", endpoint = "", title = "تفکیک موجودی در انبارها" }) => {
    const url = endpoint || `/parts/${partId}/stock`;
    const cacheKey = url;
    const cached = STOCK_BREAKDOWN_CACHE.get(cacheKey);
    const [open, setOpen] = useState(false);
    const [rows, setRows] = useState(cached ? cached.rows : null);
    const [total, setTotal] = useState(cached ? cached.total : quantity);
    const [failed, setFailed] = useState(false);
    const [pos, setPos] = useState(null);
    const btnRef = useRef(null);
    const busy = useRef(false);

    useLucide([open, rows, failed]);

    const load = async () => {
        if (busy.current) return;
        busy.current = true;
        try {
            if (typeof fetchAPI !== 'function') { setFailed(true); return; }
            const { ok, data } = await fetchAPI(url.replace(/^\/api/, ''));
            if (ok && data && Array.isArray(data.warehouses)) {
                const nextTotal = typeof data.total === 'number' ? data.total : quantity;
                STOCK_BREAKDOWN_CACHE.set(cacheKey, { rows: data.warehouses, total: nextTotal, at: Date.now() });
                setRows(data.warehouses);
                setTotal(nextTotal);
                setFailed(false);
            } else {
                setFailed(true);
            }
        } finally {
            busy.current = false;
        }
    };

    const prefetch = () => {
        if (STOCK_BREAKDOWN_CACHE.has(cacheKey)) return;
        load();
    };

    // جای کارت: دقیقاً زیر همان عدد و همیشه داخل کادر مرورگر
    const place = () => {
        const el = btnRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const known = STOCK_BREAKDOWN_CACHE.get(cacheKey);
        const estimated = 58 + (known && Array.isArray(known.rows) ? known.rows.length : 3) * 24;
        let top = rect.bottom + BREAKDOWN_GAP;
        if (top + estimated > window.innerHeight - 8) {
            top = Math.max(8, rect.top - estimated - BREAKDOWN_GAP);
        }
        let left = rect.right - BREAKDOWN_WIDTH;
        left = Math.min(Math.max(8, left), window.innerWidth - BREAKDOWN_WIDTH - 8);
        setPos({ top: Math.round(top), left: Math.round(left) });
    };

    useEffect(() => {
        if (!open) return undefined;
        place();
        const follow = () => place();
        window.addEventListener('scroll', follow, true);
        window.addEventListener('resize', follow);
        return () => {
            window.removeEventListener('scroll', follow, true);
            window.removeEventListener('resize', follow);
        };
    }, [open, rows]);

    const toggle = () => {
        const next = !open;
        setOpen(next);
        if (next) {
            place();
            load();
        }
    };

    const panel = (open && pos) ? (
        <div
            dir="rtl"
            style={{ position: 'fixed', top: `${pos.top}px`, left: `${pos.left}px`, width: `${BREAKDOWN_WIDTH}px` }}
            className="z-[999] glass-panel rounded-xl border border-white/10 shadow-2xl p-2 text-right"
        >
            <div className="flex items-center justify-between mb-1 px-1">
                <span className="text-[10px] text-gray-400 font-bold">موجودی در انبارها</span>
                <button type="button" onClick={() => setOpen(false)} className="text-gray-500 hover:text-white"><i data-lucide="x" className="w-3 h-3"></i></button>
            </div>
            {failed && <div className="text-[10px] text-red-400 px-1 py-1">تفکیک خوانده نشد؛ دوباره تلاش کنید.</div>}
            {!failed && !rows && <div className="text-[10px] text-gray-500 px-1 py-1">در حال خواندن...</div>}
            {rows && rows.length === 0 && <div className="text-[10px] text-gray-500 px-1 py-1">هنوز انباری ثبت نشده است.</div>}
            {rows && rows.map(row => (
                <div key={`sb-${cacheKey}-${row.id}`} className="flex items-center justify-between gap-2 px-1 py-1 border-t border-white/5 first:border-t-0">
                    <span className="text-[11px] text-gray-300 truncate">
                        {row.name}
                        {row.location ? <span className="text-[9px] text-orange-300/80"> · {row.location}</span> : null}
                    </span>
                    <span className={`text-[11px] font-bold font-mono ${row.quantity > 0 ? 'text-emerald-400' : 'text-gray-500'}`}>{row.quantity}</span>
                </div>
            ))}
            {rows && (
                <div className="flex items-center justify-between px-1 pt-1 mt-1 border-t border-white/10">
                    <span className="text-[10px] text-gray-400">جمع کل</span>
                    <span className="text-[11px] font-bold font-mono text-white">{total}</span>
                </div>
            )}
        </div>
    ) : null;

    return (
        <div className={`relative inline-block ${className}`}>
            <button
                ref={btnRef}
                type="button"
                onClick={(event) => { if (event && typeof event.stopPropagation === 'function') event.stopPropagation(); toggle(); }}
                onMouseEnter={prefetch}
                onFocus={prefetch}
                title={title}
                className={`px-2 py-0.5 rounded text-xs font-bold cursor-pointer ${isLow ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}
            >
                {quantity}
            </button>
            {panel && window.ReactDOM && typeof window.ReactDOM.createPortal === 'function'
                ? window.ReactDOM.createPortal(panel, document.body)
                : panel}
        </div>
    );
};

window.StockBreakdown = StockBreakdown;
