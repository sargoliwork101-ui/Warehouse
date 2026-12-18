// ====================================================================================================
// نسخه: 0.111
// فایل: projects page-import.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// دکمه و مودال «ورود BOM» (از نسخهٔ ۰.۱۱۱): خواندن فایل CSV خروجی آلتیوم، تطبیق با
// انبار از روی «کد انبار» (ترتیب ستون‌ها و ردیف‌ها مهم نیست) و ساخت پروژه با APIهای فعلی.
// این فایل مستقل است: هم پارسر خالص را دارد و هم کامپوننت دکمه+مودال با state خودش.
// ====================================================================================================

// ----------------------------------------------------------------------------------------------------
// پارسر خالص (بدون React) — ستون‌ها از روی نام هدر پیدا می‌شوند
// ----------------------------------------------------------------------------------------------------
const bomNormalizeHeader = value => String(value == null ? '' : value)
    .trim().toLowerCase()
    .replace(/\u200c|\u200d/g, ' ')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک');

// پارس CSV با پشتیبانی از نقل‌قول (برای خروجی OutJob آلتیوم)
const parseBomCsv = (text) => {
    const src = String(text || '').replace(/^\uFEFF/, '');
    if (!src.trim()) return { error: 'فایل خالی است.' };
    const firstLine = src.split(/\r?\n/, 1)[0] || '';
    const delimiter = (firstLine.split('\t').length > firstLine.split(',').length)
        ? '\t'
        : ((firstLine.split(';').length > firstLine.split(',').length) ? ';' : ',');
    const table = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < src.length; i++) {
        const ch = src[i];
        if (inQuotes) {
            if (ch === '"') {
                if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
            } else field += ch;
        } else if (ch === '"') inQuotes = true;
        else if (ch === delimiter) { row.push(field); field = ''; }
        else if (ch === '\n') { row.push(field); table.push(row); row = []; field = ''; }
        else if (ch !== '\r') field += ch;
    }
    if (field !== '' || row.length) { row.push(field); table.push(row); }
    const headerIdx = table.findIndex(r => r.some(c => bomNormalizeHeader(c).includes('کد انبار')));
    if (headerIdx < 0) return { error: 'ستون «کد انبار» در فایل پیدا نشد. در آلتیوم این ستون را به خروجی اضافه کنید.' };
    const header = table[headerIdx].map(bomNormalizeHeader);
    const codeCol = header.findIndex(h => h.includes('کد انبار'));
    const qtyCol = header.findIndex(h => h === 'quantity' || h === 'تعداد' || h === 'qty');
    if (qtyCol < 0) return { error: 'ستون تعداد (Quantity) در فایل پیدا نشد.' };
    const dsgCol = header.findIndex(h => h === 'designator');
    const noteCol = header.findIndex(h => h === 'comment' || h === 'value' || h === 'description');
    const rows = [];
    for (let r = headerIdx + 1; r < table.length; r++) {
        const line = table[r] || [];
        if (!line.some(c => String(c || '').trim())) continue;
        const code = String(line[codeCol] == null ? '' : line[codeCol]).trim();
        const qty = parseFloat(String(line[qtyCol] == null ? '' : line[qtyCol]).replace(/[^\d.]/g, ''));
        rows.push({
            code,
            qty: isFinite(qty) && qty > 0 ? qty : 0,
            dsg: dsgCol >= 0 ? String(line[dsgCol] == null ? '' : line[dsgCol]).trim() : '',
            note: noteCol >= 0 ? String(line[noteCol] == null ? '' : line[noteCol]).trim() : ''
        });
    }
    if (!rows.length) return { error: 'هیچ ردیفی در فایل پیدا نشد.' };
    return { rows };
};

// جمع تعدادهای تکراریِ یک کد انبار در یک ردیف (کد بدون حساسیت به حروف)
const mergeBomRows = (rows) => {
    const merged = [];
    const byCode = new Map();
    (rows || []).forEach(r => {
        if (!r.code) { merged.push({ ...r }); return; }
        const key = r.code.toUpperCase();
        const found = byCode.get(key);
        if (found) {
            found.qty += r.qty || 0;
            if (r.dsg) found.dsg = found.dsg ? (found.dsg + ', ' + r.dsg) : r.dsg;
            if (!found.note && r.note) found.note = r.note;
        } else {
            const item = { code: r.code, qty: r.qty || 0, dsg: r.dsg || '', note: r.note || '' };
            byCode.set(key, item);
            merged.push(item);
        }
    });
    return merged;
};

// ----------------------------------------------------------------------------------------------------
// کامپوننت «ورود BOM»: دکمهٔ کنار «پروژه جدید» + مودال ورود (state خودش را دارد)
// ----------------------------------------------------------------------------------------------------
window.ProjectsBomImport = ({ loadProjects, handleOpenBOM }) => {
    const { useState, useEffect } = React;
    const notify = window.useNotify ? window.useNotify() : { show: (t, m) => console.log(t, m) };
    const fetchAPI = window.fetchAPI;

    const [isImportOpen, setIsImportOpen] = useState(false);
    const [importName, setImportName] = useState('');
    const [importFileName, setImportFileName] = useState('');
    const [importRows, setImportRows] = useState([]);
    const [importError, setImportError] = useState('');
    const [importBusy, setImportBusy] = useState(false);

    // به‌روزرسانی آیکون‌های Lucide بعد از باز شدن مودال یا آمدن پیش‌نمایش
    useEffect(() => {
        const timer = setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 50);
        return () => clearTimeout(timer);
    }, [isImportOpen, importRows]);

    const resetImport = () => {
        setImportName('');
        setImportFileName('');
        setImportRows([]);
        setImportError('');
    };

    const handleImportFile = async (file) => {
        if (!file) return;
        setImportFileName(file.name || '');
        setImportRows([]);
        setImportError('');
        setImportBusy(true);
        try {
            const text = await file.text();
            const parsed = parseBomCsv(text);
            if (parsed.error) { setImportError(parsed.error); return; }
            const { ok, data } = await fetchAPI('/parts');
            if (!ok) { setImportError('انبار از سرور خوانده نشد؛ دوباره تلاش کنید.'); return; }
            const byCode = new Map();
            (data || []).forEach(p => {
                const code = String(p.part_code || '').trim();
                if (code) byCode.set(code.toUpperCase(), p);
            });
            const preview = mergeBomRows(parsed.rows).map(r => {
                if (!r.code) return { ...r, status: 'no_code', part: null, usd: 0 };
                const part = byCode.get(r.code.toUpperCase()) || null;
                if (!part) return { ...r, status: 'missing', part: null, usd: 0 };
                const price = parseFloat(part.toman_price) || 0;
                const rate = parseFloat(part.usd_rate) || 0;
                const usd = rate > 0 ? price / rate : 0;
                return { ...r, status: (price > 0 && usd > 0) ? 'ok' : 'no_price', part, usd };
            });
            setImportRows(preview);
        } catch (e) {
            setImportError('فایل خوانده نشد: ' + (e && e.message ? e.message : e));
        } finally {
            setImportBusy(false);
        }
    };

    const handleImportConfirm = async () => {
        const name = String(importName || '').trim();
        if (!name) return notify.show('خطا', 'نام پروژه الزامی است', 'error');
        const usable = importRows.filter(r => r.status === 'ok' || r.status === 'no_price');
        if (!usable.length) return notify.show('خطا', 'هیچ ردیفی با کد انبار معتبر پیدا نشد.', 'error');
        setImportBusy(true);
        try {
            const saved = await fetchAPI('/projects/save', {
                method: 'POST',
                body: {
                    id: null,
                    name,
                    description: importFileName ? ('ورود BOM: ' + importFileName) : 'ورود BOM از آلتیوم'
                }
            });
            if (!saved.ok || !saved.data || !saved.data.id) throw new Error('save project failed');
            const totalQty = usable.reduce((sum, r) => sum + (r.qty || 0), 0);
            const details = await fetchAPI('/projects/save_details', {
                method: 'POST',
                body: {
                    project_id: saved.data.id,
                    bom: usable.map(r => ({ part_id: r.part.id, required_qty: r.qty || 1 })),
                    costs: [],
                    conversion_rate: 0,
                    part_profit: 0,
                    total_price_usd: 0,
                    total_count: totalQty
                }
            });
            if (!details.ok) throw new Error('save details failed');
            setIsImportOpen(false);
            resetImport();
            await loadProjects();
            await handleOpenBOM({ id: saved.data.id });
            notify.show('موفقیت', 'پروژه از فایل BOM ساخته و باز شد.', 'success');
        } catch (e) {
            notify.show('خطا', 'ساخت پروژه ناتمام ماند؛ دوباره تلاش کنید.', 'error');
        } finally {
            setImportBusy(false);
        }
    };

    return (<>
        <button
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2"
            onClick={() => { resetImport(); setIsImportOpen(true); }}
        >
            <i data-lucide="file-input" className="w-5 h-5"></i> ورود BOM
        </button>

        {isImportOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div className="glass-panel border border-white/10 p-6 rounded-[2.5rem] max-w-4xl w-full shadow-2xl bg-[#0f172a]/95 text-right animate-scale-in max-h-[92vh] flex flex-col">
                    <h3 className="text-2xl font-black text-white mb-5 flex items-center gap-3">
                        <i data-lucide="file-spreadsheet" className="text-emerald-400"></i>
                        ورود BOM از فایل آلتیوم
                        <window.GuideHelp section="bom_import" label="ورود BOM" />
                    </h3>

                    <div className="space-y-4 overflow-y-auto custom-scroll pr-1">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 mr-2">نام پروژه *</label>
                            <input className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-white font-bold outline-none focus:border-nexus-primary"
                                   value={importName} onChange={e => setImportName(e.target.value)}
                                   placeholder="نام مدل یا نام مشتری..." />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 mr-2">فایل CSV خروجی آلتیوم — ستون «کد انبار» و «Quantity» لازم است؛ ترتیب ستون‌ها مهم نیست</label>
                            <input type="file" accept=".csv,.txt,text/csv,text/plain"
                                   className="w-full text-sm text-gray-300 file:ml-3 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:bg-white/10 file:text-white file:font-bold hover:file:bg-white/20 cursor-pointer"
                                   onChange={e => { const f = e.target.files && e.target.files[0]; if (f) handleImportFile(f); }} />
                        </div>

                        {importError && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-3">{importError}</div>
                        )}
                        {importBusy && <p className="text-gray-400 text-sm">در حال خواندن فایل و تطبیق با انبار...</p>}

                        {importRows.length > 0 && (() => {
                            const counts = importRows.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});
                            const usableCount = (counts.ok || 0) + (counts.no_price || 0);
                            const badge = (status) => {
                                if (status === 'ok') return <span className="text-[11px] font-black text-emerald-400">✓ یافت شد</span>;
                                if (status === 'no_price') return <span className="text-[11px] font-black text-amber-400">بدون قیمت</span>;
                                if (status === 'no_code') return <span className="text-[11px] font-black text-red-400">✗ بدون کد</span>;
                                return <span className="text-[11px] font-black text-red-400">✗ در انبار نیست</span>;
                            };
                            return (
                                <div className="space-y-3">
                                    <div className="flex flex-wrap gap-2 text-xs font-bold">
                                        <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-xl">{counts.ok || 0} یافت شد</span>
                                        <span className="bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1.5 rounded-xl">{counts.no_price || 0} بدون قیمت</span>
                                        <span className="bg-red-500/10 border border-red-500/30 text-red-300 px-3 py-1.5 rounded-xl">{(counts.missing || 0) + (counts.no_code || 0)} مشکل‌دار</span>
                                        <span className="bg-white/5 border border-white/10 text-gray-300 px-3 py-1.5 rounded-xl">{usableCount} ردیف برای ساخت</span>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto custom-scroll border border-white/10 rounded-2xl">
                                        <table className="w-full text-xs">
                                            <thead className="bg-white/5 text-gray-400 sticky top-0">
                                                <tr>
                                                    <th className="px-3 py-2 text-right font-black">کد انبار</th>
                                                    <th className="px-3 py-2 text-right font-black">نام / توضیح</th>
                                                    <th className="px-3 py-2 text-center font-black">تعداد</th>
                                                    <th className="px-3 py-2 text-center font-black">$ واحد</th>
                                                    <th className="px-3 py-2 text-center font-black">وضعیت</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {importRows.map((r, idx) => (
                                                    <tr key={idx} className={`border-t border-white/5 ${r.status === 'missing' || r.status === 'no_code' ? 'bg-red-500/5' : ''}`}>
                                                        <td className="px-3 py-2 font-mono text-white" dir="ltr">{r.code || '—'}</td>
                                                        <td className="px-3 py-2 text-gray-300">{(r.part && r.part.val) || r.note || r.dsg || '—'}</td>
                                                        <td className="px-3 py-2 text-center text-white font-bold">{r.qty || '—'}</td>
                                                        <td className="px-3 py-2 text-center text-gray-300" dir="ltr">{(r.status === 'ok' || r.status === 'no_price') ? '$' + Number(r.usd || 0).toFixed(4) : '—'}</td>
                                                        <td className="px-3 py-2 text-center">{badge(r.status)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    <div className="flex gap-4 pt-5 shrink-0">
                        <button onClick={() => setIsImportOpen(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-300 font-bold hover:bg-white/10 transition">انصراف</button>
                        <button onClick={handleImportConfirm}
                                disabled={importBusy || !importName.trim() || !importRows.some(r => r.status === 'ok' || r.status === 'no_price')}
                                className="flex-[2] py-4 rounded-2xl bg-nexus-primary text-white font-black shadow-lg hover:bg-indigo-600 transition disabled:opacity-40 disabled:cursor-not-allowed">
                            ساخت پروژه و باز کردن BOM
                        </button>
                    </div>
                </div>
            </div>
        )}
    </>);
};
