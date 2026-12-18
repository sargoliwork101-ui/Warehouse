const fs=require('fs'),vm=require('vm');
const puppeteer=require('puppeteer-core'), chromium=require('@sparticuz/chromium').default;
global.window={};vm.runInThisContext(fs.readFileSync('static/js/entry/receipts-print.js','utf8'));
const items=Array.from({length:90},(_,i)=>({val:'PARTMARK'+i,part_code:'CODE'+i,package:'0805',type:'Resistor',storage_location:'A1',qty:2}));
const preview=fs.readFileSync('static/js/core/print-preview.js','utf8');
let html=window.buildEntryReceiptHtml({id:'TESTID',username:'USER',timestamp:'DATE',items});
html=html.replace('حواله ورود به انبار','HEADERMARK').replace('امضای تحویل‌دهنده:', 'FOOTERMARK');
html=html.replace('<script src="/static/js/core/print-preview.js"></script>','<script>'+preview+'</script>');
(async()=>{const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});try{const page=await browser.newPage();await page.setContent(html,{waitUntil:'load'});await page.waitForSelector('.print-repeat-footer');await page.emulateMediaType('print');await page.pdf({path:process.argv[2],printBackground:true,preferCSSPageSize:true});}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
