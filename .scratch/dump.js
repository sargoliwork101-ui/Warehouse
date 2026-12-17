const {JSDOM,VirtualConsole}=require('jsdom');
(async()=>{
 const base=process.argv[2];
 const vc=new VirtualConsole();
 (typeof vc.forwardTo==='function') ? vc.forwardTo(console,{jsdomErrors:'none'}) : vc.sendTo(console,{omitJSDOMErrors:true});
 const dom=await JSDOM.fromURL(base,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
   w.fetch=(input,init)=>fetch(new URL(typeof input==='string'?input:input.url,base).toString(),init);
 }});
 const w=dom.window;
 async function wait(test){for(let i=0;i<300;i++){if(test())return;await new Promise(r=>setTimeout(r,50));}throw Error('timeout');}
 const d=w.document;
 await wait(()=>d.querySelectorAll('input').length>=2);
 const setVal=(el,v)=>{const s=Object.getOwnPropertyDescriptor(el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype,'value').set;s.call(el,v);el.dispatchEvent(new w.Event('input',{bubbles:true}));};
 const inputs=d.querySelectorAll('input'); setVal(inputs[0],'admin'); setVal(inputs[1],'admin');
 [...d.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click();
 await wait(()=>[...d.querySelectorAll('button')].some(b=>b.textContent.trim()==='تنظیمات'));
 [...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='تنظیمات').click();
 await wait(()=>d.querySelector('[role="tablist"]'));
 const main=d.querySelector('main');
 const h2=main.querySelector('h2');
 console.log('H2:', h2?JSON.stringify(h2.textContent.trim().slice(0,60)):'MISSING');
 console.log('SUB:', JSON.stringify((h2&&h2.parentElement.querySelector('p')||{textContent:''}).textContent.trim().slice(0,70)));
 console.log('TABS:', [...main.querySelectorAll('[role="tablist"] button')].map(b=>b.textContent.trim()+(b.getAttribute('aria-selected')==='true'?'*':'')).join(' | '));
 const kids=[...main.querySelector('[dir="rtl"]').children].slice(0,6).map(e=>e.tagName+'['+(typeof e.className==='string'?e.className.split(' ').slice(0,2).join('.'):'')+']');
 console.log('ORDER:', kids.join(' > '));
 const card=main.querySelector('.glass-panel');
 console.log('H3s:', card?[...card.querySelectorAll('h3')].map(h=>h.textContent.trim().slice(0,40)).join(' || '):'no card');
 process.exit(0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
