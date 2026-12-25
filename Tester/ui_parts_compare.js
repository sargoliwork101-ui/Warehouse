// jsdom: آزمون انتخاب چند قطعه و نمایش جدول تفاوت‌ها در ورود قطعه و انبار (۰.۱۶۲).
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
  const waitFor = async (fn, label, timeout = 10000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const val = fn();
      if (val) return val;
      await wait(100);
    }
    throw new Error('timeout waiting for: ' + label);
  };

  // ۱. ورود و رفتن به فهرست ورود قطعه
  await waitFor(() => d.querySelectorAll('input').length >= 2, 'login inputs', 12000);
  const loginInputs = [...d.querySelectorAll('input')];
  setInput(loginInputs[0], 'admin');
  setInput(loginInputs[1], 'admin');
  [...d.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'ورود قطعه'), 'entry nav', 12000);
  clickBtn('ورود قطعه');
  await waitFor(() => d.querySelectorAll('[data-testid="entry-part-row"]').length >= 3, 'entry rows loaded', 12000);

  // ۲. حالت عادی: هیچ چک‌باکس مقایسه‌ای نیست؛ با دکمهٔ مقایسه ظاهر می‌شوند
  assert.strictEqual(d.querySelectorAll('[data-testid="entry-compare-checkbox"]').length, 0, 'compare checkboxes must be hidden before compare mode');
  const entryToggle = d.querySelector('[data-testid="entry-compare-toggle"]');
  assert(entryToggle, 'entry compare toggle missing');
  entryToggle.click();
  await waitFor(() => d.querySelectorAll('[data-testid="entry-compare-checkbox"]').length >= 3, 'entry compare checkboxes visible');
  const entryTray = await waitFor(() => [...d.querySelectorAll('*')].find(el => el.children.length === 0 && el.textContent.includes('قطعه انتخاب شده')), 'compare tray visible');
  assert(entryTray, 'compare tray missing');
  const entryOpenBtn = d.querySelector('[data-testid="compare-open"]');
  assert(entryOpenBtn && entryOpenBtn.disabled, 'compare open must be disabled with fewer than 2 selected');

  // ۳. انتخاب دو قطعه و باز کردن جدول مقایسه و بررسی هایلایت تفاوت‌ها
  const pickEntryRow = (marker) => {
    const row = [...d.querySelectorAll('[data-testid="entry-part-row"]')].find(r => r.textContent.includes(marker));
    assert(row, 'entry row not found: ' + marker);
    const box = row.querySelector('[data-testid="entry-compare-checkbox"]');
    assert(box, 'entry compare checkbox missing in row: ' + marker);
    box.click();
  };
  pickEntryRow('RES-A 10k');
  pickEntryRow('RES-B 20k');
  await waitFor(() => !d.querySelector('[data-testid="compare-open"]').disabled, 'compare open enabled with 2 selected');
  d.querySelector('[data-testid="compare-open"]').click();
  const entryModalTitle = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.trim() === 'مقایسهٔ قطعه‌ها'), 'compare modal visible');
  const entryModal = entryModalTitle.closest('.glass-panel');
  assert(entryModal, 'compare modal panel missing');
  const entryModalText = entryModal.textContent;
  assert(entryModalText.includes('RES000000101'), 'compare modal must show first part code: ' + entryModalText);
  assert(entryModalText.includes('RES000000102'), 'compare modal must show second part code: ' + entryModalText);
  assert(entryModalText.includes('توضیح قطعه الف'), 'compare modal must show first description: ' + entryModalText);
  const wattCellA = [...entryModal.querySelectorAll('td')].find(td => td.textContent.trim() === '0.1W');
  assert(wattCellA, 'watt cell A missing in compare modal');
  assert(wattCellA.className.includes('bg-blue-500/10'), 'differing watt cell must be highlighted with theme-base blue: ' + wattCellA.className);
  const sameTypeCells = [...entryModal.querySelectorAll('td')].filter(td => td.textContent.trim() === 'Resistor');
  assert(sameTypeCells.length >= 2, 'shared category cells missing in compare modal');
  assert(sameTypeCells.every(td => !td.className.includes('bg-blue-500/10')), 'identical category cells must not be highlighted');
  clickBtn('بستن مقایسه', entryModal);
  await waitFor(() => ![...d.querySelectorAll('h3')].some(h => h.textContent.trim() === 'مقایسهٔ قطعه‌ها'), 'compare modal closed');

  // ۴. خاموش کردن حالت انتخاب، چک‌باکس‌ها ناپدید می‌شوند
  d.querySelector('[data-testid="entry-compare-toggle"]').click();
  await waitFor(() => d.querySelectorAll('[data-testid="entry-compare-checkbox"]').length === 0, 'entry compare checkboxes hidden after exit');

  // ۵. انبار: تب کسری و سفارش، انتخاب و مقایسه با همان پنجرهٔ مشترک
  clickBtn('موجودی و آمار');
  const shortagesTab = await waitFor(() => [...d.querySelectorAll('button')].find(b => b.textContent.trim() === 'کسری و سفارش'), 'shortages tab', 12000);
  shortagesTab.click();
  await waitFor(() => d.body.textContent.includes('RES-A 10k'), 'shortage rows loaded', 12000);
  const invToggle = d.querySelector('[data-testid="inventory-compare-toggle"]');
  assert(invToggle, 'inventory compare toggle missing');
  invToggle.click();
  await waitFor(() => d.querySelectorAll('[data-testid="inventory-compare-checkbox"]').length >= 2, 'inventory compare checkboxes visible');
  const pickShortageRow = (marker) => {
    const row = [...d.querySelectorAll('tr')].find(r => r.textContent.includes(marker) && r.querySelector('[data-testid="inventory-compare-checkbox"]'));
    assert(row, 'shortage row not found: ' + marker);
    row.querySelector('[data-testid="inventory-compare-checkbox"]').click();
  };
  pickShortageRow('RES-A 10k');
  pickShortageRow('RES-B 20k');
  await waitFor(() => !d.querySelector('[data-testid="compare-open"]').disabled, 'inventory compare open enabled');
  d.querySelector('[data-testid="compare-open"]').click();
  const invModalTitle = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.trim() === 'مقایسهٔ قطعه‌ها'), 'inventory compare modal visible');
  const invModal = invModalTitle.closest('.glass-panel');
  assert(invModal.textContent.includes('توضیح قطعه ب'), 'inventory compare must show description from stats payload: ' + invModal.textContent);
  const invWattCell = [...invModal.querySelectorAll('td')].find(td => td.textContent.trim() === '0.25W');
  assert(invWattCell && invWattCell.className.includes('bg-blue-500/10'), 'inventory differing watt cell must be highlighted');
  clickBtn('بستن مقایسه', invModal);

  // ۶. برداشت قطعه: همان مقایسه + شمارندهٔ عنوان جستجو = تعداد نتایج فیلتر جاری
  clickBtn('برداشت قطعه');
  await waitFor(() => d.querySelector('[data-testid="withdraw-compare-toggle"]'), 'withdraw compare toggle visible', 12000);
  const wHeading = () => d.querySelector('.entry-search-heading');
  await waitFor(() => wHeading() && wHeading().textContent.includes('(3)'), 'withdraw heading shows all 3 without filter');
  assert(d.body.textContent.includes('3 قطعه در انبار'), 'withdraw warehouse badge must show total 3');
  d.querySelector('[data-testid="withdraw-compare-toggle"]').click();
  await waitFor(() => d.querySelectorAll('[data-testid="withdraw-compare-checkbox"]').length >= 2, 'withdraw compare checkboxes visible');
  const pickWithdrawCard = (marker) => {
    const card = [...d.querySelectorAll('.glass-panel')].find(el => el.textContent.includes(marker) && el.querySelector('[data-testid="withdraw-compare-checkbox"]'));
    assert(card, 'withdraw card not found: ' + marker);
    card.querySelector('[data-testid="withdraw-compare-checkbox"]').click();
  };
  pickWithdrawCard('RES-A 10k');
  pickWithdrawCard('RES-B 20k');
  await waitFor(() => !d.querySelector('[data-testid="compare-open"]').disabled, 'withdraw compare open enabled');
  d.querySelector('[data-testid="compare-open"]').click();
  const wModalTitle = await waitFor(() => [...d.querySelectorAll('h3')].find(h => h.textContent.trim() === 'مقایسهٔ قطعه‌ها'), 'withdraw compare modal visible');
  const wModal = wModalTitle.closest('.glass-panel');
  assert(wModal.textContent.includes('توضیح قطعه الف'), 'withdraw compare must show first description: ' + wModal.textContent);
  const wWattCell = [...wModal.querySelectorAll('td')].find(td => td.textContent.trim() === '0.1W');
  assert(wWattCell && wWattCell.className.includes('bg-blue-500/10'), 'withdraw differing watt cell must be highlighted');
  clickBtn('بستن مقایسه', wModal);
  await waitFor(() => ![...d.querySelectorAll('h3')].some(h => h.textContent.trim() === 'مقایسهٔ قطعه‌ها'), 'withdraw compare modal closed');
  d.querySelector('[data-testid="withdraw-compare-toggle"]').click();
  await waitFor(() => d.querySelectorAll('[data-testid="withdraw-compare-checkbox"]').length === 0, 'withdraw compare checkboxes hidden after exit');
  // فیلتر نام روی RES-A: عنوان باید (1) شود ولی نشان کل انبار ۳ بماند
  const wPanel = d.querySelector('[aria-label="جستجوی قطعات"]');
  assert(wPanel, 'withdraw search panel missing');
  setInput(wPanel.querySelector('[aria-label="عبارت جستجو"]'), 'RES-A');
  clickBtn('افزودن شرط', wPanel);
  await waitFor(() => wHeading().textContent.includes('(1)'), 'withdraw heading shows filtered count 1');
  assert(d.body.textContent.includes('3 قطعه در انبار'), 'withdraw warehouse badge must stay total while filtered');

  assert(!errors.some(x => /Uncaught|Error:/.test(x)), errors.join('\n'));
  console.log(JSON.stringify({ ok: true }));
  process.exit(0);
})().catch(e => {
  console.error(e.stack);
  process.exit(1);
});
