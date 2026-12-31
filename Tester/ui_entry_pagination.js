// jsdom: آزمون نمایش همهٔ دسته‌ها بدون فیلتر پنهان + بارگذاری ۱۰۰تایی از سرور + ساخت تدریجی ۲۰تایی ردیف‌ها [۰.۲.۰۶].
const { JSDOM, VirtualConsole } = require('jsdom');
const assert = require('assert');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const base = new URL(process.argv[2]);
  const totalExpected = Number(process.argv[3] || 150);
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => errors.push(e.message));

  const partsRequests = [];
  const dom = await JSDOM.fromURL(base.href, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.fetch = (input, init) => {
        const target = new URL(typeof input === 'string' ? input : input.url, base);
        if (['localhost', '127.0.0.1'].includes(target.hostname)) target.host = base.host;
        if (target.pathname === '/api/parts') partsRequests.push(target.search);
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
  const waitFor = async (fn, label, timeout = 12000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const val = fn();
      if (val) return val;
      await wait(100);
    }
    throw new Error('timeout waiting for: ' + label);
  };
  const getRows = () => [...d.querySelectorAll('.entry-list-scroll [data-testid="entry-part-row"]')];
  const RENDER_STEP = 20;
  const scrollToBottom = async () => {
    const scroller = d.querySelector('.entry-list-scroll');
    Object.defineProperty(scroller, 'scrollHeight', { value: 3000, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'scrollTop', { value: 2350, configurable: true, writable: true });
    scroller.dispatchEvent(new w.Event('scroll', { bubbles: true }));
    await wait(150);
  };
  // هر اسکرول فقط یک گام (۲۰ ردیف) جلو می‌رود؛ پس تا رسیدن به هدف تکرار می‌کنیم.
  const growRowsTo = async (target, label, timeout = 30000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (getRows().length >= target) return;
      await scrollToBottom();
    }
    throw new Error(`timeout waiting for ${label}: rows=${getRows().length}, target=${target}`);
  };

  await waitFor(() => d.querySelectorAll('input').length >= 2, 'login inputs');
  const loginInputs = [...d.querySelectorAll('input')];
  setInput(loginInputs[0], 'admin');
  setInput(loginInputs[1], 'admin');
  [...d.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'ورود قطعه'), 'entry nav');
  clickBtn('ورود قطعه');
  await waitFor(() => getRows().length > 0, 'parts rendered');

  // ۱. بدون هیچ فیلتری باید هم مقاومت، هم خازن و هم آی‌سی در همان ۱۰۰ ردیف اول باشند
  const totalCountText = d.querySelector('.entry-list-card').textContent;
  assert(totalCountText.includes('تعداد قطعات موجود') && totalCountText.includes(String(totalExpected)), `footer count must show total ${totalExpected}: ${totalCountText}`);
  const headingEl = () => d.querySelector('.entry-search-heading');
  assert(headingEl() && headingEl().textContent.includes(`جستجوی قطعه (${totalExpected})`), `search heading without filter must show all ${totalExpected}: ${headingEl() && headingEl().textContent}`);
  const scrollport = d.querySelector('.entry-list-scroll');
  assert(scrollport.closest('.entry-list-card'), 'parts scrollport must be inside the card');
  assert(!scrollport.contains(d.querySelector('.entry-list-footer')), 'footer must remain outside the parts scrollport');
  assert(partsRequests.some(q => q.includes('paged=1') && q.includes('limit=100') && q.includes('offset=0')),
    `initial load must request SQL page offset=0: ${JSON.stringify(partsRequests)}`);
  const initialRows = getRows();
  assert.strictEqual(initialRows.length, RENDER_STEP,
    `[۰.۲.۰۶] صفحه باید با ${RENDER_STEP} ردیف باز شود (نه همهٔ ۱۰۰ ردیف گرفته‌شده), got ${initialRows.length}`);
  assert.strictEqual(partsRequests.length, 1, `opening the page must send exactly one SQL page request: ${JSON.stringify(partsRequests)}`);
  const joinedInitial = initialRows.map(r => r.textContent).join(' ');
  assert(joinedInitial.includes('Resistor'), 'Resistor missing without filter');
  assert(joinedInitial.includes('Capacitor'), 'Capacitor missing without filter');
  assert(joinedInitial.includes('IC'), 'IC missing without filter');

  // ۲. اسکرول مرحله‌به‌مرحله: اول ۱۰۰ ردیف گرفته‌شده ساخته می‌شود، بعد درخواست SQL Keyset
  //    با after_id و include_counts=0 برای ۱۰۰ تای بعدی می‌رود.
  await growRowsTo(totalExpected, `scroll should render all ${totalExpected} rows`);
  assert(partsRequests.some(q => q.includes('paged=1') && q.includes('after_id=') && q.includes('include_counts=0')),
    `scroll must request Keyset SQL page (after_id + include_counts=0): ${JSON.stringify(partsRequests)}`);
  assert(!d.querySelector('[data-testid="entry-load-more"]'), 'load-more control should disappear once all rows shown');

  // ۳. فیلتر جستجوی بالا مستقیم به SQL ارسال می‌شود و فقط نتایج منطبق را می‌آورد
  const panel = d.querySelector('[aria-label="جستجوی قطعات"]');
  const box = panel.querySelector('[aria-label="عبارت جستجو"]');
  const fieldSel = panel.querySelector('select');
  fieldSel.value = 'category';
  fieldSel.dispatchEvent(new w.Event('change', { bubbles: true }));
  await wait(200);
  const catBox = panel.querySelector('[aria-label="مقدار دسته"]');
  assert(catBox, 'category select should replace the text box');
  assert([...catBox.options].some(o => o.value === 'Capacitor'), 'existing categories must be listed');
  Object.getOwnPropertyDescriptor(w.HTMLSelectElement.prototype, 'value').set.call(catBox, 'Capacitor');
  catBox.dispatchEvent(new w.Event('change', { bubbles: true }));
  await wait(100);
  clickBtn('افزودن شرط', panel);
  // با تغییر فیلتر، شمارندهٔ رندر به گام اول برمی‌گردد؛ پس اول منتظر می‌مانیم ردیف‌های تازه برسند.
  await waitFor(() => getRows().length > 0 && getRows().every(r => r.textContent.includes('Capacitor')),
    'filtered rows must all be Capacitor');
  assert(partsRequests.some(q => q.includes('tokens=') && q.includes('Capacitor')),
    `search filter must be sent to SQL: ${JSON.stringify(partsRequests)}`);
  assert(getRows().length < totalExpected, `filtered list must be shorter than ${totalExpected}: ${getRows().length}`);
  await waitFor(() => headingEl().textContent.includes('(50)'), 'heading shows filtered count 50');
  assert(headingEl().textContent.includes('جستجوی قطعه (50)'), `heading with filter must show found count 50, not total: ${headingEl().textContent}`);
  assert(d.querySelector('.entry-list-card').textContent.includes('تعداد قطعات موجود'), 'footer total label must stay while filtering');

  panel.querySelector('button[aria-label="پاک کردن جستجو"]').click();
  await waitFor(() => getRows().length === RENDER_STEP, `clearing search should reset back to ${RENDER_STEP} rendered rows`);

  assert(!errors.some(x => /Uncaught|Error:/.test(x)), errors.join('\n'));
  console.log(JSON.stringify({ ok: true, totalExpected, initialCount: initialRows.length, renderStep: RENDER_STEP }));
  process.exit(0);
})().catch(e => {
  console.error(e.stack);
  process.exit(1);
});
