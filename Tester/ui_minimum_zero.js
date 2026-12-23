// Chromium: راهنما، ذخیره مقدار صفر در فرم واقعی و نمایش کسری.
const assert=require('assert');
const puppeteer=require('puppeteer-core'),chromium=require('@sparticuz/chromium').default;
(async()=>{
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
 try{
  const page=await browser.newPage();await page.setViewport({width:1280,height:720});
  await page.evaluateOnNewDocument(base=>{const old=window.fetch;window.fetch=(url,opts)=>old(typeof url==='string'?url.replace('http://127.0.0.1:8090',base):url,opts)},new URL(process.argv[2]).origin);
  await page.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('input');const inputs=await page.$$('input');await inputs[0].type('admin');await inputs[1].type('admin');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='ورود قطعه'),{timeout:30000});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ورود قطعه').click());
  await page.waitForSelector('.entry-list-scroll button[title="ویرایش"]');
  async function guide(selector){
   const button=await page.$(selector);assert(button,'missing guide button: '+selector);await button.click();
   // کلیک «؟» مستقیم پاپ‌آپ راهنما را روی بخش minimum باز می‌کند (بدون دیالوگ واسط)
   await page.waitForSelector('[data-testid="user-guide"]');
   const text=await page.$eval('[data-testid="guide-minimum"]', el=>el.textContent);
   assert(text.includes('صفر') && text.includes('برداشت') && text.includes('کسری'),'guide explanation incomplete');
   await page.evaluate(()=>document.querySelector('button[aria-label="بستن راهنما"]').click());
   await page.waitForFunction(()=>!document.querySelector('[data-testid="user-guide"]'));
  }
  await page.evaluate(()=>document.querySelector('button[aria-label="ثبت قطعه جدید"]').click());
  await page.waitForSelector('.entry-form-scroll button[aria-label="راهنمای حداقل موجودی"]');
  await guide('.entry-form-scroll button[aria-label="راهنمای حداقل موجودی"]');
  await page.evaluate(()=>document.querySelector('button[aria-label="بستن فرم ورود"]').click());
  await page.waitForFunction(()=>!document.querySelector('[data-testid="entry-form-overlay"]'));
  await page.evaluate(()=>{const row=[...document.querySelectorAll('.entry-list-scroll .grid.grid-cols-12')].find(r=>r.textContent.includes('RES000000001'));row.querySelector('button[title="ویرایش"]').click()});
  await page.waitForFunction(()=>document.querySelector('.entry-overlay-footer')?.textContent.includes('ذخیره تغییرات'));
  const minimum=await page.evaluateHandle(()=>[...document.querySelectorAll('.entry-form-scroll label')].find(el=>el.textContent.trim()==='حداقل *').parentElement.querySelector('input'));
  await minimum.asElement().click({clickCount:3});await minimum.asElement().press('Backspace');await minimum.asElement().type('0');
  const save=await page.evaluateHandle(()=>[...document.querySelectorAll('.entry-overlay-footer button')].find(b=>b.textContent.trim()==='ذخیره تغییرات'));
  await save.asElement().click();await page.waitForFunction(()=>document.body.textContent.includes('پیش‌نمایش ثبت قطعه'),{timeout:10000});
  const response=page.waitForResponse(r=>r.url().includes('/api/save') && r.request().method()==='POST');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='تایید و ثبت نهایی').click());
  const saved=await response;const request=JSON.parse(saved.request().postData());assert.strictEqual(request.min_qty,0,'UI must submit numeric zero');assert.equal(saved.status(),200);
  await page.waitForFunction(()=>document.body.textContent.includes('قطعه با موفقیت در انبار ذخیره شد'),{timeout:10000});
  const closeToast=await page.$('[aria-label="بستن اعلان"]');if(closeToast)await closeToast.click();
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='موجودی و آمار').click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.includes('کسری و سفارش')),{timeout:30000});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('کسری و سفارش')).click());
  await page.waitForSelector('th button[aria-label="راهنمای حداقل موجودی"]');
  await guide('th button[aria-label="راهنمای حداقل موجودی"]');
  const table=await page.$eval('table',el=>el.textContent);assert(table.includes('RES000000002'),'active minimum shortage missing');assert(!table.includes('RES000000001')&&!table.includes('RES000000003'),'zero minimum items must not appear');
  assert(table.includes('RES000000004') && table.includes('نامشخص'),'legacy missing minimum should be distinguished from zero');assert(!(await page.$('[style*="NaN"]')),'invalid progress width');
  const popupPromise=new Promise(resolve=>page.once('popup',resolve));
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('پرینت لیست خرید')).click());
  const popup=await popupPromise;await popup.waitForSelector('table');const printed=await popup.$eval('table',el=>el.textContent);
  assert(printed.includes('RES000000002')&&!printed.includes('RES000000003'),'printed report must exclude disabled minimum');
  await popup.close();
  console.log('ok');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
