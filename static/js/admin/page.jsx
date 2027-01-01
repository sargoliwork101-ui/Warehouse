// ====================================================================================================
// نسخه: 0.131
// فایل: admin/page.jsx
// توضیح: این فایل مسئول نمایش ظاهر (JSX) است و منطق را از هوک دریافت می‌کند.
// نکته: در این نسخه کامپوننت‌های مودال به صورت داخلی تعریف شده‌اند تا کنترل کامل روی کیبورد داشته باشیم.
// ====================================================================================================

// اطمینان از دسترسی به React برای پردازش JSX
const React = window.React;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت‌های کمکی داخلی]
// تعریف مودال‌ها در همین فایل برای تضمین ظاهر و عملکرد صحیح کلیدهای میانبر
// ----------------------------------------------------------------------------------------------------
const CustomModal = ({ isOpen, onClose, onConfirm, title, label, value, onChange, placeholder }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in" onClick={onClose}>
            <div className="glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/10 shadow-2xl animate-zoom-in" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><i data-lucide="x" className="w-5 h-5"></i></button>
                </div>
                <div className="mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">{label}</label>
                    <input 
                        autoFocus
                        className="nexus-input w-full px-4 py-2 text-sm rounded-xl bg-black/30 border-white/10 text-white focus:border-nexus-primary"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') onConfirm(value);
                            if (e.key === 'Escape') onClose();
                        }}
                    />
                </div>
                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-2 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 text-sm font-bold transition">انصراف</button>
                    <button onClick={() => onConfirm(value)} className="flex-1 py-2 rounded-xl bg-nexus-primary text-white hover:bg-indigo-600 text-sm font-bold transition shadow-lg">تایید</button>
                </div>
            </div>
        </div>
    );
};

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in" onClick={onClose}>
            <div className="glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/10 shadow-2xl animate-zoom-in" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-3 mb-4 text-red-400">
                    <div className="bg-red-500/10 p-2 rounded-full"><i data-lucide="alert-triangle" className="w-6 h-6"></i></div>
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                </div>
                <p className="text-sm text-gray-300 mb-6 leading-relaxed">{message}</p>
                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 py-2 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 text-sm font-bold transition">انصراف</button>
                    <button onClick={onConfirm} className="flex-1 py-2 rounded-xl bg-red-500/80 text-white hover:bg-red-600 text-sm font-bold transition shadow-lg">حذف شود</button>
                </div>
            </div>
        </div>
    );
};

const ManagementPage = ({ globalConfig, onConfigUpdate, projectConfig, onProjectConfigUpdate, canManage = false }) => {
    const [configScope, setConfigScope] = useState('parts');
    const projectCategories = projectConfig || {};
    const activeConfig = configScope === 'projects' ? projectCategories : (globalConfig || {});
    const activeConfigUpdate = configScope === 'projects' ? onProjectConfigUpdate : onConfigUpdate;
    const externalConfig = configScope === 'projects' ? (globalConfig || {}) : projectCategories;
    // ------------------------------------------------------------------------------------------------
    // [تگ: اتصال به منطق]
    // فراخوانی هوک منطق برای دریافت داده‌ها و توابع مورد نیاز
    // ------------------------------------------------------------------------------------------------
    const {
        sortedKeys, selectedType, config, newItems, listLabels, listKeys, prefixError,
        // مودال‌ها و مقادیر
        renameModal, addCategoryModal, deleteCategoryModal, inputValue,
        deleteItemModal, // اضافه شده
        // توابع
        setSelectedType, setNewItems, setInputValue,
        dragCategoryProps, dragItemProps, dragCardProps,
        handleFieldConfigChange, handleAddItem, handleDeleteItem,
        handleSave, handleDeleteCategory, handleRenameSubmit, handleAddCategorySubmit, handlePrefixChange,
        openRenameModal, openAddCategoryModal, confirmDeleteCategory, confirmDeleteItem,
        setRenameModal, setAddCategoryModal, setDeleteCategoryModal, setDeleteItemModal,
        // [۰.۲.۱۱] آیکون دسته و لیست‌ها
        iconPicker, openIconPicker, closeIconPicker, currentIconName, applyIcon
    } = window.useAdminManagementLogic({
        globalConfig: activeConfig,
        onConfigUpdate: activeConfigUpdate || (() => {}),
        scope: configScope,
        externalConfig,
    });
    const [previewOpen, setPreviewOpen] = useState(false);
    // [۰.۱۹۰] دو بخش جدا: دسته‌بندی‌ها و انبارها (آدرس‌های هر انبار)
    const [activeSection, setActiveSection] = useState('categories');
    const notify = window.useNotify ? window.useNotify() : { show: () => {} };
    useEscapeClose(previewOpen, () => setPreviewOpen(false));

    // ------------------------------------------------------------------------------------------------
    // [تگ: رندر رابط کاربری]
    // ------------------------------------------------------------------------------------------------
    return (
        <div className="flex-1 p-6 overflow-hidden h-full flex flex-col">
            {/* مودال‌های پاپ‌آپ اصلاح شده با قابلیت پشتیبانی از Enter/Esc */}
            {/* [۰.۲.۱۱] پنجرهٔ انتخاب آیکون برای دسته یا هر لیست */}
            <window.IconPicker
                open={iconPicker.open}
                title={iconPicker.scope === 'category'
                    ? `آیکون دسته — ${selectedType && config[selectedType] ? config[selectedType].label : ''}`
                    : `آیکون لیست — ${iconPicker.listName && listLabels[iconPicker.listName] ? (config[selectedType]?.fields?.[iconPicker.listName]?.label || listLabels[iconPicker.listName].label) : ''}`}
                hint={iconPicker.scope === 'category'
                    ? 'این آیکون در فهرست دسته‌ها و کنار نام قطعه‌های همین دسته دیده می‌شود.'
                    : 'این آیکون کنار نام همین لیست در همین دسته دیده می‌شود؛ هر دسته می‌تواند آیکون جدا داشته باشد.'}
                current={iconPicker.open ? currentIconName() : ''}
                onSelect={applyIcon}
                onClose={closeIconPicker}
                canManage={canManage}
            />
            <CustomModal 
                isOpen={renameModal.open} 
                onClose={() => setRenameModal({ ...renameModal, open: false })} 
                onConfirm={handleRenameSubmit} 
                title="تغییر نام" 
                label="نام جدید:" 
                value={inputValue} 
                onChange={setInputValue} 
            />
            {previewOpen && selectedType && config[selectedType] && (() => {
                const cfg = config[selectedType];
                const fieldVisible = (k) => (cfg.fields?.[k]?.visible !== false);
                const fieldLabel = (k, fallback) => {
                    const f = cfg.fields?.[k] || {};
                    const base = f.label || (listLabels[k] && listLabels[k].label) || fallback;
                    return `${base}${f.required ? ' *' : ''}`;
                };
                const orderedPreviewKeys = listKeys.filter(k => k !== 'locations' && fieldVisible(k));
                return (
                <ModalOverlay onClick={() => setPreviewOpen(false)}>
                    <div className="glass-panel border border-emerald-500/30 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02] shrink-0">
                            <div>
                <h3 className="text-base font-bold text-white">پیش‌نمایش فرم {configScope === 'projects' ? 'پروژه' : 'ورود قطعه'} — {cfg.label}</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">ترتیب و جایگاه فیلدهای همین گروه (فقط نمایشی)</p>
                            </div>
                            <button type="button" onClick={() => setPreviewOpen(false)} className="text-gray-300 hover:text-white text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10">بستن ×</button>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-4">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
                                    <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2">۱. مشخصات فنی قطعه</div>
                                    <div className="flex flex-col">
                                        <label className="text-nexus-accent text-xs mb-1 block font-bold">دسته‌بندی قطعه (Component Type)</label>
                                        <select disabled value={selectedType} className="nexus-input w-full px-3 py-2 text-sm appearance-none font-bold text-yellow-400 bg-slate-900/80 border-nexus-accent/30">
                                            <option value={selectedType}>{cfg.label}</option>
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <NexusInput label="مقدار (Value) *" value="" onChange={() => {}} placeholder="مثلا 100" dir="rtl" disabled />
                                        {orderedPreviewKeys.map(k => (
                                            <NexusSelect key={k} label={fieldLabel(k, k === 'paramOptions' ? (cfg.paramLabel || 'پارامتر') : k)} options={cfg[k] || []} value="" onChange={() => {}} />
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
                                    <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2">۲. موجودی، قیمت و محل انبار</div>
                                    <div className="flex gap-3">
                                        <NexusInput label="تعداد *" type="number" value="" onChange={() => {}} className="flex-1" disabled />
                                        <NexusInput label="حداقل *" type="number" value="" onChange={() => {}} className="flex-1" disabled />
                                    </div>
                                    <div className="flex gap-3">
                                        <NexusInput label="قیمت قطعه *" value="" onChange={() => {}} className="flex-1" disabled />
                                        <NexusInput label="قیمت دلار (تومان) *" value="" onChange={() => {}} className="flex-1" disabled />
                                    </div>
                                    <div className="flex gap-3">
                                        <NexusSelect label={fieldLabel('location', 'آدرس نگهداری')} options={cfg.location || []} value="" onChange={() => {}} className="flex-1" />
                                        <NexusSelect label="نام فروشنده *" options={[]} value="" onChange={() => {}} className="flex-1" disabled />
                                    </div>
                                    <div className="flex gap-3">
                                        <NexusInput label="تاریخ خرید/فاکتور" value="" onChange={() => {}} className="flex-1" disabled />
                                        <NexusInput label="شماره فاکتور" value="" onChange={() => {}} placeholder="مثلاً ۱۲۳۴۵" className="flex-1" disabled />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
                                <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2 mb-3">۳. پروژه، توضیحات و لینک‌های خرید</div>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <NexusInput label="پروژه / دلیل خرید" value="" onChange={() => {}} disabled />
                                        <label className="block text-xs text-gray-400">توضیحات قطعه (اختیاری)<textarea className="nexus-input w-full px-3 py-2 mt-1 text-sm" rows="2" disabled value="" onChange={() => {}} /></label>
                                    </div>
                                    <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                        <label className="text-nexus-accent text-xs mb-2 block font-bold">لینک‌های خرید (اختیاری - حداکثر ۵ مورد)</label>
                                        <input className="nexus-input w-full px-3 py-2 text-xs ltr placeholder-gray-600" placeholder="https://..." disabled value="" onChange={() => {}} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ModalOverlay>
                );
            })()}
            
            <CustomModal 
                isOpen={addCategoryModal} 
                onClose={() => setAddCategoryModal(false)} 
                onConfirm={handleAddCategorySubmit} 
                title="افزودن دسته" 
                label="نام انگلیسی:" 
                value={inputValue} 
                onChange={setInputValue} 
                placeholder="ExampleCategory"
            />

            <ConfirmModal
                isOpen={deleteCategoryModal.open}
                onClose={() => setDeleteCategoryModal({ open: false, key: '' })}
                onConfirm={confirmDeleteCategory}
                title="حذف دسته‌بندی"
                message={`آیا از حذف دسته‌بندی "${deleteCategoryModal.key ? config[deleteCategoryModal.key]?.label : ''}" و تمام محتویات آن اطمینان دارید؟ این عملیات قابل بازگشت نیست.`}
            />

            {/* مودال جدید برای حذف آیتم با توضیحات دقیق */}
            <ConfirmModal
                isOpen={deleteItemModal.open}
                onClose={() => setDeleteItemModal({ ...deleteItemModal, open: false })}
                onConfirm={confirmDeleteItem}
                title="حذف آیتم"
                message={`آیا از حذف آیتم «${deleteItemModal.value}» از لیست «${listLabels[deleteItemModal.listName]?.label || deleteItemModal.listName}» مربوط به دسته «${config[selectedType]?.label}» اطمینان دارید؟`}
            />
            
            {/* هدر صفحه */}
            <header className="h-16 flex justify-between items-center shrink-0 gap-4">
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
                    <button onClick={() => { setConfigScope('parts'); setActiveSection('categories'); }} className={`px-3 py-2 rounded-lg text-sm font-bold transition ${configScope === 'parts' ? 'bg-nexus-primary text-white' : 'text-gray-400 hover:text-white'}`}>قطعات</button>
                    <button onClick={() => { setConfigScope('projects'); setActiveSection('categories'); }} className={`px-3 py-2 rounded-lg text-sm font-bold transition ${configScope === 'projects' ? 'bg-nexus-primary text-white' : 'text-gray-400 hover:text-white'}`}>پروژه‌ها</button>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
                    <button onClick={() => setActiveSection('categories')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeSection === 'categories' ? 'bg-nexus-primary text-white' : 'text-gray-400 hover:text-white'}`}>دسته‌بندی‌ها</button>
                    <button onClick={() => setActiveSection('warehouses')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeSection === 'warehouses' ? 'bg-nexus-primary text-white' : 'text-gray-400 hover:text-white'}`}>انبارها</button>
                </div>
                {activeSection === 'categories' && (
                    <button onClick={handleSave} className="bg-nexus-success hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg transition"><i data-lucide="save" className="w-4 h-4"></i> ذخیره همه تغییرات</button>
                )}
            </header>

            {activeSection === 'categories' && (
            <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
                {/* ---------------------------------------------------------------------------------- */}
                {/* [تگ: سایدبار دسته‌ها]                                                            */}
                {/* ---------------------------------------------------------------------------------- */}
                <div className="col-span-12 md:col-span-4 lg:col-span-3 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                    <div className="p-4 bg-white/5 border-b border-white/5 flex justify-between items-center"><span className="text-sm font-bold text-gray-300">ترتیب دسته‌ها</span><button onClick={openAddCategoryModal} className="text-xs bg-nexus-primary hover:bg-indigo-600 text-white px-2 py-1 rounded transition flex items-center gap-1"><i data-lucide="plus" className="w-3 h-3"></i> افزودن</button></div>
                    <div className="flex-1 overflow-y-auto custom-scroll p-2 space-y-1.5">
                        {sortedKeys.map((key, index) => (
                            <div key={key} {...dragCategoryProps(index, `flex items-center justify-between gap-2 p-2.5 rounded-xl cursor-pointer transition-all border min-w-0 ${selectedType === key ? 'bg-nexus-primary/20 border-nexus-primary text-white' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'}`)} onClick={() => setSelectedType(key)}>
                                <div className="flex items-center gap-2 min-w-0 flex-1"><div className="cursor-grab text-gray-600 hover:text-gray-400 p-0.5 shrink-0"><i data-lucide="grip-vertical" className="w-4 h-4"></i></div><span className="font-bold text-sm truncate min-w-0 flex-1" title={config[key].label}>{config[key].label}</span></div>
                                {key !== 'General' && <div className="flex items-center gap-0.5 shrink-0"><button onClick={(e) => { e.stopPropagation(); openRenameModal('category', key, key); }} className="text-blue-400 p-1 shrink-0"><i data-lucide="pencil" className="w-3.5 h-3.5"></i></button><button onClick={(e) => { e.stopPropagation(); handleDeleteCategory(key); }} className="text-red-400 p-1 shrink-0"><i data-lucide="trash-2" className="w-3.5 h-3.5"></i></button></div>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ---------------------------------------------------------------------------------- */}
                {/* [تگ: پنل جزئیات دسته]                                                             */}
                {/* ---------------------------------------------------------------------------------- */}
                <div className="col-span-12 md:col-span-8 lg:col-span-9 glass-panel rounded-2xl border border-white/10 p-6 overflow-y-auto custom-scroll">
                    {selectedType && config[selectedType] ? (
                        <>
                            {/* هدر داخلی پنل: نام دسته و اینپوت تنظیم Prefix */}
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                                <div className="flex items-center gap-3">
                                    {/* [۰.۲.۱۱] آیکون دسته: با کلیک، پنجرهٔ انتخاب آیکون باز می‌شود */}
                                    <button
                                        type="button"
                                        onClick={() => openIconPicker('category')}
                                        title="انتخاب آیکون این دسته"
                                        aria-label={`انتخاب آیکون دستهٔ ${config[selectedType].label}`}
                                        className="w-12 h-12 rounded-xl bg-nexus-primary/20 hover:bg-nexus-primary/35 flex items-center justify-center text-nexus-primary border border-transparent hover:border-nexus-primary/40 transition"
                                    >
                                        <window.IconSvg name={config[selectedType].icon || 'box'} className="w-6 h-6" />
                                    </button>
                                    <div><h3 className="text-xl font-bold text-white">{config[selectedType].label}</h3><p className="text-xs text-gray-500">ویرایش لیست‌های زیرمجموعه</p></div>
                                </div>
                                <div className="flex items-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewOpen(true)}
                                        className="h-[38px] px-4 rounded-lg border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                                    >
                                        <i data-lucide="eye" className="w-3.5 h-3.5"></i>
                                        <span>پیش‌نمایش لیست</span>
                                    </button>
                                    {(configScope === 'projects' || selectedType !== 'General') && (
                                        <div className="flex flex-col items-end">
                                            <label className="text-[10px] text-nexus-accent font-bold uppercase tracking-widest mb-1">پیشوند کدینگ (۳ کاراکتر)</label>
                                            <input 
                                                dir="ltr"
                                                className={`nexus-input w-24 px-3 py-1.5 text-center font-mono font-bold uppercase ${prefixError ? '!border-red-500 text-red-300' : 'text-nexus-accent'}`}
                                                data-prefix-error={prefixError || undefined}
                                                aria-describedby={prefixError ? 'prefix-error-message' : undefined}
                                                maxLength={3} 
                                                placeholder="#A1" 
                                                title="هر سه کاراکتری که بخواهی: حرف، رقم، # یا _ (مثل 12A، _AB، #R1). فقط فاصله و خط تیره مجاز نیست."
                                                aria-label="پیشوند کدینگ دسته (سه کاراکتر، هر کاراکتری)"
                                                value={config[selectedType].prefix || ''} 
                                                onChange={(e) => handlePrefixChange(e.target.value)} 
                                            />
                                            {prefixError && (
                                                <p id="prefix-error-message" data-prefix-error={prefixError} role="alert" className="text-[10px] leading-4 text-red-300 font-bold mt-1 max-w-64 text-right">
                                                    {prefixError}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* شبکه کارت‌ها برای هر نوع لیست (مثلاً Units, Packages, ...) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {listKeys.map((listName, cardIndex) => { 
                                    const meta = listLabels[listName] || { label: listName, icon: 'list' }; 
                                    // دریافت تنظیمات ذخیره شده برای این فیلد
                                    const fieldSettings = config[selectedType].fields?.[listName] || {};
                                    const displayLabel = fieldSettings.label || meta.label;
                                    const isRequired = !!fieldSettings.required;
                                    const isVisible = fieldSettings.visible !== false; // پیش‌فرض نمایش داده شود

                                    return (
                                        <div
                                            key={listName}
                                            {...dragCardProps(cardIndex, "bg-slate-900/50 p-4 rounded-xl border border-white/5 hover:border-white/10 transition group/card")}
                                        >
                                            {/* هدر کارت: تنظیمات نام و دکمه‌های وضعیت */}
                                            <div className="flex flex-col gap-2 mb-4 border-b border-white/5 pb-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2 flex-1">
                                                        <i data-lucide="grip-vertical" className="w-4 h-4 text-gray-500 cursor-grab shrink-0" title="برای جابه‌جایی کارت بکشید"></i>
                                                        {/* [۰.۲.۱۱] آیکون همین لیست در همین دسته (قابل انتخاب) */}
                                                        <button
                                                            type="button"
                                                            onClick={() => openIconPicker('list', listName)}
                                                            title={fieldSettings.icon
                                                                ? 'انتخاب آیکون این لیست'
                                                                : 'آیکون خودکار از نام فیلد — برای انتخاب دستی کلیک کنید'}
                                                            aria-label={`انتخاب آیکون لیست ${displayLabel}`}
                                                            className="w-7 h-7 shrink-0 rounded-lg bg-white/5 hover:bg-nexus-accent/20 text-nexus-accent flex items-center justify-center border border-white/10 hover:border-nexus-accent/40 transition"
                                                        >
                                                            <window.IconSvg name={window.IconCatalog.listIcon(config[selectedType], listName)} className="w-4 h-4" />
                                                        </button>
                                                        {/* ورودی تغییر نام فیلد نمایشی */}
                                                        <input 
                                                            className="bg-transparent border-b border-transparent hover:border-white/20 focus:border-nexus-accent text-sm font-bold text-gray-300 focus:text-white outline-none w-full transition-colors placeholder-gray-600"
                                                            value={displayLabel}
                                                            placeholder={meta.label}
                                                            onChange={(e) => handleFieldConfigChange(listName, 'label', e.target.value)}
                                                            title="برای تغییر نام کلیک کنید"
                                                        />
                                                    </div>
                                                </div>
                                                {/* دکمه‌های کنترلی: الزامی / نمایش */}
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => handleFieldConfigChange(listName, 'required', !isRequired)}
                                                        className={`flex-1 text-[10px] py-1 rounded border transition font-bold ${isRequired ? 'bg-red-500/20 text-red-300 border-red-500/50' : 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10'}`}
                                                    >
                                                        {isRequired ? '* الزامی' : 'اختیاری'}
                                                    </button>
                                                    <button 
                                                        onClick={() => handleFieldConfigChange(listName, 'visible', !isVisible)}
                                                        className={`flex-1 text-[10px] py-1 rounded border transition font-bold ${isVisible ? 'bg-blue-500/20 text-blue-300 border-blue-500/50' : 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10'}`}
                                                    >
                                                        {isVisible ? 'نمایش' : 'مخفی'}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* بخش افزودن آیتم به لیست */}
                                            <div className="flex gap-2 mb-3">
                                                <input 
                                                    className="nexus-input flex-1 px-3 py-1.5 text-xs" 
                                                    placeholder="آیتم پیش‌فرض..." 
                                                    value={newItems[listName] || ''} 
                                                    onChange={(e) => setNewItems({...newItems, [listName]: e.target.value})}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleAddItem(listName, newItems[listName])}
                                                />
                                                <button onClick={() => handleAddItem(listName, newItems[listName])} className="bg-nexus-primary hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg"><i data-lucide="plus" className="w-4 h-4"></i></button>
                                            </div>
                                            
                                            {/* نمایش آیتم‌های موجود در لیست */}
                                            <div 
                                                className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1 custom-scroll"
                                                onDragOver={(e) => e.preventDefault()}
                                            >
                                                {(config[selectedType][listName] || []).map((item, idx) => (
                                                    <div 
                                                        key={`${selectedType}-${listName}-${item}-${idx}`}
                                                        {...dragItemProps(listName, idx, "flex items-center gap-2 bg-white/5 pl-1 pr-2.5 py-1.5 rounded-lg border border-white/5 group hover:bg-white/10 transition")}
                                                    >
                                                        <div className="text-gray-700 group-hover:text-gray-400 transition-colors cursor-grab pointer-events-none">
                                                            <i data-lucide="grip-vertical" className="w-3.5 h-3.5"></i>
                                                        </div>

                                                        <span className="text-xs text-gray-300 font-mono pointer-events-none flex-1">{item}</span>
                                                        <div className="flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                                                            <button onClick={() => openRenameModal('item', item, selectedType, listName)} className="text-blue-400 hover:text-blue-300"><i data-lucide="pencil" className="w-3 h-3"></i></button>
                                                            <button onClick={() => handleDeleteItem(listName, item)} className="text-red-400 hover:text-red-300"><i data-lucide="trash-2" className="w-3 h-3"></i></button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ); 
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500"><i data-lucide="layout-grid" className="w-16 h-16 mb-4 opacity-20"></i><p>لطفاً یک دسته‌بندی را از لیست سمت راست انتخاب کنید.</p></div>
                    )}
                </div>
            </div>
            )}
            {activeSection === 'warehouses' && (
                <div className="flex-1 min-h-0">
                    <window.AdminWarehouses notify={notify} />
                </div>
            )}
        </div>
    );
};

// اتصال به فضای سراسری پنجره مرورگر
window.ManagementPage = ManagementPage;