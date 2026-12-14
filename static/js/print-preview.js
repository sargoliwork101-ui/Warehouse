// ابزار مشترک پیش‌نمایش گزارش‌ها؛ بدون وابستگی خارجی.
(function () {
    'use strict';
    function init() {
        if (document.querySelector('.preview-toolbar')) return;
        const tables = Array.from(document.querySelectorAll('table')).filter(t => t.tHead && t.tHead.rows.length);
        const style = document.createElement('style');
        style.textContent = `
          @page{size:A4 landscape;margin:10mm}
          @media screen{
           body{background:white!important;margin:0!important;padding:0!important;color:#111}
           .preview-toolbar{box-sizing:border-box;width:100%;font:13px Vazirmatn,sans-serif;direction:rtl;background:#f8fafc;border-bottom:1px solid #94a3b8;padding:8px 16px;position:sticky;top:0;z-index:10}
           .preview-toolbar button{font:inherit;cursor:pointer;padding:6px 14px;margin:2px}
           .preview-paper{box-sizing:border-box;width:297mm;min-height:210mm;margin:15px auto;padding:16mm 10mm 24mm;background:white;box-shadow:0 2px 14px #0003;font-family:Vazirmatn,sans-serif;color:#111}
           .preview-paper table{width:100%;table-layout:fixed;max-width:100%}
           .preview-paper th,.preview-paper td{padding:3px!important;font-size:9px;overflow-wrap:anywhere}
           .column-excluded{opacity:.35;text-decoration:line-through;background:#e2e8f0!important}
           .print-repeat-header{display:none}.print-repeat-footer{display:flex;justify-content:space-between;gap:8px;margin-top:25px;font-size:10px}
          }
          /* رنگ بسیار روشن فقط در سرستون‌ها؛ زمینه گزارش و ردیف‌ها سفید می‌ماند. */
          .preview-paper>h1,.preview-paper>h2,.preview-paper>.header h1,.preview-paper>.header h2,.report-page-header h1,.report-page-header h2{color:#172c30}
          .preview-paper .project-info,.preview-paper .totals-box{background:white!important}
          .print-data-table>thead>tr>th{background-color:#eff7f5!important;color:#172c30!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}
          .print-data-table>tbody>tr>td{background-color:white!important;color:#172c30}
          .print-data-table>thead>tr>th,.print-data-table>tbody>tr>td{border-color:#aabdbd!important}
          @media screen{.print-data-table .column-excluded{background:#e2e8f0!important}}
          .preview-warning{color:#9f1239;font-weight:bold}.preview-original-signatures{display:none}
          table th{position:relative}table{table-layout:fixed;max-width:100%}th,td{overflow-wrap:anywhere}
          .column-resize{position:absolute;left:-4px;top:0;bottom:0;width:9px;cursor:col-resize;touch-action:none;z-index:2}
          .column-visibility{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;padding:2px;border:0;background:transparent;color:#1d4ed8;cursor:pointer}
          .column-visibility svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.8}.column-visibility[aria-pressed="false"]{color:#991b1b;text-decoration:none}
          @media print{
           .preview-toolbar,.column-resize,.column-visibility{display:none!important}
           body,.preview-paper{padding:0!important;margin:0!important;width:auto!important;box-shadow:none!important;background:white!important;font-family:Vazirmatn,sans-serif!important}
           .preview-original-header,.preview-original-signatures{display:none!important}
           .print-repeat-header{display:none!important}
           .report-print-frame{table-layout:auto!important;width:100%;border:0!important;border-collapse:collapse;margin:0!important}
           .report-print-frame>thead{display:table-header-group}.report-print-frame>tfoot{display:table-footer-group}
           .report-print-frame>thead>tr>th,.report-print-frame>tfoot>tr>td,.report-print-frame>tbody>tr>td{border:0!important;padding:0!important}
           .report-print-frame>thead>tr>th{height:24mm;vertical-align:top;text-align:center;background:transparent!important}
           .report-print-frame>tfoot>tr>td{height:18mm}
           .report-print-frame>tbody>tr{break-inside:auto;page-break-inside:auto}.report-print-frame>tbody>tr>td{vertical-align:top}
           .report-page-header{font:10px Vazirmatn,sans-serif;text-align:center}
           .report-page-header h1,.report-page-header h2{font-size:16px;margin:2px 0}
           .report-page-header .meta,.report-page-header .project-info{font-size:10px;margin:2px 0;padding:0;border:0}
           .print-repeat-footer{display:flex;position:fixed;bottom:0;left:0;right:0;justify-content:space-between;gap:8px;font-family:Vazirmatn,sans-serif;font-size:9px}
           thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}
           table{max-width:100%;width:100%;table-layout:fixed}th,td{padding:3px!important;font-size:9px;overflow-wrap:anywhere}
          }`;
        document.head.appendChild(style);
        const toolbar = document.createElement('section'); toolbar.className = 'preview-toolbar no-print';
        toolbar.innerHTML = '<strong>پیش‌نمایش چاپ</strong> <button type="button" class="preview-print">چاپ</button><button type="button" class="preview-final" aria-pressed="false">نمای نهایی چاپ</button><button type="button" class="preview-reset">بازنشانی عرض‌ها</button><span>چشم کنار هر عنوان: انتخاب چاپ؛ لبه ستون: تغییر عرض.</span><div class="preview-warning" role="status"></div>';
        const paper = document.createElement('main'); paper.className = 'preview-paper';
        while (document.body.firstChild) paper.appendChild(document.body.firstChild);
        document.body.append(toolbar, paper);
        const header = document.createElement('div'); header.className = 'print-repeat-header';
        const heading = paper.querySelector(':scope > .header, :scope > h1, :scope > h2');
        if (heading) { header.appendChild(heading.cloneNode(true)); heading.classList.add('preview-original-header'); }
        else { const title = document.createElement('h2'); title.textContent = document.title; header.appendChild(title); }
        const meta = paper.querySelector(':scope > .meta, :scope > .project-info');
        if (meta) { header.appendChild(meta.cloneNode(true)); meta.classList.add('preview-original-header'); }
        paper.appendChild(header);
        const footer = document.createElement('div'); footer.className = 'print-repeat-footer';
        const oldSignatures = paper.querySelector('.signatures');
        if (oldSignatures) { footer.innerHTML = oldSignatures.innerHTML; oldSignatures.classList.add('preview-original-signatures'); }
        else {
            footer.innerHTML = '<span>امضا یا مهر تهیه‌کننده: ....................</span><span>امضا یا مهر بررسی‌کننده: ....................</span><span>امضا یا مهر تأییدکننده: ....................</span>';
            const existing = Array.from(paper.children).find(x => x.tagName === 'DIV' && x.textContent.includes('امضا تحویل گیرنده'));
            if (existing) { footer.innerHTML = existing.innerHTML; existing.classList.add('preview-original-signatures'); }
        }
        paper.appendChild(footer);
        const warning = toolbar.querySelector('.preview-warning');
        let finalView = false;
        const columnStates = [];
        function applyView(hideExcluded) {
            columnStates.forEach(state => {
                state.col.hidden = hideExcluded && !state.visible;
                state.cells.forEach(cell => { cell.hidden = hideExcluded && !state.visible; cell.classList.toggle('column-excluded', !state.visible); });
            });
        }
        function warn() {
            const tooWide = tables.some(t => Array.from(t.querySelectorAll('col')).reduce((sum,c)=>sum+(!c.hidden ? (parseFloat(c.style.width)||0) : 0),0) > 100.01);
            warning.textContent = tooWide ? 'مجموع عرض ستون‌ها از عرض برگه بیشتر است؛ ممکن است بخشی از جدول چاپ نشود. عرض‌ها را کم کنید.' : '';
        }
        tables.forEach(table => {
            table.classList.add('print-data-table');
            const headers = Array.from(table.tHead.rows[0].cells);
            if (!headers.length) return;
            const oldColgroup = table.querySelector('colgroup'); if (oldColgroup) oldColgroup.remove();
            const group = document.createElement('colgroup');
            const weights = headers.length === 13 ? [3,9,8,18,7,5,5,5,5,6,6,9,9] : headers.map(() => 1);
            const weightTotal = weights.reduce((a,b) => a+b, 0);
            const cols = headers.map((_,i) => { const col=document.createElement('col'); col.style.width=(100*weights[i]/weightTotal)+'%'; col.dataset.defaultWidth=col.style.width; group.appendChild(col); return col; });
            table.insertBefore(group, table.firstChild);
            headers.forEach((th,index) => {
                const title = th.textContent.trim(); th.style.width='';
                const state = {col:cols[index], cells:Array.from(table.rows).map(row=>row.cells[index]).filter(Boolean), visible:true};
                columnStates.push(state);
                const eye=document.createElement('button'); eye.type='button'; eye.className='column-visibility';
                eye.setAttribute('aria-label','چاپ ستون '+title); eye.setAttribute('aria-pressed','true'); eye.title='چاپ ستون '+title;
                eye.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5 10 6.5 10 6.5-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
                eye.addEventListener('click', () => { state.visible=!state.visible; eye.setAttribute('aria-pressed', String(state.visible)); applyView(finalView); warn(); });
                th.appendChild(eye);
                const handle=document.createElement('span'); handle.className='column-resize'; handle.tabIndex=0;
                handle.setAttribute('role','slider'); handle.setAttribute('aria-label','تنظیم عرض '+title);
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
        });
        toolbar.querySelector('.preview-final').addEventListener('click', function() {
            finalView=!finalView; this.setAttribute('aria-pressed',String(finalView)); this.textContent=finalView ? 'بازگشت به تنظیم ستون‌ها' : 'نمای نهایی چاپ'; applyView(finalView); warn();
        });
        toolbar.querySelector('.preview-reset').addEventListener('click', () => { tables.forEach(t => { t.querySelectorAll('col').forEach(c=>c.style.width=c.dataset.defaultWidth); }); warn(); });
        let printFrame = null;
        window.addEventListener('beforeprint', () => {
            applyView(true);
            if (printFrame) return;
            // سربرگ جدول در هر صفحه تکرار می‌شود و جای امضا بدون مختصات منفی محفوظ می‌ماند.
            printFrame = document.createElement('table'); printFrame.className = 'report-print-frame';
            const frameHead = printFrame.createTHead();
            const headCell = document.createElement('th'); headCell.className = 'report-page-header';
            headCell.innerHTML = header.innerHTML; frameHead.insertRow().appendChild(headCell);
            const frameFoot = printFrame.createTFoot(); frameFoot.insertRow().insertCell();
            const content = printFrame.createTBody().insertRow().insertCell();
            Array.from(paper.childNodes).forEach(node => { if (node !== header && node !== footer) content.appendChild(node); });
            paper.insertBefore(printFrame, header);
        });
        window.addEventListener('afterprint', () => {
            if (printFrame) {
                const content = printFrame.tBodies[0].rows[0].cells[0];
                while (content.firstChild) paper.insertBefore(content.firstChild, printFrame);
                printFrame.remove(); printFrame = null;
            }
            applyView(finalView); warn();
        });
        toolbar.querySelector('.preview-print').addEventListener('click', () => { (document.fonts ? document.fonts.ready : Promise.resolve()).then(()=>window.print()); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
