/*
 * @file  Tester/ui_usd_state.js
 * @brief بررسی نمایش نرخ دلار در صفحهٔ موجودی: عدد، نشان وضعیت و ساعت آخرین به‌روزرسانی
 * @note  ورودی: آدرس برنامه. خروجی: JSON با متن خط نرخ دلار و وضعیت نشان.
 *        نیازمند: npm i jsdom
 */
const { JSDOM, VirtualConsole } = require('jsdom');

const url = process.argv[2];
const vc = new VirtualConsole();
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const base = new URL(url);
  const dom = await JSDOM.fromURL(url, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.__statsRequests = [];
      window.fetch = (input, init) => {
        const target = typeof input === 'string' ? input : input.url;
        const options = Object.assign({}, init || {});
        delete options.signal; delete options.mode; delete options.credentials; delete options.referrer;
        if (options.body && typeof options.body !== 'string') {
          try { options.body = JSON.stringify(options.body); } catch (_) { delete options.body; }
        }
        const resolved = new URL(target, base);
        if (resolved.hostname === '127.0.0.1' || resolved.hostname === 'localhost') {
          resolved.protocol = base.protocol;
          resolved.host = base.host;
        }
        if (resolved.pathname === '/api/inventory/stats') window.__statsRequests.push(resolved.search);
        if (resolved.pathname === '/api/inventory/stats' && !resolved.search) {
          return new Promise(resolve => setTimeout(resolve, 3000)).then(() => fetch(resolved.toString(), options));
        }
        return fetch(resolved.toString(), options);
      };
    },
  });

  const w = dom.window, d = w.document;
  await wait(7000);

  const inputs = [...d.querySelectorAll('input')];
  const setVal = (el, value) => {
    const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set;
    setter.call(el, value);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
  };
  if (inputs.length >= 2) { setVal(inputs[0], 'admin'); setVal(inputs[1], 'admin'); }
  const loginButton = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('ورود'));
  if (loginButton) loginButton.click();
  await wait(5000);

  const content = () => ((d.querySelector('main div.p-10') || d.body).textContent || '').replace(/\s+/g, ' ');

  const btn = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('موجودی و آمار'));
  if (btn) btn.click();
  await wait(4300);
  const rate = d.querySelector('[data-usd-edit]');
  if (rate) rate.click();
  await wait(1000);
  const popup = d.querySelector('.swal2-popup');
  const status = popup?.querySelector('[data-usd-source-status]')?.textContent || '';
  const choice = popup?.querySelector('[data-usd-source="alanchand"] [data-usd-site-choice]');
  const hasOtherNames = !!popup && popup.textContent.includes('نرخ‌سنج') && popup.textContent.includes('الان‌چند');
  const enabled = !!choice && !choice.disabled;
  if (choice) choice.click();
  const inputValue = popup?.querySelector('.swal2-input')?.value;
  popup?.querySelector('.swal2-confirm')?.click();
  await wait(1000);
  const inventory = content();
  const stored = w.localStorage.getItem('hy_selected_usd_source');
  const projectBtn = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('مدیریت پروژه‌ها'));
  projectBtn?.click();
  await wait(4200);
  const projects = content();
  w.Swal.fire = async options => options.input ? {isConfirmed: true, value: '200000'} : {isConfirmed: false};
  d.querySelector('[data-usd-edit]')?.click();
  await wait(800);
  const projectManual = content();
  btn?.click();
  await wait(3000);
  const inventoryManual = content();
  const storedAfterManual = w.localStorage.getItem('hy_selected_usd_source');
  const statsRequests = w.__statsRequests;
  // Keep the first jsdom alive until both snapshots have been checked; closing it
  // while Tailwind has pending mutation callbacks can crash Node during teardown.
  const dom2 = await JSDOM.fromURL(url, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.localStorage.setItem('hy_selected_usd_source', storedAfterManual);
      window.fetch = (input, init) => {
        const target = typeof input === 'string' ? input : input.url;
        const options = Object.assign({}, init || {});
        delete options.signal; delete options.mode; delete options.credentials; delete options.referrer;
        if (options.body && typeof options.body !== 'string') options.body = JSON.stringify(options.body);
        const resolved = new URL(target, base);
        if (resolved.hostname === '127.0.0.1' || resolved.hostname === 'localhost') { resolved.protocol = base.protocol; resolved.host = base.host; }
        return fetch(resolved.toString(), options);
      };
    }
  });
  const w2 = dom2.window, d2 = w2.document;
  await wait(7000);
  const inp2 = [...d2.querySelectorAll('input')];
  const set2 = (el, value) => { Object.getOwnPropertyDescriptor(w2.HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new w2.Event('input', { bubbles: true })); };
  if (inp2.length >= 2) { set2(inp2[0], 'admin'); set2(inp2[1], 'admin'); }
  [...d2.querySelectorAll('button')].find(b => (b.textContent || '').includes('ورود'))?.click();
  await wait(5000);
  [...d2.querySelectorAll('button')].find(b => (b.textContent || '').includes('موجودی و آمار'))?.click();
  await wait(3000);
  const restored = (d2.body.textContent || '').replace(/\s+/g, ' ');
  console.log(JSON.stringify({status, enabled, inputValue, hasOtherNames, manualApplied: inventory.includes('110,000.00'), inventory, projects, stored, projectManual, inventoryManual, storedAfterManual, restored, statsRequests}));
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
