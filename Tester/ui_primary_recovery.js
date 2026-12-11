const {JSDOM, VirtualConsole} = require('jsdom');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const url=process.argv[2], base=new URL(url);
 const dom=await JSDOM.fromURL(url,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){w.fetch=(input,init)=>{const u=new URL(typeof input==='string'?input:input.url,base);if(u.hostname==='127.0.0.1'||u.hostname==='localhost')u.host=base.host;return fetch(u.toString(),init)}}});
 const w=dom.window,d=w.document;const set=(e,v)=>{Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new w.Event('input',{bubbles:true}))};
 await wait(7000);let inputs=[...d.querySelectorAll('input')];set(inputs[0],'manager');set(inputs[1],'admin');[...d.querySelectorAll('button')].find(x=>x.textContent.includes('ورود')).click();await wait(5000);
 [...d.querySelectorAll('button')].find(x=>x.textContent.trim()==='کاربران').click();await wait(1500);
 const alert=d.querySelector('[role=alert]');const select=d.querySelector('select[aria-label="انتخاب ادمین اصلی"]');
 if(!select)throw Error('selection missing');select.value=[...select.options].find(x=>x.textContent==='manager').value;select.dispatchEvent(new w.Event('change',{bubbles:true}));
 const pass=[...d.querySelectorAll('input[type=password]')][0];set(pass,'admin');await wait(200);
 [...d.querySelectorAll('button')].find(x=>x.textContent.trim()==='تعیین ادمین اصلی').click();await wait(350);
 const dialogText=d.body.textContent.includes('آیا حساب «manager» ادمین اصلی است؟');
 const buttons=[...d.querySelectorAll('button')];const confirm=buttons.find(x=>x.textContent.trim()==='تایید' || x.textContent.trim()==='تأیید'); if(!confirm)throw Error('confirm missing '+buttons.map(x=>x.textContent.trim()).join('|'));confirm.click();await wait(1000);
 console.log(JSON.stringify({alert:!!alert,dialogText,cleared:!d.querySelector('select[aria-label="انتخاب ادمین اصلی"]')}));process.exit(0);
})().catch(e=>{console.error(e);process.exitCode=1});
