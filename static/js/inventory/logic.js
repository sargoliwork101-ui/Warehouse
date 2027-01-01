// ====================================================================================================
// نسخه: 0.2.13
// فایل: inventory/logic.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول منطق:
// این فایل حاوی هوک سفارشی `useInventoryLogic` است که مغز متفکر داشبورد انبار محسوب می‌شود.
// تمام محاسبات آماری، ارتباط با API، تولید لیست خرید و مدیریت وضعیت‌ها در اینجا انجام می‌شود
// و داده‌های آماده نمایش را به لایه View (فایل JSX) ارسال می‌کند.
// ====================================================================================================

const { useState, useEffect, useCallback, useRef } = React;

// ----------------------------------------------------------------------------------------------------
// [تگ: توابع کمکی فرمت‌دهی]
// این توابع خارج از هوک تعریف شده‌اند تا مستقل باشند و در صورت نیاز مجدداً استفاده شوند.
// ----------------------------------------------------------------------------------------------------
const formatDecimal = (num) => {
    if (num === undefined || num === null || isNaN(num)) return '0.00';
    return Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatInteger = (num) => {
    if (num === undefined || num === null || isNaN(num)) return '0';
    return Number(num).toLocaleString('en-US');
};

const getPartCodeInv = (item, config) => {
    if (!item) return "---";
    if (item.part_code) return item.part_code; 
    const prefix = (config && config[item.type]?.prefix) || "PRT";
    const numeric = String(item.id || 0).padStart(9, '0');
    return `${prefix}${numeric}`;
};

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک منطق اصلی]
// ----------------------------------------------------------------------------------------------------
window.useInventoryLogic = () => {
    // ------------------------------------------------------------------------------------------------
    // [تگ: مدیریت وضعیت (State)]
    // ------------------------------------------------------------------------------------------------
    const [stats, setStats] = useState(null);
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [usdLoading, setUsdLoading] = useState(true);
    const loadSequence = useRef(0);
    // آخرین نرخ ذخیره‌شده در مرورگر: صفحه بلافاصله با همین عدد بالا می‌آید و بعد تازه می‌شود
    const [lastUsd, setLastUsd] = useState(() =>
        (window.readLastUsdInfo ? window.readLastUsdInfo() : null));
    const [activeTab, setActiveTab] = useState('overview');
    // [۰.۲۰۴] دامنهٔ نمایش آمار: 'all' یعنی همهٔ انبارها، وگرنه شناسهٔ همان انبار
    const [warehouseScope, setWarehouseScope] = useState('all');
    const manualRequest = useRef(0);
    const manualUsd = window.useManualUsd(async (price) => {
        const seq = ++manualRequest.current;
        try {
            const result = await fetchAPI('/inventory/stats?manual_usd=' + encodeURIComponent(price));
            if (result.ok && seq === manualRequest.current) setStats(result.data);
            else if (!result.ok) notify.show('خطا', result.data?.code === 'INVALID_PURCHASE_LINKS' ? result.data.error : 'محاسبه با نرخ دستی انجام نشد', 'error');
        } catch (error) { console.error(error); notify.show('خطا', 'محاسبه با نرخ دستی انجام نشد', 'error'); }
    });

    
    // استفاده از هوک نوتیفیکیشن (فرض بر وجود آن در محیط)
    const notify = typeof useNotify === 'function' ? useNotify() : { show: console.log };

    // ------------------------------------------------------------------------------------------------
    // [تگ: دریافت اطلاعات]
    // ------------------------------------------------------------------------------------------------
    const loadStats = useCallback(async () => {
        const sequence = ++loadSequence.current;
        setLoading(true);
        setUsdLoading(true);
        const applyStats = (data) => {
            setStats(data);
            if (data && data.live_usd_price > 0) {
                if (window.saveLastUsdInfo) {
                    window.saveLastUsdInfo(data.live_usd_price, data.usd_date, data.usd_updated_at);
                }
                setLastUsd({ price: data.live_usd_price, date: data.usd_date || '',
                             updatedAt: data.usd_updated_at || 0 });
            }
        };
        try {
            const [statsRes, configRes] = await Promise.all([
                fetchAPI('/inventory/stats?cached=1'),
                fetchAPI('/settings/config')
            ]);
            if (sequence !== loadSequence.current) return;
            if (!statsRes.ok && statsRes.data?.code === 'INVALID_PURCHASE_LINKS') {
                notify.show('خطا', statsRes.data.error, 'error');
                return;
            }
            if (statsRes.ok && !manualUsd.manualRef.current) applyStats(statsRes.data);
            if (configRes.ok) setConfig(configRes.data);
            else notify.show('خطا', 'عدم دریافت اطلاعات آماری', 'error');
            setLoading(false);
            // پس از نمایش آمار، نرخ روز و محاسبات تازه در پس‌زمینه دریافت می‌شوند.
            const fresh = await fetchAPI('/inventory/stats');
            if (sequence !== loadSequence.current) return;
            if (fresh.ok) {
                if (manualUsd.manualRef.current) {
                    if (fresh.data.usd_status === 'online' && fresh.data.live_usd_price > 0) {
                        if (window.saveLastUsdInfo) window.saveLastUsdInfo(fresh.data.live_usd_price, fresh.data.usd_date, fresh.data.usd_updated_at);
                        manualUsd.offer(fresh.data.live_usd_price, () => { manualRequest.current++; applyStats(fresh.data); });
                    }
                } else applyStats(fresh.data);
            }
            else {
                if (fresh.data?.code === 'INVALID_PURCHASE_LINKS') notify.show('خطا', fresh.data.error, 'error');
                setStats(previous => previous ? { ...previous, usd_status: 'offline' } : previous);
            }
        } catch (e) {
            console.error(e);
            if (sequence === loadSequence.current) {
                setStats(previous => previous ? { ...previous, usd_status: 'offline' } : previous);
            }
        } finally {
            if (sequence === loadSequence.current) {
                setLoading(false);
                setUsdLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        loadStats();
        const timer = setInterval(loadStats, 600000);
        return () => { clearInterval(timer); loadSequence.current++; };
    }, [loadStats]);

    // رندر مجدد آیکون‌ها هنگام تغییر تب یا دریافت داده جدید
    useEffect(() => {
        if (window.lucide) window.lucide.createIcons();
    }, [stats, activeTab]);

    // ------------------------------------------------------------------------------------------------
    // [تگ: چاپ لیست کسری]
    // منطق تولید HTML برای پرینت در اینجا کپسوله شده است.
    // ------------------------------------------------------------------------------------------------
    const handlePrintShortages = () => {
        if (!stats || !stats.shortages || stats.shortages.length === 0) return;
        const today = typeof getJalaliDate === 'function' ? getJalaliDate() : new Date().toLocaleDateString('fa-IR');
        
        let htmlContent = `
            <html lang="fa" dir="rtl">
            <head>
                <title>لیست سفارش خرید - ${today}</title>
                <style>
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }

                    body { font-family: 'Vazirmatn', sans-serif; padding: 20px; color: #000; }
                    h2 { text-align: center; margin-bottom: 5px; border-bottom: 2px solid #333; padding-bottom: 10px; }
                    .meta { text-align: center; font-size: 12px; margin-bottom: 20px; color: #555; }
                    table { width: 100%; border-collapse: collapse; font-size: 10px; }
                    th, td { border: 1px solid #444; padding: 6px; text-align: center; vertical-align: middle; }
                    th { background-color: #eee; font-weight: bold; }
                    .ltr { direction: ltr; display: inline-block; font-family: 'Vazirmatn', sans-serif; font-weight: bold; }
                    .text-right { text-align: right; }
                    .empty-col { background-color: #fff; }
                    @media print { 
                        body { -webkit-print-color-adjust: exact; }
                        th { background-color: #eee !important; }
                    }
                </style>
            </head>
            <body data-report-name="inventory">
                <h2>لیست سفارش خرید قطعات (کسری انبار)</h2>
                <div class="meta">تاریخ گزارش: ${today} | تعداد اقلام: ${stats.shortages.length}</div>
                <table>
                    <thead>
                        <tr>
                            <th style="width: 5%">#</th>
                            <th style="width: 11%">کد اختصاصی</th>
                            <th style="width: 16%">قطعه / مقدار</th>
                            <th style="width: 9%">پکیج</th>
                            <th style="width: 16%">مشخصات فنی</th>
                            <th style="width: 9%">فروشنده قبلی</th>
                            <th style="width: 9%">محل انبار</th>
                            <th style="width: 7%">موجودی</th>
                            <th style="width: 8%">نقطه سفارش</th>
                            <th style="width: 10%">تعداد خرید (دستی)</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        // [۰.۲.۱۲] آیکون دسته در چاپ هم می‌آید: رشتهٔ SVG درون‌خطی (چاپ HTML، بدون React)
        const printIcon = (name) => (window.IconCatalog && window.IconCatalog.svgMarkup
            ? window.IconCatalog.svgMarkup(name, 12) : '');
        const printCategoryIcon = (type) => (window.IconCatalog && window.IconCatalog.categoryIcon
            ? printIcon(window.IconCatalog.categoryIcon(config, type)) : '');

        stats.shortages.forEach((item, index) => {
            const specs = [
                item.type,
                item.watt ? item.watt : null,
                item.tolerance ? item.tolerance : null,
                item.tech ? item.tech : null
            ].filter(Boolean).join(' | ');

            const pCode = getPartCodeInv(item, config);
            // مقدار خالی در یک قطعه واقعی نباید ستون‌های چاپ را جابه‌جا کند؛ پس همان خط تیره می‌آید.
            const field = value => (value == null || value === '') ? '—' : String(value)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

            htmlContent += `
                <tr>
                    <td>${index + 1}</td>
                    <td><span class="ltr">${field(pCode)}</span></td>
                    <td class="text-right"><span class="ltr">${printCategoryIcon(item.type)} ${field(item.val)}</span></td>
                    <td><span class="ltr">${field(item.pkg)}</span></td>
                    <td class="text-right">${field(specs)}</td>
                    <td>${field(item.vendor)}</td>
                    <td>${field(item.loc)}</td>
                    <td>${field(item.qty)}</td>
                    <td>${field(item.min)}</td>
                    <td class="empty-col"></td>
                </tr>
            `;
        });

        // توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
        const authToken = typeof getAuthToken === 'function' ? getAuthToken() : '';
        const authHeader = authToken ? `<meta name="print-auth-token" content="${authToken}">` : '';
        htmlContent += `</tbody></table>${authHeader}<script src="/static/js/core/print-profile.js"></script><script src="/static/js/core/print-preview.js"></script></body></html>`;
        window.printHtmlDocument(htmlContent);
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: محاسبات آماری]
    // این مقادیر از روی داده‌های خام (stats) محاسبه شده و به View پاس داده می‌شوند.
    // ------------------------------------------------------------------------------------------------
    // [۰.۲۰۴] فهرست انبارها و انبارِ انتخاب‌شده (اگر «همه انبارها» انتخاب باشد null است)
    const warehouseList = (stats && Array.isArray(stats.warehouses)) ? stats.warehouses : [];
    const scopedWarehouse = (warehouseScope === 'all')
        ? null
        : (warehouseList.find(w => String(w.id) === String(warehouseScope)) || null);
    // اگر انبار انتخاب‌شده در پاسخ تازه نباشد (مثلاً حذف شده)، خودکار به «همه انبارها» برمی‌گردیم
    useEffect(() => {
        if (warehouseScope !== 'all' && stats && Array.isArray(stats.warehouses) && !scopedWarehouse) {
            setWarehouseScope('all');
        }
    }, [stats, warehouseScope, scopedWarehouse]);

    const derivedStats = () => {
        if (!stats) return {};

        // اعداد کارت‌ها و نمودار از همان دامنهٔ انتخاب‌شده خوانده می‌شوند؛
        // منبع هر دو حالت یکی است (part_stock) پس با کارت تفکیک قبلی همیشه یکی درمی‌آید.
        const scoped = scopedWarehouse;
        const totalItems = scoped ? (scoped.items || 0) : (stats.total_items || 0);
        const totalQty = scoped ? (scoped.quantity || 0) : (stats.total_quantity || 0);
        const totalValueToman = scoped ? (scoped.value_toman || 0) : (stats.total_value_toman || 0);
        const totalValueUsd = scoped ? (scoped.value_usd || 0) : (stats.total_value_usd_live || 0);
        const categories = (scoped ? scoped.categories : stats.categories) || {};
        const totalCategories = Object.keys(categories).length;

        // امتیاز سلامت و کسری همیشه بر اساس جمع کل انبارهاست (کسری یک قطعه در کل سنجیده می‌شود)
        const globalItems = stats.total_items || 0;
        const healthScore = globalItems > 0 ? Math.round(((globalItems - (stats.shortages?.length || 0)) / globalItems) * 100) : 100;

        const maxCategoryVal = Math.max(...Object.values(categories).map(c => c.value)) || 1;

        let topCategory = "---";
        Object.entries(categories).forEach(([name, data]) => {
            if (data.value === maxCategoryVal) topCategory = name;
        });

        const avgPrice = totalQty > 0 ? (totalValueToman / totalQty) : 0;
        const scopeShare = scoped ? (scoped.share_percent || 0) : 100;

        return {
            totalItems,
            totalQty,
            totalCategories,
            healthScore,
            maxCategoryVal,
            topCategory,
            avgPrice,
            totalValueToman,
            totalValueUsd,
            scopeShare,
            chartCategories: categories
        };
    };
    void warehouseList;

    // قیمت نمایشی: اگر پاسخ سرور آمده باشد از آن، وگرنه از حافظهٔ مرورگر
    const usdPrice = (manualUsd.selection && manualUsd.selection.price) || (stats ? (stats.live_usd_price || 0) : ((lastUsd && lastUsd.price) || 0));
    const usdDate = (stats && stats.usd_date) || (lastUsd && lastUsd.date) || '';
    const usdUpdatedAt = (stats && Number(stats.usd_updated_at)) || (lastUsd && lastUsd.updatedAt) || 0;
    const usdStatus = (window.resolveUsdStatus
        ? window.resolveUsdStatus(stats && stats.usd_status, usdLoading)
        : (usdLoading ? 'fetching' : 'offline'));

    return {
        // داده‌ها و وضعیت‌ها
        stats,
        config,
        loading,
        usdLoading,
        manualUsd,
        activeTab,
        lastUsd,

        // وضعیت نرخ دلار (برای نشان تیک/دایره/ضربدر کنار قیمت)
        usdPrice,
        usdDate,
        usdStatus,
        usdUpdatedAt,
        usdErrorCode: (stats && stats.usd_error_code) || '',
        
        // [۰.۲۰۴] انتخاب انبار برای آمار
        warehouseScope,
        setWarehouseScope,
        warehouses: warehouseList,
        scopedWarehouse,
        unallocatedQuantity: (stats && stats.unallocated_quantity) || 0,
        unallocatedValue: (stats && stats.unallocated_value) || 0,

        // توابع تغییر وضعیت
        setActiveTab,
        loadStats,
        handlePrintShortages,
        
        // داده‌های محاسبه شده
        ...derivedStats(),
        
        // توابع کمکی
        helpers: {
            formatDecimal,
            formatInteger,
            getPartCodeInv,
            toShamsi: (window.toShamsi || ((d) => d)) // اطمینان از وجود تابع تبدیل تاریخ
        }
    };
};