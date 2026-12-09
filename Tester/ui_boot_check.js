/*
 * @file  Tester/ui_boot_check.js
 * @brief بررسی بوت شدن رابط کاربری در مرورگر شبیه‌سازی‌شده (jsdom)
 * @note  ورودی: آدرس برنامه. خروجی: JSON شامل این‌که صفحه ورود و پنل بالا آمده‌اند یا نه.
 *        نیازمند: npm i jsdom
 */
const { JSDOM, VirtualConsole } = require('jsdom');

const url = process.argv[2];
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('JSDOM: ' + (e.message || e)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ').slice(0, 200)));

const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const base = new URL(url);
  const dom = await JSDOM.fromURL(url, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      // jsdom تابع fetch ندارد؛ از fetch خود Node استفاده می‌کنیم و مسیر نسبی را مطلق می‌کنیم
      window.fetch = (input, init) => {
        const target = typeof input === 'string' ? input : input.url;
        const options = Object.assign({}, init || {});
        // گزینه‌های مخصوص مرورگر که fetch خود Node قبول نمی‌کند
        delete options.signal;
        delete options.mode;
        delete options.credentials;
        delete options.referrer;
        if (options.body && typeof options.body !== 'string') {
          try { options.body = JSON.stringify(options.body); } catch (_) { delete options.body; }
        }
        // فرانت آدرس سرور را ثابت 127.0.0.1:8090 دارد؛ به سرور آزمایشی همین تست هدایت می‌شود
        const resolved = new URL(target, base);
        if (resolved.hostname === '127.0.0.1' || resolved.hostname === 'localhost') {
          resolved.protocol = base.protocol;
          resolved.host = base.host;
        }
        return fetch(resolved.toString(), options);
      };
    },
  });
  const w = dom.window, d = w.document;
  await wait(7000);

  const loginVisible = /ورود به پنل|نام کاربری/.test((d.getElementById('root')?.textContent || ''));

  const inputs = [...d.querySelectorAll('input')];
  const setVal = (el, value) => {
    const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set;
    setter.call(el, value);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
  };
  if (inputs.length >= 2) { setVal(inputs[0], 'admin'); setVal(inputs[1], 'admin'); }
  const button = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('ورود'));
  if (button) button.click();
  await wait(5000);

  const panelText = (d.getElementById('root')?.textContent || '').replace(/\s+/g, ' ').trim();
  console.log(JSON.stringify({
    loginVisible,
    stuckOnInitializing: panelText.includes('INITIALIZING'),
    panelVisible: /داشبورد|موجودی|پروژه/.test(panelText),
    errors: errors.slice(0, 5),
  }));
  dom.window.close();
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
