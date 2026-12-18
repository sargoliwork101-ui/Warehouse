// Optional real Chromium print-layout test. Libraries/browser are supplied outside the repo.
const fs = require('fs');
const vm = require('vm');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium').default;
global.window = {};
global.toShamsi = () => 'date';
global.getPartCodeLocal = item => item.part_code;
vm.runInThisContext(fs.readFileSync('static/js/projects/print.js','utf8'));
vm.runInThisContext(fs.readFileSync('static/js/withdraw/print.js','utf8'));
const preview = fs.readFileSync('static/js/core/print-preview.js','utf8');
function fixture(kind, count) {
 const parts=Array.from({length:count},(_,i)=>({id:i,part_id:i,val:'PART'+i,part_code:'CODE'+i,qty:1,required_qty:1,inventory_qty:0,required:1,in_stock:0,missing:1,toman_price:100,usd_rate:100,package:'pkg',type:'type',storage_location:'A1'}));
 if(kind==='purchase') return window.buildShortagePrintHtml({items:parts,projectName:'Project',count:1,checkedAt:1000,liveUsdRate:100});
 if(kind==='bom') return window.buildBOMPrintHtml({bomItems:parts,productionCount:1,activeProject:{name:'Project'},liveUsdRate:100,totals:{variety:count,usdBatch:1,totalProductionUSD:1,totalProductionToman:100}});
 if(kind==='withdraw') return window.buildWithdrawPrintHtml(parts,'Project','date',{}, {full_name:'User'});
 const source=fs.readFileSync('static/js/inventory/logic.js','utf8');
 const content=source.match(/let htmlContent = `([\s\S]*?)`;/)[1];
 const html=new Function('today','stats', 'return `'+content+'`;')('date',{shortages:parts});
 const row='<tr><td>ROWMARK</td><td>CODE</td><td>PART</td><td>pkg</td><td>type</td><td>vendor</td><td>A1</td><td>0</td><td>1</td><td></td></tr>';
 return html+row.repeat(count)+'</tbody></table><script src="/static/js/core/print-preview.js"></script></body></html>';
}
(async()=>{
 const palette={};
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
 try {
  for(const kind of ['purchase','bom','withdraw','inventory']) for(const count of [3,90]) {
   const page=await browser.newPage();
   const html=fixture(kind,count).replace('<script src="/static/js/core/print-preview.js"></script>','<script>'+preview+'</script>');
   await page.setContent(html,{waitUntil:'load'});
   await page.waitForSelector('.print-repeat-header');
   if (count === 3) {
    const colors = () => {
      const table = document.querySelector('table:not(.report-print-frame)');
      const th = table.tHead.rows[0].cells[0], td = table.tBodies[0].rows[0].cells[0];
      return {paper:getComputedStyle(document.querySelector('.preview-paper')).backgroundColor,
              body:getComputedStyle(document.body).backgroundColor,
              headBg:getComputedStyle(th).backgroundColor, headFg:getComputedStyle(th).color,
              cellBg:getComputedStyle(td).backgroundColor, cellFg:getComputedStyle(td).color,
              secondCellBg:getComputedStyle(table.tBodies[0].rows[1].cells[0]).backgroundColor,
              metaBg:document.querySelector('.project-info') ? getComputedStyle(document.querySelector('.project-info')).backgroundColor : null,
              totalBg:document.querySelector('.totals-box') ? getComputedStyle(document.querySelector('.totals-box')).backgroundColor : null};
    };
    palette[kind] = {screen:await page.evaluate(colors)};
    palette[kind].excluded = await page.evaluate(() => {
      const th = document.querySelector('table thead th'), button=th.querySelector('.column-visibility');
      button.click(); const result={background:getComputedStyle(th).backgroundColor, opacity:getComputedStyle(th).opacity}; button.click(); return result;
    });
    await page.emulateMediaType('print');
    palette[kind].print=await page.evaluate(colors);
    await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
    palette[kind].frameBg=await page.evaluate(()=>getComputedStyle(document.querySelector('.report-page-header')).backgroundColor);
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    await page.emulateMediaType(null);
   }
   await page.evaluate(()=>{
    const heading = document.querySelector('.print-repeat-header h1, .print-repeat-header h2') || document.querySelector('.print-repeat-header');
    heading.append(' HEADERMARK');
    const marker = document.createElement('span'); marker.textContent=' FOOTERMARK'; document.querySelector('.print-repeat-footer').append(marker);
    document.querySelectorAll('table thead tr').forEach(row => row.cells[0].firstChild.textContent='COL');
   });
   await page.pdf({path:`${process.argv[2]}/${kind}-${count}.pdf`,printBackground:true,preferCSSPageSize:true});
   if (kind === 'purchase' && count === 3) {
    await page.evaluate(() => document.querySelectorAll('table thead .column-visibility')[1].click());
    await page.pdf({path:`${process.argv[2]}/purchase-hidden.pdf`,printBackground:true,preferCSSPageSize:true});
    const restored = await page.evaluate(() => !document.querySelector('table tbody tr').cells[1].hidden && document.querySelectorAll('table').length === 1);
    if (!restored) throw new Error('Preview was not restored after printing');
   }
   await page.close();
  }
  fs.writeFileSync(`${process.argv[2]}/palette.json`, JSON.stringify(palette));
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
