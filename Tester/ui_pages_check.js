/*
 * @file  Tester/ui_pages_check.js
 * @brief بازدید صفحه‌به‌صفحهٔ برنامه در مرورگر شبیه‌سازی‌شده (jsdom) بعد از ورود
 * @note  ورودی: آدرس برنامه. خروجی: JSON با وضعیت هر صفحه (رندر شد؟ خطا داشت؟).
 *        نیازمند: npm i jsdom
 */
const { JSDOM, VirtualConsole } = require('jsdom');

const url = process.argv[2];
let errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('JSDOM: ' + (e.message || e)));
vc.on('error', (...args) => errors.push('console.error: ' + args.join(' ').slice(0, 300)));

const wait = ms => new Promise(r => setTimeout(r, ms));

const PAGES = [
  ['داشبورد', 'dashboard'],
  ['ورود قطعه', 'entry'],
  ['برداشت قطعه', 'withdraw'],
  ['موجودی و آمار', 'inventory'],
  ['مدیریت پروژه‌ها', 'projects'],
  ['کاربران', 'users'],
  ['تنظیمات', 'management'],
  ['پشتیبان‌گیری', 'backup'],
  ['تنظیمات سرور', 'server'],
  ['تامین‌کنندگان', 'contacts'],
  ['تاریخچه', 'log'],
];

(async () => {
  const base = new URL(url);
  const dom = await JSDOM.fromURL(url, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      // jsdom تابع fetch ندارد؛ از fetch خود Node استفاده می‌کنیم
      window.fetch = (input, init) => {
        const target = typeof input === 'string' ? input : input.url;
        const options = Object.assign({}, init || {});
        delete options.signal; delete options.mode; delete options.credentials; delete options.referrer;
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

  // ورود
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

  const results = [];
  const clickByLabel = label => {
    const buttons = [...d.querySelectorAll('button')];
    const text = b => (b.textContent || '').trim().replace(/\s+/g, ' ');
    // اول تطابق دقیق، بعد «شامل» تا «تنظیمات» با «تنظیمات سرور» قاطی نشود
    const button = buttons.find(b => text(b) === label) || buttons.find(b => text(b).includes(label));
    if (!button) return false;
    button.click();
    return true;
  };

  for (const [label, key] of PAGES) {
    errors = [];
    const clicked = clickByLabel(label);
    await wait(2000);
    // متن ناحیهٔ محتوا (نه هدر و منو) تا تفاوت صفحه‌ها دیده شود
    const content = d.querySelector('main div.p-10') || d.querySelector('main');
    const text = (content?.textContent || '').replace(/\s+/g, ' ').trim();
    // وضعیت نشان نرخ دلار (تیک/دایره/ضربدر) — فقط در صفحهٔ موجودی معنا دارد
    const usdBadge = d.querySelector('[data-usd-status]');
    results.push({
      key,
      label,
      clicked,
      usdStatus: usdBadge ? usdBadge.getAttribute('data-usd-status') : null,
      // خط نرخ دلار همین صفحه (عدد + ساعت آخرین به‌روزرسانی) برای بررسی محتوای آن
      usdLine: (text.match(/نرخ دلار.{0,120}/) || [''])[0],
      rendered: text.length > 30,
      textLength: text.length,
      snippet: text.slice(0, 40),
      errorBoundary: text.includes('خطا در نمایش صفحه'),
      errors: errors.slice(0, 4),
    });
  }

  // --- تعامل: باز کردن BOM یک پروژه از نمای فهرست ---
  errors = [];
  let bom = { opened: false, rendered: false, errors: [] };
  const projectsButton = [...d.querySelectorAll('button')].find(b => (b.textContent || '').includes('مدیریت پروژه‌ها'));
  if (projectsButton) {
    projectsButton.click();
    await wait(2000);
    const card = [...d.querySelectorAll('div')].find(el => (el.className || '').includes('cursor-pointer') && (el.textContent || '').includes('پروژه'));
    if (card) {
      card.click();
      await wait(2500);
      const content = d.querySelector('main div.p-10') || d.querySelector('main');
      const text = (content?.textContent || '').replace(/\s+/g, ' ');
      bom = { opened: true, rendered: text.includes('BOM'), errors: errors.slice(0, 4) };
    }
  }

  console.log(JSON.stringify({ pages: results, bom }));
  dom.window.close();
  process.exit(0);
})().catch(error => {
  console.log(JSON.stringify({ fatal: String(error.message || error) }));
  process.exit(1);
});
