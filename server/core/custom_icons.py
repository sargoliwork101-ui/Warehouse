# -*- coding: utf-8 -*-
# نسخه: 0.2.24
"""آیکون‌های SVG سفارشیِ امن و پایدار در دیتابیس.

این ماژول فقط با cursor کار می‌کند تا هم MySQL و هم دیتابیس آزمایشی SQLite را پشتیبانی کند.
SVG ورودی پس از parser، دوباره با یک allowlist ساخته می‌شود؛ متن خام کاربر هرگز مستقیم به
frontend یا چاپ فرستاده نمی‌شود.
"""
from __future__ import annotations

import json
import logging
import math
import re
import secrets
from typing import Any
from xml.etree import ElementTree as ET

logger = logging.getLogger(__name__)

MAX_SVG_BYTES = 128 * 1024
MAX_SVG_ELEMENTS = 500
MAX_SVG_DEPTH = 32
SVG_NAMESPACE = "http://www.w3.org/2000/svg"
CUSTOM_PREFIX = "custom:"
_ID_RE = re.compile(r"^[a-f0-9]{32}$")
_REF_RE = re.compile(r"^custom:([a-f0-9]{32})$")
_DOCTYPE_RE = re.compile(r"<!\s*(?:DOCTYPE|ENTITY)\b", re.IGNORECASE)
_DANGEROUS_VALUE_RE = re.compile(
    r"(?:javascript\s*:|vbscript\s*:|data\s*:|https?\s*:|ftp\s*:|file\s*:|"
    r"url\s*\(|@import|expression\s*\(|//|\\\\|<|>)",
    re.IGNORECASE,
)
_ALLOWED_TAGS = {"g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon"}
_COMMON_ATTRS = {
    "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
    "stroke-opacity", "fill-opacity", "opacity", "transform", "vector-effect",
    "shape-rendering", "color",
}
_TAG_ATTRS = {
    "g": set(),
    "path": {"d"},
    "rect": {"x", "y", "width", "height", "rx", "ry"},
    "circle": {"cx", "cy", "r"},
    "ellipse": {"cx", "cy", "rx", "ry"},
    "line": {"x1", "y1", "x2", "y2"},
    "polyline": {"points"},
    "polygon": {"points"},
}


class CustomIconInUseError(Exception):
    """آیکون هنوز در component_config یا project_config استفاده شده است."""


class SvgTooLargeError(ValueError):
    """فایل از سقف حافظه و دیتابیس بزرگ‌تر است."""


def custom_icon_table_ddl(is_mysql: bool = True) -> str:
    """DDL idempotent برای جدول آیکون‌های سفارشی."""
    if is_mysql:
        return (
            "CREATE TABLE IF NOT EXISTS custom_icons ("
            "id VARCHAR(64) PRIMARY KEY, "
            "label VARCHAR(255) NOT NULL, "
            "svg_text MEDIUMTEXT NOT NULL, "
            "created_at DATETIME DEFAULT CURRENT_TIMESTAMP"
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        )
    return (
        "CREATE TABLE IF NOT EXISTS custom_icons ("
        "id TEXT PRIMARY KEY, "
        "label TEXT NOT NULL, "
        "svg_text TEXT NOT NULL, "
        "created_at TEXT DEFAULT CURRENT_TIMESTAMP)"
    )


def icon_ref(icon_id: str) -> str:
    if not isinstance(icon_id, str) or not _ID_RE.fullmatch(icon_id):
        raise ValueError("شناسهٔ آیکون سفارشی معتبر نیست.")
    return f"{CUSTOM_PREFIX}{icon_id}"


def icon_id_from_ref(value: Any) -> str:
    if not isinstance(value, str):
        raise ValueError("مرجع آیکون سفارشی معتبر نیست.")
    match = _REF_RE.fullmatch(value)
    if not match:
        raise ValueError("مرجع آیکون سفارشی معتبر نیست.")
    return match.group(1)


def _validate_id(icon_id: Any) -> str:
    if not isinstance(icon_id, str) or not _ID_RE.fullmatch(icon_id):
        raise ValueError("شناسهٔ آیکون سفارشی معتبر نیست.")
    return icon_id


def _row_value(row: Any, key: str, index: int) -> Any:
    if isinstance(row, dict):
        return row.get(key)
    return row[index] if row is not None and len(row) > index else None


def _text(value: Any) -> str:
    if isinstance(value, bytes):
        return value.decode("utf-8")
    return value if isinstance(value, str) else str(value or "")


def _safe_label(value: Any) -> str:
    label = "".join(
        char for char in _text(value).replace("\x00", "")
        if char >= " " and char != "\x7f"
    ).strip()
    return label[:100] or "آیکون سفارشی"


def _local_name(name: Any) -> str:
    text = str(name or "")
    if text.startswith("{"):
        namespace, separator, local = text[1:].partition("}")
        if not separator or namespace != SVG_NAMESPACE:
            raise ValueError("نامspace SVG معتبر نیست.")
        return local
    return text


def _clean_value(value: Any) -> str:
    text = str(value or "").strip()
    if len(text) > 4096 or any(ord(char) < 32 and char not in "\t\n\r" for char in text):
        raise ValueError("مقدار ویژگی SVG معتبر نیست.")
    if _DANGEROUS_VALUE_RE.search(text):
        raise ValueError("ارجاع یا مقدار فعال در SVG مجاز نیست.")
    return text


def _attributes(element: ET.Element, tag: str, root: bool = False) -> dict[str, str]:
    allowed = {"viewBox"} if root else _COMMON_ATTRS | _TAG_ATTRS.get(tag, set())
    result: dict[str, str] = {}
    for raw_name, raw_value in element.attrib.items():
        try:
            name = _local_name(raw_name)
        except ValueError:
            continue
        if name not in allowed:
            continue
        try:
            result[name] = _clean_value(raw_value)
        except ValueError:
            # ویژگی فعال/خارجی حذف می‌شود؛ بقیهٔ شکل سالم حفظ می‌ماند.
            continue
    return result


def _view_box(element: ET.Element) -> str:
    raw = "0 0 24 24"
    for name, value in element.attrib.items():
        try:
            if _local_name(name) == "viewBox":
                raw = str(value)
                break
        except ValueError:
            continue
    parts = raw.replace(",", " ").split()
    if len(parts) != 4:
        return "0 0 24 24"
    try:
        numbers = [float(part) for part in parts]
    except ValueError:
        return "0 0 24 24"
    if not all(math.isfinite(number) for number in numbers) or numbers[2] <= 0 or numbers[3] <= 0:
        return "0 0 24 24"
    return " ".join(parts)


def _clean_node(element: ET.Element, depth: int, counter: list[int]) -> dict[str, Any] | None:
    if depth > MAX_SVG_DEPTH or counter[0] >= MAX_SVG_ELEMENTS:
        raise ValueError("ساختار SVG بیش از حد پیچیده است.")
    counter[0] += 1
    try:
        tag = _local_name(element.tag)
    except ValueError:
        return None
    if tag not in _ALLOWED_TAGS:
        # script، image، foreignObject، animate و هر تگ ناشناخته همراه subtree حذف می‌شوند.
        return None
    attrs = _attributes(element, tag)
    if tag != "g":
        return {"tag": tag, "attrs": attrs, "children": []}
    children = []
    for child in list(element):
        cleaned = _clean_node(child, depth + 1, counter)
        if cleaned:
            children.append(cleaned)
    if not children:
        return None
    return {"tag": tag, "attrs": attrs, "children": children}


def _shape_to_svg(shape: dict[str, Any]) -> str:
    root = ET.Element("svg", {
        "xmlns": SVG_NAMESPACE,
        "viewBox": shape["viewBox"],
        "fill": "none",
        "stroke": "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
    })

    def append(node: dict[str, Any], parent: ET.Element) -> None:
        element = ET.SubElement(parent, node["tag"], dict(node.get("attrs") or {}))
        for child in node.get("children") or []:
            append(child, element)

    for node in shape["nodes"]:
        append(node, root)
    return ET.tostring(root, encoding="unicode", short_empty_elements=True)


def sanitize_svg(raw: Any) -> tuple[str, dict[str, Any]]:
    """SVG را به نسخهٔ canonical امن تبدیل می‌کند و درخت قابل‌رندر برمی‌گرداند.

    فقط شکل‌های سادهٔ برداری و گروه‌ها پذیرفته‌اند. تگ‌های فعال، style، href، رویدادها و
    ارجاع‌های خارجی حذف می‌شوند؛ doctype و XML غیر-SVG رد می‌شوند.
    """
    if isinstance(raw, bytes):
        if len(raw) > MAX_SVG_BYTES:
            raise SvgTooLargeError("حجم فایل SVG از حد مجاز بیشتر است.")
        try:
            text = raw.decode("utf-8-sig")
        except UnicodeDecodeError as exc:
            raise ValueError("فایل SVG باید UTF-8 باشد.") from exc
    else:
        text = _text(raw).lstrip("\ufeff")
    payload = text.encode("utf-8")
    if len(payload) > MAX_SVG_BYTES:
        raise SvgTooLargeError("حجم فایل SVG از حد مجاز بیشتر است.")
    if _DOCTYPE_RE.search(text):
        raise ValueError("DOCTYPE و entity در SVG مجاز نیستند.")
    try:
        root = ET.fromstring(payload)
    except (ET.ParseError, ValueError) as exc:
        raise ValueError("فایل SVG معتبر نیست.") from exc
    try:
        if _local_name(root.tag) != "svg":
            raise ValueError("فایل باید یک SVG باشد.")
    except ValueError as exc:
        raise ValueError("فایل باید یک SVG باشد.") from exc

    counter = [0]
    nodes = []
    for child in list(root):
        cleaned = _clean_node(child, 1, counter)
        if cleaned:
            nodes.append(cleaned)
    if not nodes:
        raise ValueError("SVG هیچ شکل برداری سالمی ندارد.")
    shape = {"viewBox": _view_box(root), "nodes": nodes}
    svg = _shape_to_svg(shape)
    if len(svg.encode("utf-8")) > MAX_SVG_BYTES:
        raise ValueError("حجم SVG پس از پاک‌سازی از حد مجاز بیشتر است.")
    return svg, shape


def serialize_icon(row: Any) -> dict[str, Any]:
    """یک ردیف DB را دوباره sanitizer می‌کند تا حتی دادهٔ دست‌کاری‌شده هم امن بماند."""
    icon_id = _validate_id(_row_value(row, "id", 0))
    svg, shape = sanitize_svg(_row_value(row, "svg_text", 2))
    return {
        "id": icon_id,
        "name": icon_ref(icon_id),
        "label": _safe_label(_row_value(row, "label", 1)),
        "svg": svg,
        "shape": shape,
    }


def list_custom_icons(cursor) -> list[dict[str, Any]]:
    cursor.execute("SELECT id, label, svg_text FROM custom_icons ORDER BY created_at DESC, id DESC")
    return [serialize_icon(row) for row in cursor.fetchall() or []]


def get_custom_icon(cursor, icon_id: str) -> dict[str, Any] | None:
    icon_id = _validate_id(icon_id)
    cursor.execute("SELECT id, label, svg_text FROM custom_icons WHERE id=%s", (icon_id,))
    row = cursor.fetchone()
    return serialize_icon(row) if row else None


def create_custom_icon(cursor, label: Any, raw_svg: Any) -> dict[str, Any]:
    svg, shape = sanitize_svg(raw_svg)
    icon_id = secrets.token_hex(16)
    safe_label = _safe_label(label)
    cursor.execute(
        "INSERT INTO custom_icons (id, label, svg_text) VALUES (%s, %s, %s)",
        (icon_id, safe_label, svg),
    )
    return {
        "id": icon_id,
        "name": icon_ref(icon_id),
        "label": safe_label,
        "svg": svg,
        "shape": shape,
    }


def _contains_ref(value: Any, ref: str) -> bool:
    if isinstance(value, str):
        return value == ref
    if isinstance(value, dict):
        return any(_contains_ref(item, ref) for item in value.values())
    if isinstance(value, (list, tuple)):
        return any(_contains_ref(item, ref) for item in value)
    return False


def icon_reference_used(cursor, ref: str) -> bool:
    icon_id_from_ref(ref)  # فقط مرجع canonical پذیرفته می‌شود.
    cursor.execute(
        "SELECT `key`, `value` FROM app_config WHERE `key` IN (%s, %s)",
        ("component_config", "project_config"),
    )
    for row in cursor.fetchall() or []:
        raw = _row_value(row, "value", 1)
        try:
            value = json.loads(_text(raw)) if raw else {}
        except (TypeError, ValueError):
            logger.warning("Config invalid while checking custom icon reference: %s", _row_value(row, "key", 0))
            continue
        if _contains_ref(value, ref):
            return True
    return False


def delete_custom_icon(cursor, icon_id: str) -> bool:
    icon_id = _validate_id(icon_id)
    cursor.execute("SELECT id FROM custom_icons WHERE id=%s", (icon_id,))
    if not cursor.fetchone():
        return False
    ref = icon_ref(icon_id)
    if icon_reference_used(cursor, ref):
        raise CustomIconInUseError("این آیکون هنوز در تنظیمات دسته/لیست استفاده شده است؛ ابتدا آیکون را عوض کنید.")
    cursor.execute("DELETE FROM custom_icons WHERE id=%s", (icon_id,))
    return True
