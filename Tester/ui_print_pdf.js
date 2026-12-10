// Optional real Chromium print-layout test. Libraries/browser are supplied outside the repo.
const fs = require('fs');
const vm = require('vm');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium').default;
global.window = {};
global.toShamsi = () => 'date';
global.getPartCodeLocal = item => item.part_code;
vm.runInThisContext(fs.readFileSync('static/js/projects page-print.js','utf8'));
vm.runInThisContext(fs.readFileSync('static/js/withdraw page-print.js','utf8'));
const preview = fs.readFileSync('static/js/print-preview.js','utf8');
function fixture(kind, count) {
 const parts=Array.from({length:count},(_,i)=>({id:i,part_id:i,val:'PART'+i,part_code:'CODE'+i,qty:1,required_qty:1,inventory_qty:0,required:1,in_stock:0,missing:1,toman_price:100,usd_rate:100,package:'pkg',type:'type',storage_location:'A1'}));
 if(kind==='purchase') return window.buildShortagePrintHtml({items:parts,projectName:'Project',count:1,checkedAt:1000,liveUsdRate:100});
 if(kind==='bom') return window.buildBOMPrintHtml({bomItems:parts,productionCount:1,activeProject:{name:'Project'},liveUsdRate:100,totals:{variety:count,usdBatch:1,totalProductionUSD:1,totalProductionToman:100}});
 if(kind==='withdraw') return window.buildWithdrawPrintHtml(parts,'Project','date',{}, {full_name:'User'});
 const source=fs.readFileSync('static/js/inventory-logic.js','utf8');
 const content=source.match(/let htmlContent = `([\s\S]*?)`;/)[1];
 const html=new Function('today','stats', 'return `'+content+'`;')('date',{shortages:parts});
 const row='<tr><td>ROWMARK</td><td>CODE</td><td>PART</td><td>pkg</td><td>type</td><td>vendor</td><td>0</td><td></td></tr>';
 return html+row.repeat(count)+'</tbody></table><script src="/static/js/print-preview.js"></script></body></html>';
}
(async()=>{
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
 try {
  for(const kind of ['purchase','bom','withdraw','inventory']) for(const count of [3,90]) {
   const page=await browser.newPage();
   const html=fixture(kind,count).replace('<script src="/static/js/print-preview.js"></script>','<script>'+preview+'</script>');
   await page.setContent(html,{waitUntil:'load'});
   await page.waitForSelector('.print-repeat-header');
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
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
