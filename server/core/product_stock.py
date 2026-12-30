# -*- coding: utf-8 -*-
# ==============================================================================
# نسخه: 0.197
# فایل: server/core/product_stock.py
#
# توضیحات کلی فایل:
# انبار محصول (کالای ساخته‌شده). هر پروژه‌ای که «کد محصول» دارد می‌تواند با ثبت دستی
# موجودی بگیرد؛ موجودی هرگز خودکار ساخته نمی‌شود (تصمیم صاحب پروژه: «موجودی فیک» نه).
# هر ورود یک سند در `product_moves` می‌گذارد و موجودیِ `product_stock` جمع همان سندهاست؛
# پس هر عدد سابقه دارد و قابل حسابرسی است — همان کاری که نرم‌افزارهای انبارداری می‌کنند.
# ==============================================================================

from typing import Any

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
        "SELECT id, project_id, kind, quantity, note, username, created_at "
        "FROM product_moves WHERE project_id=%s ORDER BY id DESC",
        (project_id,),
    )
    rows = cursor.fetchall() or []
    moves = []
    for row in rows[:limit]:
        item = dict(row) if isinstance(row, dict) else {
            "id": row[0], "project_id": row[1], "kind": row[2], "quantity": row[3],
            "note": row[4], "username": row[5], "created_at": row[6],
        }
        if item.get("created_at") is not None and not isinstance(item["created_at"], str):
            item["created_at"] = str(item["created_at"])
        item["quantity"] = int(item["quantity"] or 0)
        moves.append(item)
    return moves


def add_receipt(cursor, project_id: int, quantity: Any, note: Any, username: str,
                warehouse_name: str = "") -> tuple[dict | None, str | None, int]:
    """ثبت دستی «ورود محصول به انبار».

    خروجی: (نتیجه, پیام خطای فارسی, کد وضعیت HTTP). هیچ موجودی خودکاری ساخته نمی‌شود و
    موجودی انبار قطعات (`parts.quantity`) هم دست نمی‌خورد.
    `warehouse_name` (۰.۱۹۷) در متن سند می‌آید تا در تاریخچه معلوم باشد کالا در کدام
    انبار تحویل گرفته شد؛ موجودی محصول هنوز کل است (تفکیک انبار در فاز ۲).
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

    clean_note = str(note or "").strip()[:200]
    place = str(warehouse_name or "").strip()[:50]
    if place:
        clean_note = (f"{clean_note} · انبار: {place}" if clean_note else f"ورود محصول به انبار «{place}»")[:255]
    if not clean_note:
        clean_note = "ورود محصول به انبار"
    cursor.execute(
        "INSERT INTO product_moves (project_id, kind, quantity, note, username) VALUES (%s, %s, %s, %s, %s)",
        (project_id, "in", amount, clean_note, str(username or "")[:64]),
    )

    cursor.execute("SELECT quantity FROM product_stock WHERE project_id=%s", (project_id,))
    existing = cursor.fetchone()
    if existing is None:
        new_quantity = amount
        cursor.execute(
            "INSERT INTO product_stock (project_id, quantity) VALUES (%s, %s)",
            (project_id, new_quantity),
        )
    else:
        current = int((existing["quantity"] if isinstance(existing, dict) else existing[0]) or 0)
        new_quantity = current + amount
        cursor.execute(
            "UPDATE product_stock SET quantity=%s WHERE project_id=%s",
            (new_quantity, project_id),
        )
    return {"stock_quantity": new_quantity, "added": amount}, None, 200
