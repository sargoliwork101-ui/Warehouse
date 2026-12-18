// آزمون jsdom: ذخیره خودکار تنظیمات در سرور، بازیابی پس از بازگشایی، بازگشت به پیش‌فرض
const assert = require('assert');
const fs = require('fs');
const { JSDOM } = require('jsdom');

const previewSource = fs.readFileSync('static/js/core/print-preview.js', 'utf8');
const profileSource = fs.readFileSync('static/js/core/print-profile.js', 'utf8');

function makePage(initial = {}) {
    const dom = new JSDOM(`<!doctype html><html><head><title>گزارش</title></head><body data-report-name="bom">
        <h1>گزارش BOM</h1>
        <table><thead><tr><th>نام</th><th>تعداد</th><th>محل</th></tr></thead>
        <tbody><tr><td>الف</td><td>۳</td><td>A1</td></tr></tbody></table>
        <meta name="print-auth-token" content="test-token">
    </body></html>`, { runScripts: 'outside-only', url: 'http://localhost/' });
    let stored = initial;
    const calls = [];
    dom.window.fetch = (url, options = {}) => {
        calls.push({ url: String(url), options });
        if (options.method === 'POST') {
            const body = JSON.parse(options.body || '{}');
            stored = options.body === '{}' ? null : body;
            return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, settings: stored }) });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, settings: stored }) });
    };
    dom.window.eval(profileSource);
    dom.window.eval(previewSource);
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    // ساخت نوار پیش‌نمایش پس از رسیدن تنظیمات ذخیره‌شده انجام می‌شود؛ کمی صبر می‌کنیم.
    return new Promise(resolve => setTimeout(() => resolve({ dom, calls, get stored() { return stored; } }), 20));
}

const wait = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
    const first = await makePage();
    const d = first.dom.window.document;
    assert(d.querySelector('.preview-toolbar'), 'toolbar missing');
    for (const selector of ['.print-save-profile', '.print-load-profile', '.preview-defaults', '.print-profile-file', '.preview-hidden-count'])
        assert(d.querySelector(selector), selector + ' missing');

    // توکن در همه درخواست‌ها هست (پنجره چارچوب خالی sessionStorage ندارد)
    const eye = d.querySelectorAll('th .column-visibility')[0];
    eye.click();
    await wait(10);
    assert(first.calls.length >= 1, 'no save request after hiding a column');
    assert(first.calls[0].options.headers.Authorization === 'Bearer test-token', 'token header missing');
    assert(first.calls[0].url.startsWith('/api/print-settings'), 'unexpected url ' + first.calls[0].url);
    assert(JSON.stringify(first.stored.reports.bom.hidden) === JSON.stringify(['نام']), 'hidden column not saved: ' + JSON.stringify(first.stored));

    // شمارنده ستون پنهان
    assert(d.querySelector('.preview-hidden-count').textContent.includes('۱') || d.querySelector('.preview-hidden-count').textContent.includes('1'), 'hidden count missing');

    // بازگشت به پیش‌فرض: ستون برمی‌گردد و تنظیمات سرور پاک می‌شود
    d.querySelector('.preview-defaults').click();
    await wait(10);
    assert(!d.querySelector('tbody td').classList.contains('column-excluded'), 'column did not return');
    // عرض‌ها عمداً حفظ می‌شوند؛ فقط تنظیمات ستون‌های پنهان باید پاک شود.
    const clearedBody = first.calls[first.calls.length - 1].options.body;
    assert(first.stored === null || JSON.parse(clearedBody).reports.bom.hidden === undefined, 'hidden state was not cleared: ' + clearedBody);

    // ذخیره عرض و خواندن دوباره در صفحه تازه (شبیه بازگشایی پنجره چاپ بعدی)
    const resize = d.querySelector('.column-resize');
    resize.dispatchEvent(new first.dom.window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await wait(10);
    const savedWidths = first.stored.reports.bom.widths;
    assert(savedWidths && Object.keys(savedWidths).length === 1, 'width not saved: ' + JSON.stringify(first.stored));
    const column = d.querySelector('col');
    const widthBefore = column.style.width;

    assert(widthBefore.endsWith('%'), 'width not set');
    // صفحه تازه با همان تنظیمات ذخیره‌شده: عرض قبلی باید خودکار اعمال شود.
    const second = await makePage(JSON.parse(JSON.stringify(first.stored)));
    await wait(10);
    const secondColumn = second.dom.window.document.querySelector('col');
    assert(Math.abs(parseFloat(secondColumn.style.width) - parseFloat(widthBefore)) < 0.02, 'saved width not restored: ' + secondColumn.style.width + ' vs ' + widthBefore);
    const secondTitle = second.dom.window.document.querySelector('.print-profile-title');
    assert(secondTitle, 'profile title element missing');

    // فایل پروفایل معتبر اعمال و نامعتبر رد می‌شود
    const good = JSON.stringify({ title: 'پروفایل آزمایش', reports: { bom: { hidden: ['تعداد'], widths: { 'محل': 40 } } } });
    assert.deepStrictEqual(first.dom.window.PrintProfile.validateProfile(good).title, 'پروفایل آزمایش');
    for (const bad of ['{"reports":{"bom":{"hidden":[1]}}}', '{"reports":{"bad":{}}}', '{"extra":1}', 'not-json', '{"reports":{"bom":{"widths":{"a":"x"}}}}']) {
        let threw = false;
        try { first.dom.window.PrintProfile.validateProfile(bad); } catch (_) { threw = true; }
        assert(threw, 'invalid profile accepted: ' + bad);
    }
    console.log('ok');
})().catch(error => { console.error(error.stack); process.exit(1); });
