# -*- coding: utf-8 -*-
# نسخه: 0.2.28
"""
قواعد کد پروژه (۰.۱۸۷)

کد پروژه دقیقاً هم‌قالب کدینگ انبار است: سه کاراکتر و بعد نه رقم، مجموعاً ۱۲ کاراکتر
(نمونهٔ انبار: `RES000000001`). کد را کاربر خودش وارد می‌کند و پیشوند قفل نیست؛ یعنی هر سه
کاراکتری که بخواهد مجاز است (حرف، رقم، `#`، `_` … — به‌جز فاصله و خط تیره و نقطه). برنامه فقط قالب، طول و یکتا بودن را چک می‌کند.

یکتا بودن در دو فضا بررسی می‌شود: `projects.code` و `parts.part_code`؛ چون کد محصول هم باید
در جست‌وجوی انبار و در ردیف‌های BOM بدون ابهام پیدا شود.
"""
from __future__ import annotations

import re
from typing import Any

# [۰.۲.۱۹] قالب واحد: سه کاراکتر (هر کاراکتری جز فاصله/خط تیره/نقطه) + نه رقم
CODE_PATTERN = re.compile(r"^[^\s\-.]{3}[0-9]{9}$")
CODE_LENGTH = 12
LETTERS_COUNT = 3
DIGITS_COUNT = 9


def normalize_project_code(raw: Any) -> str:
    """ورودی کاربر را به شکل استاندارد برمی‌گرداند: بدون فاصلهٔ ابتدا/انتها و بزرگ‌حرف."""
    if raw is None:
        return ""
    if not isinstance(raw, str):
        raise ValueError("کد پروژه باید متن باشد.")
    return raw.strip().upper()


def validate_project_code(raw: Any) -> tuple[str, str | None]:
    """(کد استاندارد، پیام خطای فارسی یا None)."""
    code = normalize_project_code(raw)
    if not code:
        return code, "کد پروژه الزامی است: سه کاراکتر و نه رقم (نمونه: PRJ000000001)."
    if len(code) != CODE_LENGTH:
        return code, (
            f"کد پروژه باید دقیقاً {CODE_LENGTH} کاراکتر باشد "
            f"({LETTERS_COUNT} کاراکتر + {DIGITS_COUNT} رقم)؛ کد واردشده {len(code)} کاراکتر است."
        )
    if not CODE_PATTERN.match(code):
        return code, (
            "قالب کد پروژه درست نیست: سه کاراکتر (حرف/رقم/نماد مثل # و _)، بعد دقیقاً نه رقم و "
            "بدون فاصله یا خط تیره (نمونه: PRJ000000001)."
        )
    return code, None


def find_code_owner(cursor, code: str, project_id: Any = None, part_id: Any = None) -> str | None:
    """اگر کد قبلاً در پروژه‌ها یا قطعات انبار ثبت شده باشد، پیام فارسی مالک را برمی‌گرداند.

    `project_id` / `part_id` یعنی «این ردیف خودش صاحب کد است و تکراری حساب نمی‌شود» (ویرایش).
    """
    cursor.execute("SELECT id, name FROM projects WHERE UPPER(code) = UPPER(%s)", (code,))
    row = cursor.fetchone()
    if row:
        owner_id = row["id"] if isinstance(row, dict) else row[0]
        owner_name = row["name"] if isinstance(row, dict) else row[1]
        same_project = project_id is not None and str(owner_id) == str(project_id)
        if not same_project:
            return f"این کد قبلاً برای پروژهٔ «{owner_name}» ثبت شده است."

    cursor.execute("SELECT id, val FROM parts WHERE UPPER(part_code) = UPPER(%s)", (code,))
    row = cursor.fetchone()
    if row:
        owner_id = row["id"] if isinstance(row, dict) else row[0]
        part_name = row["val"] if isinstance(row, dict) else row[1]
        same_part = part_id is not None and str(owner_id) == str(part_id)
        if not same_part:
            return f"این کد قبلاً برای قطعهٔ «{part_name}» در انبار ثبت شده است."
    return None


def resolve_project_code(cursor, raw: Any, project_id: Any = None,
                         required: bool = True) -> tuple[str | None, str | None, int]:
    """کد را برای ذخیره آماده می‌کند.

    خروجی: (کد آماده یا None، پیام خطا یا None، کد وضعیت HTTP پیشنهادی)
    - `None` برای کد یعنی «دست نزن» (ویرایش بدون کد؛ کد قبلی حفظ می‌شود).
    """
    code = normalize_project_code(raw)
    if not code:
        if required:
            return None, "کد پروژه الزامی است: سه کاراکتر و نه رقم (نمونه: PRJ000000001).", 400
        return None, None, 200

    code, error = validate_project_code(code)
    if error:
        return None, error, 400

    owner = find_code_owner(cursor, code, project_id=project_id)
    if owner:
        return None, owner, 409
    return code, None, 200
