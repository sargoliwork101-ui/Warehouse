// نسخه: 0.131 — سبد ورود قطعات و برگه انباردار
(function () {
    const snapKeys = ['val','part_code','package','storage_location','type','watt','tolerance','tech'];
    const snapshot = part => Object.fromEntries(snapKeys.map(key => [key, part[key] == null ? null : String(part[key])]));
    const newId = () => {
        if (window.crypto.randomUUID) return window.crypto.randomUUID();
        const b = new Uint8Array(16); window.crypto.getRandomValues(b); b[6]=(b[6]&15)|64; b[8]=(b[8]&63)|128;
        const hex=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
        return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
    };
    const priorLinks = value => {
        if(value == null || value === '') return [];
        const links = typeof value === 'string' ? JSON.parse(value) : value;
        if(!Array.isArray(links) || links.some(x=>typeof x !== 'string')) throw new Error('invalid purchase links');
        return [...links];
    };
    const num = value => Number(String(value).replace(/,/g,'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const validDate = value => {
        const text=String(value).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
        const match=/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text.trim());
        if(!match) return false;
        const y=Number(match[1]),m=Number(match[2]),d=Number(match[3]);
        if(y<1||y>9377||m<1||m>12||d<1||d>(m<=6?31:30)) return false;
        if(m===12&&d===30){
            const formatter=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
            return Array.from({length:5},(_,i)=>formatter.format(new Date(Date.UTC(y+622,2,18+i)))).some(x=>x.split('/').map(Number).join('/')===`${y}/12/30`);
        }
        return true;
    };
    function EntryReceipts({selected, setSelected, serverStatus, user, onRecorded, vendorOptions, warehouses, defaultWarehouseId}) {
        const {useState, useEffect, useRef} = React;
        const notify=window.useNotify(), dialog=window.useDialog();
        const keyPrefix='warehouse-entry-pending:'+encodeURIComponent(user.username)+':', basketKey='warehouse-entry-basket:'+user.username;
        const storageKey=payload=>keyPrefix+payload.request_id;
        // [۰.۲.۰۸] انبار مقصد: هر ردیف سبد می‌تواند به انبار خودش برود.
        const warehouseList=Array.isArray(warehouses)?warehouses:[];
        const warehouseName=id=>{const found=warehouseList.find(w=>String(w.id)===String(id));return found?found.name:'انبار پیش‌فرض';};
        const initialWarehouse=()=>String(defaultWarehouseId || (warehouseList.find(w=>w.is_default)||warehouseList[0]||{}).id || '');
        const readPending=()=>{try {
            for(let i=0;i<localStorage.length;i++){
                const key=localStorage.key(i);if(!key || !key.startsWith(keyPrefix))continue;
                const v=JSON.parse(localStorage.getItem(key)||'null');if(v?.request_id && Array.isArray(v.items))return v;
            }
            return null;
        }catch(_){return null;}};
        const [pending,setPending]=useState(readPending);
        const [items,setItems]=useState(()=>{try {const p=readPending();if(p)return p.items;const v=JSON.parse(sessionStorage.getItem(basketKey)||'[]');return Array.isArray(v)?v:[];}catch(_){return [];}});
        const [draft,setDraft]=useState(null), [editing,setEditing]=useState(null), [linkInput,setLinkInput]=useState('');
        const [basketOpen,setBasketOpen]=useState(()=>!!readPending()), [recentOpen,setRecentOpen]=useState(false), [recent,setRecent]=useState([]);
        useEscapeClose(Boolean(draft) && !busy, () => setDraft(null));
        const [busy,setBusy]=useState(false), [lastReceipt,setLastReceipt]=useState(null), [errors,setErrors]=useState({});
        const [search,setSearch]=useState(''), [historyDate,setHistoryDate]=useState(''), [historyPage,setHistoryPage]=useState(1), [historyTotal,setHistoryTotal]=useState(0), [historyLoading,setHistoryLoading]=useState(false);
        const historyRequest=useRef(0), appliedHistory=useRef({query:'',date:''});
        const lock=useRef(false);
        useEffect(()=>{try{sessionStorage.setItem(basketKey,JSON.stringify(items));}catch(_){}},[items,basketKey]);
        useEffect(()=>{if(draft && window.lucide) window.lucide.createIcons();},[!!draft]);
        useEffect(()=>{
            if (!selected) return;
            if (pending) { notify.show('نتیجه ثبت نامشخص','ابتدا نتیجه ثبت قبلی را در سبد بررسی کنید.','error'); setSelected(null); return; }
            let links;
            try { links=priorLinks(selected.purchase_links); }
            catch (_) {notify.show('خطای لینک‌های خرید','خواندن لینک‌های قبلی ممکن نیست؛ برای جلوگیری از حذف اطلاعات، ابتدا لینک‌های قطعه را بررسی کنید.','error');setSelected(null);return;}
            setDraft({part:selected, qty:'', price:'', usd_rate:'', vendor_name:'', date:window.getJalaliDate ? window.getJalaliDate() : getJalaliDate(), invoice_number:'',reason:'', part_description:selected.part_description || '', part_description_original:selected.part_description || '', links, warehouse_id:initialWarehouse()});
            setLinkInput('');setErrors({});
            setEditing(null); setSelected(null);
        },[selected, pending]);
        const change=(field,value)=>{setDraft(old=>({...old,[field]:value}));setErrors(old=>({...old,[field]:false}));};
        const addLink=()=>{
            const link=linkInput.trim();
            if(!link) return;
            if(draft.links.length>=5){notify.show('محدودیت','حداکثر ۵ لینک می‌توانید اضافه کنید.','warning');return;}
            change('links',[...draft.links,link]);setLinkInput('');
        };
        const formatMoney=value=>window.formatNumberWithCommas(value.replace(/,/g,''));
        const preventNonNumeric=e=>{if(!/[0-9]/.test(e.key) && !['Backspace','Delete','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();};
        const add=async()=>{
            if (!draft || lock.current || pending) return;
            const qty=num(draft.qty), price=num(draft.price), rate=num(draft.usd_rate);
            const invalid={qty:!Number.isSafeInteger(qty)||qty<1||qty>2147483647,price:!Number.isFinite(price)||price<=0||price>1e15,usd_rate:!Number.isFinite(rate)||rate<=0||rate>1e15,vendor_name:!draft.vendor_name.trim()||draft.vendor_name.length>500,date:!validDate(draft.date)||draft.date.length>500,invoice_number:draft.invoice_number.length>500,reason:draft.reason.length>500,warehouse_id:!draft.warehouse_id};
            if (Object.values(invalid).some(Boolean)) {
                setErrors(invalid);
                notify.show('اطلاعات ناقص', invalid.warehouse_id ? 'انبار مقصد این ردیف را انتخاب کنید تا موجودی به همان انبار برود.' : 'تعداد صحیح و مثبت، قیمت هر عدد، نرخ دلار، فروشنده و تاریخ شمسی معتبر (سال/ماه/روز) را وارد کنید.','error'); return;
            }
            const links=draft.links;
            if(links.length>5||links.some(x=>x.length>2000)){notify.show('خطا','حداکثر پنج لینک خرید وارد کنید.','error');return;}
            lock.current=true;setBusy(true);
            try {
                const res=await window.fetchAPI('/parts');
                const fresh=res.ok&&Array.isArray(res.data) ? res.data.find(p=>p.id===draft.part.id) : null;
                if(!fresh) {notify.show('خطا','قطعه پیدا نشد یا بررسی اطلاعات ممکن نبود.','error');return;}
                const current=snapshot(fresh), original=snapshot(draft.part);
                if(snapKeys.some(k=>(current[k]||'')!==(original[k]||''))) {
                    notify.show('مشخصات تغییر کرده','مشخصات یا محل قطعه تغییر کرده است؛ پنجره را ببندید و قطعه را دوباره انتخاب کنید.','error'); return;
                }
                if(!await dialog.ask('تأیید قطعه',`قطعه: ${fresh.val}\nکد: ${fresh.part_code || fresh.id}\nبسته‌بندی: ${fresh.package || 'ثبت نشده'}\nمحل: ${fresh.storage_location || 'ثبت نشده'}\nانبار مقصد: ${warehouseName(draft.warehouse_id)}\n\nتعداد: ${qty}\nقیمت هر عدد: ${price} تومان\nنرخ دلار: ${rate} تومان\nفروشنده: ${draft.vendor_name}\nتاریخ: ${draft.date}\nفاکتور: ${draft.invoice_number || '—'}\nدلیل: ${draft.reason || '—'}\nتوضیحات قطعه: ${draft.part_description || '—'}\nتعداد لینک: ${links.length}\n\nبه سبد اضافه شود؟`,'warning')) return;
                const item={part_id:fresh.id,qty,price,usd_rate:rate,vendor_name:draft.vendor_name.trim(),date:draft.date.trim(),invoice_number:draft.invoice_number.trim(),reason:draft.reason.trim(),purchase_links:links,snapshot:current,warehouse_id:Number(draft.warehouse_id)};
                if(draft.part_description !== draft.part_description_original){item.part_description=draft.part_description;item.part_description_original=draft.part_description_original;}

                setItems(old=>editing===null?[...old,item]:old.map((x,i)=>i===editing?item:x));
                setDraft(null);setEditing(null);setBasketOpen(true);
            } catch (_) {notify.show('خطا','بررسی قطعه ممکن نشد؛ اطلاعات حفظ شده است.','error');}
            finally {lock.current=false;setBusy(false);}
        };
        const edit=async(index)=>{
            if (pending || busy) return;
            const item=items[index]; setBusy(true);
            try {
                const r=await window.fetchAPI('/parts'); const part=r.ok&&r.data.find(p=>p.id===item.part_id);
                if(!part){notify.show('خطا','قطعه پیدا نشد. ردیف را از سبد حذف کنید.','error');return;}
                setEditing(index);setDraft({part,qty:String(item.qty),price:String(item.price),usd_rate:String(item.usd_rate),vendor_name:item.vendor_name,date:item.date,invoice_number:item.invoice_number,reason:item.reason,part_description:item.part_description ?? (part.part_description || ''),part_description_original:item.part_description_original ?? (part.part_description || ''),links:[...item.purchase_links],warehouse_id:String(item.warehouse_id || initialWarehouse())});setLinkInput('');setErrors({});setBasketOpen(false);
            } catch(_){notify.show('خطا','خواندن قطعه ممکن نشد.','error');} finally{setBusy(false);}
        };
        const print=receipt=>{try {if(!window.openEntryReceiptPrint(receipt)) throw Error();} catch (_) {notify.show('چاپ باز نشد','ورود ثبت شده است؛ برای چاپ از دکمه چاپ مجدد استفاده کنید.','error');}};
        const printDraft=()=>{
            if(!items.length || pending || busy) return;
            const receipt={draft:true,username:user.username,items:items.map(item=>({...item.snapshot,qty:item.qty}))};
            try {if(!window.openEntryReceiptPrint(receipt)) throw Error();}
            catch (_) {notify.show('چاپ باز نشد','پنجره چاپ پیش‌نویس مسدود شد؛ سبد ثبت نشده و تغییری نکرده است.','error');}
        };
        const submit=async()=>{
            if(lock.current || !items.length) return;
            lock.current=true;setBusy(true);
            let payload=pending;
            try {
                if (!pending && !await dialog.ask('تأیید نهایی ورود',`آیا ${items.length} ردیف سبد ثبت و به موجودی اضافه شود؟`,'warning')) return;
                if(!payload) {
                    payload={request_id:newId(),items};
                    // بدون نگهداری امن شناسه، امکان بازیابی نتیجه پس از قطع ارتباط وجود ندارد.
                    try {localStorage.setItem(storageKey(payload),JSON.stringify(payload));}
                    catch (_) {notify.show('ثبت انجام نشد','مرورگر اجازه نگهداری شناسه امن ثبت را نمی‌دهد؛ درخواستی ارسال نشد.','error');return;}
                    setPending(payload);
                }
                const res=await window.fetchAPI('/entry-receipts',{method:'POST',body:payload});
                if(res.ok && res.data.receipt){
                    try {sessionStorage.removeItem(basketKey);} catch (_) {}
                    try {localStorage.removeItem(storageKey(payload));} catch (_) {}
                    setPending(null);setItems([]);setBasketOpen(false);setLastReceipt(res.data.receipt);onRecorded();
                    notify.show('ثبت شد','ورود ثبت شد؛ برگه انباردار آماده است.','success');print(res.data.receipt);
                } else if((res.status===400 || res.status===409) && res.data?.not_committed===true) {
                    try {localStorage.removeItem(storageKey(payload));setPending(null);}
                    catch (_) {notify.show('خطا','پاک‌کردن وضعیت درخواست در مرورگر ممکن نشد؛ سبد قفل مانده است.','error');return;}
                    notify.show('ثبت انجام نشد',(res.data?.error || 'سبد را بررسی کنید.') + (res.data?.part_id ? ` شناسه قطعه: ${res.data.part_id}` : ''),'error');
                } else notify.show('نتیجه نامشخص','اتصال یا ثبت را دوباره با همین سبد بررسی کنید؛ تا مشخص شدن نتیجه سبد قفل است.','error');
            } catch (_) {notify.show('نتیجه نامشخص','نتیجه ثبت مشخص نیست یا نگهداری سبد ممکن نشد؛ پیش از تلاش دوباره تاریخچه را بررسی کنید.','error');}
            finally {lock.current=false;setBusy(false);}
        };
        const loadRecent=async(page=1, query=search, dateValue=historyDate)=>{
            const requestNumber=++historyRequest.current;setHistoryLoading(true);
            try {
                const params=new URLSearchParams({page:String(page),q:query,date:dateValue});
                const r=await window.fetchAPI('/entry-receipts?'+params.toString());
                if(requestNumber!==historyRequest.current)return;
                if(!r.ok) throw Error(r.data?.error || 'فهرست برگه‌ها دریافت نشد.');
                setRecent(r.data.items);setHistoryTotal(r.data.total);setHistoryPage(page);appliedHistory.current={query,date:dateValue};setRecentOpen(true);
            }catch(err){if(requestNumber===historyRequest.current)notify.show('خطا',err.message || 'فهرست برگه‌ها دریافت نشد.','error');}
            finally {if(requestNumber===historyRequest.current)setHistoryLoading(false);}
        };
        const reprint=async id=>{
            try{const r=await window.fetchAPI('/entry-receipts/'+encodeURIComponent(id));if(!r.ok) throw Error();window.printHtmlDocument(window.buildEntryReceiptHtml(r.data.receipt));}
            catch(_){notify.show('خطا','برگه دریافت نشد.','error');}
        };
        return <>
            <div className="flex flex-wrap gap-2 p-3 border-b border-white/10">
                <button type="button" className="bg-indigo-600 text-white rounded-lg px-3 py-2 text-xs" onClick={()=>setBasketOpen(true)}>سبد ورود ({items.length})</button>
                <button type="button" className="bg-slate-700 text-white rounded-lg px-3 py-2 text-xs disabled:opacity-40" disabled={historyLoading} onClick={()=>loadRecent(1)}>برگه‌های ورود و چاپ مجدد</button>
                {lastReceipt && <button type="button" className="bg-slate-700 text-white rounded-lg px-3 py-2 text-xs" onClick={()=>print(lastReceipt)}>چاپ مجدد آخرین برگه</button>}
            </div>
            {ReactDOM.createPortal(<div style={{position:'relative', zIndex:90}}>
            {draft && <ModalOverlay><div className="glass-panel border border-white/10 p-5 rounded-xl max-w-xl w-full max-h-[85vh] overflow-auto" role="dialog" aria-label="افزودن موجودی">
                <h2 className="font-bold text-white mb-3">افزودن موجودی قطعه</h2>
                <p className="text-sm text-cyan-300 mb-3">{draft.part.val} — کد: {draft.part.part_code || draft.part.id} — بسته‌بندی: {draft.part.package || '—'} — محل: {draft.part.storage_location || 'ثبت نشده؛ آدرس را پیش از چیدمان بررسی کنید'} — موجودی فعلی: {draft.part.quantity}</p>
                <p className="text-xs text-slate-300 mb-3">قیمت ثبت‌شده قطعه: {draft.part.toman_price || 'نامشخص'} تومان | نرخ ثبت‌شده: {draft.part.usd_rate || 'نامشخص'}</p>
                <div className="grid grid-cols-2 gap-3">
                    <div data-entry-field="qty"><NexusInput label="تعداد خریداری‌شده *" type="number" value={draft.qty} error={errors.qty} onChange={e=>change('qty',e.target.value)} onKeyPress={preventNonNumeric} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="price"><NexusInput label="قیمت هر عدد (تومان) *" value={draft.price} error={errors.price} onChange={e=>change('price',formatMoney(e.target.value))} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="usd_rate"><NexusInput label="نرخ دلار خرید (تومان) *" value={draft.usd_rate} error={errors.usd_rate} onChange={e=>change('usd_rate',formatMoney(e.target.value))} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="vendor"><NexusSelect label="نام فروشنده *" value={draft.vendor_name} error={errors.vendor_name} onChange={e=>change('vendor_name',e.target.value)} options={[...new Set([...(vendorOptions || []), ...(draft.vendor_name ? [draft.vendor_name] : [])])]} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="date" className="pt-5"><div style={errors.date ? {outline:'2px solid #ef4444',borderRadius:'8px'} : undefined}><PersianDatePicker label="تاریخ خرید/فاکتور" value={draft.date} onChange={value=>change('date',value)} /></div></div>
                    <div data-entry-field="invoice"><NexusInput label="شماره فاکتور" value={draft.invoice_number} error={errors.invoice_number} onChange={e=>change('invoice_number',e.target.value)} disabled={busy || !serverStatus} placeholder="مثلاً ۱۲۳۴۵" /></div>
                    <div data-entry-field="warehouse" className="col-span-2">
                        <label className={`text-xs mb-1 block font-medium ${errors.warehouse_id ? 'text-red-400' : 'text-gray-400'}`}>انبار مقصد این ردیف *</label>
                        <select aria-label="انبار مقصد" className={`nexus-input w-full px-3 py-2 text-sm ${errors.warehouse_id ? '!border-red-500 !bg-red-500/10' : ''}`} value={draft.warehouse_id} onChange={e=>change('warehouse_id',e.target.value)} disabled={busy || !serverStatus}>
                            {warehouseList.length === 0 && <option value="">انباری تعریف نشده است</option>}
                            {warehouseList.map(w => <option key={w.id} value={String(w.id)} className="bg-slate-900">{w.name}</option>)}
                        </select>
                        <p className="text-[10px] text-gray-500 mt-1">مثال: از یک خرید، ۱۰ عدد را انبار اصلی و ۲۰۰۰ عدد را انبار دیگر بزنید — برای هر کدام یک ردیف در سبد بسازید.</p>
                    </div>
                    <div data-entry-field="reason" className="col-span-2"><NexusInput label="پروژه / دلیل خرید" value={draft.reason} error={errors.reason} onChange={e=>change('reason',e.target.value)} disabled={busy || !serverStatus} /></div>
                    <label className="col-span-2 text-xs text-gray-400">توضیحات قطعه (اختیاری)<textarea aria-label="توضیحات قطعه" className="nexus-input w-full px-3 py-2 mt-1 text-sm" rows="2" maxLength="5000" value={draft.part_description} onChange={e=>change('part_description',e.target.value)} disabled={busy || !serverStatus} /></label>
                    <div data-entry-field="links" className="col-span-2 bg-white/5 p-3 rounded-xl border border-white/5">
                        <label className="text-nexus-accent text-xs mb-2 block font-bold">لینک‌های خرید (اختیاری - حداکثر ۵ مورد)</label>
                        <div className="flex gap-2 mb-2"><input className="nexus-input flex-1 px-3 py-2 text-xs ltr" aria-label="لینک خرید" placeholder="https://..." value={linkInput} onChange={e=>setLinkInput(e.target.value)} disabled={busy || !serverStatus} />
                            <button type="button" className="bg-nexus-primary hover:bg-indigo-600 text-white p-2 rounded-lg disabled:opacity-50" aria-label="افزودن لینک خرید" onClick={addLink} disabled={busy || !serverStatus || draft.links.length>=5}>+</button></div>
                        <div className="space-y-1.5">{draft.links.map((link,index)=><div key={index} className="flex items-center justify-between bg-black/20 p-2 rounded-lg text-xs"><a href={link} target="_blank" className="text-blue-400 truncate" rel="noreferrer">{link}</a><button type="button" aria-label="حذف لینک خرید" title="حذف لینک خرید" className="text-red-400 hover:text-red-300 p-1" onClick={()=>change('links',draft.links.filter((_,i)=>i!==index))}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg></button></div>)}</div>
                    </div>
                </div>
                <div className="flex gap-2 mt-4 w-full"><button type="button" disabled={busy} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-2.5 font-bold transition" onClick={add}>بررسی و تأیید قطعه</button><button type="button" disabled={busy} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg px-3 py-2.5 font-bold transition" onClick={()=>setDraft(null)}>انصراف</button></div>
            </div></ModalOverlay>}
            {basketOpen && <ModalOverlay><div className="glass-panel border border-white/10 p-5 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-auto shadow-2xl" role="dialog" aria-label="سبد ورود">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <h2 className="font-bold text-white text-lg">سبد ورود قطعات</h2>
                    <span className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-3 py-1">{items.length} ردیف</span>
                </div>
                {pending && <p className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">نتیجه ثبت قبلی نامشخص است؛ برای جلوگیری از تکرار، ابتدا همان ثبت را دوباره بررسی کنید.</p>}
                {!items.length && <p className="text-slate-300 text-sm text-center p-6 mt-4 rounded-xl border border-white/10 bg-white/5">سبد ورود خالی است.</p>}
                <div className="space-y-3 mt-4">{items.map((item,i)=><div data-entry-basket-row className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white flex items-center gap-4 overflow-x-auto custom-scroll" key={i}>
                    <span className="leading-7 whitespace-nowrap">{item.snapshot.val} — {item.snapshot.part_code || item.part_id} — محل: {item.snapshot.storage_location || 'ثبت نشده'} — انبار: {warehouseName(item.warehouse_id)} — تعداد: {item.qty} — قیمت هر عدد: {item.price} — دلار: {item.usd_rate} — فروشنده: {item.vendor_name} — تاریخ: {item.date}</span>
                    <div className="flex shrink-0 gap-2"><button type="button" disabled={busy||!!pending} className="w-9 h-9 rounded-full bg-nexus-primary/20 text-nexus-primary hover:bg-nexus-primary hover:text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={()=>edit(i)} title="ویرایش" aria-label="ویرایش"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button><button type="button" disabled={busy||!!pending} className="w-9 h-9 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={()=>setItems(old=>old.filter((_,n)=>n!==i))} title="حذف" aria-label="حذف"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg></button></div>
                </div>)}</div>
                <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10"><button type="button" disabled={busy||!items.length||!serverStatus} className="flex-1 min-w-[135px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={submit}>{pending?'بررسی دوباره ثبت':'تأیید و ثبت نهایی'}</button><button type="button" disabled={busy||!items.length||!!pending} className="flex-1 min-w-[135px] bg-slate-700 hover:bg-slate-600 text-white rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={printDraft}>چاپ پیش‌نویس</button><button type="button" disabled={busy} className="flex-1 min-w-[135px] bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={()=>setBasketOpen(false)}>ادامه کار</button></div>
            </div></ModalOverlay>}
            {recentOpen && <ModalOverlay><div className="glass-panel p-5 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-auto" role="dialog" aria-label="برگه‌های ورود"><h2 className="text-white font-bold">برگه‌های ورود</h2>
                <div className="flex flex-wrap items-end gap-2 mt-4 mb-3">
                    <label className="text-xs text-gray-300 flex-1">نام ثبت‌کننده یا شناسه<input className="nexus-input w-full p-2 mt-1" aria-label="جستجوی برگه" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')loadRecent(1)}} /></label>
                    <div className="w-48"><PersianDatePicker label="تاریخ ثبت" value={historyDate} onChange={setHistoryDate} /></div>
                    <button type="button" disabled={historyLoading} className="bg-indigo-600 text-white rounded-lg px-3 py-2 disabled:opacity-40" onClick={()=>loadRecent(1)}>جستجو</button>
                    <button type="button" disabled={historyLoading} className="bg-slate-700 text-white rounded-lg px-3 py-2 disabled:opacity-40" onClick={()=>{setSearch('');setHistoryDate('');loadRecent(1,'','');}}>پاک کردن</button>
                </div>
                {!recent.length && <p className="text-slate-300">برگه‌ای یافت نشد.</p>}
                {recent.map(r=><div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-white text-sm border-b border-white/10"><div className="flex flex-wrap gap-3"><span>تاریخ: {window.toShamsiDateTime(r.timestamp)}</span><span>ثبت‌کننده: {r.username}</span><span title={r.id} dir="ltr">{r.id.slice(0,8)}…</span></div><button type="button" className="bg-slate-700 rounded-lg px-3 py-2" onClick={()=>reprint(r.id)}>چاپ مجدد</button></div>)}
                <div className="flex flex-wrap items-center gap-2 mt-4 text-sm text-slate-300"><button type="button" disabled={historyLoading||historyPage<=1} onClick={()=>loadRecent(historyPage-1,appliedHistory.current.query,appliedHistory.current.date)} className="bg-slate-700 rounded px-3 py-2 disabled:opacity-40">قبلی</button><span>صفحه {historyPage} از {Math.max(1,Math.ceil(historyTotal/20))} — {historyTotal} برگه</span><button type="button" disabled={historyLoading||historyPage*20>=historyTotal} onClick={()=>loadRecent(historyPage+1,appliedHistory.current.query,appliedHistory.current.date)} className="bg-slate-700 rounded px-3 py-2 disabled:opacity-40">بعدی</button></div>
                <button type="button" className="bg-slate-700 text-white rounded px-3 py-2 mt-3" onClick={()=>{historyRequest.current++;setHistoryLoading(false);setRecentOpen(false);}}>بستن</button>
            </div></ModalOverlay>}
            </div>, document.body)}
        </>;
    }
    window.EntryReceipts=EntryReceipts;
})();
