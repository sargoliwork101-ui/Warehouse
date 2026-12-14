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

  const openInventory = async () => {
    const btn = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('موجودی و آمار'));
    if (btn) btn.click();
    await wait(2500);
  };

  await openInventory();
  const badge = d.querySelector('[data-usd-status]');
  const inventoryText = content();
  const rateLine = (inventoryText.match(/نرخ دلار.{0,120}/) || [''])[0];

  // صفحهٔ پروژه‌ها هم باید همان نشان را داشته باشد
  const projectsButton = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('مدیریت پروژه‌ها'));
  if (projectsButton) projectsButton.click();
  await wait(2500);
  const projectsBadge = d.querySelector('[data-usd-status]');

  console.log(JSON.stringify({
    inventory: {
      badge: badge ? badge.getAttribute('data-usd-status') : null,
      rateLine,
      // عدد دقیقاً ۱۰۰ (نه ۱۰۰,۰۰۰) ⇒ «۱۰۰» یا «۱۰۰.۰۰»
      showsPlaceholder: /(?<![\d,])100(?!\d|,)/.test(rateLine),
      hasUpdatedAt: rateLine.includes('آخرین به‌روزرسانی'),
    },
    projects: {
      badge: projectsBadge ? projectsBadge.getAttribute('data-usd-status') : null,
    },
  }));
  dom.window.close();
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
