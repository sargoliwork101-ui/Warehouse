// jsdom: آزمون رندر صفحهٔ فعال‌سازی لایسنس و صفحهٔ قفل ماژول (۰.۱۶۹).
// فقط فایل کامپایل‌شدهٔ license.js با React واقعی و استاب‌های شبکه رندر می‌شود؛
// سرور لازم نیست چون وضعیت لایسنس مستقیم به کامپوننت پاس داده می‌شود.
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

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'http://127.0.0.1/',
    pretendToBeVisual: true,
    runScripts: 'dangerously',
  });
  const w = dom.window;
  w.self = w; // React UMD به self نیاز دارد

  // استاب‌های محیط برنامه قبل از لود license.js
  w.fetchAPI = async () => ({ ok: true, status: 200, data: { success: true } });
  w.useNotify = () => ({ show: () => {} });
  w.useLucide = () => {};
  w.IS_REACT_ACT_ENVIRONMENT = true;

  const evalFile = (rel) => w.eval(fs.readFileSync(path.join(ROOT, rel), 'utf-8'));
  evalFile('static/libs/react.production.min.js');
  evalFile('static/libs/react-dom.production.min.js');
  w.AppBackground = () => w.React.createElement('div', { id: 'app-bg-stub' });
  evalFile('static/compiled/core/license.js');

  assert.strictEqual(typeof w.LicenseGate, 'function', 'LicenseGate باید روی window باشد');
  assert.strictEqual(typeof w.ModuleLockedPage, 'function', 'ModuleLockedPage باید روی window باشد');
  assert.strictEqual(typeof w.LicenseResetBox, 'function', 'LicenseResetBox باید روی window باشد');

  const container = w.document.getElementById('root');
  const root = w.ReactDOM.createRoot(container);

  // ۱. دروازهٔ فعال‌سازی با دورهٔ آزمایشی منقضی: کد سیستم و دکمهٔ فعال‌سازی دیده می‌شود
  const expiredStatus = {
    licensed: false,
    trialExpired: true,
    message: 'مهلت استفادهٔ آزمایشی به پایان رسیده است.',
    hardwareId: 'CS4-AAAA-BBBB-CCCC-DDDD',
    keyFingerprint: 'ABCDEF0123456789',
    supportPhone: '09126368924',
    vendorContact: { supportPhone: '09126368924' },
    modules: {
      entry: { module: 'entry', label: 'ورود قطعه', active: false, planLabel: 'پایان مهلت آزمایشی ۲۴ ساعته' },
      withdraw: { module: 'withdraw', label: 'برداشت قطعه', active: false, planLabel: 'پایان مهلت آزمایشی ۲۴ ساعته' },
    },
  };
  root.render(w.React.createElement(w.LicenseGate, { status: expiredStatus, onActivated: () => {} }));
  await wait(150);
  let text = container.textContent;
  assert(text.includes('CS4-AAAA-BBBB-CCCC-DDDD'), 'کد سیستم روی دروازه باید نشان داده شود');
  assert(text.includes('فعال‌سازی لایسنس'), 'دکمهٔ فعال‌سازی باید روی دروازه باشد');
  assert(text.includes('ورود قطعه'), 'ردیف ماژول‌ها روی دروازه باید باشد');
  assert(text.includes('09126368924'), 'تلفن پشتیبانی روی دروازه باید باشد');

  // ۲. قفل ماژول برداشت: عنوان درست و جعبهٔ فعال‌سازی حاضر است
  const lockedStatus = {
    ...expiredStatus,
    licensed: true,
    trialExpired: false,
    modules: {
      withdraw: { module: 'withdraw', label: 'برداشت قطعه', active: false, planLabel: 'غیرفعال (تهیه‌نشده)' },
    },
  };
  root.render(w.React.createElement(w.ModuleLockedPage, {
    moduleKey: 'withdraw',
    status: lockedStatus,
    onActivated: () => {},
  }));
  await wait(150);
  text = container.textContent;
  assert(text.includes('بخش «برداشت قطعه» فعال نیست'), 'عنوان قفل ماژول باید نام بخش را بگوید');
  assert(text.includes('CS4-AAAA-BBBB-CCCC-DDDD'), 'کد سیستم روی قفل ماژول هم باید باشد');

  // ۲ب. قفل بستهٔ تنظیمات سرور (۰.۱۷۱): عنوان درست و کد سیستم حاضر است
  root.render(w.React.createElement(w.ModuleLockedPage, {
    moduleKey: 'server',
    status: { ...lockedStatus, modules: { server: { module: 'server', label: 'تنظیمات سرور', active: false, planLabel: 'غیرفعال (تهیه‌نشده)' } } },
    onActivated: () => {},
  }));
  await wait(150);
  text = container.textContent;
  assert(text.includes('بخش «تنظیمات سرور» فعال نیست'), 'عنوان قفل سرور باید نام بسته را بگوید');
  assert(text.includes('CS4-AAAA-BBBB-CCCC-DDDD'), 'کد سیستم روی قفل سرور هم باید باشد');

  // ۳. جعبهٔ بازنشانی رمز زیر فرم ورود: دکمهٔ بازشونده حاضر است
  root.render(w.React.createElement(w.LicenseResetBox));
  await wait(150);
  text = container.textContent;
  assert(text.includes('رمز عبور مدیر اصلی را فراموش کرده‌ام'), 'لینک بازنشانی رمز باید زیر فرم ورود باشد');

  // ۴. مودال «حساب و لایسنس من» (۰.۱۷۴): اطلاعات حساب، هر سه بسته، کد سیستم و راه خرید
  const accountUser = {
    username: 'ali.rezaei',
    full_name: 'علی رضایی',
    role: 'user',
    permissions: { entry: true, withdraw: true, backup: true },
  };
  const accountStatus = {
    licensed: true,
    isTrial: false,
    hardwareId: 'CS4-AAAA-BBBB-CCCC-DDDD',
    supportPhone: '09120000000',
    vendorContact: { supportPhone: '09120000000', telegram: '@warehouse_seller' },
    modules: {
      entry: { module: 'entry', label: 'ورود قطعه', active: true, planLabel: 'دائمی' },
      withdraw: { module: 'withdraw', label: 'برداشت قطعه', active: true, planLabel: 'دائمی' },
      inventory: { module: 'inventory', label: 'موجودی و آمار', active: true, planLabel: 'دائمی' },
      projects: { module: 'projects', label: 'پروژه‌ها', active: false, planLabel: 'غیرفعال (تهیه‌نشده)' },
      server: { module: 'server', label: 'تنظیمات سرور', active: true, planLabel: 'اشتراک ۳۰ روزه', daysRemaining: 12 },
    },
  };
  root.render(w.React.createElement(w.LicenseAccountModal, {
    isOpen: true, onClose: () => {}, user: accountUser, status: accountStatus, onActivated: () => {},
  }));
  await wait(150);
  text = container.textContent;
  assert(text.includes('حساب و لایسنس من'), 'عنوان مودال حساب باید باشد');
  assert(text.includes('علی رضایی'), 'نام کامل کاربر باید در مودال باشد');
  assert(text.includes('ali.rezaei'), 'نام کاربری باید در مودال باشد');
  assert(text.includes('هستهٔ انبار'), 'بستهٔ هستهٔ انبار باید در مودال باشد');
  assert(text.includes('تنظیمات سرور'), 'بستهٔ تنظیمات سرور باید در مودال باشد');
  assert(text.includes('روز مانده'), 'روزهای باقی‌ماندهٔ اشتراک باید نشان داده شود');
  assert(text.includes('CS4-AAAA-BBBB-CCCC-DDDD'), 'کد سیستم برای خرید لایسنس باید در مودال باشد');
  assert(text.includes('09120000000'), 'تلفن فروشنده برای خرید باید در مودال باشد');
  assert(text.includes('@warehouse_seller'), 'کانال تلگرام فروشنده باید در مودال باشد');

  // ۴ب. با isOpen=false چیزی رندر نمی‌شود
  root.render(w.React.createElement(w.LicenseAccountModal, {
    isOpen: false, onClose: () => {}, user: accountUser, status: accountStatus, onActivated: () => {},
  }));
  await wait(150);
  assert(!container.textContent.includes('حساب و لایسنس من'), 'مودال بسته نباید رندر شود');

  root.unmount();
  w.close();
  console.log('ui_license_gate OK');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
