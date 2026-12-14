const fs = require('fs'), vm = require('vm'), assert = require('assert');
let messages = [], states = [];
global.React = {
  useState: initial => [initial, next => states.push(next)],
  useEffect: () => {}, useCallback: fn => fn, useMemo: fn => fn()
};
global.window = {
  fetchAPI: async () => ({ok: false, status: 400, data: {error: 'موجودی کافی نیست'}}),
  useNotify: () => ({show: (...args) => messages.push(args)}),
  useDialog: () => ({ask: async () => true})
};
vm.runInThisContext(fs.readFileSync('static/js/Log Page-Logic.js', 'utf8'));
(async () => {
  const logic = window.useLogLogic();
  await logic.handleUpdateLog({log_id: 1, quantity_added: 2});
  assert.deepStrictEqual(messages[0], ['خطا', 'موجودی کافی نیست', 'error']);
  assert(!states.some(s => s && s.open === false), 'failed edit must keep modal open');
  messages = [];
  await logic.handleDeleteLog({log_id: 1, quantity_added: 2});
  assert.deepStrictEqual(messages[0], ['خطا', 'موجودی کافی نیست', 'error']);
})().catch(e => {console.error(e); process.exit(1);});
