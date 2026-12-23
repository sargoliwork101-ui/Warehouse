// jsdom: آزمون واقعی کلیک روی حذف قطعه‌ای که در BOM پروژه استفاده شده است (باید پیام قرمز ۴۰۹ نشان دهد، نه سبز «حذف شد»).
const { JSDOM, VirtualConsole } = require('jsdom');
const assert = require('assert');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const base = new URL(process.argv[2]);
  const projectName = process.argv[3] || 'برد کنترل';
  const partCode = process.argv[4] || 'RES000000777';
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => errors.push(e.message));

  const deleteStatuses = [];
  const dom = await JSDOM.fromURL(base.href, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.fetch = async (input, init) => {
        const target = new URL(typeof input === 'string' ? input : input.url, base);
        if (['localhost', '127.0.0.1'].includes(target.hostname)) target.host = base.host;
        const resp = await fetch(target, init);
        if (target.pathname.startsWith('/api/delete/') && (init?.method || 'GET').toUpperCase() === 'DELETE') {
          deleteStatuses.push(resp.status);
        }
        return resp;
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
    const b = [...scope.querySelectorAll('button')].find(x => x.textContent.trim() === text);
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
  const getRows = () => [...d.querySelectorAll('.entry-list-scroll .grid.grid-cols-12.gap-2.items-center.p-3.rounded-lg')];

  await waitFor(() => d.querySelectorAll('input').length >= 2, 'login inputs');
  const loginInputs = [...d.querySelectorAll('input')];
  setInput(loginInputs[0], 'admin');
  setInput(loginInputs[1], 'admin');
  [...d.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'ورود قطعه'), 'entry nav');
  clickBtn('ورود قطعه');
  await waitFor(() => getRows().some(r => r.textContent.includes(partCode)), 'seeded part row');
  const beforeCount = getRows().length;

  const targetRow = getRows().find(r => r.textContent.includes(partCode));
  const delBtn = targetRow.querySelector('button[title="حذف"]');
  assert(delBtn, 'missing delete button');
  delBtn.click();
  await waitFor(() => [...d.querySelectorAll('button')].some(b => b.textContent.trim() === 'تایید'), 'confirm dialog');
  clickBtn('تایید');

  await waitFor(() => deleteStatuses.length === 1, 'DELETE request finished');
  await waitFor(() => d.body.textContent.includes('امکان حذف نیست'), 'error toast shown');

  const bodyText = d.body.textContent;
  const blockedToastOk = bodyText.includes('امکان حذف نیست') && bodyText.includes(projectName);
  const falseSuccessShown = bodyText.includes('با موفقیت حذف شد');
  const rowStillPresent = getRows().length === beforeCount && getRows().some(r => r.textContent.includes(partCode));

  assert(!errors.some(x => /Uncaught|Error:/.test(x)), errors.join('\n'));
  console.log(JSON.stringify({
    deleteStatus: deleteStatuses[0],
    blockedToastOk,
    falseSuccessShown,
    rowStillPresent,
  }));
  process.exit(0);
})().catch(e => {
  console.error(e.stack);
  process.exit(1);
});
