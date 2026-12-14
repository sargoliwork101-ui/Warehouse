const assert=require('assert');const puppeteer=require('puppeteer-core'),chromium=require('@sparticuz/chromium').default;
(async()=>{const browser=await puppeteer.launch({args:chromium.args.filter(x=>x!=='--disable-web-security'),executablePath:await chromium.executablePath(),headless:true});try{
 const page=await browser.newPage();await page.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000});
 await page.waitForSelector('input');const inputs=await page.$$('input');await inputs[0].type('admin');await inputs[1].type('admin');
 await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click());
 await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='موجودی و آمار'),{timeout:30000});
 await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='موجودی و آمار').click());
 await page.waitForFunction(()=>document.body.textContent.includes('لینک خرید قطعه در فهرست کسری نامعتبر است'),{timeout:30000});
 assert(await page.evaluate(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='متوجه شدم')));console.log('ok');
 }finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exit(1)});
