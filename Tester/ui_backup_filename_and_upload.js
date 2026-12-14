const {JSDOM, VirtualConsole}=require('jsdom');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const url=process.argv[2],base=new URL(url);
 const dom=await JSDOM.fromURL(url,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
   w.fetch=(input,init)=>{
     const u=new URL(typeof input==='string'?input:input.url,base); if(u.hostname==='127.0.0.1'||u.hostname==='localhost')u.host=base.host;
     if(u.pathname==='/api/backup/restore_upload'){
       const file=init.body.get('file'); w.__uploaded={name:file?.name,authorization:init.headers?.Authorization||init.headers?.authorization};
       return Promise.resolve(new Response(JSON.stringify({success:false,error:'آزمون'}),{status:400,headers:{'Content-Type':'application/json'}}));
     }
     return fetch(u.toString(),init);
   };
 }});
 const w=dom.window,d=w.document;const set=(e,v)=>{Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new w.Event('input',{bubbles:true}));};
 await wait(7000);const login=[...d.querySelectorAll('input')];set(login[0],'admin');set(login[1],'admin');[...d.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click();await wait(5000);
 [...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='پشتیبان‌گیری').click();await wait(1500);
 const card=[...d.querySelectorAll('div')].find(el=>typeof el.className==='string'&&el.className.includes('glass-panel')&&el.textContent.includes('پشتیبان #'));
 if(!card)throw Error('legacy card missing');card.querySelectorAll('button')[2].click();await wait(300);
 const confirm=()=>[...d.querySelectorAll('button')].find(b=>['تایید','تأیید'].includes(b.textContent.trim()));
 if(!confirm())throw Error('delete confirmation missing');confirm().click();await wait(1000);
 const deleted=![...d.querySelectorAll('div')].some(el=>typeof el.className==='string'&&el.className.includes('glass-panel')&&el.textContent.includes('پشتیبان #'));
 const fileInput=d.querySelector('input[type=file]');const file=new w.File(['SELECT 1;'],'flash_backup.sql',{type:'application/sql'});
 Object.defineProperty(fileInput,'files',{configurable:true,value:[file]});fileInput.dispatchEvent(new w.Event('change',{bubbles:true}));await wait(300);
 if(!confirm())throw Error('upload confirmation missing');confirm().click();await wait(400);
 console.log(JSON.stringify({deleted,uploaded:w.__uploaded||null}));process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
