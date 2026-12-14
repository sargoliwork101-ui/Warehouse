const assert = require('assert');
const puppeteer = require('puppeteer-core'), chromium = require('@sparticuz/chromium').default;
(async () => {
  const browser = await puppeteer.launch({args:chromium.args.filter(x => x !== '--disable-web-security'), executablePath:await chromium.executablePath(), headless:true});
  try {
    const page = await browser.newPage();
    let settingsResponse = '';
    page.on('response', async response => {
      if (response.url().endsWith('/api/admin/server-settings')) settingsResponse = await response.text();
    });
    await page.goto(process.argv[2], {waitUntil:'networkidle2', timeout:60000});
    await page.waitForSelector('input');
    const inputs = await page.$$('input');
    await inputs[0].type('admin'); await inputs[1].type('admin');
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('ورود')).click());
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'تنظیمات سرور'), {timeout:30000});
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'تنظیمات سرور').click());
    await page.waitForFunction(() => [...document.querySelectorAll('input')].some(i => i.placeholder.includes('محیط سرور')), {timeout:30000});
    const field = await page.$eval('input[placeholder*="محیط سرور"]', el => ({value:el.value, disabled:el.disabled}));
    assert.strictEqual(field.value, ''); assert.strictEqual(field.disabled, true);
    assert(settingsResponse && !settingsResponse.includes('legacy-test-secret') && !settingsResponse.includes('environment-test-secret'));
    assert(!(await page.content()).includes('legacy-test-secret'));
    console.log('secure settings UI: ok');
  } finally { await browser.close(); }
})().catch(error => {console.error(error.stack); process.exit(1);});
