// نسخه: 0.130 — ساخت برگه ورود از اطلاعات ثبت‌شده سرور
(function () {
    const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    // توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
    const authMeta = () => {
        const token = typeof getAuthToken === 'function' ? getAuthToken() : '';
        return token ? `<meta name="print-auth-token" content="${token}">` : '';
    };
    window.buildEntryReceiptHtml = receipt => {
        const rows = receipt.items.map((p,i) => `<tr><td>${i+1}</td><td>${esc(p.part_code || 'ثبت نشده')}</td><td>${esc(p.val)}</td><td>${esc(p.package)}</td><td>${esc([p.type,p.watt,p.tolerance,p.tech].filter(Boolean).join(' | '))}</td><td>${esc(p.storage_location || 'ثبت نشده')}</td><td>${esc(p.qty)}</td></tr>`).join('');
        const heading = receipt.draft ? 'پیش‌نویس ـ ثبت نشده' : 'حواله ورود به انبار';
        const meta = receipt.draft
            ? `<span>تهیه‌کننده: ${esc(receipt.username)}</span><span>این برگه ثبت نشده و ممکن است تغییر کند.</span>`
            : `<span>شماره برگه: ${esc(receipt.id)}</span><span>ثبت‌کننده: ${esc(receipt.username)}</span><span>تاریخ ثبت: ${esc(receipt.timestamp)}</span>`;
        return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>حواله ورود انبار</title><style>
        @font-face{font-family:Vazirmatn;src:url('/static/fonts/Vazirmatn-Regular.ttf')}body{font-family:Vazirmatn,sans-serif;color:#000;background:#fff;padding:20px}.header{text-align:center;border-bottom:2px solid #000}.meta{display:flex;justify-content:space-between;gap:8px;font-size:11px;margin:12px 0;flex-wrap:wrap}table{border-collapse:collapse;width:100%;font-size:11px}th,td{border:1px solid #555;padding:6px;text-align:center}th{background:#f2f2f2}.signatures{display:flex;justify-content:space-around;margin-top:40px;font-size:11px}thead{display:table-header-group}tr{break-inside:avoid}@media print{body{padding:0}}
        </style></head><body data-report-name="entry"><div class="header"><h2>${heading}</h2></div><div class="meta">${meta}</div><table><thead><tr><th>ردیف</th><th>کد قطعه</th><th>نام قطعه</th><th>بسته‌بندی</th><th>مشخصات</th><th>آدرس انبار</th><th>تعداد ورودی</th></tr></thead><tbody>${rows}</tbody></table><div class="signatures"><span>امضای تحویل‌دهنده: ...............</span><span>امضای انباردار: ...............</span></div>${authMeta()}<script src="/static/js/core/print-profile.js"><\/script><script src="/static/js/core/print-preview.js"><\/script></body></html>`;
    };
    window.writeEntryReceiptWindow = (win, receipt) => {
        win.addEventListener('load', () => {
            const ready = win.document.fonts ? win.document.fonts.ready : Promise.resolve();
            ready.then(() => { try { win.focus(); win.print(); } catch (_) {} });
        }, {once:true});
        win.document.open(); win.document.write(window.buildEntryReceiptHtml(receipt)); win.document.close();
    };
    window.openEntryReceiptPrint = receipt => {
        const win = window.open('', '_blank');
        if (!win) return false;
        window.writeEntryReceiptWindow(win, receipt);
        return true;
    };
})();
