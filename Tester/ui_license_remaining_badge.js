// چرا این آزمون هست (۰.۱۸۳): پایین سایدبار (سمت راست پایین صفحهٔ اصلی) به‌جای فهرست بلند
// «ورود قطعه: … · برداشت قطعه: … · …» فقط باید یک نشان کوتاه «۱۲ روز مانده» نشان دهد.
// درخواست صاحب پروژه: «نمی‌خوام اینجوری انقدر شلوغ کاری کنی» و رنگ‌بندی دستی خودش:
// ۵ روز یا کمتر زرد، ۱ روز یا کمتر قرمز.
// این آزمون تابع واقعی licenseRemainingSummary را از خروجی کامپایل‌شدهٔ license.js می‌خواند
// و آستانه‌ها را با نمونه‌های مرزی می‌سنجد. خروجی موفق: «ui_license_remaining_badge OK».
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

const OK_TONE = 'text-emerald-400';
const WARN_TONE = 'text-amber-300';
const DANGER_TONE = 'text-red-400';

const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 28, 12, 0, 0);

// وضعیت ساختگی: هر ماژول با تعداد روز مشخص
const statusWithDays = (days, extra) => {
  const modules = {};
  ['entry', 'withdraw', 'inventory', 'projects', 'server'].forEach((key) => {
    modules[key] = { module: key, label: key, active: true, planLabel: 'اشتراک مدت‌دار', daysRemaining: days };
  });
  return Object.assign({
    licensed: true,
    isTrial: false,
    modules,
    license: { plan: 'modular', planLabel: 'متن بلند چندخطی', expiresAt: Math.floor((NOW + days * DAY) / 1000) },
  }, extra || {});
};

(async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'http://127.0.0.1/',
    pretendToBeVisual: true,
    runScripts: 'dangerously',
  });
  const w = dom.window;
  w.self = w;
  w.useLucide = () => {};
  w.useNotify = () => ({ show: () => {} });
  w.fetchAPI = async () => ({ ok: true, status: 200, data: { success: true } });
  const evalFile = (rel) => w.eval(fs.readFileSync(path.join(ROOT, rel), 'utf-8'));
  evalFile('static/libs/react.production.min.js');
  evalFile('static/libs/react-dom.production.min.js');
  evalFile('static/compiled/core/license.js');

  assert.strictEqual(typeof w.licenseRemainingSummary, 'function',
    'licenseRemainingSummary باید روی window باشد');
  const summary = w.licenseRemainingSummary;

  const results = [];
  const check = (label, status, expect, nowMs) => {
    const got = summary(status, nowMs === undefined ? NOW : nowMs);
    results.push({ label, got });
    if (expect === null) {
      assert.strictEqual(got, null, `${label}: انتظار null`);
      return;
    }
    assert.ok(got, `${label}: خروجی خالی بود`);
    assert.strictEqual(got.text, expect.text, `${label}: متن «${got.text}» با انتظار «${expect.text}» نمی‌خواند`);
    assert.strictEqual(got.tone, expect.tone, `${label}: رنگ «${got.tone}» با انتظار «${expect.tone}» نمی‌خواند`);
  };

  // بدون لایسنس → چیزی نمایش داده نمی‌شود
  check('بدون لایسنس', { licensed: false }, null);

  // نسخهٔ آزمایشی همان متن قبلی با رنگ زرد
  check('آزمایشی', { licensed: true, isTrial: true, trialLabel: '۲۴ ساعته' },
    { text: 'نسخهٔ آزمایشی (۲۴ ساعته)', tone: WARN_TONE });

  // آستانه‌ها: ۳۰ و ۶ روز سبز، ۵ و ۲ روز زرد، ۱ و ۰ روز قرمز
  check('۳۰ روز', statusWithDays(30), { text: '30 روز مانده', tone: OK_TONE });
  check('۶ روز', statusWithDays(6), { text: '6 روز مانده', tone: OK_TONE });
  check('۵ روز (مرز زرد)', statusWithDays(5), { text: '5 روز مانده', tone: WARN_TONE });
  check('۲ روز', statusWithDays(2), { text: '2 روز مانده', tone: WARN_TONE });
  check('۱ روز (مرز قرمز)', statusWithDays(1), { text: '1 روز مانده', tone: DANGER_TONE });
  check('منقضی', statusWithDays(0), { text: 'منقضی', tone: DANGER_TONE });

  // نزدیک‌ترین سرآمد مهم است، نه اولین ماژول
  const mixed = statusWithDays(30);
  mixed.modules.withdraw.daysRemaining = 3;
  mixed.license.expiresAt = null;
  check('کمترین روز بین ماژول‌ها', mixed, { text: '3 روز مانده', tone: WARN_TONE });

  // مادام‌العمر: هیچ سرآمدی ندارد
  const lifetime = statusWithDays(0);
  Object.keys(lifetime.modules).forEach((key) => { lifetime.modules[key].daysRemaining = null; });
  lifetime.license = { plan: 'lifetime', planLabel: 'دائمی (مادام‌العمر)', expiresAt: null };
  check('دائمی', lifetime, { text: 'دائمی', tone: OK_TONE });

  // سقف یک‌خطی: متن هرگز نباید فهرست بلند بسته‌ها را برگرداند
  ['license'].forEach(() => {
    const s = statusWithDays(12);
    const got = summary(s, NOW);
    assert.ok(got.text.length < 24, `متن نشان باید کوتاه باشد، بود: «${got.text}»`);
    assert.ok(got.text.indexOf('·') === -1, 'متن نشان نباید فهرست بسته‌ها را داشته باشد');
  });

  console.log(JSON.stringify({ checked: results.length, sample: results.slice(0, 3) }));
  console.log('ui_license_remaining_badge OK');
})().catch((error) => {
  console.error('ui_license_remaining_badge FAILED: ' + (error && error.message ? error.message : error));
  process.exit(1);
});
