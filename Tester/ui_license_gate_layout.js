// چرا این آزمون هست (۰.۱۸۱): دروازهٔ فعال‌سازی لایسنس (اولین صفحهٔ برنامه، پیش از ورود)
// مثل مودال «حساب و لایسنس من» باید ۷۰٪ عرض صفحه باشد و روی نمایشگر پهن دوستونی دیده شود.
// درخواست صاحب پروژه: «این چرا هنوز یک ستون‌ست و ۷۰ درصد عرض برنامه نیست؟» و «درستش کن و مشابه بقیه قسمت‌ها کن».
// دروازهٔ واقعی (خروجی کامپایل‌شدهٔ license.js) با React واقعی در Chromium رندر می‌شود؛ سرور لازم نیست.
// خروجی: یک خط JSON با اندازه‌گیری‌ها و سپس «ui_license_gate_layout OK».
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium').default;

const TRIAL_PLAN = 'پایان مهلت آزمایشی ۲۴ ساعته';
const moduleInfo = (label) => ({ module: label, label, active: false, planLabel: TRIAL_PLAN, daysRemaining: 0 });

const SAMPLE_STATUS = {
  isTrial: true,
  licensed: false,
  trialExpired: true,
  trialLabel: '۲۴ ساعته',
  hardwareId: 'CS4-KX8G-FGVM-BXUM-UE6Z',
  keyFingerprint: '72BF86750848732F',
  message: 'مهلت استفادهٔ آزمایشی ۲۴ ساعته به پایان رسیده است. برای ادامه، از تلفن 09126368924 استفاده و دریافت کلید لایسنس با شماره 09126368924 تماس بگیرید.',
  modules: {
    entry: moduleInfo('ورود قطعه'),
    withdraw: moduleInfo('برداشت قطعه'),
    inventory: moduleInfo('موجودی و آمار'),
    projects: moduleInfo('پروژه‌ها'),
    server: moduleInfo('تنظیمات سرور'),
  },
};

(async () => {
  const browser = await puppeteer.launch({
    args: chromium.args.filter((arg) => arg !== '--disable-web-security'),
    executablePath: await chromium.executablePath(),
    headless: true,
  });
  try {
    const page = await browser.newPage();
    const consoleErrors = [];
    page.on('pageerror', (error) => consoleErrors.push(String(error)));
    await page.setViewport({ width: 1600, height: 1000 });
    await page.setContent(
      '<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8">'
      + '<style>body{margin:0;background:#020617}</style></head><body><div id="root"></div></body></html>',
    );
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'react.production.min.js') });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'react-dom.production.min.js') });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'tailwind.js') });
    await page.evaluate(() => {
      window.useLucide = () => {};
      window.useNotify = () => ({ show: () => {} });
      window.AppBackground = () => null;
      window.copyLicenseText = () => {};
      window.activateLicenseToken = async () => ({ ok: true, status: 200, data: { success: true } });
      window.fetchAPI = async () => ({ ok: true, status: 200, data: { success: true } });
      if (window.tailwind) window.tailwind.config = { theme: { extend: {} } };
    });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'compiled', 'core', 'license.js') });

    await page.evaluate((status) => {
      ReactDOM.createRoot(document.getElementById('root')).render(
        React.createElement(window.LicenseGate, { status, onActivated: () => {} }),
      );
    }, SAMPLE_STATUS);
    await page.waitForSelector('[data-gate-column="info"]', { timeout: 20000 });
    await new Promise((resolve) => setTimeout(resolve, 900));

    const measure = async (width, height) => {
      await page.setViewport({ width, height });
      await new Promise((resolve) => setTimeout(resolve, 800));
      return page.evaluate(() => {
        const rect = (element) => {
          const box = element.getBoundingClientRect();
          return {
            left: Math.round(box.left), right: Math.round(box.right),
            top: Math.round(box.top), bottom: Math.round(box.bottom),
            width: Math.round(box.width),
          };
        };
        const card = document.querySelector('[data-testid="license-gate-card"]');
        if (!card) throw new Error('کارت دروازهٔ لایسنس پیدا نشد');
        return {
          viewport: window.innerWidth,
          card: rect(card),
          info: rect(document.querySelector('[data-gate-column="info"]')),
          activation: rect(document.querySelector('[data-gate-column="activation"]')),
        };
      });
    };

    const wide = await measure(1600, 1000);
    const narrow = await measure(500, 900);
    const wideRatio = wide.card.width / wide.viewport;
    const narrowRatio = narrow.card.width / narrow.viewport;
    console.log(JSON.stringify({
      wide: { ...wide, cardRatio: +wideRatio.toFixed(3) },
      narrow: { ...narrow, cardRatio: +narrowRatio.toFixed(3) },
      consoleErrors,
    }));

    // ۱) عرض: ۷۰٪ روی نمایشگر پهن، ۹۲٪ روی باریک (همان قاعدهٔ مودال حساب و لایسنس)
    assert(Math.abs(wideRatio - 0.70) < 0.01,
      `عرض دروازه روی نمایشگر پهن باید ۷۰٪ باشد؛ اندازه‌گیری: ${wideRatio.toFixed(3)}`);
    assert(Math.abs(narrowRatio - 0.92) < 0.01,
      `عرض دروازه روی نمایشگر باریک باید ۹۲٪ باشد؛ اندازه‌گیری: ${narrowRatio.toFixed(3)}`);

    // ۲) روی پهن: دو ستون کنار هم، هم‌تراز و هم‌عرض
    assert(Math.abs(wide.info.top - wide.activation.top) <= 8,
      `دو ستون باید هم‌تراز شروع شوند: ${wide.info.top} و ${wide.activation.top}`);
    assert(wide.info.right <= wide.activation.left + 1 || wide.activation.right <= wide.info.left + 1,
      'دو ستون باید کنار هم باشند، نه روی هم');
    assert(Math.abs(wide.info.width - wide.activation.width) <= 8,
      `عرض دو ستون باید برابر باشد: ${wide.info.width} و ${wide.activation.width}`);
    assert(wide.info.width + wide.activation.width < wide.card.width,
      'دو ستون باید داخل عرض کارت جا شوند');

    // ۳) روی باریک: تک‌ستونی (ستون فعال‌سازی زیر ستون اطلاعات)
    assert(Math.abs(narrow.info.left - narrow.activation.left) <= 1,
      `روی نمایشگر باریک باید تک‌ستونی باشد: ${narrow.info.left} و ${narrow.activation.left}`);
    assert(narrow.activation.top > narrow.info.top + 20,
      'روی نمایشگر باریک بخش فعال‌سازی باید زیر بخش وضعیت بیاید');

    // ۴) رندر بدون خطای جاوااسکریپت
    assert.deepStrictEqual(consoleErrors, [], `خطای جاوااسکریپت در رندر: ${consoleErrors.join(' | ')}`);

    console.log('ui_license_gate_layout OK');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error.stack || String(error));
  process.exit(1);
});
