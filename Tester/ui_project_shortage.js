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
      window.__printHtml = '';
      window.__xlsxRows = null; window.__xlsxStatus = null; window.__downloadName = '';
      window.URL.createObjectURL = () => 'blob:test'; window.URL.revokeObjectURL = () => {};
      window.HTMLAnchorElement.prototype.click = function() { window.__downloadName = this.download; };
      window.open = () => ({document: {write(html) { window.__printHtml = html; }, close() {}}});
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
        if (resolved.pathname === '/api/projects/purchase-xlsx') {
          window.__xlsxRows = JSON.parse(options.body).rows;
          return fetch(resolved.toString(), options).then(response => { window.__xlsxStatus = response.status; return response; });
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
  find('مدیریت پروژه‌ها')?.click();
  await wait(1300);
  const card = [...d.querySelectorAll('div')].find(el => typeof el.className === 'string' && el.className.includes('cursor-pointer') && (el.textContent || '').includes('پروژهٔ نمونه'));
  card?.click();
  await wait(1500);
  const count = d.querySelector('input.w-12[type="number"]');
  const countAppearance = count ? w.getComputedStyle(count).getPropertyValue('appearance') : '';
  count?.nextElementSibling?.click();
  await wait(150);
  const afterPlus = count?.value;
  count?.previousElementSibling?.click();
  await wait(150);
  const afterMinus = count?.value;
  if (count) setVal(count, '2');
  await wait(250);
  find('کسر موجودی پارت از انبار')?.click();
  await wait(900);
  const text = (d.body.textContent || '').replace(/\s+/g, ' ');
  const showShortage = text.includes('موجودی انبار کافی نیست') && text.includes('RES000000001');
  const hasForce = text.includes('برداشت اجباری');
  const hasMissing = text.includes('120') && text.includes('100') && text.includes('20');
  const suggested = d.querySelector('[data-purchase-suggested]')?.textContent;
  const finalQty = d.querySelector('input[aria-label^="تعداد نهایی"]');
  if (finalQty) setVal(finalQty, '۲۷');
  await wait(200);
  const acceptedFinal = finalQty?.value;
  if (finalQty) setVal(finalQty, '-5');
  await wait(200);
  const invalidFinal = finalQty?.value;
  find('دانلود اکسل')?.click();
  await wait(500);
  w.printHtmlDocument = html => { w.__printHtml = html; return true; };
  find('چاپ لیست خرید')?.click();
  await wait(200);
  const printedHtml = w.__printHtml;
  find('انصراف')?.click();
  await wait(300);
  const closed = !d.body.textContent.includes('موجودی انبار کافی نیست');
  find('کسر موجودی پارت از انبار')?.click();
  await wait(700);
  const resetFinal = d.querySelector('input[aria-label^="تعداد نهایی"]')?.value === '';
  find('انصراف')?.click();
  await wait(200);
  const bomQty = d.querySelector('input.w-16[type="number"]');
  if (bomQty) setVal(bomQty, '10');
  await wait(300);
  find('کسر موجودی پارت از انبار')?.click();
  await wait(900);
  const mismatched = d.body.textContent.includes('لیست قطعات نمایش‌داده‌شده با پروژه ذخیره‌شده یکسان نیست');
  console.log(JSON.stringify({foundCard: !!card, foundCount: !!count, showShortage, hasForce, hasMissing, closed, mismatched, foundBomQty: !!bomQty, resetFinal, countAppearance, afterPlus, afterMinus, suggested, acceptedFinal, invalidFinal, printedHtml, xlsxRows:w.__xlsxRows, xlsxStatus:w.__xlsxStatus, downloadName:w.__downloadName}));
  dom.window.close();
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
