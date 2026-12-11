// مرورگر واقعی: مرکز صفحه، آیکون، فهرست فروشنده و انتخابگر تاریخ.
const assert=require('assert');
const puppeteer=require('puppeteer-core'),chromium=require('@sparticuz/chromium').default;
(async()=>{
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
 try {
  const page=await browser.newPage();await page.setViewport({width:1280,height:720});
  await page.evaluateOnNewDocument(base=>{const old=window.fetch;window.fetch=(url,opts)=>old(typeof url==='string'?url.replace('http://127.0.0.1:8090',base):url,opts);},new URL(process.argv[2]).origin);
  await page.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('input');const inputs=await page.$$('input');await inputs[0].type('admin');await inputs[1].type('admin');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='ورود قطعه'),{timeout:40000});
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ورود قطعه').click());
  await page.waitForSelector('[aria-label="افزودن موجودی"]');
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='سبد ورود (0)').click());
  const disabledStyle=await page.evaluate(()=>{const b=[...document.querySelectorAll('[role="dialog"][aria-label="سبد ورود"] button')].find(x=>x.textContent.trim()==='تأیید و ثبت نهایی');return {disabled:b.disabled,opacity:Number(getComputedStyle(b).opacity),cursor:getComputedStyle(b).cursor}});
  assert(disabledStyle.disabled && disabledStyle.opacity<0.6 && disabledStyle.cursor==='not-allowed', 'empty button must appear disabled: '+JSON.stringify(disabledStyle));
  await page.evaluate(()=>[...document.querySelectorAll('[role="dialog"][aria-label="سبد ورود"] button')].find(b=>b.textContent.trim()==='ادامه کار').click());
  const plus=await page.evaluate(()=>{const b=document.querySelector('button[aria-label="افزودن موجودی"]'),svg=b.querySelector('svg');if(!svg)return null;const a=b.getBoundingClientRect(),c=svg.getBoundingClientRect();return {dx:Math.abs(a.x+a.width/2-c.x-c.width/2),dy:Math.abs(a.y+a.height/2-c.y-c.height/2)}});
  if(!process.env.V70_SKIP_PLUS) assert(plus && plus.dx<1.5 && plus.dy<1.5, 'plus icon must be centered: '+JSON.stringify(plus));
  await page.evaluate(()=>document.querySelector('button[aria-label="افزودن موجودی"]').click());
  async function center(label){
   await page.waitForSelector(`[role="dialog"][aria-label="${label}"]`);
   const info=await page.evaluate(label=>{const d=document.querySelector(`[role="dialog"][aria-label="${label}"]`),r=d.getBoundingClientRect(),o=d.parentElement.getBoundingClientRect();return {dx:Math.abs(r.x+r.width/2-innerWidth/2),dy:Math.abs(r.y+r.height/2-innerHeight/2),ox:o.x,oy:o.y,ow:o.width,oh:o.height,w:innerWidth,h:innerHeight};},label);
   assert(info.dx<3 && info.dy<3 && Math.abs(info.ow-info.w)<2 && Math.abs(info.oh-info.h)<2,'dialog must be viewport-centered: '+label+' '+JSON.stringify(info));
  }
  if(!process.env.V70_SKIP_CENTER) await center('افزودن موجودی');
  const alignment=await page.evaluate(()=>{const a=document.querySelector('[data-entry-field="date"] .nexus-input').getBoundingClientRect(),b=document.querySelector('[data-entry-field="invoice"] input').getBoundingClientRect();return Math.abs(a.top-b.top)});assert(alignment<2,'date and invoice not aligned: '+alignment);
  const vendor=await page.$eval('[data-entry-field="vendor"] select', el=>[...el.options].map(x=>x.value));
  assert(vendor.includes('فروشنده تست'),'contacts not present in vendor dropdown');
  await page.select('[data-entry-field="vendor"] select','فروشنده تست');
  await page.click('[data-entry-field="date"] .nexus-input');
  assert(await page.$('[data-entry-field="date"] select'),'date picker did not open');
  const dateConfirm=await page.evaluateHandle(()=>[...document.querySelectorAll('[data-entry-field="date"] button')].find(b=>b.textContent.trim()==='تایید'));
  await dateConfirm.asElement().click();
  assert(!(await page.$('[data-entry-field="date"] select')),'calendar confirmation was not clickable');
  const incomplete=await page.evaluateHandle(()=>[...document.querySelectorAll('[role="dialog"][aria-label="افزودن موجودی"] button')].find(b=>b.textContent.trim()==='بررسی و تأیید قطعه'));
  await incomplete.asElement().click();
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='متوجه شدم'),{timeout:10000});
  const acknowledge=await page.evaluateHandle(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='متوجه شدم'));
  const toastVisible=await page.evaluate(b=>{const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return top===b||b.contains(top)},acknowledge);
  assert(toastVisible,'validation error must be visible and clickable above modal');
  await acknowledge.asElement().click();
  assert.equal(await page.$eval('[data-entry-field="vendor"] select', el=>el.value),'فروشنده تست');
  await page.type('[data-entry-field="qty"] input','5');
  await page.type('[data-entry-field="price"] input','1200');
  await page.type('[data-entry-field="usd_rate"] input','100000');
  const checkButton=await page.evaluateHandle(()=>[...document.querySelectorAll('[role="dialog"][aria-label="افزودن موجودی"] button')].find(b=>b.textContent.trim()==='بررسی و تأیید قطعه'));
  await checkButton.asElement().click();
  await page.waitForFunction(()=>[...document.querySelectorAll('h3')].some(h=>h.textContent.trim()==='تأیید قطعه'),{timeout:10000});
  const visible=await page.evaluate(()=>{const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.trim()==='تأیید قطعه');const dialog=h.closest('.glass-panel');const b=[...dialog.querySelectorAll('button')].find(x=>x.textContent.trim()==='تایید');const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {ok:top===b||b.contains(top), top:top?.outerHTML?.slice(0,180)};});
  assert(visible.ok,'confirmation must be clickable above the entry dialog: '+JSON.stringify(visible));
  const confirm=await page.evaluateHandle(()=>{const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.trim()==='تأیید قطعه');return [...h.closest('.glass-panel').querySelectorAll('button')].find(b=>b.textContent.trim()==='تایید')});
  await confirm.asElement().click();await page.waitForSelector('[role="dialog"][aria-label="سبد ورود"]');
  await page.evaluate(()=>[...document.querySelectorAll('[role="dialog"][aria-label="سبد ورود"] button')].find(b=>b.textContent.trim()==='ادامه کار').click());
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('سبد ورود (')).click());
  await center('سبد ورود');
  await page.evaluate(()=>[...document.querySelectorAll('[role="dialog"][aria-label="سبد ورود"] button')].find(b=>b.textContent.trim()==='ادامه کار').click());
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='برگه‌های ورود و چاپ مجدد').click());
  await center('برگه‌های ورود');
  await page.evaluate(()=>[...document.querySelectorAll('[role="dialog"][aria-label="برگه‌های ورود"] button')].find(b=>b.textContent.trim()==='بستن').click());
  await page.setViewport({width:420,height:600});
  await page.evaluate(()=>document.querySelector('button[aria-label="افزودن موجودی"]').click());
  await center('افزودن موجودی');
  const within=await page.$eval('[role="dialog"][aria-label="افزودن موجودی"]', el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight});
  assert(within,'small-screen form must remain inside viewport');
  console.log('viewport, icon, vendor and date ok');
 } finally {await browser.close();}
})().catch(e=>{console.error(e.stack);process.exit(1)});
