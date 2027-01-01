// ====================================================================================================
// نسخه: 0.2.14
// فایل: withdraw/page.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این صفحه، "میز کار برداشت" یا همان سبد خروج کالا از انبار است.
// کاربر در این بخش می‌تواند قطعات را جستجو کرده، به لیست خروج اضافه کند و در نهایت یک حواله خروج صادر نماید.
// 
// ویژگی‌های کلیدی:
// ۱. جستجوی پیشرفته و فیلترینگ قطعات بر اساس دسته‌بندی.
// ۲. مدیریت سبد کالا (افزودن، کاهش، تغییر دستی تعداد).
// ۳. کنترل موجودی (جلوگیری از برداشت بیش از حد موجودی).
// ۴. تولید و چاپ خودکار "حواله خروج" (Pick List) پس از تایید نهایی.
// ۵. کسر موجودی از دیتابیس سرور.
// ====================================================================================================

// ----------------------------------------------------------------------------------------------------
// [تگ: تولید کد قطعه محلی]
// تابع کمکی برای نمایش کد اختصاصی قطعه در لیست‌های این صفحه.
// اگر کد در دیتابیس باشد آن را برمی‌گرداند، در غیر این صورت آن را بر اساس الگوی تنظیمات می‌سازد.
// ----------------------------------------------------------------------------------------------------
const getPartCodeLocal = (p, config) => {
    if (!p) return "---";
    // اولویت با کد اختصاصی ذخیره شده در دیتابیس
    if (p.part_code) return p.part_code;
    
    // حالت رزرو برای قطعات قدیمی که هنوز کد ندارند
    if (!p.id) return "---";
    // دریافت پیشوند از تنظیمات (مثلاً IC برای آی‌سی‌ها)
    const prefix = (config && config[p.type]?.prefix) || "PRT";
    const numeric = String(p.id).padStart(9, '0');
    return `${prefix}${numeric}`;
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی صفحه برداشت]
// ----------------------------------------------------------------------------------------------------
const WithdrawPage = ({ user, serverStatus }) => {
    // ------------------------------------------------------------------------------------------------
    // [تگ: مدیریت وضعیت (State)]
    // searchTokens: شرط‌های جستجو؛ دقیقاً همان پنل/موتور صفحهٔ ورود قطعه
    // (فیلد + عبارت + AND/OR + پرانتز) تا جستجوی برداشت مثل ورود قطعه باشد.
    // cart: آرایه‌ای از اشیاء که اقلام موجود در سبد خروج را نگهداری می‌کند.
    // partsList: لیست کل قطعات موجود در انبار.
    // projectReason: دلیل مصرف یا نام پروژه (الزامی برای خروج).
    // globalConfig: تنظیمات سیستم برای تولید کدها.
    // ------------------------------------------------------------------------------------------------
    const [searchTokens, setSearchTokens] = useState([]);
    const [cart, setCart] = useState([]);
    const [partsList, setPartsList] = useState([]);
    const [projectReason, setProjectReason] = useState("");
    const [globalConfig, setGlobalConfig] = useState(null);
    const [shortages, setShortages] = useState([]);
    // [۰.۱۹۱] انبار برداشت: موجودی هر انبار جداست، پس برداشت از یک انبار مشخص انجام می‌شود.
    const [warehouses, setWarehouses] = useState([]);
    const [warehouseId, setWarehouseId] = useState("");
    // [۰.۱۹۹] محصول‌ها هم در همین صفحه خروج می‌خورند (فهرست و کارت‌ها در withdraw/products.js)
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submitting = React.useRef(false);
    
    // هوک‌های اعلان و دیالوگ
    const notify = useNotify();
    const dialog = useDialog();

    // حالت مقایسهٔ قطعه‌ها (هوک و اجزای مشترک در core/parts-compare.jsx، مثل ورود قطعه و انبار)
    const compare = window.usePartsCompare();

    // ------------------------------------------------------------------------------------------------
    // [تگ: بارگذاری اطلاعات]
    // دریافت لیست قطعات و تنظیمات سیستم در لحظه ورود به صفحه.
    // ------------------------------------------------------------------------------------------------
    const loadParts = useCallback(async () => {
        try {
            const [partsRes, configRes, whRes] = await Promise.all([
                fetchAPI('/parts'),
                fetchAPI('/settings/config'),
                fetchAPI('/warehouses')
            ]);
            if (partsRes.ok) setPartsList(partsRes.data);
            if (configRes.ok) setGlobalConfig(configRes.data);
            if (whRes.ok && Array.isArray(whRes.data)) {
                setWarehouses(whRes.data);
                const preferred = whRes.data.find(w => w.is_default) || whRes.data[0];
                setWarehouseId(prev => prev || (preferred ? String(preferred.id) : ""));
            }
        } catch (e) { console.error(e); }
    }, []);

    useEffect(() => { loadParts(); }, [loadParts]);



    // ------------------------------------------------------------------------------------------------
    // [تگ: فیلترینگ لیست قطعات]
    // دقیقاً با همان موتور و پنل جستجوی صفحهٔ ورود قطعه (EntrySearchEngine/EntrySearchPanel):
    // انتخاب فیلد (نام، کد، دسته، بسته‌بندی، مشخصات، محل نگهداری، فروشنده، توضیحات) و ترکیب
    // شرط‌ها با AND/OR و پرانتز. نتایج به ۵۰ مورد محدود می‌شوند تا عملکرد UI حفظ شود.
    // ------------------------------------------------------------------------------------------------
    const withdrawSearch = useMemo(() => window.EntrySearchEngine.compile(searchTokens, p => getPartCodeLocal(p, globalConfig)), [searchTokens, globalConfig]);
    // فهرست دسته‌های موجود انبار برای selects «دسته» در همان پنل جستجو.
    const categoryOptions = useMemo(() => [...new Set(partsList.map(p => p.type).filter(Boolean))].sort(), [partsList]);
    const matchedParts = useMemo(() => partsList.filter(p => withdrawSearch.matches(p)), [partsList, withdrawSearch]);
    const filteredParts = useMemo(() => matchedParts.slice(0, 50), [matchedParts]);
    // محصول‌های همین انبار با همان شرط‌های جست‌وجو
    const productPanel = window.useWithdrawProducts({ tokens: searchTokens, warehouseId, search: withdrawSearch });
    const matchedProducts = productPanel.products;
    const loadProducts = productPanel.reload;

    // بروزرسانی آیکون‌ها هنگام تغییر نتایج
    useLucide([cart, filteredParts, matchedProducts, searchTokens, compare.compareMode, compare.compareParts.length, compare.showCompare]);

    // ------------------------------------------------------------------------------------------------
    // [تگ: تعیین وضعیت موجودی]
    // تعیین رنگ و متن وضعیت موجودی (ناموجود: قرمز، کم: نارنجی، موجود: سبز).
    // ------------------------------------------------------------------------------------------------
    const getStockStatus = (qty, minQty) => {
        if (qty <= 0) return { color: 'bg-red-500', text: 'text-red-500', label: 'ناموجود' };
        if (qty <= minQty) return { color: 'bg-orange-500', text: 'text-orange-500', label: 'کم' };
        return { color: 'bg-emerald-500', text: 'text-emerald-500', label: 'موجود' };
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: افزودن به سبد]
    // اضافه کردن یک قطعه به لیست خروج.
    // این تابع بررسی می‌کند که موجودی کافی باشد و اگر قطعه قبلاً در سبد باشد، تعداد آن را افزایش می‌دهد.
    // ------------------------------------------------------------------------------------------------
    const addToCart = (part, exactQty = null) => {
        if (submitting.current) return;
        // [۰.۱۹۹] کلید سبد با نوع کالا ساخته می‌شود تا شناسهٔ قطعه و محصول با هم قاطی نشود
        const kind = part.kind === 'product' ? 'product' : 'part';
        const key = `${kind}-${part.id}`;
        let qtyToAdd = 1;
        const existing = cart.find(i => i.key === key);
        const currentInCart = existing ? existing.qty : 0;
        const available = Number(part.quantity || 0);
        const remainingStock = available - currentInCart;

        // اگر موجودی تمام شده باشد
        if (remainingStock <= 0) {
            return notify.show('موجودی ناکافی', kind === 'product'
                ? 'تمام موجودی این محصول در این انبار در لیست خروج قرار دارد.'
                : 'تمام موجودی این قطعه در لیست خروج قرار دارد.', 'info');
        }

        // اگر مقدار دقیق درخواست شده باشد (برای حالت‌های خاص)
        if (exactQty !== null) {
            qtyToAdd = exactQty;
            if (qtyToAdd > remainingStock) {
                return notify.show('محدودیت موجودی', `فقط ${remainingStock} عدد دیگر قابل افزودن است.`, 'info');
            }
        }

        if (existing) {
            setCart(cart.map(i => i.key === key ? { ...i, qty: i.qty + qtyToAdd } : i));
        } else {
            setCart([...cart, { ...part, kind, key, qty: qtyToAdd }]);
        }
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: تغییر تعداد در سبد]
    // افزایش یا کاهش تعداد یک آیتم در سبد با دکمه‌های + و -.
    // ------------------------------------------------------------------------------------------------
    const findInStock = (item) => {
        const source = item && item.kind === 'product' ? matchedProducts : partsList;
        return source.find(p => String(p.id) === String(item.id)) || null;
    };

    const updateCartQty = (key, delta) => {
        if (submitting.current) return;
        const item = cart.find(i => i.key === key);
        if (!item) return;
        const stockRow = findInStock(item);
        const available = Number((stockRow || item).quantity || 0);

        const newQty = item.qty + delta;
        // حذف از سبد اگر تعداد صفر شود
        if (newQty <= 0) {
            setCart(cart.filter(i => i.key !== key));
            return;
        }
        // جلوگیری از افزایش بیش از موجودی انبار
        if (delta > 0 && newQty > available) {
            return notify.show('هشدار موجودی', `موجودی ناکافی. حداکثر مقدار: ${available}`, 'info');
        }
        setCart(cart.map(i => i.key === key ? { ...i, qty: newQty } : i));
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: تغییر دستی تعداد]
    // تغییر تعداد با تایپ مستقیم عدد در اینپوت سبد.
    // فقط عدد صحیح مثبت یا کادر خالیِ موقت و در محدوده موجودی پذیرفته می‌شود.
    // ------------------------------------------------------------------------------------------------
    const handleManualQtyChange = (key, value) => {
        if (submitting.current) return;
        const item = cart.find(i => i.key === key);
        if (!item) return;
        const stockRow = findInStock(item);
        const available = Number((stockRow || item).quantity || 0);

        const normalized = value.replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
            .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
        if (normalized !== '' && !/^[0-9]+$/.test(normalized)) {
            notify.show('تعداد نامعتبر', 'فقط عدد صحیح مثبت وارد کنید.', 'info');
            return;
        }
        const newQty = normalized === '' ? 0 : Number(normalized);
        if (normalized !== '' && (!Number.isSafeInteger(newQty) || newQty <= 0)) {
            notify.show('تعداد نامعتبر', 'فقط عدد صحیح مثبت وارد کنید.', 'info');
            return;
        }

        if (newQty > available) {
            notify.show('موجودی محدود', `تعداد وارد شده بیشتر از موجودی انبار (${available}) است.`, 'info');
            return;
        }

        setCart(cart.map(i => i.key === key ? { ...i, qty: newQty } : i));
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: چاپ حواله خروج]
    // تولید یک صفحه HTML ساده و استاندارد برای پرینت فاکتور خروج (حواله).
    // این صفحه در یک پنجره جدید باز شده و دستور پرینت به صورت خودکار اجرا می‌شود.
    // ------------------------------------------------------------------------------------------------
    const handlePrintPickList = (currentCart = cart, reason = projectReason) => {
        if (currentCart.length === 0) return;
        const htmlContent = window.buildWithdrawPrintHtml(currentCart, reason, getJalaliDate(), globalConfig, user);
        window.printHtmlDocument(htmlContent);
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: ثبت نهایی خروج]
    // ارسال اطلاعات سبد خروج به سرور، کسر موجودی و صدور پرینت.
    // ------------------------------------------------------------------------------------------------
    const handleCheckout = async () => {
        // اعتبارسنجی اولیه
        if (cart.length === 0) return;
        if (cart.some(i => i.qty <= 0)) return notify.show('خطا', 'تعداد قطعات برداشتی نمی‌تواند صفر باشد.', 'info');
        if (!projectReason.trim()) return notify.show('توجه', 'لطفاً نام پروژه یا دلیل مصرف را وارد کنید', 'info');
        
        if (submitting.current) return;
        submitting.current = true;
        setIsSubmitting(true);
        try {
        // دریافت تایید نهایی از کاربر
        const confirmed = await dialog.ask('تایید نهایی خروج', `آیا از خروج ${cart.length} ردیف کالا (قطعه/محصول) برای "${projectReason}" اطمینان دارید؟`, 'warning');
        
        if (confirmed) {
            try {
                // ذخیره موقت سبد برای پرینت، چون بعد از موفقیت سبد خالی می‌شود
                const cartToPrint = [...cart];
                const reasonToPrint = projectReason;

                // [۰.۱۹۹] محصول‌ها در فهرست جدا می‌روند؛ سرور هر دو را در یک تراکنش ثبت می‌کند
                const partRows = cart.filter(i => i.kind !== 'product').map(i => ({ id: i.id, qty: i.qty }));
                const productRows = cart.filter(i => i.kind === 'product').map(i => ({ id: i.id, qty: i.qty }));
                const { ok, data } = await fetchAPI('/withdraw', { 
                    method: 'POST', 
                    body: {
                        items: partRows,
                        products: productRows,
                        project: projectReason,
                        username: user.username,
                        warehouse_id: warehouseId || null
                    } 
                });
                
                if (ok && data && data.success === true) {
                    // ثبت سرور موفق است (خودِ سرور success داده)؛ حتی در صورت خطای چاپ، ارسال دوباره مجاز نیست.
                    setCart([]);
                    setShortages([]);
                    setProjectReason("");
                    loadParts();
                    loadProducts();
                    try {
                        handlePrintPickList(cartToPrint, reasonToPrint);
                        notify.show('موفقیت', 'خروج با موفقیت ثبت شد و حواله صادر گردید.', 'success');
                    } catch (printError) {
                        console.error(printError);
                        notify.show('توجه', 'برداشت ثبت شد، اما حواله باز نشد. دوباره برداشت نکنید.', 'error');
                    }
                } else if (data && data.status === 'shortage' && Array.isArray(data.shortages)) {
                    // کلید کسری با نوع کالا ساخته می‌شود تا کسری قطعه و محصول قاطی نشود
                    const shortageRows = data.shortages.map(row => ({
                        ...row, key: `${row.kind === 'product' ? 'product' : 'part'}-${row.id}`,
                    }));
                    setShortages(shortageRows);
                    setPartsList(previous => previous.map(part => {
                        const shortage = shortageRows.find(row => row.kind !== 'product' && row.id === part.id);
                        return shortage ? { ...part, quantity: shortage.in_stock } : part;
                    }));
                    productPanel.applyShortage(shortageRows);
                    notify.show('موجودی ناکافی', 'تعداد کالاهای مشخص‌شده را اصلاح یا از لیست حذف کنید؛ هیچ برداشتی ثبت نشد.', 'info');
                } else {
                    notify.show('خطا در سرور', (data && data.error) || 'خطا در ثبت خروج', 'error');
                }
            } catch (e) { notify.show('وضعیت برداشت نامشخص', 'ممکن است برداشت ثبت شده باشد؛ پیش از تلاش دوباره، تاریخچه را بررسی کنید.', 'error'); }
        }
        } finally {
            submitting.current = false;
            setIsSubmitting(false);
        }
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: رندر رابط کاربری]
    // ساختار صفحه شامل هدر، پنل سبد خروج (چپ/بالا) و لیست قطعات (راست/پایین).
    // ------------------------------------------------------------------------------------------------
    return (
        <div className="withdraw-page flex-1 p-6 flex flex-col h-auto overflow-visible md:h-full md:overflow-hidden">
            {/* هدر: عنوان، جستجو و فیلترها */}
            <header className="mb-4 flex flex-col gap-4 shrink-0">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <i data-lucide="shopping-cart" className="w-6 h-6 text-nexus-primary"></i>
                        میز کار و برداشت قطعه
                        <window.GuideHelp section="withdraw" label="برداشت قطعه" />
                    </h2>
                    <div className="flex items-center gap-2">
                        <window.PartsCompareToggleButton testId="withdraw-compare-toggle" pressed={compare.compareMode} count={compare.compareParts.length} onToggle={compare.toggleCompareMode} />
                        <select
                            value={warehouseId}
                            onChange={e => { setWarehouseId(e.target.value); setCart([]); setShortages([]); }}
                            title="انبار برداشت"
                            className="nexus-input px-2 py-1 text-xs cursor-pointer"
                            dir="rtl"
                        >
                            {warehouses.filter(w => w.is_active).map(w => (
                                <option key={`wd-wh-${w.id}`} value={w.id}>{w.name}</option>
                            ))}
                        </select>
                        <div className="text-xs text-gray-400 font-mono bg-white/5 px-3 py-1 rounded-full">
                            {partsList.length} قطعه در انبار
                        </div>
                    </div>
                </div>
                <window.EntrySearchPanel tokens={searchTokens} setTokens={setSearchTokens} error={withdrawSearch.error} oldFiltersActive={false} partCount={matchedParts.length} categoryOptions={categoryOptions} />
            </header>
            
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
                {/* ------------------------------------------------------------------------------ */}
                {/* [تگ: پنل سبد خروج]                                                              */}
                {/* نمایش لیست اقلام انتخاب شده و دکمه صدور حواله                                  */}
                {/* ------------------------------------------------------------------------------ */}
                <div className="md:col-span-4 lg:col-span-3 flex flex-col gap-4 order-2 md:order-1 min-h-0">
                    <div className="glass-panel flex-1 min-h-0 flex flex-col rounded-2xl border border-white/10 overflow-hidden shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500"></div>
                        <div className="p-4 border-b border-white/5 bg-[#020617]/40 flex justify-between items-center">
                            <h3 className="font-bold text-gray-200 flex items-center gap-2"><i data-lucide="clipboard-list" className="w-4 h-4 text-orange-400"></i>لیست خروج</h3>
                            <div className="flex gap-2">
                                {cart.length > 0 && (
                                    <button onClick={() => handlePrintPickList()} title="پیش‌نمایش حواله" className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white transition-all">
                                        <i data-lucide="printer" className="w-4 h-4"></i>
                                    </button>
                                )}
                                <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full font-mono">{cart.length}</span>
                            </div>
                        </div>
                        
                        {/* محتوای سبد */}
                        <div className="flex-1 min-h-0 overflow-y-auto custom-scroll p-3 space-y-2 bg-[#020617]/20">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-40 gap-3"><div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center"><i data-lucide="package-open" className="w-8 h-8"></i></div><span className="text-xs">لیست خالی است</span><span className="text-[10px]">قطعه یا محصول را از لیست انتخاب کنید</span></div>
                            ) : (
                                cart.map((item) => {
                                    const isProduct = item.kind === 'product';
                                    const shortage = shortages.find(row => row.key === item.key);
                                    const remainingMissing = shortage ? (item.qty === shortage.required ? shortage.missing : Math.max(0, item.qty - shortage.in_stock)) : 0;
                                    return (
                                    <div key={item.key} data-withdraw-row={item.key} className={`p-3 rounded-xl border group relative overflow-hidden transition ${isProduct ? 'bg-indigo-500/10 border-indigo-500/25 hover:border-indigo-400/60' : 'bg-[#1e293b] border-white/5 hover:border-orange-500/30'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex flex-col">
                                                <span className="text-white font-bold text-sm ltr font-mono text-right">{item.val}{item.unit && <span className="text-[10px] font-normal text-gray-400"> {item.unit}</span>}</span>
                                                <span className={`text-[9px] font-mono font-bold tracking-tighter ${isProduct ? 'text-indigo-300' : 'text-nexus-accent'}`}>{isProduct ? item.part_code : getPartCodeLocal(item, globalConfig)}</span>
                                                {isProduct && <span className="mt-1 text-[9px] font-bold text-indigo-200 bg-indigo-500/25 border border-indigo-400/40 rounded px-1.5 py-0.5 w-fit">محصول (پروژه)</span>}
                                            </div>
                                            <button onClick={() => updateCartQty(item.key, -item.qty)} className="text-gray-600 hover:text-red-400 transition"><i data-lucide="x" className="w-4 h-4"></i></button>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                                            {item.type && <span className="flex items-center gap-0.5 text-[9px] text-blue-400 font-bold uppercase"><window.IconSvg name={window.IconCatalog.categoryIcon(globalConfig, item.type)} className="w-3 h-3" />{item.type}</span>}
                                            {item.package && <span className="text-[9px] bg-white/5 text-gray-300 px-1.5 py-0.5 rounded-md border border-white/5">{item.package}</span>}
                                            {item.watt && <span className="text-[9px] text-yellow-500/80 font-bold bg-yellow-500/5 px-1.5 rounded">{item.watt}</span>}
                                            {item.tolerance && <span className="text-[9px] text-purple-400 font-bold bg-purple-500/5 px-1.5 rounded">{item.tolerance}</span>}
                                            {item.tech && <span className="text-[9px] text-gray-400 bg-black/20 px-1.5 rounded truncate max-w-[110px]">{item.tech}</span>}
                                            {item.storage_location && <span className="text-[9px] text-orange-300/80 font-bold flex items-center gap-0.5"><window.IconSvg name={window.IconCatalog.listIcon(globalConfig && globalConfig[item.type], 'locations')} className="w-3 h-3 text-orange-400" />{item.storage_location}</span>}
                                            <span className="text-[9px] text-gray-400">موجودی این انبار: <span className="font-mono font-bold text-gray-200">{item.quantity}</span></span>
                                        </div>
                                        {shortage && remainingMissing > 0 && (
                                            <div data-withdraw-shortage role="alert" className="mb-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                                                <div>موجودی کافی نیست؛ تعداد را اصلاح یا قطعه را حذف کنید.</div>
                                                <div>درخواست: {item.qty} | موجودی زمان بررسی: {shortage.in_stock} | کسری: {remainingMissing}</div>
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between bg-black/20 rounded-lg p-1">
                                            <button onClick={() => updateCartQty(item.key, 1)} className="w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-emerald-500/20 hover:text-emerald-400 rounded transition"><i data-lucide="plus" className="w-3 h-3"></i></button>
                                            
                                            <input 
                                                type="text"
                                                disabled={isSubmitting}
                                                className="w-14 bg-white/5 text-center font-mono font-bold text-orange-400 text-sm focus:outline-none border border-white/10 rounded-md focus:border-orange-500 transition-colors"
                                                value={item.qty === 0 ? "" : item.qty}
                                                onChange={(e) => handleManualQtyChange(item.key, e.target.value)}
                                            />

                                            <button onClick={() => updateCartQty(item.key, -1)} className="w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-red-500/20 hover:text-red-400 rounded transition"><i data-lucide="minus" className="w-3 h-3"></i></button>
                                        </div>
                                    </div>
                                ); })
                            )}
                        </div>
                        
                        {/* فوتِر سبد: اینپوت دلیل مصرف و دکمه ثبت */}
                        <div className="p-4 bg-[#1e293b] border-t border-white/5 space-y-3 z-10 shrink-0">
                            <div className="relative">
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-500"><i data-lucide="briefcase" className="w-4 h-4"></i></div>
                                <input className="nexus-input w-full pr-9 pl-3 py-2.5 text-xs bg-black/30 border-white/10" placeholder="نام پروژه / دلیل مصرف..." disabled={isSubmitting} value={projectReason} onChange={e => setProjectReason(e.target.value)} />
                            </div>
                            <button onClick={handleCheckout} disabled={cart.length === 0 || !serverStatus || isSubmitting} className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold shadow-lg shadow-red-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 group"><span>ثبت و صدور حواله</span><i data-lucide="arrow-left" className="w-4 h-4 group-hover:-translate-x-1 transition-transform"></i></button>
                        </div>
                    </div>
                </div>
                
                {/* ------------------------------------------------------------------------------ */}
                {/* [تگ: لیست قطعات موجود]                                                          */}
                {/* نمایش شبکه کارت‌ها برای انتخاب قطعه                                             */}
                {/* ------------------------------------------------------------------------------ */}
                <div className="md:col-span-8 lg:col-span-9 order-1 md:order-2 flex flex-col min-h-0">
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scroll pr-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-2 pb-20">
                            {/* [۰.۱۹۹] محصول‌های همین انبار؛ زمینهٔ نیلی تا با قطعه اشتباه نشوند */}
                            <window.WithdrawProductCards products={matchedProducts} cart={cart} onAdd={addToCart} />
                            {filteredParts.length === 0 && matchedProducts.length === 0 ? (
                                <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500"><i data-lucide="search-x" className="w-16 h-16 mb-4 opacity-20"></i><p>موردی یافت نشد</p></div>
                            ) : (
                                filteredParts.map(part => {
                                    const status = getStockStatus(part.quantity, part.min_quantity);
                                    const inCart = cart.find(c => c.id === part.id);
                                    const pCode = getPartCodeLocal(part, globalConfig);
                                    return (
                                        <div key={part.id} onClick={compare.compareMode ? () => compare.toggleComparePart(part) : undefined} className={`glass-panel p-4 rounded-2xl border transition-all duration-200 group relative flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl hover:z-10 ${inCart ? 'border-nexus-primary/50 bg-nexus-primary/5' : 'border-white/5 hover:border-white/20'} ${compare.compareMode && compare.isCompareSelected(part.id) ? '!border-nexus-accent/60 bg-nexus-accent/10' : ''}`}>
                                            <div className={`absolute top-0 inset-x-4 h-0.5 rounded-b-full ${status.color} opacity-50`}></div>
                                            <div>
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex items-center">
                                                        {compare.compareMode && (
                                                            <window.PartsCompareCheckbox testId="withdraw-compare-checkbox" selected={compare.isCompareSelected(part.id)} onToggle={(e) => { e.stopPropagation(); compare.toggleComparePart(part); }} />
                                                        )}
                                                        <span className="text-[10px] font-bold text-nexus-accent font-mono tracking-tighter">{pCode}</span>
                                                    </div>
                                                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${status.color.replace('bg-', 'bg-').replace('500', '500/10')} ${status.text}`}>{status.label === 'ناموجود' ? <i data-lucide="alert-octagon" className="w-3 h-3"></i> : <i data-lucide="box" className="w-3 h-3"></i>}<span>{part.quantity}</span></div>
                                                </div>
                                                <h4 className="text-xl font-black text-white ltr font-mono mb-1 truncate" title={part.val}>{part.val} <span className="text-sm font-normal text-gray-400">{part.unit}</span></h4>
                                                
                                                <div className="space-y-1 mb-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] bg-white/5 text-gray-300 px-1.5 py-0.5 rounded-md border border-white/5">{part.package}</span>
                                                        <span className="flex items-center gap-1 text-[10px] text-blue-400 font-bold uppercase"><window.IconSvg name={window.IconCatalog.categoryIcon(globalConfig, part.type)} className="w-3 h-3" />{part.type}</span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {part.watt && <span className="text-[9px] text-yellow-500/80 font-bold bg-yellow-500/5 px-1.5 rounded flex items-center gap-0.5"><i data-lucide="zap" className="w-2.5 h-2.5"></i>{part.watt}</span>}
                                                        {part.tolerance && <span className="text-[9px] text-purple-400 font-bold bg-purple-500/5 px-1.5 rounded">{part.tolerance}</span>}
                                                        {part.tech && <span className="text-[9px] text-gray-500 bg-black/20 px-1.5 rounded truncate max-w-[100px]">{part.tech}</span>}
                                                    </div>
                                                    <div className="pt-1.5 flex items-center gap-1 text-[10px] text-orange-300/70">
                                                        <i data-lucide="map-pin" className="w-3 h-3 text-orange-400"></i>
                                                        <span className="font-bold">{part.storage_location}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-auto pt-3 border-t border-white/5 flex gap-2">
                                                <button onClick={(e) => { e.stopPropagation(); addToCart(part, 1); }} disabled={part.quantity <= 0} className="flex-1 bg-white/5 hover:bg-nexus-primary hover:text-white text-gray-300 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed group-hover:bg-white/10"><i data-lucide="plus" className="w-4 h-4"></i>افزودن به سبد</button>
                                                {inCart && (<div className="flex items-center justify-center w-10 h-10 rounded-xl bg-nexus-primary/20 text-nexus-primary font-mono font-bold border border-nexus-primary/30 animate-in zoom-in">{inCart.qty}</div>)}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <window.PartsCompareUi compare={compare} globalConfig={globalConfig} />
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.WithdrawPage = WithdrawPage;