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
  // دکمه سایدبار حذف شده؛ آیکون ریز هدر جایگزین شده است
  await page.waitForSelector('button[aria-label="راهنمای برنامه"]',{timeout:10000});
  assert(!(await page.evaluate(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='راهنمای برنامه'))),'دکمه سایدبار راهنما باید حذف شده باشد');
  // باز شدن با آیکون هدر
  await page.click('button[aria-label="راهنمای برنامه"]');
  await page.waitForSelector('[data-testid="user-guide"]');
  let body=await page.$eval('[data-testid="user-guide"]',el=>el.textContent);
  assert(body.includes('ورود قطعه') && body.includes('برداشت') && body.includes('پشتیبان'));
  // بخش‌بندی ۴گانه در فهرست کناری
  for (const cat of ['شروع و کلیات','انبار و قطعات','پروژه‌ها و چاپ','مدیریت سیستم']) assert(body.includes(cat),'دسته گم شده: '+cat);
  // جستجو
  const search=await page.$('[aria-label="جستجو در راهنما"]'); await search.type('کسری');
  body=await page.$eval('[data-testid="user-guide"]',el=>el.textContent);assert(body.includes('صفر') && !body.includes('کاربران و دسترسی'));
  await search.click({clickCount:3}); await search.press('Backspace'); await search.type('بی‌نتیجه۱۲۳');
  assert((await page.$eval('[data-testid="user-guide"]',el=>el.textContent)).includes('نتیجه‌ای پیدا نشد'));
  // کلید F1: بستن و دوباره باز کردن
  await page.keyboard.press('F1');
  await page.waitForFunction(()=>!document.querySelector('[data-testid="user-guide"]'),{timeout:5000});
  await page.keyboard.press('F1');
  await page.waitForSelector('[data-testid="user-guide"]');
  // بستن با دکمه
  await page.click('button[aria-label="بستن راهنما"]');
  await page.waitForFunction(()=>!document.querySelector('[data-testid="user-guide"]'),{timeout:5000});
  // کلیک مستقیم روی «؟» حداقل موجودی → پرش مستقیم به بخش minimum (تغییر نسخه ۰.۱۰۷)
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ورود قطعه').click());
  await page.waitForSelector('button[aria-label="ثبت قطعه جدید"]');
  await page.evaluate(()=>document.querySelector('button[aria-label="ثبت قطعه جدید"]').click());
  await page.waitForSelector('.entry-form-scroll button[aria-label="راهنمای حداقل موجودی"]');
  await page.click('.entry-form-scroll button[aria-label="راهنمای حداقل موجودی"]');
  await page.waitForSelector('[data-testid="guide-minimum"]');
  assert((await page.$eval('[data-testid="guide-minimum"]',el=>el.textContent)).includes('صفر'));
  assert(!(await page.evaluate(()=>!!document.querySelector('[role="dialog"][aria-label="راهنمای حداقل موجودی"]'))),'دیالوگ واسط حداقل موجودی نباید باز شود');
  // بررسی بخش تنظیمات به‌روزرسانی‌شده (مدیریت لیست‌ها + تب ظاهر برنامه)
  await page.evaluate(()=>[...document.querySelectorAll('[data-testid="user-guide"] aside button')].find(b=>b.textContent.includes('تنظیمات')).click());
  await page.waitForSelector('[data-testid="guide-settings"]');
  const settingsText = await page.$eval('[data-testid="guide-settings"]',el=>el.textContent);
  assert(settingsText.includes('مدیریت لیست‌ها و انبارها') && settingsText.includes('ظاهر برنامه') && settingsText.includes('زمردی'),'توضیح/مثال تنظیمات جدید ناقص است');
  console.log('ok');
 } finally {await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
