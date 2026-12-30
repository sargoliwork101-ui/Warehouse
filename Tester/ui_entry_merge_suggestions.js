// jsdom + سرور تست: «پیشنهاد ادغام» زندهٔ فرم ثبت قطعه (۰.۱۸۰)
// خواستهٔ صاحب پروژه: «با پر شدن دونه به دونش جستجو کنی و هر بار لیست ادغام را آپدیت کنی»
//                          «سمت سرور انجام شود که نمایشگر کند نشود و در لیست‌های طولانی درست کار کند»
// آنچه این آزمون واقعی می‌سنجد:
//   ۱. با پر شدن هر خانه، لیست از سرور باریک‌تر می‌شود (بدون LIKE و بدون سقف ۵۰).
//   ۲. لیست بلند، رابط را پر نمی‌کند: حداکثر ۵ ردیف + «+N مورد دیگر».
//   ۳. تا وقتی خانه‌های پرشدهٔ قطعهٔ موجود در فرم پر نشده‌اند، دکمهٔ ادغام خاموش است.
//   ۴. با تفاوت در یک خانهٔ فنی، قطعهٔ نامربوط از لیست بیرون می‌رود (پیشنهاد الکی نه).
const { JSDOM, VirtualConsole } = require('jsdom');
const assert = require('assert');
const wait = ms => new Promise(r => setTimeout(r, ms));

const SEED_VOLTAGES = ['6.3V', '10V', '16V', '25V', '35V', '50V', '100V', '250V', '400V', '1KV'];

(async () => {
  const base = new URL(process.argv[2]);
  const api = path => new URL(path, base).href;

  // --- کاشت داده از راه API (قطعه‌های همنام برای آزمون لیست بلند) ---
  const loginRes = await fetch(api('/api/login'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin' }),
  });
  const token = (await loginRes.json()).token;
  assert(token, 'ورود ادمین در کاشت داده شکست خورد');
  const auth = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  await fetch(api('/api/contacts'), {
    method: 'POST', headers: auth, body: JSON.stringify({ name: 'فروشنده تست' }),
  }).catch(() => {});
  for (let i = 0; i < 12; i += 1) {
    const res = await fetch(api('/api/save'), {
      method: 'POST', headers: auth,
      body: JSON.stringify({
        val: '100nF', unit: '', watt: SEED_VOLTAGES[i % SEED_VOLTAGES.length],
        tol: i >= 10 ? '2%' : '', pkg: '0603', type: 'Capacitor', tech: 'Ceramic (MLCC)',
        date: '2026-12-28', qty: 2, price: '1000', reason: 'کاشت تست', min_qty: 1,
        vendor_name: 'فروشنده تست', location: 'کشوی A1', usd_rate: '100000',
        part_description: '', list5: '',
      }),
    });
    assert.strictEqual(res.status, 200, 'کاشت قطعهٔ ' + i + ' شکست خورد');
  }

  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => errors.push(e.message));
  const exactRequests = [];

  const dom = await JSDOM.fromURL(base.href, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.fetch = (input, init) => {
        const target = new URL(typeof input === 'string' ? input : input.url, base);
        if (target.pathname.endsWith('/api/parts') && target.searchParams.get('exact')) {
          exactRequests.push(decodeURIComponent(target.searchParams.get('exact')));
        }
        if (['localhost', '127.0.0.1'].includes(target.hostname)) target.host = base.host;
        return fetch(target, init);
      };
    },
  });
  const w = dom.window; const d = w.document;

  const setInput = (el, v) => {
    assert(el, 'missing input');
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const setTextarea = (el, v) => {
    Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const clickBtn = (text, scope = d) => {
    const b = [...scope.querySelectorAll('button')].find(x => x.textContent.trim() === text || x.getAttribute('aria-label') === text);
    assert(b, 'missing button: ' + text);
    b.click();
    return b;
  };
  const waitFor = async (fn, label, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) { const v = fn(); if (v) return v; await wait(100); }
    throw new Error('timeout waiting for: ' + label);
  };
  const inputByLabel = (scope, part) => {
    const l = [...scope.querySelectorAll('label')].find(x => x.textContent.includes(part));
    assert(l, 'missing label: ' + part);
    return l.parentElement.querySelector('input');
  };
  const setSelectByLabel = (scope, labelPart, value) => {
    const l = [...scope.querySelectorAll('label')].find(x => x.textContent.includes(labelPart));
    assert(l, 'missing label: ' + labelPart);
    const sel = l.parentElement.querySelector('select');
    assert(sel, 'no select for ' + labelPart);
    Object.getOwnPropertyDescriptor(w.HTMLSelectElement.prototype, 'value').set.call(sel, value);
    sel.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const pickDropdown = async (scope, labelPart, optionText) => {
    const inp = inputByLabel(scope, labelPart);
    const wrap = inp.parentElement.parentElement;
    inp.focus(); inp.click();
    setInput(inp, optionText);
    await wait(250);
    const opt = [...wrap.querySelectorAll('.absolute.z-50 > div')].find(c => c.textContent.trim() === optionText);
    assert(opt, `option "${optionText}" missing for ${labelPart}`);
    opt.click();
    await wait(150);
  };

  const panel = ov => ov.querySelector('[data-testid="merge-suggestion-panel"]');
  const countText = ov => (ov.querySelector('[data-testid="merge-suggestion-count"]') || {}).textContent || '';
  const progressText = ov => (ov.querySelector('[data-testid="merge-suggestion-progress"]') || {}).textContent || '';
  const rows = ov => [...ov.querySelectorAll('[data-testid="merge-suggestion-row"]')];
  const mergeButtons = ov => [...ov.querySelectorAll('[data-merge-action]')];
  const fa = n => String(n).replace(/\d/g, c => '۰۱۲۳۴۵۶۷۸۹'[Number(c)]);
  const persianToInt = text => Number(String(text).replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/\D+/g, '') || 0);

  // --- ورود و باز کردن فرم ثبت قطعهٔ جدید ---
  await waitFor(() => d.querySelectorAll('input').length >= 2, 'login inputs', 15000);
  const loginInputs = [...d.querySelectorAll('input')];
  setInput(loginInputs[0], 'admin');
  setInput(loginInputs[1], 'admin');
  [...d.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'ورود قطعه'), 'entry nav', 15000);
  clickBtn('ورود قطعه');
  await waitFor(() => d.querySelector('.entry-list-scroll'), 'entry list loaded', 12000);
  clickBtn('ثبت قطعه جدید');
  const ov = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay open');

  // ۱) دسته + مقدار + واحد ⇒ همهٔ ۱۲ همنام می‌آیند ولی لیست بلند، رابط را پر نمی‌کند
  setSelectByLabel(ov, 'دسته‌بندی قطعه', 'Capacitor');
  await wait(300);
  setInput(inputByLabel(ov, 'مقدار (Value)'), '100');
  await pickDropdown(ov, 'واحد', 'nF');
  const wide = await waitFor(() => panel(ov), 'merge panel appears for namesakes');
  assert(wide.getBoundingClientRect, 'panel missing');
  const wideCount = await waitFor(() => persianToInt(countText(ov)) >= 6 && countText(ov), 'count of namesakes: ' + countText(ov));
  assert.strictEqual(persianToInt(wideCount), 12, 'هر ۱۲ قطعهٔ همنام باید در شمارش باشند: ' + wideCount);
  assert(rows(ov).length > 0 && rows(ov).length <= 5,
    'لیست بلند باید حداکثر ۵ ردیف نشان دهد، ولی ' + rows(ov).length + ' ردیف است');
  assert(ov.querySelector('[data-testid="merge-suggestion-more"]'),
    'باید خط «+N مورد دیگر» برای بقیهٔ همنام‌ها باشد');
  assert(progressText(ov).includes('از ۵'), 'خط پیشرفت باید «x از ۵» را نشان دهد: ' + progressText(ov));
  assert(mergeButtons(ov).every(b => b.disabled),
    'تا پر نشدن خانه‌های قطعهٔ موجود، دکمهٔ ادغام باید خاموش باشد');

  // ۲) پر شدن ولتاژ ⇒ لیست باریک‌تر (۲ کاندید با همین ولتاژ: یکی با تولرانس ۲٪ و یکی بدون تولرانس)
  await pickDropdown(ov, 'ولتاژ', '6.3V');
  await waitFor(() => persianToInt(countText(ov)) === 2, 'count after voltage: ' + countText(ov));
  assert(progressText(ov).includes(fa(1)), 'یک خانه از پنج خانه پر شده است: ' + progressText(ov));
  const gapBadge = rows(ov)[0].textContent;
  assert(gapBadge.includes('پکیج'), 'ردیف باید بگوید کدام خانه هنوز پر نشده: ' + gapBadge);
  assert(mergeButtons(ov).every(b => b.disabled), 'دکمهٔ ادغام هنوز نباید فعال شود');

  // ۳) پر شدن پکیج/تکنولوژی/محل ⇒ ردیف «آمادهٔ ادغام» و دکمه روشن
  await pickDropdown(ov, 'پکیج', '0603');
  await pickDropdown(ov, 'تکنولوژی', 'Ceramic (MLCC)');
  await pickDropdown(ov, 'آدرس نگهداری', 'کشوی A1'); // [۰.۲۰۱] آدرس جست‌وجوپذیر شد
  await waitFor(() => mergeButtons(ov).some(b => !b.disabled), 'merge button enabled when ready');
  assert(mergeButtons(ov).every(b => !b.disabled),
    'همهٔ ردیف‌ها باید آماده باشند: ' + rows(ov).map(r => r.textContent).join(' | '));
  assert(rows(ov).every(r => r.textContent.includes('آمادهٔ ادغام') || r.textContent.includes('عیناً یکسان')),
    'وضعیت ردیف باید آماده یا عیناً یکسان باشد: ' + rows(ov).map(r => r.textContent).join(' | '));

  // ۴) تفاوت فنی (پکیج متفاوت) ⇒ هیچ پیشنهادی نمی‌ماند (پیشنهاد الکی نه)
  await pickDropdown(ov, 'پکیج', '0805');
  await waitFor(() => !panel(ov), 'merge panel hides when a technical cell differs');

  // ۵) درخواست‌های سرور: پارامتر exact فقط خانه‌های پرشده را دارد و هیچ LIKE‌ای در کار نیست
  await wait(900); // فرصت debounce تا آخرین وضعیت خانه‌ها به سرور برسد
  assert(exactRequests.length > 0, 'هیچ درخواست exact به سرور نرفت');
  const last = JSON.parse(exactRequests[exactRequests.length - 1]);
  assert(last.type === 'Capacitor' && last.package === '0805' && last.watt === '6.3V',
    'آخرین درخواست باید آخرین وضعیت خانه‌ها را داشته باشد: ' + JSON.stringify(last));
  assert(!('tech' in last) || last.tech === 'Ceramic (MLCC)', 'خانهٔ پرشده باید در شرط باشد');
  assert(exactRequests.length <= 12, 'تعداد درخواست‌ها باید با debounce کم بماند: ' + exactRequests.length);

  // ۶) پاک کردن متن‌ها و برگشت به حالت اولیه: هیچ خطای جاوااسکریپتی نباشد
  setTextarea(ov.querySelector('[aria-label="توضیحات قطعه"]'), 'توضیح تست');
  await wait(700);
  assert.deepStrictEqual(errors, [], 'خطای جاوااسکریپت: ' + errors.join(' | '));
  console.log('ui_entry_merge_suggestions OK');
  process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
