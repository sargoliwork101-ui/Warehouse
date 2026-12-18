// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/print-preview.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
// نسخه: 0.113 — ابزار مشترک پیش‌نمایش گزارش‌ها؛ بدون وابستگی خارجی.
// تنظیمات هر کاربر (ستون‌های پنهان و عرض ستون‌ها) در سرور و به تفکیک گزارش ذخیره می‌شود.
(function () {
  'use strict';

  // توکن نشست در متای همین صفحه پویا گذاشته شده است؛ پنجره چارچوب خالی sessionStorage ندارد.
  function readToken() {
    var meta = document.querySelector('meta[name="print-auth-token"]');
    return meta ? String(meta.getAttribute('content') || '') : '';
  }
  function api(path) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    if (typeof window.fetch !== 'function') return Promise.resolve(null);
    var headers = {
      'Content-Type': 'application/json'
    };
    var token = readToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch(path, Object.assign({
      credentials: 'same-origin',
      cache: 'no-store'
    }, options, {
      headers: headers
    }));
  }
  function init() {
    // اجرای دوباره init (مثلاً رویداد تکراری) نباید نوار پیش‌نمایش دوم بسازد.
    if (window.__printPreviewStarted || document.querySelector('.preview-toolbar')) return;
    window.__printPreviewStarted = true;
    var token = readToken();
    var apiUrl = '/api/print-settings' + (token ? '?token=' + encodeURIComponent(token) : '');
    var reportName = document.body && document.body.dataset ? document.body.dataset.reportName || '' : '';
    // تنظیمات ذخیره‌شده پیش از ساخته‌شدن نوار پیش‌نمایش خوانده می‌شود تا ستون‌های
    // پنهان و عرض‌ها از همان ابتدا درست دیده شوند؛ خطای شبکه مانع ادامه کار نیست.
    var loadFailed = false;
    var load = reportName ? loadFromServer(apiUrl, reportName)["catch"](function () {
      loadFailed = true;
    }) : Promise.resolve();
    var start = function start() {
      renderPreview({
        reportName: reportName,
        apiUrl: apiUrl
      });
      if (loadFailed) setStatus('تنظیمات قبلی از سرور خوانده نشد؛ تغییرات فقط برای همین چاپ اعمال می‌شود.');
    };
    // اگر نام گزارش معلوم باشد، ساخت نوار پیش‌نمایش تا رسیدن تنظیمات ذخیره‌شده صبر می‌کند.
    if (reportName) load.then(start);else start();
  }

  // ------------------------------------------------------------------------------------------------
  // خواندن تنظیمات از سرور پیش از ساخته‌شدن نوار پیش‌نمایش؛ خطای شبکه مانع نمایش نیست.
  // ------------------------------------------------------------------------------------------------
  function loadFromServer(apiUrl, reportName) {
    return api(apiUrl).then(function (response) {
      if (!response || !response.ok) throw new Error('load failed');
      return response.json();
    }).then(function (data) {
      var all = data && _typeof(data.settings) === 'object' && data.settings ? data.settings : {};
      var report = all.reports && _typeof(all.reports) === 'object' ? all.reports[reportName] : null;
      if (!report) return;
      pending.hidden = Array.isArray(report.hidden) ? report.hidden.slice() : [];
      pending.widths = report.widths && _typeof(report.widths) === 'object' ? report.widths : {};
      pending.title = typeof all.title === 'string' ? all.title : '';
      pending.loaded = true;
    });
  }
  var pending = {
    loaded: false,
    hidden: [],
    widths: {},
    title: ''
  };
  function toPersianDigits(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'[Number(d)];
    });
  }
  function setStatus(text, bad) {
    var warning = document.querySelector('.preview-warning');
    if (!warning) return;
    warning.textContent = text || '';
    warning.classList.toggle('preview-warning-bad', !!bad);
  }
  function renderPreview(context) {
    var tables = Array.from(document.querySelectorAll('table[data-report-table], table.print-data-table')).filter(function (t) {
      return t.tHead && t.tHead.rows.length;
    });
    var style = document.createElement('style');
    style.textContent = "\n          @page{size:A4 landscape;margin:10mm}\n          @media screen{\n           body{background:white!important;margin:0!important;padding:0!important;color:#111}\n           .preview-toolbar{box-sizing:border-box;width:100%;font:13px Vazirmatn,sans-serif;direction:rtl;background:#f8fafc;border-bottom:1px solid #94a3b8;padding:8px 16px;position:sticky;top:0;z-index:10}\n           .preview-toolbar button{font:inherit;cursor:pointer;padding:6px 14px;margin:2px}\n           .preview-paper{box-sizing:border-box;width:297mm;min-height:210mm;margin:15px auto;padding:16mm 10mm 24mm;background:white;box-shadow:0 2px 14px #0003;font-family:Vazirmatn,sans-serif;color:#111}\n           .preview-paper table{width:100%;table-layout:fixed;max-width:100%}\n           .preview-paper th,.preview-paper td{padding:3px!important;font-size:9px;overflow-wrap:anywhere}\n           .column-excluded{opacity:.35;text-decoration:line-through;background:#e2e8f0!important}\n           .print-repeat-header{display:none}.print-repeat-footer{display:flex;justify-content:space-between;gap:8px;margin-top:25px;font-size:10px}\n          }\n          /* \u0631\u0646\u06AF \u0628\u0633\u06CC\u0627\u0631 \u0631\u0648\u0634\u0646 \u0641\u0642\u0637 \u062F\u0631 \u0633\u0631\u0633\u062A\u0648\u0646\u200C\u0647\u0627\u061B \u0632\u0645\u06CC\u0646\u0647 \u06AF\u0632\u0627\u0631\u0634 \u0648 \u0631\u062F\u06CC\u0641\u200C\u0647\u0627 \u0633\u0641\u06CC\u062F \u0645\u06CC\u200C\u0645\u0627\u0646\u062F. */\n          .preview-paper>h1,.preview-paper>h2,.preview-paper>.header h1,.preview-paper>.header h2,.report-page-header h1,.report-page-header h2{color:#172c30}\n          .preview-paper .project-info,.preview-paper .totals-box{background:white!important}\n          .print-data-table>thead>tr>th{background-color:#eff7f5!important;color:#172c30!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}\n          .print-data-table>tbody>tr>td{background-color:white!important;color:#172c30}\n          .print-data-table>thead>tr>th,.print-data-table>tbody>tr>td{border-color:#aabdbd!important}\n          @media screen{.print-data-table .column-excluded{background:#e2e8f0!important}}\n          .preview-warning{color:#9f1239;font-weight:bold}.preview-warning-bad{color:#7f1d1d}.preview-hidden-count{color:#334155}\n          .print-profile-title{color:#334155}\n          .preview-original-signatures{display:none}\n          table th{position:relative}table{table-layout:fixed;max-width:100%}th,td{overflow-wrap:anywhere}\n          .column-resize{position:absolute;left:-4px;top:0;bottom:0;width:9px;cursor:col-resize;touch-action:none;z-index:2}\n          .column-visibility{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;padding:2px;border:0;background:transparent;color:#1d4ed8;cursor:pointer}\n          .column-visibility svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.8}.column-visibility[aria-pressed=\"false\"]{color:#991b1b;text-decoration:none}\n          @media print{\n           .preview-toolbar,.column-resize,.column-visibility{display:none!important}\n           body,.preview-paper{padding:0!important;margin:0!important;width:auto!important;box-shadow:none!important;background:white!important;font-family:Vazirmatn,sans-serif!important}\n           .preview-original-header,.preview-original-signatures{display:none!important}\n           .print-repeat-header{display:none!important}\n           .report-print-frame{table-layout:auto!important;width:100%;border:0!important;border-collapse:collapse;margin:0!important}\n           .report-print-frame>thead{display:table-header-group}.report-print-frame>tfoot{display:table-footer-group}\n           .report-print-frame>thead>tr>th,.report-print-frame>tfoot>tr>td,.report-print-frame>tbody>tr>td{border:0!important;padding:0!important}\n           .report-print-frame>thead>tr>th{height:24mm;vertical-align:top;text-align:center;background:transparent!important}\n           .report-print-frame>tfoot>tr>td{height:18mm}\n           .report-print-frame>tbody>tr{break-inside:auto;page-break-inside:auto}.report-print-frame>tbody>tr>td{vertical-align:top}\n           .report-page-header{font:10px Vazirmatn,sans-serif;text-align:center}\n           .report-page-header h1,.report-page-header h2{font-size:16px;margin:2px 0}\n           .report-page-header .meta,.report-page-header .project-info{font-size:10px;margin:2px 0;padding:0;border:0}\n           .print-repeat-footer{display:flex;position:fixed;bottom:0;left:0;right:0;justify-content:space-between;gap:8px;font-family:Vazirmatn,sans-serif;font-size:9px}\n           thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}\n           table{max-width:100%;width:100%;table-layout:fixed}th,td{padding:3px!important;font-size:9px;overflow-wrap:anywhere}\n          }";
    document.head.appendChild(style);
    var toolbar = document.createElement('section');
    toolbar.className = 'preview-toolbar no-print';
    toolbar.innerHTML = '<strong>پیش‌نمایش چاپ</strong> <button type="button" class="preview-print">چاپ</button>' + '<button type="button" class="preview-final" aria-pressed="false">نمای نهایی چاپ</button>' + '<button type="button" class="preview-reset">بازنشانی عرض‌ها</button>' + '<button type="button" class="preview-defaults">بازگشت به تنظیمات اولیه</button>' + '<button type="button" class="print-save-profile">ذخیره پروفایل</button>' + '<button type="button" class="print-load-profile">بارگذاری پروفایل</button>' + '<span class="print-profile-title"></span>' + '<input type="file" class="print-profile-file" accept=".json,application/json" hidden>' + '<span class="preview-hidden-count" role="status"></span>' + '<span>چشم کنار هر عنوان: انتخاب چاپ؛ لبه ستون: تغییر عرض.</span><div class="preview-warning" role="status"></div>';
    var paper = document.createElement('main');
    paper.className = 'preview-paper';
    while (document.body.firstChild) paper.appendChild(document.body.firstChild);
    // نوار و برگه پس از انتقال محتوای قبلی اضافه می‌شوند تا خودشان داخل برگه نیفتند.
    document.body.append(toolbar, paper);
    var header = document.createElement('div');
    header.className = 'print-repeat-header';
    var heading = paper.querySelector(':scope > .header, :scope > h1, :scope > h2');
    if (heading) {
      header.appendChild(heading.cloneNode(true));
      heading.classList.add('preview-original-header');
    } else {
      var title = document.createElement('h2');
      title.textContent = document.title;
      header.appendChild(title);
    }
    var meta = paper.querySelector(':scope > .meta, :scope > .project-info');
    if (meta) {
      header.appendChild(meta.cloneNode(true));
      meta.classList.add('preview-original-header');
    }
    paper.appendChild(header);
    var footer = document.createElement('div');
    footer.className = 'print-repeat-footer';
    var oldSignatures = paper.querySelector('.signatures');
    if (oldSignatures) {
      footer.innerHTML = oldSignatures.innerHTML;
      oldSignatures.classList.add('preview-original-signatures');
    } else {
      footer.innerHTML = '<span>امضا یا مهر تهیه‌کننده: ....................</span><span>امضا یا مهر بررسی‌کننده: ....................</span><span>امضا یا مهر تأییدکننده: ....................</span>';
      var existing = Array.from(paper.children).find(function (x) {
        return x.tagName === 'DIV' && x.textContent.includes('امضا تحویل گیرنده');
      });
      if (existing) {
        footer.innerHTML = existing.innerHTML;
        existing.classList.add('preview-original-signatures');
      }
    }
    paper.appendChild(footer);
    var warning = toolbar.querySelector('.preview-warning');
    var hiddenCount = toolbar.querySelector('.preview-hidden-count');
    var titleLabel = toolbar.querySelector('.print-profile-title');
    var finalView = false;
    var columnStates = [];
    function applyView(hideExcluded) {
      columnStates.forEach(function (state) {
        state.col.hidden = hideExcluded && !state.visible;
        state.cells.forEach(function (cell) {
          cell.hidden = hideExcluded && !state.visible;
          cell.classList.toggle('column-excluded', !state.visible);
        });
      });
    }
    function updateHiddenCount() {
      var hidden = columnStates.filter(function (state) {
        return !state.visible;
      }).length;
      var total = columnStates.length;
      hiddenCount.textContent = hidden ? 'ستون پنهان در چاپ: ' + toPersianDigits(hidden) + ' از ' + toPersianDigits(total) : 'همه ستون‌ها چاپ می‌شوند.';
    }
    function restoreDefaults() {
      tables.forEach(function (t) {
        t.querySelectorAll('col').forEach(function (c) {
          var width = parseFloat(c.dataset.defaultWidth);
          c.style.width = (Number.isFinite(width) && width >= 2 ? width : 100 / Math.max(1, t.querySelectorAll('col').length)) + '%';
        });
      });
      columnStates.forEach(function (state) {
        state.visible = true;
        if (state.eye) state.eye.setAttribute('aria-pressed', 'true');
      });
      pending.hidden = [];
      pending.widths = {};
      pending.title = '';
      titleLabel.textContent = '';
      applyView(finalView);
      warn();
      updateHiddenCount();
    }
    function warn() {
      var tooWide = tables.some(function (t) {
        return Array.from(t.querySelectorAll('col')).reduce(function (sum, c) {
          return sum + (!c.hidden ? parseFloat(c.style.width) || 0 : 0);
        }, 0) > 100.01;
      });
      warning.classList.toggle('preview-warning-bad', !!tooWide);
      warning.textContent = tooWide ? 'مجموع عرض ستون‌ها از عرض برگه بیشتر است؛ ممکن است بخشی از جدول چاپ نشود. عرض‌ها را کم کنید.' : '';
    }
    tables.forEach(function (table) {
      table.classList.add('print-data-table');
      var headers = Array.from(table.tHead.rows[0].cells);
      if (!headers.length) return;
      var oldColgroup = table.querySelector('colgroup');
      if (oldColgroup) oldColgroup.remove();
      var group = document.createElement('colgroup');
      // وزن عرض ستون‌ها فقط برای برگه‌های شناخته‌شده؛ ۱۲ ستون برگه BOM و ۱۳ ستون برگه خرید.
      var columnWeights = {
        12: [3, 3, 6, 24, 4, 4, 5, 5, 6, 9, 9, 9],
        13: [3, 9, 8, 18, 7, 5, 5, 5, 5, 6, 6, 9, 9]
      };
      var weights = columnWeights[headers.length] || headers.map(function () {
        return 1;
      });
      var weightTotal = weights.reduce(function (a, b) {
        return a + b;
      }, 0);
      var cols = headers.map(function (_, i) {
        var col = document.createElement('col');
        col.style.width = 100 * weights[i] / weightTotal + '%';
        col.dataset.defaultWidth = col.style.width;
        group.appendChild(col);
        return col;
      });
      table.insertBefore(group, table.firstChild);
      headers.forEach(function (th, index) {
        var title = th.textContent.trim();
        th.style.width = '';
        var state = {
          col: cols[index],
          cells: Array.from(table.rows).map(function (row) {
            return row.cells[index];
          }).filter(Boolean),
          visible: true,
          title: title,
          eye: null
        };
        columnStates.push(state);
        var eye = document.createElement('button');
        eye.type = 'button';
        eye.className = 'column-visibility';
        eye.setAttribute('aria-label', 'چاپ ستون ' + title);
        eye.setAttribute('aria-pressed', 'true');
        eye.title = 'چاپ ستون ' + title;
        eye.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5 10 6.5 10 6.5-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
        eye.addEventListener('click', function () {
          state.visible = !state.visible;
          eye.setAttribute('aria-pressed', String(state.visible));
          applyView(finalView);
          warn();
          updateHiddenCount();
          saveToServer()["catch"](function () {});
        });
        state.eye = eye;
        th.appendChild(eye);
        var handle = document.createElement('span');
        handle.className = 'column-resize';
        handle.tabIndex = 0;
        handle.setAttribute('role', 'slider');
        handle.setAttribute('aria-label', 'تنظیم عرض ' + title);
        var resize = function resize(delta) {
          cols[index].style.width = Math.max(2, Math.min(100, (parseFloat(cols[index].style.width) || 0) + delta)) + '%';
          warn();
          saveToServer()["catch"](function () {});
        };
        handle.addEventListener('pointerdown', function (event) {
          event.preventDefault();
          var start = event.clientX,
            initial = parseFloat(cols[index].style.width),
            width = table.getBoundingClientRect().width;
          if (!width) return;
          function move(e) {
            cols[index].style.width = Math.max(2, Math.min(100, initial + (start - e.clientX) / width * 100)) + '%';
            warn();
          }
          function stop() {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', stop);
            saveToServer()["catch"](function () {});
          }
          window.addEventListener('pointermove', move);
          window.addEventListener('pointerup', stop);
        });
        handle.addEventListener('keydown', function (event) {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            resize(event.key === 'ArrowLeft' ? 1 : -1);
          }
        });
        th.appendChild(handle);
      });
    });

    // اعمال تنظیمات خوانده‌شده از سرور (اگر پیش از پایان بارگذاری آماده شده باشد).
    function applySavedSettings() {
      if (!pending.loaded) return;
      columnStates.forEach(function (state) {
        state.visible = pending.hidden.indexOf(state.title) === -1;
        var eye = state.eye;
        if (eye) eye.setAttribute('aria-pressed', String(state.visible));
        if (Object.prototype.hasOwnProperty.call(pending.widths, state.title)) {
          var width = parseFloat(pending.widths[state.title]);
          if (Number.isFinite(width) && width >= 2 && width <= 100) state.col.style.width = width + '%';
        }
      });
      if (pending.title) titleLabel.textContent = 'پروفایل فعال: ' + pending.title;
      applyView(finalView);
      updateHiddenCount();
      warn();
    }

    // وضعیت فعلی ستون‌ها و عرض‌ها به شکلی که هم برای سرور و هم برای فایل پروفایل معتبر است.
    function collectSettings() {
      var report = {
        hidden: [],
        widths: {}
      };
      // فقط عرض‌هایی ذخیره می‌شوند که با عرض اولیه همان ستون فرق دارند؛
      // پس «بازگشت به تنظیمات اولیه» واقعاً تنظیم سرور را خالی می‌کند.
      var defaultShare = 100 / Math.max(1, columnStates.length);
      columnStates.forEach(function (state) {
        if (!state.visible) report.hidden.push(state.title);
        var width = Math.round((parseFloat(state.col.style.width) || 0) * 100) / 100;
        var base = parseFloat(state.col.dataset.defaultWidth);
        if (!Number.isFinite(base) || base <= 0) base = defaultShare;
        if (Number.isFinite(width) && width >= 2 && width <= 100 && Math.abs(width - base) >= 0.05) {
          report.widths[state.title] = width;
        }
      });
      if (!report.hidden.length) delete report.hidden;
      if (!Object.keys(report.widths).length) delete report.widths;
      return report;
    }
    var lastSaved = '';
    // ذخیره خودکار در سرور برای همان کاربر و همان گزارش.
    function saveToServer(extra) {
      if (!context.reportName || !context.apiUrl) return Promise.resolve();
      var report = Object.assign(collectSettings(), extra && extra.report || {});
      var body = {
        reports: {}
      };
      body.reports[context.reportName] = report;
      if (pending.title) body.title = pending.title;
      var payload = JSON.stringify(body);
      if (payload === lastSaved) return Promise.resolve();
      if (!Object.keys(report).length && !pending.title) {
        // پاک‌کردن تنظیمات ذخیره‌شده همان کاربر.
        lastSaved = '{}';
        return api(context.apiUrl, {
          method: 'POST',
          body: '{}'
        }).then(function () {
          setStatus('');
        });
      }
      return api(context.apiUrl, {
        method: 'POST',
        body: payload
      }).then(function (response) {
        if (!response || !response.ok) throw new Error('save failed');
        lastSaved = payload;
        setStatus('');
        return response.json();
      });
    }
    function exportProfile() {
      var reports = {};
      reports[context.reportName || 'report'] = collectSettings();
      var profile = {
        reports: reports,
        title: pending.title || 'پروفایل ' + new Date().toLocaleDateString('fa-IR')
      };
      var blob = new Blob([JSON.stringify(profile, null, 2)], {
        type: 'application/json'
      });
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'print-profile-' + (context.reportName || 'report') + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () {
        return URL.revokeObjectURL(link.href);
      }, 1000);
      setStatus('پروفایل ذخیره شد: ' + profile.title);
      if (!pending.title) {
        pending.title = profile.title;
        titleLabel.textContent = 'پروفایل فعال: ' + profile.title;
      }
    }
    toolbar.querySelector('.preview-final').addEventListener('click', function () {
      finalView = !finalView;
      this.setAttribute('aria-pressed', String(finalView));
      this.textContent = finalView ? 'بازگشت به تنظیم ستون‌ها' : 'نمای نهایی چاپ';
      applyView(finalView);
      warn();
      // در نمای نهایی، ستون‌های پنهان واقعاً حذف می‌شوند؛ وضعیت ذخیره‌شده نباید عوض شود.
    });
    toolbar.querySelector('.preview-reset').addEventListener('click', function () {
      tables.forEach(function (t) {
        t.querySelectorAll('col').forEach(function (c) {
          var width = parseFloat(c.dataset.defaultWidth);
          c.style.width = (Number.isFinite(width) && width >= 2 ? width : 100 / Math.max(1, t.querySelectorAll('col').length)) + '%';
        });
      });
      warn();
      updateHiddenCount();
      saveToServer()["catch"](function () {});
    });
    // بازگشت کامل: هم عرض‌ها، هم ستون‌های پنهان، هم تنظیم ذخیره‌شده سرور.
    toolbar.querySelector('.preview-defaults').addEventListener('click', function () {
      restoreDefaults();
      lastSaved = '';
      saveToServer().then(function () {
        return setStatus('تنظیمات به حالت اولیه برگشت.');
      })["catch"](function () {
        return setStatus('بازگشت انجام شد؛ پاک‌کردن تنظیم ذخیره‌شده سرور ممکن نشد.', true);
      });
    });
    toolbar.querySelector('.print-save-profile').addEventListener('click', exportProfile);
    var fileInput = toolbar.querySelector('.print-profile-file');
    toolbar.querySelector('.print-load-profile').addEventListener('click', function () {
      return fileInput.click();
    });
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file || !window.PrintProfile) {
        fileInput.value = '';
        return;
      }
      window.PrintProfile.readProfileFile(file).then(function (profile) {
        var report = profile.reports && profile.reports[context.reportName];
        if (!report) throw new Error('این فایل برای گزارش فعلی تنظیمات معتبر ندارد.');
        // قبل از اعمال، همه نام‌های ستون باید در همین گزارش وجود داشته باشند.
        var known = columnStates.map(function (state) {
          return state.title;
        });
        var unknown = [].concat(report.hidden || [], Object.keys(report.widths || {})).filter(function (title) {
          return known.indexOf(title) === -1;
        });
        if (unknown.length) throw new Error('ستون‌های ناشناس در فایل: ' + unknown.slice(0, 3).join('، '));
        columnStates.forEach(function (state) {
          state.visible = (report.hidden || []).indexOf(state.title) === -1;
          var width = report.widths && report.widths[state.title];
          state.col.style.width = (Number.isFinite(width) ? width : parseFloat(state.col.dataset.defaultWidth)) + '%';
        });
        Array.from(document.querySelectorAll('.column-visibility')).forEach(function (button, index) {
          if (columnStates[index]) button.setAttribute('aria-pressed', String(columnStates[index].visible));
        });
        pending.title = profile.title || '';
        titleLabel.textContent = profile.title ? 'پروفایل فعال: ' + profile.title : '';
        pending.hidden = columnStates.filter(function (state) {
          return !state.visible;
        }).map(function (state) {
          return state.title;
        });
        applyView(finalView);
        warn();
        updateHiddenCount();
        saveToServer().then(function () {
          return setStatus('پروفایل بارگذاری شد: ' + (profile.title || file.name));
        })["catch"](function () {
          return setStatus('پروفایل اعمال شد؛ ذخیره در سرور ممکن نشد.', true);
        });
      })["catch"](function (error) {
        return setStatus(error && error.message ? error.message : 'فایل پروفایل معتبر نیست.', true);
      });
      fileInput.value = '';
    });
    applySavedSettings();
    var printFrame = null;
    window.addEventListener('beforeprint', function () {
      applyView(true);
      if (printFrame) return;
      // سربرگ جدول در هر صفحه تکرار می‌شود و جای امضا بدون مختصات منفی محفوظ می‌ماند.
      printFrame = document.createElement('table');
      printFrame.className = 'report-print-frame';
      var frameHead = printFrame.createTHead();
      var headCell = document.createElement('th');
      headCell.className = 'report-page-header';
      headCell.innerHTML = header.innerHTML;
      frameHead.insertRow().appendChild(headCell);
      var frameFoot = printFrame.createTFoot();
      frameFoot.insertRow().insertCell();
      var content = printFrame.createTBody().insertRow().insertCell();
      Array.from(paper.childNodes).forEach(function (node) {
        if (node !== header && node !== footer) content.appendChild(node);
      });
      paper.insertBefore(printFrame, header);
    });
    window.addEventListener('afterprint', function () {
      if (printFrame) {
        var content = printFrame.tBodies[0].rows[0].cells[0];
        while (content.firstChild) paper.insertBefore(content.firstChild, printFrame);
        printFrame.remove();
        printFrame = null;
      }
      applyView(finalView);
      warn();
    });
    toolbar.querySelector('.preview-print').addEventListener('click', function () {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
        return window.print();
      });
    });
  }

  // اولین جدول کامل صفحه، جدول داده همین گزارش است.
  function markReportTable() {
    Array.from(document.querySelectorAll('table')).forEach(function (table) {
      if (table.classList.contains('report-print-frame')) return;
      if (!table.tHead || !table.tHead.rows.length) return;
      table.classList.add('print-data-table');
      if (!document.querySelector('table[data-report-table]')) table.setAttribute('data-report-table', '1');
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      markReportTable();
      init();
    }, {
      once: true
    });
  } else {
    markReportTable();
    init();
  }
})();
