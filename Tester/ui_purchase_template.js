const fs = require('fs');
const vm = require('vm');
const path = require('path');
global.window = {};
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../static/js/projects/print.js'), 'utf8'));
const f = window.buildShortagePrintHtml;
if (typeof f !== 'function') {
  console.log(JSON.stringify({available:false}));
} else {
  const items = [
    { id: 1, val: '<script>alert(1)</script>', part_code: 'A&1', package:'0603', missing: 9, required:10, in_stock:1, vendor_name:'Test' },
    { id: 2, val:'B', part_code:'B2', missing: 1, required:2, in_stock:1 },
    { id: 3, val:'C', part_code:'C3', missing: 5, required:6, in_stock:1 }
  ];
  const html = f({items, projectName:'<img src=x>', count: 2, checkedAt: 1000, finalQuantities:{1:'16', 3:'0'}});
  const parse = window.normalizePurchaseQuantity;
  const validation = parse('۱۲') === '12' && parse('') === '' && parse('0') === '0' && parse('-3') === null && parse('1.2') === null && parse('1a2') === null;
  let blocked = false; window.printHtmlDocument = () => { throw new Error('blocked'); };
  try { window.openShortagePrint({items, projectName:'p', count:1, checkedAt:1000}); } catch (_) { blocked = true; }
  console.log(JSON.stringify({available:true, validation, blocked, zero:html.includes('<td>5</td><td>6</td><td>0</td>'), escaped:!html.includes('<script>alert(1)</script>') && html.includes('&lt;script&gt;') && !html.includes('<img src=x>'), math:html.includes('<td>9</td><td>10</td><td>16</td>') && html.includes('<td>1</td><td>2</td><td></td>'), final:html.includes('16'), unset:html.includes('<td>1</td><td>2</td><td></td>'), landscape:html.includes('landscape')}));
}
