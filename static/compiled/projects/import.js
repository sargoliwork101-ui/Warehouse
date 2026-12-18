// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/projects/import.js
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
// ====================================================================================================
// نسخه: 0.113
// فایل: projects/import.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// دکمه و مودال «ورود BOM» (از نسخهٔ ۰.۱۱۱): خواندن فایل CSV خروجی آلتیوم، تطبیق با
// انبار از روی «کد انبار» (ترتیب ستون‌ها و ردیف‌ها مهم نیست) و ساخت پروژه با APIهای فعلی.
// این فایل مستقل است: هم پارسر خالص را دارد و هم کامپوننت دکمه+مودال با state خودش.
// ====================================================================================================

// ----------------------------------------------------------------------------------------------------
// پارسر خالص (بدون React) — ستون‌ها از روی نام هدر پیدا می‌شوند
// ----------------------------------------------------------------------------------------------------
var bomNormalizeHeader = function bomNormalizeHeader(value) {
  return String(value == null ? '' : value).trim().toLowerCase().replace(/\u200c|\u200d/g, ' ').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
};

// پارس CSV با پشتیبانی از نقل‌قول (برای خروجی OutJob آلتیوم)
var parseBomCsv = function parseBomCsv(text) {
  var src = String(text || '').replace(/^\uFEFF/, '');
  if (!src.trim()) return {
    error: 'فایل خالی است.'
  };
  var firstLine = src.split(/\r?\n/, 1)[0] || '';
  var delimiter = firstLine.split('\t').length > firstLine.split(',').length ? '\t' : firstLine.split(';').length > firstLine.split(',').length ? ';' : ',';
  var table = [];
  var row = [],
    field = '',
    inQuotes = false;
  for (var i = 0; i < src.length; i++) {
    var ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      table.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    table.push(row);
  }
  var headerIdx = table.findIndex(function (r) {
    return r.some(function (c) {
      return bomNormalizeHeader(c).includes('کد انبار');
    });
  });
  if (headerIdx < 0) return {
    error: 'ستون «کد انبار» در فایل پیدا نشد. در آلتیوم این ستون را به خروجی اضافه کنید.'
  };
  var header = table[headerIdx].map(bomNormalizeHeader);
  var codeCol = header.findIndex(function (h) {
    return h.includes('کد انبار');
  });
  var qtyCol = header.findIndex(function (h) {
    return h === 'quantity' || h === 'تعداد' || h === 'qty';
  });
  if (qtyCol < 0) return {
    error: 'ستون تعداد (Quantity) در فایل پیدا نشد.'
  };
  var dsgCol = header.findIndex(function (h) {
    return h === 'designator';
  });
  var noteCol = header.findIndex(function (h) {
    return h === 'comment' || h === 'value' || h === 'description';
  });
  var rows = [];
  for (var r = headerIdx + 1; r < table.length; r++) {
    var line = table[r] || [];
    if (!line.some(function (c) {
      return String(c || '').trim();
    })) continue;
    var code = String(line[codeCol] == null ? '' : line[codeCol]).trim();
    var qty = parseFloat(String(line[qtyCol] == null ? '' : line[qtyCol]).replace(/[^\d.]/g, ''));
    rows.push({
      code: code,
      qty: isFinite(qty) && qty > 0 ? qty : 0,
      dsg: dsgCol >= 0 ? String(line[dsgCol] == null ? '' : line[dsgCol]).trim() : '',
      note: noteCol >= 0 ? String(line[noteCol] == null ? '' : line[noteCol]).trim() : ''
    });
  }
  if (!rows.length) return {
    error: 'هیچ ردیفی در فایل پیدا نشد.'
  };
  return {
    rows: rows
  };
};

// جمع تعدادهای تکراریِ یک کد انبار در یک ردیف (کد بدون حساسیت به حروف)
var mergeBomRows = function mergeBomRows(rows) {
  var merged = [];
  var byCode = new Map();
  (rows || []).forEach(function (r) {
    if (!r.code) {
      merged.push(_objectSpread({}, r));
      return;
    }
    var key = r.code.toUpperCase();
    var found = byCode.get(key);
    if (found) {
      found.qty += r.qty || 0;
      if (r.dsg) found.dsg = found.dsg ? found.dsg + ', ' + r.dsg : r.dsg;
      if (!found.note && r.note) found.note = r.note;
    } else {
      var item = {
        code: r.code,
        qty: r.qty || 0,
        dsg: r.dsg || '',
        note: r.note || ''
      };
      byCode.set(key, item);
      merged.push(item);
    }
  });
  return merged;
};

// ----------------------------------------------------------------------------------------------------
// کامپوننت «ورود BOM»: دکمهٔ کنار «پروژه جدید» + مودال ورود (state خودش را دارد)
// ----------------------------------------------------------------------------------------------------
window.ProjectsBomImport = function (_ref) {
  var loadProjects = _ref.loadProjects,
    handleOpenBOM = _ref.handleOpenBOM;
  var _React = React,
    useState = _React.useState,
    useEffect = _React.useEffect;
  var notify = window.useNotify ? window.useNotify() : {
    show: function show(t, m) {
      return console.log(t, m);
    }
  };
  var fetchAPI = window.fetchAPI;
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    isImportOpen = _useState2[0],
    setIsImportOpen = _useState2[1];
  var _useState3 = useState(''),
    _useState4 = _slicedToArray(_useState3, 2),
    importName = _useState4[0],
    setImportName = _useState4[1];
  var _useState5 = useState(''),
    _useState6 = _slicedToArray(_useState5, 2),
    importFileName = _useState6[0],
    setImportFileName = _useState6[1];
  var _useState7 = useState([]),
    _useState8 = _slicedToArray(_useState7, 2),
    importRows = _useState8[0],
    setImportRows = _useState8[1];
  var _useState9 = useState(''),
    _useState0 = _slicedToArray(_useState9, 2),
    importError = _useState0[0],
    setImportError = _useState0[1];
  var _useState1 = useState(false),
    _useState10 = _slicedToArray(_useState1, 2),
    importBusy = _useState10[0],
    setImportBusy = _useState10[1];

  // به‌روزرسانی آیکون‌های Lucide بعد از باز شدن مودال یا آمدن پیش‌نمایش
  useEffect(function () {
    var timer = setTimeout(function () {
      if (window.lucide) window.lucide.createIcons();
    }, 50);
    return function () {
      return clearTimeout(timer);
    };
  }, [isImportOpen, importRows]);
  var resetImport = function resetImport() {
    setImportName('');
    setImportFileName('');
    setImportRows([]);
    setImportError('');
  };
  var handleImportFile = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(file) {
      var text, parsed, _yield$fetchAPI, ok, data, byCode, preview, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            if (file) {
              _context.n = 1;
              break;
            }
            return _context.a(2);
          case 1:
            setImportFileName(file.name || '');
            setImportRows([]);
            setImportError('');
            setImportBusy(true);
            _context.p = 2;
            _context.n = 3;
            return file.text();
          case 3:
            text = _context.v;
            parsed = parseBomCsv(text);
            if (!parsed.error) {
              _context.n = 4;
              break;
            }
            setImportError(parsed.error);
            return _context.a(2);
          case 4:
            _context.n = 5;
            return fetchAPI('/parts');
          case 5:
            _yield$fetchAPI = _context.v;
            ok = _yield$fetchAPI.ok;
            data = _yield$fetchAPI.data;
            if (ok) {
              _context.n = 6;
              break;
            }
            setImportError('انبار از سرور خوانده نشد؛ دوباره تلاش کنید.');
            return _context.a(2);
          case 6:
            byCode = new Map();
            (data || []).forEach(function (p) {
              var code = String(p.part_code || '').trim();
              if (code) byCode.set(code.toUpperCase(), p);
            });
            preview = mergeBomRows(parsed.rows).map(function (r) {
              if (!r.code) return _objectSpread(_objectSpread({}, r), {}, {
                status: 'no_code',
                part: null,
                usd: 0
              });
              var part = byCode.get(r.code.toUpperCase()) || null;
              if (!part) return _objectSpread(_objectSpread({}, r), {}, {
                status: 'missing',
                part: null,
                usd: 0
              });
              var price = parseFloat(part.toman_price) || 0;
              var rate = parseFloat(part.usd_rate) || 0;
              var usd = rate > 0 ? price / rate : 0;
              return _objectSpread(_objectSpread({}, r), {}, {
                status: price > 0 && usd > 0 ? 'ok' : 'no_price',
                part: part,
                usd: usd
              });
            });
            setImportRows(preview);
            _context.n = 8;
            break;
          case 7:
            _context.p = 7;
            _t = _context.v;
            setImportError('فایل خوانده نشد: ' + (_t && _t.message ? _t.message : _t));
          case 8:
            _context.p = 8;
            setImportBusy(false);
            return _context.f(8);
          case 9:
            return _context.a(2);
        }
      }, _callee, null, [[2, 7, 8, 9]]);
    }));
    return function handleImportFile(_x) {
      return _ref2.apply(this, arguments);
    };
  }();
  var handleImportConfirm = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var name, usable, saved, totalQty, details, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            name = String(importName || '').trim();
            if (name) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2, notify.show('خطا', 'نام پروژه الزامی است', 'error'));
          case 1:
            usable = importRows.filter(function (r) {
              return r.status === 'ok' || r.status === 'no_price';
            });
            if (usable.length) {
              _context2.n = 2;
              break;
            }
            return _context2.a(2, notify.show('خطا', 'هیچ ردیفی با کد انبار معتبر پیدا نشد.', 'error'));
          case 2:
            setImportBusy(true);
            _context2.p = 3;
            _context2.n = 4;
            return fetchAPI('/projects/save', {
              method: 'POST',
              body: {
                id: null,
                name: name,
                description: importFileName ? 'ورود BOM: ' + importFileName : 'ورود BOM از آلتیوم'
              }
            });
          case 4:
            saved = _context2.v;
            if (!(!saved.ok || !saved.data || !saved.data.id)) {
              _context2.n = 5;
              break;
            }
            throw new Error('save project failed');
          case 5:
            totalQty = usable.reduce(function (sum, r) {
              return sum + (r.qty || 0);
            }, 0);
            _context2.n = 6;
            return fetchAPI('/projects/save_details', {
              method: 'POST',
              body: {
                project_id: saved.data.id,
                bom: usable.map(function (r) {
                  return {
                    part_id: r.part.id,
                    required_qty: r.qty || 1
                  };
                }),
                costs: [],
                conversion_rate: 0,
                part_profit: 0,
                total_price_usd: 0,
                total_count: totalQty
              }
            });
          case 6:
            details = _context2.v;
            if (details.ok) {
              _context2.n = 7;
              break;
            }
            throw new Error('save details failed');
          case 7:
            setIsImportOpen(false);
            resetImport();
            _context2.n = 8;
            return loadProjects();
          case 8:
            _context2.n = 9;
            return handleOpenBOM({
              id: saved.data.id
            });
          case 9:
            notify.show('موفقیت', 'پروژه از فایل BOM ساخته و باز شد.', 'success');
            _context2.n = 11;
            break;
          case 10:
            _context2.p = 10;
            _t2 = _context2.v;
            notify.show('خطا', 'ساخت پروژه ناتمام ماند؛ دوباره تلاش کنید.', 'error');
          case 11:
            _context2.p = 11;
            setImportBusy(false);
            return _context2.f(11);
          case 12:
            return _context2.a(2);
        }
      }, _callee2, null, [[3, 10, 11, 12]]);
    }));
    return function handleImportConfirm() {
      return _ref3.apply(this, arguments);
    };
  }();
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "bg-white/5 hover:bg-white/10 border border-white/10 text-white px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2",
    onClick: function onClick() {
      resetImport();
      setIsImportOpen(true);
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "file-input",
    className: "w-5 h-5"
  }), " \u0648\u0631\u0648\u062F BOM"), isImportOpen && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "glass-panel border border-white/10 p-6 rounded-[2.5rem] max-w-4xl w-full shadow-2xl bg-[#0f172a]/95 text-right animate-scale-in max-h-[92vh] flex flex-col"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-2xl font-black text-white mb-5 flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "file-spreadsheet",
    className: "text-emerald-400"
  }), "\u0648\u0631\u0648\u062F BOM \u0627\u0632 \u0641\u0627\u06CC\u0644 \u0622\u0644\u062A\u06CC\u0648\u0645", /*#__PURE__*/React.createElement(window.GuideHelp, {
    section: "bom_import",
    label: "\u0648\u0631\u0648\u062F BOM"
  })), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4 overflow-y-auto custom-scroll pr-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs font-bold text-gray-400 mr-2"
  }, "\u0646\u0627\u0645 \u067E\u0631\u0648\u0698\u0647 *"), /*#__PURE__*/React.createElement("input", {
    className: "w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-white font-bold outline-none focus:border-nexus-primary",
    value: importName,
    onChange: function onChange(e) {
      return setImportName(e.target.value);
    },
    placeholder: "\u0646\u0627\u0645 \u0645\u062F\u0644 \u06CC\u0627 \u0646\u0627\u0645 \u0645\u0634\u062A\u0631\u06CC..."
  })), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs font-bold text-gray-400 mr-2"
  }, "\u0641\u0627\u06CC\u0644 CSV \u062E\u0631\u0648\u062C\u06CC \u0622\u0644\u062A\u06CC\u0648\u0645 \u2014 \u0633\u062A\u0648\u0646 \xAB\u06A9\u062F \u0627\u0646\u0628\u0627\u0631\xBB \u0648 \xABQuantity\xBB \u0644\u0627\u0632\u0645 \u0627\u0633\u062A\u061B \u062A\u0631\u062A\u06CC\u0628 \u0633\u062A\u0648\u0646\u200C\u0647\u0627 \u0645\u0647\u0645 \u0646\u06CC\u0633\u062A"), /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: ".csv,.txt,text/csv,text/plain",
    className: "w-full text-sm text-gray-300 file:ml-3 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:bg-white/10 file:text-white file:font-bold hover:file:bg-white/20 cursor-pointer",
    onChange: function onChange(e) {
      var f = e.target.files && e.target.files[0];
      if (f) handleImportFile(f);
    }
  })), importError && /*#__PURE__*/React.createElement("div", {
    className: "bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-3"
  }, importError), importBusy && /*#__PURE__*/React.createElement("p", {
    className: "text-gray-400 text-sm"
  }, "\u062F\u0631 \u062D\u0627\u0644 \u062E\u0648\u0627\u0646\u062F\u0646 \u0641\u0627\u06CC\u0644 \u0648 \u062A\u0637\u0628\u06CC\u0642 \u0628\u0627 \u0627\u0646\u0628\u0627\u0631..."), importRows.length > 0 && function () {
    var counts = importRows.reduce(function (acc, r) {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    var usableCount = (counts.ok || 0) + (counts.no_price || 0);
    var badge = function badge(status) {
      if (status === 'ok') return /*#__PURE__*/React.createElement("span", {
        className: "text-[11px] font-black text-emerald-400"
      }, "\u2713 \u06CC\u0627\u0641\u062A \u0634\u062F");
      if (status === 'no_price') return /*#__PURE__*/React.createElement("span", {
        className: "text-[11px] font-black text-amber-400"
      }, "\u0628\u062F\u0648\u0646 \u0642\u06CC\u0645\u062A");
      if (status === 'no_code') return /*#__PURE__*/React.createElement("span", {
        className: "text-[11px] font-black text-red-400"
      }, "\u2717 \u0628\u062F\u0648\u0646 \u06A9\u062F");
      return /*#__PURE__*/React.createElement("span", {
        className: "text-[11px] font-black text-red-400"
      }, "\u2717 \u062F\u0631 \u0627\u0646\u0628\u0627\u0631 \u0646\u06CC\u0633\u062A");
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "space-y-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 text-xs font-bold"
    }, /*#__PURE__*/React.createElement("span", {
      className: "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-xl"
    }, counts.ok || 0, " \u06CC\u0627\u0641\u062A \u0634\u062F"), /*#__PURE__*/React.createElement("span", {
      className: "bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1.5 rounded-xl"
    }, counts.no_price || 0, " \u0628\u062F\u0648\u0646 \u0642\u06CC\u0645\u062A"), /*#__PURE__*/React.createElement("span", {
      className: "bg-red-500/10 border border-red-500/30 text-red-300 px-3 py-1.5 rounded-xl"
    }, (counts.missing || 0) + (counts.no_code || 0), " \u0645\u0634\u06A9\u0644\u200C\u062F\u0627\u0631"), /*#__PURE__*/React.createElement("span", {
      className: "bg-white/5 border border-white/10 text-gray-300 px-3 py-1.5 rounded-xl"
    }, usableCount, " \u0631\u062F\u06CC\u0641 \u0628\u0631\u0627\u06CC \u0633\u0627\u062E\u062A")), /*#__PURE__*/React.createElement("div", {
      className: "max-h-64 overflow-y-auto custom-scroll border border-white/10 rounded-2xl"
    }, /*#__PURE__*/React.createElement("table", {
      className: "w-full text-xs"
    }, /*#__PURE__*/React.createElement("thead", {
      className: "bg-white/5 text-gray-400 sticky top-0"
    }, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
      className: "px-3 py-2 text-right font-black"
    }, "\u06A9\u062F \u0627\u0646\u0628\u0627\u0631"), /*#__PURE__*/React.createElement("th", {
      className: "px-3 py-2 text-right font-black"
    }, "\u0646\u0627\u0645 / \u062A\u0648\u0636\u06CC\u062D"), /*#__PURE__*/React.createElement("th", {
      className: "px-3 py-2 text-center font-black"
    }, "\u062A\u0639\u062F\u0627\u062F"), /*#__PURE__*/React.createElement("th", {
      className: "px-3 py-2 text-center font-black"
    }, "$ \u0648\u0627\u062D\u062F"), /*#__PURE__*/React.createElement("th", {
      className: "px-3 py-2 text-center font-black"
    }, "\u0648\u0636\u0639\u06CC\u062A"))), /*#__PURE__*/React.createElement("tbody", null, importRows.map(function (r, idx) {
      return /*#__PURE__*/React.createElement("tr", {
        key: idx,
        className: "border-t border-white/5 ".concat(r.status === 'missing' || r.status === 'no_code' ? 'bg-red-500/5' : '')
      }, /*#__PURE__*/React.createElement("td", {
        className: "px-3 py-2 font-mono text-white",
        dir: "ltr"
      }, r.code || '—'), /*#__PURE__*/React.createElement("td", {
        className: "px-3 py-2 text-gray-300"
      }, r.part && r.part.val || r.note || r.dsg || '—'), /*#__PURE__*/React.createElement("td", {
        className: "px-3 py-2 text-center text-white font-bold"
      }, r.qty || '—'), /*#__PURE__*/React.createElement("td", {
        className: "px-3 py-2 text-center text-gray-300",
        dir: "ltr"
      }, r.status === 'ok' || r.status === 'no_price' ? '$' + Number(r.usd || 0).toFixed(4) : '—'), /*#__PURE__*/React.createElement("td", {
        className: "px-3 py-2 text-center"
      }, badge(r.status)));
    })))));
  }()), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-4 pt-5 shrink-0"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setIsImportOpen(false);
    },
    className: "flex-1 py-4 rounded-2xl bg-white/5 text-gray-300 font-bold hover:bg-white/10 transition"
  }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
    onClick: handleImportConfirm,
    disabled: importBusy || !importName.trim() || !importRows.some(function (r) {
      return r.status === 'ok' || r.status === 'no_price';
    }),
    className: "flex-[2] py-4 rounded-2xl bg-nexus-primary text-white font-black shadow-lg hover:bg-indigo-600 transition disabled:opacity-40 disabled:cursor-not-allowed"
  }, "\u0633\u0627\u062E\u062A \u067E\u0631\u0648\u0698\u0647 \u0648 \u0628\u0627\u0632 \u06A9\u0631\u062F\u0646 BOM")))));
};
