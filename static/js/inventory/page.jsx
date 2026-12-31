// ====================================================================================================
// نسخه: 0.2.12
// فایل: inventory/page.jsx
// تهیه کننده: ------
//
// توضیحات کلی ماژول ظاهر:
// این فایل مسئول نمایش داشبورد تحلیلی است و هیچ منطق مستقلی ندارد.
// تمام داده‌ها (آمار، لیست کسری، تنظیمات) از هوک `useInventoryLogic` دریافت می‌شوند.
// ====================================================================================================

// اطمینان از دسترسی به React
const React = window.React;
const { useEffect } = React;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت کارت KPI]
// کامپوننت نمایشی برای کارت‌های بالای داشبورد
// ----------------------------------------------------------------------------------------------------
const KPICard = ({ title, value, subtitle, icon, color, delay = 0 }) => (
    <div 
        className={`glass-panel p-5 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-500 animate-scale-in border border-white/5 hover:border-${color}-500/30`} 
        style={{ animationDelay: `${delay}ms` }}
    >
        {/* افکت نوری پس‌زمینه */}
        <div className={`absolute -top-4 -right-4 w-24 h-24 bg-${color}-500/10 rounded-full blur-2xl group-hover:bg-${color}-500/20 transition-all duration-700`}></div>
        
        <div className="relative z-10 flex justify-between items-start">
            <div>
                <p className="text-gray-400 text-[11px] font-bold uppercase tracking-wider mb-1">{title}</p>
                <h3 className="text-2xl font-black text-white tracking-tight ltr font-mono">
                    {value}
                </h3>
                <p className="text-[10px] text-gray-500 mt-2 truncate max-w-[140px]">{subtitle}</p>
            </div>
            {/* آیکون کارت */}
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-${color}-500/20 to-transparent flex items-center justify-center text-${color}-400 shadow-lg`}>
                <i data-lucide={icon} className="w-5 h-5"></i>
            </div>
        </div>
    </div>
);

// ----------------------------------------------------------------------------------------------------
// [تگ: نوار انتخاب انبار] — [۰.۲۰۴]
// «همه انبارها» یا یک انبار؛ با کلیک روی هر کارت، کارت‌های بالای صفحه و نمودارها
// فقط برای همان انبار حساب می‌شوند. اعداد همین کارت‌ها هم از همان منبع تفکیک
// انبارها (part_stock) می‌آید، پس همیشه با کارت تفکیک قبلی یکی است.
// ----------------------------------------------------------------------------------------------------
const WarehouseScopeCard = ({ active, name, isDefault, items, quantity, value, percent, hint, onSelect, formatDecimal, formatInteger }) => (
    <button
        type="button"
        onClick={onSelect}
        data-warehouse-card="1"
        className={`text-right w-full glass-panel p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${active ? 'border-nexus-primary bg-nexus-primary/10 shadow-lg shadow-nexus-primary/20' : 'border-white/5 hover:border-white/20 hover:bg-white/5'}`}
    >
        <div className={`absolute -top-6 -left-6 w-20 h-20 rounded-full blur-2xl ${active ? 'bg-nexus-primary/25' : 'bg-white/5'}`}></div>
        <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex items-center gap-1.5 min-w-0">
                    <i data-lucide={active ? 'check-circle-2' : 'warehouse'} className={`w-4 h-4 shrink-0 ${active ? 'text-nexus-accent' : 'text-gray-500'}`}></i>
                    <span className={`text-xs font-black truncate ${active ? 'text-white' : 'text-gray-300'}`} title={name}>{name}</span>
                </span>
                {isDefault && <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 shrink-0">پیش‌فرض</span>}
            </div>
            <div className="grid grid-cols-3 gap-1 text-center mb-2">
                <div><span className="text-[9px] text-gray-500 block">اقلام</span><span className="text-sm font-black text-white ltr font-mono">{formatInteger(items)}</span></div>
                <div><span className="text-[9px] text-gray-500 block">تعداد</span><span className="text-sm font-black text-white ltr font-mono">{formatInteger(quantity)}</span></div>
                <div><span className="text-[9px] text-gray-500 block">سهم</span><span className="text-sm font-black text-nexus-accent ltr font-mono">{formatDecimal(percent)}%</span></div>
            </div>
            <div className="h-1.5 bg-slate-800/60 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-gradient-to-r from-nexus-primary/60 to-nexus-accent rounded-full transition-all duration-700" style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}></div>
            </div>
            <div className="flex items-center justify-between text-[10px]">
                <span className="text-gray-500">ارزش (تومان)</span>
                <span className="font-mono font-bold text-gray-200 ltr" data-no-decimals="1">{formatInteger(value)}</span>
            </div>
            {hint && <div className="text-[9px] text-amber-300/80 mt-1">{hint}</div>}
        </div>
    </button>
);

const WarehouseScopeBar = ({ warehouses, scope, onSelect, totals, unallocated, unallocatedValue, formatDecimal, formatInteger }) => {
    if (!warehouses || warehouses.length === 0) return null;
    return (
        <section className="sticky -top-6 z-30 -mx-6 -mt-6 mb-6 px-6 pt-2 pb-3 backdrop-blur-md bg-[#02040c]/95 border-b border-white/10" aria-label="انتخاب انبار برای نمایش آمار">
            <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className="text-sm font-black text-gray-300 flex items-center gap-2">
                    <i data-lucide="warehouse" className="w-4 h-4 text-nexus-primary"></i>
                    انتخاب انبار
                    <span className="text-[10px] font-bold text-gray-500">روی کارت هر انبار بزنید تا همهٔ کارت‌ها و نمودارها فقط برای آن انبار حساب شوند</span>
                </h3>
                <span className="text-[10px] text-gray-500 shrink-0 ltr font-mono">{warehouses.length} انبار</span>
            </div>
            <div className="grid gap-3 pb-1" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))' }} data-warehouse-grid="1">
                <WarehouseScopeCard
                    active={scope === 'all'}
                    name="همه انبارها"
                    items={totals.items}
                    quantity={totals.quantity}
                    value={totals.value}
                    percent={100}
                    hint={unallocated > 0 ? `${formatInteger(unallocated)} عدد بدون انبار (ارزش ${formatDecimal(unallocatedValue)} تومان) — با «تراز موجودی» درست می‌شود` : ''}
                    onSelect={() => onSelect('all')}
                    formatDecimal={formatDecimal}
                    formatInteger={formatInteger}
                />
                {warehouses.map(item => (
                    <WarehouseScopeCard
                        key={`scope-${item.id}`}
                        active={String(scope) === String(item.id)}
                        name={item.name}
                        isDefault={item.is_default}
                        items={item.items || 0}
                        quantity={item.quantity || 0}
                        value={item.value_toman || 0}
                        percent={item.share_percent || 0}
                        onSelect={() => onSelect(item.id)}
                        formatDecimal={formatDecimal}
                        formatInteger={formatInteger}
                    />
                ))}
            </div>
        </section>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت لینک‌های خرید]
// ----------------------------------------------------------------------------------------------------
const PurchaseLinks = ({ links }) => {
    if (!links || links.length === 0) return <span className="text-[10px] text-gray-600">-</span>;

    return (
        <div className="flex flex-col gap-1 items-end">
            {links.map((link, idx) => (
                <a 
                    key={idx}
                    href={link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-[10px] bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white px-2 py-1 rounded transition border border-blue-500/20 flex items-center gap-1 max-w-[120px] truncate"
                    title={link}
                >
                    <i data-lucide="external-link" className="w-3 h-3 flex-shrink-0"></i> 
                    <span>لینک {idx + 1}</span>
                </a>
            ))}
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی صفحه موجودی]
// ----------------------------------------------------------------------------------------------------
const InventoryPage = () => {
    // اتصال به هوک منطق
    const {
        stats, config, loading, usdLoading, manualUsd, activeTab,
        setActiveTab, loadStats, handlePrintShortages,
        totalItems, totalQty, totalCategories, healthScore, maxCategoryVal, topCategory, avgPrice,
        totalValueToman, totalValueUsd, scopeShare, chartCategories,
        warehouseScope, setWarehouseScope, warehouses, scopedWarehouse, unallocatedQuantity, unallocatedValue,
        usdPrice, usdDate, usdStatus, usdUpdatedAt, usdErrorCode,
        helpers
    } = window.useInventoryLogic();

    const { formatDecimal, formatInteger, getPartCodeInv, toShamsi } = helpers;
    const UsdRateLine = window.UsdRateLine;

    // حالت مقایسهٔ قطعه‌ها در لیست کسری (هوک و اجزای مشترک در core/parts-compare.jsx)
    const compare = window.usePartsCompare();
    const { compareMode, compareParts, showCompare, toggleComparePart, isCompareSelected, toggleCompareMode } = compare;
    useEffect(() => {
        if (window.lucide) window.lucide.createIcons();
    }, [compareMode, compareParts.length, showCompare]);

    // ------------------------------------------------------------------------------------------------
    // [تگ: حالت بارگذاری اولیه]
    // هدر صفحه همیشه بالا می‌آید: اگر نرخ ذخیره‌شده‌ای در مرورگر باشد همان عدد نمایش داده می‌شود
    // و کنارش نشان «در حال دریافت» (دایرهٔ گردان سبز) می‌چرخد تا کاربر بداند قیمت در چه وضعیتی است.
    // ------------------------------------------------------------------------------------------------
    if (!stats) {
        return (
            <div className={`flex-1 p-6 overflow-y-auto custom-scroll h-full ${(!manualUsd.selection || manualUsd.selection.kind === 'site') && !usdLoading && (manualUsd.selection ? manualUsd.selection.status : usdStatus) !== 'online' ? 'usd-warning-background' : ''}`}>
                <header className="mb-8">
                    <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        <i data-lucide="bar-chart-2" className="w-8 h-8 text-nexus-primary"></i>
                        داشبورد تحلیل سرمایه<window.GuideHelp section="inventory" label="موجودی و آمار" />
                    </h2>
                    <p className="text-gray-400 text-xs mt-1 font-medium">
                        نرخ دلار ({usdDate ? toShamsi(usdDate) : 'نامشخص'}):{' '}
                        <UsdRateLine price={usdPrice} status={usdStatus} loading={usdLoading} updatedAt={usdUpdatedAt} errorCode={usdErrorCode} onEdit={manualUsd.edit} manual={manualUsd.manual} selection={manualUsd.selection} />
                    </p>
                </header>
                <div className="flex flex-col items-center justify-center gap-4 py-16">
                    <div className="w-16 h-16 relative">
                        <div className="absolute inset-0 border-4 border-nexus-primary/30 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-nexus-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-400 font-bold animate-pulse text-sm">در حال آنالیز داده‌های انبار...</p>
                </div>
            </div>
        );
    }

    // ------------------------------------------------------------------------------------------------
    // [تگ: رندر رابط کاربری]
    // ------------------------------------------------------------------------------------------------
    return (
        <div className={`flex-1 p-6 overflow-y-auto custom-scroll h-full ${(!manualUsd.selection || manualUsd.selection.kind === 'site') && !usdLoading && (manualUsd.selection ? manualUsd.selection.status : usdStatus) !== 'online' ? 'usd-warning-background' : ''}`}>
            {/* هدر صفحه: عنوان و تب‌ها */}
            <header className="mb-8 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        <i data-lucide="bar-chart-2" className="w-8 h-8 text-nexus-primary"></i>
                        داشبورد تحلیل سرمایه<window.GuideHelp section="inventory" label="موجودی و آمار" />
                    </h2>
                    <p className="text-gray-400 text-xs mt-1 font-medium">
                        نرخ دلار ({usdDate ? toShamsi(usdDate) : 'نامشخص'}):{' '}
                        <UsdRateLine price={usdPrice} status={usdStatus} loading={usdLoading} updatedAt={usdUpdatedAt} errorCode={usdErrorCode} onEdit={manualUsd.edit} manual={manualUsd.manual} selection={manualUsd.selection} />
                    </p>
                </div>
                
                <div className="flex bg-slate-900/50 p-1 rounded-xl border border-white/5">
                    {['overview', 'categories', 'shortages'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === tab ? 'bg-nexus-primary text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                            {{'overview': 'نمای کلی', 'categories': 'دسته‌بندی‌ها', 'shortages': 'کسری و سفارش'}[tab]}
                        </button>
                    ))}
                    <button onClick={loadStats} className="px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition ml-1" title="بروزرسانی">
                        <i data-lucide="refresh-cw" className="w-4 h-4"></i>
                    </button>
                </div>
            </header>

            {/* [۰.۲۰۴] انتخاب انبار: «همه انبارها» یا یک انبار */}
            <WarehouseScopeBar
                warehouses={warehouses}
                scope={warehouseScope}
                onSelect={setWarehouseScope}
                totals={{ items: (stats.total_items || 0), quantity: (stats.total_quantity || 0), value: (stats.total_value_toman || 0) }}
                unallocated={unallocatedQuantity}
                unallocatedValue={unallocatedValue}
                formatDecimal={formatDecimal}
                formatInteger={formatInteger}
            />

            {/* محتوای تب ۱: نمای کلی (Overview) */}
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in">
                    {/* ردیف اول: کارت‌های KPI */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPICard title={scopedWarehouse ? `ارزش انبار ${scopedWarehouse.name} (تومان)` : "ارزش کل انبار (تومان)"} value={formatDecimal(totalValueToman)} subtitle="محاسبه با نرخ روز" icon="wallet" color="blue" delay={0} />
                        <KPICard title={scopedWarehouse ? `ارزش دلاری انبار ${scopedWarehouse.name}` : "ارزش دلاری کل انبار"} value={`$${formatDecimal(totalValueUsd)}`} subtitle="مجموع ارزش دلاری قطعات" icon="globe" color="emerald" delay={100} />
                        
                        {/* کارت خلاصه موجودی */}
                        <div className="glass-panel p-4 rounded-2xl relative overflow-hidden border border-white/5 hover:border-purple-500/30 transition-all duration-500 animate-scale-in" style={{ animationDelay: '200ms' }}>
                            <div className="absolute -top-4 -right-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl"></div>
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="flex justify-between items-center mb-3">
                                    <p className="text-gray-400 text-[11px] font-bold uppercase tracking-wider">وضعیت موجودی</p>
                                    <i data-lucide="layers" className="w-5 h-5 text-purple-400"></i>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-center divide-x divide-x-reverse divide-white/10">
                                    <div><span className="text-[10px] text-purple-300 block mb-1">تنوع</span><span className="text-lg font-black text-white ltr font-mono">{totalItems}</span></div>
                                    <div><span className="text-[10px] text-purple-300 block mb-1">دسته‌ها</span><span className="text-lg font-black text-white ltr font-mono">{totalCategories}</span></div>
                                    <div><span className="text-[10px] text-blue-300 block mb-1">تعداد کل</span><span className="text-lg font-black text-white ltr font-mono">{formatInteger(totalQty)}</span></div>
                                </div>
                            </div>
                        </div>
                        
                        {scopedWarehouse ? (
                            <KPICard title="سهم این انبار از ارزش کل" value={`${formatDecimal(scopeShare)}%`} subtitle={`از ${formatDecimal(stats.total_value_toman)} تومان`} icon="pie-chart" color="purple" delay={300} />
                        ) : (
                            <KPICard title="امتیاز سلامت انبار" value={`${healthScore}%`} subtitle={`${stats.shortages.length} قلم کسری موجودی`} icon="activity" color={healthScore > 80 ? "emerald" : healthScore > 50 ? "orange" : "rose"} delay={300} />
                        )}
                    </div>

                    {/* ردیف دوم: نمودار میله‌ای و خلاصه وضعیت */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                <i data-lucide="bar-chart-horizontal" className="w-5 h-5 text-nexus-accent"></i>
                                ترکیب سرمایه
                                <span className="text-[10px] font-bold text-gray-500">{scopedWarehouse ? `فقط ${scopedWarehouse.name}` : 'همه انبارها'}</span>
                            </h3>
                            {Object.keys(chartCategories).length === 0 && (
                                <p className="text-xs text-gray-500 py-6 text-center">در این انبار هنوز موجودی‌ای ثبت نشده است.</p>
                            )}
                            <div className="space-y-4">
                                {Object.entries(chartCategories).sort(([, a], [, b]) => b.value - a.value).slice(0, 7).map(([name, data], idx) => (
                                    <div key={name} className="flex items-center gap-4 group">
                                        <div className="w-24 text-left flex items-center gap-1"><window.IconSvg name={window.IconCatalog.categoryIcon(config, name)} className="w-3.5 h-3.5 text-nexus-accent shrink-0" /><span className="text-xs font-bold text-gray-300 block truncate" title={name}>{name}</span></div>
                                        <div className="flex-1"><div className="h-8 bg-slate-800/50 rounded-lg overflow-hidden relative border border-white/5 group-hover:border-white/10 transition"><div className="absolute left-0 top-0 h-full bg-gradient-to-r from-nexus-primary/40 to-nexus-primary/60 rounded-r-lg transition-all duration-1000 ease-out" style={{ width: `${(data.value / maxCategoryVal) * 100}%` }}></div><span data-bar-label="1" className="absolute inset-0 z-10 flex items-center justify-center gap-1 text-[11px] font-bold text-white ltr" title={`${formatInteger(data.value)} تومان`}><span className="font-mono">{formatInteger(data.value)}</span><span dir="rtl" className="font-sans text-[10px] text-gray-200">تومان</span></span></div></div>
                                        <div className="w-16 text-right"><span className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400 font-mono">{formatInteger(data.count)}</span></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
                            <h3 className="text-lg font-bold text-white mb-2">خلاصه وضعیت</h3>
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5"><div className="text-gray-400 text-xs mb-1">میانگین ارزش هر قطعه</div><div className="text-xl font-bold text-white ltr font-mono">{formatDecimal(avgPrice)} <span className="text-xs text-gray-500">Toman</span></div></div>
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5"><div className="text-gray-400 text-xs mb-1">ارزشمندترین گروه</div><div className="text-xl font-bold text-nexus-accent truncate" title={topCategory}>{topCategory}</div><div className="text-xs text-gray-500 mt-1">بیشترین سهم از نقدینگی</div></div>
                            {stats.shortages.length > 0 && (
                                <div onClick={() => setActiveTab('shortages')} className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 mt-auto animate-pulse-slow cursor-pointer hover:bg-rose-500/20 transition group">
                                    <div className="flex items-center gap-2 text-rose-400 font-bold mb-2"><i data-lucide="alert-octagon" className="w-5 h-5 group-hover:scale-110 transition-transform"></i><span>هشدار کسری (کلیک کنید)</span></div>
                                    <p className="text-xs text-rose-300 leading-relaxed">تعداد <b>{stats.shortages.length}</b> ردیف کالا نیازمند شارژ فوری هستند (کسری همیشه بر اساس جمع کل انبارها سنجیده می‌شود).</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* محتوای تب ۲: جدول کامل دسته‌بندی‌ها */}
            {activeTab === 'categories' && (
                <div className="glass-panel p-6 rounded-2xl border border-white/5 animate-in">
                    <h3 className="text-lg font-bold text-white mb-6">جزئیات کامل دسته‌بندی‌ها
                        <span className="text-[10px] font-bold text-gray-500 mr-2">{scopedWarehouse ? `— انبار ${scopedWarehouse.name}` : '— همه انبارها'}</span>
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-right">
                            <thead className="text-xs text-gray-400 bg-white/5 uppercase font-bold">
                                <tr><th className="px-4 py-3 rounded-r-lg">دسته‌بندی</th><th className="px-4 py-3 text-center">تعداد کل</th><th className="px-4 py-3 text-center">ارزش کل (تومان)</th><th className="px-4 py-3 text-center">درصد از سرمایه</th><th className="px-4 py-3 rounded-l-lg">وضعیت</th></tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {Object.entries(chartCategories).sort(([, a], [, b]) => b.value - a.value).map(([name, data]) => {
                                    const percentage = ((data.value / (totalValueToman || 1)) * 100).toFixed(2);
                                    return (
                                        <tr key={name} className="hover:bg-white/5 transition">
                                            <td className="px-4 py-4 font-bold text-white flex items-center gap-2"><div className="w-2 h-8 bg-nexus-primary rounded-full"></div><window.IconSvg name={window.IconCatalog.categoryIcon(config, name)} className="w-4 h-4 text-nexus-accent" />{name}</td>
                                            <td className="px-4 py-4 text-center font-mono text-gray-300">{formatInteger(data.count)}</td>
                                            <td className="px-4 py-4 text-center font-mono text-emerald-400 font-bold">{formatDecimal(data.value)}</td>
                                            <td className="px-4 py-4"><div className="flex items-center gap-2"><span className="text-xs w-10 text-left font-mono">{percentage}%</span><div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden"><div className="h-full bg-nexus-primary" style={{width: `${percentage}%`}}></div></div></div></td>
                                            <td className="px-4 py-4 text-center"><span className="px-2 py-1 bg-white/5 rounded text-xs text-gray-400">فعال</span></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* محتوای تب ۳: لیست کسری موجودی */}
            {activeTab === 'shortages' && (
                <div className="animate-in">
                    {stats.shortages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-96 glass-panel rounded-2xl">
                            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-4"><i data-lucide="check-circle-2" className="w-10 h-10"></i></div>
                            <h3 className="text-xl font-bold text-white">وضعیت عالی!</h3>
                            <p className="text-gray-400 mt-2">هیچ کمبود موجودی در انبار گزارش نشده است.</p>
                        </div>
                    ) : (
                        <div className="glass-panel rounded-2xl border border-rose-500/20 overflow-hidden">
                            <div className="p-4 bg-rose-500/10 border-b border-rose-500/20 flex justify-between items-center">
                                <h3 className="font-bold text-white flex items-center gap-2"><i data-lucide="alert-triangle" className="w-5 h-5 text-rose-500"></i>لیست سفارش خرید (اولویت بالا)</h3>
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-rose-500 text-white text-xs font-bold rounded-full">{stats.shortages.length} مورد</span>
                                    <window.PartsCompareToggleButton testId="inventory-compare-toggle" pressed={compareMode} count={compareParts.length} onToggle={toggleCompareMode} />
                                    <button onClick={handlePrintShortages} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-2 shadow-lg"><i data-lucide="printer" className="w-4 h-4"></i>پرینت لیست خرید</button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="text-xs text-gray-400 bg-black/20 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-right">کد اختصاصی</th>
                                            <th className="px-4 py-3 text-right">قطعه</th>
                                            <th className="px-4 py-3 text-right">مشخصات فنی</th>
                                            <th className="px-4 py-3 text-center">موجودی</th>
                                            <th className="px-4 py-3 text-center"><span className="inline-flex items-center gap-2">نقطه سفارش <window.MinimumStockGuide /></span></th>
                                            <th className="px-4 py-3 text-center">وضعیت</th>
                                            <th className="px-4 py-3 text-right">فروشنده</th>
                                            <th className="px-4 py-3 text-right">خرید آنلاین</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {stats.shortages.map((item, idx) => {
                                            const criticalRatio = item.min > 0 ? item.qty / item.min : 0;
                                            // حالا item.id در دسترس است و کد به درستی تولید می‌شود
                                            const pCode = getPartCodeInv(item, config);
                                            return (
                                                <tr key={idx} onClick={compareMode ? () => toggleComparePart(item) : undefined} className={`hover:bg-white/5 transition group ${compareMode && isCompareSelected(item.id) ? 'bg-nexus-accent/10' : ''}`}>
                                                    <td className="px-4 py-3 text-nexus-accent font-mono font-bold text-[10px] tracking-tighter">
                                                        {compareMode && (
                                                            <window.PartsCompareCheckbox testId="inventory-compare-checkbox" selected={isCompareSelected(item.id)} onToggle={(e) => { e.stopPropagation(); toggleComparePart(item); }} />
                                                        )}
                                                        {pCode}
                                                    </td>
                                                    <td className="px-4 py-3"><div className="flex flex-col"><span className="font-bold text-white ltr font-mono text-right">{item.val}</span><span className="text-[10px] text-gray-500 flex items-center gap-1">{item.pkg || '-'} | <window.IconSvg name={window.IconCatalog.categoryIcon(config, item.type)} className="w-3 h-3" />{item.type}</span></div></td>
                                                    <td className="px-4 py-3 text-xs text-gray-400"><div className="flex flex-wrap gap-1">{item.watt && <span className="bg-white/5 px-1 rounded">{item.watt}</span>}{item.tolerance && <span className="text-purple-400 font-bold bg-purple-500/5 px-1.5 rounded">{item.tolerance}</span>}{item.tech && <span className="text-gray-500 block w-full truncate max-w-[100px]">{item.tech}</span>}</div></td>
                                                    <td className="px-4 py-3 text-center font-bold text-rose-400 font-mono">{formatInteger(item.qty)}</td>
                                                    <td className="px-4 py-3 text-center text-gray-500 font-mono">{item.min == null ? 'نامشخص' : formatInteger(item.min)}</td>
                                                    <td className="px-4 py-3"><div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden mx-auto"><div className={`h-full rounded-full ${criticalRatio === 0 ? 'bg-rose-600' : 'bg-orange-500'}`} style={{ width: `${Math.min(criticalRatio * 100, 100)}%` }}></div></div></td>
                                                    <td className="px-4 py-3 text-right text-xs text-blue-300 truncate max-w-[100px]">{item.vendor || '-'}</td>
                                                    <td className="px-4 py-3 text-right">
                                                        <PurchaseLinks links={item.links} />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <window.PartsCompareUi compare={compare} globalConfig={config} />
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// ----------------------------------------------------------------------------------------------------
window.InventoryPage = InventoryPage;