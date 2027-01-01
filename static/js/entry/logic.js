// ====================================================================================================
// نسخه: 0.131
// فایل: entry/logic.js
// تغییرات: 
// - رفع خطاهای سینتکسی مربوط به کاراکترهای اسکیپ شده در نسخه قبلی.
// - حفظ کامل منطق فیلتر پیشرفته و موتور جستجوی قطعات.
// ====================================================================================================

const { useState, useEffect, useMemo, useCallback, useRef } = React;
const ENTRY_PAGE_BATCH_SIZE = 100;      // سقف هر درخواست از سرور (صفحهٔ SQL)
const ENTRY_PAGE_RENDER_STEP = 20;      // [۰.۲.۰۶] در هر گام فقط همین تعداد ردیف ساخته می‌شود

const DEFAULT_ENTRY_USD_DECIMAL_PLACES = 3;
const MAX_ENTRY_USD_DECIMAL_PLACES = 6;
const isValidEntryUsdDecimalPlaces = (value) => {
    if (typeof value === 'number') {
        return Number.isInteger(value) && value >= 0 && value <= MAX_ENTRY_USD_DECIMAL_PLACES;
    }
    if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return false;
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 && number <= MAX_ENTRY_USD_DECIMAL_PLACES;
};
const getEntryUsdDecimalPlaces = (globalConfig) => {
    const value = globalConfig?.General?.usd_decimal_places;
    return isValidEntryUsdDecimalPlaces(value) ? Number(value) : DEFAULT_ENTRY_USD_DECIMAL_PLACES;
};
const formatEntryUsdPrice = (value, globalConfig) => {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
    const decimals = getEntryUsdDecimalPlaces(globalConfig);
    return Number(value).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

// [۰.۲۰۱] جزئیات کد قطعه (۹ رقم دست کاربر + سه حرف دسته) در entry/code-editor.js است تا این فایل کوچک بماند.
const getPartCode = (p, globalConfig) => (window.partCodePreview
    ? window.partCodePreview(p, globalConfig)
    : ((p && p.part_code) || "کد پس از ذخیره ساخته می‌شود"));

const useEntryPageLogic = ({ serverStatus, user, globalConfig, entrySearchTokens = [], onSaved }) => {
    const [formData, setFormData] = useState(() => createEmptyEntryForm());
    // [۰.۱۹۰] انبار ورود: اول انبار، بعد آدرس. بدون انتخاب کاربر، انبار پیش‌فرض می‌آید.
    const [warehouses, setWarehouses] = useState([]); const [warehouseId, setWarehouseId] = useState(""); const [warehouseLocations, setWarehouseLocations] = useState([]);
    const currentConfig = (globalConfig?.[formData.type]) ? globalConfig[formData.type] : (globalConfig?.["Resistor"]) || { units: [], paramOptions: [], packages: [], techs: [], icon: 'circle', label: 'Unknown', prefix: 'PRT' };
    const [partsList, setPartsList] = useState([]);
    const [totalPartsCount, setTotalPartsCount] = useState(0);
    const [filteredTotal, setFilteredTotal] = useState(0);
    const [hasMoreParts, setHasMoreParts] = useState(false);
    const [nextCursor, setNextCursor] = useState(null);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [codeFilter, setCodeFilter] = useState(""); const [categoryFilter, setCategoryFilter] = useState("");
    const [specConditions, setSpecConditions] = useState([{ id: 1, value: '', logic: 'AND' }]);
    const [activeFilterPopup, setActiveFilterPopup] = useState(null);
    const [errors, setErrors] = useState({});
    const [showSummary, setShowSummary] = useState(false);
    // تأیید صریح کاربر برای ثبت قطعهٔ مشابه به‌عنوان قطعهٔ جدا (با کد تازه)؛ هنگام تغییر مشخصات کلیدی پاک می‌شود.
    const [allowDuplicateNewPart, setAllowDuplicateNewPart] = useState(false);
    const [linkInput, setLinkInput] = useState("");
    const requestSeqRef = useRef(0);
    const loadingMoreRef = useRef(false);
    const notify = useNotify();
    const dialog = useDialog();

    const entrySearch = useMemo(() => window.EntrySearchEngine.compile(entrySearchTokens, p => getPartCode(p, globalConfig)), [entrySearchTokens, globalConfig]);

    // فهرست دسته‌های موجود برای selects «دسته» در پنل جستجو: کلیدهای تنظیمات (به‌جز General) + نوع‌های قطعات بارگذاری‌شده.
    const categoryOptions = useMemo(() => {
        const fromConfig = globalConfig ? Object.keys(globalConfig).filter(key => key !== 'General') : [];
        const fromParts = partsList.map(p => p.type).filter(Boolean);
        return [...new Set([...fromConfig, ...fromParts])].sort();
    }, [globalConfig, partsList]);

    const buildPartsUrl = useCallback((offset, tokens, code, specs, category, afterId = null) => {
        const params = new URLSearchParams({ paged: '1', limit: String(ENTRY_PAGE_BATCH_SIZE) });
        if (afterId) {
            params.set('after_id', String(afterId));
            params.set('include_counts', '0');
        } else {
            params.set('offset', String(offset));
        }
        if (tokens.length) params.set('tokens', JSON.stringify(tokens));
        if (code.trim()) params.set('code', code.trim()); if (category.trim()) params.set('category', category.trim());
        const validSpecs = specs.filter(c => c.value && c.value.trim() !== '').map(c => ({ value: c.value, logic: c.logic }));
        if (validSpecs.length) params.set('specs', JSON.stringify(validSpecs));
        return `/parts?${params.toString()}`;
    }, []);

    // دریافت مرحله‌ای (۱۰۰تایی) مستقیم از SQL؛ اسکرول با Keyset Cursor (O(log N)) و بدون COUNT اضافی انجام می‌شود.
    const fetchPartsPage = useCallback(async (offset = 0, append = false, afterId = null) => {
        if (append && loadingMoreRef.current) return;
        const seq = ++requestSeqRef.current;
        if (append) { loadingMoreRef.current = true; setIsLoadingMore(true); }
        try {
            const url = buildPartsUrl(offset, entrySearchTokens, codeFilter, specConditions, categoryFilter, afterId);
            const res = await fetchAPI(url);
            if (seq !== requestSeqRef.current) return;
            if (res.ok && res.data && Array.isArray(res.data.items)) {
                const { items, total, total_all, has_more, next_cursor } = res.data;
                setPartsList(prev => {
                    if (!append) return items;
                    const seen = new Set(prev.map(p => p.id));
                    return [...prev, ...items.filter(p => !seen.has(p.id))];
                });
                if (total !== null && total !== undefined) setFilteredTotal(Number(total));
                if (total_all !== null && total_all !== undefined) setTotalPartsCount(Number(total_all));
                setHasMoreParts(Boolean(has_more));
                setNextCursor(next_cursor ?? null);
            }
        } catch (e) {
            if (seq === requestSeqRef.current && append) notify.show('خطا', 'دریافت ادامهٔ فهرست از سرور انجام نشد.', 'error');
        } finally {
            if (append) { loadingMoreRef.current = false; setIsLoadingMore(false); }
        }
    }, [buildPartsUrl, entrySearchTokens, codeFilter, specConditions, categoryFilter, notify]);

    const loadData = useCallback(async () => {
        try {
            const [, contactsRes] = await Promise.all([fetchPartsPage(0, false, null), fetchAPI('/contacts')]);
            if (contactsRes.ok) setContacts(Array.isArray(contactsRes.data) ? contactsRes.data : []);
        } catch (e) {}
    }, [fetchPartsPage]);

    const loadMoreParts = useCallback(() => {
        if (!hasMoreParts || loadingMoreRef.current || entrySearch.error) return;
        fetchPartsPage(partsList.length, true, nextCursor);
    }, [hasMoreParts, entrySearch.error, fetchPartsPage, partsList.length, nextCursor]);

    // بارگذاری اولیه فروشندگان
    useEffect(() => {
        fetchAPI('/contacts').then(res => { if (res.ok) setContacts(Array.isArray(res.data) ? res.data : []); }).catch(() => {});
    }, []);

    // ارسال فیلترهای فعال مستقیم به SQL (با تأخیر کوتاه برای تایپ نرم)
    useEffect(() => {
        if (entrySearch.error) return undefined;
        const hasTypingFilter = codeFilter.trim() !== '' || categoryFilter.trim() !== '' || specConditions.some(c => c.value && c.value.trim() !== '');
        const delay = hasTypingFilter ? 80 : 0;
        const timer = setTimeout(() => { fetchPartsPage(0, false); }, delay);
        return () => clearTimeout(timer);
    }, [entrySearchTokens, codeFilter, specConditions, categoryFilter, entrySearch.error, fetchPartsPage]);

    // --- پیشنهاد ادغام زنده (۰.۱۸۰): هر خانهٔ فنی که پر شود، همان لحظه یک پرس‌وجوی «برابری
    // دقیق» در سرور روی کل جدول انجام می‌شود (بدون LIKE و بدون سقف ۵۰) و فهرست جایگزین می‌شود.
    // تصمیم «یکسان است یا نه» فقط سمت سرور گرفته می‌شود؛ مرورگر فقط نتیجه را نشان می‌دهد.
    const mergeSpec = useMemo(() => {
        const spec = {};
        const put = (column, value) => { const text = String(value || '').trim(); if (text) spec[column] = text; };
        const unit = formData.unit && formData.unit !== '-' ? formData.unit : '';
        put('type', formData.type);
        put('val', formData.val ? `${formData.val}${unit}` : '');
        put('watt', formData.watt); put('tolerance', formData.tol); put('package', formData.pkg);
        put('tech', formData.tech); put('storage_location', formData.location);
        return spec;
    }, [formData.type, formData.val, formData.unit, formData.watt, formData.tol, formData.pkg, formData.tech, formData.location]);

    const mergeSpecKey = JSON.stringify(mergeSpec);
    const [mergeResult, setMergeResult] = useState({ key: '', spec: null, items: [], hasMore: false });
    const mergeRequestSeqRef = useRef(0);
    const mergeCacheRef = useRef(new Map());
    useEffect(() => {
        if (formData.id || !formData.val || !formData.type) {
            setMergeResult({ key: '', spec: null, items: [], hasMore: false });
            return undefined;
        }
        const seq = ++mergeRequestSeqRef.current;
        const cached = mergeCacheRef.current.get(mergeSpecKey);
        if (cached && Date.now() - cached.at < MERGE_CACHE_TTL_MS) { setMergeResult(cached); return undefined; }
        const timer = setTimeout(async () => {
            try {
                const res = await fetchAPI(`/parts?paged=1&limit=${MERGE_SUGGESTION_LIMIT}&offset=0&include_counts=0&exact=${encodeURIComponent(mergeSpecKey)}`);
                if (seq !== mergeRequestSeqRef.current) return;
                const items = res.ok && res.data && Array.isArray(res.data.items) ? res.data.items : [];
                const result = { key: mergeSpecKey, spec: mergeSpec, items, hasMore: Boolean(res.data && res.data.has_more), at: Date.now() };
                mergeCacheRef.current.set(mergeSpecKey, result);
                if (mergeCacheRef.current.size > MERGE_CACHE_SIZE) mergeCacheRef.current.delete(mergeCacheRef.current.keys().next().value);
                setMergeResult(result);
            } catch (e) { /* پاسخ کهنه دور ریخته می‌شود؛ فهرست قبلی می‌ماند */ }
        }, MERGE_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [mergeSpecKey, formData.val, formData.type, formData.id]);

    // فهرست قبلی فقط وقتی نگه داشته می‌شود که شرط‌های تازه فقط «سخت‌تر» شده باشند (زیرمجموعهٔ قبلی)؛
    // با تغییر یک مقدار (مثلاً پکیج متفاوت) بی‌درنگ پاک می‌شود تا هیچ پیشنهاد کهنه‌ای دیده نشود.
    const mergeCandidates = mergeResult.key === mergeSpecKey ? mergeResult.items
        : (mergeResult.spec && Object.entries(mergeResult.spec).every(([column, value]) => mergeSpec[column] === value) ? mergeResult.items : []);
    // «قطعهٔ مشابه» = کاندیدی که همهٔ خانه‌های پرشده‌اش در فرم هم پر و برابر است و فقط توضیحات فرق دارد.
    const duplicates = useMemo(() => mergeCandidates.filter(
        part => mergeRowReady(part, formData, currentConfig) && mergeNotesDiffer(part, formData),
    ), [mergeCandidates, formData, currentConfig]);

    const showDuplicateWarning = !formData.id && !allowDuplicateNewPart && duplicates.length > 0;
    const showMergeSuggestions = !formData.id && mergeCandidates.length > 0;
    // --- مدیریت شرط‌های جستجو ---
    const addSpecCondition = () => {
        setSpecConditions(prev => [
            ...prev,
            { id: Date.now(), value: '', logic: 'AND' }
        ]);
    };

    const removeSpecCondition = (id) => {
        setSpecConditions(prev => {
            const newConditions = prev.filter(c => c.id !== id);
            if (newConditions.length === 0) return [{ id: Date.now(), value: '', logic: 'AND' }];
            return newConditions;
        });
    };

    const updateSpecCondition = (id, newValue) => {
        setSpecConditions(prev => prev.map(c => c.id === id ? { ...c, value: newValue } : c));
    };

    const toggleSpecLogic = (id) => {
        setSpecConditions(prev => prev.map(c => 
            c.id === id ? { ...c, logic: c.logic === 'AND' ? 'OR' : 'AND' } : c
        ));
    };

    // داده‌ها مستقیماً از SQL با فیلتر و صفحه‌بندی ۱۰۰تایی برگشت داده می‌شوند.
    const filteredParts = partsList;

    // --- گزینه‌های داینامیک ---
    const vendorOptions = useMemo(() => {
        const names = contacts.map(c => c.name);
        if (formData.vendor_name && !names.includes(formData.vendor_name)) names.push(formData.vendor_name);
        return names;
    }, [contacts, formData.vendor_name]);

    // [۰.۱۹۰] انبار انتخاب‌شده و آدرس‌های مخصوص همان انبار (بدون انتخاب: انبار پیش‌فرض)
    useEffect(() => { if (typeof fetchAPI !== 'function') return; fetchAPI('/warehouses').then(res => { if (!res.ok || !Array.isArray(res.data)) return; setWarehouses(res.data); const preferred = res.data.find(w => w.is_default) || res.data[0]; setWarehouseId(prev => prev || (preferred ? preferred.id : "")); }).catch(() => {}); }, []);
    useEffect(() => { if (!warehouseId || typeof fetchAPI !== 'function') { setWarehouseLocations([]); return; } fetchAPI(`/warehouses/${warehouseId}/locations`).then(res => setWarehouseLocations(res.ok && Array.isArray(res.data) ? res.data.map(r => r.name) : [])).catch(() => setWarehouseLocations([])); }, [warehouseId]);
    const locationOptions = useMemo(() => {
        // آدرس‌های قدیمی پس از مهاجرت در warehouse_locations هستند؛
        // از فهرست مشترک General.locations دوباره استفاده نمی‌کنیم.
        const options = [...warehouseLocations];
        if (formData.location && !options.includes(formData.location)) options.push(formData.location);
        return options;
    }, [formData.location, warehouseLocations]);

    useLucide([filteredParts.length, formData.type, duplicates.length, mergeCandidates.length, activeFilterPopup, specConditions.length]);

    // --- مدیریت تغییرات فرم ---
    const handleChange = useCallback((key, val) => {
        if (['val', 'unit', 'watt', 'tol', 'pkg', 'type', 'tech', 'location', 'part_description', 'list5', 'list6', 'list7', 'list8', 'list9', 'list10'].includes(key)) setAllowDuplicateNewPart(false);
        let v = val;
        if (key === 'qty' || key === 'min_qty') {
            v = val.replace(/[^0-9]/g, '');
        }
        else if (key === 'price_toman' || key === 'usd_rate') {
            v = formatNumberWithCommas(val.replace(/,/g, ''));
        }
        
        setErrors(prev => ({...prev, [key]: false}));
        
        if (key === 'type') {
            const newConfig = globalConfig?.[val] ? globalConfig[val] : (globalConfig?.["Resistor"] || {});
            const defaultUnit = (newConfig.units && newConfig.units.length > 0) ? newConfig.units[0] : "";
            setFormData(prev => ({ ...prev, [key]: v, unit: defaultUnit, watt: "", pkg: "", tech: "" }));
        } else {
            setFormData(prev => ({ ...prev, [key]: v }));
        }
    }, [globalConfig]);
    
    const preventNonNumeric = (e) => {
        if (!/[0-9]/.test(e.key) && e.key !== "Backspace" && e.key !== "Delete" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") { e.preventDefault(); }
    };

    const handleAddLink = () => {
        if (!linkInput.trim()) return;
        if (formData.purchase_links.length >= 5) {
            notify.show('محدودیت', 'حداکثر ۵ لینک می‌توانید اضافه کنید.', 'warning');
            return;
        }
        setFormData(prev => ({
            ...prev,
            purchase_links: [...prev.purchase_links, linkInput.trim()]
        }));
        setLinkInput("");
    };

    const handleRemoveLink = (index) => {
        setFormData(prev => ({
            ...prev,
            purchase_links: prev.purchase_links.filter((_, i) => i !== index)
        }));
    };

    // --- توابع کمکی فیلتر ---
    const toggleFilterPopup = (popupName) => {
        setActiveFilterPopup(prev => prev === popupName ? null : popupName);
    };

    const clearFilterGroup = (group) => {
        if (group === 'specs') {
            setSpecConditions([{ id: Date.now(), value: '', logic: 'AND' }]);
        } else if (group === 'code') { setCodeFilter(""); } else if (group === 'category') { setCategoryFilter(""); }
    };

    // --- عملیات CRUD ---
    const handleSubmit = async () => {
        const newErrors = {};
        const typeConfig = globalConfig?.[formData.type] || {}; 

        if(!formData.val) newErrors.val = true;
        if(formData.qty === "" || Number(formData.qty) < 0) newErrors.qty = true;
        if(formData.min_qty === "" || Number(formData.min_qty) < 0) newErrors.min_qty = true;
        if(!formData.usd_rate) newErrors.usd_rate = true;
        if (window.isPartCodeValid && !window.isPartCodeValid(formData.part_code)) newErrors.part_code = true;

        const locSetting = globalConfig?.["General"]?.fields?.['locations'];
        // [۰.۲.۱۲] تنظیمات لیست ممکن است فقط «آیکون» داشته باشد ⇒ نمایش/الزامی را false نگیریم.
        const isLocRequired = typeof locSetting?.required === 'boolean' ? locSetting.required : true;
        if(isLocRequired && !formData.location) newErrors.location = true;
        
        if(!formData.price_toman) newErrors.price_toman = true;
        if(!formData.vendor_name) newErrors.vendor_name = true;

        DYNAMIC_FIELDS_MAP.forEach(field => {
            const fieldConfig = typeConfig.fields?.[field.key];
            const fieldVisible = isVisible(field.key); // [۰.۲.۱۵] قاعدهٔ نمایش
            const isDefaultRequired = ['units','packages'].includes(field.key);
            const isRequired = typeof fieldConfig?.required === 'boolean' ? fieldConfig.required : isDefaultRequired;

            if (fieldVisible && isRequired) {
                if (!formData[field.stateKey]) newErrors[field.stateKey] = true;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            notify.show('خطای اعتبارسنجی', newErrors.part_code ? window.PART_CODE_ERROR : 'لطفاً فیلدهای ستاره‌دار (الزامی) را پر کنید.', 'error');
            return;
        }

        // مشخصات فنی یکسان و فقط توضیحات متفاوت: یک‌بار با تأیید کاربر قطعهٔ جدا ثبت می‌شود؛
        // تفاوت فنی پرسشی ندارد و بعد از تأیید هم دوباره پرسیده نمی‌شود.
        if (!formData.id && duplicates.length > 0 && !allowDuplicateNewPart) {
            const confirmed = await dialog.ask(
                'قطعهٔ مشابه یافت شد',
                `مشخصات فنی این قطعه با ${duplicates.length} قطعهٔ موجود یکسان است و فقط توضیحات/فیلدهای تکمیلی تفاوت دارد.\nبا کد اختصاصی جدید به‌عنوان قطعهٔ جدا ثبت شود؟`,
                'warning'
            );
            if (!confirmed) return;
            setAllowDuplicateNewPart(true);
        }
        setShowSummary(true); };

    const resetForm = useCallback((keepType = true) => {
        mergeCacheRef.current.clear();   // بعد از ذخیره، قطعه‌ها عوض شده‌اند و کش قبلی کهنه است
        const nextType = keepType ? formData.type : "Resistor";
        const typeConfig = globalConfig?.[nextType] || globalConfig?.["Resistor"] || {};
        const defUnit = (typeConfig.units && typeConfig.units[0]) || "";
        setFormData(createEmptyEntryForm(nextType, defUnit)); setLinkInput(""); setAllowDuplicateNewPart(false); setErrors({});
    }, [formData.type, globalConfig]);

    const handleFinalSubmit = async () => {
        let fullVal = formData.val;
        if(formData.unit && formData.unit !== "-") fullVal += formData.unit;

        const payload = { ...formData, warehouse_id: warehouseId || null, force_new_part: allowDuplicateNewPart === true, val: fullVal, qty: Number(formData.qty) || 0, min_qty: Number(formData.min_qty), price: String(formData.price_toman).replace(/,/g, ''), usd_rate: String(formData.usd_rate).replace(/,/g, ''), username: user.username , invoice_number: formData.invoice_number};
        try { 
            const { ok, data } = await fetchAPI('/save', { method: 'POST', body: payload });
            // [۰.۱۸۴] پیام تایید از پاسخ سرور ساخته می‌شود (کد انبار، موجودی قبل/بعد، نوع عملیات)؛
            // بدون سند سرور هیچ «ثبت شد»ی نشان داده نمی‌شود.
            const result = (window.describeSaveResult ? window.describeSaveResult(data) : null)
                || { title: 'نتیجه نامشخص', message: 'پاسخ سرور خوانده نشد؛ تاریخچه را بررسی کنید.', type: 'warning' };
            const confirmed = Boolean(ok && data && data.success === true && data.part && data.part.part_code);
            if (confirmed) {
                loadData();
                resetForm(true);
                setShowSummary(false);
                if (typeof onSaved === 'function') onSaved();
            }
            notify.show(result.title, result.message, result.type);
        } catch(e) { notify.show('خطای سرور', 'خطا در برقراری ارتباط با سرور.', 'error'); }
    };

    // پرکردن فرم ورود از روی یک قطعهٔ موجود؛ با asCopy=true همان مشخصات در فرم قطعهٔ جدید می‌نشیند
    // (بدون کد و شناسهٔ قطعهٔ اصلی، با تعداد خالی و تاریخ امروز) تا نسخهٔ تازه‌ای از روی آن ساخته و اصلاح شود.
    const fillFormFromPart = (p, asCopy = false) => {
        let category = p.type || "Resistor"; 
        if (!globalConfig?.[category]) {
            if (p.val.includes("F")) category = "Capacitor";
            else if (p.val.includes("H")) category = "Inductor";
            else category = "Resistor";
        }
        const config = globalConfig?.[category] ? globalConfig[category] : (globalConfig?.["Resistor"] || {});
        
        let u = (config.units && config.units.length > 0) ? config.units[0] : "";
        let v = p.val || "";
        if (config.units) {
            for (let unit of config.units) {
                if (v.endsWith(unit)) { u = unit; v = v.slice(0, -unit.length); break; }
            }
        }
        
        let links = [];
        try {
            if (p.purchase_links) {
                links = JSON.parse(p.purchase_links);
                if (!Array.isArray(links)) links = [];
            }
        } catch (e) { links = []; }

        setFormData({ 
            ...p, 
            val: v, 
            unit: u, 
            tol: p.tolerance, 
            pkg: p.package, 
            type: category, 
            tech: p.tech || "", 
            watt: p.watt, 
            date: p.buy_date, 
            qty: (p.quantity === null || p.quantity === undefined) ? "" : p.quantity, 
            price_toman: formatNumberWithCommas(p.toman_price), 
            usd_rate: formatNumberWithCommas(p.usd_rate || ""), 
            min_qty: (p.min_quantity === null || p.min_quantity === undefined) ? "" : p.min_quantity, 
            location: p.storage_location || "", 
            purchase_links: links, 
            invoice_number: p.invoice_number, 
            part_code: p.part_code,
            list5: p.list5 || "", list6: p.list6 || "", list7: p.list7 || "", 
            list8: p.list8 || "", list9: p.list9 || "", list10: p.list10 || "",
            ...(asCopy ? { id: null, part_code: '', qty: '', date: getJalaliDate() } : {})
        });
        setErrors({});
        setAllowDuplicateNewPart(false);
    };

    const handleEdit = (p) => fillFormFromPart(p, false);

    const handleCopy = (p) => fillFormFromPart(p, true);

    const handleDelete = async (id) => { 
        const confirmed = await dialog.ask("حذف قطعه", "آیا از حذف این قطعه از انبار اطمینان دارید؟", "danger");
        if(confirmed) { 
            try { 
                const { ok, status, data } = await fetchAPI(`/delete/${id}?username=${encodeURIComponent(user?.username || '')}`, { method: 'DELETE' });
                if (!ok) {
                    notify.show(status === 409 ? 'امکان حذف نیست' : 'خطا', data?.error || 'مشکل در حذف قطعه', 'error');
                    return;
                }
                loadData(); 
                notify.show('حذف شد', 'قطعه با موفقیت حذف شد و در تاریخچه ثبت گردید.', 'success'); 
            } catch(e) {
                notify.show('خطا', 'مشکل در حذف قطعه', 'error');
            } 
        } 
    };

    const getLabel = (key, defaultLabel) => {
        const isLoc = key === 'location';
        const targetConfig = isLoc ? globalConfig?.["General"] : currentConfig;
        const configKey = isLoc ? 'locations' : key;
        const fConfig = targetConfig?.fields?.[configKey];
        const label = fConfig?.label || defaultLabel;
        const isRequired = typeof fConfig?.required === 'boolean' ? fConfig.required : ['units', 'packages', 'location'].includes(key);
        return label + (isRequired ? " *" : "");
    };

    // [۰.۲.۱۵] فقط true/false صریح پنهان می‌کند؛ هر لیستی که گزینه دارد هم پیش‌فرض دیده می‌شود
    const isVisible = (key) => {
        const fConfig = currentConfig.fields?.[key];
        if (typeof fConfig?.visible === 'boolean') return fConfig.visible;
        const isBase = ['units', 'paramOptions', 'packages', 'techs', 'tolerances'].includes(key);
        return isBase || (Array.isArray(currentConfig[key]) && currentConfig[key].length > 0);
    };

    return {
        formData, setFormData,
        partsList,
        codeFilter, setCodeFilter, categoryFilter, setCategoryFilter,
        specConditions, addSpecCondition, removeSpecCondition, updateSpecCondition, toggleSpecLogic,
        activeFilterPopup, toggleFilterPopup, clearFilterGroup, 
        errors, setErrors,
        showSummary, setShowSummary,
        linkInput, setLinkInput,
        duplicates, showDuplicateWarning, mergeCandidates, showMergeSuggestions, mergeResult, filteredParts, totalPartsCount, filteredTotal, hasMoreParts, isLoadingMore, loadMoreParts,
        entrySearch, loadData, categoryOptions,
        vendorOptions, locationOptions,
        warehouses, warehouseId, setWarehouseId,
        currentConfig,
        handleChange, preventNonNumeric,
        handleAddLink, handleRemoveLink,
        handleSubmit, handleFinalSubmit,
        handleEdit, handleCopy, handleDelete,
        resetForm,
        getLabel, isVisible
    };
};

window.ENTRY_PAGE_BATCH_SIZE = ENTRY_PAGE_BATCH_SIZE;
window.ENTRY_PAGE_RENDER_STEP = ENTRY_PAGE_RENDER_STEP;
window.formatEntryUsdPrice = formatEntryUsdPrice;
window.getEntryUsdDecimalPlaces = getEntryUsdDecimalPlaces;
window.isValidEntryUsdDecimalPlaces = isValidEntryUsdDecimalPlaces;
window.getPartCode = getPartCode;
window.useEntryPageLogic = useEntryPageLogic;
