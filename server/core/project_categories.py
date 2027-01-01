# -*- coding: utf-8 -*-
# نسخه: 0.2.23
"""تنظیمات مستقل دسته‌ها و لیست‌های پروژه و قواعد مشترک کد پروژه.

این ماژول intentionally فقط به تنظیمات پروژه می‌پردازد؛ `component_config` مربوط به
قطعات همان قرارداد قبلی خود را حفظ می‌کند. کدهای قطعه و پروژه در دو جدول جدا ولی
در یک فضای یکتا بررسی می‌شوند.
"""
from __future__ import annotations

from copy import deepcopy
import json
import re
from typing import Any

from server.core import config
from server.core.project_codes import (
    find_code_owner,
    normalize_project_code,
    validate_project_code,
)

PROJECT_CONFIG_KEY = "project_config"
DEFAULT_PROJECT_CATEGORY = "PRJ"
PROJECT_LIST_KEYS = (
    "units", "paramOptions", "tolerances", "packages", "techs",
    "list5", "list6", "list7", "list8", "list9", "list10",
)
_SEPARATORS = re.compile(r"[\s\-.]+")


def default_project_config() -> dict[str, Any]:
    return deepcopy(config.DEFAULT_PROJECT_CONFIG)


def _value(row: Any) -> Any:
    if row is None:
        return None
    if isinstance(row, dict):
        return row.get("value")
    return row[0] if row else None


def load_project_config(cursor) -> dict[str, Any]:
    """تنظیمات پروژه را بدون تغییر دادن `component_config` برمی‌گرداند."""
    cursor.execute("SELECT `value` FROM app_config WHERE `key` = %s", (PROJECT_CONFIG_KEY,))
    raw = _value(cursor.fetchone())
    if raw is None:
        return default_project_config()
    try:
        stored = json.loads(raw) if isinstance(raw, str) else raw
    except (TypeError, ValueError):
        stored = None
    if not isinstance(stored, dict):
        return default_project_config()
    # یک config کاملاً خالی نباید فرم پروژه را با سرور ناسازگار کند: همان
    # دستهٔ پیش‌فرض PRJ را برمی‌گردانیم که فرم fallback هم از آن استفاده می‌کند.
    if not stored:
        return default_project_config()
    # فهرست‌ها و تنظیمات هر فیلد را برای دسته‌های قدیمی هم کامل می‌کنیم؛ کلید دسته
    # حذف‌شده را دوباره نمی‌سازیم، چون حذف دسته یکی از قابلیت‌های مدیریت است.
    result = deepcopy(stored)
    for category, settings in result.items():
        if not isinstance(settings, dict):
            result[category] = settings = {}
        for list_name in PROJECT_LIST_KEYS:
            if not isinstance(settings.get(list_name), list):
                settings[list_name] = []
        if not isinstance(settings.get("fields"), dict):
            settings["fields"] = {}
        settings.setdefault("label", category)
        settings.setdefault("icon", "briefcase")
        settings.setdefault("priority", 0)
    return result


def save_project_config(cursor, value: dict[str, Any]) -> None:
    cursor.execute(
        "INSERT INTO app_config (`key`, `value`) VALUES (%s, %s) "
        "ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)",
        (PROJECT_CONFIG_KEY, json.dumps(value, ensure_ascii=False)),
    )


def prefix_text(value: Any) -> str:
    """پیشوند را برای مقایسه سراسری استاندارد می‌کند، بدون محدود کردن طول legacy."""
    if value is None:
        return ""
    return str(value).strip().upper()


def category_prefix(category: str, settings: dict[str, Any] | None = None) -> str:
    settings = settings or {}
    raw = prefix_text(settings.get("prefix"))
    if raw:
        return raw
    # دستهٔ پیش‌فرض پروژه از ابتدا PRJ است. دسته‌های جدید بدون پیشوند باید در
    # فرم مدیریت مقدار بگیرند؛ این fallback فقط برای دستهٔ پایه استفاده می‌شود.
    return DEFAULT_PROJECT_CATEGORY if category == DEFAULT_PROJECT_CATEGORY else ""


def validate_global_prefixes(parts_config: dict[str, Any], projects_config: dict[str, Any]):
    """تکرار پیشوند صریح در قطعات/پروژه‌ها را قبل از هر نوشتی رد می‌کند.

    دسته‌های قدیمی بدون `prefix` مقدار پیش‌فرض PRT دارند و برای سازگاری با داده‌های
    موجود در این بررسی وارد نمی‌شوند؛ پیشوندی که کاربر explicitly تعریف کرده باشد،
    در هر دو گروه و بین آن‌ها یکتا است.
    """
    seen: dict[str, str] = {}
    for scope, value in (("قطعات", parts_config or {}), ("پروژه‌ها", projects_config or {})):
        if not isinstance(value, dict):
            continue
        for category, settings in value.items():
            if not isinstance(settings, dict):
                continue
            prefix = prefix_text(settings.get("prefix"))
            if not prefix:
                continue
            if prefix in seen:
                return {
                    "field": "prefix",
                    "error": (
                        f"پیشوند «{prefix}» تکراری است؛ همین پیشوند برای دستهٔ "
                        f"«{seen[prefix]}» ({scope} یا گروه قبلی) استفاده شده است. "
                        "کد قطعه و پروژه در تمام انبار یکتا است."
                    ),
                }
            seen[prefix] = f"{category} ({scope})"
    return None


def parse_attributes(raw: Any) -> dict[str, Any]:
    if isinstance(raw, dict):
        return deepcopy(raw)
    if not raw:
        return {}
    try:
        value = json.loads(raw) if isinstance(raw, str) else raw
    except (TypeError, ValueError):
        return {}
    return deepcopy(value) if isinstance(value, dict) else {}


def validate_attributes(settings: dict[str, Any] | None, raw: Any):
    """مقادیر انتخاب‌شدهٔ لیست‌های پروژه را پاک و الزامی‌ها را بررسی می‌کند."""
    settings = settings or {}
    attributes = parse_attributes(raw)
    cleaned: dict[str, str] = {}
    for key, value in attributes.items():
        if key not in PROJECT_LIST_KEYS:
            return None, f"فیلد «{key}» در دستهٔ پروژه تعریف نشده است."
        if value is None:
            value = ""
        if isinstance(value, (dict, list, tuple)) or isinstance(value, bool):
            return None, f"مقدار فیلد «{key}» معتبر نیست."
        cleaned[key] = str(value).strip()
    fields = settings.get("fields") if isinstance(settings.get("fields"), dict) else {}
    for key, field in fields.items():
        if not isinstance(field, dict) or not field.get("required"):
            continue
        # همان قاعدهٔ فرم: فیلد پنهان، حتی اگر تنظیم legacyِ required داشته باشد،
        # نمی‌تواند کاربر را وادار به پر کردن مقداری کند که نمی‌بیند.
        if field.get("visible") is False:
            continue
        if not cleaned.get(key, "").strip():
            return None, f"فیلد «{key}» در دستهٔ پروژه الزامی است."
    return cleaned, None


def compact_code(raw: Any) -> str:
    try:
        return _SEPARATORS.sub("", normalize_project_code(raw))
    except ValueError:
        return ""


def code_with_prefix(raw: Any, prefix: str) -> str | None:
    """پیشوند را عوض می‌کند و دقیقاً نه رقم پایانی را حفظ می‌کند.

    فقط کد ۱۲ کاراکتری یا نه رقمِ تنها پذیرفته می‌شود؛ بنابراین عدد ناقص یا کد
    خارج از قالب به‌طور خاموش کوتاه نمی‌شود.
    """
    code = compact_code(raw)
    prefix = prefix_text(prefix)
    if not prefix or len(prefix) != 3:
        return None
    if len(code) == 12 and code[-9:].isdigit():
        return f"{prefix}{code[-9:]}"
    if len(code) == 9 and code.isdigit():
        return f"{prefix}{code}"
    return None


def resolve_category_project_code(
    cursor,
    raw: Any,
    existing_code: Any = "",
    prefix: str = DEFAULT_PROJECT_CATEGORY,
    project_id: Any = None,
    required: bool = True,
):
    """حل کد پروژه وقتی دسته در درخواست صریح آمده است.

    خروجی همان قرارداد `resolve_project_code` است: `(کد، پیام، status)`.
    کد خالی در ویرایش یعنی حفظ/اصلاح کد قبلی؛ در ساخت تازه الزامی است.
    """
    try:
        submitted = normalize_project_code(raw)
        existing = normalize_project_code(existing_code)
    except ValueError:
        return None, "کد پروژه باید متن باشد.", 400
    prefix = prefix_text(prefix)
    if len(prefix) != 3 or not prefix or _SEPARATORS.search(prefix):
        return None, "پیشوند دستهٔ پروژه باید سه کاراکتر بدون فاصله، خط تیره یا نقطه باشد.", 400

    if not submitted and not existing:
        if required:
            return None, "کد پروژه الزامی است: سه کاراکتر و نه رقم (نمونه: PRJ000000001).", 400
        return None, None, 200

    base = submitted or existing
    target = code_with_prefix(base, prefix)
    if target is None:
        # ویرایش بی‌ربط یک رکورد قدیمی نباید به‌خاطر کد نامتعارف رد شود؛ ولی
        # اگر کاربر خودش کد نامعتبر بفرستد حتماً خطا می‌گیرد.
        if not submitted and existing:
            return existing, None, 200
        _code, error = validate_project_code(base)
        return None, error or "کد پروژه با پیشوند دسته سازگار نیست.", 400

    owner = find_code_owner(cursor, target, project_id=project_id)
    if owner:
        return None, owner, 409
    return target, None, 200
