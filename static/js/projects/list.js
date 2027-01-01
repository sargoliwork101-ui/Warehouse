// ====================================================================================================
// نسخه: 0.2.31
// فایل: projects/list.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// نمای «لیست پروژه‌ها» (کارت‌ها، جستجو، مودال ایجاد پروژه) از صفحهٔ پروژه‌ها.
// این بخش از «projects/page.js» جدا شده و یک تابع خالص از شیء logic است؛
// هیچ خطی از منطق یا JSX تغییر نکرده، فقط محل تعریف جابه‌جا شده است.
// ====================================================================================================

window.renderProjectsList = (logic, onProjectEntryRequest = null) => {
    const UsdRateLine = window.UsdRateLine;

    const {
        view, setView,
        usdDisplay, manualUsd,
        searchTerm, setSearchTerm,
        liveUsdRate,
        isModalOpen, setIsModalOpen,
        projectForm, setProjectForm,
        projectCodeError, projectAttributeError,
        projectCategories, projectFieldKeys, projectListLabels, selectedProjectConfig,
        openProjectForm, handleProjectCategoryChange, handleProjectAttributeChange,
        activeProject,
        bomItems, setBomItems,
        extraCosts, setExtraCosts,
        searchInventory, setSearchInventory,
        isSaving,
        productionCount, setProductionCount,
        shortageData, setShortageData,
        isDeducting,
        conversionRate, setConversionRate,
        partProfit, setPartProfit,
        draggedIndex,
        SpecBadges,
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
        projects, loadProjects,
        toShamsi
    } = logic;

    return (
            <div className={`flex-1 p-8 pb-20 overflow-y-auto custom-scroll text-right ${(!manualUsd.selection || manualUsd.selection.kind === 'site') && (manualUsd.selection ? manualUsd.selection.status : usdDisplay.status) === 'offline' ? 'usd-warning-background' : ''}`} dir="rtl">
                {/* بخش هدر صفحه لیست */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between mb-8 gap-4 pb-6 border-b border-white/5">
                    <div>
                        <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                            <i data-lucide="briefcase" className="w-8 h-8 text-nexus-primary"></i>
                            پروژه ها و لیست BOM<window.GuideHelp section="projects" label="پروژه‌ها" />
                        </h2>
                        <p className="text-gray-400 text-sm mt-1">
                            مدیریت تولید و آنالیز هزینه در سیستم H&Y — نرخ دلار:{' '}
                            <UsdRateLine price={usdDisplay.price} status={usdDisplay.status}
                                         loading={usdDisplay.status === 'fetching'} updatedAt={usdDisplay.updatedAt} errorCode={usdDisplay.errorCode} onEdit={manualUsd.edit} manual={manualUsd.manual} selection={manualUsd.selection} />
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full md:w-auto">
                        <div className="relative w-full sm:w-64">
                            <i data-lucide="search" className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"></i>
                            <input 
                                type="text" placeholder="جستجوی پروژه..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:border-nexus-primary outline-none"
                                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button 
                            className="bg-nexus-primary hover:bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2"
                            onClick={() => openProjectForm()}
                        >
                            <i data-lucide="plus" className="w-5 h-5"></i> پروژه جدید
                        </button>
                        <window.ProjectsBomImport loadProjects={logic.loadProjects} handleOpenBOM={handleOpenBOM} />
                        <window.ProjectsStockEntry projects={projects} onSaved={loadProjects} />
                    </div>
                </div>

                {/* شبکه کارت‌های پروژه */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map(p => {
                        const hasBOM = (p.bom_count || 0) > 0;
                        // [۰.۱۸۶] دو هزینهٔ «یک عدد محصول» از سرور: قطعات، و تمام‌شده (قطعات + جانبی).
                        // پشتیبان: اگر سرور قدیمی بود، از جمع پارت ÷ تعداد تولید حساب می‌شود.
                        const prodCount = Math.max(1, parseInt(p.production_count, 10) || 1);
                        const batchUsd = parseFloat(p.total_price_usd_live != null ? p.total_price_usd_live : (p.total_price_usd || 0));
                        const unitPartsUsd = parseFloat(p.parts_usd_live != null ? p.parts_usd_live : 0);
                        const unitCostUsd = parseFloat(p.unit_cost_usd_live != null ? p.unit_cost_usd_live : (batchUsd / prodCount));
                        const cRate = parseFloat(p.conversion_rate || 0);
                        const pProfit = parseFloat(p.part_profit || 0);
                        // عدد تومانی فقط با نرخ دلار واقعی؛ تا آن لحظه هیچ عددی نشان داده نمی‌شود.
                        const rateReady = parseFloat(liveUsdRate) > 0;
                        const finalUnitToman = rateReady ? unitCostUsd * liveUsdRate * (1 + cRate / 100) * (1 + pProfit / 100) : null;

                        return (
                            <div key={p.id} onClick={() => handleOpenBOM(p)} className="glass-panel p-5 rounded-[2rem] border border-white/5 hover:border-nexus-primary/40 transition-all group flex flex-col h-[280px] shadow-xl overflow-hidden relative cursor-pointer">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-nexus-primary/5 blur-3xl -z-10 group-hover:bg-nexus-primary/10 transition-all"></div>
                                
                                <div className="flex justify-between items-start mb-3 relative z-10">
                                    <div className="flex flex-col items-start min-w-0 pl-2">
                                        <h3 className="text-lg font-black text-white truncate">{p.name}</h3>
                                        {p.code ? (
                                            <span dir="ltr" className="text-[9.5px] font-mono font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 rounded-md px-1.5 py-0.5 mt-1">{p.code}</span>
                                        ) : (
                                            <span className="text-[9.5px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-md px-1.5 py-0.5 mt-1">بدون کد</span>
                                        )}
                                    </div>
                                    
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-xl p-1 backdrop-blur-md absolute left-0 top-0">
                                        <button onClick={(e) => handleDuplicateProject(e, p.id)} title="کپی" className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500 hover:text-white transition-all"><i data-lucide="copy" className="w-4 h-4"></i></button>
                                        {p.code && (
                                            <button onClick={(e) => { e.stopPropagation(); if (onProjectEntryRequest) onProjectEntryRequest(p.id, 'stock'); }} title="ورود محصول به انبار" className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all"><i data-lucide="package-plus" className="w-4 h-4"></i></button>
                                        )}
                                        <button onClick={(e) => { e.stopPropagation(); openProjectForm(p); }} title="ویرایش" className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-500 hover:text-white transition-all"><i data-lucide="edit-3" className="w-4 h-4"></i></button>
                                        <button onClick={(e) => handleDeleteProject(e, p.id)} title="حذف" className="p-1.5 rounded-lg text-red-400 hover:bg-red-500 hover:text-white transition-all"><i data-lucide="trash-2" className="w-4 h-4"></i></button>
                                    </div>
                                </div>

                                <p className="text-gray-400 text-[11px] leading-relaxed line-clamp-2 mb-4 h-8">{p.description || 'توضیحات ثبت نشده...'}</p>
                                
                                <div className="flex flex-wrap gap-2 mb-auto">
                                    <div className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 flex items-center gap-1.5">
                                        <i data-lucide="layers" className="w-3 h-3 text-indigo-400"></i>
                                        <span className="text-[10px] text-gray-300 font-bold">{p.total_parts_count || 0} <span className="text-gray-500 font-normal">قطعه</span></span>
                                    </div>
                                    <div className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 flex items-center gap-1.5">
                                        <i data-lucide="list" className="w-3 h-3 text-blue-400"></i>
                                        <span className="text-[10px] text-gray-300 font-bold">{p.bom_count || 0} <span className="text-gray-500 font-normal">تنوع</span></span>
                                    </div>
                                    {p.code && (
                                        <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1.5" data-product-stock-chip={p.id}>
                                            <i data-lucide="package" className="w-3 h-3 text-emerald-400"></i>
                                            {/* [۰.۱۹۸] با کلیک روی عدد، سهم هر انبار باز می‌شود (همان کارت قطعه‌ها) */}
                                            {window.StockBreakdown ? (
                                                <window.StockBreakdown
                                                    partId={p.id}
                                                    quantity={parseInt(p.stock_quantity || 0, 10)}
                                                    endpoint={`/projects/${p.id}/stock_breakdown`}
                                                    title="موجودی محصول در انبارها"
                                                />
                                            ) : (
                                                <span className="text-[10px] text-emerald-300 font-bold">{parseInt(p.stock_quantity || 0, 10)}</span>
                                            )}
                                            <span className="text-[10px] text-emerald-500/70 font-normal">در انبار</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-white/5 mt-2 flex justify-between items-end relative z-10">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[9px] text-gray-500 font-bold">آخرین تغییر:</span>
                                        <span className="text-[10px] text-gray-400 font-mono bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                                            {toShamsi ? toShamsi(p.last_modified) : p.last_modified}
                                        </span>
                                    </div>

                                    {hasBOM ? (
                                        <div className="flex flex-col items-end gap-1 min-w-[150px]">
                                            <div className="w-full flex items-center justify-between gap-3 text-[9px]">
                                                <span className="text-gray-500 font-bold">قطعات (یک عدد)</span>
                                                <span className="text-gray-300 font-mono font-bold" dir="ltr">${unitPartsUsd.toFixed(2)}</span>
                                            </div>
                                            <div className="w-full flex items-center justify-between gap-3 text-[9px]">
                                                <span className="text-gray-500 font-bold">تمام‌شده (یک عدد)</span>
                                                <span className="text-emerald-400 font-mono font-bold" dir="ltr">${unitCostUsd.toFixed(2)}</span>
                                            </div>
                                            {finalUnitToman != null ? (
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-xl font-black text-emerald-400 tracking-tight">{Math.round(finalUnitToman).toLocaleString()}</span>
                                                    <span className="text-[9px] text-emerald-500/70 font-bold">تومان</span>
                                                </div>
                                            ) : (
                                                <div className="text-[9px] text-gray-500 font-bold">
                                                    در انتظار نرخ دلار…
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1 py-1 px-2 rounded-lg bg-amber-500/10 border border-amber-500/10">
                                            <span className="text-[10px] text-amber-500 font-bold">BOM خالی</span>
                                            <i data-lucide="alert-circle" className="w-3 h-3 text-amber-500"></i>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* مودال ایجاد/ویرایش پروژه */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <div className="glass-panel border border-white/10 p-8 rounded-[2.5rem] max-w-md w-full shadow-2xl bg-[#0f172a]/95 text-right animate-scale-in" onClick={e => e.stopPropagation()}>
                            <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                                {projectForm.id ? <i data-lucide="edit-3" className="text-blue-400"></i> : <i data-lucide="folder-plus" className="text-emerald-400"></i>}
                                {projectForm.id ? 'ویرایش پروژه' : 'پروژه جدید'}
                            </h3>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 mr-2">نام پروژه *</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:border-nexus-primary" value={projectForm.name} onChange={e => setProjectForm({...projectForm, name: e.target.value})} placeholder="نام مدل یا نام مشتری..." />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 mr-2">دستهٔ پروژه *</label>
                                    <select data-project-category value={projectForm.category || 'PRJ'}
                                        onChange={e => handleProjectCategoryChange(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-white outline-none focus:border-nexus-primary">
                                        {Object.entries(projectCategories).map(([key, settings]) => (
                                            <option key={key} value={key}>{settings.label || key} ({key})</option>
                                        ))}
                                    </select>
                                </div>
                                {projectFieldKeys.length > 0 && (
                                    <div className="space-y-3 border-t border-white/5 pt-4">
                                        <h4 className="text-xs font-bold text-gray-400">مشخصات همین دسته</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {projectFieldKeys.map(key => {
                                                const field = selectedProjectConfig.fields?.[key] || {};
                                                const label = field.label || (key === 'paramOptions' && selectedProjectConfig.paramLabel) || projectListLabels[key];
                                                return <NexusSelect key={key} label={`${label}${field.required ? ' *' : ''}`}
                                                    options={selectedProjectConfig[key] || []}
                                                    value={projectForm.attributes?.[key] || ''}
                                                    onChange={e => handleProjectAttributeChange(key, e.target.value)} />;
                                            })}
                                        </div>
                                    </div>
                                )}
                                {projectAttributeError && <p data-project-attribute-error role="alert" className="text-[10px] text-red-300 font-bold">{projectAttributeError}</p>}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 mr-2">کد پروژه <span className="text-amber-400">*</span></label>
                                    <div className="flex items-center gap-2">
                                        <input dir="ltr" maxLength={12}
                                            className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-center text-white font-mono font-bold tracking-widest outline-none focus:border-nexus-primary"
                                            value={projectForm.code || ''}
                                            data-project-code-error={projectCodeError || undefined}
                                            onChange={e => {
                                                setProjectCodeError('');
                                                setProjectForm({...projectForm, code: e.target.value.toUpperCase().replace(/\s/g, '')});
                                            }}
                                            placeholder="PRJ000000001" />
                                        <span className="text-[10px] text-gray-500 font-mono shrink-0">{(projectForm.code || '').length} / 12</span>
                                    </div>
                                    {(() => {
                                        const code = (projectForm.code || '').toUpperCase();
                                        if (!code) return <p className="text-[10px] text-amber-400/90 font-bold mr-2">سه کاراکتر (حرف/رقم/نماد) + نه رقم (مثل PRJ000000001) — برای پروژهٔ جدید اجباری است.</p>;
                                        if (!/^[^\s\-.]{3}[0-9]{9}$/.test(code)) return <p className="text-[10px] text-rose-400 font-bold mr-2">قالب درست نیست: ۳ کاراکتر (حرف/رقم/نماد) + ۹ رقم، بدون فاصله و خط تیره.</p>;
                                        return <p className="text-[10px] text-emerald-400 font-bold mr-2">✓ قالب درست است؛ یکتایی را سرور هنگام ذخیره بررسی می‌کند.</p>;
                                    })()}
                                    {projectCodeError && <p data-project-code-error={projectCodeError} role="alert" className="text-[10px] text-red-300 font-bold mr-2">{projectCodeError}</p>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 mr-2">توضیحات</label>
                                    <textarea className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white text-sm min-h-[120px] resize-none outline-none focus:border-nexus-primary" value={projectForm.description} onChange={e => setProjectForm({...projectForm, description: e.target.value})} />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-300 font-bold hover:bg-white/10 transition">انصراف</button>
                                    <button onClick={handleSaveProject} className="flex-[2] py-4 rounded-2xl bg-nexus-primary text-white font-black shadow-lg hover:bg-indigo-600 transition">ذخیره نهایی</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
    );
};
