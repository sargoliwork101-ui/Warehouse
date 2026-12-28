// چرا این آزمون هست (۰.۱۷۷): فقط «بودن کلاس» در سورس کافی نیست؛ باید مطمئن شویم
// همین tailwind محلی و آفلاین پروژه کلاس عرض دلخواه را واقعاً می‌سازد و مودال
// «حساب و لایسنس من» روی نمایشگر پهن ۷۰٪ و روی نمایشگر باریک ۹۲٪ عرض صفحه می‌شود.
// خروجی: یک خط JSON با نسبت‌های اندازه‌گیری‌شده و سپس «ui_account_modal_width OK».
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium').default;

// کلاس‌های مودال حساب از خروجی کامپایل‌شده خوانده می‌شود تا آزمون با سورس هم‌گام بماند.
const compiled = fs.readFileSync(path.join(ROOT, 'static', 'compiled', 'core', 'license.js'), 'utf-8');
const match = compiled.match(/rounded-\[2rem\] ([^"]*?) shadow-2xl/);
assert(match, 'کلاس مودال حساب و لایسنس در license.js پیدا نشد');
const modalClass = `rounded-[2rem] ${match[1]} shadow-2xl`;
assert(modalClass.includes('w-[92vw]'), 'کلاس عرض نمایشگر باریک در مودال نیست');
assert(modalClass.includes('md:w-[70vw]'), 'کلاس عرض ۷۰٪ در مودال نیست');

const ratio = (width, viewport) => width / viewport;

(async () => {
  const browser = await puppeteer.launch({
    args: chromium.args.filter((arg) => arg !== '--disable-web-security'),
    executablePath: await chromium.executablePath(),
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 900 });
    await page.setContent('<!doctype html><html><head></head><body style="margin:0"><div id="host" style="display:flex;justify-content:center"></div></body></html>');
    await page.addScriptTag({ path: path.join(ROOT, 'static', 'libs', 'tailwind.js') });
    // مثل برنامهٔ واقعی، عنصر بعد از لود tailwind در DOM ساخته می‌شود.
    await page.evaluate((cls) => {
      const el = document.createElement('div');
      el.id = 'modal';
      el.className = cls;
      el.textContent = 'x';
      document.getElementById('host').appendChild(el);
    }, modalClass);

    const measure = async (width, height) => {
      await page.setViewport({ width, height });
      await new Promise((resolve) => setTimeout(resolve, 700));
      return page.evaluate(() => {
        const el = document.getElementById('modal');
        return { viewport: window.innerWidth, width: el.getBoundingClientRect().width };
      });
    };

    const wide = await measure(1600, 900);
    const narrow = await measure(500, 800);
    const wideRatio = ratio(wide.width, wide.viewport);
    const narrowRatio = ratio(narrow.width, narrow.viewport);
    console.log(JSON.stringify({
      wide: { ...wide, ratio: +wideRatio.toFixed(3) },
      narrow: { ...narrow, ratio: +narrowRatio.toFixed(3) },
    }));

    assert(Math.abs(wideRatio - 0.70) < 0.01, `عرض مودال روی نمایشگر پهن باید ۷۰٪ باشد؛ اندازه‌گیری: ${wideRatio.toFixed(3)}`);
    assert(Math.abs(narrowRatio - 0.92) < 0.01, `عرض مودال روی نمایشگر باریک باید ۹۲٪ باشد؛ اندازه‌گیری: ${narrowRatio.toFixed(3)}`);
    console.log('ui_account_modal_width OK');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error.stack || String(error));
  process.exit(1);
});
