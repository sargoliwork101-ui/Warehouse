const assert=require('assert');
const {JSDOM,VirtualConsole}=require('jsdom');
(async()=>{
 const base=process.argv[2];
 // jsdom 31+ روش sendTo را به forwardTo تغییر داده؛ هر دو نسخه پشتیبانی می‌شود.
 const vc=new VirtualConsole();
 const forwarded=(typeof vc.forwardTo==='function')
   ? vc.forwardTo(console,{jsdomErrors:'none'})
   : vc.sendTo(console,{omitJSDOMErrors:true});
 const dom=await JSDOM.fromURL(base,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:forwarded,beforeParse(w){
   w.fetch=(input,init)=>fetch(new URL(typeof input==='string'?input:input.url,base).toString(),init);
 }});
 const w=dom.window;
 async function wait(test){for(let i=0;i<300;i++){if(test())return;await new Promise(r=>setTimeout(r,50));}throw Error('timeout waiting for UI');}
 await wait(()=>w.document.querySelectorAll('input').length>=2);
 function change(el,value){const setter=Object.getOwnPropertyDescriptor(el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype,'value').set;setter.call(el,value);el.dispatchEvent(new w.Event('input',{bubbles:true}));}
 let inputs=w.document.querySelectorAll('input');change(inputs[0],'admin');change(inputs[1],'admin');
 [...w.document.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click();
 await wait(()=>[...w.document.querySelectorAll('button')].some(b=>b.textContent.trim()==='تنظیمات سرور'));
 [...w.document.querySelectorAll('button')].find(b=>b.textContent.trim()==='تنظیمات سرور').click();
 await wait(()=>w.document.querySelector('#allowed-origins')&&!w.document.querySelector('#allowed-origins').disabled);
 change(w.document.querySelector('#allowed-origins'),'https://trusted.example');
 [...w.document.querySelectorAll('button')].find(b=>b.textContent.trim()==='ذخیره آدرس‌های مجاز').click();
 await wait(()=>w.document.body.textContent.includes('فقط آدرس سایت مورد اعتماد'));
 const confirm=[...w.document.querySelectorAll('button')].find(b=>b.textContent.trim()==='تایید' || b.textContent.trim()==='تأیید');
 assert(confirm,'confirmation button missing');confirm.click();
 await wait(()=>w.document.body.textContent.includes('آدرس‌های مجاز ذخیره شدند'));
 console.log('ok');process.exit(0);
})().catch(e=>{console.error(e.stack);process.exit(1)});
