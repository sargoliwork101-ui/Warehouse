// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/entry/search-panel.jsx
"use strict";

function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// نسخه: 0.113
// رابط مستقل ساخت شرط‌های جستجو، بدون تغییر فیلترهای قبلی
(function () {
  var fields = [['name', 'نام قطعه'], ['code', 'کد قطعه'], ['category', 'دسته'], ['package', 'بسته‌بندی'], ['specs', 'مشخصات فنی'], ['location', 'محل نگهداری'], ['vendor', 'فروشنده'], ['description', 'توضیحات']];
  function EntrySearchPanel(_ref) {
    var tokens = _ref.tokens,
      setTokens = _ref.setTokens,
      error = _ref.error,
      oldFiltersActive = _ref.oldFiltersActive;
    var _React$useState = React.useState('name'),
      _React$useState2 = _slicedToArray(_React$useState, 2),
      field = _React$useState2[0],
      setField = _React$useState2[1];
    var _React$useState3 = React.useState(''),
      _React$useState4 = _slicedToArray(_React$useState3, 2),
      value = _React$useState4[0],
      setValue = _React$useState4[1];
    var _React$useState5 = React.useState(null),
      _React$useState6 = _slicedToArray(_React$useState5, 2),
      editing = _React$useState6[0],
      setEditing = _React$useState6[1];
    var label = function label(key) {
      return (fields.find(function (item) {
        return item[0] === key;
      }) || [key, key])[1];
    };
    var append = function append(token) {
      return setTokens(function (previous) {
        var last = previous[previous.length - 1];
        var needsAnd = last && (last.type === 'condition' || last.type === ')') && (token.type === 'condition' || token.type === '(');
        return [].concat(_toConsumableArray(previous), _toConsumableArray(needsAnd ? [{
          type: 'AND'
        }] : []), [token]);
      });
    };
    var addCondition = function addCondition() {
      if (!value.trim()) return;
      var token = {
        type: 'condition',
        field: field,
        value: value.trim()
      };
      if (editing !== null) {
        setTokens(function (previous) {
          return previous.map(function (item, index) {
            return index === editing ? token : item;
          });
        });
        setEditing(null);
      } else append(token);
      setValue('');
    };
    var remove = function remove(index) {
      setTokens(function (previous) {
        var skip = new Set([index]);
        if (previous[index].type === 'condition') {
          var isOperator = function isOperator(item) {
            return item && (item.type === 'AND' || item.type === 'OR');
          };
          if (isOperator(previous[index - 1])) skip.add(index - 1);else if (isOperator(previous[index + 1])) skip.add(index + 1);
        }
        return previous.filter(function (_, i) {
          return !skip.has(i);
        });
      });
      setEditing(null);
      setValue('');
    };
    var clear = function clear() {
      setTokens([]);
      setValue('');
      setEditing(null);
    };
    return /*#__PURE__*/React.createElement("section", {
      className: "entry-search-panel",
      "aria-label": "\u062C\u0633\u062A\u062C\u0648\u06CC \u0642\u0637\u0639\u0627\u062A"
    }, /*#__PURE__*/React.createElement("div", {
      className: "entry-search-heading"
    }, /*#__PURE__*/React.createElement("strong", null, "\u062C\u0633\u062A\u062C\u0648\u06CC \u0642\u0637\u0639\u0647")), /*#__PURE__*/React.createElement("div", {
      className: "entry-search-inputs"
    }, /*#__PURE__*/React.createElement("select", {
      "aria-label": "\u0646\u0648\u0639 \u0634\u0631\u0637 \u062C\u0633\u062A\u062C\u0648",
      value: field,
      onChange: function onChange(e) {
        return setField(e.target.value);
      }
    }, fields.map(function (_ref2) {
      var _ref3 = _slicedToArray(_ref2, 2),
        key = _ref3[0],
        text = _ref3[1];
      return /*#__PURE__*/React.createElement("option", {
        value: key,
        key: key
      }, text);
    })), /*#__PURE__*/React.createElement("input", {
      "aria-label": "\u0639\u0628\u0627\u0631\u062A \u062C\u0633\u062A\u062C\u0648",
      placeholder: "\u0639\u0628\u0627\u0631\u062A \u062C\u0633\u062A\u062C\u0648 \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F",
      value: value,
      onChange: function onChange(e) {
        return setValue(e.target.value);
      },
      onKeyDown: function onKeyDown(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCondition();
        }
      }
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: addCondition
    }, editing !== null ? 'ذخیره شرط' : 'افزودن شرط'), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "entry-search-clear",
      onClick: clear,
      title: "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u062C\u0633\u062A\u062C\u0648",
      "aria-label": "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u062C\u0633\u062A\u062C\u0648"
    }, "\xD7"), editing !== null && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function onClick() {
        setEditing(null);
        setValue('');
      }
    }, "\u0627\u0646\u0635\u0631\u0627\u0641"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      title: "\u0628\u0627\u0632 \u06A9\u0631\u062F\u0646 \u067E\u0631\u0627\u0646\u062A\u0632",
      "aria-label": "\u0628\u0627\u0632 \u06A9\u0631\u062F\u0646 \u067E\u0631\u0627\u0646\u062A\u0632",
      onClick: function onClick() {
        return append({
          type: '('
        });
      }
    }, "("), /*#__PURE__*/React.createElement("button", {
      type: "button",
      title: "\u0628\u0633\u062A\u0646 \u067E\u0631\u0627\u0646\u062A\u0632",
      "aria-label": "\u0628\u0633\u062A\u0646 \u067E\u0631\u0627\u0646\u062A\u0632",
      onClick: function onClick() {
        return append({
          type: ')'
        });
      }
    }, ")")), /*#__PURE__*/React.createElement("div", {
      className: "entry-search-actions"
    }, /*#__PURE__*/React.createElement("span", null, "\u0631\u0648\u06CC AND \u06CC\u0627 OR \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F \u062A\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0646\u062F. \u0634\u0631\u0637\u200C\u0647\u0627 \u0628\u0647 \u062A\u0631\u062A\u06CC\u0628 \u0646\u0645\u0627\u06CC\u0634 \u0628\u0631\u0631\u0633\u06CC \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u061B \u067E\u0631\u0627\u0646\u062A\u0632 \u0627\u0648\u0644\u0648\u06CC\u062A \u062F\u0627\u0631\u062F.")), tokens.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "entry-search-expression",
      "aria-label": "\u0634\u0631\u0637\u200C\u0647\u0627\u06CC \u062C\u0633\u062A\u062C\u0648"
    }, tokens.map(function (token, index) {
      return token.type === 'condition' ? /*#__PURE__*/React.createElement("span", {
        className: "entry-search-token",
        key: index
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: function onClick() {
          setField(token.field);
          setValue(token.value);
          setEditing(index);
        },
        title: "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0634\u0631\u0637"
      }, label(token.field), ": ", token.value), /*#__PURE__*/React.createElement("button", {
        type: "button",
        "aria-label": 'حذف شرط ' + label(token.field),
        onClick: function onClick() {
          return remove(index);
        }
      }, "\xD7")) : token.type === 'AND' || token.type === 'OR' ? /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "entry-search-operator",
        key: index,
        onClick: function onClick() {
          return setTokens(function (previous) {
            return previous.map(function (v, i) {
              return i === index ? {
                type: v.type === 'AND' ? 'OR' : 'AND'
              } : v;
            });
          });
        }
      }, token.type) : /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "entry-search-paren",
        key: index,
        title: "\u062D\u0630\u0641 \u067E\u0631\u0627\u0646\u062A\u0632",
        onClick: function onClick() {
          return remove(index);
        }
      }, token.type, " \xD7");
    })), error && /*#__PURE__*/React.createElement("div", {
      className: "entry-search-error",
      role: "alert"
    }, error), oldFiltersActive && /*#__PURE__*/React.createElement("div", {
      className: "entry-search-hint"
    }, "\u0641\u06CC\u0644\u062A\u0631\u0647\u0627\u06CC \u0642\u062F\u06CC\u0645\u06CC \u0646\u06CC\u0632 \u0641\u0639\u0627\u0644\u200C\u0627\u0646\u062F \u0648 \u0646\u062A\u06CC\u062C\u0647 \u0631\u0627 \u0645\u062D\u062F\u0648\u062F \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F\u061B \u062F\u0631 \u0646\u0648\u0627\u0631 \u0641\u06CC\u0644\u062A\u0631\u0647\u0627 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u06CC\u062F \u0622\u0646\u200C\u0647\u0627 \u0631\u0627 \u067E\u0627\u06A9 \u06A9\u0646\u06CC\u062F."));
  }
  window.EntrySearchPanel = EntrySearchPanel;
})();
