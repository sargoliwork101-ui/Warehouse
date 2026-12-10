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
  console.log(JSON.stringify({status, enabled, inputValue, hasOtherNames, manualApplied: content().includes('110,000.00')}));
  dom.window.close();
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
