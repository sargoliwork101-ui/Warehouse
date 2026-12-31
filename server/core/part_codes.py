# -*- coding: utf-8 -*-
# نسخه: 0.2.05
"""
قواعد کد قطعه در فرم ورود/ویرایش (۰.۲۰۱)

تصمیم صاحب پروژه: «توی صفحه ورود قطعه باید اعداد کدش قابل اصلاح باشه ولی نمی‌تونه تکراری باشه»
و «برای ورود اولین قطعه هم باید کاربر بتونه خودش کد جدید بده اما نمی‌تونه سه حرف اول رو دستی
تغییر بده چون اون مربوط به دستست».

قرارداد:
۱. کلید کد قطعه همان ۹ رقم است و دست کاربر است؛ سه حرف اول مال دستهٔ قطعه است (تب «دسته‌بندی‌ها»
   در صفحهٔ مدیریت) و از این‌جا تغییر نمی‌کند.
۲. قالب نهایی مثل همیشه است: سه حرف انگلیسی + نه رقم = ۱۲ کاراکتر (`RES000000123`).
۳. کد باید سراسری یکتا باشد: هم بین قطعه‌ها (`parts.part_code`) و هم بین پروژه‌ها (`projects.code`).
۴. کد خالی = «دست نزن»؛ برنامه مثل قبل خودش کد بعدی همان دسته را می‌سازد و در ویرایش، کد قبلی
   حفظ می‌شود. کدهای قدیمی خارج از قالب هم بدون دست‌زدن دست نمی‌خورند.
"""
from __future__ import annotations

import re
from typing import Any

from server.core import project_codes

DIGITS_COUNT = project_codes.DIGITS_COUNT
LETTERS_COUNT = project_codes.LETTERS_COUNT
CODE_LENGTH = project_codes.CODE_LENGTH

DIGITS_PATTERN = re.compile(r"^[0-9]{9}$")
FALLBACK_PREFIX = "PRT"


def normalize_part_code(raw: Any) -> str:
    """ورودی کاربر را برای بررسی آماده می‌کند: بدون فاصله/خط تیره، تمام بزرگ‌حرف."""
    if raw is None:
        return ""
    if not isinstance(raw, str):
        raise ValueError("کد قطعه باید متن باشد.")
    return re.sub(r"[\s\-_.]", "", raw).upper()


def normalize_prefix(raw: Any) -> str:
    """سه حرف پیشوند دسته؛ اگر نامعتبر بود `PRT` (همان پیش‌فرض قدیمی برنامه)."""
    letters = re.sub(r"[^A-Za-z]", "", str(raw or "")).upper()[:LETTERS_COUNT]
    return letters if len(letters) == LETTERS_COUNT else FALLBACK_PREFIX


def code_prefix(raw: Any) -> str:
    """سه حرف کد کاملِ ۳+۹؛ برای کد ناقص یا خالی رشتهٔ خالی."""
    code = normalize_part_code(raw)
    if project_codes.CODE_PATTERN.match(code):
        return code[:LETTERS_COUNT]
    return ""


def code_digits(raw: Any) -> str:
    """نه رقم کد (از کد کامل یا فقط رقم‌ها)؛ برای کد خارج از قالب رشتهٔ خالی."""
    code = normalize_part_code(raw)
    if project_codes.CODE_PATTERN.match(code):
        return code[LETTERS_COUNT:]
    if DIGITS_PATTERN.match(code):
        return code
    return ""


def extract_digits(raw: Any) -> tuple[str, str | None]:
    """(۹ رقم، پیام خطای فارسی یا None) — کد خالی یعنی «خودکار بساز»."""
    code = normalize_part_code(raw)
    if not code:
        return "", None
    if DIGITS_PATTERN.match(code):
        return code, None
    if project_codes.CODE_PATTERN.match(code):
        return code[LETTERS_COUNT:], None
    return "", (
        "کد قطعه باید سه حرف انگلیسی و بعد دقیقاً نه رقم باشد (نمونه: RES000000123). "
        f"کد واردشده {len(code)} کاراکتر بود و ۹ رقم استاندارد ندارد."
    )


def find_part_code_owner(cursor, code: str, part_id: Any = None) -> str | None:
    """اگر کد قبلاً در قطعه‌ها یا پروژه‌ها ثبت شده باشد، پیام فارسی مالک را برمی‌گرداند."""
    return project_codes.find_code_owner(cursor, code, part_id=part_id)


def resolve_part_code(cursor, raw: Any, prefix: Any, part_id: Any = None,
                      old_code: Any = "") -> tuple[str | None, str | None, int]:
    """کد را برای ذخیره آماده می‌کند.

    خروجی: (کد آماده یا None، پیام خطا یا None، کد وضعیت HTTP پیشنهادی)
    - `None` برای کد یعنی «دست نزن» (ساخت خودکار در ثبت، حفظ کد قبلی در ویرایش).
    - حروف کد همیشه از سیستم می‌آید: در ویرایش پیشوند خودِ قطعه، در ثبت پیشوند دسته.
    """
    try:
        submitted = normalize_part_code(raw)
        existing = normalize_part_code(old_code)
    except ValueError:
        return None, "کد قطعه باید متن باشد.", 400
    # [۰.۲۰۱] همان کد قبلی که بی‌تغییر برگشته است: دست نزن، حتی اگر قالبش قدیمی باشد
    # (وگرنه ویرایش بی‌ربط یک قطعهٔ با کد نامتعارف با خطای قالب رد می‌شد).
    if submitted and existing and submitted == existing:
        return None, None, 200

    digits, error = extract_digits(raw)
    if error:
        return None, error, 400
    if not digits:
        return None, None, 200

    letters = code_prefix(old_code) or normalize_prefix(prefix)
    code = f"{letters}{digits}"

    owner = find_part_code_owner(cursor, code, part_id=part_id)
    if owner:
        return None, (
            f"{owner} ۹ رقم دیگری وارد کنید یا کادر کد را خالی بگذارید تا برنامه خودش بسازد."
        ), 409
    return code, None, 200
