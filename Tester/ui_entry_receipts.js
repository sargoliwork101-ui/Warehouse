const {JSDOM,VirtualConsole}=require('jsdom');
const assert=require('assert');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const base=new URL(process.argv[2]),vc=new VirtualConsole(),errors=[];vc.on('jsdomError',e=>errors.push(e.message));
 let submits=0,printed='';
 const dom=await JSDOM.fromURL(base.href,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.fetch=async (input,init)=>{const u=new URL(typeof input==='string'?input:input.url,base);if(['localhost','127.0.0.1'].includes(u.hostname))u.host=base.host;
   if(u.pathname==='/api/entry-receipts' && init?.method==='POST'){submits++;const r=await fetch(u,init);if(submits===1)throw Error('simulated lost response');return r;}
   return fetch(u,init);
  };
  w.open=()=>({document:{open(){},write(html){printed=html},close(){},fonts:{ready:Promise.resolve()}},addEventListener(){},focus(){},print(){}});
 }});
 const w=dom.window,d=w.document;
 const set=(el,v)=>{assert(el,'missing input');Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(el,v);el.dispatchEvent(new w.Event('input',{bubbles:true}));};
 const setArea=(el,v)=>{assert(el);Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype,'value').set.call(el,v);el.dispatchEvent(new w.Event('input',{bubbles:true}));};
 const selectValue=(el,v)=>{assert(el,'missing select');Object.getOwnPropertyDescriptor(w.HTMLSelectElement.prototype,'value').set.call(el,v);el.dispatchEvent(new w.Event('change',{bubbles:true}));};
 const click=(text,scope=d)=>{const b=[...scope.querySelectorAll('button')].find(x=>x.textContent.trim()===text);assert(b,'missing button '+text);b.click();};
 const confirm=async()=>{await wait(250);click('تایید');await wait(350)};
 await wait(7000);const inputs=[...d.querySelectorAll('input')];set(inputs[0],'admin');set(inputs[1],'admin');[...d.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click();await wait(4500);click('ورود قطعه');await wait(1500);
 click('سبد ورود (0)');await wait(100);let empty=d.querySelector('[aria-label="سبد ورود"]');let disabled=[...empty.querySelectorAll('button')].find(b=>b.textContent.trim()==='تأیید و ثبت نهایی');assert(disabled.disabled && disabled.className.includes('disabled:opacity'),'empty button must look disabled');click('ادامه کار',empty);await wait(100);
 async function add(qty,price){
  const plus=d.querySelector('[aria-label="افزودن موجودی"]');assert(plus);plus.click();await wait(200);
  const form=d.querySelector('[aria-label="افزودن موجودی"][role=dialog]');assert(form,'entry dialog');
  if(qty===5){assert(form.textContent.includes('https://example.test/old'),'old link must load');click('بررسی و تأیید قطعه',form);await wait(100);assert(d.querySelector('[aria-label="افزودن موجودی"][role=dialog]'),'invalid input must retain form');for(const name of ['qty','price','usd_rate','vendor'])assert(form.querySelector(`[data-entry-field="${name}"] .nexus-input`).className.includes('border-red-500'),name+' not marked invalid');assert.equal(submits,0);}
  set(form.querySelector('[data-entry-field="qty"] input'),String(qty));await wait(50);if(qty===5){assert(!form.querySelector('[data-entry-field="qty"] input').className.includes('border-red-500'));assert(form.querySelector('[data-entry-field="price"] input').className.includes('border-red-500'));}
  set(form.querySelector('[data-entry-field="price"] input'),String(price));
  set(form.querySelector('[data-entry-field="usd_rate"] input'),'100000');assert.equal(form.querySelector('[data-entry-field="usd_rate"] input').value,'100,000');
  const vendor=form.querySelector('[data-entry-field="vendor"] select');assert([...vendor.options].some(o=>o.value==='فروشنده تست'));selectValue(vendor,'فروشنده تست');
  const date=form.querySelector('[data-entry-field="date"]');date.querySelector('.nexus-input').click();await wait(100);
  let selects=date.querySelectorAll('select');assert.equal(selects.length,3);selectValue(selects[0],'1405');await wait(50);selects=date.querySelectorAll('select');selectValue(selects[1],'9');await wait(50);selects=date.querySelectorAll('select');selectValue(selects[2],'10');await wait(50);click('تایید',date);
  if(qty===5){setArea(form.querySelector('textarea[aria-label="توضیحات قطعه"]'),'توضیح ویرایش خرید');set(form.querySelector('[aria-label="لینک خرید"]'),'https://example.test/item');form.querySelector('[aria-label="افزودن لینک خرید"]').click();await wait(100);assert(form.textContent.includes('https://example.test/item'));set(form.querySelector('[aria-label="لینک خرید"]'),'https://example.test/remove');form.querySelector('[aria-label="افزودن لینک خرید"]').click();await wait(50);const removeLinks=form.querySelectorAll('[aria-label="حذف لینک خرید"]');assert.equal(removeLinks.length,3);assert(removeLinks[0].querySelector('svg'));removeLinks[2].click();await wait(50);assert(!form.textContent.includes('https://example.test/remove'));}
  click('بررسی و تأیید قطعه',form);await confirm();
  assert(d.querySelector('[aria-label="سبد ورود"]'),'basket missing after add');
 }
 await add(5,1200);
 let basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('تعداد: 5'));
 assert(basket.querySelector('[aria-label="ویرایش"] svg')&&basket.querySelector('[aria-label="حذف"] svg'));basket.querySelector('[aria-label="ویرایش"]').click();await wait(300);let editForm=d.querySelector('[aria-label="افزودن موجودی"][role=dialog]');assert(editForm);set(editForm.querySelector('[data-entry-field="qty"] input'),'5');assert(editForm.textContent.includes('https://example.test/item'),'link must survive editing');assert.equal(editForm.querySelector('textarea[aria-label="توضیحات قطعه"]').value,'توضیح ویرایش خرید');click('بررسی و تأیید قطعه',editForm);await confirm();
 basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('تعداد: 5'));
 click('ادامه کار',basket);await wait(100);await add(7,1700);
 basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('تعداد: 5')&&basket.textContent.includes('تعداد: 7'));
 click('ادامه کار',basket);await wait(100);await add(9,1500);basket=d.querySelector('[aria-label="سبد ورود"]');
 const removes=[...basket.querySelectorAll('button[aria-label="حذف"]')];assert.equal(removes.length,3);removes[2].click();await wait(150);assert(!basket.textContent.includes('تعداد: 9'));
 assert.equal(submits,0,'basket should not submit before final confirmation');
 const finalButton=[...basket.querySelectorAll('button')].find(b=>b.textContent.trim()==='تأیید و ثبت نهایی');assert(!finalButton.disabled,'nonempty basket must allow confirmation');
 const beforePrint=await (await w.fetch('/api/parts')).json();
 click('چاپ پیش‌نویس',basket);await wait(100);const afterPrint=await (await w.fetch('/api/parts')).json();assert.deepEqual(afterPrint,beforePrint,'draft printing must not modify parts');assert(printed.includes('پیش‌نویس') && printed.includes('ثبت نشده'));assert(printed.includes('RES000000001'));assert(!printed.includes('1700')&&!printed.includes('1200'));assert.equal(submits,0);assert(d.querySelector('[aria-label="سبد ورود"]'));
 printed='';
 click('تأیید و ثبت نهایی',basket);await wait(200);const title=[...d.querySelectorAll('h3')].find(x=>x.textContent.trim()==='تأیید نهایی ورود');assert(title);const cancel=title.parentElement.querySelector('button');assert.equal(cancel.textContent.trim(),'انصراف');cancel.click();await wait(200);assert.equal(submits,0);
 click('تأیید و ثبت نهایی',basket);await confirm();await wait(400);
 basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('نتیجه ثبت قبلی نامشخص'));assert([...basket.querySelectorAll('button')].find(b=>b.textContent.trim()==='چاپ پیش‌نویس').disabled,'pending basket must not be misrepresented as draft');
 assert.equal(submits,1);assert(w.localStorage.length>0);
 click('بررسی دوباره ثبت',basket);await wait(800);
 assert.equal(submits,2);assert(!d.querySelector('[aria-label="سبد ورود"]'));assert(printed.includes('حواله ورود به انبار'));assert(printed.includes('RES000000001'));assert(!printed.includes('1700'));
 assert(d.body.textContent.includes('چاپ مجدد آخرین برگه'));
 printed='';click('برگه‌های ورود و چاپ مجدد');await wait(350);const history=d.querySelector('[aria-label="برگه‌های ورود"]');assert(history,'saved receipt list missing');assert(history.querySelector('[title]') && /…/.test(history.querySelector('[title]').textContent));assert(/[۰-۹]/.test(history.textContent),'jalali date must use Persian digits');set(history.querySelector('[aria-label="جستجوی برگه"]'),'no-match-user');click('جستجو',history);await wait(350);assert(history.textContent.includes('برگه‌ای یافت نشد'));click('پاک کردن',history);await wait(350);click('چاپ مجدد',history);await wait(350);assert(printed.includes('حواله ورود به انبار'),'saved receipt failed to reprint');assert.equal(submits,2);
 assert(!errors.some(x=>/Uncaught/.test(x)),errors.join('\n'));await wait(1000);console.log(JSON.stringify({ok:true,submits}));process.exit(0);
})().catch(e=>{console.error(e.stack);process.exit(1)});
