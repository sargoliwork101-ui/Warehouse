// jsdom: آزمون کامل لیست تمام‌عرض + صفحهٔ ورود بازشونده (Overlay) بدون حذف هیچ قابلیت.
const { JSDOM, VirtualConsole } = require('jsdom');
const assert = require('assert');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const base = new URL(process.argv[2]);
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => errors.push(e.message));

  const dom = await JSDOM.fromURL(base.href, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.fetch = (input, init) => {
        const target = new URL(typeof input === 'string' ? input : input.url, base);
        if (['localhost', '127.0.0.1'].includes(target.hostname)) target.host = base.host;
        return fetch(target, init);
      };
    },
  });

  const w = dom.window;
  const d = w.document;
  const setInput = (el, v) => {
    assert(el, 'missing input');
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const clickBtn = (text, scope = d) => {
    const b = [...scope.querySelectorAll('button')].find(
      x => x.textContent.trim() === text || x.getAttribute('aria-label') === text
    );
    assert(b, 'missing button: ' + text);
    b.click();
    return b;
  };
  const waitFor = async (fn, label, timeout = 8000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const val = fn();
      if (val) return val;
      await wait(100);
    }
    throw new Error('timeout waiting for: ' + label);
  };
  // [۰.۲۰۱] کادر کد: سه حرف قفل (از دستهٔ قطعه) + ۹ رقم خالی؛ خالی‌بودن یعنی ساخت خودکار روی سرور.
  const assertPendingCode = (scope) => {
    const label = [...scope.querySelectorAll('span')].find(x => x.textContent.trim() === 'کد ۱۲ کاراکتری:');
    assert(label, 'new-part code label missing');
    const badge = label.parentElement;
    const prefix = badge.querySelector('[data-testid="part-code-prefix"]');
    const digits = badge.querySelector('[data-testid="part-code-digits"]');
    assert(prefix, 'locked three-letter prefix missing');
    assert.strictEqual(prefix.tagName, 'SPAN', 'three-letter prefix must not be an editable box');
    assert.strictEqual(prefix.textContent.trim(), 'PRT', 'three-letter prefix must come from the part category');
    assert(digits, 'nine-digit code input missing');
    assert.strictEqual(digits.tagName, 'INPUT', 'nine digits must be typed by the user');
    assert.strictEqual(digits.value, '', 'new part must start with empty digits so the server generates the code');
    assert.strictEqual(digits.getAttribute('placeholder'), '۹ رقم', 'empty digit box must say what to type');
    const hint = scope.querySelector('[data-testid="part-code-hint"]');
    assert(hint, 'live code hint under the box missing');
    assert(hint.textContent.includes('خودش کد بعدی'), 'hint must explain that empty digits means automatic code');
  };

  // ۱. ورود و رفتن به صفحه ورود قطعه
  await waitFor(() => d.querySelectorAll('input').length >= 2, 'login inputs', 12000);
  const loginInputs = [...d.querySelectorAll('input')];
  setInput(loginInputs[0], 'admin');
  setInput(loginInputs[1], 'admin');
  [...d.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'ورود قطعه'), 'entry nav', 12000);
  clickBtn('ورود قطعه');
  await waitFor(() => d.querySelector('.entry-list-scroll button[title="ویرایش"]'), 'entry list loaded', 10000);
  assert(d.querySelector('.entry-search-heading').textContent.includes('(1)'), 'search heading must show total part count in parentheses');

  // ۲. لیست تمام‌عرض، بدون نوار KPI، فقط ۱ نوار فیلتر فعال، فرم باز نیست
  assert(!d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay must start closed');
  assert(!d.querySelector('.active-filters-bar'), 'legacy filter bar must stay hidden when empty');
  assert(d.querySelector('.entry-list-container').className.includes('col-span-12'), 'list must be full width');
  assert(!d.querySelector('.entry-list-container').className.includes('lg:col-span-8'), 'must not use 8-col split');
  assert(!d.body.textContent.includes('کل اقلام نمایش‌داده‌شده'), 'KPI cards must not exist');
  assert(d.querySelector('.entry-list-card').contains(d.querySelector('.entry-list-scroll')), 'scrollport must be inside the parts card');
  assert(!d.querySelector('.entry-list-scroll').contains(d.querySelector('.entry-list-footer')), 'footer must stay outside the scrollport');
  assert(d.querySelector('.entry-list-scroll').textContent.includes('RES000000001'), 'sample part missing');
  const usdCell = d.querySelector('.entry-list-scroll [data-label="قیمت دلاری"]');
  assert(usdCell, 'USD purchase-price cell missing');
  assert.strictEqual(usdCell.textContent.trim(), '0.015', 'rendered USD price must have exactly three decimals');

  // ۳. باز کردن صفحه ورود برای ثبت قطعه جدید + بررسی پیش‌نمایش کد و فیلدها
  clickBtn('ثبت قطعه جدید');
  const overlay = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay open');
  assert.strictEqual(overlay.getAttribute('role'), 'dialog');
  assert.strictEqual(overlay.getAttribute('aria-modal'), 'true');
  assert(overlay.textContent.includes('ثبت قطعه جدید'), 'overlay title missing');
  assert(overlay.querySelector('[aria-label="راهنمای حداقل موجودی"]'), 'minimum stock guide missing');
  assert(overlay.querySelector('[aria-label="توضیحات قطعه"]'), 'part description missing');
  assert(overlay.querySelector('.entry-overlay-footer'), 'sticky footer missing');
  assert(overlay.querySelector('.entry-form-scroll'), 'form scroll container missing');
  assertPendingCode(overlay);

  // ۳الف. تفاوت فنی = قطعهٔ دیگر (۰.۱۷۹): با یکسان‌بودن مقدار/واحد ولی خالی‌بودن بقیهٔ سلول‌های فنی
  // (ولتاژ/پارامتر، تولرانس، پکیج، تکنولوژی، محل) هیچ هشدار «قطعهٔ مشابه» نباید بیاید.
  // پوشش کارت جزئیات هشدار و سناریوی «فقط توضیحات متفاوت» در Tester/ui_entry_duplicate_scope.js است.
  const seedRow = d.querySelector('[data-testid="entry-part-row"]');
  assert(seedRow, 'seed part row missing for duplicate scenario');
  const seedVal = [...seedRow.querySelectorAll('span')].find(s => s.className.includes('text-lg')).textContent.trim();
  assert(seedVal, 'seed part value missing for duplicate scenario');
  assert(seedVal.endsWith('k'), 'seed value must end with unit k for duplicate trigger: ' + seedVal);
  const dupUnitWrap = [...overlay.querySelectorAll('label')].find(l => l.textContent.includes('واحد')).parentElement;
  const dupUnitInp = dupUnitWrap.querySelector('input');
  dupUnitInp.focus();
  dupUnitInp.click();
  await wait(150);
  const dupUnitItem = [...dupUnitWrap.querySelectorAll('.absolute.z-50 > div')].find(c => c.textContent.trim() === 'k');
  assert(dupUnitItem, 'unit k option missing for duplicate trigger');
  dupUnitItem.click();
  const dupValInp = [...overlay.querySelectorAll('label')].find(l => l.textContent.includes('مقدار (Value)')).parentElement.querySelector('input');
  setInput(dupValInp, seedVal.slice(0, -1));
  await wait(1200);
  assert(![...overlay.querySelectorAll('span')].some(x => x.textContent.trim() === 'پیشنهاد ادغام'),
    'تفاوت در سلول‌های فنی (مثل پارامتر/پکیج خالی در مقابل مقدار قطعهٔ موجود) نباید «پیشنهاد ادغام» بدهد');
  // برگشت فرم به حالت اولیه تا ادامهٔ سناریو روی فرم خالی اجرا شود
  setInput(dupValInp, '');
  dupUnitInp.focus();
  dupUnitInp.click();
  await wait(150);
  const dupUnitReset = [...dupUnitWrap.querySelectorAll('.absolute.z-50 > div')].find(c => c.textContent.trim() === 'R');
  assert(dupUnitReset, 'unit R option missing for duplicate scenario reset');
  dupUnitReset.click();
  await wait(150);

  // ۳ب. فوکوس روی «واحد *» در حالت ثبت جدید مقاومت باید همهٔ گزینه‌های R/k/M را نشان دهد، نه فقط مقدار پیش‌فرض R
  const checkFullDropdown = async (scope, labelPart, expectedItems) => {
    const lbl = [...scope.querySelectorAll('label')].find(l => l.textContent.includes(labelPart));
    assert(lbl, 'missing dropdown label: ' + labelPart);
    const wrap = lbl.parentElement;
    const inp = wrap.querySelector('input');
    inp.focus();
    inp.click();
    inp.dispatchEvent(new w.FocusEvent('focus', { bubbles: true }));
    await wait(80);
    const dd = wrap.querySelector('.absolute.z-50');
    assert(dd, 'dropdown popup missing for ' + labelPart);
    const items = [...dd.children].map(c => c.textContent.trim());
    assert.deepStrictEqual(items, expectedItems, `${labelPart} dropdown filtered out options: ${JSON.stringify(items)}`);
    return { wrap, inp, dd };
  };
  const unitNew = await checkFullDropdown(overlay, 'واحد', ['R', 'k', 'M']);
  // تایپ کردن همچنان باید فهرست را فیلتر کند و کلیک روی k مقدار را عوض کند
  setInput(unitNew.inp, 'm');
  await wait(80);
  const filteredUnitItems = [...unitNew.wrap.querySelector('.absolute.z-50').children].map(c => c.textContent.trim());
  assert.deepStrictEqual(filteredUnitItems, ['M'], 'typing filter must still work: ' + JSON.stringify(filteredUnitItems));
  setInput(unitNew.inp, '');
  await wait(80);
  [...unitNew.wrap.querySelector('.absolute.z-50').children].find(c => c.textContent.trim() === 'k').click();
  await wait(80);
  assert.strictEqual(unitNew.inp.value, 'k', 'selecting k must update unit value');
  // دوباره باز کردن با مقدار k باز هم باید همهٔ R/k/M را نشان دهد
  await checkFullDropdown(overlay, 'واحد', ['R', 'k', 'M']);
  // بازگرداندن حالت تمیز برای تست Esc در گام ۴
  unitNew.inp.blur();
  await wait(250);
  clickBtn('بستن فرم ورود', overlay);
  const resetConfirm = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.includes('بستن فرم')), 'confirm after unit change');
  clickBtn('تایید', resetConfirm.closest('.glass-panel'));
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'closed after unit change');
  clickBtn('ثبت قطعه جدید');
  await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'clean overlay reopen for Escape');

  // ۴. بستن فرم تمیز با Escape بدون دیالوگ مزاحم
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'clean overlay closes on Escape');

  // ۵. تغییر فرم (dirty) → هشدار تأیید هنگام بستن (از بین نرفتن تصادفی داده)
  clickBtn('ثبت قطعه جدید');
  const ov2 = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay reopen');
  const valInput = [...ov2.querySelectorAll('label')].find(l => l.textContent.includes('مقدار (Value)')).parentElement.querySelector('input');
  setInput(valInput, '12345');
  clickBtn('بستن فرم ورود', ov2);
  const confirmCancel = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.includes('بستن فرم')), 'dirty close confirm');
  clickBtn('انصراف', confirmCancel.closest('.glass-panel'));
  await wait(150);
  assert(d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay must stay open if user cancels discard');
  assert.strictEqual(valInput.value, '12345', 'typed value must stay intact');

  // بستن قطعی با تایید
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  const confirmDiscard = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.includes('بستن فرم')), 'dirty escape confirm');
  clickBtn('تایید', confirmDiscard.closest('.glass-panel'));
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay closed after confirm');

  // ۶. ویرایش RES000000001 داخل صفحهٔ ورود + ثبت حداقل صفر + بستن خودکار پس از موفقیت
  const row = [...d.querySelectorAll('.entry-list-scroll [data-testid="entry-part-row"]')].find(r => r.textContent.includes('RES000000001'));
  assert(row, 'RES000000001 row missing');
  assert(row.querySelector('button[title="ویرایش"]'), 'edit button missing');
  row.dispatchEvent(new w.MouseEvent('dblclick', { bubbles: true }));
  const editOv = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'edit overlay open after double click');
  assert(editOv.textContent.includes('ویرایش قطعه'), 'edit title missing');
  const editPrefix = editOv.querySelector('[data-testid="part-code-prefix"]');
  const editDigits = editOv.querySelector('[data-testid="part-code-digits"]');
  assert(editPrefix && editDigits, 'code box missing in edit mode');
  assert.strictEqual(editPrefix.textContent.trim(), 'RES', 'edit mode must show the part own prefix as locked');
  assert.strictEqual(editDigits.value, '000000001', 'edit mode must show the existing digits for editing');
  assert.strictEqual(editDigits.disabled, false, 'digits must be editable in edit mode');
  const editUnit = await checkFullDropdown(editOv, 'واحد', ['R', 'k', 'M']);
  editUnit.inp.blur();
  await wait(250);
  const minInput = [...editOv.querySelectorAll('label')].find(l => l.textContent.trim() === 'حداقل *').parentElement.querySelector('input');
  setInput(minInput, '0');
  clickBtn('ذخیره تغییرات', editOv);
  await waitFor(() => d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary modal visible');
  const summaryPanel = [...d.querySelectorAll('h3')].find(h => h.textContent.trim() === 'پیش‌نمایش ثبت قطعه').closest('.glass-panel');
  assert.strictEqual(summaryPanel.parentElement.parentElement, d.body, 'summary modal must be portaled to body so it stays above the entry overlay');
  const savedCodeLabel = [...summaryPanel.querySelectorAll('span')].find(x => x.textContent.trim() === 'کد ۱۲ کاراکتری:');
  assert(savedCodeLabel, 'summary code label missing');
  assert.strictEqual(savedCodeLabel.nextElementSibling.textContent.trim(), 'RES000000001', 'saved part code must remain visible in summary');
  assert.strictEqual(savedCodeLabel.nextElementSibling.getAttribute('dir'), 'ltr', 'saved code must remain LTR');
  const summaryValueLabel = [...summaryPanel.querySelectorAll('span')].find(x => x.textContent.trim() === 'مقدار:');
  assert(summaryValueLabel, 'summary value label missing');
  assert.strictEqual(summaryValueLabel.nextElementSibling.getAttribute('dir'), 'ltr', 'summary value (number + unit) must remain LTR so it is not shown reversed (1 uF) inside RTL text');
  clickBtn('تایید و ثبت نهایی');
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'overlay closes after successful save', 10000);

  // ۷. بازکردن دوباره → فرم کاملاً پاک و آماده ثبت جدید
  clickBtn('ثبت قطعه جدید');
  const freshOv = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'fresh overlay open');
  assert(freshOv.textContent.includes('ثبت قطعه جدید'), 'should reset to create mode');
  assert(!freshOv.textContent.includes('RES000000001'), 'previous edited part code must not linger');
  assertPendingCode(freshOv);

  clickBtn('بستن فرم ورود', freshOv);
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'fresh overlay closed cleanly');

  // ۷ج. کپی قطعه: فرم قطعهٔ جدید با مشخصات کامل قطعهٔ اصلی، کد خالی و تعداد خالی
  const copyRow = d.querySelector('[data-testid="entry-part-row"]');
  assert(copyRow, 'seed row missing for copy scenario');
  const copySeedVal = [...copyRow.querySelectorAll('span')].find(s => s.className.includes('text-lg')).textContent.trim();
  const copyBtn = copyRow.querySelector('button[aria-label="کپی قطعه"]');
  assert(copyBtn, 'copy button missing before delete in row actions');
  copyBtn.click();
  const copyOv = await waitFor(() => d.querySelector('[data-testid="entry-form-overlay"]'), 'copy overlay open');
  assert(copyOv.textContent.includes('ثبت قطعه جدید'), 'copy must open as a new-part form, not edit');
  assertPendingCode(copyOv);
  const copyValInp = [...copyOv.querySelectorAll('label')].find(l => l.textContent.includes('مقدار (Value)')).parentElement.querySelector('input');
  assert.strictEqual(copyValInp.value, copySeedVal.slice(0, -1), 'copy form must carry the source value without unit suffix');
  const copyQtyInp = [...copyOv.querySelectorAll('label')].find(l => l.textContent.trim() === 'تعداد *').parentElement.querySelector('input');
  assert.strictEqual(copyQtyInp.value, '', 'copy form quantity must start empty so stock is not duplicated by accident');
  const copyPriceInp = [...copyOv.querySelectorAll('label')].find(l => l.textContent.includes('قیمت قطعه')).parentElement.querySelector('input');
  assert.strictEqual(copyPriceInp.value, '1,500', 'copy form must carry the source price');
  // [۰.۲۰۱] نام فروشنده هم کادر جست‌وجوپذیر است (input)، نه لیست کشویی بسته.
  const copyVendorInp = [...copyOv.querySelectorAll('label')].find(l => l.textContent.includes('نام فروشنده')).parentElement.querySelector('input');
  assert(copyVendorInp, 'copy vendor field missing');
  assert.strictEqual(copyVendorInp.value, 'فروشنده تست', 'copy form must carry the source vendor');
  const copyDesc = copyOv.querySelector('[aria-label="توضیحات قطعه"]');
  assert(copyDesc, 'copy description field missing');
  assert.strictEqual(copyDesc.value, 'دقیق و کم‌مصرف', 'copy form must carry the source description');
  // کپیِ بدون هیچ تفاوت: قطعهٔ اصلی نباید در هشدار «مشابه» بیاید (همان قطعه است و فقط شارژ می‌شود)
  await wait(300);
  assert(![...copyOv.querySelectorAll('span')].some(x => x.textContent.trim() === 'پیشنهاد ادغام'), 'exact copy without any difference must not offer a merge (it is the same part)');
  // ادامهٔ کپی با توضیح متفاوت: ذخیره باید اول دربارهٔ قطعهٔ مشابه بپرسد
  Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(copyDesc, 'توضیح متفاوت برای ثبت جدید');
  copyDesc.dispatchEvent(new w.Event('input', { bubbles: true }));
  copyDesc.dispatchEvent(new w.Event('change', { bubbles: true }));
  setInput(copyQtyInp, '5');
  clickBtn('ذخیره در انبار', copyOv);
  const dupAskTitle = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.trim() === 'قطعهٔ مشابه یافت شد'), 'duplicate ask dialog visible');
  const dupAskPanel = dupAskTitle.closest('.glass-panel');
  assert(dupAskPanel, 'duplicate ask panel missing');
  assert(dupAskPanel.textContent.includes('کد اختصاصی جدید'), 'ask must explain registration with a new code: ' + dupAskPanel.textContent);
  clickBtn('انصراف', dupAskPanel);
  await waitFor(() => ![...d.querySelectorAll('h3')].some(h => h.textContent.trim() === 'قطعهٔ مشابه یافت شد'), 'duplicate ask cancelled');
  assert(!d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary must not open after cancelling duplicate ask');
  assert(d.querySelector('[data-testid="entry-form-overlay"]'), 'form must stay open after cancelling duplicate ask');
  clickBtn('ذخیره در انبار', copyOv);
  await waitFor(() => [...d.querySelectorAll('h3')].some(h => h.textContent.trim() === 'قطعهٔ مشابه یافت شد'), 'duplicate ask dialog visible again');
  clickBtn('تایید');
  await waitFor(() => d.body.textContent.includes('پیش‌نمایش ثبت قطعه'), 'summary modal after duplicate confirmation');
  clickBtn('تایید و ثبت نهایی');
  await waitFor(() => !d.querySelector('[data-testid="entry-form-overlay"]'), 'copy overlay closed after registering duplicate as new part');
  await waitFor(() => [...d.querySelectorAll('[data-testid="entry-part-row"]')].filter(r => r.textContent.includes(copySeedVal)).length >= 2, 'copied part registered as separate row with new code', 12000);

  // ۸. سبد ورود و برگه‌های ورود همچنان در دسترس‌اند
  assert(d.body.textContent.includes('سبد ورود (0)'), 'basket button missing');
  assert(d.body.textContent.includes('برگه‌های ورود و چاپ مجدد'), 'receipts button missing');
  assert(!errors.some(x => /Uncaught|Error:/.test(x)), errors.join('\n'));
  console.log(JSON.stringify({ ok: true }));
  process.exit(0);
})().catch(e => {
  console.error(e.stack);
  process.exit(1);
});
