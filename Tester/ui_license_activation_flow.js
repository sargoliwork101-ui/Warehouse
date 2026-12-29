// چرا این آزمون هست (۰.۱۸۲): صاحب پروژه گزارش داد «وقتی لایسنس رو وارد کردم صفحه این شکلی شد
// و وارد نشد» — بعد از زدن دکمهٔ «فعال‌سازی لایسنس» پنجرهٔ برنامه کامل سفید/خالی می‌شد و فقط با
// بستن و باز کردن دوبارهٔ برنامه درست می‌شد.
// علت واقعی (اندازه‌گیری‌شده): دکمهٔ فعال‌سازی آیکون <i data-lucide="key-round"> را در حالت
// «در حال ارسال» با یک چرخنده عوض می‌کرد. کتابخانهٔ Lucide همان <i> را با <svg> جایگزین می‌کند؛
// پس وقتی React می‌خواست آن <i> را بردارد، خطای
//   NotFoundError: The node to be removed is not a child of this node
// می‌داد و کل درخت React می‌خوابید → صفحهٔ خالی.
// این آزمون همان مسیر را با React و Lucide واقعی در Chromium اجرا می‌کند: دروازه → زدن دکمه
// (حالت busy) → موفقیت فعال‌سازی → باید صفحهٔ ورود بیاید و هیچ خطای DOM ثبت نشود.
// سرور لازم نیست؛ پاسخ /license/activate با یک Promise دستی شبیه‌سازی می‌شود.
// خروجی: یک خط JSON با نتیجه و سپس «ui_license_activation_flow OK».
const path = require('path');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium').default;

const ROOT = path.resolve(__dirname, '..');

const SAMPLE_STATUS = {
  isTrial: true,
  licensed: false,
  trialExpired: true,
  trialLabel: '۲۴ ساعته',
  hardwareId: 'CS4-KX8G-FGVM-BXUM-UE6Z',
  keyFingerprint: '72BF86750848732F',
  message: 'مهلت استفادهٔ آزمایشی ۲۴ ساعته به پایان رسیده است.',
  modules: {
    entry: { module: 'entry', label: 'ورود قطعه', active: false, planLabel: 'آزمایشی (۰ روزه)', daysRemaining: 0 },
    withdraw: { module: 'withdraw', label: 'برداشت قطعه', active: false, planLabel: 'آزمایشی (۰ روزه)', daysRemaining: 0 },
    inventory: { module: 'inventory', label: 'موجودی و آمار', active: false, planLabel: 'آزمایشی (۰ روزه)', daysRemaining: 0 },
    projects: { module: 'projects', label: 'پروژه‌ها', active: false, planLabel: 'آزمایشی (۰ روزه)', daysRemaining: 0 },
    server: { module: 'server', label: 'تنظیمات سرور', active: false, planLabel: 'آزمایشی (۰ روزه)', daysRemaining: 0 },
  },
};

// صفحهٔ ورودِ جایگزین: فقط برای اینکه ببینیم دروازه برداشته و برنامه ادامه پیدا کرده است.
// (صفحهٔ ورود واقعی در main-shell.js است و آیکون داخل دکمهٔ submit ندارد.)
// بدون JSX نوشته می‌شود چون Babel در این آزمون لود نمی‌شود.
const LOGIN_STAND_IN = `
const LoginStandIn = () => {
    useLucide([]);
    return React.createElement('div', { id: 'login-page', className: 'flex h-screen items-center justify-center' },
        React.createElement('form', { className: 'space-y-4' },
            React.createElement('i', { 'data-lucide': 'lock', className: 'w-6 h-6' }),
            React.createElement('p', null, 'ورود به پنل کاربری'),
            React.createElement('button', { type: 'submit', className: 'w-full h-14' }, 'ورود به پنل کاربری')));
};

const Harness = () => {
    const [licensed, setLicensed] = React.useState(false);
    useLucide([licensed]);
    if (licensed) return React.createElement(LoginStandIn);
    return React.createElement(window.LicenseGate, {
        status: window.__sampleStatus,
        onActivated: () => setLicensed(true),
    });
};

window.__mountHarness = () => {
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(React.createElement(Harness));
};
`;

(async () => {
  const browser = await puppeteer.launch({
    args: chromium.args.filter((arg) => arg !== '--disable-web-security'),
    executablePath: await chromium.executablePath(),
    headless: true,
  });
  const result = { steps: [], pagesErrors: [], removeChildFailures: [], ok: false };
  try {
    const page = await browser.newPage();
    page.on('pageerror', (error) => result.pagesErrors.push(String(error && error.message ? error.message : error)));
    await page.setViewport({ width: 1400, height: 900 });
    await page.setContent(
      '<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8">'
      + '<style>body{margin:0;background:#020617}</style></head><body><div id="root"></div></body></html>',
    );
    // ابزار تشخیص: هر removeChild ناموفق ثبت شود (به‌جای اینکه کل صفحه بی‌صدا بخوابد)
    await page.evaluate(() => {
      window.__removeChildFailures = [];
      const nativeRemoveChild = Node.prototype.removeChild;
      Node.prototype.removeChild = function (child) {
        if (child && child.parentNode !== this) {
          window.__removeChildFailures.push({
            tag: child.nodeName,
            attrs: child.nodeType === 1 ? (child.getAttribute('data-lucide') || '') : '',
            parent: this.nodeName,
          });
          return child;
        }
        return nativeRemoveChild.call(this, child);
      };
    });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'react.production.min.js') });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'react-dom.production.min.js') });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'lucide.min.js') });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'tailwind.js') });
    await page.evaluate(() => {
      // همان پیاده‌سازی core-utils.js (useLucide)
      window.useLucide = (deps) => React.useEffect(() => {
        if (window.lucide) {
          const tid = setTimeout(() => window.lucide.createIcons(), 50);
          return () => clearTimeout(tid);
        }
      }, deps);
      window.useNotify = () => ({ show: () => {} });
      window.AppBackground = () => null;
      window.copyLicenseText = () => {};
      window.activateLicenseToken = () => new Promise((resolve) => { window.__resolveActivate = resolve; });
      // پاسخ /license/activate تا لحظهٔ Release معلق می‌ماند تا حالت «در حال ارسال» دیده شود
      window.fetchAPI = (endpoint) => {
        if (String(endpoint).indexOf('/license/activate') !== -1) {
          return new Promise((resolve) => { window.__resolveActivate = resolve; });
        }
        return Promise.resolve({ ok: true, status: 200, data: { success: true } });
      };
      if (window.tailwind) window.tailwind.config = { theme: { extend: {} } };
    });
    await page.evaluate((status) => { window.__sampleStatus = status; }, SAMPLE_STATUS);
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'compiled', 'core', 'license.js') });
    await page.addScriptTag({ content: LOGIN_STAND_IN });

    await page.evaluate(() => window.__mountHarness());
    await new Promise((r) => setTimeout(r, 400)); // صبر تا Lucide آیکون‌ها را بسازد

    const gateReady = await page.evaluate(() => Boolean(document.querySelector('#root button[type="submit"]')));
    result.steps.push({ step: 'gate', visible: gateReady });
    if (!gateReady) throw new Error('دروازهٔ لایسنس رندر نشد');

    // پر کردن کلید لایسنس با setter بومی (React مقدار کنترلی را فقط این‌طور می‌گیرد)
    await page.evaluate(() => {
      const area = document.querySelector('#root textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(area, 'CLIC1.TEST.TOKEN');
      area.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // زدن دکمه → busy می‌شود (همان جایی که قبلاً می‌شکست)
    await page.evaluate(() => document.querySelector('#root button[type="submit"]').click());
    await new Promise((r) => setTimeout(r, 400));
    result.steps.push({
      step: 'busy',
      buttonStillThere: await page.evaluate(() => Boolean(document.querySelector('#root button[type="submit"]'))),
      spinner: await page.evaluate(() => Boolean(document.querySelector('#root button[type="submit"] span.animate-spin'))),
    });

    // موفقیت فعال‌سازی → دروازه برداشته و صفحهٔ ورود می‌آید
    await page.evaluate(() => {
      if (window.__resolveActivate) window.__resolveActivate({ ok: true, status: 200, data: { success: true } });
    });
    await new Promise((r) => setTimeout(r, 500));
    result.steps.push({
      step: 'after-activation',
      gateGone: await page.evaluate(() => !document.querySelector('#root textarea')),
      loginVisible: await page.evaluate(() => Boolean(document.getElementById('login-page'))),
      rootTextLength: await page.evaluate(() => (document.getElementById('root').textContent || '').trim().length),
    });
    result.removeChildFailures = await page.evaluate(() => window.__removeChildFailures || []);

    const after = result.steps.find((s) => s.step === 'after-activation');
    const busy = result.steps.find((s) => s.step === 'busy');
    result.ok = Boolean(
      busy && busy.buttonStillThere && busy.spinner
      && after && after.gateGone && after.loginVisible && after.rootTextLength > 0
      && result.removeChildFailures.length === 0
      && result.pagesErrors.length === 0,
    );
  } catch (error) {
    result.error = String(error && error.message ? error.message : error);
  } finally {
    await browser.close();
  }

  console.log(JSON.stringify(result));
  if (!result.ok) {
    console.error('ui_license_activation_flow FAILED: ' + JSON.stringify(result));
    process.exit(1);
  }
  console.log('ui_license_activation_flow OK');
})();
