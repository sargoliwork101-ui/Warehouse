// ====================================================================================================
// نسخه: 0.2.31
// فایل: EntryPage.jsx
// تغییرات: [۰.۲.۰۶] ساخت تدریجی فهرست — صفحه با ۲۰ ردیف باز می‌شود و با اسکرول کامل می‌شود.
// - تبدیل فهرست قطعات به حالت تمام‌عرض با حفظ دقیق نمایش ۶ستونه و تمام فیلترها/دکمه‌های فعلی.
// - انتقال فرم ورود و ویرایش به صفحهٔ بازشونده (Overlay) روی صفحه اصلی با پیش‌نمایش کد،
//   فوتر ثابت و محافظت از بستن تصادفی تغییرات ذخیره‌نشده (Esc / کلیک بیرون / انصراف).
// ====================================================================================================

const { useState, useEffect, useRef, useCallback } = React;
const { useEntryPageLogic, getPartCode, DYNAMIC_FIELDS_MAP } = window;

const serializeEntryForm = (data, link) => JSON.stringify({ data, link });

const EntryPage = (props) => {
    const [entrySearchTokens, setEntrySearchTokens] = useState([]);
    const [entrySelection, setEntrySelection] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formBaseline, setFormBaseline] = useState('');
    const batchSize = window.ENTRY_PAGE_BATCH_SIZE || 100;
    // [۰.۲.۰۶] گامِ ساخت ردیف‌ها: صفحه با ۲۰ ردیف باز می‌شود، بقیه با اسکرول می‌آید.
    const renderStep = window.ENTRY_PAGE_RENDER_STEP || 20, [renderLimit, setRenderLimit] = useState(renderStep);
    const captureBaselineRef = useRef(false);
    const loadMoreRef = useRef(null);
    const listScrollRef = useRef(null);
    const newPartRowRef = useRef(null);
    const dialog = useDialog();
    const notify = useNotify();

    // حالت مقایسهٔ قطعه‌ها (هوک و اجزای مشترک در core/parts-compare.jsx)
    const compare = window.usePartsCompare();
    const { compareMode, compareParts, showCompare, toggleComparePart, isCompareSelected, removeComparePart, toggleCompareMode } = compare;

    // ردیف «ثبت قطعه جدید» ثابت می‌ماند — ارتفاع واقعی‌اش به متغیر CSS داده می‌شود
    // تا هدر لیست دقیقاً زیر آن (و زیر پنل جستجو) بچسبد بدون تداخل.
    useEffect(() => {
        const el = newPartRowRef.current;
        if (!el) return undefined;
        const apply = () => {
            const host = el.closest('.glass-panel');
            if (host) host.style.setProperty('--entry-newpart-h', el.offsetHeight + 'px');
        };
        apply();
        if (window.ResizeObserver) {
            const observer = new ResizeObserver(apply);
            observer.observe(el);
            return () => observer.disconnect();
        }
        window.addEventListener('resize', apply);
        return () => window.removeEventListener('resize', apply);
    }, []);

    const handleSaved = useCallback(() => {
        setIsFormOpen(false);
        setFormBaseline('');
        captureBaselineRef.current = false;
    }, []);

    const logic = useEntryPageLogic({ ...props, entrySearchTokens, onSaved: handleSaved });
    const {
        formData, partsList, totalPartsCount, filteredTotal, hasMoreParts, isLoadingMore, loadMoreParts,
        codeFilter, setCodeFilter, categoryFilter, setCategoryFilter,
        specConditions, addSpecCondition, removeSpecCondition, updateSpecCondition, toggleSpecLogic,
        activeFilterPopup, toggleFilterPopup, clearFilterGroup,
        errors, setErrors, showSummary, setShowSummary,
        linkInput, setLinkInput, duplicates, showDuplicateWarning, mergeCandidates, showMergeSuggestions, mergeResult,
        filteredParts, entrySearch, loadData, categoryOptions,
        vendorOptions, locationOptions, currentConfig,
        warehouses: warehouseOptions, warehouseId, setWarehouseId,
        handleChange, preventNonNumeric, handleAddLink, handleRemoveLink,
        handleSubmit, handleFinalSubmit, handleEdit, handleCopy, handleDelete,
        resetForm, getLabel, isVisible,
    } = logic;

    const { serverStatus, globalConfig } = props;

    // ذخیرهٔ تصویر پایهٔ فرم بلافاصله پس از باز شدن یا تغییر قطعهٔ ویرایشی تا هشدار اشتباه ندهد.
    useEffect(() => {
        if (isFormOpen && captureBaselineRef.current) {
            captureBaselineRef.current = false;
            setFormBaseline(serializeEntryForm(formData, linkInput));
        }
    }, [isFormOpen, formData, linkInput]);

    // [۰.۲.۰۶] از کل ردیف‌های گرفته‌شده فقط `renderedParts` ساخته می‌شود؛ با هر تغییر فیلتر هم شمارنده به گام اول برمی‌گردد.
    const visibleParts = filteredParts;
    const renderedParts = visibleParts.slice(0, renderLimit);
    const filterSignature = `${JSON.stringify(entrySearchTokens)}|${codeFilter}|${categoryFilter}|${JSON.stringify(specConditions.map(c => [c.value, c.logic]))}`;
    useEffect(() => { setRenderLimit(renderStep); }, [filterSignature, renderStep]);
    // یک نقطهٔ تصمیم: اول ردیف‌های گرفته‌شده، بعد سرور.
    const handleNeedMoreRows = useCallback(() => {
        if (renderLimit < visibleParts.length) { setRenderLimit(limit => limit + renderStep); return; }
        if (hasMoreParts) loadMoreParts();
    }, [renderLimit, visibleParts.length, renderStep, hasMoreParts, loadMoreParts]);
    // [۰.۱۹۷] همان کادر جست‌وجو پروژه‌ها را هم پیدا می‌کند؛ ورود محصول از همین صفحه انجام می‌شود.
    const projectEntry = window.useProjectEntry({ tokens: entrySearchTokens, codeFilter, projectConfig: props.projectConfig, notify, onProjectAction: props.openProject ? (project, action) => props.openProject(project.id, action) : null, projectRequest: props.entryProjectRequest, onProjectRequestHandled: props.onEntryProjectRequestHandled, onSearchCode: (code) => { setCodeFilter(code); setEntrySearchTokens([]); } });

    // بارگذاری خودکار ۱۰۰ تای بعدی فقط از اسکرول داخلی لیست قطعات داخل کارت.
    useEffect(() => {
        const scroller = listScrollRef.current;
        if ((!hasMoreParts && renderLimit >= visibleParts.length) || typeof IntersectionObserver === 'undefined' || !loadMoreRef.current || !scroller) return undefined;
        const obs = new IntersectionObserver((entries) => {
            if (entries.some(entry => entry.isIntersecting)) handleNeedMoreRows();
        }, { root: scroller, rootMargin: '180px' });
        obs.observe(loadMoreRef.current);
        return () => obs.disconnect();
    }, [hasMoreParts, renderLimit, visibleParts.length, handleNeedMoreRows]);

    const handleListScroll = useCallback((e) => {
        if (!hasMoreParts && renderLimit >= visibleParts.length) return;
        const el = e.currentTarget;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 180) handleNeedMoreRows();
    }, [hasMoreParts, renderLimit, visibleParts.length, handleNeedMoreRows]);

    // بازآفرینی آیکون‌های داخل صفحهٔ بازشونده و ردیف‌های تازه‌بارگذاری‌شدهٔ SQL.
    useLucide([isFormOpen, formData.id, duplicates.length, formData.purchase_links.length, renderedParts.length, compareMode, compareParts.length, showCompare, projectEntry.rows.length]);

    const openNewPartOverlay = useCallback(() => {
        resetForm(true);
        captureBaselineRef.current = true;
        setIsFormOpen(true);
    }, [resetForm]);

    const openEditOverlay = useCallback((part) => {
        handleEdit(part);
        captureBaselineRef.current = true;
        setIsFormOpen(true);
    }, [handleEdit]);

    // کپی قطعه: همان مشخصات قطعهٔ اصلی در فرم قطعهٔ جدید (بدون کد و تعداد) تا اصلاح و با کد تازه ثبت شود.
    const openCopyOverlay = useCallback((part) => {
        handleCopy(part);
        captureBaselineRef.current = true;
        setIsFormOpen(true);
    }, [handleCopy]);

    // دابل‌کلیک روی خود ردیف فرم ویرایش را باز می‌کند؛ روی کنترل‌های داخل ردیف اثر ندارد.
    // در حالت مقایسه، کلیک روی ردیف انتخابش می‌کند و ویرایش با دابل‌کلیک غیرفعال است.
    const handlePartRowDoubleClick = useCallback((event, part) => {
        if (compareMode) return;
        if (event.target.closest('button, a, input, select, textarea')) return;
        openEditOverlay(part);
    }, [openEditOverlay, compareMode]);

    const mergeDuplicate = useCallback((part) => {
        handleEdit(part);
        captureBaselineRef.current = true;
    }, [handleEdit]);

    const closeOverlayImmediately = useCallback(() => {
        setIsFormOpen(false);
        setShowSummary(false);
        resetForm(true);
        setErrors({});
        setFormBaseline('');
        captureBaselineRef.current = false;
    }, [resetForm, setErrors, setShowSummary]);

    const requestCloseOverlay = useCallback(async () => {
        if (!isFormOpen) return;
        const isDirty = formBaseline !== '' && serializeEntryForm(formData, linkInput) !== formBaseline;
        if (isDirty) {
            const confirmed = await dialog.ask(
                'بستن فرم',
                'تغییرات واردشده ذخیره نشده‌اند. آیا مطمئن هستید که می‌خواهید فرم را ببندید؟',
                'warning'
            );
            if (!confirmed) return;
        }
        closeOverlayImmediately();
    }, [isFormOpen, formBaseline, formData, linkInput, dialog, closeOverlayImmediately]);

    // کلید Escape فقط وقتی هیچ پنجرهٔ بالاتری (SummaryModal، ConfirmDialog، راهنما، سبد) باز نیست.
    useEffect(() => {
        if (!isFormOpen) return;
        const onKeyDown = (e) => {
            if (e.key !== 'Escape' || showSummary) return;
            if (document.querySelector('.fixed.inset-0.z-\\[100\\]')) return;
            e.preventDefault();
            requestCloseOverlay();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isFormOpen, showSummary, requestCloseOverlay]);

    // [۰.۲۰۱] کد قطعه: سه حرف از دستهٔ قطعه (در ویرایش، پیشوند خودِ همان قطعه) و نه رقم دست کاربر.
    // [۰.۲.۱۹] پیشوند دسته هر سه کاراکتری می‌تواند باشد (#، _، رقم)؛ پس طول کد ملاک است، نه حرف بودنش.
    const codeRaw = String(formData.part_code || '').replace(/[\s\-.]+/g, '').toUpperCase();
    // در ویرایش، پیشوند خودِ همان قطعه قفل می‌شود؛ حتی وقتی کاربر وسط تایپ یک رقم را پاک کرده باشد.
    const codePrefix = (formData.id && codeRaw.length >= 3)
        ? codeRaw.slice(0, 3)
        : ((currentConfig && currentConfig.prefix) || 'PRT');

    const formOverlay = isFormOpen ? ReactDOM.createPortal(
        <div className="entry-overlay-backdrop" onClick={(e) => { if (e.target === e.currentTarget) requestCloseOverlay(); }}>
            <div className="entry-overlay-dialog" role="dialog" aria-modal="true" aria-label={formData.id ? 'ویرایش قطعه' : 'ثبت قطعه جدید'} data-testid="entry-form-overlay">
                <div className="h-1 w-full bg-gradient-to-r from-nexus-primary to-purple-600 shrink-0"></div>

                {/* سربرگ ثابت صفحهٔ ورود */}
                <div className="entry-overlay-header">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-base lg:text-lg font-bold text-white flex items-center gap-2">
                            <span>{formData.id ? 'ویرایش قطعه' : 'ثبت قطعه جدید'}</span>
                        </h2>
                        <div className="flex items-center gap-2 bg-nexus-accent/10 border border-nexus-accent/30 rounded-lg px-3 py-1">
                            <span className="text-[10px] text-nexus-accent font-bold">{formData.id ? 'کد اختصاصی:' : 'کد ۱۲ کاراکتری:'}</span>
                            <window.PartCodeEditor
                                prefix={codePrefix}
                                value={formData.part_code}
                                onChange={(next) => handleChange('part_code', next)}
                                disabled={!serverStatus}
                                error={!!errors.part_code}
                                partId={formData.id}
                                partType={formData.type}
                            />
                        </div>
                        <window.GuideHelp section="entry" label="ورود قطعه" />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="hidden sm:inline-block text-[10px] text-gray-400 bg-white/5 border border-white/10 rounded px-2 py-0.5">ESC</span>
                        <button type="button" onClick={requestCloseOverlay} aria-label="بستن فرم ورود" className="text-xs text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition">بستن ×</button>
                    </div>
                </div>

                {/* بدنهٔ اسکرول‌پذیر فرم */}
                <div className="entry-overlay-body entry-form-scroll custom-scroll space-y-4">
                    {showMergeSuggestions && (
                        <window.MergeSuggestions
                            candidates={mergeCandidates}
                            hasMore={mergeResult.hasMore}
                            formData={formData}
                            currentConfig={currentConfig}
                            globalConfig={globalConfig}
                            onMerge={mergeDuplicate}
                        />
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
                            <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2">۱. مشخصات فنی قطعه</div>
                            <div className="flex flex-col">
                                <label className="flex items-center gap-1.5 text-nexus-accent text-xs mb-1 font-bold" data-icon-target="category"><window.IconSvg name={window.IconCatalog.categoryIcon(globalConfig, formData.type)} className="w-4 h-4 shrink-0" />دسته‌بندی قطعه (Component Type)</label>
                                <select value={formData.type} onChange={e => handleChange('type', e.target.value)} disabled={!serverStatus} className="nexus-input w-full px-3 py-2 text-sm appearance-none cursor-pointer font-bold text-yellow-400 bg-slate-900/80 border-nexus-accent/30">
                                    {Object.keys(globalConfig).filter(key => key !== 'General').sort((a, b) => (globalConfig[b].priority || 0) - (globalConfig[a].priority || 0)).map(key => <option key={key} value={key}>{globalConfig[key].label}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <NexusInput label="مقدار (Value) *" value={formData.val} onChange={e => handleChange('val', e.target.value)} placeholder="مثلا 100" disabled={!serverStatus} dir="rtl" error={errors.val} />
                                {(() => {
                                    const baseKeys = ['units', 'paramOptions', 'tolerances', 'packages', 'techs', ...DYNAMIC_FIELDS_MAP.filter(f => f.key.startsWith('list')).map(f => f.key)];
                                    const savedOrder = Array.isArray(currentConfig.fieldOrder) ? currentConfig.fieldOrder : [];
                                    const orderedTechnicalKeys = [
                                        ...savedOrder.filter(k => baseKeys.includes(k)),
                                        ...baseKeys.filter(k => !savedOrder.includes(k)),
                                    ];
                                    return orderedTechnicalKeys.map(k => {
                                        if (!isVisible(k)) return null;
                                        if (k === 'units') return <SearchableDropdown key={k} label={getLabel('units', 'واحد')} icon={window.IconCatalog.listIcon(currentConfig, 'units')} options={currentConfig.units} value={formData.unit} onChange={(val) => handleChange('unit', val)} disabled={!serverStatus} error={errors.unit} />;
                                        if (k === 'paramOptions') return <SearchableDropdown key={k} label={getLabel('paramOptions', currentConfig.paramLabel)} icon={window.IconCatalog.listIcon(currentConfig, 'paramOptions')} options={currentConfig.paramOptions} value={formData.watt} onChange={(val) => handleChange('watt', val)} disabled={!serverStatus} error={errors.watt} />;
                                        if (k === 'tolerances') return <SearchableDropdown key={k} label={getLabel('tolerances', 'تولرانس')} icon={window.IconCatalog.listIcon(currentConfig, 'tolerances')} options={currentConfig.tolerances || []} value={formData.tol} onChange={(val) => handleChange('tol', val)} disabled={!serverStatus} error={errors.tol} />;
                                        if (k === 'packages') return <SearchableDropdown key={k} label={getLabel('packages', 'پکیج (Package)')} icon={window.IconCatalog.listIcon(currentConfig, 'packages')} options={currentConfig.packages} value={formData.pkg} onChange={(val) => handleChange('pkg', val)} disabled={!serverStatus} error={errors.pkg} />;
                                        if (k === 'techs') return <SearchableDropdown key={k} label={getLabel('techs', 'تکنولوژی/نوع دقیق')} icon={window.IconCatalog.listIcon(currentConfig, 'techs')} options={currentConfig.techs} value={formData.tech} onChange={(val) => handleChange('tech', val)} disabled={!serverStatus} error={errors.tech} />;
                                        const field = DYNAMIC_FIELDS_MAP.find(f => f.key === k);
                                        if (!field) return null;
                                        return <NexusSelect key={field.key} label={getLabel(field.key, field.label)} icon={window.IconCatalog.listIcon(currentConfig, field.key)} value={formData[field.stateKey]} options={currentConfig[field.key] || []} onChange={e => handleChange(field.stateKey, e.target.value)} disabled={!serverStatus} error={errors[field.stateKey]} />;
                                    });
                                })()}
                            </div>
                        </div>

                        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-4">
                            <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2">۲. موجودی، قیمت و محل انبار</div>
                            <div className="flex gap-3">
                                <NexusInput label="تعداد *" type="number" value={formData.qty} onChange={e => handleChange('qty', e.target.value)} onKeyPress={preventNonNumeric} className="flex-1" disabled={!serverStatus} error={errors.qty} />
                                <div className="flex-1 relative">
                                    <NexusInput label="حداقل *" type="number" value={formData.min_qty} onChange={e => handleChange('min_qty', e.target.value)} onKeyPress={preventNonNumeric} disabled={!serverStatus} error={errors.min_qty} />
                                    <span className="absolute left-0 top-0"><window.MinimumStockGuide /></span>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <NexusInput label="قیمت قطعه *" value={formData.price_toman} onChange={e => handleChange('price_toman', e.target.value)} disabled={!serverStatus} error={errors.price_toman} className="flex-1" />
                                <NexusInput label="قیمت دلار (تومان) *" value={formData.usd_rate} onChange={e => handleChange('usd_rate', e.target.value)} disabled={!serverStatus} error={errors.usd_rate} className="flex-1" />
                            </div>
                            <div className="flex gap-3">
                                <div className="flex flex-col flex-1">
                                    <label className="text-xs mb-1 block font-medium text-gray-400">انبار</label>
                                    <select
                                        value={warehouseId || ''}
                                        onChange={e => { const next = e.target.value; setWarehouseId(next); handleChange('location', ''); }}
                                        disabled={!serverStatus || !warehouseOptions || warehouseOptions.length === 0}
                                        className="nexus-input w-full px-3 py-2 text-sm appearance-none cursor-pointer"
                                        dir="rtl"
                                    >
                                        {(warehouseOptions || []).filter(w => w.is_active).map(w => (
                                            <option key={`entry-wh-${w.id}`} value={w.id}>{w.name}</option>
                                        ))}
                                    </select>
                                </div>
                                {/* [۰.۲۰۱] آدرس و نام فروشنده با تایپ جست‌وجو می‌شوند تا لیست‌های طولانی هم سریع پیدا شوند. */}
                                <SearchableDropdown label={getLabel('location', 'آدرس نگهداری')} icon={window.IconCatalog.listIcon(currentConfig, 'locations')} value={formData.location} onChange={val => handleChange('location', val)} options={locationOptions} disabled={!serverStatus} error={errors.location} placeholder="تایپ کنید: آدرس این انبار..." />
                                <SearchableDropdown label="نام فروشنده *" value={formData.vendor_name} onChange={val => handleChange('vendor_name', val)} options={vendorOptions} disabled={!serverStatus} error={errors.vendor_name} placeholder="تایپ کنید: نام فروشنده..." />
                            </div>
                            <div className="flex gap-3 items-end">
                                <div className="flex-1"><PersianDatePicker label="تاریخ خرید/فاکتور" value={formData.date} onChange={date => handleChange('date', date)} /></div>
                                <div className="flex-1"><NexusInput label="شماره فاکتور" value={formData.invoice_number} onChange={e => handleChange('invoice_number', e.target.value)} disabled={!serverStatus} placeholder="مثلاً ۱۲۳۴۵" /></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
                        <div className="text-xs font-bold text-nexus-accent border-b border-white/10 pb-2 mb-3">۳. پروژه، توضیحات و لینک‌های خرید</div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <NexusInput label="پروژه / دلیل خرید" value={formData.reason} onChange={e => handleChange('reason', e.target.value)} disabled={!serverStatus} />
                                <label className="block text-xs text-gray-400">توضیحات قطعه (اختیاری)<textarea aria-label="توضیحات قطعه" className="nexus-input w-full px-3 py-2 mt-1 text-sm" rows="2" maxLength="5000" value={formData.part_description || ''} onChange={e => handleChange('part_description', e.target.value)} disabled={!serverStatus} /></label>
                            </div>
                            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                <label className="text-nexus-accent text-xs mb-2 block font-bold">لینک‌های خرید (اختیاری - حداکثر ۵ مورد)</label>
                                <div className="flex gap-2 mb-2">
                                    <input className="nexus-input flex-1 px-3 py-2 text-xs ltr placeholder-gray-600" placeholder="https://..." value={linkInput} onChange={e => setLinkInput(e.target.value)} />
                                    <button type="button" onClick={handleAddLink} className="bg-nexus-primary hover:bg-indigo-600 text-white p-2 rounded-lg transition disabled:opacity-50" disabled={formData.purchase_links.length >= 5}><i data-lucide="plus" className="w-4 h-4"></i></button>
                                </div>
                                <div className="space-y-1.5">
                                    {formData.purchase_links.map((link, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-black/20 p-2 rounded-lg text-xs group">
                                            <a href={link} target="_blank" className="text-blue-400 truncate max-w-[260px] hover:underline" rel="noreferrer">{link}</a>
                                            <button type="button" onClick={() => handleRemoveLink(idx)} className="text-gray-500 hover:text-red-400 transition"><i data-lucide="x" className="w-3.5 h-3.5"></i></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* فوتر ثابت */}
                <div className="entry-overlay-footer">
                    <span className="text-[11px] text-gray-400">با زدن دکمهٔ ذخیره، پیش‌نمایش تأیید و کد ۱۲ کاراکتری نمایش داده می‌شود.</span>
                    <div className="flex items-center gap-2">
                        <button type="button" onClick={requestCloseOverlay} className="h-10 px-5 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition">انصراف</button>
                        <button type="button" onClick={handleSubmit} disabled={!serverStatus} className={`h-10 px-7 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${formData.id ? 'bg-gradient-to-r from-orange-500 to-amber-600' : 'bg-gradient-to-r from-nexus-primary to-purple-600'} disabled:opacity-50`}>{serverStatus ? (formData.id ? 'ذخیره تغییرات' : 'ذخیره در انبار') : 'سرور قطع است'}</button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    ) : null;

    return (
        <ErrorBoundary>
            <div className="entry-page-container">
                {/* پیش‌نمایش هم باید بیرون context لایه‌ای صفحهٔ اصلی باشد تا پشت فرم z-90 نیفتد. */}
                {showSummary ? ReactDOM.createPortal(
                    <SummaryModal isOpen={showSummary} onClose={() => setShowSummary(false)} onConfirm={handleFinalSubmit} data={formData} globalConfig={globalConfig} />,
                    document.body
                ) : null}
                {formOverlay}

                <window.PartsCompareUi compare={compare} globalConfig={globalConfig} />

                <div className="flex-1 p-4 sm:p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <div className="col-span-12 flex flex-col entry-list-container">
                            <div className="glass-panel entry-list-card rounded-2xl flex flex-col relative">
                                <window.EntrySearchPanel tokens={entrySearchTokens} setTokens={setEntrySearchTokens} error={entrySearch.error} oldFiltersActive={Boolean(codeFilter.trim() || categoryFilter.trim() || specConditions.some(c => c.value && c.value.trim()))} partCount={filteredTotal} categoryOptions={categoryOptions} />

                                <div ref={newPartRowRef} className="entry-newpart-row flex flex-wrap items-center justify-between gap-2 border-b border-white/10">
                                    <div className="px-3 py-2 flex items-center gap-2">
                                        <button type="button" onClick={openNewPartOverlay} disabled={!serverStatus} aria-label="ثبت قطعه جدید" className="bg-gradient-to-r from-nexus-primary to-purple-600 hover:brightness-110 text-white font-bold rounded-lg px-4 py-2 text-xs shadow-lg flex items-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed">
                                            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                                            <span>ثبت قطعه جدید</span>
                                        </button>
                                        <window.PartsCompareToggleButton testId="entry-compare-toggle" pressed={compareMode} count={compareParts.length} onToggle={toggleCompareMode} />
                                    </div>
                                    <div className="entry-receipts-inline">
                                        <window.EntryReceipts selected={entrySelection} setSelected={setEntrySelection} serverStatus={serverStatus} user={props.user} onRecorded={loadData} vendorOptions={vendorOptions} warehouses={warehouseOptions} defaultWarehouseId={warehouseId} />
                                    </div>
                                </div>

                                <ActiveFiltersBar codeFilter={codeFilter} categoryFilter={categoryFilter} specConditions={specConditions} onClearCode={() => clearFilterGroup('code')} onClearCategory={() => clearFilterGroup('category')} onRemoveSpec={removeSpecCondition} />

                                {/* هدر لیست ۸ستونه — بک‌گراند مات و کاملاً solid تا هنگام اسکرول با متن قطعات قاطی نشود */}
                                <div className="grid grid-cols-12 gap-2 bg-[#0d1320] p-3 border-b border-white/5 text-[11px] text-gray-400 font-bold items-center sticky z-20 entry-list-header">
                                    <div className="col-span-2 text-right pr-2 flex items-center gap-2 relative">
                                        <span>کد اختصاصی</span>
                                        <div className={`filter-icon-btn ${activeFilterPopup === 'code' ? 'active' : ''} ${codeFilter ? 'has-value' : ''}`} onClick={(e) => { e.stopPropagation(); toggleFilterPopup('code'); }}><i data-lucide="filter" className="w-3.5 h-3.5"></i></div>
                                        {activeFilterPopup === 'code' && (
                                            <FilterPopup title="جستجوی کد" onClear={() => clearFilterGroup('code')}>
                                                <input className="nexus-input w-full px-2 py-1.5 text-xs" autoFocus placeholder="جستجو..." value={codeFilter} onChange={e => setCodeFilter(e.target.value)} />
                                            </FilterPopup>
                                        )}
                                    </div>

                                    <window.EntryCategoryFilter categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} categoryOptions={categoryOptions} activeFilterPopup={activeFilterPopup} toggleFilterPopup={toggleFilterPopup} clearFilterGroup={clearFilterGroup} />

                                    <div className="col-span-2 text-right flex items-center gap-2 relative">
                                        <span>مشخصات فنی</span>
                                        <div className={`filter-icon-btn ${activeFilterPopup === 'specs' ? 'active' : ''} ${specConditions.some(c => c.value && c.value.trim() !== '') ? 'has-value' : ''}`} onClick={(e) => { e.stopPropagation(); toggleFilterPopup('specs'); }}><i data-lucide="filter" className="w-3.5 h-3.5"></i></div>
                                        {activeFilterPopup === 'specs' && (
                                            <FilterPopup title="جستجوی پیشرفته مشخصات" width="300px" onClear={() => clearFilterGroup('specs')}>
                                                {specConditions.map((cond, index) => (
                                                    <div key={cond.id} className="condition-row">
                                                        {index > 0 && <div className="condition-connector"><button className={`logic-btn ${cond.logic.toLowerCase()}`} onClick={(e) => { e.stopPropagation(); toggleSpecLogic(cond.id); }}>{cond.logic}</button></div>}
                                                        <div className="relative">
                                                            <input className="nexus-input w-full px-2 py-1.5 pl-8 text-xs" placeholder={index === 0 ? "مثلاً: 100k 0805" : "شرط بعدی..."} value={cond.value} onChange={e => updateSpecCondition(cond.id, e.target.value)} autoFocus={index === specConditions.length - 1} />
                                                            {specConditions.length > 1 && <button className="remove-condition-btn" onClick={(e) => { e.stopPropagation(); removeSpecCondition(cond.id); }} title="حذف این شرط"><i data-lucide="trash-2" className="w-3.5 h-3.5"></i></button>}
                                                        </div>
                                                    </div>
                                                ))}
                                                <button className="add-condition-btn mt-2" onClick={(e) => { e.stopPropagation(); addSpecCondition(); }}><i data-lucide="plus" className="w-3.5 h-3.5"></i><span>افزودن شرط جدید</span></button>
                                            </FilterPopup>
                                        )}
                                    </div>

                                    <div className="col-span-2 text-right entry-description-cell">توضیحات</div>
                                    <div className="col-span-1 text-center">تعداد</div>
                                    <div className="col-span-1 text-center">قیمت واحد</div>
                                    <div className="col-span-1 text-center">قیمت دلاری</div>
                                    <div className="col-span-1 text-center">عملیات</div>
                                </div>

                                <div ref={listScrollRef} className="entry-list-scroll custom-scroll flex-1 min-h-0" onScroll={handleListScroll}>
                                <div className="entry-list-rows p-2 space-y-0.5">
                                    <window.EntryProjectRows rows={projectEntry.rows} warehouses={warehouseOptions} onReceive={projectEntry.receive} onEdit={projectEntry.edit} openRequest={projectEntry.openRequest}
                                        onDuplicate={projectEntry.duplicate} onDelete={projectEntry.remove} onChanged={projectEntry.refresh} projectConfig={props.projectConfig} globalConfig={globalConfig} serverStatus={serverStatus} />
                                    {renderedParts.length > 0 ? (
                                        renderedParts.map(p => {
                                            const pCode = getPartCode(p, globalConfig);
                                            // قیمت و نرخ دلار خرید همان مقدار تاریخی ثبت‌شدهٔ قطعه است؛
                                            // نرخ دلار روز/زنده در این ستون استفاده نمی‌شود.
                                            const purchasePrice = Number(p.toman_price);
                                            const purchaseUsdRate = Number(p.usd_rate);
                                            const purchaseUsdPrice = purchasePrice > 0 && purchaseUsdRate > 0 ? (purchasePrice / purchaseUsdRate) : null;
                                            return (
                                                <div key={p.id} data-testid="entry-part-row" onClick={compareMode ? () => toggleComparePart(p) : undefined} onDoubleClick={(event) => handlePartRowDoubleClick(event, p)} className={`grid grid-cols-12 gap-2 items-center py-1.5 px-2 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5 transition-all cursor-pointer ${formData.id === p.id ? 'bg-nexus-primary/10 !border-nexus-primary/50' : ''} ${compareMode && isCompareSelected(p.id) ? '!border-nexus-accent/60 bg-nexus-accent/10' : ''}`}>
                                                    <div dir="ltr" className="col-span-2 text-right text-nexus-accent font-mono text-[14px] font-bold tracking-tighter">
                                                        {compareMode && (
                                                            <window.PartsCompareCheckbox testId="entry-compare-checkbox" selected={isCompareSelected(p.id)} onToggle={(e) => { e.stopPropagation(); toggleComparePart(p); }} />
                                                        )}
                                                        {pCode}
                                                    </div>
                                                    <window.EntryCategoryCell part={p} config={globalConfig} />
                                                    {/* [۰.۲.۱۵] آیکون همهٔ لیست‌های فنی بدون تکرار دسته؛ دسته در ستون جداست */}
                                                    <div className="col-span-2 text-right flex flex-col justify-center gap-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-white text-lg font-black ltr font-sans tracking-wide">{p.val}</span>
                                                        </div>
                                                        <window.SpecLine item={p} config={globalConfig} variant="inline" testId="entry-part-specs" />
                                                    </div>
                                                    <div data-label="توضیحات" className="col-span-2 text-right text-xs text-gray-300 entry-description-cell">
                                                        {p.part_description ? <span title={p.part_description} className="block truncate">{p.part_description}</span> : <span className="text-gray-600">—</span>}
                                                    </div>
                                                    <div data-label="تعداد" className="col-span-1 text-center"><window.StockBreakdown partId={p.id} quantity={p.quantity} isLow={p.quantity < p.min_quantity} /></div>
                                                    <div data-label="قیمت واحد" className="col-span-1 text-center text-[10px] text-amber-400 ltr font-mono whitespace-nowrap">{(p.toman_price || 0).toLocaleString()} <span className="text-[10px]">تومان</span></div>
                                                    <div data-label="قیمت دلاری" className="col-span-1 text-center text-xs text-sky-400 font-mono">
                                                        <span dir="ltr" className="inline-flex items-center justify-center gap-1">
                                                            {purchaseUsdPrice != null && <i data-lucide="dollar-sign" aria-hidden="true" className="w-3 h-3 shrink-0"></i>}
                                                            <span>{formatEntryUsdPrice(purchaseUsdPrice, globalConfig)}</span>
                                                        </span>
                                                    </div>
                                                    <div className="col-span-1 flex justify-center gap-1">
                                                        <button onClick={(e) => { e.stopPropagation(); setEntrySelection(p); }} disabled={!serverStatus} title="افزودن موجودی" aria-label="افزودن موجودی" className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></button>
                                                        <button onClick={(e) => { e.stopPropagation(); openEditOverlay(p); }} disabled={!serverStatus} title="ویرایش" aria-label="ویرایش" className="w-7 h-7 rounded-full bg-nexus-primary/20 text-nexus-primary hover:bg-nexus-primary hover:text-white flex items-center justify-center transition-all shadow-lg hover:shadow-primary/50 disabled:opacity-30 disabled:cursor-not-allowed"><i data-lucide="pencil" className="w-5 h-5"></i></button>
                                                        <button onClick={(e) => { e.stopPropagation(); openCopyOverlay(p); }} disabled={!serverStatus} title="کپی قطعه" aria-label="کپی قطعه" className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"><svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg></button>
                                                        <button onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }} disabled={!serverStatus} title="حذف" aria-label="حذف" className="w-7 h-7 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"><i data-lucide="trash-2" className="w-5 h-5"></i></button>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4 opacity-40 animate-in fade-in zoom-in-95">
                                            <i data-lucide="search-x" className="w-16 h-16"></i>
                                            <div className="flex flex-col items-center"><span className="text-sm font-bold">نتیجه‌ای یافت نشد</span><span className="text-[10px]">شرط‌های جستجو را تغییر دهید</span></div>
                                        </div>
                                    )}
                                    {(hasMoreParts || isLoadingMore || renderLimit < visibleParts.length) && (
                                        <div ref={loadMoreRef} data-testid="entry-load-more" className="flex flex-wrap items-center justify-center gap-3 py-3 text-xs text-gray-400 border-t border-white/5">
                                            <span>نمایش {renderedParts.length} از {filteredTotal} قطعه</span>
                                            <button type="button" disabled={isLoadingMore} onClick={handleNeedMoreRows} className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-nexus-accent border border-white/10 font-bold transition disabled:opacity-50">{isLoadingMore ? 'در حال بارگذاری...' : `نمایش ${Math.min(renderLimit < visibleParts.length ? renderStep : batchSize, Math.max(0, filteredTotal - renderedParts.length))} مورد بعدی`}</button>
                                        </div>
                                    )}
                                </div>
                                </div>
                                {/* فوتر پایین کارت، خارج از ناحیهٔ اسکرول لیست */}
                                <div className="entry-list-footer flex items-center justify-between gap-2 px-4 py-2 border-t border-white/5 text-[11px] text-gray-400">
                                    <span className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-nexus-primary animate-pulse"></span>
                                        تعداد قطعات موجود: <span className="text-nexus-accent font-bold">{totalPartsCount}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    );
};

window.EntryPage = EntryPage;
