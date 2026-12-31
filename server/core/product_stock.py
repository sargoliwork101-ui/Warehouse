# -*- coding: utf-8 -*-
# ==============================================================================
# نسخه: 0.2.11
# فایل: server/core/product_stock.py
#
# توضیحات کلی فایل:
# انبار محصول (کالای ساخته‌شده). هر پروژه‌ای که «کد محصول» دارد می‌تواند با ثبت دستی
# موجودی بگیرد؛ موجودی هرگز خودکار ساخته نمی‌شود (تصمیم صاحب پروژه: «موجودی فیک» نه).
# هر ورود یک سند در `product_moves` می‌گذارد و موجودیِ `product_stock` جمع همان سندهاست؛
# پس هر عدد سابقه دارد و قابل حسابرسی است — همان کاری که نرم‌افزارهای انبارداری می‌کنند.
# ==============================================================================

from typing import Any

from server.core.warehouses import DEFAULT_WAREHOUSE_NAME, ensure_default_warehouse

# سقف یک رسید؛ عددهای بزرگ‌تر تقریباً همیشه اشتباه تایپی هستند
MAX_RECEIPT = 1_000_000

MOVE_KINDS = ("in", "out", "adjust")


def as_positive_int(value: Any) -> int | None:
    """عدد صحیح مثبت از ورودی مرورگر؛ هر چیز دیگری (اعشار، متن، صفر، منفی) رد می‌شود."""
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value if 0 < value <= MAX_RECEIPT else None
    if isinstance(value, float):
        return int(value) if value.is_integer() and 0 < value <= MAX_RECEIPT else None
    if isinstance(value, str):
        text = value.strip().replace("٫", "").replace(",", "")
        if not text or not text.isdigit():
            return None
        number = int(text)
        return number if 0 < number <= MAX_RECEIPT else None
    return None


def load_stock(cursor) -> dict[int, int]:
    """موجودی همهٔ محصول‌ها یک‌جا: {project_id: quantity}."""
    cursor.execute("SELECT project_id, quantity FROM product_stock")
    stock: dict[int, int] = {}
    for row in (cursor.fetchall() or []):
        if isinstance(row, dict):
            stock[int(row["project_id"])] = int(row["quantity"] or 0)
        else:
            stock[int(row[0])] = int(row[1] or 0)
    return stock


def project_stock(cursor, project_id: int) -> int:
    """موجودی یک محصول (صفر اگر هنوز هیچ ورودی ثبت نشده باشد)."""
    cursor.execute("SELECT quantity FROM product_stock WHERE project_id=%s", (project_id,))
    row = cursor.fetchone()
    if not row:
        return 0
    return int((row["quantity"] if isinstance(row, dict) else row[0]) or 0)


def list_moves(cursor, project_id: int, limit: int = 50) -> list[dict]:
    """سابقهٔ حرکات یک محصول، جدیدترین اول."""
    cursor.execute(
        "SELECT pm.id, pm.project_id, pm.warehouse_id, pm.kind, pm.quantity, pm.note, "
        "pm.username, pm.created_at, w.name AS warehouse_name "
        "FROM product_moves pm LEFT JOIN warehouses w ON w.id = pm.warehouse_id "
        "WHERE pm.project_id=%s ORDER BY pm.id DESC",
        (project_id,),
    )
    rows = cursor.fetchall() or []
    moves = []
    for row in rows[:limit]:
        item = dict(row) if isinstance(row, dict) else {
            "id": row[0], "project_id": row[1], "warehouse_id": row[2], "kind": row[3],
            "quantity": row[4], "note": row[5], "username": row[6], "created_at": row[7],
        }
        if item.get("created_at") is not None and not isinstance(item["created_at"], str):
            item["created_at"] = str(item["created_at"])
        item["quantity"] = int(item["quantity"] or 0)
        item["warehouse_name"] = item.get("warehouse_name") or ""
        moves.append(item)
    return moves


def _row_value(row: Any, key: str, index: int = 0):
    if row is None:
        return None
    return row.get(key) if isinstance(row, dict) else row[index]


def warehouse_quantity(cursor, project_id: int, warehouse_id: int) -> int:
    """موجودی یک محصول در یک انبار؛ اگر ردیفی نباشد صفر است."""
    cursor.execute(
        "SELECT quantity FROM product_stock_warehouse WHERE project_id=%s AND warehouse_id=%s",
        (int(project_id), int(warehouse_id)),
    )
    return int(_row_value(cursor.fetchone(), "quantity") or 0)


def _has_warehouse_row(cursor, project_id: int, warehouse_id: int) -> bool:
    cursor.execute(
        "SELECT project_id FROM product_stock_warehouse WHERE project_id=%s AND warehouse_id=%s",
        (int(project_id), int(warehouse_id)),
    )
    return cursor.fetchone() is not None


def set_warehouse_quantity(cursor, project_id: int, warehouse_id: int, quantity: int) -> None:
    """نوشتن موجودی یک محصول در یک انبار (ردیف بساز یا به‌روز کن)."""
    if _has_warehouse_row(cursor, project_id, warehouse_id):
        cursor.execute(
            "UPDATE product_stock_warehouse SET quantity=%s WHERE project_id=%s AND warehouse_id=%s",
            (int(quantity), int(project_id), int(warehouse_id)),
        )
    else:
        cursor.execute(
            "INSERT INTO product_stock_warehouse (project_id, warehouse_id, quantity) VALUES (%s, %s, %s)",
            (int(project_id), int(warehouse_id), int(quantity)),
        )


def total_in_warehouses(cursor, project_id: int) -> int:
    """جمع موجودی محصول در همهٔ انبارها."""
    cursor.execute(
        "SELECT quantity FROM product_stock_warehouse WHERE project_id=%s", (int(project_id),)
    )
    return sum(int(_row_value(row, "quantity") or 0) for row in (cursor.fetchall() or []))


def sync_total(cursor, project_id: int) -> int:
    """عدد کل محصول (`product_stock`) را از جمع انبارها می‌نویسد.

    این عدد همان چیزی است که فهرست‌ها و کارت پروژه نشان می‌دهند؛ پس همیشه جمع اسناد است،
    نه یک عدد دستی جدا.
    """
    total = total_in_warehouses(cursor, project_id)
    cursor.execute("SELECT project_id FROM product_stock WHERE project_id=%s", (int(project_id),))
    if cursor.fetchone() is None:
        cursor.execute(
            "INSERT INTO product_stock (project_id, quantity) VALUES (%s, %s)", (int(project_id), total)
        )
    else:
        cursor.execute(
            "UPDATE product_stock SET quantity=%s WHERE project_id=%s", (total, int(project_id))
        )
    return total


def breakdown(cursor, project_id: int) -> dict:
    """موجودی یک محصول در همهٔ انبارها (برای پاپ‌آپ «جمع کل + سهم هر انبار»)."""
    cursor.execute(
        "SELECT w.id AS warehouse_id, w.name AS name, w.is_default AS is_default, "
        "psw.quantity AS quantity "
        "FROM warehouses w LEFT JOIN product_stock_warehouse psw "
        "ON psw.warehouse_id = w.id AND psw.project_id = %s "
        "ORDER BY w.is_default DESC, w.id",
        (int(project_id),),
    )
    warehouses = []
    total = 0
    for row in (cursor.fetchall() or []):
        quantity = int(_row_value(row, "quantity") or 0)
        total += quantity
        warehouses.append({
            "id": int(_row_value(row, "warehouse_id") or 0),
            "name": _row_value(row, "name") or "",
            "is_default": bool(int(_row_value(row, "is_default") or 0)),
            "quantity": quantity,
        })
    return {"project_id": int(project_id), "total": total, "warehouses": warehouses}


def issue(cursor, project_id: int, quantity: Any, note: Any, username: str,
          warehouse_id: Any = None, warehouse_name: str = "") -> tuple[dict | None, str | None, int]:
    """خروج محصول از انبار (فروش/مصرف) از یک انبار مشخص.

    [۰.۱۹۹] هر چیزی که وارد انبار می‌شود باید خروج هم بخورد: خروج محصول هم مثل قطعه
    سند می‌گیرد (`product_moves`, kind=`out`)، فقط از موجودی همان انبار کم می‌شود و عدد کل
    از جمع انبارها بازمحاسبه می‌گردد. موجودی منفی در هیچ انباری مجاز نیست.
    """
    amount = as_positive_int(quantity)
    if amount is None:
        return None, "تعداد خروج باید عدد صحیح و بزرگ‌تر از صفر باشد.", 400

    cursor.execute("SELECT id, code, name FROM projects WHERE id=%s", (project_id,))
    project = cursor.fetchone()
    if not project:
        return None, "پروژه یافت نشد.", 404
    code = project["code"] if isinstance(project, dict) else project[1]
    if not code:
        return None, "این پروژه کد محصول ندارد؛ برای محصول بی‌کد موجودی و خروج معنا ندارد.", 400

    if warehouse_id in (None, ""):
        target_warehouse = ensure_default_warehouse(cursor)
    else:
        try:
            target_warehouse = int(warehouse_id)
        except (TypeError, ValueError):
            return None, "انبار انتخاب‌شده نامعتبر است.", 400

    available = warehouse_quantity(cursor, project_id, target_warehouse)
    if amount > available:
        place = str(warehouse_name or "").strip()
        where = f" در انبار «{place}»" if place else ""
        return None, (
            f"موجودی این محصول{where} {available} عدد است؛ خروج {amount} عدد ممکن نیست."
        ), 400

    clean_note = str(note or "").strip()[:200] or "خروج محصول از انبار"
    if warehouse_name:
        clean_note = (f"{clean_note} · انبار: {str(warehouse_name).strip()[:50]}")[:255]
    cursor.execute(
        "INSERT INTO product_moves (project_id, warehouse_id, kind, quantity, note, username) "
        "VALUES (%s, %s, %s, %s, %s, %s)",
        (project_id, int(target_warehouse), "out", amount, clean_note, str(username or "")[:64]),
    )

    remaining = available - amount
    set_warehouse_quantity(cursor, project_id, target_warehouse, remaining)
    total_quantity = sync_total(cursor, project_id)
    return {
        "stock_quantity": total_quantity,
        "warehouse_quantity": remaining,
        "warehouse_id": int(target_warehouse),
        "issued": amount,
    }, None, 200


def opening_balances(cursor, created_at: str = "") -> int:
    """تراز افتتاحیهٔ فاز ۲: موجودی کل قبلی هر محصول به انبار پیش‌فرض می‌رود (با سند).

    فقط در مهاجرت ۰.۱۹۸ صدا زده می‌شود؛ عددی ساخته نمی‌شود، همان موجودی قبلی با یک سند
    `opening` رسمی به تفکیک انبار منتقل می‌شود تا هیچ عددی بی‌سابقه نماند.
    """
    default_id = ensure_default_warehouse(cursor)
    cursor.execute("SELECT project_id, quantity FROM product_stock")
    rows = cursor.fetchall() or []
    moved = 0
    for row in rows:
        project_id = int(_row_value(row, "project_id") or 0)
        old_quantity = int(_row_value(row, "quantity") or 0)
        if not project_id or old_quantity == 0:
            continue
        # اگر از قبل سندی برای انبارها هست، دست نمی‌زنیم (اجرای تکراری بی‌اثر می‌ماند)
        if total_in_warehouses(cursor, project_id) != 0:
            continue
        set_warehouse_quantity(cursor, project_id, default_id, old_quantity)
        cursor.execute(
            "INSERT INTO product_moves (project_id, warehouse_id, kind, quantity, note, username, created_at) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s)",
            (project_id, int(default_id), "opening", old_quantity,
             f"انتقال موجودی محصول به انبار «{DEFAULT_WAREHOUSE_NAME}»", "", created_at or ""),
        )
        moved += 1
    return moved


def add_receipt(cursor, project_id: int, quantity: Any, note: Any, username: str,
                warehouse_name: str = "", warehouse_id: Any = None) -> tuple[dict | None, str | None, int]:
    """ثبت دستی «ورود محصول به انبار» در یک انبار مشخص.

    خروجی: (نتیجه, پیام خطای فارسی, کد وضعیت HTTP). هیچ موجودی خودکاری ساخته نمی‌شود و
    موجودی انبار قطعات (`parts.quantity`) هم دست نمی‌خورد.

    [۰.۱۹۸] موجودی محصول هم مثل قطعه، در هر انبار جداست (`product_stock_warehouse`)؛
    عدد کل (`product_stock.quantity`) از جمع همین انبارها ساخته می‌شود. اگر انبار انتخاب
    نشود، انبار پیش‌فرض است و متن سند مثل قبل دست‌نخورده می‌ماند.
    """
    amount = as_positive_int(quantity)
    if amount is None:
        return None, "تعداد ورود باید عدد صحیح و بزرگ‌تر از صفر باشد.", 400

    cursor.execute("SELECT id, code, name FROM projects WHERE id=%s", (project_id,))
    project = cursor.fetchone()
    if not project:
        return None, "پروژه یافت نشد.", 404
    code = project["code"] if isinstance(project, dict) else project[1]
    if not code:
        return None, "این پروژه هنوز کد محصول ندارد؛ اول کد را ثبت کنید تا موجودی‌اش حساب شود.", 400

    if warehouse_id in (None, ""):
        target_warehouse = ensure_default_warehouse(cursor)
    else:
        try:
            target_warehouse = int(warehouse_id)
        except (TypeError, ValueError):
            return None, "انبار انتخاب‌شده نامعتبر است.", 400

    clean_note = str(note or "").strip()[:200]
    place = str(warehouse_name or "").strip()[:50]
    if place:
        clean_note = (f"{clean_note} · انبار: {place}" if clean_note else f"ورود محصول به انبار «{place}»")[:255]
    if not clean_note:
        clean_note = "ورود محصول به انبار"
    cursor.execute(
        "INSERT INTO product_moves (project_id, warehouse_id, kind, quantity, note, username) "
        "VALUES (%s, %s, %s, %s, %s, %s)",
        (project_id, int(target_warehouse), "in", amount, clean_note, str(username or "")[:64]),
    )

    in_warehouse = warehouse_quantity(cursor, project_id, target_warehouse) + amount
    set_warehouse_quantity(cursor, project_id, target_warehouse, in_warehouse)
    total_quantity = sync_total(cursor, project_id)
    return {
        "stock_quantity": total_quantity,
        "warehouse_quantity": in_warehouse,
        "warehouse_id": int(target_warehouse),
        "added": amount,
    }, None, 200
