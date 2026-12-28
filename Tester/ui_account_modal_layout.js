// چرا این آزمون هست (۰.۱۷۷ و ۰.۱۷۸): فقط «بودن کلاس» در سورس کافی نیست؛ باید مطمئن شویم
// همین tailwind محلی و آفلاین پروژه واقعاً مودال «حساب و لایسنس من» را ۷۰٪ عرض صفحه
// می‌کند و بخش‌های آن روی نمایشگر پهن دوستونی و روی نمایشگر باریک تک‌ستونی چیده می‌شوند.
// مودال واقعی (خروجی کامپایل‌شدهٔ license.js) با React واقعی رندر می‌شود؛ سرور لازم نیست.
// خروجی: یک خط JSON با اندازه‌گیری‌ها و سپس «ui_account_modal_layout OK».
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium').default;

const SAMPLE_USER = {
  username: 'admin',
  full_name: 'حامد سرگلی',
  role: 'admin',
  permissions: {
    entry: true, withdraw: true, inventory: true, projects: true, contacts: true,
    log: true, users: true, management: true, backup: true, server: true,
  },
};

const TRIAL_PLAN = 'آزمایشی ۲۴ ساعته';
const moduleInfo = (label) => ({ active: true, label, planLabel: TRIAL_PLAN, daysRemaining: 1 });

const SAMPLE_STATUS = {
  isTrial: true,
  licensed: false,
  trialLabel: '۲۴ ساعته',
  hardwareId: 'CS4-KX8G-FGVM-BXUM-UE6Z',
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
      window.fetchAPI = async () => ({ ok: true, status: 200, data: { success: true } });
      if (window.tailwind) window.tailwind.config = { theme: { extend: {} } };
    });
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'compiled', 'core', 'license.js') });

    await page.evaluate((user, status) => {
      ReactDOM.createRoot(document.getElementById('root')).render(
        React.createElement(window.LicenseAccountModal, {
          isOpen: true, onClose: () => {}, user, status, onActivated: () => {},
        }),
      );
    }, SAMPLE_USER, SAMPLE_STATUS);
    await page.waitForSelector('[data-account-column="info"]', { timeout: 20000 });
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
        const modal = document.querySelector('[data-account-column="info"]').closest('div[class*="rounded-[2rem]"]');
        if (!modal) throw new Error('عنصر مودال پیدا نشد');
        const purchaseColumn = document.querySelector('[data-account-column="purchase"]');
        const closeButton = purchaseColumn.querySelector(':scope > button');
        return {
          viewport: window.innerWidth,
          modal: rect(modal),
          info: rect(document.querySelector('[data-account-column="info"]')),
          purchase: rect(purchaseColumn),
          closeButton: closeButton ? rect(closeButton) : null,
        };
      });
    };

    const wide = await measure(1600, 1000);
    const narrow = await measure(500, 900);
    const wideRatio = wide.modal.width / wide.viewport;
    const narrowRatio = narrow.modal.width / narrow.viewport;
    console.log(JSON.stringify({
      wide: { ...wide, modalRatio: +wideRatio.toFixed(3) },
      narrow: { ...narrow, modalRatio: +narrowRatio.toFixed(3) },
      consoleErrors,
    }));

    // ۱) عرض مودال: ۷۰٪ روی پهن، ۹۲٪ روی باریک
    assert(Math.abs(wideRatio - 0.70) < 0.01, `عرض مودال روی نمایشگر پهن باید ۷۰٪ باشد؛ اندازه‌گیری: ${wideRatio.toFixed(3)}`);
    assert(Math.abs(narrowRatio - 0.92) < 0.01, `عرض مودال روی نمایشگر باریک باید ۹۲٪ باشد؛ اندازه‌گیری: ${narrowRatio.toFixed(3)}`);

    // ۲) روی نمایشگر پهن: دو ستون کنار هم با عرض تقریباً برابر
    assert(Math.abs(wide.info.top - wide.purchase.top) <= 8,
      `روی نمایشگر پهن دو ستون باید هم‌تراز باشند؛ اختلاف ارتفاع شروع: ${wide.info.top} و ${wide.purchase.top}`);
    assert(wide.info.right <= wide.purchase.left + 1 || wide.purchase.right <= wide.info.left + 1,
      'روی نمایشگر پهن دو ستون باید کنار هم باشند، نه روی هم');
    assert(Math.abs(wide.info.width - wide.purchase.width) <= 8,
      `عرض دو ستون باید برابر باشد: ${wide.info.width} و ${wide.purchase.width}`);
    assert(wide.info.width + wide.purchase.width < wide.modal.width,
      'دو ستون باید داخل عرض مودال جا شوند');

    // ۳) روی نمایشگر باریک: تک‌ستونی (روی هم)
    assert(Math.abs(narrow.info.left - narrow.purchase.left) <= 1,
      `روی نمایشگر باریک دو بخش باید هم‌تراز عمودی باشند: ${narrow.info.left} و ${narrow.purchase.left}`);
    assert(narrow.purchase.top > narrow.info.top + 20,
      'روی نمایشگر باریک بخش خرید باید زیر بخش حساب بیاید');

    // ۴) دکمهٔ «بستن» ته ستون خرید می‌نشیند تا دو ستون هم‌پایان دیده شوند
    assert(wide.closeButton, 'دکمهٔ بستن پیدا نشد');
    assert(Math.abs(wide.closeButton.bottom - wide.info.bottom) <= 12,
      `پایان دکمهٔ بستن باید با پایان ستون حساب هم‌تراز باشد: ${wide.closeButton.bottom} و ${wide.info.bottom}`);
    assert(narrow.closeButton.top > narrow.purchase.top,
      'روی نمایشگر باریک دکمهٔ بستن باید زیر محتوای ستون خرید باشد');

    // ۵) رندر بدون خطای جاوااسکریپت
    assert.deepStrictEqual(consoleErrors, [], `خطای جاوااسکریپت در رندر: ${consoleErrors.join(' | ')}`);

    console.log('ui_account_modal_layout OK');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error.stack || String(error));
  process.exit(1);
});
