// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/projects/print.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
// ====================================================================================================
// نسخه: 0.113
// فایل: projects/print.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// سازندهٔ HTML برگهٔ چاپ BOM که از «projects/logic.js» جدا شد تا آن فایل کوتاه‌تر شود.
// یک تابع خالص است: داده می‌گیرد و یک رشتهٔ HTML کامل برمی‌گرداند.
// ۰.۸۷: ستون‌های موجودی فعلی، وضعیت تامین و جمع ارزش ردیف به برگه BOM اضافه شدند؛
// مقدارها فقط از همان پاسخ /projects/<id>/details خوانده می‌شوند و هیچ درخواست تازه‌ای ساخته نمی‌شود.
// ====================================================================================================

// توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
window.printAuthMeta = function () {
  var token = typeof getAuthToken === 'function' ? getAuthToken() : '';
  return token ? "<meta name=\"print-auth-token\" content=\"".concat(token, "\">") : '';
};
window.buildBOMPrintHtml = function (_ref) {
  var bomItems = _ref.bomItems,
    productionCount = _ref.productionCount,
    activeProject = _ref.activeProject,
    liveUsdRate = _ref.liveUsdRate,
    totals = _ref.totals;
  var authHeader = window.printAuthMeta();
  var purchaseList = bomItems.filter(function (item) {
    return (item.inventory_qty || 0) < item.required_qty * productionCount;
  });
  var htmlContent = "\n                <html dir=\"rtl\">\n                <head>\n                    <title>H&Y BOM - ".concat(activeProject === null || activeProject === void 0 ? void 0 : activeProject.name, "</title>\n                    <style>\n                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }\n                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }\n\n                        body { font-family: 'Vazirmatn', sans-serif; padding: 30px; color: #000; font-size: 12px; }\n                        .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }\n                        .header h1 { margin: 0; font-size: 24px; }\n                        .project-info { display: flex; justify-content: space-between; margin-bottom: 15px; background: #eee; padding: 12px; border: 1px solid #333; font-weight: bold; }\n                        table { width: 100%; border-collapse: collapse; margin-top: 10px; }\n                        th, td { border: 1px solid #000; padding: 6px; text-align: center; }\n                        th { background-color: #ddd; }\n                        .specs { font-size: 9px; color: #333; display: block; margin-top: 2px; }\n                        .footer { margin-top: 30px; display: flex; justify-content: flex-start; }\n                        .totals-box { width: 400px; background: #f9f9f9; padding: 15px; border: 2px solid #000; }\n                        .totals-row { display: flex; justify-content: space-between; margin-bottom: 5px; }\n                        .final-price { font-size: 15px; font-weight: bold; border-top: 1px solid #000; padding-top: 8px; margin-top: 8px; }\n                        .check-box { width: 16px; height: 16px; border: 1px solid #000; display: inline-block; }\n                        .purchase-title { color: #d32f2f; border-right: 5px solid #d32f2f; padding-right: 10px; margin-top: 30px; font-size: 16px; font-weight: bold; }\n                    </style>\n                </head>\n                <body data-report-name=\"bom\">\n                    <div class=\"header\">\n                        <h1>\u0644\u06CC\u0633\u062A \u0642\u0637\u0639\u0627\u062A \u067E\u0631\u0648\u0698\u0647 (BOM)</h1>\n                        <div style=\"font-weight: bold;\">\u0633\u06CC\u0633\u062A\u0645 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0647\u0648\u0634\u0645\u0646\u062F \u0627\u0646\u0628\u0627\u0631 H&Y</div>\n                    </div>\n                \n                    <div class=\"project-info\">\n                        <span>\u067E\u0631\u0648\u0698\u0647: ").concat(activeProject === null || activeProject === void 0 ? void 0 : activeProject.name, "</span>\n                        <span>\u062A\u0627\u0631\u06CC\u062E: ").concat(toShamsi ? toShamsi(new Date().toISOString()) : new Date().toLocaleDateString('fa-IR'), "</span>\n                        <span>\u062A\u0639\u062F\u0627\u062F \u0648\u0627\u062D\u062F \u062A\u0648\u0644\u06CC\u062F: ").concat(productionCount, " \u0648\u0627\u062D\u062F</span>\n                    </div>\n\n                    <table>\n                        <thead>\n                            <tr>\n                                <th style=\"width: 40px;\">\u0628\u0631\u062F\u0627\u0634\u062A</th>\n                                <th style=\"width: 30px;\">\u0631\u062F\u06CC\u0641</th>\n                                <th style=\"width: 80px;\">\u06A9\u062F \u0627\u0646\u0628\u0627\u0631</th>\n                                <th>\u0646\u0627\u0645 \u0648 \u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC \u06A9\u0627\u0645\u0644</th>\n                                <th style=\"width: 40px;\">\u0648\u0627\u062D\u062F</th>\n                                <th style=\"width: 40px;\">\u062A\u0639\u062F\u0627\u062F</th>\n                                <th style=\"width: 50px;\">\u0646\u06CC\u0627\u0632 \u06A9\u0644</th>\n                                <th style=\"width: 55px;\">\u0645\u0648\u062C\u0648\u062F\u06CC \u0641\u0639\u0644\u06CC</th>\n                                <th style=\"width: 70px;\">\u0648\u0636\u0639\u06CC\u062A</th>\n                                <th style=\"width: 90px;\">\u0645\u062D\u0644 \u0627\u0646\u0628\u0627\u0631</th>\n                                <th style=\"width: 90px;\">\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F ($)</th>\n                                <th style=\"width: 85px;\">\u062C\u0645\u0639 \u0627\u0631\u0632\u0634 \u0631\u062F\u06CC\u0641 ($)</th>\n                            </tr>\n                        </thead>\n                        <tbody>\n                            ").concat(bomItems.map(function (item, idx) {
    var unitUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
    var totalNeeded = item.required_qty * productionCount;
    var specs = [item["package"], item.watt, item.tolerance, item.tech].filter(Boolean).join(' | ');
    // موجودی همان لحظه باز شدن پروژه است؛ ستون تازه هیچ درخواست یا محاسبه سروری ندارد.
    var inStock = Number(item.inventory_qty || 0);
    var shortage = Math.max(0, totalNeeded - inStock);
    var statusText = shortage > 0 ? "\u06A9\u0633\u0631\u06CC (".concat(shortage, ")") : 'کافی';
    var statusStyle = shortage > 0 ? 'font-weight: bold; color: #d32f2f;' : 'font-weight: bold; color: #1b5e20;';
    var rowValueUSD = Number.isFinite(unitUSD) ? unitUSD * totalNeeded : 0;
    return "\n                                    <tr>\n                                        <td><div class=\"check-box\"></div></td>\n                                        <td>".concat(idx + 1, "</td>\n                                        <td style=\"font-family: 'Vazirmatn', sans-serif;\">").concat(item.part_code, "</td>\n                                        <td style=\"text-align: right;\">\n                                            <strong>").concat(item.val, "</strong>\n                                            <span class=\"specs\">").concat(specs, "</span>\n                                        </td>\n                                        <td>").concat(item.unit || 'عدد', "</td>\n                                        <td>").concat(item.required_qty, "</td>\n                                        <td style=\"font-weight: bold;\">").concat(totalNeeded, "</td>\n                                        <td>").concat(inStock, "</td>\n                                        <td style=\"").concat(statusStyle, "\">").concat(statusText, "</td>\n                                        <td style=\"font-size: 10px; font-weight: bold;\">").concat(item.storage_location || '-', "</td>\n                                        <td style=\"font-family: 'Vazirmatn', sans-serif;\">").concat(unitUSD.toFixed(6), "</td>\n                                        <td style=\"font-family: 'Vazirmatn', sans-serif;\">").concat(rowValueUSD.toFixed(6), "</td>\n                                    </tr>\n                                ");
  }).join(''), "\n                        </tbody>\n                    </table>\n\n                    ").concat(purchaseList.length > 0 ? "\n                        <div class=\"purchase-title\">\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F \u0642\u0637\u0639\u0627\u062A \u06A9\u0633\u0631\u06CC (\u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0627\u0645\u06CC\u0646)</div>\n                        <table>\n                            <thead>\n                                <tr>\n                                    <th style=\"width: 30px;\">\u0631\u062F\u06CC\u0641</th>\n                                    <th>\u0646\u0627\u0645 \u0642\u0637\u0639\u0647 \u0648 \u067E\u06A9\u06CC\u062C</th>\n                                    <th>\u06A9\u062F \u0627\u0646\u0628\u0627\u0631</th>\n                                    <th>\u0645\u0648\u062C\u0648\u062F\u06CC \u0641\u0639\u0644\u06CC</th>\n                                    <th>\u0646\u06CC\u0627\u0632 \u06A9\u0644</th>\n                                    <th style=\"color: #d32f2f;\">\u06A9\u0633\u0631\u06CC \u062E\u0631\u06CC\u062F</th>\n                                </tr>\n                            </thead>\n                            <tbody>\n                                ".concat(purchaseList.map(function (item, idx) {
    return "\n                                    <tr>\n                                        <td>".concat(idx + 1, "</td>\n                                        <td style=\"text-align: right;\"><strong>").concat(item.val, "</strong> (").concat(item["package"], ")</td>\n                                        <td>").concat(item.part_code, "</td>\n                                        <td>").concat(item.inventory_qty || 0, "</td>\n                                        <td>").concat(item.required_qty * productionCount, "</td>\n                                        <td style=\"font-weight: bold; color: #d32f2f;\">").concat(item.required_qty * productionCount - (item.inventory_qty || 0), "</td>\n                                    </tr>\n                                ");
  }).join(''), "\n                            </tbody>\n                        </table>\n                    ") : '', "\n\n                    <div class=\"footer\">\n                        <div class=\"totals-box\">\n                            <div class=\"totals-row\"><span>\u062A\u0646\u0648\u0639 \u0642\u0637\u0639\u0627\u062A:</span> <span>").concat(totals.variety, " \u0631\u062F\u06CC\u0641</span></div>\n                            <div class=\"totals-row\"><span>\u0647\u0632\u06CC\u0646\u0647 \u062F\u0644\u0627\u0631\u06CC \u0642\u0637\u0639\u0627\u062A ($):</span> <span>").concat(totals.usdBatch.toFixed(6), "</span></div>\n                            <div class=\"totals-row\"><span>\u06A9\u0644 \u0647\u0632\u06CC\u0646\u0647 \u0627\u0631\u0632\u06CC ($):</span> <span>").concat(totals.totalProductionUSD.toFixed(6), "</span></div>\n                            <div class=\"totals-row\"><span>\u0646\u0631\u062E \u062F\u0644\u0627\u0631 (\u0631\u0648\u0632):</span> <span>").concat(liveUsdRate.toLocaleString(), " \u062A\u0648\u0645\u0627\u0646</span></div>\n                            <div class=\"final-price totals-row\">\n                                <span>\u0642\u06CC\u0645\u062A \u0646\u0647\u0627\u06CC\u06CC \u06A9\u0644 \u067E\u0627\u0631\u062A:</span> \n                                <span>").concat(Math.round(totals.totalProductionToman).toLocaleString(), " \u062A\u0648\u0645\u0627\u0646</span>\n                            </div>\n                        </div>\n                    </div>\n                    ").concat(authHeader, "\n                    <script src=\"/static/js/core/print-profile.js\"></script>\n                    <script src=\"/static/js/core/print-preview.js\"></script>\n                </body>\n                </html>\n            ");
  return htmlContent;
};

// برگه مستقل خرید از آخرین پاسخ کسری سرور؛ هیچ نرخ یا موجودی جدیدی تولید نمی‌کند.
window.buildShortagePrintHtml = function (_ref2) {
  var items = _ref2.items,
    projectName = _ref2.projectName,
    count = _ref2.count,
    checkedAt = _ref2.checkedAt,
    _ref2$finalQuantities = _ref2.finalQuantities,
    finalQuantities = _ref2$finalQuantities === void 0 ? {} : _ref2$finalQuantities,
    liveUsdRate = _ref2.liveUsdRate;
  var authHeader = window.printAuthMeta();
  var escape = function escape(value) {
    return String(value == null || value === '' ? '—' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  var checked = Number(checkedAt) > 0 ? new Date(Number(checkedAt) * 1000).toLocaleString('fa-IR') : 'نامشخص';
  var rows = items.map(function (item, index) {
    var specs = [item["package"], item.watt, item.tolerance, item.tech].filter(Boolean).join(' | ');
    var suggested = Math.ceil(Number(item.missing) * 11 / 10);
    var price = Number(item.last_purchase_price),
      oldRate = Number(item.last_purchase_usd_rate),
      rate = Number(liveUsdRate);
    var validPurchase = Number.isFinite(price) && price > 0 && Number.isFinite(oldRate) && oldRate > 0;
    var dollars = validPurchase ? price / oldRate : null;
    var usdText = dollars !== null && Number.isFinite(dollars) ? dollars.toFixed(6) : 'نامشخص';
    var tomanText = dollars !== null && Number.isFinite(rate) && rate > 0 && Number.isFinite(dollars * rate) ? Math.round(dollars * rate).toLocaleString('en-US') : 'نامشخص';
    var raw = finalQuantities[item.id];
    var _final = raw != null && /^\d+$/.test(String(raw)) && Number(raw) <= 2147483647 ? String(raw) : '';
    return "<tr><td>".concat(index + 1, "</td><td>").concat(escape(item.part_code), "</td><td>").concat(escape(item.val), "</td><td>").concat(escape(specs), "</td>\n          <td>").concat(escape(item.vendor_name), "</td><td>").concat(escape(item.location), "</td><td>").concat(escape(item.required), "</td><td>").concat(escape(item.in_stock), "</td>\n          <td>").concat(escape(item.missing), "</td><td>").concat(escape(suggested), "</td><td>").concat(_final === '' ? '' : escape(_final), "</td><td>").concat(escape(usdText), "</td><td>").concat(escape(tomanText), "</td></tr>");
  }).join('');
  return "<!doctype html><html lang=\"fa\" dir=\"rtl\"><head><meta charset=\"utf-8\"><title>\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F \u06A9\u0633\u0631\u06CC \u067E\u0631\u0648\u0698\u0647</title>\n      <style>\n                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }\n                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }\n                    @page { size: A4 landscape; margin: 10mm; } body { font-family: 'Vazirmatn', sans-serif; color:#111; font-size:10px; }\n      h1 { font-size:18px; text-align:center; } .meta { display:flex; justify-content:space-between; gap:12px; margin:12px 0; }\n      table { width:100%; border-collapse:collapse; table-layout:auto; } th,td { border:1px solid #444; padding:5px; text-align:center; overflow-wrap:anywhere; }\n      th { background:#eee; } tr { break-inside:avoid; } thead { display:table-header-group; } .note { margin-top:12px; } .signatures { display:flex; justify-content:space-between; gap:12px; margin-top:35px; break-inside:avoid; }</style></head>\n      <body data-report-name=\"purchase\"><h1>\u0644\u06CC\u0633\u062A \u062E\u0631\u06CC\u062F \u0642\u0637\u0639\u0627\u062A \u06A9\u0633\u0631\u06CC \u067E\u0631\u0648\u0698\u0647</h1><div class=\"meta\"><span>\u067E\u0631\u0648\u0698\u0647: ".concat(escape(projectName), "</span><span>\u062A\u0639\u062F\u0627\u062F \u062A\u0648\u0644\u06CC\u062F: ").concat(escape(count), "</span><span>\u0632\u0645\u0627\u0646 \u0628\u0631\u0631\u0633\u06CC \u0645\u0648\u062C\u0648\u062F\u06CC: ").concat(escape(checked), "</span></div>\n      <table><thead><tr><th>\u0631\u062F\u06CC\u0641</th><th>\u06A9\u062F \u0642\u0637\u0639\u0647</th><th>\u0646\u0627\u0645</th><th>\u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC</th><th>\u0641\u0631\u0648\u0634\u0646\u062F\u0647</th><th>\u0645\u062D\u0644 \u0627\u0646\u0628\u0627\u0631</th><th>\u0646\u06CC\u0627\u0632 \u06A9\u0644</th><th>\u0645\u0648\u062C\u0648\u062F\u06CC</th><th>\u062A\u0639\u062F\u0627\u062F \u062E\u0631\u06CC\u062F</th><th>\u0628\u0627 \u06F1\u06F0\u066A \u0628\u06CC\u0634\u062A\u0631</th><th>\u062A\u0639\u062F\u0627\u062F \u0646\u0647\u0627\u06CC\u06CC</th><th>\u0642\u06CC\u0645\u062A \u0648\u0627\u062D\u062F \u0622\u062E\u0631\u06CC\u0646 \u062E\u0631\u06CC\u062F (\u062F\u0644\u0627\u0631)</th><th>\u0645\u0639\u0627\u062F\u0644 \u0648\u0627\u062D\u062F \u0628\u0627 \u0646\u0631\u062E \u062F\u0644\u0627\u0631 \u0641\u0639\u0644\u06CC (\u062A\u0648\u0645\u0627\u0646)</th></tr></thead><tbody>").concat(rows, "</tbody></table>\n      <p class=\"note\">\u0646\u0631\u062E \u062F\u0644\u0627\u0631 \u0645\u0628\u0646\u0627\u06CC \u0645\u062D\u0627\u0633\u0628\u0647: ").concat(Number.isFinite(Number(liveUsdRate)) && Number(liveUsdRate) > 0 ? escape(Number(liveUsdRate).toLocaleString('en-US')) + ' تومان' : 'نامشخص', "\u061B \u0642\u06CC\u0645\u062A\u200C\u0647\u0627 \u0628\u0631\u0627\u06CC \u06CC\u06A9 \u0639\u062F\u062F \u0642\u0637\u0639\u0647 \u0647\u0633\u062A\u0646\u062F \u0648 \u0645\u0639\u0627\u062F\u0644 \u062A\u0648\u0645\u0627\u0646\u06CC \u0642\u06CC\u0645\u062A \u0642\u0637\u0639\u06CC \u062E\u0631\u06CC\u062F \u0646\u06CC\u0633\u062A.</p>\n      <p class=\"note\">\u0645\u0648\u062C\u0648\u062F\u06CC \u0645\u0631\u0628\u0648\u0637 \u0628\u0647 \u0632\u0645\u0627\u0646 \u0628\u0631\u0631\u0633\u06CC \u0627\u0633\u062A \u0648 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0631\u062F\u0647 \u0628\u0627\u0634\u062F. \u062A\u0639\u062F\u0627\u062F \u0646\u0647\u0627\u06CC\u06CC \u062E\u0627\u0644\u06CC \u06CC\u0639\u0646\u06CC \u0647\u0646\u0648\u0632 \u062A\u0639\u06CC\u06CC\u0646 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.</p>\n      <div class=\"signatures\"><div>\u0627\u0645\u0636\u0627 \u06CC\u0627 \u0645\u0647\u0631 \u0645\u0633\u0626\u0648\u0644 \u062E\u0631\u06CC\u062F: ........................</div><div>\u0627\u0645\u0636\u0627 \u06CC\u0627 \u0645\u0647\u0631 \u062A\u0623\u06CC\u06CC\u062F \u0627\u0646\u0628\u0627\u0631: ........................</div><div>\u0627\u0645\u0636\u0627 \u06CC\u0627 \u0645\u0647\u0631 \u062A\u0623\u06CC\u06CC\u062F \u0645\u062F\u06CC\u0631: ........................</div></div>\n      ").concat(authHeader, "<script src=\"/static/js/core/print-profile.js\"></script><script src=\"/static/js/core/print-preview.js\"></script></body></html>");
};

// ورود نهایی فقط در حافظه پنجره خرید است؛ null یعنی ورودی نامعتبر.
window.normalizePurchaseQuantity = function (value) {
  var normalized = String(value).replace(/[۰-۹]/g, function (c) {
    return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c);
  }).replace(/[٠-٩]/g, function (c) {
    return '٠١٢٣٤٥٦٧٨٩'.indexOf(c);
  });
  return !normalized || /^\d+$/.test(normalized) && Number.isSafeInteger(Number(normalized)) && Number(normalized) <= 2147483647 ? normalized : null;
};
window.openShortagePrint = function (data) {
  var html = window.buildShortagePrintHtml(data);
  var popup = window.open('', '_blank');
  if (!popup) throw new Error('print window blocked');
  popup.document.write(html);
  popup.document.close();
};

// استخراج همان ردیف‌های چاپ برای فایل اکسل؛ اطلاعات در حافظه باقی می‌ماند.
window.downloadPurchaseXlsx = /*#__PURE__*/function () {
  var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(_ref3) {
    var items, info, finalQuantities, liveUsdRate, apiUrl, token, html, doc, table, rows, numericColumns, _iterator, _step, row, response, url, link, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          items = _ref3.items, info = _ref3.info, finalQuantities = _ref3.finalQuantities, liveUsdRate = _ref3.liveUsdRate, apiUrl = _ref3.apiUrl, token = _ref3.token;
          html = window.buildShortagePrintHtml(_objectSpread(_objectSpread({
            items: items
          }, info), {}, {
            finalQuantities: finalQuantities,
            liveUsdRate: liveUsdRate
          }));
          doc = new DOMParser().parseFromString(html, 'text/html');
          table = doc.querySelector('table');
          rows = [['لیست خرید قطعات کسری پروژه'], ['پروژه', info.projectName || '', 'تعداد تولید', info.count, 'زمان بررسی', info.checkedAt > 0 ? new Date(info.checkedAt * 1000).toLocaleString('fa-IR') : 'نامشخص'], ['نرخ دلار مبنای محاسبه (تومان)', Number(liveUsdRate) > 0 ? Number(liveUsdRate) : 'نامشخص'], Array.from(table.tHead.rows[0].cells, function (cell) {
            return cell.textContent.trim();
          })];
          numericColumns = new Set([0, 6, 7, 8, 9, 10, 11, 12]);
          _iterator = _createForOfIteratorHelper(table.tBodies[0].rows);
          try {
            for (_iterator.s(); !(_step = _iterator.n()).done;) {
              row = _step.value;
              rows.push(Array.from(row.cells, function (cell, i) {
                var text = cell.textContent.trim();
                if (text === '') return null;
                var number = Number(text.replace(/,/g, ''));
                return numericColumns.has(i) && Number.isFinite(number) ? number : text;
              }));
            }
          } catch (err) {
            _iterator.e(err);
          } finally {
            _iterator.f();
          }
          _context.n = 1;
          return fetch("".concat(apiUrl, "/projects/purchase-xlsx"), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': "Bearer ".concat(token)
            },
            body: JSON.stringify({
              rows: rows
            })
          });
        case 1:
          response = _context.v;
          if (response.ok) {
            _context.n = 2;
            break;
          }
          throw new Error('export failed');
        case 2:
          _t = URL;
          _context.n = 3;
          return response.blob();
        case 3:
          url = _t.createObjectURL.call(_t, _context.v);
          link = document.createElement('a');
          link.href = url;
          link.download = 'purchase-list.xlsx';
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(function () {
            return URL.revokeObjectURL(url);
          }, 1000);
        case 4:
          return _context.a(2);
      }
    }, _callee);
  }));
  return function (_x) {
    return _ref4.apply(this, arguments);
  };
}();
