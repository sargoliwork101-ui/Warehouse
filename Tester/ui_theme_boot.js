/*
 * @file  Tester/ui_theme_boot.js
 * @brief بررسی رفتار static/js/core/theme-boot.js در jsdom (بدون سرور)
 * @note  خروجی: پیام OK یا فهرست خطاها؛ کد خروج 0 یا 1
 */
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'static', 'js', 'core/theme-boot.js'), 'utf8');
const failures = [];
const check = (name, cond, extra) => { if (!cond) failures.push(name + (extra ? ' — ' + extra : '')); };

function makeWindow(storage) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'http://localhost/', runScripts: 'outside-only' });
  if (storage) for (const [k, v] of Object.entries(storage)) dom.window.localStorage.setItem(k, v);
  dom.window.eval(src); // خودکار boot می‌شود
  return dom.window;
}

// ۱) بدون ذخیره → بدون attribute (ظاهر پیش‌فرض عیناً حفظ می‌شود)
const w0 = makeWindow(null);
check('default-no-attribute', !w0.document.documentElement.hasAttribute('data-theme'));

// ۲) فهرست تم‌ها: default + ۴ تم، با نام فارسی و سه نمونه رنگ
const list = w0.HYTheme.list();
check('list-count-5', list.length === 5, JSON.stringify(list.map(t => t.id)));
check('list-default-first', list[0] && list[0].id === 'default');
for (const t of list) {
  check('name-' + t.id, typeof t.name === 'string' && t.name.length > 0);
  check('swatches-' + t.id, Array.isArray(t.swatches) && t.swatches.length >= 3, JSON.stringify(t.swatches));
}

// ۳) set → attribute + ذخیره در localStorage
check('set-violet', w0.HYTheme.set('violet') === true);
check('attr-violet', w0.document.documentElement.getAttribute('data-theme') === 'violet');
check('stored-violet', w0.localStorage.getItem('hy-theme') === 'violet');

// ۴) boot مجدد با ذخیره قبلی → اعمال تم
const w1 = makeWindow({ 'hy-theme': 'emerald' });
check('boot-emerald', w1.document.documentElement.getAttribute('data-theme') === 'emerald');

// ۵) بازگشت به پیش‌فرض → حذف attribute
check('set-default', w0.HYTheme.set('default') === true);
check('default-removes-attribute', !w0.document.documentElement.hasAttribute('data-theme'));
check('stored-default', w0.localStorage.getItem('hy-theme') === 'default');

// ۶) شناسه نامعتبر رد می‌شود و چیزی را خراب نمی‌کند
w0.HYTheme.set('rose');
check('invalid-rejected', w0.HYTheme.set('nope') === false);
check('invalid-keeps-previous', w0.document.documentElement.getAttribute('data-theme') === 'rose');

// ۷) خرابی localStorage نباید boot را بشکند
const dom2 = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'http://localhost/', runScripts: 'outside-only' });
Object.defineProperty(dom2.window, 'localStorage', { get() { throw new Error('blocked'); } });
try { dom2.window.eval(src); check('boot-survives-storage-error', true); }
catch (e) { check('boot-survives-storage-error', false, String(e)); }

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('OK theme boot behavior');
