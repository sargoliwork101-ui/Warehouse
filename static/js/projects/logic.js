/**
 * ====================================================================================================
 * فایل: projects/logic.js
 * نسخه: 0.131 (کامل و بدون حذفیات)
 * * توضیحات:
 * این فایل "مغز" صفحه پروژه‌ها است. تمامی محاسبات، ارتباط با سرور و مدیریت وضعیت (State) در اینجا
 * انجام می‌شود.
 * ====================================================================================================
 */

// [۰.۲.۱۲] `globalConfig` از صفحهٔ اصلی می‌آید تا آیکون دسته/لیست (انتخاب‌شده در «مدیریت لیست‌ها»)
// در ردیف‌های BOM هم دیده شود؛ اگر نرسد، آیکون پیش‌فرض همان لیست نمایش داده می‌شود.
window.useProjectsLogic = (user, serverStatus, globalConfig = null, projectConfig = null) => {
    // وارد کردن توابع React از محیط سراسری
    const { useState, useEffect, useCallback, useMemo } = React;

    // [SECTION 1] ابزارها و توابع کمکی سراسری
    const fetchAPI = window.fetchAPI;
    const toShamsi = window.toShamsi;
    const notify = window.useNotify ? window.useNotify() : { show: (t, m) => console.log(t, m) };
    const dialog = window.useDialog ? window.useDialog() : { ask: () => Promise.resolve(true) };
    // [SECTION 2] تعریف وضعیت‌ها (State Definitions)
    
    // --- وضعیت‌های کلی صفحه ---
    const [view, setView] = useState('list'); 
    const [projects, setProjects] = useState([]); 
    const [searchTerm, setSearchTerm] = useState(""); 
    const [loading, setLoading] = useState(true); 
    // [۰.۱۸۶] نرخ ساختگی ۱۰۰ حذف شد؛ تا نرخ واقعی نرسد ۰ است و مبلغ تومانی نمایش داده نمی‌شود.
    const [lastUsd] = useState(() => (window.readLastUsdInfo ? window.readLastUsdInfo() : null));
    const [baseLiveUsdRate, setLiveUsdRate] = useState(0);
    const manualUsd = window.useManualUsd(price => setLiveUsdRate(price));
    const liveUsdRate = manualUsd.selection ? manualUsd.selection.price
        : (baseLiveUsdRate > 0 ? baseLiveUsdRate : ((lastUsd && lastUsd.price) || 0));
    // وضعیت نرخ دلار برای نشان کنار قیمت (تیک سبز / دایرهٔ گردان / ضربدر قرمز)
    const [usdStatus, setUsdStatus] = useState('init');
    const [usdErrorCode, setUsdErrorCode] = useState('');
    const [usdUpdatedAt, setUsdUpdatedAt] = useState(0);
    const [usdLoading, setUsdLoading] = useState(true);
    // --- وضعیت‌های مربوط به فرم و مودال ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { projectForm, setProjectForm, projectCodeError, setProjectCodeError, projectAttributeError, setProjectAttributeError,
        projectCategories, projectFieldKeys, projectListLabels, selectedProjectConfig,
        openProjectForm, handleProjectCategoryChange, handleProjectAttributeChange } = window.useProjectForm(projectConfig, setIsModalOpen);
    // --- وضعیت‌های پروژه فعال (Active Project) ---
    const [activeProject, setActiveProject] = useState(null); 
    const [bomItems, setBomItems] = useState([]); 
    const [extraCosts, setExtraCosts] = useState([]); 
    const [components, setComponents] = useState([]); // [۰.۱۸۸] زیرپروژه‌های این پروژه
    const [inventory, setInventory] = useState([]); 
    const [searchInventory, setSearchInventory] = useState(""); 
    const [isSaving, setIsSaving] = useState(false); 

    // --- پارامترهای محاسباتی پروژه ---
    const [productionCount, setProductionCount] = useState(1); 
    const [shortageData, setShortageData] = useState(null);
    const [shortageInfo, setShortageInfo] = useState(null);
    const [finalQuantities, setFinalQuantities] = useState({});
    const [isDeducting, setIsDeducting] = useState(false); 

    const [conversionRate, setConversionRate] = useState(0); 
    const [partProfit, setPartProfit] = useState(0); 

    // --- وضعیت برای Drag & Drop ---
    const [draggedIndex, setDraggedIndex] = useState(null); 

    // [SECTION 3] اثرات جانبی (Side Effects / useEffects)

    // 1. دریافت نرخ دلار زنده
    const fetchLiveRate = useCallback(async () => {
        setUsdLoading(true);
        try {
            const { ok, data } = await fetchAPI('/inventory/stats');
            if (ok) {
                if (data.live_usd_price) {
                    if (manualUsd.manualRef.current && data.usd_status === 'online') {
                        manualUsd.offer(data.live_usd_price, () => setLiveUsdRate(data.live_usd_price));
                    } else if (!manualUsd.manualRef.current) setLiveUsdRate(data.live_usd_price);
                    setUsdUpdatedAt(data.usd_updated_at || 0);
                    if (window.saveLastUsdInfo) {
                        window.saveLastUsdInfo(data.live_usd_price, data.usd_date, data.usd_updated_at);
                    }
                }
                setUsdErrorCode(data.usd_error_code || '');
                setUsdStatus(window.resolveUsdStatus ? window.resolveUsdStatus(data.usd_status, false) : 'offline');
            } else {
                setUsdStatus('offline');
            }
        } catch (e) {
            setUsdStatus('offline');
            console.error("H&Y System: Rate fetch failed");
        } finally {
            setUsdLoading(false);
        }
    }, [fetchAPI]);

    // 2. به‌روزرسانی آیکون‌های Lucide
    useEffect(() => {
        const timer = setTimeout(() => {
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }, 50);
        return () => clearTimeout(timer);
    }, [view, projects, isModalOpen, bomItems, extraCosts, shortageData, searchInventory, loading, isSaving, isDeducting]);

    // 3. لود کردن لیست پروژه‌ها
    const loadProjects = useCallback(async () => {
        if (!fetchAPI) return;
        setLoading(true);
        try {
            const { ok, data } = await fetchAPI('/projects');
            if (ok) setProjects(data || []);
        } catch (e) { 
            notify.show('خطا', 'عدم برقراری ارتباط با سرور H&Y', 'error');
        } finally {
            setLoading(false);
        }
    }, [fetchAPI, notify]);

    // 4. لود کردن لیست موجودی انبار
    const loadInventory = useCallback(async () => {
        if (!fetchAPI) return;
        try {
            const { ok, data } = await fetchAPI('/parts');
            if (ok) setInventory(data || []);
        } catch (e) { console.error("Inventory Load Error"); }
    }, [fetchAPI]);

    // 5. اجرای اولیه
    useEffect(() => { 
        loadProjects(); 
        loadInventory();
        fetchLiveRate();
        const timer = setInterval(fetchLiveRate, 600000);
        return () => clearInterval(timer);
    }, [loadProjects, loadInventory, fetchLiveRate]);

    // [SECTION 4] هندلرهای Drag & Drop — [۰.۱۹۶] با ماژول مشترک core/drag-sort.js
    // ردیفِ کشیده‌شده همان لحظه در جای واقعی خودش می‌نشیند، پس معلوم است کجا ذخیره می‌شود.
    const bomDrag = window.DragSort.useSortable({
        onMove: (from, to) => setBomItems(prev => window.DragSort.moveItem(prev, from, to)),
    });
    const bomDragProps = (index) => bomDrag.props(index, "bom-item-row hover:bg-white/5 cursor-move group font-medium");

    // [SECTION 5] کامپوننت‌های کمکی داخلی
    // هر نشانِ مشخصات، آیکون همان لیست را هم دارد (آیکونی که کاربر در «مدیریت لیست‌ها» انتخاب کرده)
    // [۰.۲.۱۵] نشانه‌های مشخصات از `core/spec-line.jsx` می‌آید: آیکون هر ۱۰ لیست + آدرس،
    // نه فقط چهار لیست پکیج/توان/تولرانس/تکنولوژی.
    const SpecBadges = ({ item }) => (
        <window.SpecLine item={item} config={globalConfig} variant="badges" testId="bom-spec-badges" />
    );

    // [SECTION 6] سیستم چاپ
    const handlePrintBOM = () => {
        const htmlContent = window.buildBOMPrintHtml({ bomItems, productionCount, activeProject, liveUsdRate, totals, globalConfig });
        window.printHtmlDocument(htmlContent);
    };

    // [SECTION 7] توابع مدیریت پروژه و عملیات

    const handleOpenBOM = async (project) => {
        if (!fetchAPI || !project?.id) return;
        
        setLoading(true);
        try {
            const result = await fetchAPI(`/projects/${project.id}/details`);
            if (result && result.ok && result.data) {
                const { data } = result;
                setActiveProject(data.project || project);
                setBomItems(data.bom || []);
                setExtraCosts(data.costs || []);
                setComponents(data.components || []);
                // بازیابی نرخ تسعیر و سود از دیتابیس
                setConversionRate(data.project.conversion_rate || 0);
                setPartProfit(data.project.part_profit || 0);
                
                setView('editor');
                setProductionCount(Math.max(1, parseInt(data.project.production_count, 10) || 1)); // ۰.۱۸۵: تعداد تولید ذخیره‌شده
            } else {
                notify.show('خطا در بارگذاری', 'پاسخ سرور نامعتبر بود. سیستم H&Y را بررسی کنید.', 'error');
            }
        } catch (e) {
            notify.show('خطای بحرانی', 'خطا در خواندن جزئیات BOM از دیتابیس', 'error');
        } finally {
            setLoading(false);
        }
    };
    const handleSaveProject = async () => {
        if (!projectForm.name.trim()) return notify.show('خطا', 'نام پروژه الزامی است', 'error');
        const missingRequired = projectFieldKeys.find(key => selectedProjectConfig.fields?.[key]?.required
            && !String(projectForm.attributes?.[key] || '').trim());
        if (missingRequired) {
            const message = `فیلد «${selectedProjectConfig.fields[missingRequired].label || projectListLabels[missingRequired]}» الزامی است.`;
            setProjectAttributeError(message); return notify.show('خطا', message, 'error');
        }
        // [۰.۱۸۷] ساخت پروژهٔ تازه بدون کد ممنوع؛ قالب و یکتایی را سرور تعیین می‌کند
        if (!projectForm.id && !(projectForm.code || '').trim()) {
            const message = 'کد پروژه الزامی است: سه کاراکتر پیشوند دسته و نه رقم (نمونه: PRJ000000001).';
            setProjectCodeError(message); return notify.show('کد پروژه لازم است', message, 'error');
        }
        try {
            const { ok, data } = await fetchAPI('/projects/save', { method: 'POST', body: projectForm });
            // [۰.۱۸۴] تایید فقط با success خودِ سرور
            if (ok && data && data.success === true) {
                setProjectCodeError(''); setProjectAttributeError(''); setIsModalOpen(false);
                loadProjects(); notify.show('موفقیت', 'پروژه با موفقیت در سیستم H&Y ثبت شد.', 'success');
            } else {
                const message = (data && (data.error || data.message)) || 'سرور ثبت پروژه را تایید نکرد.'; if (data?.field === 'attributes') setProjectAttributeError(message); else if (data?.field === 'code' || data?.field === 'prefix') setProjectCodeError(message);
                notify.show('ثبت انجام نشد', message, 'error');
            }
        } catch (e) { notify.show('خطا', 'خطای شبکه در ذخیره پروژه', 'error'); }
    };

    const handleDeleteProject = async (e, id) => {
        e.stopPropagation();
        if (await dialog.ask("حذف پروژه", "آیا از حذف پروژه و لیست BOM آن مطمئن هستید؟", "danger")) {
            try {
                const { ok } = await fetchAPI(`/projects/delete/${id}`, { method: 'DELETE' });
                if (ok) { loadProjects(); notify.show('حذف شد', 'پروژه حذف گردید.', 'success'); }
            } catch (e) { notify.show('خطا', 'خطا در حذف پروژه', 'error'); }
        }
    };

    const handleDuplicateProject = async (e, id) => {
        e.stopPropagation();
        if (await dialog.ask("کپی پروژه", "آیا از ایجاد نسخه کپی اطمینان دارید؟")) {
            setLoading(true); // نمایش لودینگ
            try {
                const { ok } = await fetchAPI(`/projects/duplicate/${id}`, { method: 'POST' });
                if (ok) { 
                    await loadProjects(); // حتما صبر میکنیم تا لیست دوباره لود شود
                    notify.show('موفقیت', 'پروژه کپی شد.', 'success'); 
                }
            } catch (e) { notify.show('خطا', 'خطا در کپی پروژه', 'error'); }
            finally { setLoading(false); }
        }
    };

    const saveBOMDetails = async () => {
        setIsSaving(true);
        try {
            // ۱. محاسبه دستی با محافظت در برابر تقسیم بر صفر
            const bomTotalUSD = bomItems.reduce((sum, item) => {
                const price = parseFloat(item.toman_price || 0);
                let rate = parseFloat(item.usd_rate);
                if (!rate || rate <= 0) rate = 1; 
                
                const qty = parseFloat(item.required_qty || 0);
                return sum + ((price / rate) * qty);
            }, 0);
            
            const extraTotalUSD = extraCosts.reduce((sum, item) => sum + (parseFloat(item.cost) || 0), 0);
            const unitTotalUSD = bomTotalUSD + extraTotalUSD;
            
            // قیمت کل پارت
            const totalBatchUSD = unitTotalUSD * productionCount;
            const totalCount = bomItems.reduce((sum, item) => sum + (parseFloat(item.required_qty) || 0), 0) * productionCount;

            const { ok, data } = await fetchAPI('/projects/save_details', {
                method: 'POST',
                body: {
                    project_id: activeProject.id,
                    bom: bomItems,
                    costs: extraCosts,
                    conversion_rate: parseFloat(conversionRate) || 0,
                    part_profit: parseFloat(partProfit) || 0,
                    production_count: productionCount,
                    total_price_usd: totalBatchUSD || 0,
                    total_count: totalCount || 0,
                    components: components.map(c => ({ child_id: c.child_id, quantity: Number(c.quantity) || 1 }))
                }
            });

            if (ok && data && data.success === true) {
                notify.show('موفقیت', 'پروژه با موفقیت ذخیره شد.', 'success');
                await loadProjects(); // رفرش لیست
                setView('list'); // بازگشت قطعی به لیست
            } else {
                console.error('Server Save Error:', data);
                notify.show('خطا', (data && data.error) || 'سرور خطا داد اما پیامی نفرستاد.', 'error');
            }
        } catch (e) { 
            console.error('Network Error:', e);
            notify.show('خطا', 'مشکل در ارتباط با سرور (کنسول را چک کنید)', 'error'); 
        } finally { 
            setIsSaving(false); 
        }
    };

    // --- توابع کمکی لیست BOM ---

    const addPartToBOM = (part) => {
        const exists = bomItems.find(item => item.part_id === part.id);
        if (exists) return notify.show('تکراری', 'این قطعه قبلا در لیست موجود است', 'info');
        
        const newItem = {
            part_id: part.id,
            val: part.val,
            part_code: part.part_code,
            // [۰.۲.۱۲] دستهٔ قطعه هم در ردیف نگه داشته می‌شود تا آیکون دسته/لیست‌ها در BOM دیده شود
            type: part.type,
            unit: part.unit || 'عدد',
            package: part.package,
            watt: part.watt,
            tolerance: part.tolerance,
            tech: part.tech,
            storage_location: part.storage_location,
            vendor_name: part.vendor_name,
            required_qty: 1,
            toman_price: parseFloat(part.toman_price || 0),
            usd_rate: parseFloat(part.usd_rate || 1),
            inventory_qty: part.quantity
        };
        setBomItems([...bomItems, newItem]);
        setSearchInventory("");
    };

    const updateBOMQty = (partId, qty) => {
        setBomItems(bomItems.map(item => 
            item.part_id === partId ? { ...item, required_qty: Math.max(1, parseInt(qty) || 0) } : item
        ));
    };

    const removeBOMItem = (partId) => {
        setBomItems(bomItems.filter(item => item.part_id !== partId));
    };

    // [۰.۱۸۸] زیرپروژه‌ها: افزودن با کد، ویرایش تعداد و حذف (قیمت از خود پروژه می‌آید)
    const addComponentByCode = (rawCode) => {
        const code = (rawCode || '').trim().toUpperCase();
        if (!code) return;
        const child = projects.find(p => (p.code || '').toUpperCase() === code);
        if (!child) return notify.show('پیدا نشد', `پروژه‌ای با کد ${code} نیست؛ کد را بررسی کنید.`, 'error');
        if (activeProject && child.id === activeProject.id) return notify.show('نامعتبر', 'یک پروژه نمی‌تواند زیرپروژهٔ خودش باشد.', 'error');
        if (components.some(c => c.child_id === child.id)) return notify.show('تکراری', 'این زیرپروژه قبلاً در همین BOM هست؛ تعدادش را عوض کنید.', 'info');
        // [۰.۱۸۹] موجودی همان لحظهٔ افزودن هم با ردیف می‌آید تا ستون موجودی خالی نماند
        setComponents([...components, { child_id: child.id, code: child.code, name: child.name, quantity: 1, unit_usd: parseFloat(child.unit_cost_usd_live || 0), stock: parseInt(child.stock_quantity || 0, 10) }]);
    };
    const updateComponentQty = (childId, qty) => setComponents(components.map(c => c.child_id === childId ? { ...c, quantity: Math.max(1, parseInt(qty) || 1) } : c));
    const removeComponent = (childId) => setComponents(components.filter(c => c.child_id !== childId));

    const addExtraCost = () => setExtraCosts([...extraCosts, { description: '', cost: 0 }]);

    const updateExtraCost = (index, field, value) => { const newCosts = [...extraCosts]; newCosts[index][field] = value; setExtraCosts(newCosts); };

    // --- تابع کسر موجودی (Deduct) ---
    const deductWarehouse = window.useDeductWarehouse();   // [۰.۱۹۳] انبار کسر
    const handleDeduct = async () => {
        const requestedCount = productionCount;
        const requestedProject = activeProject.name;
        setIsDeducting(true);
        try {
            const { ok, data } = await fetchAPI('/projects/deduct', {
                method: 'POST',
                body: {
                    project_id: activeProject.id,
                    count: productionCount,
                    expected_bom: bomItems.map(item => ({ part_id: item.part_id, quantity: Number(item.required_qty) })),
                    username: user?.username || 'Admin',
                    warehouse_id: deductWarehouse.warehouseId || null
                }
            });

            if (ok && data.success) {
                notify.show('موفقیت', `موجودی انبار برای تولید ${productionCount} واحد کسر شد.`, 'success');
                setShortageData(null);
                loadInventory();
                handleOpenBOM(activeProject);
            } else if (data && data.status === 'shortage') {
                // پیام سرور نام انبار را می‌گوید تا کاربر بداند از کدام انبار کم است
                notify.show('کسری انبار', (data && data.error) || 'موجودی انبار کافی نیست.', 'info');
                setShortageInfo({ projectName: requestedProject, count: requestedCount, checkedAt: Number(data.checked_at) || 0 });
                setFinalQuantities({});
                setShortageData(data.shortages);
            } else {
                notify.show('خطا', (data && data.error) || 'خطا در انجام عملیات برداشت', 'error');
            }
        } catch (e) {
            notify.show('خطا', 'مشکل در ارتباط با سرور هنگام کسر موجودی', 'error');
        } finally {
            setIsDeducting(false);
        }
    };

    const updateFinalQuantity = (id, value) => {
        const normalized = window.normalizePurchaseQuantity(value);
        if (normalized === null) return notify.show('تعداد نامعتبر', 'تعداد نهایی باید عدد صحیح و نامنفی باشد.', 'info');
        setFinalQuantities(previous => ({ ...previous, [id]: normalized }));
    };
    const handlePrintShortages = () => {
        if (!shortageData || !shortageInfo) return;
        try { window.openShortagePrint({ items: shortageData, ...shortageInfo, finalQuantities, liveUsdRate, config: globalConfig }); }
        catch (error) { notify.show('خطا', 'پنجره چاپ باز نشد؛ اجازه باز شدن پنجره چاپ را بررسی کنید.', 'error'); }
    };
    const handleExportShortages = async () => {
        if (!shortageData || !shortageInfo) return;
        try { await window.downloadPurchaseXlsx({items: shortageData, info: { ...shortageInfo, config: globalConfig }, finalQuantities, liveUsdRate, apiUrl: API_URL, token: getAuthToken()}); }
        catch (error) { notify.show('خطا', 'ساخت فایل اکسل انجام نشد؛ دوباره تلاش کنید.', 'error'); }
    };
    // [SECTION 8] محاسبات
    const totals = useMemo(() => {
        const bomUnitUSD = bomItems.reduce((sum, item) => {
            const unitPriceUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
            return sum + (unitPriceUSD * parseFloat(item.required_qty || 0));
        }, 0);

        const extraUnitUSD = extraCosts.reduce((sum, item) => sum + (parseFloat(item.cost) || 0), 0);
        const subUnitsUSD = components.reduce((sum, c) => sum + ((parseFloat(c.unit_usd) || 0) * (parseInt(c.quantity) || 0)), 0);
        const totalUnitUSD = bomUnitUSD + extraUnitUSD + subUnitsUSD;
        const unitBaseToman = totalUnitUSD * liveUsdRate;
        const afterConversionToman = unitBaseToman * (1 + (parseFloat(conversionRate) || 0) / 100);
        const finalUnitToman = afterConversionToman * (1 + (parseFloat(partProfit) || 0) / 100);
        const totalProfitToman = (finalUnitToman - afterConversionToman) * productionCount;
        const totalProfitUSD = liveUsdRate > 0 ? totalProfitToman / liveUsdRate : 0;

        return { 
            usdUnit: bomUnitUSD,
            usdBatch: bomUnitUSD * productionCount, 
            extraUSD: extraUnitUSD,
            subUnitsUSD,
            variety: bomItems.length,
            totalParts: bomItems.reduce((sum, item) => sum + (parseFloat(item.required_qty) || 0), 0) * productionCount,
            totalProductionUSD: totalUnitUSD * productionCount, 
            totalProductionToman: finalUnitToman * productionCount,
            unitFinalToman: finalUnitToman,
            profitBatchUSD: totalProfitUSD,
            profitBatchToman: totalProfitToman
        };
    }, [bomItems, extraCosts, components, productionCount, conversionRate, partProfit, liveUsdRate]);

    // فیلتر جستجو
    const filteredInventory = inventory.filter(p => 
        p.val.toLowerCase().includes(searchInventory.toLowerCase()) || 
        p.part_code.toLowerCase().includes(searchInventory.toLowerCase())
    ).slice(0, 10);

    const filteredProjects = projects.filter(p =>
        (p.name || '').toLowerCase().includes(searchTerm.toLowerCase())
        || (p.code || '').toLowerCase().includes(searchTerm.toLowerCase())  // [۰.۱۸۷] جستجو با کد پروژه
    );

    // [SECTION 9] خروجی نهایی هوک
    return {
        view, setView,
        projects, setProjects,
        searchTerm, setSearchTerm,
        loading, setLoading,
        liveUsdRate, setLiveUsdRate,
        usdStatus, usdUpdatedAt, usdLoading, manualUsd,
        usdDisplay: {
            price: liveUsdRate && liveUsdRate > 0 ? liveUsdRate : ((lastUsd && lastUsd.price) || 0),
            status: usdLoading ? 'fetching' : usdStatus,
            errorCode: usdErrorCode,
            updatedAt: usdUpdatedAt || (lastUsd && lastUsd.updatedAt) || 0
        },
        isModalOpen, setIsModalOpen,
        projectForm, setProjectForm,
        projectCodeError, projectAttributeError,
        projectCategories, projectFieldKeys, projectListLabels, selectedProjectConfig,
        openProjectForm, handleProjectCategoryChange, handleProjectAttributeChange,
        activeProject, setActiveProject,
        bomItems, setBomItems,
        extraCosts, setExtraCosts,
        components, setComponents, addComponentByCode, updateComponentQty, removeComponent,
        inventory, setInventory,
        searchInventory, setSearchInventory,
        isSaving, setIsSaving,
        productionCount, setProductionCount,
        shortageData, setShortageData, shortageInfo, finalQuantities, updateFinalQuantity, handlePrintShortages, handleExportShortages,
        isDeducting, setIsDeducting,
        conversionRate, setConversionRate,
        partProfit, setPartProfit,
        draggedIndex, setDraggedIndex, bomDragProps,
        
        fetchLiveRate,
        loadProjects,
        loadInventory,
        SpecBadges,
        globalConfig,
        handlePrintBOM,
        handleOpenBOM,
        handleSaveProject,
        handleDeleteProject,
        handleDuplicateProject,
        saveBOMDetails,
        addPartToBOM,
        updateBOMQty,
        removeBOMItem,
        addExtraCost,
        updateExtraCost,
        handleDeduct,
        
        totals,
        filteredInventory,
        filteredProjects,
        toShamsi
    };
};
