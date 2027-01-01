# ==============================================================================
# نسخه: 0.2.30
# فایل: routes.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# این فایل فقط «سیم‌کشی» مسیرها است. تا نسخهٔ ۰.۲۷ همهٔ ۳۸ اندپوینت داخل همین فایل
# و داخل یک تابع ۱۳۰۰ خطی بودند؛ از ۰.۲۸ به پنج ماژول موضوعی شکسته شدند:
#   routes_auth.py      → دروازهٔ احراز هویت، ورود/خروج، صفحهٔ ریشه، ضربان و خروج برنامه
#   routes_parts.py     → قطعات، ثبت ورود، برداشت، حذف، لاگ و آمار موجودی
#   routes_projects.py  → پروژه‌ها و BOM
#   routes_admin.py     → کاربران، تنظیمات، مخاطبین و تنظیمات سرور
#   routes_backup.py    → پشتیبان‌گیری و بازیابی
# ابزارهای مشترک در routes_common.py هستند. هیچ مسیر و هیچ منطقی حذف یا تغییر نکرده؛
# تست test_endpoint_inventory فهرست ۳۸ اندپوینت را قفل می‌کند.
# ==============================================================================

from server.routes.routes_common import (
    GLOBAL_INDEX_CACHE,
    PUBLIC_API_PATHS,
    current_username,
    extract_request_token,
    get_current_jalali_date,
    gregorian_to_jalali,
    remove_empty_file,
)
from server.routes.routes_license import register_license_routes
from server.routes.routes_auth import register_auth_routes
from server.routes.routes_setup import register_setup_routes
from server.routes.routes_parts import register_parts_routes
from server.routes.routes_entry_receipts import register_entry_receipts_routes
from server.routes.routes_projects import register_projects_routes
from server.routes.routes_admin import register_admin_routes
from server.routes.routes_warehouses import register_warehouse_routes
from server.routes.routes_backup import register_backup_routes
from server.routes.routes_print_settings import register_print_settings_routes
from server.routes.routes_icons import register_icon_routes
from server.core.cors_policy import install_cors
from server.core.precompiled import register_precompiled_static

# این نام‌ها برای سازگاری با کد و تست‌های قبلی از routes قابل دسترسی می‌مانند
__all__ = [
    "GLOBAL_INDEX_CACHE",
    "PUBLIC_API_PATHS",
    "current_username",
    "extract_request_token",
    "get_current_jalali_date",
    "gregorian_to_jalali",
    "remove_empty_file",
    "register_routes",
]


# ------------------------------------------------------------------------------
# [تگ: ثبت مسیرهای اصلی برنامه]
# @param app نمونهٔ Flask
# @param server_state دیکشنری وضعیت سرور (زمان ضربان و پرچم خاموشی)
# این تابع فقط ماژول‌های موضوعی را به هم وصل می‌کند؛ هیچ اندپوینتی اینجا تعریف نمی‌شود.
# ------------------------------------------------------------------------------
def register_routes(app, server_state):
    # اول از همه: سرو خروجی پیش‌کامپایل JSX تا مرورگر اصلاً babel لود نکند (۰.۱۱۵)
    register_precompiled_static(app)
    install_cors(app)
    # دروازهٔ لایسنس قبل از دروازهٔ نشست ثبت می‌شود تا بی‌لایسنس هیچ APIای پاسخ ندهد
    register_license_routes(app, server_state)
    register_auth_routes(app, server_state)
    register_setup_routes(app, server_state)
    register_parts_routes(app, server_state)
    register_entry_receipts_routes(app, server_state)
    register_projects_routes(app, server_state)
    register_admin_routes(app, server_state)
    register_warehouse_routes(app, server_state)
    register_backup_routes(app, server_state)
    register_print_settings_routes(app, server_state)
    register_icon_routes(app, server_state)
