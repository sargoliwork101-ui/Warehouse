# -*- coding: utf-8 -*-
# نسخه: 0.131
"""
سازندهٔ امنِ پرس‌وجوهای صفحه‌بندی و فیلتر SQL برای جدول قطعات (`parts`).
تمام نام ستون‌ها از فهرست مجاز ثابت می‌آیند و تمام مقدارهای کاربر فقط با `%s` ارسال می‌شوند.
"""
from __future__ import annotations

import json
import re
from typing import Any

DEFAULT_PAGE_SIZE = 100
MAX_PAGE_SIZE = 200
MAX_TOKENS = 200
MAX_DEPTH = 30

_PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
_ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"
_ASCII_DIGITS = "0123456789"
_TO_ASCII = str.maketrans(_PERSIAN_DIGITS + _ARABIC_DIGITS, _ASCII_DIGITS * 2)
_TO_PERSIAN = str.maketrans(_ASCII_DIGITS, _PERSIAN_DIGITS)

# فهرست مجاز نگاشت فیلدهای جستجو به ستون‌های واقعی جدول parts
FIELD_COLUMNS: dict[str, tuple[str, ...]] = {
    "name": ("val",),
    "code": ("part_code",),
    "category": ("type",),
    "package": ("package",),
    "location": ("storage_location",),
    "vendor": ("vendor_name",),
    "description": ("part_description",),
    "specs": ("watt", "tolerance", "tech", "list5", "list6", "list7", "list8", "list9", "list10"),
}

SPEC_FILTER_COLUMNS: tuple[str, ...] = (
    "val",
    "package",
    "storage_location",
    "tech",
    "watt",
    "tolerance",
)

# ستون‌های مجاز «برابری دقیق» برای پیشنهاد ادغام (۰.۱۸۰) — همان ۷ فیلد کلیدی هش ادغام.
EXACT_COLUMNS: tuple[str, ...] = (
    "val",
    "watt",
    "tolerance",
    "package",
    "type",
    "tech",
    "storage_location",
)
EXACT_MAX_VALUE_LEN = 260


def normalize_search_text(value: Any) -> str:
    """نرمال‌سازی متن فارسی/عربی/انگلیسی هماهنگ با EntrySearchEngine در فرانت‌اند."""
    if value is None:
        return ""
    text = str(value).lower().translate(_TO_ASCII)
    text = text.replace("ي", "ی").replace("ى", "ی").replace("ك", "ک")
    return re.sub(r"\s+", " ", text).strip()


def _escape_like(value: str) -> str:
    """فرار دادن کاراکترهای خاص LIKE تا جستجوی ۵۰% یا A_1 واقعی انجام شود."""
    return value.replace("!", "!!").replace("%", "!%").replace("_", "!_")


def _norm_col_sql(column: str) -> str:
    return (
        f"REPLACE(REPLACE(REPLACE(LOWER(COALESCE({column}, '')), 'ي', 'ی'), 'ى', 'ی'), 'ك', 'ک')"
    )


def _column_like_clause(column: str, term: str) -> tuple[str, list[str]]:
    norm_expr = _norm_col_sql(column)
    variants = [term]
    persian_variant = term.translate(_TO_PERSIAN)
    if persian_variant != term:
        variants.append(persian_variant)
    parts = [f"{norm_expr} LIKE %s ESCAPE '!'" for _ in variants]
    params = [f"%{_escape_like(v)}%" for v in variants]
    if len(parts) == 1:
        return parts[0], params
    return "(" + " OR ".join(parts) + ")", params


def _fields_like_clause(columns: tuple[str, ...], term: str) -> tuple[str, list[str]]:
    clauses: list[str] = []
    params: list[str] = []
    for col in columns:
        col_sql, col_params = _column_like_clause(col, term)
        clauses.append(col_sql)
        params.extend(col_params)
    return "(" + " OR ".join(clauses) + ")", params


def parse_pagination(limit_raw: str | None, offset_raw: str | None) -> tuple[int, int]:
    """بررسی و محدودسازی پارامترهای LIMIT و OFFSET."""
    try:
        limit = DEFAULT_PAGE_SIZE if limit_raw in (None, "") else int(limit_raw)
        offset = 0 if offset_raw in (None, "") else int(offset_raw)
    except ValueError as exc:
        raise ValueError("پارامترهای صفحه‌بندی باید عدد صحیح باشند.") from exc
    if limit < 1 or offset < 0:
        raise ValueError("مقدار limit باید حداقل ۱ و offset نباید منفی باشد.")
    return min(limit, MAX_PAGE_SIZE), offset


def parse_after_id(raw: str | None) -> int | None:
    """اعتبارسنجی نشانگر Keyset Pagination (شناسهٔ آخرین ردیف دیده‌شده)."""
    if raw in (None, ""):
        return None
    try:
        value = int(raw)
    except ValueError as exc:
        raise ValueError("نشانگر صفحه‌بندی (after_id) باید عدد صحیح مثبت باشد.") from exc
    if value < 1:
        raise ValueError("نشانگر صفحه‌بندی (after_id) باید بزرگ‌تر از صفر باشد.")
    return value


def parse_include_counts(raw: str | None, after_id: int | None) -> bool:
    """در اسکرول Keyset به‌طور پیش‌فرض می‌توان شمارش تکراری کل جدول را حذف کرد."""
    if raw in (None, ""):
        return after_id is None
    if raw in ("1", "true", "True"):
        return True
    if raw in ("0", "false", "False"):
        return False
    raise ValueError("پارامتر include_counts فقط می‌تواند 0 یا 1 باشد.")


def _compile_tokens(tokens_raw: str) -> tuple[str, list[str]]:
    try:
        tokens = json.loads(tokens_raw)
    except json.JSONDecodeError as exc:
        raise ValueError("ساختار شرط‌های جستجو نامعتبر است.") from exc
    if not isinstance(tokens, list) or len(tokens) > MAX_TOKENS:
        raise ValueError("تعداد یا ساختار شرط‌های جستجو مجاز نیست.")
    if not tokens:
        return "", []

    index = 0

    def atom(depth: int) -> tuple[str, list[str]]:
        nonlocal index
        if depth > MAX_DEPTH or index >= len(tokens):
            raise ValueError("شرط‌ها یا پرانتزها کامل نیستند؛ جستجو را بررسی کنید.")
        token = tokens[index]
        index += 1
        if not isinstance(token, dict):
            raise ValueError("قالب شرط جستجو نامعتبر است.")
        ttype = token.get("type")
        if ttype == "(":
            inner_sql, inner_params = expression(depth + 1)
            if index >= len(tokens) or not isinstance(tokens[index], dict) or tokens[index].get("type") != ")":
                raise ValueError("پرانتز باز در جستجو بسته نشده است.")
            index += 1
            return f"({inner_sql})", inner_params
        if ttype != "condition":
            raise ValueError("نوع توکن جستجو نامعتبر است.")
        field = token.get("field")
        if not isinstance(field, str) or field not in FIELD_COLUMNS:
            raise ValueError("فیلد جستجو در فهرست مجاز نیست.")
        term = normalize_search_text(token.get("value"))
        if not term:
            raise ValueError("مقدار شرط جستجو نباید خالی باشد.")
        return _fields_like_clause(FIELD_COLUMNS[field], term)

    def expression(depth: int) -> tuple[str, list[str]]:
        nonlocal index
        left_sql, left_params = atom(depth)
        while index < len(tokens):
            nxt = tokens[index]
            if isinstance(nxt, dict) and nxt.get("type") == ")":
                break
            if not isinstance(nxt, dict) or nxt.get("type") not in ("AND", "OR"):
                raise ValueError("عملگر منطقی بین شرط‌ها نامعتبر است.")
            op = nxt["type"]
            index += 1
            right_sql, right_params = atom(depth)
            left_sql = f"({left_sql} {op} {right_sql})"
            left_params = left_params + right_params
        return left_sql, left_params

    sql, params = expression(0)
    if index != len(tokens):
        raise ValueError("شرط‌ها یا پرانتزها کامل نیستند؛ جستجو را بررسی کنید.")
    return sql, params


def _compile_spec_conditions(specs_raw: str) -> tuple[str, list[str]]:
    try:
        conds = json.loads(specs_raw)
    except json.JSONDecodeError as exc:
        raise ValueError("ساختار فیلتر مشخصات نامعتبر است.") from exc
    if not isinstance(conds, list) or len(conds) > 50:
        raise ValueError("تعداد شرط‌های فیلتر مشخصات مجاز نیست.")

    valid = []
    for item in conds:
        if not isinstance(item, dict):
            continue
        term = normalize_search_text(item.get("value"))
        if not term:
            continue
        logic = item.get("logic", "AND")
        if logic not in ("AND", "OR"):
            raise ValueError("عملگر فیلتر مشخصات نامعتبر است.")
        valid.append((term, logic))

    if not valid:
        return "", []

    sql = ""
    params: list[str] = []
    for idx, (term, logic) in enumerate(valid):
        words = term.split(" ")
        word_clauses: list[str] = []
        word_params: list[str] = []
        for word in words:
            w_sql, w_params = _fields_like_clause(SPEC_FILTER_COLUMNS, word)
            word_clauses.append(w_sql)
            word_params.extend(w_params)
        cond_sql = word_clauses[0] if len(word_clauses) == 1 else "(" + " AND ".join(word_clauses) + ")"
        if idx == 0:
            sql = cond_sql
        else:
            sql = f"({sql} {logic} {cond_sql})"
        params.extend(word_params)
    return sql, params


def parse_exact_conditions(raw: str | None) -> dict[str, str]:
    """تجزیهٔ امنِ پارامتر `exact` (پیشنهاد ادغام زنده): فقط ستون مجاز و فقط مقدار پرشده.

    خانهٔ خالی یعنی «هنوز پر نشده» و شرط نمی‌شود؛ همین موضوع باعث می‌شود با پر شدن هر
    خانه، لیست کاندیدها پله‌پله باریک‌تر شود (خواستهٔ صاحب پروژه در ۰.۱۸۰).
    """
    if raw is None or not raw.strip():
        return {}
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError("ساختار شرط دقیق نامعتبر است.") from exc
    if not isinstance(data, dict):
        raise ValueError("شرط دقیق باید یک آبجکت ستون‌به‌مقدار باشد.")
    if len(data) > len(EXACT_COLUMNS):
        raise ValueError("تعداد شرط‌های دقیق بیش از حد مجاز است.")

    parsed: dict[str, str] = {}
    for column, value in data.items():
        if column not in EXACT_COLUMNS:
            raise ValueError("ستون شرط دقیق در فهرست مجاز نیست.")
        if value is None:
            continue
        if isinstance(value, bool) or not isinstance(value, (str, int, float)):
            raise ValueError("مقدار شرط دقیق باید متنی باشد.")
        text = str(value)
        if len(text) > EXACT_MAX_VALUE_LEN:
            raise ValueError("مقدار شرط دقیق بلندتر از حد مجاز است.")
        if text.strip():
            parsed[column] = text
    if not parsed:
        raise ValueError("شرط دقیق باید دست‌کم یک مقدار پرشده داشته باشد.")
    return parsed


def _compile_exact_clause(conditions: dict[str, str]) -> tuple[str, list[str]]:
    """WHERE برابری دقیق با ترتیب ثابت ستون‌ها؛ هیچ LIKE و هیچ رشتهٔ کاربر در SQL نیست."""
    clauses: list[str] = []
    params: list[str] = []
    for column in EXACT_COLUMNS:
        if column in conditions:
            clauses.append(f"{column} = %s")
            params.append(conditions[column])
    return " AND ".join(clauses), params


def matches_exact(row: dict, conditions: dict[str, str]) -> bool:
    """تأیید نهایی روی ردیف خوانده‌شده، با همان قاعدهٔ خامِ مسیر ذخیره (حرف/فاصله مهم است)."""
    for column, value in conditions.items():
        cell = row.get(column)
        if ("" if cell is None else str(cell)) != value:
            return False
    return True


def build_parts_where(
    tokens_raw: str | None = None,
    code_raw: str | None = None,
    specs_raw: str | None = None,
    exact_raw: str | None = None,
    exact_conditions: dict[str, str] | None = None,
    category_raw: str | None = None,
) -> tuple[str, list[str]]:
    """ساخت بخش WHERE و فهرست پارامترهای امن برای کوئری قطعات."""
    clauses: list[str] = []
    params: list[str] = []

    if tokens_raw and tokens_raw.strip():
        tok_sql, tok_params = _compile_tokens(tokens_raw)
        if tok_sql:
            clauses.append(tok_sql)
            params.extend(tok_params)

    code_term = normalize_search_text(code_raw)
    if code_term:
        code_sql, code_params = _column_like_clause("part_code", code_term)
        clauses.append(code_sql)
        params.extend(code_params)

    category_term = normalize_search_text(category_raw)
    if category_term:
        category_sql, category_params = _column_like_clause("type", category_term)
        clauses.append(category_sql)
        params.extend(category_params)

    if specs_raw and specs_raw.strip():
        spec_sql, spec_params = _compile_spec_conditions(specs_raw)
        if spec_sql:
            clauses.append(spec_sql)
            params.extend(spec_params)

    exact = exact_conditions if exact_conditions is not None else parse_exact_conditions(exact_raw)
    if exact:
        exact_sql, exact_params = _compile_exact_clause(exact)
        if exact_sql:
            clauses.append(exact_sql)
            params.extend(exact_params)

    return " AND ".join(clauses), params
