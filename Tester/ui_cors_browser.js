const assert = require('assert');
const puppeteer = require('puppeteer-core'), chromium = require('@sparticuz/chromium').default;
(async()=>{
 const browser=await puppeteer.launch({args:chromium.args.filter(x=>x!=='--disable-web-security'), executablePath:await chromium.executablePath(),headless:true});
 try {
  const page=await browser.newPage();await page.setViewport({width:1280,height:720});
  // No fetch rewriting: the application must use its own origin.
  await page.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('input');const inputs=await page.$$('input');await inputs[0].type('admin');await inputs[1].type('admin');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='تنظیمات سرور'),{timeout:30000});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='تنظیمات سرور').click());
  await page.waitForSelector('#allowed-origins:not([disabled])');await page.type('#allowed-origins','https://trusted.example');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ذخیره آدرس‌های مجاز').click());
  await page.waitForFunction(()=>document.body.textContent.includes('فقط آدرس سایت مورد اعتماد'));
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>['تایید','تأیید'].includes(b.textContent.trim())).click());
  await page.waitForFunction(()=>document.body.textContent.includes('آدرس‌های مجاز ذخیره شدند'));
  const allowed=await page.evaluate(async()=>{let r=await fetch('/api/admin/allowed-origins',{headers:{Authorization:'Bearer '+sessionStorage.getItem('hy_auth_token')}});return r.json()});
  assert.deepStrictEqual(allowed.origins,['https://trusted.example']);
  const other=new URL(process.argv[2]);other.hostname='localhost';
  // A page on localhost is a different browser origin from 127.0.0.1.
  const foreign=await browser.newPage();await foreign.goto(other.href,{waitUntil:'domcontentloaded'});
  const result=await foreign.evaluate(async url=>{try{await fetch(url+'/api/heartbeat',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});return 'allowed'}catch(e){return 'blocked'}},new URL(process.argv[2]).origin);
  assert.equal(result,'blocked');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='خاموش‌کردن محافظت سایت‌ها').click());
  await page.waitForFunction(()=>document.body.textContent.includes('سایت‌های دیگر هم می‌توانند'));
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>['تایید','تأیید'].includes(b.textContent.trim())).click());
  await page.waitForFunction(()=>document.body.textContent.includes('محافظت سایت‌ها خاموش است'));
  const disabled=await foreign.evaluate(async url=>{try{await fetch(url+'/api/heartbeat',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});return 'allowed'}catch(e){return 'blocked'}},new URL(process.argv[2]).origin);
  assert.equal(disabled,'allowed');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='فعال‌کردن محافظت سایت‌ها').click());
  await page.waitForFunction(()=>document.body.textContent.includes('محافظت دوباره فعال می‌شود'));
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>['تایید','تأیید'].includes(b.textContent.trim())).click());
  await page.waitForFunction(()=>document.body.textContent.includes('محافظت سایت‌ها فعال است'));
  assert.equal(await page.$eval('#allowed-origins',el=>el.value),'https://trusted.example');
  console.log('ok');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
