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
 const click=(text,scope=d)=>{const b=[...scope.querySelectorAll('button')].find(x=>x.textContent.trim()===text);assert(b,'missing button '+text);b.click();};
 const confirm=async()=>{await wait(250);click('تایید');await wait(350)};
 await wait(7000);const inputs=[...d.querySelectorAll('input')];set(inputs[0],'admin');set(inputs[1],'admin');[...d.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click();await wait(4500);click('ورود قطعه');await wait(1500);
 async function add(qty,price){
  const plus=d.querySelector('[aria-label="افزودن موجودی"]');assert(plus);plus.click();await wait(200);
  const form=d.querySelector('[aria-label="افزودن موجودی"][role=dialog]');assert(form,'entry dialog');
  if(qty===5){click('بررسی و تأیید قطعه',form);await wait(100);assert(d.querySelector('[aria-label="افزودن موجودی"][role=dialog]'),'invalid input must retain form');assert.equal(submits,0);}
  set(form.querySelector('[aria-label="تعداد خریداری‌شده *"]'),String(qty));
  set(form.querySelector('[aria-label="قیمت هر عدد (تومان) *"]'),String(price));
  set(form.querySelector('[aria-label="نرخ دلار خرید (تومان) *"]'),'100000');
  set(form.querySelector('[aria-label="فروشنده *"]'),'فروشنده تست');
  set(form.querySelector('[aria-label="تاریخ خرید شمسی *"]'),'1405/09/10');
  click('بررسی و تأیید قطعه',form);await confirm();
  assert(d.querySelector('[aria-label="سبد ورود"]'),'basket missing after add');
 }
 await add(5,1200);
 let basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('تعداد: 5'));
 click('ویرایش',basket);await wait(300);let editForm=d.querySelector('[aria-label="افزودن موجودی"][role=dialog]');assert(editForm);set(editForm.querySelector('[aria-label="تعداد خریداری‌شده *"]'),'5');click('بررسی و تأیید قطعه',editForm);await confirm();
 basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('تعداد: 5'));
 click('بستن',basket);await wait(100);await add(7,1700);
 basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('تعداد: 5')&&basket.textContent.includes('تعداد: 7'));
 click('بستن',basket);await wait(100);await add(9,1500);basket=d.querySelector('[aria-label="سبد ورود"]');
 const removes=[...basket.querySelectorAll('button')].filter(x=>x.textContent.trim()==='حذف');assert.equal(removes.length,3);removes[2].click();await wait(150);assert(!basket.textContent.includes('تعداد: 9'));
 assert.equal(submits,0,'basket should not submit before final confirmation');
 click('تأیید و ثبت نهایی',basket);await wait(200);const title=[...d.querySelectorAll('h3')].find(x=>x.textContent.trim()==='تأیید نهایی ورود');assert(title);const cancel=title.parentElement.querySelector('button');assert.equal(cancel.textContent.trim(),'انصراف');cancel.click();await wait(200);assert.equal(submits,0);
 click('تأیید و ثبت نهایی',basket);await confirm();await wait(400);
 basket=d.querySelector('[aria-label="سبد ورود"]');assert(basket.textContent.includes('نتیجه ثبت قبلی نامشخص'));
 assert.equal(submits,1);assert(w.localStorage.length>0);
 click('بررسی دوباره ثبت',basket);await wait(800);
 assert.equal(submits,2);assert(!d.querySelector('[aria-label="سبد ورود"]'));assert(printed.includes('حواله ورود به انبار'));assert(printed.includes('RES000000001'));assert(!printed.includes('1700'));
 assert(d.body.textContent.includes('چاپ مجدد آخرین برگه'));
 printed='';click('برگه‌های ورود و چاپ مجدد');await wait(350);const history=d.querySelector('[aria-label="برگه‌های ورود"]');assert(history,'saved receipt list missing');click('چاپ مجدد',history);await wait(350);assert(printed.includes('حواله ورود به انبار'),'saved receipt failed to reprint');assert.equal(submits,2);
 assert(!errors.some(x=>/Uncaught/.test(x)),errors.join('\n'));console.log(JSON.stringify({ok:true,submits}));w.close();
})().catch(e=>{console.error(e.stack);process.exit(1)});
