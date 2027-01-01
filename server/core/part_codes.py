# -*- coding: utf-8 -*-
# نسخه: 0.2.24
"""
قواعد کد قطعه در فرم ورود/ویرایش (۰.۲۰۱)

تصمیم صاحب پروژه: «توی صفحه ورود قطعه باید اعداد کدش قابل اصلاح باشه ولی نمی‌تونه تکراری باشه»
و «برای ورود اولین قطعه هم باید کاربر بتونه خودش کد جدید بده اما نمی‌تونه سه حرف اول رو دستی
تغییر بده چون اون مربوط به دستست».

قرارداد:
۱. کلید کد قطعه همان ۹ رقم است و دست کاربر است؛ سه حرف اول مال دستهٔ قطعه است (تب «دسته‌بندی‌ها»
   در صفحهٔ مدیریت) و از این‌جا تغییر نمی‌کند.
۲. قالب نهایی: **سه کاراکتر** پیشوند دسته + نه رقم = ۱۲ کاراکتر (`RES000000123`).
   [۰.۲.۱۹] به دستور صاحب پروژه پیشوند دیگر به «حرف انگلیسی» محدود نیست: هر سه کاراکتری که
   در «لیست‌ها و انبارها» تعریف شود می‌پذیریم — `#AB`، `_12`، `12A`، حرف کوچک، حرف فارسی …
   تنها فاصله و خط تیره و نقطه مجاز نیستند، چون همین‌ها جداکنندهٔ هنگام خواندن کد هستند
   (` prt-000 000123 ` را هم مثل قبل می‌خوانیم). هیچ کاراکتری از پیشوند کاربر حذف نمی‌شود.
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
# [۰.۲.۱۹] پیشوند دسته: هر سه کاراکتری جز فاصله/خط تیره/نقطه — «#»، «_» و رقم هم مجازند.
PREFIX_PATTERN = re.compile(r"^[^\s\-.]+$")
# جداکننده‌هایی که هنگام خواندن کد نادیده گرفته می‌شوند (نه «_»؛ چون خودش می‌تواند پیشوند باشد)
SEPARATORS = re.compile(r"[\s\-.]+")


def normalize_part_code(raw: Any) -> str:
    """ورودی کاربر را برای بررسی آماده می‌کند: بدون فاصله/خط تیره/نقطه، تمام بزرگ‌حرف.

    [۰.۲.۱۹] زیرخط (`_`) دیگر حذف نمی‌شود؛ خودش می‌تواند بخشی از پیشوند دسته باشد و پیش‌تر
    با حذف شدنش کد `_12…` به هم می‌ریخت.
    """
    if raw is None:
        return ""
    if not isinstance(raw, str):
        raise ValueError("کد قطعه باید متن باشد.")
    return SEPARATORS.sub("", raw).upper()


def normalize_prefix(raw: Any) -> str:
    """سه کاراکتر پیشوند دسته، هر چه کاربر تعریف کرده (`#AB`، `_12`، `12A`، `RES` …).

    [۰.۲.۱۹] دیگر به حرف انگلیسی محدود نیست و هیچ کاراکتری حذف نمی‌شود؛ فقط پیشوند خالی یا
    ناقص (کمتر/بیشتر از سه کاراکتر، یا دارای فاصله/خط تیره/نقطه) به پیش‌فرض `PRT` برمی‌گردد.
    """
    text = str(raw if raw is not None else "").strip().upper()
    return text if len(text) == LETTERS_COUNT and PREFIX_PATTERN.match(text) else FALLBACK_PREFIX


def code_prefix(raw: Any) -> str:
    """سه کاراکتر اول کد کاملِ ۳+۹؛ برای کد ناقص یا خالی رشتهٔ خالی."""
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
        "کد قطعه باید سه کاراکتر (همان پیشوند دسته) و بعد دقیقاً نه رقم باشد "
        "(نمونه: RES000000123، #AB000000123 یا _12000000123). "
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


def rename_code_references(cursor, part_id, old_code, new_code):
    """[۰.۲.۰۹] دستور صاحب پروژه: «اگر یک کد اصلاح شد، هر جای دیگر که از کد قبلی استفاده شده
    خودکار پیدا و اصلاح شود».

    کد قطعه در دو جای دیگر هم به‌صورت **متن** ذخیره می‌شود و با اصلاح کد خودکار عوض نمی‌شد:
      ۱) تاریخچه: `purchase_log.part_code` (هر سند ورود/خروج/ویرایش یک کپی از کد دارد)
      ۲) برگه‌های ورود: `entry_receipts.receipt_json` (کد داخل JSON برگهٔ انباردار)
    بقیهٔ جاها (پروژه‌ها، BOM، تفکیک انبارها) با `part_id` وصل‌اند و خودکار کد تازه را نشان می‌دهند.

    خروجی: شمارش سندهای اصلاح‌شده تا همان عدد در پیام موفقیت به کاربر گفته شود.
    """
    counts = {"history": 0, "receipts": 0}
    if not part_id or not old_code or not new_code or old_code == new_code:
        return counts
    condition = "part_id=%s AND (part_code=%s OR part_code IS NULL OR part_code='')"
    cursor.execute(f"SELECT COUNT(*) AS total FROM purchase_log WHERE {condition}", (int(part_id), old_code))
    row = cursor.fetchone()
    if isinstance(row, dict):
        counts["history"] = int(row.get("total") or row.get("COUNT(*)") or 0)
    else:
        counts["history"] = int((row or [0])[0] or 0)
    cursor.execute(f"UPDATE purchase_log SET part_code=%s WHERE {condition}", (new_code, int(part_id), old_code))

    import json
    cursor.execute(
        "SELECT request_id, receipt_json FROM entry_receipts WHERE receipt_json LIKE %s",
        (f"%{old_code}%",),
    )
    rows = cursor.fetchall() or []
    for row in rows:
        request_id = row["request_id"] if isinstance(row, dict) else row[0]
        raw = row["receipt_json"] if isinstance(row, dict) else row[1]
        try:
            receipt = json.loads(raw or "{}")
        except (TypeError, ValueError):
            continue
        changed = False
        for item in receipt.get("items") or []:
            if not isinstance(item, dict):
                continue
            if str(item.get("part_id")) == str(part_id) and item.get("part_code") == old_code:
                item["part_code"] = new_code
                changed = True
        if changed:
            cursor.execute(
                "UPDATE entry_receipts SET receipt_json=%s WHERE request_id=%s",
                (json.dumps(receipt, ensure_ascii=False), request_id),
            )
            counts["receipts"] += 1
    return counts
