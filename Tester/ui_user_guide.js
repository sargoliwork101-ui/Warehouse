const assert = require('assert');
const puppeteer = require('puppeteer-core'), chromium = require('@sparticuz/chromium').default;
(async () => {
 const browser = await puppeteer.launch({args: chromium.args, executablePath: await chromium.executablePath(), headless: true});
 try {
  const page = await browser.newPage(); await page.setViewport({width:1280,height:720});
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message)); page.on('console', m => {if(m.type()==='error') console.error('CONSOLE:',m.text())});
  await page.evaluateOnNewDocument(base=>{const old=window.fetch;window.fetch=(url,opts)=>old(typeof url==='string'?url.replace('http://127.0.0.1:8090',base):url,opts)},new URL(process.argv[2]).origin);
  await page.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('input'); const inputs=await page.$$('input'); await inputs[0].type('admin'); await inputs[1].type('admin');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='راهنمای برنامه'),{timeout:10000}).catch(async e=>{console.error('BODY', (await page.evaluate(()=>document.body.innerText)).slice(0,2500));throw e});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='راهنمای برنامه').click());
  await page.waitForSelector('[data-testid="user-guide"]');
  let body=await page.$eval('[data-testid="user-guide"]',el=>el.textContent);
  assert(body.includes('ورود قطعه') && body.includes('برداشت') && body.includes('پشتیبان'));
  const search=await page.$('[aria-label="جستجو در راهنما"]'); await search.type('کسری');
  body=await page.$eval('[data-testid="user-guide"]',el=>el.textContent);assert(body.includes('صفر') && !body.includes('کاربران و دسترسی'));
  await search.click({clickCount:3}); await search.press('Backspace'); await search.type('بی‌نتیجه۱۲۳');
  assert((await page.$eval('[data-testid="user-guide"]',el=>el.textContent)).includes('نتیجه‌ای پیدا نشد'));
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ورود قطعه').click());
  await page.waitForSelector('button[aria-label="راهنمای حداقل موجودی"]'); await page.click('button[aria-label="راهنمای حداقل موجودی"]');
  await page.waitForSelector('[role="dialog"][aria-label="راهنمای حداقل موجودی"]');
  await page.evaluate(()=>[...document.querySelectorAll('[role="dialog"] button')].find(b=>b.textContent.includes('راهنمای کامل')).click());
  await page.waitForSelector('[data-testid="guide-minimum"]');
  assert((await page.$eval('[data-testid="guide-minimum"]',el=>el.textContent)).includes('صفر'));
  console.log('ok');
 } finally {await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
