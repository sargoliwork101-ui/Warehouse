// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/receipts-print.js
"use strict";

// نسخه: 0.113 — ساخت برگه ورود از اطلاعات ثبت‌شده سرور
(function () {
  var esc = function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c];
    });
  };
  // توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
  var authMeta = function authMeta() {
    var token = typeof getAuthToken === 'function' ? getAuthToken() : '';
    return token ? "<meta name=\"print-auth-token\" content=\"".concat(token, "\">") : '';
  };
  window.buildEntryReceiptHtml = function (receipt) {
    var rows = receipt.items.map(function (p, i) {
      return "<tr><td>".concat(i + 1, "</td><td>").concat(esc(p.part_code || 'ثبت نشده'), "</td><td>").concat(esc(p.val), "</td><td>").concat(esc(p["package"]), "</td><td>").concat(esc([p.type, p.watt, p.tolerance, p.tech].filter(Boolean).join(' | ')), "</td><td>").concat(esc(p.storage_location || 'ثبت نشده'), "</td><td>").concat(esc(p.qty), "</td></tr>");
    }).join('');
    var heading = receipt.draft ? 'پیش‌نویس ـ ثبت نشده' : 'حواله ورود به انبار';
    var meta = receipt.draft ? "<span>\u062A\u0647\u06CC\u0647\u200C\u06A9\u0646\u0646\u062F\u0647: ".concat(esc(receipt.username), "</span><span>\u0627\u06CC\u0646 \u0628\u0631\u06AF\u0647 \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0648 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0646\u062F.</span>") : "<span>\u0634\u0645\u0627\u0631\u0647 \u0628\u0631\u06AF\u0647: ".concat(esc(receipt.id), "</span><span>\u062B\u0628\u062A\u200C\u06A9\u0646\u0646\u062F\u0647: ").concat(esc(receipt.username), "</span><span>\u062A\u0627\u0631\u06CC\u062E \u062B\u0628\u062A: ").concat(esc(receipt.timestamp), "</span>");
    return "<!doctype html><html lang=\"fa\" dir=\"rtl\"><head><meta charset=\"utf-8\"><title>\u062D\u0648\u0627\u0644\u0647 \u0648\u0631\u0648\u062F \u0627\u0646\u0628\u0627\u0631</title><style>\n        @font-face{font-family:Vazirmatn;src:url('/static/fonts/Vazirmatn-Regular.ttf')}body{font-family:Vazirmatn,sans-serif;color:#000;background:#fff;padding:20px}.header{text-align:center;border-bottom:2px solid #000}.meta{display:flex;justify-content:space-between;gap:8px;font-size:11px;margin:12px 0;flex-wrap:wrap}table{border-collapse:collapse;width:100%;font-size:11px}th,td{border:1px solid #555;padding:6px;text-align:center}th{background:#f2f2f2}.signatures{display:flex;justify-content:space-around;margin-top:40px;font-size:11px}thead{display:table-header-group}tr{break-inside:avoid}@media print{body{padding:0}}\n        </style></head><body data-report-name=\"entry\"><div class=\"header\"><h2>".concat(heading, "</h2></div><div class=\"meta\">").concat(meta, "</div><table><thead><tr><th>\u0631\u062F\u06CC\u0641</th><th>\u06A9\u062F \u0642\u0637\u0639\u0647</th><th>\u0646\u0627\u0645 \u0642\u0637\u0639\u0647</th><th>\u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC</th><th>\u0645\u0634\u062E\u0635\u0627\u062A</th><th>\u0622\u062F\u0631\u0633 \u0627\u0646\u0628\u0627\u0631</th><th>\u062A\u0639\u062F\u0627\u062F \u0648\u0631\u0648\u062F\u06CC</th></tr></thead><tbody>").concat(rows, "</tbody></table><div class=\"signatures\"><span>\u0627\u0645\u0636\u0627\u06CC \u062A\u062D\u0648\u06CC\u0644\u200C\u062F\u0647\u0646\u062F\u0647: ...............</span><span>\u0627\u0645\u0636\u0627\u06CC \u0627\u0646\u0628\u0627\u0631\u062F\u0627\u0631: ...............</span></div>").concat(authMeta(), "<script src=\"/static/js/core/print-profile.js\"></script><script src=\"/static/js/core/print-preview.js\"></script></body></html>");
  };
  window.writeEntryReceiptWindow = function (win, receipt) {
    win.addEventListener('load', function () {
      var ready = win.document.fonts ? win.document.fonts.ready : Promise.resolve();
      ready.then(function () {
        try {
          win.focus();
          win.print();
        } catch (_) {}
      });
    }, {
      once: true
    });
    win.document.open();
    win.document.write(window.buildEntryReceiptHtml(receipt));
    win.document.close();
  };
  window.openEntryReceiptPrint = function (receipt) {
    var win = window.open('', '_blank');
    if (!win) return false;
    window.writeEntryReceiptWindow(win, receipt);
    return true;
  };
})();
