const { JSDOM, VirtualConsole } = require('jsdom');
const wait = ms => new Promise(r=>setTimeout(r,ms));
(async () => {
  const url=process.argv[2], base=new URL(url);
  const dom=await JSDOM.fromURL(url,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
    w.fetch=(input,init)=>{const u=new URL(typeof input==='string'?input:input.url,base);if(u.hostname==='127.0.0.1'||u.hostname==='localhost')u.host=base.host;return fetch(u.toString(),init)};
  }});
  const w=dom.window,d=w.document; await wait(7000);
  const inputs=[...d.querySelectorAll('input')]; const set=(e,v)=>{Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new w.Event('input',{bubbles:true}))};
  set(inputs[0],'admin');set(inputs[1],'admin');[...d.querySelectorAll('button')].find(b=>b.textContent.includes('ورود')).click();await wait(5000);
  [...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='کاربران').click();await wait(1800);
  const card=[...d.querySelectorAll('h3')].find(x=>x.textContent.trim()==='admin')?.closest('.group.relative');
  card?.querySelector('button')?.click();await wait(500);
  const checkboxes=[...d.querySelectorAll('input[type=checkbox]')];
  const main=checkboxes.length===10 && checkboxes.every(x=>x.disabled);
  const adminUsername=[...d.querySelectorAll('input')].find(x=>x.value==='admin');
  const renameAllowed=!!adminUsername&&!adminUsername.disabled;
  [...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='انصراف')?.click();await wait(400);
  const newBoxes=[...d.querySelectorAll('input[type=checkbox]')];
  console.log(JSON.stringify({main, renameAllowed, normal:newBoxes.length===10&&newBoxes.every(x=>!x.disabled)}));dom.window.close();
})().catch(e=>{console.error(e);process.exitCode=1});
