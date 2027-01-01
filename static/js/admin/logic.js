// ====================================================================================================
// نسخه: 0.131
// فایل: admin_management_logic.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول منطق:
// این فایل حاوی هوک سفارشی `useAdminManagementLogic` است که تمام منطق تجاری، مدیریت وضعیت (State)
// و توابع پردازشی صفحه مدیریت را در خود جای داده است.
//
// وظایف اصلی:
// ۱. مدیریت State ها (داده‌ها، مودال‌ها، انتخاب‌ها).
// ۲. مدیریت عملیات Drag & Drop.
// ۳. ارتباط با API برای ذخیره، حذف و تغییر نام.
// ۴. آماده‌سازی داده‌ها برای نمایش در لایه View.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از کتابخانه React
const { useState, useEffect, useRef } = React;

// ----------------------------------------------------------------------------------------------------
// [تگ: تعاریف ثابت]
// نگاشت نام‌های فنی لیست‌ها به برچسب‌های فارسی و آیکون‌های مربوطه جهت نمایش در UI.
// این آبجکت ثابت است و نیازی به تعریف مجدد در هر رندر ندارد.
// ----------------------------------------------------------------------------------------------------
const listLabels = { 
    'units': { label: 'واحدها', icon: 'ruler' }, 
    'paramOptions': { label: 'مقادیر پارامتر', icon: 'sliders' }, 
    'tolerances': { label: 'تولرانس / ویژگی فنی', icon: 'list' },
    'packages': { label: 'پکیج‌ها', icon: 'box' }, 
    'techs': { label: 'تکنولوژی‌ها', icon: 'cpu' }, 
    'list5': { label: 'فیلد ۵', icon: 'list' },
    'list6': { label: 'فیلد ۶', icon: 'list' },
    'list7': { label: 'فیلد ۷', icon: 'list' },
    'list8': { label: 'فیلد ۸', icon: 'list' },
    'list9': { label: 'فیلد ۹', icon: 'list' },
    'list10': { label: 'فیلد ۱۰', icon: 'list' }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک منطق اصلی]
// این تابع تمام لاجیک را کپسوله کرده و خروجی‌های لازم برای View را برمی‌گرداند.
// ----------------------------------------------------------------------------------------------------
window.useAdminManagementLogic = ({ globalConfig, onConfigUpdate, scope = 'parts', externalConfig = null }) => {
    const isProjectScope = scope === 'projects';
    const configUrl = isProjectScope ? '/settings/config?scope=projects' : '/settings/config';
    
    // ------------------------------------------------------------------------------------------------
    // [تگ: مدیریت وضعیت (State)]
    // تعریف تمام متغیرهای واکنشی مورد نیاز برای صفحه.
    // ------------------------------------------------------------------------------------------------
    const [sortedKeys, setSortedKeys] = useState([]);
    const [selectedType, setSelectedType] = useState(null);
    const [config, setConfig] = useState(globalConfig || {});
    const [newItems, setNewItems] = useState({});
    
    // مدیریت مودال‌ها و مقادیر ورودی
    const [renameModal, setRenameModal] = useState({ open: false, type: '', oldVal: '', category: '', listName: '' });
    const [addCategoryModal, setAddCategoryModal] = useState(false);
    const [deleteCategoryModal, setDeleteCategoryModal] = useState({ open: false, key: '' });
    const [deleteItemModal, setDeleteItemModal] = useState({ open: false, listName: '', value: '' }); // جدید: مودال حذف آیتم
    // [۰.۲.۱۱] انتخاب آیکون دسته یا هر لیست داخل دسته (scope: 'category' | 'list')
    const [iconPicker, setIconPicker] = useState({ open: false, scope: 'category', listName: '' });
    const [inputValue, setInputValue] = useState('');
    const [prefixError, setPrefixError] = useState('');

    // [۰.۱۹۶] Drag & Drop مشترک: آینهٔ وضعیت برای خواندن تازه‌ترین مقدار داخل رویدادها
    const configRef = useRef(config);
    const sortedKeysRef = useRef([]);
    const listKeysRef = useRef([]);
    const itemListRef = useRef('');
    useEffect(() => { configRef.current = config; }, [config]);

    // هوک‌های سفارشی (فرض بر این است که در محیط موجود هستند)
    const notify = useNotify();
    const dialog = useDialog();

    // ------------------------------------------------------------------------------------------------
    // [تگ: همگام‌سازی اولیه]
    // دریافت تنظیمات اولیه و مرتب‌سازی دسته‌ها.
    // ------------------------------------------------------------------------------------------------
    useEffect(() => {
        setPrefixError('');
        if (globalConfig && Object.keys(globalConfig).length > 0) {
            setConfig(globalConfig);
            // General فقط اعشار دلار را دارد که در پنل سرور مدیریت می‌شود؛
            // آدرس‌ها پس از مهاجرت در تب انبارها هستند.
            const keys = Object.keys(globalConfig).filter(key => isProjectScope || key !== 'General');
            // مرتب‌سازی کلیدها بر اساس فیلد priority به صورت نزولی
            const sorted = keys.sort((a, b) => (globalConfig[b].priority || 0) - (globalConfig[a].priority || 0));
            setSortedKeys(sorted);
            // هنگام تغییر گروه قطعات/پروژه‌ها، دستهٔ گروه قبلی نباید انتخاب بماند.
            setSelectedType(previous => sorted.includes(previous) ? previous : (sorted[0] || null));
        } else {
            setConfig({});
            setSortedKeys([]);
            setSelectedType(null);
        }
    }, [globalConfig, scope]);

    // بروزرسانی آیکون‌ها
    if (typeof useLucide === 'function') {
        useLucide([selectedType, config, sortedKeys]);
    }

    // ------------------------------------------------------------------------------------------------
    // [تگ: توابع باز کردن مودال‌ها]
    // این توابع مقدار اولیه ورودی را تنظیم می‌کنند تا کنترل شده باشد
    // ------------------------------------------------------------------------------------------------
    const openRenameModal = (type, oldVal, category, listName = '') => {
        setInputValue(oldVal);
        setRenameModal({ open: true, type, oldVal, category, listName });
    };

    const openAddCategoryModal = () => {
        setInputValue('');
        setAddCategoryModal(true);
    };

    const openDeleteCategoryModal = (key) => {
        if (!isProjectScope && key === 'General') return notify.show('خطا', 'حذف تنظیمات عمومی مجاز نیست.', 'error');
        setDeleteCategoryModal({ open: true, key });
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: مدیریت کلیدهای میانبر (Esc و Enter)]
    // شنود رویداد کیبورد برای بستن مودال‌ها یا تایید عملیات
    // ------------------------------------------------------------------------------------------------
    useEffect(() => {
        const handleKeyDown = (e) => {
            // بستن تمام مودال‌ها با ESC
            if (e.key === 'Escape') {
                setRenameModal(prev => ({ ...prev, open: false }));
                setAddCategoryModal(false);
                setDeleteCategoryModal({ open: false, key: '' });
                setDeleteItemModal({ open: false, listName: '', value: '' }); // جدید
            }
            // تایید عملیات با Enter
            if (e.key === 'Enter') {
                if (renameModal.open) {
                    handleRenameSubmit(inputValue);
                } else if (addCategoryModal) {
                    handleAddCategorySubmit(inputValue);
                } else if (deleteCategoryModal.open) {
                    confirmDeleteCategory();
                } else if (deleteItemModal.open) { // جدید
                    confirmDeleteItem();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [renameModal.open, addCategoryModal, deleteCategoryModal.open, deleteItemModal.open, inputValue]); 

    // ------------------------------------------------------------------------------------------------
    // [تگ: منطق Drag & Drop دسته‌ها]
    // ------------------------------------------------------------------------------------------------
    // [۰.۱۹۶] ترتیب دسته‌ها با ماژول مشترک core/drag-sort.js (جابه‌جایی زنده + جای‌خالی خط‌چین)
    const categoryDrag = window.DragSort.useSortable({
        onMove: (from, to) => {
            sortedKeysRef.current = window.DragSort.moveItem(sortedKeysRef.current, from, to);
            setSortedKeys(sortedKeysRef.current);
        },
        onEnd: () => {
            const keys = sortedKeysRef.current;
            const newConfig = { ...configRef.current };
            keys.forEach((key, index) => {
                if (newConfig[key]) newConfig[key].priority = keys.length - index;
            });
            configRef.current = newConfig;
            setConfig(newConfig);
        },
    });
    useEffect(() => { sortedKeysRef.current = sortedKeys; }, [sortedKeys]);
    const dragCategoryProps = (index, baseClass) => categoryDrag.props(index, baseClass);

    // ------------------------------------------------------------------------------------------------
    // [تگ: تغییر تنظیمات فیلد]
    // ------------------------------------------------------------------------------------------------
    const handleFieldConfigChange = (listName, key, value) => {
        if ((key === 'visible' && value === true) || (key === 'required' && value === true)) {
            const currentList = config[selectedType][listName] || [];
            if (currentList.length === 0) {
                notify.show(
                    'لیست خالی است', 
                    `ابتدا باید حداقل یک آیتم برای این فیلد تعریف کنید تا بتوانید آن را فعال یا الزامی نمایید.`, 
                    'error'
                );
                return;
            }
        }

        const newConfig = { ...config };
        
        if (!newConfig[selectedType].fields) newConfig[selectedType].fields = {};
        if (!newConfig[selectedType].fields[listName]) newConfig[selectedType].fields[listName] = {};
        
        newConfig[selectedType].fields[listName][key] = value;

        if (key === 'required' && value === true) {
             newConfig[selectedType].fields[listName]['visible'] = true;
        }
        if (key === 'visible' && value === false) {
             newConfig[selectedType].fields[listName]['required'] = false;
        }

        setConfig(newConfig);
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: آیکون دسته و لیست‌ها]
    // انتخاب آیکون فقط state را عوض می‌کند؛ ذخیره با دکمهٔ «ذخیرهٔ تنظیمات» (همان مسیر قبلی).
    // ------------------------------------------------------------------------------------------------
    const openIconPicker = (scope = 'category', listName = '') => setIconPicker({ open: true, scope, listName });

    const closeIconPicker = () => setIconPicker(previous => ({ ...previous, open: false }));

    // آیکون فعلی همان چیزی است که کاربر دیده؛ برای پیش‌فرض، فهرست مرکزی تصمیم می‌گیرد
    const currentIconName = () => {
        if (!selectedType || !config[selectedType]) return '';
        if (iconPicker.scope === 'category') return config[selectedType].icon || 'box';
        return window.IconCatalog.listIcon(config[selectedType], iconPicker.listName);
    };

    const applyIcon = (name) => {
        const customIcon = window.CustomIcons && window.CustomIcons.exists(name);
        if (selectedType && name && window.IconCatalog && (window.IconCatalog.exists(name) || customIcon)) {
            if (iconPicker.scope === 'category') {
                setConfig(previous => ({ ...previous, [selectedType]: { ...previous[selectedType], icon: name } }));
            } else if (iconPicker.listName) {
                handleFieldConfigChange(iconPicker.listName, 'icon', name);
            }
        }
        closeIconPicker();
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: مدیریت آیتم‌های لیست]
    // ------------------------------------------------------------------------------------------------
    const handleAddItem = (listName, value) => {
        if (!value || !value.trim()) return;
        const newConfig = { ...config };
        if (!newConfig[selectedType][listName]) newConfig[selectedType][listName] = [];
        
        if (!newConfig[selectedType][listName].includes(value)) { 
            newConfig[selectedType][listName].push(value); 
            setConfig(newConfig); 
            setNewItems({ ...newItems, [listName]: '' }); 
        }
    };
    
    // باز کردن مودال تایید برای حذف آیتم
    const handleDeleteItem = (listName, value) => { 
        setDeleteItemModal({ open: true, listName, value });
    };

    // انجام عملیات حذف آیتم پس از تایید
    const confirmDeleteItem = () => {
        const { listName, value } = deleteItemModal;
        if (!value) return;

        const newConfig = { ...config }; 
        newConfig[selectedType][listName] = newConfig[selectedType][listName].filter(item => item !== value); 
        setConfig(newConfig); 
        setDeleteItemModal({ open: false, listName: '', value: '' });
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: Drag & Drop آیتم‌های لیست]
    // ------------------------------------------------------------------------------------------------
    // [۰.۱۹۶] ترتیب آیتم‌های هر لیست با ماژول مشترک؛ نام لیست از خود چیپ گرفته می‌شود.
    const itemDrag = window.DragSort.useSortable({
        onMove: (from, to) => {
            const listName = itemListRef.current;
            const type = selectedType;
            if (!type || !listName) return;
            const current = configRef.current;
            const rows = (current[type] && current[type][listName]) || [];
            const next = window.DragSort.moveItem(rows, from, to);
            const newConfig = { ...current, [type]: { ...current[type], [listName]: next } };
            configRef.current = newConfig;
            setConfig(newConfig);
        },
    });
    const dragItemProps = (listName, index, baseClass) => {
        const props = itemDrag.props(index, baseClass);
        return {
            ...props,
            onDragStart: (event) => { itemListRef.current = listName; props.onDragStart(event); },
        };
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: عملیات ذخیره‌سازی]
    // ------------------------------------------------------------------------------------------------
    const handleSave = async () => {
        if (prefixError) {
            notify.show('پیشوند تکراری', prefixError, 'error');
            return;
        }
        if (await dialog.ask("ذخیره تنظیمات", "آیا از ذخیره تغییرات اطمینان دارید؟", "warning")) {
            try { 
                const { ok, data } = await fetchAPI(configUrl, { method: 'POST', body: config });
                // [۰.۱۸۴] تایید فقط با success خودِ سرور
                if (ok && data && data.success === true) { 
                    setPrefixError('');
                    onConfigUpdate(config); 
                    notify.show('موفقیت', "تنظیمات ذخیره شد.", 'success'); 
                } else {
                    if (data && data.field === 'prefix') setPrefixError(data.error || 'پیشوند معتبر نیست.');
                    notify.show('ذخیره انجام نشد', (data && (data.error || data.message)) || 'سرور ذخیرهٔ تنظیمات را تایید نکرد.', 'error');
                } 
            } catch (e) { 
                notify.show('خطا', "مشکل شبکه", 'error'); 
            }
        }
    };

    const handleDeleteCategory = (key) => {
        openDeleteCategoryModal(key);
    };

    const confirmDeleteCategory = async () => {
        const keyToDelete = deleteCategoryModal.key;
        if (!keyToDelete) return;

        try {
            const newConfig = { ...config }; 
            delete newConfig[keyToDelete];
            
            const { ok, data } = await fetchAPI(configUrl, { method: 'POST', body: newConfig });
            if (ok) { 
                setConfig(newConfig); 
                setSortedKeys(sortedKeys.filter(k => k !== keyToDelete)); 
                if (selectedType === keyToDelete) setSelectedType(sortedKeys[0]); 
                onConfigUpdate(newConfig); 
                notify.show('موفقیت', 'حذف شد.', 'success'); 
            } else {
                notify.show('حذف انجام نشد', (data && data.error) || 'سرور حذف را تایید نکرد.', 'error');
            }
        } catch (e) { notify.show('خطا', 'مشکل سرور', 'error'); }
        setDeleteCategoryModal({ open: false, key: '' });
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: تغییر نام و افزودن دسته]
    // ------------------------------------------------------------------------------------------------
    const handleRenameSubmit = async (newVal) => {
        if (!newVal || newVal === renameModal.oldVal) return setRenameModal({ ...renameModal, open: false });
        try {
            const { ok, data } = await fetchAPI('/settings/rename', {
                method: 'POST', 
                body: { 
                    scope,
                    mode: renameModal.type, 
                    oldVal: renameModal.oldVal, 
                    newVal, 
                    category: renameModal.category, 
                    listName: renameModal.listName 
                } 
            });
            if (!ok && data && data.field === 'prefix') setPrefixError(data.error || 'پیشوند معتبر نیست.');
            
            if (ok) {
                notify.show('موفقیت', 'تغییر نام انجام شد.', 'success');
                const newConfig = { ...config };
                
                if (renameModal.type === 'category') {
                    const priority = newConfig[renameModal.oldVal].priority; 
                    newConfig[newVal] = newConfig[renameModal.oldVal]; 
                    delete newConfig[renameModal.oldVal];
                    
                    newConfig[newVal].label = newVal; 
                    newConfig[newVal].priority = priority;
                    
                    const newSorted = sortedKeys.map(k => k === renameModal.oldVal ? newVal : k);
                    setSortedKeys(newSorted); 
                    setConfig(newConfig); 
                    onConfigUpdate(newConfig); 
                    setSelectedType(newVal);
                } else {
                    const list = newConfig[renameModal.category][renameModal.listName]; 
                    const idx = list.indexOf(renameModal.oldVal); 
                    if (idx !== -1) list[idx] = newVal;
                    setConfig(newConfig); 
                    onConfigUpdate(newConfig);
                }
            }
        } catch (e) { notify.show('خطا', 'مشکل شبکه', 'error'); }
        setRenameModal({ ...renameModal, open: false });
    };

    const handleAddCategorySubmit = async (newVal) => {
        if (!newVal || config[newVal]) return setAddCategoryModal(false);
        const prefix = window.AdminCategoryUtils.nextCategoryPrefix(newVal, config, externalConfig);
        if (!prefix) { setPrefixError('برای دستهٔ جدید یک پیشوند سه کاراکتری یکتا در دسترس نیست.'); return; }
        const newConfig = { ...config, [newVal]: {
            label: newVal, icon: isProjectScope ? 'briefcase' : 'box', tolerances: [], fields: {},
            units: [], packages: [], techs: [], paramOptions: [],
            list5: [], list6: [], list7: [], list8: [], list9: [], list10: [],
            paramLabel: 'Parameter', priority: 0, prefix
        }};
        
        try { 
            const { ok, data } = await fetchAPI(configUrl, { method: 'POST', body: newConfig });
            if (ok && data?.success === true) {
                setPrefixError(''); setConfig(newConfig); onConfigUpdate(newConfig);
                setSortedKeys([...sortedKeys, newVal]); setSelectedType(newVal);
                notify.show('موفقیت', 'اضافه شد.', 'success');
            } else {
                if (data?.field === 'prefix') setPrefixError(data.error || 'پیشوند تکراری است.');
                notify.show('اضافه نشد', data?.error || 'سرور دسته را تایید نکرد.', 'error');
            } 
        } catch(e){ notify.show('خطا', 'مشکل شبکه', 'error'); }
        setAddCategoryModal(false);
    };
    
    const baseListKeys = selectedType ? Object.keys(listLabels).filter(key => key !== 'locations') : [];
    const savedFieldOrder = (selectedType && Array.isArray(config[selectedType]?.fieldOrder)) ? config[selectedType].fieldOrder : [];
    const listKeys = [
        ...savedFieldOrder.filter(k => baseListKeys.includes(k)),
        ...baseListKeys.filter(k => !savedFieldOrder.includes(k)),
    ];

    // [۰.۱۹۶] ترتیب کارت‌های لیست (fieldOrder) با ماژول مشترک
    useEffect(() => { listKeysRef.current = listKeys; }, [listKeys]);
    const cardDrag = window.DragSort.useSortable({
        onMove: (from, to) => {
            if (!selectedType) return;
            const nextOrder = window.DragSort.moveItem(listKeysRef.current, from, to);
            listKeysRef.current = nextOrder;
            const current = configRef.current;
            const newConfig = { ...current, [selectedType]: { ...current[selectedType], fieldOrder: nextOrder } };
            configRef.current = newConfig;
            setConfig(newConfig);
        },
    });
    const dragCardProps = (index, baseClass) => cardDrag.props(index, baseClass);

    // [۰.۲.۱۸] به دستور صاحب پروژه پیشوند فقط حرف نیست: هر سه کاراکتری مجاز است
    // (حرف، رقم، `#`، `_` …). فقط فاصله/خط تیره/نقطه حذف می‌شود، چون جداکنندهٔ خواندن کد هستند
    // و برنامه هم آن‌ها را بخشی از پیشوند نمی‌شناسد؛ بقیهٔ کاراکترها دست‌نخورده می‌مانند.
    const handlePrefixChange = (val) => {
        if (!selectedType) return;
        const prefix = String(val || "")
            .replace(/[\s\-.]+/g, "").toUpperCase().substring(0, 3);
        const newConfig = { ...config, [selectedType]: { ...config[selectedType], prefix } };
        setPrefixError(window.AdminCategoryUtils.prefixConflict(newConfig, selectedType, prefix, externalConfig));
        setConfig(newConfig);
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: خروجی هوک]
    // بازگرداندن تمام توابع و متغیرها برای استفاده در View
    // ------------------------------------------------------------------------------------------------
    return {
        // وضعیت‌ها (States)
        sortedKeys,
        selectedType,
        config,
        newItems,
        renameModal,
        addCategoryModal,
        deleteCategoryModal,
        deleteItemModal, // اضافه شده
        inputValue,
        prefixError,
        listLabels,
        listKeys,

        // توابع تغییر وضعیت (Setters)
        setSelectedType,
        setRenameModal,
        setAddCategoryModal,
        setNewItems,
        setInputValue,
        setDeleteItemModal, // اضافه شده

        // توابع هندلر (Handlers)
        dragCategoryProps,
        dragItemProps,
        dragCardProps,
        handleFieldConfigChange,
        handleAddItem,
        handleDeleteItem,
        handleSave,
        handleDeleteCategory,
        handleRenameSubmit,
        handleAddCategorySubmit,
        handlePrefixChange,
        openRenameModal,
        openAddCategoryModal,
        confirmDeleteCategory,
        confirmDeleteItem, // اضافه شده
        iconPicker,
        openIconPicker,
        closeIconPicker,
        currentIconName,
        applyIcon
    };
};