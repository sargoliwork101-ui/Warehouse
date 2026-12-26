# ==============================================================================
# نسخه: 0.131
# فایل: routes_common.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# ابزارهای مشترک همهٔ ماژول‌های مسیر (routes_*): خواندن توکن، نام کاربر جاری،
# مسیرهای عمومی، تبدیل تاریخ شمسی و پاک‌کردن فایل ناقص بک‌آپ.
# این‌ها در نسخهٔ ۰.۲۸ از routes.py جدا شدند تا ماژول‌های مسیر به هم وابستهٔ چرخه‌ای نشوند.
# ==============================================================================

import os
from datetime import datetime

from flask import g, request

GLOBAL_INDEX_CACHE = None

# [تگ: مسیرهای عمومی API]
# این مسیرها بدون توکن در دسترس‌اند: ورود، ضربان زنده‌بودن کلاینت و اعلام بستن پنجره.
# هر مسیر تازه‌ای که اضافه می‌شود، به‌صورت پیش‌فرض توکن لازم دارد.
PUBLIC_API_PATHS = {
    '/api/login', '/api/heartbeat', '/api/client_closed',
    '/api/setup/status', '/api/setup/connect', '/api/setup/init-local',
    # صفحهٔ فعال‌سازی لایسنس قبل از ورود هم باید وضعیت را بخواند و کلید را ثبت کند؛
    # بازنشانی رمز مدیر اصلی هم با کد فروشنده و بی‌نشست انجام می‌شود (دروازهٔ لایسنس قفلش می‌کند)
    '/api/license/status', '/api/license/activate', '/api/license/reset-admin-password',
}


# [تگ: خواندن توکن درخواست]
# توکن از هدر Authorization (Bearer) خوانده می‌شود؛ برای لینک دانلود بک‌آپ،
# پارامتر ?token= هم پذیرفته می‌شود چون مرورگر در بازکردن لینک هدر نمی‌فرستد.
def extract_request_token() -> str:
    header = request.headers.get('Authorization', '')
    if header.lower().startswith('bearer '):
        return header[7:].strip()
    return (request.args.get('token') or '').strip()


# [تگ: حذف امن فایل ناقص]
# @param path مسیر فایل پشتیبان ناقص
# فایل ناقص (خالی یا خروجی خطا) پاک می‌شود تا کاربر آن را پشتیبان سالم نپندارد.
def remove_empty_file(path: str) -> None:
    try:
        if path and os.path.exists(path):
            os.remove(path)
    except OSError:
        pass


# [تگ: نام کاربر جاری]
# نام کاربر از نشست خوانده می‌شود، نه از بدنه درخواست؛ تا کسی نتواند خود را جای دیگری بزند.
def current_username(fallback: str = 'unknown') -> str:
    session = g.get('current_user') if hasattr(g, 'get') else None
    return session.get('username', fallback) if session else fallback


# [تگ: مبدل تاریخ میلادی به شمسی برای ثبت لحظه خروج]
def get_current_jalali_date():
    today = datetime.now()
    return gregorian_to_jalali(today.year, today.month, today.day)


# [تگ: تبدیل میلادی به شمسی]
# @param gy سال میلادی، @param gm ماه میلادی، @param gd روز میلادی
# @return تاریخ شمسی به شکل "YYYY/M/D" (بدون صفر پیشوند)
# الگوریتم استاندارد جلالی؛ جدول روزهای سال بدون اصلاح کبیسه میلادی است
# (اصلاح کبیسه پیش‌تر باعث یک روز خطا در سال‌های کبیسه و روزهای ۳۲ به بالا می‌شد).
def gregorian_to_jalali(gy: int, gm: int, gd: int) -> str:
    g_days_in_month = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
    jy = 0 if gy <= 1600 else 979
    gy -= 621 if gy <= 1600 else 1600
    gy2 = gy + 1 if gm > 2 else gy
    days = (365 * gy) + ((gy2 + 3) // 4) - ((gy2 + 99) // 100) + ((gy2 + 399) // 400) - 80 + gd + g_days_in_month[gm - 1]

    jy += 33 * (days // 12053)
    days %= 12053
    jy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        jy += (days - 1) // 365
        days = (days - 1) % 365

    if days < 186:
        jm = days // 31
        jd = 1 + (days % 31)
    else:
        jm = 6 + ((days - 186) // 30)
        jd = 1 + ((days - 186) % 30)
    return f"{jy}/{jm + 1}/{jd}"
