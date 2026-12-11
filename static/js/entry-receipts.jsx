// نسخه: 0.72 — سبد ورود قطعات و برگه انباردار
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
    function EntryReceipts({selected, setSelected, serverStatus, user, onRecorded, vendorOptions}) {
        const {useState, useEffect, useRef} = React;
        const notify=window.useNotify(), dialog=window.useDialog();
        const keyPrefix='warehouse-entry-pending:'+encodeURIComponent(user.username)+':', basketKey='warehouse-entry-basket:'+user.username;
        const storageKey=payload=>keyPrefix+payload.request_id;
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
        const [busy,setBusy]=useState(false), [lastReceipt,setLastReceipt]=useState(null);
        const lock=useRef(false);
        useEffect(()=>{try{sessionStorage.setItem(basketKey,JSON.stringify(items));}catch(_){}},[items,basketKey]);
        useEffect(()=>{if(draft && window.lucide) window.lucide.createIcons();},[!!draft]);
        useEffect(()=>{
            if (!selected) return;
            if (pending) { notify.show('نتیجه ثبت نامشخص','ابتدا نتیجه ثبت قبلی را در سبد بررسی کنید.','error'); setSelected(null); return; }
            let links;
            try { links=priorLinks(selected.purchase_links); }
            catch (_) {notify.show('خطای لینک‌های خرید','خواندن لینک‌های قبلی ممکن نیست؛ برای جلوگیری از حذف اطلاعات، ابتدا لینک‌های قطعه را بررسی کنید.','error');setSelected(null);return;}
            setDraft({part:selected, qty:'', price:'', usd_rate:'', vendor_name:'', date:window.getJalaliDate ? window.getJalaliDate() : getJalaliDate(), invoice_number:'',reason:'', links});
            setLinkInput('');
            setEditing(null); setSelected(null);
        },[selected, pending]);
        const change=(field,value)=>setDraft(old=>({...old,[field]:value}));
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
            if (!Number.isSafeInteger(qty)||qty<1||qty>2147483647||!Number.isFinite(price)||price<=0||price>1e15||!Number.isFinite(rate)||rate<=0||rate>1e15||!draft.vendor_name.trim()||!validDate(draft.date)||['vendor_name','date','invoice_number','reason'].some(k=>draft[k].length>500)) {
                notify.show('اطلاعات ناقص','تعداد صحیح و مثبت، قیمت هر عدد، نرخ دلار، فروشنده و تاریخ شمسی معتبر (سال/ماه/روز) را وارد کنید.','error'); return;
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
                if(!await dialog.ask('تأیید قطعه',`${fresh.val} — کد ${fresh.part_code || fresh.id} — بسته‌بندی: ${fresh.package || 'ثبت نشده'}\nتعداد: ${qty}، قیمت هر عدد: ${price} تومان، نرخ دلار: ${rate}\nفروشنده: ${draft.vendor_name}، تاریخ: ${draft.date}\nمحل: ${fresh.storage_location || 'ثبت نشده'}\nفاکتور: ${draft.invoice_number || '—'}، دلیل: ${draft.reason || '—'}، تعداد لینک: ${links.length}\nبه سبد اضافه شود؟`,'warning')) return;
                const item={part_id:fresh.id,qty,price,usd_rate:rate,vendor_name:draft.vendor_name.trim(),date:draft.date.trim(),invoice_number:draft.invoice_number.trim(),reason:draft.reason.trim(),purchase_links:links,snapshot:current};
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
                setEditing(index);setDraft({part,qty:String(item.qty),price:String(item.price),usd_rate:String(item.usd_rate),vendor_name:item.vendor_name,date:item.date,invoice_number:item.invoice_number,reason:item.reason,links:[...item.purchase_links]});setLinkInput('');setBasketOpen(false);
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
        const loadRecent=async()=>{
            try {const r=await window.fetchAPI('/entry-receipts');if(!r.ok) throw Error();setRecent(r.data);setRecentOpen(true);}catch(_){notify.show('خطا','فهرست برگه‌ها دریافت نشد.','error');}
        };
        const reprint=async id=>{
            const win=window.open('', '_blank');
            if(!win){notify.show('چاپ باز نشد','پنجره چاپ مسدود شد.','error');return;}
            try{const r=await window.fetchAPI('/entry-receipts/'+encodeURIComponent(id));if(!r.ok) throw Error();window.writeEntryReceiptWindow(win,r.data.receipt);}
            catch(_){win.close();notify.show('خطا','برگه دریافت نشد.','error');}
        };
        return <>
            <div className="flex flex-wrap gap-2 p-3 border-b border-white/10">
                <button type="button" className="bg-indigo-600 text-white rounded-lg px-3 py-2 text-xs" onClick={()=>setBasketOpen(true)}>سبد ورود ({items.length})</button>
                <button type="button" className="bg-slate-700 text-white rounded-lg px-3 py-2 text-xs" onClick={loadRecent}>برگه‌های ورود و چاپ مجدد</button>
                {lastReceipt && <button type="button" className="bg-slate-700 text-white rounded-lg px-3 py-2 text-xs" onClick={()=>print(lastReceipt)}>چاپ مجدد آخرین برگه</button>}
            </div>
            {ReactDOM.createPortal(<div style={{position:'relative', zIndex:90}}>
            {draft && <ModalOverlay><div className="glass-panel border border-white/10 p-5 rounded-xl max-w-xl w-full max-h-[85vh] overflow-auto" role="dialog" aria-label="افزودن موجودی">
                <h2 className="font-bold text-white mb-3">افزودن موجودی قطعه</h2>
                <p className="text-sm text-cyan-300 mb-3">{draft.part.val} — کد: {draft.part.part_code || draft.part.id} — بسته‌بندی: {draft.part.package || '—'} — محل: {draft.part.storage_location || 'ثبت نشده؛ آدرس را پیش از چیدمان بررسی کنید'} — موجودی فعلی: {draft.part.quantity}</p>
                <p className="text-xs text-slate-300 mb-3">قیمت ثبت‌شده قطعه: {draft.part.toman_price || 'نامشخص'} تومان | نرخ ثبت‌شده: {draft.part.usd_rate || 'نامشخص'}</p>
                <div className="grid grid-cols-2 gap-3">
                    <div data-entry-field="qty"><NexusInput label="تعداد خریداری‌شده *" type="number" value={draft.qty} onChange={e=>change('qty',e.target.value)} onKeyPress={preventNonNumeric} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="price"><NexusInput label="قیمت هر عدد (تومان) *" value={draft.price} onChange={e=>change('price',formatMoney(e.target.value))} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="usd_rate"><NexusInput label="نرخ دلار خرید (تومان) *" value={draft.usd_rate} onChange={e=>change('usd_rate',formatMoney(e.target.value))} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="vendor"><NexusSelect label="نام فروشنده *" value={draft.vendor_name} onChange={e=>change('vendor_name',e.target.value)} options={[...new Set([...(vendorOptions || []), ...(draft.vendor_name ? [draft.vendor_name] : [])])]} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="date" className="pt-5"><PersianDatePicker label="تاریخ خرید/فاکتور" value={draft.date} onChange={value=>change('date',value)} /></div>
                    <div data-entry-field="invoice"><NexusInput label="شماره فاکتور" value={draft.invoice_number} onChange={e=>change('invoice_number',e.target.value)} disabled={busy || !serverStatus} placeholder="مثلاً ۱۲۳۴۵" /></div>
                    <div data-entry-field="reason" className="col-span-2"><NexusInput label="پروژه / دلیل خرید" value={draft.reason} onChange={e=>change('reason',e.target.value)} disabled={busy || !serverStatus} /></div>
                    <div data-entry-field="links" className="col-span-2 bg-white/5 p-3 rounded-xl border border-white/5">
                        <label className="text-nexus-accent text-xs mb-2 block font-bold">لینک‌های خرید (اختیاری - حداکثر ۵ مورد)</label>
                        <div className="flex gap-2 mb-2"><input className="nexus-input flex-1 px-3 py-2 text-xs ltr" aria-label="لینک خرید" placeholder="https://..." value={linkInput} onChange={e=>setLinkInput(e.target.value)} disabled={busy || !serverStatus} />
                            <button type="button" className="bg-nexus-primary hover:bg-indigo-600 text-white p-2 rounded-lg disabled:opacity-50" aria-label="افزودن لینک خرید" onClick={addLink} disabled={busy || !serverStatus || draft.links.length>=5}>+</button></div>
                        <div className="space-y-1.5">{draft.links.map((link,index)=><div key={index} className="flex items-center justify-between bg-black/20 p-2 rounded-lg text-xs"><a href={link} target="_blank" className="text-blue-400 truncate" rel="noreferrer">{link}</a><button type="button" aria-label="حذف لینک خرید" onClick={()=>change('links',draft.links.filter((_,i)=>i!==index))}>×</button></div>)}</div>
                    </div>
                </div>
                <div className="flex gap-2 mt-4"><button type="button" disabled={busy} className="bg-indigo-600 text-white rounded-lg px-3 py-2" onClick={add}>بررسی و تأیید قطعه</button><button type="button" disabled={busy} className="bg-slate-700 text-white rounded-lg px-3 py-2" onClick={()=>setDraft(null)}>انصراف</button></div>
            </div></ModalOverlay>}
            {basketOpen && <ModalOverlay><div className="glass-panel border border-white/10 p-5 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-auto shadow-2xl" role="dialog" aria-label="سبد ورود">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <h2 className="font-bold text-white text-lg">سبد ورود قطعات</h2>
                    <span className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-3 py-1">{items.length} ردیف</span>
                </div>
                {pending && <p className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">نتیجه ثبت قبلی نامشخص است؛ برای جلوگیری از تکرار، ابتدا همان ثبت را دوباره بررسی کنید.</p>}
                {!items.length && <p className="text-slate-300 text-sm text-center p-6 mt-4 rounded-xl border border-white/10 bg-white/5">سبد ورود خالی است.</p>}
                <div className="space-y-3 mt-4">{items.map((item,i)=><div data-entry-basket-row className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white" key={i}>
                    <span className="leading-7 break-words">{item.snapshot.val} — {item.snapshot.part_code || item.part_id} — محل: {item.snapshot.storage_location || 'ثبت نشده'} — تعداد: {item.qty} — قیمت هر عدد: {item.price} — دلار: {item.usd_rate} — فروشنده: {item.vendor_name} — تاریخ: {item.date}</span>
                    <div className="flex flex-wrap gap-2 mt-3"><button type="button" disabled={busy||!!pending} className="bg-slate-700 hover:bg-slate-600 rounded-lg px-3 py-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={()=>edit(i)}>ویرایش</button><button type="button" disabled={busy||!!pending} className="bg-red-900 hover:bg-red-800 rounded-lg px-3 py-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={()=>setItems(old=>old.filter((_,n)=>n!==i))}>حذف</button></div>
                </div>)}</div>
                <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10"><button type="button" disabled={busy||!items.length||!serverStatus} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={submit}>{pending?'بررسی دوباره ثبت':'تأیید و ثبت نهایی'}</button><button type="button" disabled={busy||!items.length||!!pending} className="bg-slate-700 hover:bg-slate-600 text-white rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={printDraft}>چاپ پیش‌نویس</button><button type="button" disabled={busy} className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold rounded-xl px-4 py-2.5 transition disabled:opacity-40 disabled:cursor-not-allowed" onClick={()=>setBasketOpen(false)}>ادامه کار</button></div>
            </div></ModalOverlay>}
            {recentOpen && <ModalOverlay><div className="glass-panel p-5 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-auto" role="dialog" aria-label="برگه‌های ورود"><h2 className="text-white font-bold">برگه‌های ورود</h2>
                {!recent.length && <p className="text-slate-300">برگه‌ای ثبت نشده است.</p>}
                {recent.map(r=><div key={r.id} className="flex justify-between gap-2 p-2 text-white text-xs border-b border-white/10"><span>{r.timestamp} — {r.username} — {r.id}</span><button type="button" onClick={()=>reprint(r.id)}>چاپ مجدد</button></div>)}
                <button type="button" className="bg-slate-700 text-white rounded px-3 py-2 mt-3" onClick={()=>setRecentOpen(false)}>بستن</button>
            </div></ModalOverlay>}
            </div>, document.body)}
        </>;
    }
    window.EntryReceipts=EntryReceipts;
})();
