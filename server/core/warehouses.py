# -*- coding: utf-8 -*-
# ==============================================================================
# نسخه: 0.2.28
# فایل: server/core/warehouses.py
#
# توضیحات کلی فایل:
# دادهٔ پایهٔ «انبار» و «آدرس‌های هر انبار» (قفسه/کشو). طبق اصول انبارداری دنیا:
# هر انبار آدرس‌های خودش را دارد و آدرس یک انبار برای انبار دیگر معنا ندارد.
# این مرحله فقط تعریف و اعتبارسنجی است؛ هیچ عدد موجودی‌ای با این ماژول عوض نمی‌شود.
# ==============================================================================

from typing import Any

DEFAULT_WAREHOUSE_NAME = "انبار اصلی"
MAX_NAME = 64
MAX_NOTE = 255


def _row_value(row: Any, key: str, index: int):
    if isinstance(row, dict):
        return row[key]
    return row[index]


def ensure_default_warehouse(cursor) -> int:
    """شناسهٔ انبار پیش‌فرض؛ اگر هیچ انباری نباشد یکی می‌سازد (نصب تازه یا دیتابیس آزمایشی)."""
    cursor.execute("SELECT id FROM warehouses WHERE is_default=1")
    row = cursor.fetchone()
    if row:
        return int(_row_value(row, "id", 0))
    cursor.execute("SELECT id FROM warehouses ORDER BY id")
    row = cursor.fetchone()
    if row:
        warehouse_id = int(_row_value(row, "id", 0))
        cursor.execute("UPDATE warehouses SET is_default=1 WHERE id=%s", (warehouse_id,))
        return warehouse_id
    cursor.execute(
        "INSERT INTO warehouses (name, note, is_default, is_active) VALUES (%s, %s, 1, 1)",
        (DEFAULT_WAREHOUSE_NAME, ""),
    )
    return int(cursor.lastrowid)


def clean_name(value: Any) -> str:
    return " ".join(str(value or "").split())[:MAX_NAME]


def list_warehouses(cursor) -> list[dict]:
    cursor.execute("SELECT id, name, note, is_default, is_active FROM warehouses ORDER BY is_default DESC, id")
    rows = cursor.fetchall() or []
    warehouses = []
    for row in rows:
        warehouses.append({
            "id": int(_row_value(row, "id", 0)),
            "name": _row_value(row, "name", 1),
            "note": _row_value(row, "note", 2) or "",
            "is_default": bool(int(_row_value(row, "is_default", 3) or 0)),
            "is_active": bool(int(_row_value(row, "is_active", 4) or 0)),
            "location_count": 0,
        })
    for item in warehouses:
        cursor.execute(
            "SELECT COUNT(*) AS total FROM warehouse_locations WHERE warehouse_id=%s",
            (item["id"],),
        )
        count_row = cursor.fetchone()
        item["location_count"] = int(_row_value(count_row, "total", 0) or 0)
    return warehouses


def find_by_name(cursor, name: str, exclude_id: int | None = None):
    cursor.execute("SELECT id FROM warehouses WHERE name=%s", (name,))
    row = cursor.fetchone()
    if not row:
        return None
    warehouse_id = int(_row_value(row, "id", 0))
    if exclude_id and warehouse_id == int(exclude_id):
        return None
    return warehouse_id


def save_warehouse(cursor, warehouse_id: Any, name: Any, note: Any = "",
                   is_default: Any = False) -> tuple[dict | None, str | None, int]:
    """ساخت یا ویرایش انبار. فقط یک انبار می‌تواند پیش‌فرض باشد."""
    clean = clean_name(name)
    if not clean:
        return None, "نام انبار الزامی است.", 400
    clean_note = str(note or "").strip()[:MAX_NOTE]
    try:
        target = int(warehouse_id) if warehouse_id not in (None, "") else None
    except (TypeError, ValueError):
        return None, "شناسهٔ انبار نامعتبر است.", 400

    duplicate = find_by_name(cursor, clean, exclude_id=target)
    if duplicate:
        return None, "این نام انبار تکراری است؛ نام دیگری بگذارید.", 400

    if target:
        cursor.execute("SELECT id FROM warehouses WHERE id=%s", (target,))
        if not cursor.fetchone():
            return None, "انبار یافت نشد.", 404
        cursor.execute("UPDATE warehouses SET name=%s, note=%s WHERE id=%s", (clean, clean_note, target))
    else:
        # اولین انبار خودکار پیش‌فرض می‌شود تا همیشه یک انبار پیش‌فرض وجود داشته باشد
        cursor.execute("SELECT COUNT(*) AS total FROM warehouses")
        total = int(_row_value(cursor.fetchone(), "total", 0) or 0)
        cursor.execute(
            "INSERT INTO warehouses (name, note, is_default, is_active) VALUES (%s, %s, %s, 1)",
            (clean, clean_note, 1 if total == 0 else 0),
        )
        target = int(cursor.lastrowid)

    if is_default:
        cursor.execute("UPDATE warehouses SET is_default=0")
        cursor.execute("UPDATE warehouses SET is_default=1 WHERE id=%s", (target,))
    return {"id": target, "name": clean}, None, 200


def set_active(cursor, warehouse_id: Any, active: Any) -> tuple[dict | None, str | None, int]:
    try:
        target = int(warehouse_id)
    except (TypeError, ValueError):
        return None, "شناسهٔ انبار نامعتبر است.", 400
    cursor.execute("SELECT id, is_default FROM warehouses WHERE id=%s", (target,))
    row = cursor.fetchone()
    if not row:
        return None, "انبار یافت نشد.", 404
    enabled = 1 if active else 0
    if not enabled and int(_row_value(row, "is_default", 1) or 0) == 1:
        return None, "انبار پیش‌فرض را نمی‌شود غیرفعال کرد.", 400
    cursor.execute("UPDATE warehouses SET is_active=%s WHERE id=%s", (enabled, target))
    return {"id": target, "is_active": bool(enabled)}, None, 200


def list_locations(cursor, warehouse_id: Any) -> list[dict]:
    cursor.execute(
        "SELECT id, name FROM warehouse_locations WHERE warehouse_id=%s ORDER BY sort_order, id",
        (int(warehouse_id),),
    )
    return [
        {"id": int(_row_value(row, "id", 0)), "name": _row_value(row, "name", 1)}
        for row in (cursor.fetchall() or [])
    ]


def add_location(cursor, warehouse_id: Any, name: Any) -> tuple[dict | None, str | None, int]:
    try:
        target = int(warehouse_id)
    except (TypeError, ValueError):
        return None, "شناسهٔ انبار نامعتبر است.", 400
    clean = clean_name(name)
    if not clean:
        return None, "نام آدرس الزامی است.", 400
    cursor.execute("SELECT id FROM warehouses WHERE id=%s", (target,))
    if not cursor.fetchone():
        return None, "انبار یافت نشد.", 404
    cursor.execute(
        "SELECT id FROM warehouse_locations WHERE warehouse_id=%s AND name=%s",
        (target, clean),
    )
    if cursor.fetchone():
        return None, "این آدرس در همین انبار تکراری است.", 400
    cursor.execute(
        "INSERT INTO warehouse_locations (warehouse_id, name, sort_order) VALUES (%s, %s, 0)",
        (target, clean),
    )
    return {"id": int(cursor.lastrowid), "name": clean}, None, 200


def delete_location(cursor, warehouse_id: Any, name: Any) -> tuple[bool, str | None, int]:
    try:
        target = int(warehouse_id)
    except (TypeError, ValueError):
        return False, "شناسهٔ انبار نامعتبر است.", 400
    clean = clean_name(name)
    if not clean:
        return False, "نام آدرس الزامی است.", 400
    cursor.execute(
        "SELECT id FROM warehouse_locations WHERE warehouse_id=%s AND name=%s",
        (target, clean),
    )
    if not cursor.fetchone():
        return False, "این آدرس در انبار پیدا نشد.", 404
    cursor.execute(
        "DELETE FROM warehouse_locations WHERE warehouse_id=%s AND name=%s",
        (target, clean),
    )
    return True, None, 200


def rename_location(cursor, warehouse_id: Any, location_id: Any, name: Any) -> tuple[dict | None, str | None, int]:
    """تغییر نام یک آدرس از همان انبار (شناسهٔ ردیف، نه نام)."""
    try:
        target = int(warehouse_id)
        loc_id = int(location_id)
    except (TypeError, ValueError):
        return None, "شناسهٔ آدرس نامعتبر است.", 400
    clean = clean_name(name)
    if not clean:
        return None, "نام آدرس الزامی است.", 400
    cursor.execute(
        "SELECT id FROM warehouse_locations WHERE id=%s AND warehouse_id=%s",
        (loc_id, target),
    )
    if not cursor.fetchone():
        return None, "این آدرس در انبار پیدا نشد.", 404
    cursor.execute(
        "SELECT id FROM warehouse_locations WHERE warehouse_id=%s AND name=%s AND id<>%s",
        (target, clean, loc_id),
    )
    if cursor.fetchone():
        return None, "این آدرس در همین انبار تکراری است.", 400
    cursor.execute("UPDATE warehouse_locations SET name=%s WHERE id=%s AND warehouse_id=%s",
                   (clean, loc_id, target))
    return {"id": loc_id, "name": clean}, None, 200


def reorder_locations(cursor, warehouse_id: Any, order: Any) -> tuple[dict | None, str | None, int]:
    """ترتیب نمایش آدرس‌ها را ذخیره می‌کند (همان ترتیبی که در فهرست آبشاری کاربر می‌آید)."""
    try:
        target = int(warehouse_id)
    except (TypeError, ValueError):
        return None, "شناسهٔ انبار نامعتبر است.", 400
    if not isinstance(order, list) or not order:
        return None, "ترتیب ارسالی نامعتبر است.", 400
    try:
        wanted = [int(item) for item in order]
    except (TypeError, ValueError):
        return None, "ترتیب ارسالی نامعتبر است.", 400
    cursor.execute("SELECT id FROM warehouse_locations WHERE warehouse_id=%s", (target,))
    current = {int(_row_value(row, "id", 0)) for row in (cursor.fetchall() or [])}
    if set(wanted) != current:
        return None, "فهرست آدرس‌ها با انبار هم‌خوان نیست؛ صفحه را بازخوانی کنید.", 400
    for index, loc_id in enumerate(wanted):
        cursor.execute(
            "UPDATE warehouse_locations SET sort_order=%s WHERE id=%s AND warehouse_id=%s",
            (index, loc_id, target),
        )
    return {"order": wanted}, None, 200


def import_legacy_addresses(cursor, config_locations=None) -> int:
    """آدرس‌های قدیمی برنامه را بدون به‌هم‌ریختگی به «انبار اصلی» می‌آورد.

    دو منبع: فهرست مشترک `component_config.General.locations` و آدرس‌هایی که روی
    خود قطعات ثبت شده‌اند (`parts.storage_location`). تکراری‌ها و فهرست‌های خالی
    نادیده گرفته می‌شوند و ترتیب فعلی انبار دست نمی‌خورد (تازه‌ها آخر اضافه می‌شوند).
    """
    names: list[str] = []
    seen: set[str] = set()

    def push(value) -> None:
        clean = clean_name(value)
        if clean and clean not in seen:
            seen.add(clean)
            names.append(clean)

    if isinstance(config_locations, str):
        config_locations = [config_locations]
    elif config_locations and not isinstance(config_locations, (list, tuple)):
        # مقدار نامعتبر قدیمی را به چند آدرس حرف‌به‌حرف تبدیل نمی‌کنیم.
        config_locations = []
    for item in (config_locations or []):
        push(item)
    cursor.execute(
        "SELECT DISTINCT storage_location FROM parts "
        "WHERE storage_location IS NOT NULL AND TRIM(storage_location) <> ''"
    )
    for row in (cursor.fetchall() or []):
        push(_row_value(row, "storage_location", 0))

    if not names:
        # آدرسی برای آوردن نیست (یا اتصال نتیجه‌ای برنمی‌گرداند): انبار تازه هم ساخته نمی‌شود.
        return 0
    default_id = ensure_default_warehouse(cursor)
    existing = {row["name"] for row in list_locations(cursor, default_id)}
    cursor.execute(
        "SELECT MAX(sort_order) AS top FROM warehouse_locations WHERE warehouse_id=%s",
        (default_id,),
    )
    top_row = cursor.fetchone()
    next_order = int(_row_value(top_row, "top", 0) or 0) + 1 if top_row else 1
    added = 0
    for name in names:
        if name in existing:
            continue
        cursor.execute(
            "INSERT INTO warehouse_locations (warehouse_id, name, sort_order) VALUES (%s, %s, %s)",
            (default_id, name, next_order),
        )
        next_order += 1
        added += 1
    return added


def retire_general_locations(cursor, component_config) -> bool:
    """آدرس‌های legacy را منتقل و کلید آن‌ها را از config حذف می‌کند.

    بازگشت `True` یعنی کلید وجود داشته و پس از انتقال موفق حذف شده است.
    این تابع برای migration و ذخیرهٔ تنظیمات استفاده می‌شود تا هیچ مسیر دیگری
    دوباره فهرست مشترک آدرس را فعال نکند.
    """
    if not isinstance(component_config, dict):
        return False
    general = component_config.get('General')
    if not isinstance(general, dict) or 'locations' not in general:
        return False
    import_legacy_addresses(cursor, general.get('locations') or [])
    general.pop('locations', None)
    return True


def location_belongs(cursor, warehouse_id: int, location: str) -> bool:
    if not location:
        return True
    cursor.execute(
        "SELECT id FROM warehouse_locations WHERE warehouse_id=%s AND name=%s",
        (int(warehouse_id), location),
    )
    return cursor.fetchone() is not None


def has_locations(cursor, warehouse_id: int) -> bool:
    cursor.execute(
        "SELECT COUNT(*) AS total FROM warehouse_locations WHERE warehouse_id=%s",
        (int(warehouse_id),),
    )
    return int(_row_value(cursor.fetchone(), "total", 0) or 0) > 0


def resolve_entry_warehouse(cursor, warehouse_id: Any, location: Any) -> tuple[int | None, str | None, int]:
    """انبارِ یک ثبت ورود را تعیین و آدرس را با همان انبار چک می‌کند.

    بدون `warehouse_id` رفتار قبلی حفظ می‌شود (انبار پیش‌فرض) تا کلاینت قدیمی نشکند.
    """
    if warehouse_id in (None, ""):
        default_id = ensure_default_warehouse(cursor)
        return default_id, None, 200
    try:
        target = int(warehouse_id)
    except (TypeError, ValueError):
        return None, "شناسهٔ انبار نامعتبر است.", 400
    cursor.execute("SELECT id, is_active FROM warehouses WHERE id=%s", (target,))
    row = cursor.fetchone()
    if not row:
        return None, "انبار انتخاب‌شده یافت نشد.", 404
    if not int(_row_value(row, "is_active", 1) or 0):
        return None, "این انبار غیرفعال است؛ انبار دیگری انتخاب کنید.", 400
    address = str(location or "").strip()
    if address and has_locations(cursor, target) and not location_belongs(cursor, target, address):
        return None, "این آدرس به انبار انتخاب‌شده تعلق ندارد؛ آدرس این انبار را انتخاب کنید.", 400
    return target, None, 200
