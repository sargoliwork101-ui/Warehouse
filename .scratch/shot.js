const puppeteer = require('puppeteer-core'), chromium = require('@sparticuz/chromium').default;
(async () => {
 const browser = await puppeteer.launch({args: chromium.args, executablePath: await chromium.executablePath(), headless: true});
 try {
  const page = await browser.newPage(); await page.setViewport({width:1366,height:900});
  await page.evaluateOnNewDocument(base=>{const old=window.fetch;window.fetch=(url,opts)=>old(typeof url==='string'?url.replace('http://127.0.0.1:8090',base):url,opts)},new URL(process.argv[2]).origin);
  await page.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('input'); const inputs=await page.$$('input'); await inputs[0].type('admin'); await inputs[1].type('admin');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='تنظیمات'),{timeout:15000});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='تنظیمات').click());
  await new Promise(r=>setTimeout(r,2500));
  await page.screenshot({path:'/home/user/Warehouse/.scratch/settings-server.png'});
  console.log('shot ok');
 } finally {await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
