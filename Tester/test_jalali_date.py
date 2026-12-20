# -*- coding: utf-8 -*-
"""
@file  Tester/test_jalali_date.py
@brief تست دقیق تبدیل تاریخ میلادی به شمسی (get_current_jalali_date در routes_common.py)
@note  تابع از روی سورس routes_common.py استخراج می‌شود (نیازی به Flask و MySQL نیست) و با یک
       پیاده‌سازی مرجع (الگوریتم استاندارد جلالی / jdatetime) روی بازه‌ای از تاریخ‌ها مقایسه می‌شود.
"""
import ast
import os
import unittest
from datetime import date as Date
from datetime import datetime as real_datetime
from datetime import timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTES = os.path.join(ROOT, "server", "routes", "routes_common.py")

G_DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]


def reference_jalali(gy, gm, gd):
    """پیاده‌سازی مرجع تبدیل میلادی → شمسی (الگوریتم استاندارد، بدون تنظیم کبیسه میلادی)"""
    if gy > 1600:
        jy, gy = 979, gy - 1600
    else:
        jy, gy = 0, gy - 621
    gy2 = gy + 1 if gm > 2 else gy
    days = (
        365 * gy + (gy2 + 3) // 4 - (gy2 + 99) // 100 + (gy2 + 399) // 400
        - 80 + gd + G_DAYS[gm - 1]
    )
    jy += 33 * (days // 12053)
    days %= 12053
    jy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        jy += (days - 1) // 365
        days = (days - 1) % 365
    if days < 186:
        jm, jd = 1 + days // 31, 1 + days % 31
    else:
        jm, jd = 7 + (days - 186) // 30, 1 + (days - 186) % 30
    return f"{jy}/{jm}/{jd}"


def load_function(name="get_current_jalali_date"):
    """استخراج توابع سطح‌بالای routes_common.py (بدون import کردن کل ماژول و بدون Flask/MySQL)"""
    with open(ROUTES, encoding="utf-8") as fh:
        source = fh.read()
    tree = ast.parse(source)
    namespace = {"datetime": None}
    found = False
    for node in tree.body:
        if isinstance(node, ast.FunctionDef):
            try:
                exec(ast.get_source_segment(source, node), namespace)  # noqa: S102
            except Exception:
                continue
            if node.name == name:
                found = True
    if not found:
        raise AssertionError(f"تابع {name} در routes_common.py پیدا نشد")
    return namespace[name]


class FakeDatetime:
    fixed = real_datetime(2026, 12, 9)

    @classmethod
    def now(cls):
        return cls.fixed


class JalaliDateTest(unittest.TestCase):
    def setUp(self):
        self.func = load_function()

    def convert(self, day: Date):
        FakeDatetime.fixed = real_datetime(day.year, day.month, day.day, 12, 0, 0)
        self.func.__globals__["datetime"] = FakeDatetime
        return self.func()

    def test_nowruz_1403(self):
        self.assertEqual(self.convert(Date(2024, 3, 20)), "1403/1/1")

    def test_end_of_1403(self):
        self.assertEqual(self.convert(Date(2024, 12, 31)), "1403/10/11")

    def test_end_of_leap_year_1403(self):
        self.assertEqual(self.convert(Date(2025, 3, 20)), "1403/12/30")

    def test_today_1405_09_18(self):
        self.assertEqual(self.convert(Date(2026, 12, 9)), "1405/9/18")

    def test_matches_reference_every_day_1400_to_1415(self):
        """مقایسه روز‌به‌روز با مرجع: هر اختلاف یک تاریخ شمسی غلط در لاگ‌های انبار است."""
        mismatches = []
        day = Date(2021, 1, 1)
        end = Date(2036, 12, 31)
        while day <= end:
            expected = reference_jalali(day.year, day.month, day.day)
            actual = self.convert(day)
            if actual != expected:
                mismatches.append(f"{day.isoformat()} → کد: {actual} | مرجع: {expected}")
                if len(mismatches) >= 5:
                    break
            day += timedelta(days=1)
        self.assertEqual(
            mismatches, [],
            f"تبدیل تاریخ شمسی با مرجع نمی‌خواند (مثلاً): {mismatches}",
        )


if __name__ == "__main__":
    unittest.main()
