// jsdom: Projects -> Entry stock request must open the inline receipt, not a modal.
const fs = require('fs');
const assert = require('assert');
const { JSDOM } = require('jsdom');

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  for (const file of ('static/libs/react.production.min.js static/libs/react-dom.production.min.js static/compiled/entry/project-receive.js').split(' ')) {
    w.eval(fs.readFileSync(file, 'utf8'));
  }

  const project = {
    id: 7, name: 'پروژهٔ مقصد', code: 'PRJ000000007', description: 'همان پروژه',
    stock_quantity: 2, attributes: { units: 'عدد' },
  };
  const other = {
    id: 8, name: 'پروژهٔ دیگر', code: 'PRJ000000008', description: '',
    has_code: true, quantity: 1, unit_cost_usd_live: null, unit_cost_toman_live: null,
  };
  const targetRow = {
    ...project, has_code: true, quantity: 2,
    unit_cost_usd_live: null, unit_cost_toman_live: null,
  };
  const calls = [];
  w.__stockModalOpened = false;
  w.EntryProjectStock = () => { w.__stockModalOpened = true; return null; };
  w.fetchAPI = async (endpoint, options = {}) => {
    calls.push({ endpoint, options });
    if (endpoint === '/projects/7/details') return { ok: true, data: { project } };
    if (endpoint.startsWith('/projects/search?q=')) {
      const query = decodeURIComponent(endpoint.split('q=')[1].split('&')[0]);
      return { ok: true, data: query === project.code ? [targetRow] : [other] };
    }
    if (endpoint === '/projects/7/stock_in' && options.method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
      return { ok: true, data: {
        success: true, stock_quantity: project.stock_quantity + Number(body.quantity),
        warehouse: { id: 1, name: 'انبار اصلی' },
      } };
    }
    return { ok: false, data: { error: 'unexpected request: ' + endpoint } };
  };

  const waitFor = async (fn, label, timeout = 6000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const value = fn();
      if (value) return value;
      await wait(50);
    }
    throw new Error('timeout waiting for: ' + label);
  };
  const setInput = (element, value) => {
    assert(element, 'missing input');
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(element, value);
    element.dispatchEvent(new w.Event('input', { bubbles: true }));
    element.dispatchEvent(new w.Event('change', { bubbles: true }));
  };

  function Harness() {
    const [request, setRequest] = w.React.useState(null);
    const [codeFilter, setCodeFilter] = w.React.useState('PRJ000000008');
    w.React.useEffect(() => {
      const timer = setTimeout(() => setRequest({ projectId: 7, action: 'stock', key: 1 }), 600);
      return () => clearTimeout(timer);
    }, []);
    const entry = w.useProjectEntry({
      tokens: [], codeFilter, notify: { show: () => {} },
      projectRequest: request,
      onProjectRequestHandled: () => setRequest(null),
      onSearchCode: setCodeFilter,
    });
    return w.React.createElement('div', null,
      w.React.createElement('output', { id: 'project-query' }, entry.query),
      w.React.createElement(w.EntryProjectRows, {
        rows: entry.rows, warehouses: [{ id: 1, name: 'انبار اصلی', is_active: true }],
        onReceive: entry.receive, openRequest: entry.openRequest, serverStatus: true,
      }),
    );
  }

  w.ReactDOM.createRoot(d.getElementById('root')).render(w.React.createElement(Harness));
  // The first search contains only project 8; project 7 must be loaded by ID.
  await waitFor(() => d.querySelector('[data-testid="entry-project-row"]'), 'initial search row');
  const inline = await waitFor(() => d.querySelector('[data-testid="entry-project-stock-inline"]'), 'inline stock form');
  assert.strictEqual(w.__stockModalOpened, false, 'the destination must not be EntryProjectStock');
  assert.strictEqual(d.querySelector('[data-testid="entry-project-stock-dialog"]'), null);
  assert.strictEqual(d.getElementById('project-query').textContent, project.code);
  assert(calls.some(call => call.endpoint === '/projects/7/details'), 'missing project must be loaded by ID');
  assert.strictEqual(calls.filter(call => call.endpoint === '/projects/7/details').length, 1, 'request must be consumed once');

  setInput(inline.querySelector('input[type="number"]'), '4');
  const note = inline.querySelector('input:not([type="number"])');
  setInput(note, 'سری آزمایشی');
  const warehouse = inline.querySelector('select');
  Object.getOwnPropertyDescriptor(w.HTMLSelectElement.prototype, 'value').set.call(warehouse, '1');
  warehouse.dispatchEvent(new w.Event('change', { bubbles: true }));
  const submit = [...inline.querySelectorAll('button')].find(button => button.textContent.trim() === 'ثبت ورود');
  assert(submit, 'inline receipt submit button missing');
  submit.click();
  const receipt = await waitFor(() => calls.find(call => call.endpoint === '/projects/7/stock_in'), 'stock_in request');
  const body = typeof receipt.options.body === 'string' ? JSON.parse(receipt.options.body) : receipt.options.body;
  assert.strictEqual(body.quantity, 4);
  assert.strictEqual(body.note, 'سری آزمایشی');
  assert.strictEqual(Number(body.warehouse_id), 1);
  assert(!calls.some(call => call.endpoint.includes('/save_details')), 'receipt must not rewrite project details/BOM');
  console.log('PROJECT_ENTRY_NAVIGATION_OK');
  dom.window.close();
})().catch(error => {
  console.error(error.stack || error);
  process.exit(1);
});
