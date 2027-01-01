# -*- coding: utf-8 -*-
# ==============================================================================
# نسخه: 0.2.14
# فایل: server/core/warehouse_stock.py
#
# توضیحات کلی فایل:
# موجودی هر قطعه در هر انبار (مرحلهٔ دوم چند انباره شدن).
# اصولی که پیاده شده است (طبق قانون ۱۶):
#   • موجودی هر انبار جدا نگه داشته می‌شود (`part_stock`)، نه یک عدد مشترک.
#   • هر تغییر با یک سند ثبت می‌شود: نوع، تعداد، انبار، کاربر، مرجع و زمان (`stock_moves`).
#   • موجودی منفی در هیچ انباری مجاز نیست.
#   • جمع کل قطعه در `parts.quantity` از جمع همین اسناد ساخته می‌شود، نه دستی.
#   • هیچ موجودی‌ای خودکار ساخته نمی‌شود؛ فقط با ثبت کاربر یا تراز افتتاحیه در مهاجرت.
# ==============================================================================

from typing import Any

from server.core.warehouses import DEFAULT_WAREHOUSE_NAME, ensure_default_warehouse

MAX_REFERENCE = 128
MAX_NOTE = 255


def _value(row: Any, key: str, index: int = 0):
    if row is None:
        return None
    if isinstance(row, dict):
        return row.get(key)
    return row[index]


def quantity_in(cursor, part_id: int, warehouse_id: int) -> int:
    """موجودی یک قطعه در یک انبار؛ اگر ردیفی نباشد صفر است."""
    cursor.execute(
        "SELECT quantity FROM part_stock WHERE part_id=%s AND warehouse_id=%s",
        (int(part_id), int(warehouse_id)),
    )
    row = cursor.fetchone()
    return int(_value(row, "quantity") or 0)


def _has_row(cursor, part_id: int, warehouse_id: int) -> bool:
    cursor.execute(
        "SELECT id FROM part_stock WHERE part_id=%s AND warehouse_id=%s",
        (int(part_id), int(warehouse_id)),
    )
    return cursor.fetchone() is not None


def record_move(cursor, part_id: int, warehouse_id: int, quantity: int, kind: str,
                reference: str = "", username: str = "", note: str = "",
                created_at: str = "", log_id: int | None = None) -> None:
    """ثبت سند حرکت (بدون تغییر موجودی)."""
    cursor.execute(
        "INSERT INTO stock_moves (part_id, warehouse_id, kind, quantity, reference, note, username, created_at, log_id) "
        "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (
            int(part_id), int(warehouse_id), str(kind or "adjust")[:16], int(quantity),
            str(reference or "")[:MAX_REFERENCE], str(note or "")[:MAX_NOTE],
            str(username or "")[:64], created_at or "",
            int(log_id) if log_id else None,
        ),
    )


def default_warehouse_id(cursor) -> int:
    """انبار پیش‌فرض (جایی که مسیرهای بدون انتخاب انبار در آن ثبت می‌شوند)."""
    return ensure_default_warehouse(cursor)


def log_moves(cursor, log_id: int) -> tuple[int | None, int]:
    """انبار و جمع اثر یک سند تاریخچه (`purchase_log.log_id`) روی موجودی."""
    cursor.execute("SELECT warehouse_id, quantity FROM stock_moves WHERE log_id=%s", (int(log_id),))
    rows = cursor.fetchall() or []
    if not rows:
        return None, 0
    warehouse_id = int(_value(rows[0], "warehouse_id") or 0) or None
    return warehouse_id, sum(int(_value(row, "quantity") or 0) for row in rows)


def apply_change(cursor, part_id: int, warehouse_id: int, quantity: int, kind: str,
                 reference: str = "", username: str = "", note: str = "",
                 location: str = "", created_at: str = "",
                 log_id: int | None = None) -> tuple[int | None, str | None, int]:
    """افزودن/کاستن موجودی یک انبار + ثبت سند.

    خروجی: (موجودی تازهٔ همان انبار، پیام خطا، کد وضعیت). موجودی منفی رد می‌شود.
    """
    try:
        delta = int(quantity)
    except (TypeError, ValueError):
        return None, "تعداد نامعتبر است.", 400
    if delta == 0:
        return quantity_in(cursor, part_id, warehouse_id), None, 200

    current = quantity_in(cursor, part_id, warehouse_id)
    new_quantity = current + delta
    if new_quantity < 0:
        return None, (
            f"موجودی این قطعه در این انبار {current} عدد است؛ برداشت {abs(delta)} عدد ممکن نیست."
        ), 400

    if _has_row(cursor, part_id, warehouse_id):
        cursor.execute(
            "UPDATE part_stock SET quantity=%s WHERE part_id=%s AND warehouse_id=%s",
            (new_quantity, int(part_id), int(warehouse_id)),
        )
    else:
        cursor.execute(
            "INSERT INTO part_stock (part_id, warehouse_id, quantity) VALUES (%s, %s, %s)",
            (int(part_id), int(warehouse_id), new_quantity),
        )
    if location:
        cursor.execute(
            "UPDATE part_stock SET location=%s WHERE part_id=%s AND warehouse_id=%s",
            (str(location)[:64], int(part_id), int(warehouse_id)),
        )
    record_move(cursor, part_id, warehouse_id, delta, kind, reference, username, note, created_at, log_id)
    return new_quantity, None, 200


def find_part_by_code(cursor, part_code: str):
    """پیدا کردن قطعه با کد انبار (همان کدی که کاربر تایپ می‌کند)."""
    code = str(part_code or "").strip().upper()
    if not code:
        return None
    cursor.execute("SELECT id, part_code, val FROM parts WHERE UPPER(part_code)=%s", (code,))
    row = cursor.fetchone()
    if not row:
        return None
    return {
        "id": int(_value(row, "id", 0)),
        "part_code": _value(row, "part_code", 1) or "",
        "val": _value(row, "val", 2) or "",
    }


def transfer(cursor, part_id: int, from_warehouse: int, to_warehouse: int, quantity: int,
             reference: str = "", username: str = "", note: str = "",
             created_at: str = "") -> tuple[dict | None, str | None, int]:
    """انتقال موجودی بین دو انبار: دو سند (خروج از مبدأ، ورود به مقصد) در یک تراکنش.

    جمع کل قطعه عوض نمی‌شود؛ فقط جای موجودی تغییر می‌کند.
    """
    try:
        source = int(from_warehouse)
        target = int(to_warehouse)
        qty = int(quantity)
    except (TypeError, ValueError):
        return None, "اطلاعات انتقال نامعتبر است.", 400
    if source == target:
        return None, "انبار مبدأ و مقصد باید متفاوت باشند.", 400
    if qty <= 0:
        return None, "تعداد انتقال باید عدد صحیح و مثبت باشد.", 400

    available = quantity_in(cursor, part_id, source)
    if available < qty:
        return None, (
            f"موجودی این قطعه در انبار مبدأ {available} عدد است؛ انتقال {qty} عدد ممکن نیست."
        ), 400

    for warehouse_id, delta, kind in ((source, -qty, "transfer_out"), (target, qty, "transfer_in")):
        _, error, status = apply_change(
            cursor, part_id, warehouse_id, delta, kind,
            reference=reference, username=username, note=note, created_at=created_at,
        )
        if error:
            return None, error, status
    sync_total(cursor, part_id)
    return {
        "part_id": int(part_id),
        "quantity": qty,
        "from": {"id": source, "quantity": quantity_in(cursor, part_id, source)},
        "to": {"id": target, "quantity": quantity_in(cursor, part_id, target)},
        "total": total_in_stock(cursor, part_id),
    }, None, 200


def total_in_stock(cursor, part_id: int) -> int:
    cursor.execute("SELECT quantity FROM part_stock WHERE part_id=%s", (int(part_id),))
    rows = cursor.fetchall() or []
    return sum(int(_value(row, "quantity") or 0) for row in rows)


def has_stock_rows(cursor, part_id: int) -> bool:
    cursor.execute("SELECT id FROM part_stock WHERE part_id=%s", (int(part_id),))
    return cursor.fetchone() is not None


def sync_total(cursor, part_id: int) -> int | None:
    """جمع کل قطعه را از روی اسناد همهٔ انبارها می‌نویسد.

    اگر هیچ ردیف موجودی (هیچ سندی) برای این قطعه نباشد دست به `parts.quantity` نمی‌زند
    تا عدد قدیمی صفر نشود.
    """
    if not has_stock_rows(cursor, part_id):
        return None
    total = total_in_stock(cursor, part_id)
    cursor.execute("UPDATE parts SET quantity=%s WHERE id=%s", (total, int(part_id)))
    return total


def breakdown(cursor, part_id: int) -> dict:
    """موجودی یک قطعه در همهٔ انبارها (برای نمایش «جمع کل + تفکیک هر انبار»)."""
    cursor.execute(
        "SELECT w.id AS warehouse_id, w.name AS name, w.is_default AS is_default, "
        "ps.quantity AS quantity, ps.location AS location "
        "FROM warehouses w LEFT JOIN part_stock ps "
        "ON ps.warehouse_id = w.id AND ps.part_id = %s "
        "ORDER BY w.is_default DESC, w.id",
        (int(part_id),),
    )
    rows = cursor.fetchall() or []
    warehouses = []
    total = 0
    for row in rows:
        quantity = int(_value(row, "quantity") or 0)
        total += quantity
        warehouses.append({
            "id": int(_value(row, "warehouse_id") or 0),
            "name": _value(row, "name") or "",
            "is_default": bool(int(_value(row, "is_default") or 0)),
            "quantity": quantity,
            "location": _value(row, "location") or "",
        })
    return {"part_id": int(part_id), "total": total, "warehouses": warehouses}


def _set_quantity(cursor, part_id: int, warehouse_id: int, quantity: int) -> None:
    """نوشتن موجودی یک انبار (ردیف بساز یا به‌روز کن)."""
    if _has_row(cursor, part_id, warehouse_id):
        cursor.execute(
            "UPDATE part_stock SET quantity=%s WHERE part_id=%s AND warehouse_id=%s",
            (int(quantity), int(part_id), int(warehouse_id)),
        )
    else:
        cursor.execute(
            "INSERT INTO part_stock (part_id, warehouse_id, quantity) VALUES (%s, %s, %s)",
            (int(part_id), int(warehouse_id), int(quantity)),
        )


def _warehouse_order(cursor, default_id: int) -> list[int]:
    """انبار پیش‌فرض اول، بقیه به ترتیب شناسه."""
    cursor.execute("SELECT id FROM warehouses ORDER BY id")
    ids = []
    for row in (cursor.fetchall() or []):
        warehouse_id = int(_value(row, "id", 0) or 0)
        if warehouse_id and warehouse_id != int(default_id):
            ids.append(warehouse_id)
    return [int(default_id)] + ids


def reconcile_with_totals(cursor, created_at: str = "") -> int:
    """تراز موجودی: جمع انبارها را با عدد کل هر قطعه یکی می‌کند.

    چرا: تا ۰.۱۹۴ اگر تراز افتتاحیه انجام نشده بود، عدد لیست (جمع قطعه) از تفکیک
    انبارها می‌افتاد و کاربر «۰ در همهٔ انبارها» می‌دید. این تابع اختلاف را در
    «انبار اصلی» می‌نشاند و برایش سند `opening` می‌گذارد؛ اگر جمع انبارها بیشتر از
    عدد کل باشد، از انبار اصلی (و بعد بقیه) کم می‌کند تا هیچ عددی منفی نشود.
    """
    default_id = ensure_default_warehouse(cursor)
    cursor.execute("SELECT id, quantity FROM parts")
    parts = cursor.fetchall() or []
    fixed = 0
    for part in parts:
        part_id = int(_value(part, "id", 0) or 0)
        if not part_id:
            continue
        target = int(_value(part, "quantity", 1) or 0)
        difference = target - total_in_stock(cursor, part_id)
        if difference == 0:
            continue
        if difference > 0:
            current = quantity_in(cursor, part_id, default_id)
            _set_quantity(cursor, part_id, default_id, current + difference)
            record_move(cursor, part_id, default_id, difference, "opening",
                        DEFAULT_WAREHOUSE_NAME, "", "تراز موجودی قبلی در انبار اصلی", created_at)
            fixed += 1
            continue
        remaining = -difference
        for warehouse_id in _warehouse_order(cursor, default_id):
            have = quantity_in(cursor, part_id, warehouse_id)
            take = min(have, remaining)
            if take <= 0:
                continue
            _set_quantity(cursor, part_id, warehouse_id, have - take)
            record_move(cursor, part_id, warehouse_id, -take, "adjust",
                        DEFAULT_WAREHOUSE_NAME, "", "تراز منفی موجودی انبارها", created_at)
            remaining -= take
            if remaining == 0:
                break
        fixed += 1 if remaining == 0 else 0
    return fixed


def opening_balances(cursor, created_at: str = "") -> int:
    """تراز افتتاحیه: اختلاف موجودی قدیمی و اسناد را یک‌بار در انبار پیش‌فرض ثبت می‌کند.

    فقط در مهاجرت صدا زده می‌شود؛ عدد بی‌دلیل ساخته نمی‌شود، بلکه همان موجودی قبلی
    به شکل یک سند افتتاحیه رسمی می‌آید.
    """
    cursor.execute("SELECT id, quantity FROM parts")
    parts = cursor.fetchall()
    if not parts:
        # اتصال‌هایی که نتیجهٔ SELECT برنمی‌گردانند (یا دیتابیس خالی): کاری برای اصلاح نیست.
        return 0
    default_id = ensure_default_warehouse(cursor)
    fixed = 0
    for part in parts:
        part_id = int(_value(part, "id", 0) or 0)
        old_quantity = int(_value(part, "quantity", 1) or 0)
        if not part_id:
            continue
        documented = total_in_stock(cursor, part_id)
        difference = old_quantity - documented
        if difference == 0:
            continue
        new_default = quantity_in(cursor, part_id, default_id) + difference
        if new_default < 0:
            continue
        if _has_row(cursor, part_id, default_id):
            cursor.execute(
                "UPDATE part_stock SET quantity=%s WHERE part_id=%s AND warehouse_id=%s",
                (new_default, part_id, default_id),
            )
        else:
            cursor.execute(
                "INSERT INTO part_stock (part_id, warehouse_id, quantity) VALUES (%s, %s, %s)",
                (part_id, default_id, new_default),
            )
        record_move(cursor, part_id, default_id, difference, "opening",
                    DEFAULT_WAREHOUSE_NAME, "", "انتقال/اصلاح موجودی نسخهٔ قبل", created_at)
        fixed += 1
    return fixed


def asset_summary(cursor, part_meta: dict):
    """[۰.۲۰۴] ارزش و تعداد دارایی هر انبار برای صفحهٔ «موجودی و آمار».

    منبع اعداد فقط `part_stock` است (همان منبعی که کارت تفکیک انبارها می‌خواند)،
    پس عدد هر انبار همیشه با تفکیک همان قطعه یکی است.

    ورودی `part_meta`: {part_id: {'value': ارزش یک عدد به تومان, 'type': نام دسته}}
    خروجی: (فهرست انبارها به ترتیب انبار پیش‌فرض، جمع تعدادِ تخصیص‌یافته به انبارها)
    """
    cursor.execute("SELECT id, name, is_default, is_active FROM warehouses ORDER BY is_default DESC, id")
    warehouses = []
    by_id = {}
    for row in cursor.fetchall() or []:
        warehouse = {
            "id": int(_value(row, "id", 0) or 0),
            "name": _value(row, "name", 1) or "",
            "is_default": bool(int(_value(row, "is_default", 2) or 0)),
            "is_active": bool(int(_value(row, "is_active", 3) or 0)),
            "items": 0,
            "quantity": 0,
            "value_toman": 0.0,
            "categories": {},
        }
        warehouses.append(warehouse)
        by_id[warehouse["id"]] = warehouse

    cursor.execute("SELECT part_id, warehouse_id, quantity FROM part_stock")
    allocated = 0
    for row in cursor.fetchall() or []:
        warehouse_id = int(_value(row, "warehouse_id", 1) or 0)
        warehouse = by_id.get(warehouse_id)
        quantity = int(_value(row, "quantity", 2) or 0)
        if warehouse is None or quantity <= 0:
            continue
        meta = part_meta.get(int(_value(row, "part_id", 0) or 0)) or {}
        value = float(meta.get("value") or 0) * quantity
        category = meta.get("type") or "Uncategorized"
        warehouse["items"] += 1
        warehouse["quantity"] += quantity
        warehouse["value_toman"] += value
        bucket = warehouse["categories"].setdefault(category, {"count": 0, "value": 0.0})
        bucket["count"] += quantity
        bucket["value"] += value
        allocated += quantity
    return warehouses, allocated
