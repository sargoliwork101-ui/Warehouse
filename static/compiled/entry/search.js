// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/search.js
"use strict";

// نسخه: 0.113
// موتور مستقل جستجوی قطعات؛ ترتیب ارزیابی در هر پرانتز از اولین شرط به بعد است.
(function (root) {
  'use strict';

  var fields = {
    name: function name(p) {
      return p.val;
    },
    code: function code(p, getCode) {
      return getCode(p);
    },
    category: function category(p) {
      return p.type;
    },
    "package": function _package(p) {
      return p["package"];
    },
    location: function location(p) {
      return p.storage_location;
    },
    vendor: function vendor(p) {
      return p.vendor_name;
    },
    description: function description(p) {
      return p.part_description;
    },
    specs: function specs(p) {
      return [p.watt, p.tolerance, p.tech, p.list5, p.list6, p.list7, p.list8, p.list9, p.list10].filter(function (v) {
        return v != null;
      }).join(' ');
    }
  };
  function normalize(value) {
    return String(value == null ? '' : value).toLowerCase().replace(/[۰-۹]/g, function (digit) {
      return '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit);
    }).replace(/[٠-٩]/g, function (digit) {
      return '٠١٢٣٤٥٦٧٨٩'.indexOf(digit);
    }).replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  }
  function compile(tokens, getCode) {
    var fail = function fail() {
      return {
        error: 'شرط‌ها یا پرانتزها کامل نیستند؛ جستجو را بررسی کنید.',
        matches: function matches() {
          return false;
        }
      };
    };
    if (!Array.isArray(tokens) || tokens.length > 200) return fail();
    if (!tokens.length) return {
      error: null,
      matches: function matches() {
        return true;
      }
    };
    var index = 0;
    function atom(depth) {
      if (depth > 30 || index >= tokens.length) throw new Error('invalid');
      var token = tokens[index++];
      if (token.type === '(') {
        var inner = expression(depth + 1);
        if (!tokens[index] || tokens[index++].type !== ')') throw new Error('parenthesis');
        return inner;
      }
      if (token.type !== 'condition' || !Object.prototype.hasOwnProperty.call(fields, token.field)) throw new Error('field');
      var term = normalize(token.value);
      if (!term) throw new Error('empty');
      return function (p) {
        return normalize(fields[token.field](p, getCode)).includes(term);
      };
    }
    function expression(depth) {
      var left = atom(depth);
      var _loop = function _loop() {
        var op = tokens[index++].type;
        if (op !== 'AND' && op !== 'OR') throw new Error('operator');
        var right = atom(depth),
          previous = left;
        left = op === 'AND' ? function (p) {
          return previous(p) && right(p);
        } : function (p) {
          return previous(p) || right(p);
        };
      };
      while (index < tokens.length && tokens[index].type !== ')') {
        _loop();
      }
      return left;
    }
    try {
      var predicate = expression(0);
      if (index !== tokens.length) return fail();
      return {
        error: null,
        matches: predicate
      };
    } catch (_) {
      return fail();
    }
  }
  root.EntrySearchEngine = {
    compile: compile,
    normalize: normalize
  };
})(window);
