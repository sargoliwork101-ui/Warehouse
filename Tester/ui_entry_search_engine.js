const assert = require('assert');
global.window = {};
require('../static/js/entry-search.js');
const engine = window.EntrySearchEngine;
const c = (field, value) => ({type:'condition', field, value});
const t = value => ({type:value});
const row = {id:42, val:'۱k مقاومت', part_code:'RES00042', type:'Resistor', package:'0805', storage_location:'قفسه یک', vendor_name:'يك فروشنده', watt:'1/8W', tolerance:'۵%', tech:'Carbon Film', part_description:'مقاومت دقیق برای آزمایش'};
function matches(tokens, part=row) {const r=engine.compile(tokens, p=>p.part_code);assert.equal(r.error, null);return r.matches(part)}
assert(matches([]));
assert(matches([c('name','1K')]));
assert(matches([c('code','res00042')]));
assert(matches([c('location','قفسه يك')]));
assert(matches([c('vendor','یک فروشنده')]));
assert(matches([c('specs','5%')]));
assert(matches([c('description','دقیق')]));
assert(matches([t('('),c('name','xyz'),t('OR'),c('name','1k'),t(')'),t('AND'),c('package','0805')]));
assert(!matches([t('('),c('name','1k'),t('OR'),c('name','other'),t(')'),t('AND'),c('package','0603')]));
assert(matches([t('('),t('('),c('name','1k'),t('AND'),c('package','0805'),t(')'),t('OR'),c('name','zz'),t(')'),t('AND'),c('location','یک')]));
assert(!matches([c('name','1k'),t('OR'),c('name','none'),t('AND'),c('package','no')])); // left-to-right
for (const tokens of [[t('('),c('name','1k')],[c('name','')],[t('OR'),c('name','1k')],[c('name','1k'),c('code','42')],[c('invalid','x')],[c('name','x'),t(')')]]) {
 const r=engine.compile(tokens,p=>p.part_code);assert(r.error);assert(!r.matches(row));
}
console.log('search engine ok');

const many = Array.from({length: 10000}, (_, i) => ({...row, part_code: 'R' + i}));
const search = engine.compile([c('code','R9999')], p => p.part_code);
assert.equal(many.filter(search.matches).length, 1);
