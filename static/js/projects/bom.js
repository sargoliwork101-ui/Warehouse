// ====================================================================================================
// نسخه: 0.131
// فایل: projects/bom.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// نمای «جزئیات پروژه / BOM Editor» از صفحهٔ پروژه‌ها.
// این بخش از «projects/page.js» جدا شده و یک تابع خالص از شیء logic است؛
// هیچ خطی از منطق یا JSX تغییر نکرده، فقط محل تعریف جابه‌جا شده است.
// ====================================================================================================

window.renderProjectsBOM = (logic) => {
    const UsdRateLine = window.UsdRateLine;

    const {
        view, setView,
        usdDisplay, manualUsd,
        searchTerm, setSearchTerm,
        liveUsdRate,
        isModalOpen, setIsModalOpen,
        projectForm, setProjectForm,
        activeProject,
        bomItems, setBomItems,
        extraCosts, setExtraCosts,
        components, addComponentByCode, updateComponentQty, removeComponent,
        projects,
        searchInventory, setSearchInventory,
        isSaving,
        productionCount, setProductionCount,
        shortageData, setShortageData, shortageInfo, finalQuantities, updateFinalQuantity, handlePrintShortages, handleExportShortages,
        isDeducting,
        conversionRate, setConversionRate,
        partProfit, setPartProfit,
        draggedIndex,
        onDragStart,
        onDragOver,
        onDrop,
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
        toShamsi
    } = logic;
    // [۰.۱۸۶] تا نرخ دلار واقعی نرسد هیچ مبلغ تومانی نشان داده نمی‌شود (نه صفر، نه عدد ساختگی).
    const rateReady = parseFloat(liveUsdRate) > 0;
    // [۰.۱۸۸] در همان کادر جستجو، کد پروژه هم پیدا می‌شود تا به‌عنوان زیرپروژه اضافه شود
    const searchCode = (searchInventory || '').trim().toUpperCase();
    const projectMatches = searchCode ? (projects || []).filter(p => (p.code || '').toUpperCase().includes(searchCode)
        && (!activeProject || p.id !== activeProject.id)
        && !(components || []).some(c => c.child_id === p.id)).slice(0, 5) : [];

    return (
        <div className={`flex-1 p-8 pb-20 overflow-y-auto custom-scroll text-right ${(!manualUsd.selection || manualUsd.selection.kind === 'site') && (manualUsd.selection ? manualUsd.selection.status : usdDisplay.status) === 'offline' ? 'usd-warning-background' : ''}`} dir="rtl">
            {/* نوار ابزار بالای صفحه جزئیات */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                <div className="flex items-center gap-4">
                    <button onClick={() => setView('list')} className="p-3 rounded-2xl bg-white/5 text-gray-400 hover:text-white transition-all hover:bg-white/10"><i data-lucide="arrow-right" className="w-6 h-6"></i></button>
                    <div>
                        <h2 className="text-2xl font-black text-white">{activeProject?.name}</h2>
                        <p className="text-xs text-nexus-accent font-bold mt-1 tracking-widest uppercase italic">BOM Editor Mode | H&Y System</p>
                        <p className="text-[11px] text-gray-400 mt-1 font-medium">
                            نرخ دلار:{' '}
                            <UsdRateLine price={usdDisplay.price} status={usdDisplay.status}
                                         loading={usdDisplay.status === 'fetching'} updatedAt={usdDisplay.updatedAt} errorCode={usdDisplay.errorCode} onEdit={manualUsd.edit} manual={manualUsd.manual} selection={manualUsd.selection} />
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        key={`save-btn-${isSaving}`}
                        onClick={saveBOMDetails} 
                        disabled={isSaving} 
                        className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2"
                    >
                        {isSaving ? (
                            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <i data-lucide="save" className="w-5 h-5 text-nexus-accent"></i>
                        )}
                        ذخیره نهایی و خروج
                    </button>
                </div>
            </div>

            {/* بخش اصلی ویرایشگر */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                
                {/* ستون راست: جدول قطعات و هزینه‌ها */}
                <div className="xl:col-span-8 space-y-6">
                    <div className="glass-panel rounded-[2rem] border border-white/5 overflow-hidden">
                        {/* هدر جدول و جستجوی قطعه */}
                        <div className="p-6 bg-white/5 border-b border-white/5 flex justify-between items-center">
                            <h3 className="font-bold text-white flex items-center gap-2"><i data-lucide="package" className="w-5 h-5 text-nexus-primary"></i> لیست قطعات پروژه</h3>
                            <div className="relative w-80">
                                <i data-lucide="search" className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500"></i>
                                <input 
                                    type="text" placeholder="افزودن قطعه (نام، کد یا مشخصات)..."
                                    className="w-full bg-black/40 border border-white/5 rounded-xl py-2 pr-9 pl-3 text-xs text-white outline-none focus:border-nexus-primary"
                                    value={searchInventory} onChange={(e) => setSearchInventory(e.target.value)}
                                />
                                {/* دراپ‌داون نتایج جستجو */}
                                {searchInventory && (
                                    <div className="absolute top-full mt-2 left-0 right-0 glass-panel rounded-xl border border-white/10 shadow-2xl z-50 p-2 overflow-hidden bg-[#1e293b]">
                                        {projectMatches.length > 0 && (
                                            <div className="mb-1 border-b border-white/10 pb-1">
                                                <div className="px-2 py-1 text-[9px] font-black text-indigo-300">پروژه‌ها (به‌عنوان زیرپروژه)</div>
                                                {projectMatches.map(pr => (
                                                    <div key={`search-prj-${pr.id}`} onClick={() => { addComponentByCode(pr.code); setSearchInventory(''); }}
                                                         className="p-3 hover:bg-indigo-500/20 rounded-lg cursor-pointer flex justify-between items-center transition-colors">
                                                        <div className="flex flex-col text-right flex-1">
                                                            <span className="text-xs font-bold text-white">{pr.name}</span>
                                                            <div className="flex gap-2 items-center mt-1">
                                                                <span className="text-[9px] font-mono text-indigo-300">{pr.code}</span>
                                                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 font-bold">زیرپروژه</span>
                                                                <span className="text-[9px] font-mono text-gray-400">${parseFloat(pr.unit_cost_usd_live || 0).toFixed(2)} / عدد</span>
                                                                <span className="text-[9px] text-emerald-400 font-bold">موجودی: {parseInt(pr.stock_quantity || 0, 10)}</span>
                                                            </div>
                                                        </div>
                                                        <i data-lucide="layers" className="w-4 h-4 text-nexus-primary"></i>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {filteredInventory.length > 0 ? filteredInventory.map(p => (
                                            <div key={`search-item-${p.id}`} onClick={() => addPartToBOM(p)} className="p-3 hover:bg-nexus-primary/20 rounded-lg cursor-pointer flex justify-between items-center border-b border-white/5 last:border-0 transition-colors">
                                                <div className="flex flex-col text-right flex-1">
                                                    <span className="text-xs font-bold text-white">{p.val}</span>
                                                    <div className="flex gap-2 items-center mt-1">
                                                        <span className="text-[9px] font-mono text-gray-400">{p.part_code}</span>
                                                        <SpecBadges item={p} />
                                                    </div>
                                                </div>
                                                <i data-lucide="plus" className="w-4 h-4 text-nexus-primary"></i>
                                            </div>
                                        )) : <div className="p-4 text-center text-[10px] text-gray-500 italic">قطعه‌ای با این مشخصات یافت نشد</div>}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* جدول اقلام BOM */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-right border-collapse">
                                <thead className="text-[10px] text-gray-500 uppercase tracking-widest bg-black/20 font-black">
                                    <tr>
                                        <th className="p-4 w-10"></th>
                                        <th className="p-4 font-black">کد اختصاصی</th>
                                        <th className="p-4 font-black text-right font-black">نام و مشخصات فنی</th>
                                        <th className="p-4 font-black text-center">واحد</th>
                                        <th className="p-4 font-black text-center">تعداد</th>
                                        <th className="p-4 font-black text-center">موجودی</th>
                                        <th className="p-4 font-black text-center">قیمت واحد ($)</th>
                                        <th className="p-4 font-black text-center">قیمت کل ($)</th>
                                        <th className="p-4 font-black text-center font-black">قیمت کل (تومان)</th>
                                        <th className="p-4 font-black text-center">عملیات</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-white/5">
                                    {bomItems.map((item, idx) => {
                                        const unitPriceUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
                                        const rowTotalPriceUSD = unitPriceUSD * parseFloat(item.required_qty || 0);
                                        const rowTotalPriceToman = rowTotalPriceUSD * liveUsdRate;
                                        
                                        const totalRequiredInBatch = item.required_qty * productionCount;
                                        const isLowStock = (item.inventory_qty || 0) < totalRequiredInBatch;
                                        
                                        return (
                                            <tr 
                                                key={`bom-item-${item.part_id}`} 
                                                draggable 
                                                onDragStart={(e) => onDragStart(e, idx)}
                                                onDragOver={(e) => onDragOver(e, idx)}
                                                onDrop={(e) => onDrop(e, idx)}
                                                /* [اصلاح شد] اتصال کلاس CSS برای درگ و دراپ */
                                                className={`bom-item-row hover:bg-white/5 cursor-move group font-medium ${draggedIndex === idx ? 'dragging' : ''}`}
                                            >
                                                <td className="p-4 text-gray-600"><i data-lucide="grip-vertical" className="w-4 h-4 opacity-0 group-hover:opacity-100"></i></td>
                                                <td className="p-4 font-mono text-[10px] text-nexus-accent">{item.part_code}</td>
                                                <td className="p-4 text-right">
                                                    <div className="font-bold text-white text-base leading-none">{item.val}</div>
                                                    <SpecBadges item={item} />
                                                </td>
                                                <td className="p-4 text-center text-gray-400">{item.unit || 'عدد'}</td>
                                                <td className="p-4 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <input 
                                                            type="number" className="w-16 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-black outline-none focus:border-nexus-primary transition-all"
                                                            value={item.required_qty} onChange={(e) => updateBOMQty(item.part_id, e.target.value)}
                                                        />
                                                        {productionCount > 1 && <span className="text-[9px] text-gray-500 mt-1">کل پارت: {totalRequiredInBatch}</span>}
                                                    </div>
                                                </td>
                                                <td className={`p-4 text-center font-black ${isLowStock ? 'text-rose-400' : 'text-emerald-400'}`}>
                                                    {item.inventory_qty || 0}
                                                    {isLowStock && <div className="text-[8px] font-black uppercase text-rose-500 flex items-center justify-center gap-0.5"><i data-lucide="alert-triangle" className="w-2 h-2"></i> کسری</div>}
                                                </td>
                                                <td className="p-4 text-center font-mono text-[11px] text-blue-300 font-bold">
                                                    ${unitPriceUSD.toFixed(6)}
                                                </td>
                                                <td className="p-4 text-center font-mono text-[11px] text-nexus-accent font-bold">
                                                    ${rowTotalPriceUSD.toFixed(6)}
                                                </td>
                                                <td className="p-4 text-center font-black text-emerald-400 text-base">
                                                    {Math.round(rowTotalPriceToman).toLocaleString()}
                                                </td>
                                                <td className="p-4 text-center">
                                                    <button onClick={() => removeBOMItem(item.part_id)} className="p-2 text-gray-500 hover:text-red-400 transition-colors"><i data-lucide="trash" className="w-4 h-4"></i></button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {(components || []).map(c => {
                                        const unitUsd = parseFloat(c.unit_usd) || 0;
                                        const qty = parseInt(c.quantity) || 0;
                                        return (
                                            <tr key={`component-${c.child_id}`} className="bg-indigo-500/5 border-r-2 border-indigo-500 font-medium">
                                                <td className="p-4 text-indigo-400"><i data-lucide="layers" className="w-4 h-4"></i></td>
                                                <td className="p-4 font-mono text-[10px] text-indigo-300">{c.code || '—'}</td>
                                                <td className="p-4 text-right">
                                                    <div className="font-bold text-white text-base leading-none">{c.name || 'زیرپروژه'}</div>
                                                    <div className="flex gap-1 mt-1">
                                                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 font-bold whitespace-nowrap">زیرپروژه</span>
                                                        <span className="text-[9px] text-gray-400 whitespace-nowrap">قیمت از خود پروژه</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-center text-gray-400">عدد</td>
                                                <td className="p-4 text-center">
                                                    <input
                                                        type="number" min="1" data-component-qty={c.child_id}
                                                        className="w-14 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-black outline-none focus:border-nexus-primary transition-all"
                                                        value={c.quantity} onChange={(e) => updateComponentQty(c.child_id, e.target.value)}
                                                    />
                                                </td>
                                                <td className="p-4 text-center">
                                                    <span className={`font-black ${(parseInt(c.stock || 0, 10) < qty) ? 'text-rose-400' : 'text-emerald-400'}`}>
                                                        {parseInt(c.stock || 0, 10)}
                                                    </span>
                                                    {(parseInt(c.stock || 0, 10) < qty) && (
                                                        <div className="text-[8px] font-black text-rose-500 flex items-center justify-center gap-0.5">
                                                            <i data-lucide="alert-triangle" className="w-2 h-2"></i> کسری
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-4 text-center font-mono text-[11px] text-blue-300 font-bold">
                                                    ${unitUsd.toFixed(6)}
                                                </td>
                                                <td className="p-4 text-center font-mono text-[11px] text-indigo-300 font-bold">
                                                    ${(unitUsd * qty).toFixed(6)}
                                                </td>
                                                <td className="p-4 text-center font-black text-emerald-400 text-base">
                                                    {rateReady ? Math.round(unitUsd * qty * liveUsdRate).toLocaleString() : '—'}
                                                </td>
                                                <td className="p-4 text-center">
                                                    <button onClick={() => removeComponent(c.child_id)} className="p-2 text-gray-500 hover:text-red-400 transition-colors"><i data-lucide="trash" className="w-4 h-4"></i></button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {bomItems.length === 0 && (components || []).length === 0 && (
                                        <tr>
                                            <td colSpan="10" className="p-12 text-center text-gray-600 italic">لیست قطعات پروژه خالی است. از بخش جستجو قطعه یا کد پروژه را اضافه کنید.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* پنل هزینه‌های جانبی */}
                    <div className="glass-panel rounded-[2rem] border border-white/5 p-6 shadow-lg">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-white flex items-center gap-2"><i data-lucide="calculator" className="w-5 h-5 text-nexus-primary"></i> هزینه‌های جانبی تولید (دلار)</h3>
                            <button onClick={addExtraCost} className="text-[10px] font-black text-nexus-accent hover:text-white flex items-center gap-1 uppercase tracking-tighter transition-all">
                                <i data-lucide="plus" className="w-3 h-3"></i> افزودن ردیف هزینه
                            </button>
                        </div>
                        <div className="space-y-3">
                            {extraCosts.map((cost, idx) => (
                                <div key={`extra-cost-${idx}`} className="flex gap-3 animate-in fade-in slide-in-from-right-2">
                                    <input 
                                        className="flex-[3] bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-nexus-primary"
                                        placeholder="شرح هزینه (مونتاژ، چاپ برد، طراحی جعبه و...)"
                                        value={cost.description} onChange={(e) => updateExtraCost(idx, 'description', e.target.value)}
                                    />
                                    <input 
                                        type="number" className="flex-[1] bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white text-center font-bold outline-none focus:border-nexus-primary"
                                        placeholder="مبلغ ($)"
                                        value={cost.cost} onChange={(e) => updateExtraCost(idx, 'cost', e.target.value)}
                                    />
                                    <button onClick={() => setExtraCosts(extraCosts.filter((_, i) => i !== idx))} className="p-2 text-gray-600 hover:text-red-400 transition-colors"><i data-lucide="x" className="w-4 h-4"></i></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ستون چپ: پنل محاسبات نهایی و عملیات انبار */}
                <div className="xl:col-span-4 sticky top-8 space-y-6">
                    <div className="glass-panel rounded-[2.5rem] p-8 border border-white/10 shadow-2xl bg-gradient-to-b from-white/5 to-transparent">
                        <h3 className="text-lg font-black text-white mb-6 border-b border-white/5 pb-4">آنالیز نهایی هزینه پروژه (دقیق)</h3>
                        <div className="space-y-6">
                            <div className="flex justify-between items-center text-sm font-bold text-gray-400">
                                <span>تعداد واحد تولید در این پارت:</span>
                                <div className="flex items-center gap-3 bg-black/40 rounded-xl p-1 border border-white/5">
                                    <button onClick={() => setProductionCount(Math.max(1, productionCount - 1))} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold transition-all">-</button>
                                    <input 
                                        type="number" className="w-12 bg-transparent text-center text-white font-black outline-none" 
                                        value={productionCount} onChange={(e) => setProductionCount(Math.max(1, parseInt(e.target.value) || 1))}
                                    />
                                    <button onClick={() => setProductionCount(productionCount + 1)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold transition-all">+</button>
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">تنوع قطعات:</span>
                                <span className="text-white font-bold">{totals.variety} قلم</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">تعداد قطعات مصرفی (پارت):</span>
                                <span className="text-white font-bold">{totals.totalParts} عدد</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">مجموع هزینه قطعات (پارت):</span>
                                <span className="text-white font-mono font-bold">${totals.usdBatch.toFixed(6)}</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">هزینه زیرپروژه‌ها (پارت):</span>
                                <span className="text-indigo-300 font-mono font-bold">${(totals.subUnitsUSD * productionCount).toFixed(6)}</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400 font-bold">کل هزینه ارزی پارت (با جانبی):</span>
                                <span className="text-nexus-accent font-mono font-black text-xl">${totals.totalProductionUSD.toFixed(6)}</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">نرخ تسعیر (%):</span>
                                <input 
                                    type="number" 
                                    className="w-16 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-bold outline-none focus:border-nexus-primary transition-all"
                                    value={conversionRate} 
                                    onChange={(e) => setConversionRate(e.target.value)}
                                />
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">سود قطعه (%):</span>
                                <input 
                                    type="number" 
                                    className="w-16 bg-black/40 border border-white/10 rounded-lg py-1 text-center text-white font-bold outline-none focus:border-nexus-primary transition-all"
                                    value={partProfit} 
                                    onChange={(e) => setPartProfit(e.target.value)}
                                />
                            </div>

                            {/* بخش جدید نمایش سود به دلار و تومان */}
                            <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 space-y-2">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-400">سود کل پارت (ارزی):</span>
                                    <span className="text-emerald-400 font-mono font-bold">${totals.profitBatchUSD.toFixed(6)}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-400">سود کل پارت (تومان):</span>
                                    <span className="text-emerald-400 font-black">{rateReady ? `${Math.round(totals.profitBatchToman).toLocaleString()} تومان` : 'در انتظار نرخ دلار…'}</span>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10 space-y-4">
                                {rateReady ? (
                                    <>
                                        <div>
                                            <div className="text-[10px] text-gray-500 font-black uppercase mb-1 tracking-widest">قیمت نهایی تولید (هر واحد)</div>
                                            <div className="text-4xl font-black text-white leading-tight">
                                                {Math.round(totals.unitFinalToman).toLocaleString()}
                                                <span className="text-xs font-normal text-gray-500 mr-2">تومان</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-nexus-accent font-black uppercase mb-1 tracking-widest">قیمت نهایی تولید (کل پارت)</div>
                                            <div className="text-5xl font-black text-white leading-tight bg-nexus-primary/10 p-3 rounded-2xl border border-nexus-primary/20 shadow-inner">
                                                {Math.round(totals.totalProductionToman).toLocaleString()}
                                                <span className="text-xs font-normal text-gray-500 mr-2 text-right">تومان</span>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-sm text-gray-500 font-bold">
                                        در انتظار نرخ دلار…
                                    </div>
                                )}
                            </div>
                            
                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex gap-3 items-start">
                                <i data-lucide="alert-circle" className="w-5 h-5 text-blue-400 shrink-0 mt-0.5"></i>
                                <div className="text-[10px] text-blue-200/70 leading-relaxed font-medium">
                                    {rateReady
                                        ? `محاسبه نهایی بر اساس نرخ دلار جاری سیستم (${liveUsdRate.toLocaleString()} تومان) و ضرایب دقیق تعیین شده در سیستم H&Y انجام شده است.`
                                        : 'محاسبه نهایی به‌محض دریافت نرخ دلار انجام و نمایش داده می‌شود؛ تا آن لحظه هیچ مبلغ تومانی ساختگی نشان داده نمی‌شود.'}
                                </div>
                            </div>

                            <button onClick={handlePrintBOM} className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-gray-300 font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2 font-black">
                                <i data-lucide="printer" className="w-5 h-5"></i> چاپ رسمی لیست BOM
                            </button>
                        </div>
                    </div>

                    {/* دکمه عملیات انبار */}
                    <div className="glass-panel rounded-[2.5rem] p-8 border border-white/10 shadow-2xl bg-emerald-500/5">
                        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                             <i data-lucide="shopping-cart" className="w-5 h-5 text-emerald-400"></i> عملیات برداشت از انبار
                        </h3>
                        <p className="text-[10px] text-gray-400 mb-6 leading-relaxed">
                            با کسر موجودی پارت از انبار، تمامی تراکنش ها با قیمت دقیق دلار روز در لاگ سیستم H&Y ثبت می گردند.
                        </p>
                        <window.ProjectDeductWarehouse />
                        <button 
                            key={`deduct-btn-${isDeducting}`}
                            disabled={isDeducting || bomItems.length === 0}
                            onClick={() => handleDeduct()}
                            className="w-full py-5 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-30"
                        >
                            {isDeducting ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <i data-lucide="layout-list" className="w-5 h-5"></i>
                            )}
                            کسر موجودی پارت از انبار
                        </button>
                    </div>
                </div>
            </div>

            {/* فهرست خرید از موجودی بررسی‌شده، بدون کسر خودکار */}
            {shortageData && shortageInfo && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" dir="rtl">
                    <div className="glass-panel border border-rose-500/30 rounded-[2rem] w-full shadow-2xl bg-[#0f172a] text-right animate-scale-in flex flex-col" style={{ maxWidth: '1450px', maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center gap-4 p-5 border-b border-white/10">
                            <div>
                                <h3 className="text-xl font-black text-white flex items-center gap-3"><span className="text-rose-400">●</span> موجودی انبار کافی نیست!</h3>
                                <p className="text-sm text-gray-300 mt-2">پروژه: {shortageInfo.projectName} | تعداد تولید: {shortageInfo.count} | قطعات کسری: {shortageData.length}</p>
                                <p className="text-xs text-gray-400 mt-1">زمان بررسی: {shortageInfo.checkedAt > 0 ? new Date(shortageInfo.checkedAt * 1000).toLocaleString('fa-IR') : 'نامشخص'} — موجودی ممکن است بعداً تغییر کند.</p>
                            </div>
                            <button type="button" aria-label="بستن پنجره کسری" onClick={() => setShortageData(null)} className="p-2 text-gray-400 hover:text-white text-2xl">×</button>
                        </div>
                        <div className="overflow-auto custom-scroll mx-5 mt-4 rounded-xl border border-white/10" style={{ minHeight: '100px', maxHeight: '65vh' }}>
                            <table className="w-full text-right text-xs" style={{ minWidth: '1050px' }}>
                                <thead className="text-gray-200 bg-[#1e293b]" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                    <tr>
                                        <th className="p-3">نام و کد قطعه</th><th className="p-3">مشخصات فنی</th><th className="p-3">فروشنده</th>
                                        <th className="p-3 text-center">نیاز کل</th><th className="p-3 text-center">موجود</th><th className="p-3 text-center">تعداد خرید</th>
                                        <th className="p-3 text-center">با ۱۰٪ بیشتر</th><th className="p-3 text-center">تعداد نهایی</th><th className="p-3">محل انبار</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                    {shortageData.map(s => (
                                        <tr key={s.id} className="text-white hover:bg-white/5" data-purchase-row={s.id}>
                                            <td className="p-3 font-bold">{s.val}<span className="text-gray-400 font-mono block mt-1">{s.part_code || '—'}</span></td>
                                            <td className="p-3 text-gray-300">{[s.package, s.watt, s.tolerance, s.tech].filter(Boolean).join(' | ') || '—'}</td>
                                            <td className="p-3 text-gray-300">{s.vendor_name || '—'}</td>
                                            <td className="p-3 text-center font-mono">{s.required}</td><td className="p-3 text-center font-mono">{s.in_stock}</td>
                                            <td className="p-3 text-center font-black text-rose-400">{s.missing}</td>
                                            <td className="p-3 text-center font-bold text-amber-300" data-purchase-suggested>{Math.ceil(Number(s.missing) * 11 / 10)}</td>
                                            <td className="p-3 text-center"><input type="text" inputMode="numeric" aria-label={`تعداد نهایی ${s.val}`} className="w-20 bg-black/40 border border-white/20 rounded-lg p-2 text-center text-white" value={finalQuantities[s.id] ?? ''} onChange={e => updateFinalQuantity(s.id, e.target.value)} /></td>
                                            <td className="p-3 text-cyan-300">{s.location || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-5 flex flex-wrap items-center gap-3">
                            <span className="text-xs text-gray-400 flex-1">تعداد نهایی اختیاری و موقت است؛ فقط در این برگه خرید استفاده می‌شود.</span>
                            <button type="button" onClick={handleExportShortages} className="px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold">دانلود اکسل</button>
                            <button type="button" onClick={handlePrintShortages} className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold">چاپ لیست خرید</button>
                            <button type="button" onClick={() => setShortageData(null)} className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-200 font-bold hover:bg-white/10">انصراف</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
