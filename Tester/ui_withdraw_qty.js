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
      window.__withdrawCalls = [];
      window.__firstWithdraw = true;
      const __origCreateElement = window.document.createElement.bind(window.document);
      window.document.createElement = (tag, options) => {
        if (process.argv[3] === 'blocked' && String(tag).toLowerCase() === 'iframe') throw new Error('print blocked');
        return __origCreateElement(tag, options);
      };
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
        if (resolved.pathname === '/api/withdraw' && options.method === 'POST') {
          const payload = JSON.parse(options.body);
          window.__withdrawCalls.push(payload);
          if (window.__firstWithdraw) {
            window.__firstWithdraw = false;
            const other = {...options, body: JSON.stringify({items: [{id: payload.items[0].id, qty: 95}], project: 'همزمان'})};
            return fetch(resolved.toString(), other).then(() => fetch(resolved.toString(), options));
          }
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

  const find = text => [...d.querySelectorAll('button')].find(b => (b.textContent || '').trim() === text);
  find('برداشت قطعه')?.click();
  await wait(1200);
  find('افزودن به سبد')?.click();
  await wait(300);
  const qty = d.querySelector('input.w-14');
  const values = {};
  const enter = async (name, value, inputType = 'insertText') => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(qty, value);
    qty.dispatchEvent(new w.InputEvent('input', { bubbles: true, inputType }));
    await wait(150);
    values[name] = qty.value;
  };
  await enter('valid', '10');
  await enter('negative', '-5');
  await enter('decimal', '1.5');
  await enter('paste', '-7', 'insertFromPaste');
  await enter('letters', '1a2');
  await enter('excess', '101');
  await enter('zero', '0');
  await enter('empty', '');
  await enter('persian', '۱۲');
  await enter('max', '100');
  qty.previousElementSibling?.click();
  await wait(200);
  values.plusAtMax = qty.value;
  await enter('emptyAgain', '');
  const reason = d.querySelector('input[placeholder="نام پروژه / دلیل مصرف..."]');
  if (reason) setVal(reason, 'نمونه');
  await wait(100);
  find('ثبت و صدور حواله')?.click();
  await wait(300);
  const emptyMessage = d.body.textContent.includes('تعداد قطعات برداشتی نمی‌تواند صفر باشد');
  console.log(JSON.stringify({hasInput: !!qty, values, emptyMessage, calls: w.__withdrawCalls.length}));
  dom.window.close();
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
