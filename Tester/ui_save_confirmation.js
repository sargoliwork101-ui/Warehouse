// چرا این آزمون هست (۰.۱۸۴): صاحب پروژه گفت «پیام تاییدتو باید از سرور بگیری و بعد تایید کنی
// نه اینکه از خودت الکی بگی ثبت شده».
// این آزمون تابع واقعی `window.describeSaveResult` را از خروجی کامپایل‌شدهٔ core-utils.js می‌خواند:
// همان تابعی که پیام Toast صفحهٔ ورود قطعه را می‌سازد. شرط‌ها:
//   • موفقیت فقط وقتی سرور `success: true` بدهد.
//   • متن پیام باید از دادهٔ خود سرور ساخته شود (کد انبار، موجودی قبل/بعد).
//   • ادغام روی قطعهٔ موجود باید صریح بگوید «قطعهٔ جدید ساخته نشد».
//   • حالت بدون تغییر و پاسخ ناقص نباید «ثبت شد» بدهد.
// خروجی موفق: «ui_save_confirmation OK».
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
let JSDOM;
try {
  ({ JSDOM } = require('jsdom'));
} catch (e) {
  ({ JSDOM } = require(path.join(ROOT, 'node_modules', 'jsdom')));
}

(async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'http://127.0.0.1/',
    pretendToBeVisual: true,
    runScripts: 'dangerously',
  });
  const w = dom.window;
  w.self = w;
  const evalFile = (rel) => w.eval(fs.readFileSync(path.join(ROOT, rel), 'utf-8'));
  evalFile('static/libs/react.production.min.js');
  evalFile('static/compiled/core/core-utils.js');

  assert.strictEqual(typeof w.describeSaveResult, 'function',
    'describeSaveResult باید روی window باشد (پیام تایید از سرور)');
  const describe = w.describeSaveResult;
  const checked = [];
  const expect = (label, data, wanted) => {
    const got = describe(data);
    checked.push({ label, got });
    assert.ok(got && typeof got === 'object', `${label}: خروجی خالی بود`);
    if (wanted.type) assert.strictEqual(got.type, wanted.type, `${label}: نوع «${got.type}» با انتظار «${wanted.type}»`);
    if (wanted.title) assert.strictEqual(got.title, wanted.title, `${label}: عنوان «${got.title}»`);
    (wanted.contains || []).forEach((piece) => {
      assert.ok(String(got.message).includes(piece),
        `${label}: پیام باید «${piece}» را داشته باشد؛ دریافت: ${got.message}`);
    });
    (wanted.notContains || []).forEach((piece) => {
      assert.ok(!String(got.message).includes(piece),
        `${label}: پیام نباید «${piece}» را داشته باشد؛ دریافت: ${got.message}`);
    });
  };

  // ۱) ثبت قطعهٔ تازه: کد و موجودی از پاسخ سرور
  expect('insert', {
    success: true, action: 'insert',
    part: { id: 7, part_code: 'PRT000000012', quantity: 100 },
    quantity_before: 0, quantity_added: 100, quantity_after: 100,
  }, {
    type: 'success', title: 'ثبت شد',
    contains: ['PRT000000012', '100'], notContains: ['ذخیره شد'],
  });

  // ۲) ادغام روی قطعهٔ موجود: باید صریح بگوید قطعهٔ جدید ساخته نشد
  expect('merge', {
    success: true, action: 'merge',
    part: { id: 3, part_code: 'PRT000000001', quantity: 200 },
    quantity_before: 100, quantity_added: 100, quantity_after: 200,
  }, {
    type: 'warning', title: 'به قطعهٔ موجود اضافه شد',
    contains: ['PRT000000001', '100', '200', 'قطعهٔ جدید ساخته نشد'],
  });

  // ۳) افزایش موجودی روی همان قطعه
  expect('refill', {
    success: true, action: 'refill',
    part: { id: 3, part_code: 'PRT000000001', quantity: 150 },
    quantity_before: 100, quantity_added: 50, quantity_after: 150,
  }, {
    type: 'success', title: 'موجودی افزایش یافت',
    contains: ['PRT000000001', '100', '150'],
  });

  // ۴) ویرایش معمولی
  expect('update', {
    success: true, action: 'update',
    part: { id: 3, part_code: 'PRT000000001', quantity: 150 },
    quantity_before: 150, quantity_added: 0, quantity_after: 150,
  }, { type: 'success', title: 'ذخیره شد', contains: ['PRT000000001'] });

  // ۵) بدون تغییر: هیچ‌چیز ذخیره نشده
  expect('no_change', { success: false, action: 'no_change', message: 'هیچ تغییری اعمال نشد.' },
    { type: 'warning', title: 'هیچ تغییری ثبت نشد', contains: ['هیچ تغییری اعمال نشد'] });

  // ۶) خطای سرور: متن خطا از سرور
  expect('server_error', { success: false, error: 'تعداد یا موجودی قطعه نمی‌تواند منفی باشد.' },
    { type: 'error', title: 'ثبت انجام نشد', contains: ['نمی‌تواند منفی باشد'] });

  // ۷) پاسخ ناقص (سرور قدیمی، بدون سند): نباید ادعای ثبت کند
  expect('missing_receipt', { success: true },
    { type: 'warning', title: 'نتیجه نامشخص', notContains: ['ثبت شد'] });

  // ۸) پاسخ خالی/None
  expect('empty', null, { type: 'error', title: 'ثبت انجام نشد' });

  console.log(JSON.stringify({ checked: checked.length, sample: checked.slice(0, 2) }));
  console.log('ui_save_confirmation OK');
})().catch((error) => {
  console.error('ui_save_confirmation FAILED: ' + (error && error.message ? error.message : error));
  process.exit(1);
});
