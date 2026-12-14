const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
global.window = {};
vm.runInThisContext(fs.readFileSync('static/js/projects page-print.js', 'utf8'));
const items = [
 {id:1, missing:1, last_purchase_price:24000, last_purchase_usd_rate:12000},
 {id:2, missing:1, last_purchase_price:50, last_purchase_usd_rate:0},
];
const html = window.buildShortagePrintHtml({items, count:1, liveUsdRate:30000});
assert(html.includes('آخرین خرید'));
assert(html.includes('2.000000'));
assert(html.includes('60,000'));
assert(html.includes('نامشخص'));
for (const label of ['مسئول خرید','تأیید انبار','تأیید مدیر']) assert(html.includes(label));
const noRate = window.buildShortagePrintHtml({items, count:1, liveUsdRate:0});
assert(!noRate.includes('60,000'));
