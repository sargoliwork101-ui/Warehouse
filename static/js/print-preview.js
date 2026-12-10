// ابزار مشترک پیش‌نمایش گزارش‌ها؛ وابستگی خارجی ندارد.
(function () {
    'use strict';
    function init() {
        if (document.querySelector('.preview-toolbar')) return;
        const tables = Array.from(document.querySelectorAll('table')).filter(t => t.tHead && t.tHead.rows.length);
        const style = document.createElement('style');
        style.textContent = `
          .preview-toolbar{font-family:Vazirmatn,sans-serif;direction:rtl;background:#eef2f7;border:1px solid #94a3b8;padding:12px;margin:0 0 16px;color:#111;font-size:13px}
          .preview-toolbar button{font:inherit;cursor:pointer;padding:6px 16px;margin:4px}
          .preview-columns{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.preview-columns label{white-space:nowrap}
          .preview-warning{color:#9f1239;font-weight:bold}.column-resize{position:absolute;left:-4px;top:0;bottom:0;width:9px;cursor:col-resize;touch-action:none;z-index:2}
          table th{position:relative}table{table-layout:fixed;max-width:100%}th,td{overflow-wrap:anywhere}
          .print-repeat-header{display:none}.print-repeat-footer{display:flex;justify-content:space-between;gap:8px;margin-top:25px;font-size:10px}.preview-original-signatures{display:none}
          @page{size:A4 landscape;margin:30mm 10mm 24mm}
          @media print{
           .preview-toolbar,.column-resize{display:none!important}
           body{padding:0!important;margin:0!important;font-family:Vazirmatn,sans-serif!important}
           .preview-original-header,.preview-original-signatures{display:none!important}
           .print-repeat-header{display:block;position:fixed;top:-25mm;left:0;right:0;height:22mm;text-align:center;font-family:Vazirmatn,sans-serif;font-size:10px}
           .print-repeat-header h1,.print-repeat-header h2{font-size:16px;margin:2px 0}
           .print-repeat-header .meta,.print-repeat-header .project-info{font-size:10px;margin:2px 0;padding:0;border:0}
           .print-repeat-footer{display:flex;position:fixed;bottom:-19mm;left:0;right:0;justify-content:space-between;gap:8px;font-family:Vazirmatn,sans-serif;font-size:9px}
           thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}
           table{max-width:100%;width:100%;table-layout:fixed}th,td{padding:3px!important;font-size:9px;overflow-wrap:anywhere}
          }`;
        document.head.appendChild(style);
        const toolbar = document.createElement('section'); toolbar.className = 'preview-toolbar no-print';
        toolbar.innerHTML = '<strong>پیش‌نمایش چاپ</strong><p>ستون‌های دلخواه را انتخاب کنید؛ برای تغییر عرض، مرز سمت چپ عنوان ستون را بکشید یا روی آن با کلیدهای جهت‌دار تنظیم کنید.</p><button type="button" class="preview-print">چاپ</button><button type="button" class="preview-reset">بازنشانی عرض‌ها</button><div class="preview-warning" role="status"></div>';
        document.body.prepend(toolbar);
        const header = document.createElement('div'); header.className = 'print-repeat-header';
        const heading = document.querySelector('body > .header, body > h1, body > h2');
        if (heading) { header.appendChild(heading.cloneNode(true)); heading.classList.add('preview-original-header'); }
        else { const title = document.createElement('h2'); title.textContent = document.title; header.appendChild(title); }
        const meta = document.querySelector('body > .meta, body > .project-info');
        if (meta) { header.appendChild(meta.cloneNode(true)); meta.classList.add('preview-original-header'); }
        document.body.appendChild(header);
        const footer = document.createElement('div'); footer.className = 'print-repeat-footer';
        const oldSignatures = document.querySelector('.signatures');
        if (oldSignatures) { footer.innerHTML = oldSignatures.innerHTML; oldSignatures.classList.add('preview-original-signatures'); }
        else {
            footer.innerHTML = '<span>امضا یا مهر تهیه‌کننده: ....................</span><span>امضا یا مهر بررسی‌کننده: ....................</span><span>امضا یا مهر تأییدکننده: ....................</span>';
            // حواله خروج از قبل محل امضا دارد؛ همان متن در همه صفحات تکرار می‌شود.
            const existing = Array.from(document.querySelectorAll('body > div')).find(x => x.textContent.includes('امضا تحویل گیرنده'));
            if (existing) { footer.innerHTML = existing.innerHTML; existing.classList.add('preview-original-signatures'); }
        }
        document.body.appendChild(footer);
        const warning = toolbar.querySelector('.preview-warning');
        function warn() {
            const tooWide = tables.some(t => Array.from(t.querySelectorAll('col')).reduce((sum,c)=>sum+(c.hidden ? 0 : (parseFloat(c.style.width)||0)),0) > 100.01);
            warning.textContent = tooWide ? 'مجموع عرض ستون‌ها از عرض برگه بیشتر است؛ ممکن است بخشی از جدول چاپ نشود. عرض‌ها را کم کنید.' : '';
        }
        tables.forEach((table, tableIndex) => {
            const headers = Array.from(table.tHead.rows[0].cells);
            if (!headers.length) return;
            const oldColgroup = table.querySelector('colgroup'); if (oldColgroup) oldColgroup.remove();
            const group = document.createElement('colgroup');
            const weights = headers.length === 13 ? [3,9,8,18,7,5,5,5,5,6,6,9,9] : headers.map(() => 1);
            const weightTotal = weights.reduce((a,b) => a+b, 0);
            const cols = headers.map((_,i) => { const col=document.createElement('col'); col.style.width=(100*weights[i]/weightTotal)+'%'; col.dataset.defaultWidth=col.style.width; group.appendChild(col); return col; });
            table.insertBefore(group, table.firstChild);
            const section = document.createElement('div'); section.className='preview-columns';
            const title=document.createElement('strong'); title.textContent='جدول '+(tableIndex+1)+':'; section.appendChild(title);
            headers.forEach((th,index) => {
                // حذف عرض‌های قبلی باعث می‌شود اندازه‌های انتخاب‌شده واقعاً اعمال شوند.
                th.style.width='';
                const label=document.createElement('label'), cb=document.createElement('input');
                cb.type='checkbox'; cb.checked=true; label.append(cb, document.createTextNode(' '+th.textContent.trim())); section.appendChild(label);
                cb.addEventListener('change', () => {
                    Array.from(table.rows).forEach(row => { if (row.cells[index]) row.cells[index].hidden=!cb.checked; });
                    cols[index].hidden=!cb.checked; warn();
                });
                const handle=document.createElement('span'); handle.className='column-resize'; handle.tabIndex=0;
                handle.setAttribute('role','slider'); handle.setAttribute('aria-label','تنظیم عرض '+th.textContent.trim());
                const resize = delta => { cols[index].style.width=Math.max(2, Math.min(100, (parseFloat(cols[index].style.width)||0)+delta))+'%'; warn(); };
                handle.addEventListener('pointerdown', event => {
                    event.preventDefault(); const start=event.clientX, initial=parseFloat(cols[index].style.width), width=table.getBoundingClientRect().width;
                    if (!width) return;
                    function move(e) { cols[index].style.width=Math.max(2,Math.min(100,initial+(start-e.clientX)/width*100))+'%'; warn(); }
                    function stop() { window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',stop); }
                    window.addEventListener('pointermove',move); window.addEventListener('pointerup',stop);
                });
                handle.addEventListener('keydown', event => { if (event.key==='ArrowLeft'||event.key==='ArrowRight') {event.preventDefault();resize(event.key==='ArrowLeft'?1:-1);} });
                th.appendChild(handle);
            });
            toolbar.appendChild(section);
            table.dataset.previewTable='1';
        });
        toolbar.querySelector('.preview-reset').addEventListener('click', () => { tables.forEach(t => { const cs=Array.from(t.querySelectorAll('col')); cs.forEach(c=>c.style.width=c.dataset.defaultWidth); }); warn(); });
        toolbar.querySelector('.preview-print').addEventListener('click', () => { (document.fonts ? document.fonts.ready : Promise.resolve()).then(()=>window.print()); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
