// jsdom + سرور تست: دامنهٔ هشدار «قطعهٔ مشابه» (۰.۱۷۹)
// قاعدهٔ تأییدشدهٔ صاحب پروژه:
//   - تفاوت در هر سلول فنی (ولتاژ/پارامتر، تولرانس، پکیج، تکنولوژی، محل) = قطعهٔ دیگری است
//     ⇒ هیچ هشدار و هیچ پرسشی نباشد و قطعه با کد تازه ثبت شود.
//   - مشخصات فنی یکسان و فقط توضیحات/فیلدهای تکمیلی متفاوت ⇒ یک‌بار پرسش.
//   - بعد از یک‌بار تأیید، پرسش دوباره تکرار نشود.
//   - قطعهٔ عیناً یکسان ⇒ بی‌صدا با قطعهٔ موجود ادغام شود.
const { JSDOM, VirtualConsole } = require('jsdom');
const assert = require('assert');
const wait = ms => new Promise(r => setTimeout(r, ms));

const DUP_BANNER = 'پیشنهاد ادغام';
const DUP_DIALOG = 'قطعهٔ مشابه یافت شد';

(async () => {
  const base = new URL(process.argv[2]);
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => errors.push(e.message));

  const dom = await JSDOM.fromURL(base.href, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.fetch = (input, init) => {
        const target = new URL(typeof input === 'string' ? input : input.url, base);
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
  const waitFor = async (fn, label, timeout = 10000) => {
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
  const dialogTitles = () => [...d.querySelectorAll('h3')].map(h => h.textContent.trim());
  const bannerShown = (scope) => [...scope.querySelectorAll('span')].some(x => x.textContent.trim() === DUP_BANNER);
  const identicalShown = (scope) => scope.textContent.includes('عیناً یکسان');
  const partRows = () => [...d.querySelectorAll('[data-testid="entry-part-row"]')];
  const codeCount = () => new Set(
    partRows().flatMap(r => (r.textContent.match(/PRT\d{9}/g) || [])),
  ).size;

  // ورود
  await waitFor(() => d.querySelectorAll('input').length >= 2, 'login inputs', 15000);
  const loginInputs = [...d.querySelectorAll('input')];
  setInput(loginInputs[0], 'admin');
  setInput(loginInputs[1], 'admin');
  [...d.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'ورود قطعه'), 'entry nav', 15000);
  clickBtn('ورود قطعه');
  await waitFor(() => d.querySelector('.entry-list-scroll'), 'entry list loaded', 12000);

  const openForm = async ({ voltage, qty, description = '' }) => {
    clickBtn('ثبت قطعه جدید');
    const ov = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay open');
    setSelectByLabel(ov, 'دسته‌بندی قطعه', 'Capacitor');
    await wait(300);
    setInput(inputByLabel(ov, 'مقدار (Value)'), '100');
    await pickDropdown(ov, 'واحد', 'nF');
    await pickDropdown(ov, 'ولتاژ', voltage);
    await pickDropdown(ov, 'پکیج', '0603');
    await pickDropdown(ov, 'تکنولوژی', 'Ceramic (MLCC)');
    setInput(inputByLabel(ov, 'تعداد'), String(qty));
    setInput(inputByLabel(ov, 'قیمت قطعه'), '1000');
    setInput(inputByLabel(ov, 'قیمت دلار'), '100000');
    await pickDropdown(ov, 'آدرس نگهداری', 'کشوی A1');
    await pickDropdown(ov, 'نام فروشنده', 'فروشنده تست');
    if (description) setTextarea(ov.querySelector('[aria-label="توضیحات قطعه"]'), description);
    await wait(600);
    return ov;
  };
  const saveAndFinish = async (ov, { expectAsk = false } = {}) => {
    clickBtn('ذخیره در انبار', ov);
    if (expectAsk) {
      const title = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.trim() === DUP_DIALOG), 'duplicate ask dialog');
      return title;
    }
    await wait(900);
    assert(!dialogTitles().includes(DUP_DIALOG), 'نباید پرسش تکراری بیاید: ' + dialogTitles().join(' | '));
    await waitFor(() => d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary without ask');
    clickBtn('تایید و ثبت نهایی');
    await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay closed after save', 12000);
    await wait(800);
    return null;
  };

  // ۱) قطعهٔ اول: خازن 100nF با ۵۰ ولت
  let ov = await openForm({ voltage: '50V', qty: 5 });
  assert(!bannerShown(ov), 'قطعهٔ اول نباید هشدار مشابه داشته باشد');
  await saveAndFinish(ov);
  assert.strictEqual(codeCount(), 1, 'قطعهٔ اول باید یک کد PT داشته باشد');

  // ۲) همان مقدار با ولتاژ متفاوت (۱۰۰ ولت): تفاوت فنی ⇒ بدون هشدار و بدون پرسش، ردیف تازه
  ov = await openForm({ voltage: '100V', qty: 3 });
  assert(!bannerShown(ov), 'تفاوت ولتاژ یک تفاوت فنی است و نباید هشدار «مشابه» بدهد');
  await saveAndFinish(ov);
  assert.strictEqual(codeCount(), 2, 'ولتاژ متفاوت باید قطعهٔ جدا با کد تازه بسازد');

  // ۳) همان قطعه با توضیحات متفاوت: مشخصات فنی یکسان ⇒ باید یک‌بار بپرسد
  ov = await openForm({ voltage: '100V', qty: 2, description: 'توضیح تازه برای نسخهٔ جدا' });
  await waitFor(() => bannerShown(ov), 'duplicate banner for notes-only difference');
  const askTitle = await saveAndFinish(ov, { expectAsk: true });
  const askPanel = askTitle.closest('.glass-panel');
  assert(askPanel, 'duplicate ask panel missing');
  assert(askPanel.textContent.includes('یکسان') && askPanel.textContent.includes('توضیحات'),
    'متن پرسش باید بگوید مشخصات فنی یکسان است و فقط توضیحات متفاوت: ' + askPanel.textContent);
  clickBtn('تایید', askPanel);
  await waitFor(() => d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary after confirm');

  // ۳الف) بعد از تأیید، پرسش نباید تکرار شود: پیش‌نمایش را می‌بندیم و دوباره ذخیره می‌زنیم
  clickBtn('بازگشت و اصلاح');
  await waitFor(() => !d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary closed');
  clickBtn('ذخیره در انبار', ov);
  await wait(1200);
  assert(!dialogTitles().includes(DUP_DIALOG), 'بعد از یک‌بار تأیید نباید دوباره پرسیده شود');
  await waitFor(() => d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary opens on second save');
  clickBtn('تایید و ثبت نهایی');
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay closed after notes-difference save', 12000);
  await wait(800);
  assert.strictEqual(codeCount(), 3, 'مشخصات فنی یکسان با توضیح متفاوت باید ردیف جدا بسازد');

  // ۴) قطعهٔ عیناً یکسان با قطعهٔ اول (بدون هیچ تفاوت): بی‌صدا ادغام شود، نه ردیف تازه
  //    ۰.۱۸۰: کارت «قطعهٔ همنام» با عنوان خنثی نمایش داده می‌شود ولی هیچ پیشنهاد ادغامی در کار نیست.
  ov = await openForm({ voltage: '50V', qty: 1 });
  assert(!bannerShown(ov), 'قطعهٔ عیناً یکسان نباید «پیشنهاد ادغام» بدهد');
  await waitFor(() => identicalShown(ov), 'identical twin hint is shown instead of an offer');
  await saveAndFinish(ov);
  assert.strictEqual(codeCount(), 3, 'قطعهٔ عیناً یکسان نباید کد تازه بسازد (ادغام موجودی)');

  assert.deepStrictEqual(errors, [], 'خطای جاوااسکریپت: ' + errors.join(' | '));
  console.log('ui_entry_duplicate_scope OK');
  process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
