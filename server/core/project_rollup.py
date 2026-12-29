# -*- coding: utf-8 -*-
# نسخه: 0.188
"""
جمع‌زدن بهای پروژه‌ها با زیرپروژه‌ها (۰.۱۸۸)

هر پروژه می‌تواند چند زیرپروژه داشته باشد (`project_components`: والد، فرزند، تعداد). بهای هر
عدد زیرپروژه از **خودِ همان پروژه** خوانده می‌شود: قطعات + هزینه‌های جانبی + زیرپروژه‌های خودش.
پس پروژهٔ مادر لازم نیست قطعات زیرپروژه را دوباره داشته باشد و با هر تغییر قیمت قطعه، عدد مادر
هم بلافاصله به‌روز می‌شود.

همهٔ محاسبه یک‌جا و با تعداد محدود کوئری انجام می‌شود (بدون کوئری تودرتو برای هر پروژه) و در برابر
حلقه محافظت دارد؛ حلقه در زمان ذخیره هم پذیرفته نمی‌شود.
"""
from __future__ import annotations

from collections import defaultdict
from typing import Any, Iterable

MAX_DEPTH = 12


def _value(row: Any, key: str, index: int):
    return row[key] if isinstance(row, dict) else row[index]


def load_part_unit_prices(cursor) -> dict[int, float]:
    """قیمت دلاری هر عدد قطعه: toman_price ÷ usd_rate (همان قاعدهٔ صفحهٔ پروژه)."""
    cursor.execute("SELECT id, toman_price, usd_rate FROM parts")
    prices: dict[int, float] = {}
    for row in cursor.fetchall() or []:
        part_id = int(_value(row, "id", 0))
        price = float(_value(row, "toman_price", 1) or 0)
        rate = float(_value(row, "usd_rate", 2) or 0)
        prices[part_id] = (price / rate) if rate > 0 else price
    return prices


def load_project_sums(cursor) -> tuple[dict[int, float], dict[int, float], dict[int, list[tuple[int, int]]]]:
    """(هزینهٔ قطعات هر پروژه، هزینه‌های جانبی هر پروژه، زیرپروژه‌های هر پروژه)."""
    prices = load_part_unit_prices(cursor)

    parts_usd: dict[int, float] = defaultdict(float)
    cursor.execute("SELECT project_id, part_id, quantity FROM project_bom")
    for row in cursor.fetchall() or []:
        project_id = int(_value(row, "project_id", 0))
        part_id = int(_value(row, "part_id", 1))
        quantity = float(_value(row, "quantity", 2) or 0)
        parts_usd[project_id] += prices.get(part_id, 0.0) * quantity

    costs_usd: dict[int, float] = defaultdict(float)
    cursor.execute("SELECT project_id, cost FROM project_costs")
    for row in cursor.fetchall() or []:
        costs_usd[int(_value(row, "project_id", 0))] += float(_value(row, "cost", 1) or 0)

    links: dict[int, list[tuple[int, int]]] = defaultdict(list)
    cursor.execute("SELECT project_id, child_id, quantity FROM project_components")
    for row in cursor.fetchall() or []:
        links[int(_value(row, "project_id", 0))].append(
            (int(_value(row, "child_id", 1)), int(_value(row, "quantity", 2) or 0))
        )
    return dict(parts_usd), dict(costs_usd), {k: list(v) for k, v in links.items()}


def compute_project_costs(cursor) -> dict[int, dict[str, float]]:
    """برای هر پروژه: قطعات، جانبی، زیرپروژه‌ها و بهای کل هر عدد (دلار)."""
    cursor.execute("SELECT id FROM projects")
    project_ids = [int(_value(row, "id", 0)) for row in (cursor.fetchall() or [])]
    parts_usd, costs_usd, links = load_project_sums(cursor)

    memo: dict[int, float] = {}
    visiting: set[int] = set()

    def unit_cost(project_id: int, depth: int = 0) -> float:
        if project_id in memo:
            return memo[project_id]
        # حلقه یا عمق غیرمنطقی: صفر (ذخیره‌سازی چنین حالتی را از قبل رد می‌کند)
        if project_id in visiting or depth > MAX_DEPTH:
            return 0.0
        visiting.add(project_id)
        total = parts_usd.get(project_id, 0.0) + costs_usd.get(project_id, 0.0)
        for child_id, quantity in links.get(project_id, []):
            total += unit_cost(child_id, depth + 1) * quantity
        visiting.discard(project_id)
        memo[project_id] = total
        return total

    result: dict[int, dict[str, float]] = {}
    for project_id in project_ids:
        unit = unit_cost(project_id)
        parts = parts_usd.get(project_id, 0.0)
        costs = costs_usd.get(project_id, 0.0)
        result[project_id] = {
            "parts_usd": round(parts, 6),
            "costs_usd": round(costs, 6),
            "subprojects_usd": round(unit - parts - costs, 6),
            "unit_usd": round(unit, 6),
        }
    return result


def _reaches(links: dict[int, list[tuple[int, int]]], start: int, target: int) -> bool:
    """آیا از `start` با دنبال‌کردن زیرپروژه‌ها به `target` می‌رسیم؟ (تشخیص حلقه)"""
    stack = [start]
    seen = set()
    while stack:
        current = stack.pop()
        if current == target:
            return True
        if current in seen:
            continue
        seen.add(current)
        stack.extend(child for child, _qty in links.get(current, []))
    return False


def validate_components(cursor, parent_id: int, items: Iterable[Any]) -> tuple[list[tuple[int, int]] | None, str | None]:
    """اعتبارسنجی ردیف‌های زیرپروژه پیش از ذخیره.

    خروجی: (لیست تمیز [(child_id, quantity)]، پیام خطای فارسی یا None)
    """
    if not isinstance(items, list):
        return None, "لیست زیرپروژه‌ها نامعتبر است."

    cursor.execute("SELECT id FROM projects")
    known = {int(_value(row, "id", 0)) for row in (cursor.fetchall() or [])}

    clean: list[tuple[int, int]] = []
    seen: set[int] = set()
    for item in items:
        if not isinstance(item, dict):
            return None, "ردیف زیرپروژه نامعتبر است."
        try:
            child_id = int(item.get("child_id"))
            quantity = int(item.get("quantity"))
        except (TypeError, ValueError):
            return None, "شناسه یا تعداد زیرپروژه عدد صحیح نیست."
        if child_id not in known:
            return None, "این پروژه در سیستم وجود ندارد؛ ابتدا آن را بسازید."
        if child_id == int(parent_id):
            return None, "یک پروژه نمی‌تواند زیرپروژهٔ خودش باشد."
        if child_id in seen:
            return None, "این زیرپروژه در همین BOM تکراری است؛ به‌جای ردیف تازه، تعدادش را ویرایش کنید."
        if quantity <= 0:
            return None, "تعداد زیرپروژه باید عدد صحیح و مثبت باشد."
        seen.add(child_id)
        clean.append((child_id, quantity))

    _parts, _costs, links = load_project_sums(cursor)
    for child_id, _quantity in clean:
        if _reaches(links, child_id, int(parent_id)):
            return None, "این افزودن حلقه می‌سازد: زیرپروژه به‌طور غیرمستقیم همین پروژه را در خود دارد."
    return clean, None
