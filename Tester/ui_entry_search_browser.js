const {JSDOM, VirtualConsole}=require('jsdom');
const assert=require('assert');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const base=new URL(process.argv[2]), vc=new VirtualConsole();
 const errors=[]; vc.on('jsdomError',e=>errors.push(e.message));
 const dom=await JSDOM.fromURL(base.href,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.fetch=(input,init)=>{const target=new URL(typeof input==='string'?input:input.url,base);if(['localhost','127.0.0.1'].includes(target.hostname))target.host=base.host;return fetch(target,init)};
 }});
 const w=dom.window,d=w.document;
 const input=(el,v)=>{assert(el,'input missing');Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(el,v);el.dispatchEvent(new w.Event('input',{bubbles:true}));};
 const click=text=>{const b=[...d.querySelectorAll('button')].find(x=>x.textContent.trim()===text)||[...d.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')===text);assert(b,'button missing: '+text);b.click()};
 await wait(7000);const login=[...d.querySelectorAll('input')];input(login[0],'admin');input(login[1],'admin');const loginButton=[...d.querySelectorAll('button')].find(b=>b.textContent.includes('ورود'));assert(loginButton,'login missing');loginButton.click();await wait(4500);click('ورود قطعه');await wait(1800);
 const panel=d.querySelector('[aria-label="جستجوی قطعات"]');assert(panel,'panel missing');
 const result=()=>[...d.querySelectorAll('.entry-page-container .grid.grid-cols-12.gap-2.items-center.p-3')].map(x=>x.textContent).join(' ');
 assert(result().includes('RES000000001'));assert(!result().includes('CAP000000002'));
 const box=panel.querySelector('[aria-label="عبارت جستجو"]');
 const row=panel.querySelector('.entry-search-inputs');
 const field=panel.querySelector('.entry-search-field');assert(field,'field wrapper missing');
 const clear=panel.querySelector('button[aria-label="پاک کردن جستجو"]');
 assert(clear && clear.title==='پاک کردن جستجو' && clear.textContent.trim()==='×', 'clear button should be icon with tooltip');
 assert.strictEqual(clear.parentElement,field,'clear must be inside the input box (item 2)');
 const add=field.querySelector('button[aria-label="افزودن شرط"]');
 assert(add && add.parentElement===field,'green add must be inside the input box (item 3)');
 assert(add && (clear.previousElementSibling===add || clear.nextElementSibling===add),'add and clear should be adjacent inside the box');
 for (const [label,symbol] of [['باز کردن پرانتز','('],['بستن پرانتز',')']]) {
   const b=row.querySelector(`button[aria-label="${label}"]`);
   assert(b && b.title===label && b.textContent.trim()===symbol, 'parentheses symbol, tooltip or accessible label missing: '+label);
 }
 assert(!panel.textContent.includes('جستجو در همه دسته‌ها انجام می‌شود'), 'unwanted category explanation visible');

 input(box,'CAP000000002');const select=panel.querySelector('select');select.value='code';select.dispatchEvent(new w.Event('change',{bubbles:true}));
 box.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));await wait(300);
 assert(result().includes('CAP000000002'),'search must find another category');assert(!panel.textContent.includes('جستجو در همه دسته‌ها انجام می‌شود'));assert(!result().includes('RES000000001'));
 const codeFilter=d.querySelector('.filter-icon-btn');assert(codeFilter);codeFilter.click();await wait(100);input(d.querySelector('.filter-popup input'),'RES');await wait(200);
 assert(panel.textContent.includes('فیلترهای قدیمی نیز فعال'));assert(!result().includes('CAP000000002'));
 clear.click();await wait(150);assert(panel.textContent.includes('فیلترهای قدیمی نیز فعال'),'clear must retain old filter');
 assert(d.querySelector('.active-filters-bar .filter-chip'),'old filter unexpectedly removed');
 input(box,'CAP000000002');click('افزودن شرط');await wait(150);
 const chip=d.querySelector('.active-filters-bar .filter-chip button');assert(chip);chip.click();await wait(200);assert(result().includes('CAP000000002'));
 clear.click();await wait(200);assert(result().includes('RES000000001'));assert(!result().includes('CAP000000002'));
 row.querySelector('[aria-label="باز کردن پرانتز"]').click();await wait(100);assert(panel.querySelector('[role=alert]'));
 input(box,'CAP000000002');click('افزودن شرط');await wait(100);
 input(box,'RES000000001');click('افزودن شرط');await wait(100);
 const op=panel.querySelector('.entry-search-operator');assert(op);op.click();row.querySelector('[aria-label="بستن پرانتز"]').click();await wait(300);
 assert(!panel.querySelector('[role=alert]'));assert(result().includes('CAP000000002'));assert(result().includes('RES000000001'));
 const removeFirst=panel.querySelector('[aria-label="حذف شرط کد قطعه"]'); assert(removeFirst);removeFirst.click();await wait(200);
 assert(!panel.querySelector('[role=alert]'));assert(!result().includes('CAP000000002'));assert(result().includes('RES000000001'));
 const edit=panel.querySelector('[title="ویرایش شرط"]');assert(edit);edit.click();await wait(100);input(box,'CAP000000002');click('ذخیره شرط');await wait(200);
 assert(result().includes('CAP000000002'));assert(!result().includes('RES000000001'));
 clear.click();await wait(150);assert(result().includes('RES000000001'));assert(!result().includes('CAP000000002'));
 assert(!errors.some(x=>/Uncaught|Error:/.test(x)),errors.join('\n'));
 console.log(JSON.stringify({ok:true}));process.exit(0);
})().catch(e=>{console.error(e.stack);process.exit(1)});
