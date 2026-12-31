// jsdom: آزمون «ساخت تدریجی فهرست ورود قطعه» [۰.۲.۰۶] — صفحه با ۲۰ ردیف باز می‌شود و
// با اسکرول ۲۰ تا ۲۰ تا کامل می‌شود؛ درخواست سرور همان ۱۰۰تایی می‌ماند و تا همهٔ ردیف‌های
// گرفته‌شده ساخته نشوند درخواست تازه فرستاده نمی‌شود.
const { JSDOM, VirtualConsole } = require('jsdom');
const assert = require('assert');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const base = new URL(process.argv[2]);
  const totalExpected = Number(process.argv[3] || 150);
  const RENDER_STEP = 20;
  const SERVER_PAGE = 100;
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
  const clickBtn = (text) => {
    const b = [...d.querySelectorAll('button')].find(
      x => x.textContent.trim() === text || x.getAttribute('aria-label') === text
    );
    assert(b, 'missing button: ' + text);
    b.click();
    return b;
  };
  const waitFor = async (fn, label, timeout = 15000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const val = fn();
      if (val) return val;
      await wait(100);
    }
    throw new Error('timeout waiting for: ' + label);
  };
  const getRows = () => [...d.querySelectorAll('.entry-list-scroll [data-testid="entry-part-row"]')];
  const nodeCount = () => d.querySelectorAll('*').length;
  const scrollToBottom = async () => {
    const scroller = d.querySelector('.entry-list-scroll');
    Object.defineProperty(scroller, 'scrollHeight', { value: 3000, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'scrollTop', { value: 2350, configurable: true, writable: true });
    scroller.dispatchEvent(new w.Event('scroll', { bubbles: true }));
    await wait(150);
  };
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

  // ۱. صفحه با گام اول باز می‌شود، نه با همهٔ ۱۰۰ ردیفِ گرفته‌شده
  assert.strictEqual(getRows().length, RENDER_STEP,
    `opening the page must render only ${RENDER_STEP} rows, got ${getRows().length}`);
  assert.strictEqual(partsRequests.length, 1, `exactly one SQL page request expected: ${JSON.stringify(partsRequests)}`);
  assert(partsRequests[0].includes(`limit=${SERVER_PAGE}`),
    `server page size must stay ${SERVER_PAGE}: ${partsRequests[0]}`);
  const nodesAfterOpen = nodeCount();
  assert(nodesAfterOpen < 12000,
    `opening the entry page must stay light, got ${nodesAfterOpen} DOM nodes`);

  // ۲. شمارندهٔ پایین فهرست همان تعداد ساخته‌شده را می‌گوید، نه تعداد گرفته‌شده
  const moreRow = d.querySelector('[data-testid="entry-load-more"]');
  assert(moreRow, 'more-rows control must be visible while rows remain');
  assert(moreRow.textContent.includes(`نمایش ${RENDER_STEP} از ${totalExpected}`),
    `counter must show ${RENDER_STEP} rendered rows of ${totalExpected}: ${moreRow.textContent}`);

  // ۳. دکمهٔ «نمایش ۲۰ مورد بعدی» فقط در مرورگر ردیف می‌سازد و درخواست تازه نمی‌فرستد
  const requestsBeforeClick = partsRequests.length;
  clickBtn(`نمایش ${RENDER_STEP} مورد بعدی`);
  await waitFor(() => getRows().length === RENDER_STEP * 2, 'button should reveal the next 20 rows');
  assert.strictEqual(partsRequests.length, requestsBeforeClick,
    `revealing rows must not hit the server: ${JSON.stringify(partsRequests)}`);

  // ۴. تا وقتی همهٔ ۱۰۰ ردیفِ صفحهٔ اول ساخته نشده، سرور درخواست تازه نمی‌گیرد
  while (getRows().length < SERVER_PAGE) {
    await scrollToBottom();
    if (getRows().length < SERVER_PAGE) {
      assert.strictEqual(partsRequests.length, 1,
        `server must be asked only after all ${SERVER_PAGE} taken rows are rendered: ${JSON.stringify(partsRequests)}`);
    }
  }
  assert.strictEqual(getRows().length, SERVER_PAGE, `first SQL page must render ${SERVER_PAGE} rows`);

  // ۵. بعد از پر شدن صفحهٔ اول، اسکرول صفحهٔ بعدی را از سرور می‌گیرد و ردیف‌ها ادامه پیدا می‌کنند
  await growRowsTo(SERVER_PAGE + RENDER_STEP, 'second SQL page should be fetched and rendered');
  assert(partsRequests.some(q => q.includes('after_id=') && q.includes('include_counts=0')),
    `next SQL page must use the keyset cursor: ${JSON.stringify(partsRequests)}`);
  await growRowsTo(totalExpected, `all ${totalExpected} rows should render as the user scrolls`);
  assert(!d.querySelector('[data-testid="entry-load-more"]'), 'more-rows control must disappear at the end of the list');

  assert(!errors.some(x => /Uncaught|Error:/.test(x)), errors.join('\n'));
  console.log(JSON.stringify({
    ok: true, totalExpected, renderStep: RENDER_STEP, serverPage: SERVER_PAGE,
    nodesAfterOpen, requests: partsRequests.length,
  }));
  process.exit(0);
})().catch(e => {
  console.error(e.stack);
  process.exit(1);
});
