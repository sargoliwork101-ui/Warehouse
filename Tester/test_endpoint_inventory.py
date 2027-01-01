# -*- coding: utf-8 -*-
"""
@file  Tester/test_endpoint_inventory.py
@brief قفل کردن فهرست اندپوینت‌ها: هیچ مسیری نباید در ریفاکتور گم یا عوض شود
@note  این تست «تور ایمنی» خرد کردن routes.py است. اگر مسیری حذف/اضافه/تغییر نام دهد،
       اینجا قرمز می‌شود و باید آگاهانه به‌روزرسانی شود.
"""
import os
import re
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

ROUTE_PATTERN = re.compile(
    r"@app\.route\(\s*['\"]([^'\"]+)['\"]\s*(?:,\s*methods=\[([^\]]*)\])?\)\s*\n\s*def\s+(\w+)"
)

# فهرست تثبیت‌شده: (مسیر، متدها، نام تابع)
EXPECTED = [
    ("/", ('GET',), "serve_index"),
    ("/api/heartbeat", ('POST',), "heartbeat"),
    ("/api/client_closed", ('POST',), "client_closed"),
    ("/api/exit_app", ('POST',), "exit_app"),
    ("/api/backup/create", ('POST',), "create_backup"),
    ("/api/backup/download/<filename>", ('GET',), "download_backup"),
    ("/api/backup/list", ('GET',), "list_backups"),
    ("/api/backup/restore_upload", ('POST',), "restore_database_upload"),
    ("/api/backup/restore/<filename>", ('POST',), "restore_backup"),
    ("/api/backup/delete/<filename>", ('DELETE',), "delete_backup"),
    ("/api/login", ('POST',), "login"),
    ("/api/logout", ('POST',), "logout"),
    ("/api/setup/status", ('GET',), "setup_status"),
    ("/api/setup/connect", ('POST',), "setup_connect"),
    ("/api/setup/init-local", ('POST',), "setup_init_local"),
    ("/api/users", ('GET',), "get_users"),
    ("/api/users/primary-admin", ('POST',), "select_primary_admin"),
    ("/api/users/save", ('POST',), "save_user"),
    ("/api/users/delete/<int:id>", ('DELETE',), "delete_user"),
    ("/api/user/change_password", ('POST',), "change_password_api"),
    ("/api/settings/config", ('GET',), "get_config"),
    ("/api/settings/config", ('POST',), "save_config"),
    ("/api/settings/rename", ('POST',), "rename_item_api"),
    ("/api/parts", ('GET',), "get_parts"),
    ("/api/entry-receipts", ('POST',), "create_entry_receipt"),
    ("/api/entry-receipts", ('GET',), "list_entry_receipts"),
    ("/api/entry-receipts/<request_id>", ('GET',), "get_entry_receipt"),
    ("/api/save", ('POST',), "save_part"),
    ("/api/withdraw", ('POST',), "withdraw_parts"),
    ("/api/delete/<int:id>", ('DELETE',), "delete_part"),
    ("/api/contacts", ('GET',), "get_contacts"),
    ("/api/contacts/save", ('POST',), "save_contact"),
    ("/api/contacts/delete/<int:id>", ('DELETE',), "delete_contact"),
    ("/api/log", ('GET',), "get_log"),
    ("/api/parts/code-check", ('GET',), "check_part_code"),
    ("/api/inventory/stats", ('GET',), "get_inventory_stats"),
    ("/api/usd/status", ('GET',), "get_usd_status"),
    ("/api/usd/quotes", ('GET',), "get_usd_quotes"),
    ("/api/usd/retry", ('POST',), "retry_usd_source"),
    ("/api/usd/auto_fetch", ('POST',), "set_usd_auto_fetch"),
    ("/api/log/delete/<int:log_id>", ('DELETE',), "delete_log_entry"),
    ("/api/log/update", ('POST',), "update_log_entry"),
    ("/api/admin/allowed-origins", ('GET', 'POST'), "allowed_origins"),
    ("/api/admin/server-settings", ('GET', 'POST'), "server_settings"),
    ("/api/projects/<int:project_id>/stock_in", ('POST',), "product_stock_in"),
    ("/api/projects/<int:project_id>/stock_moves", ('GET',), "product_stock_moves"),
    ("/api/products/stock", ('GET',), "products_stock"),
    ("/api/parts/<int:part_id>/stock", ('GET',), "part_stock_breakdown"),
    ("/api/projects/search", ('GET',), "search_projects"),
    ("/api/projects/<int:project_id>/stock_breakdown", ('GET',), "product_stock_breakdown"),
    ("/api/warehouses/reconcile", ('POST',), "reconcile_warehouses"),
    ("/api/warehouses/transfer", ('POST',), "transfer_stock"),
    ("/api/warehouses", ('GET',), "list_warehouses"),
    ("/api/warehouses/save", ('POST',), "save_warehouse"),
    ("/api/warehouses/toggle", ('POST',), "toggle_warehouse"),
    ("/api/warehouses/<int:warehouse_id>/locations", ('GET',), "warehouse_locations"),
    ("/api/warehouses/<int:warehouse_id>/locations/save", ('POST',), "add_warehouse_location"),
    ("/api/warehouses/<int:warehouse_id>/locations/reorder", ('POST',), "reorder_warehouse_locations"),
    ("/api/warehouses/<int:warehouse_id>/locations/delete", ('POST',), "delete_warehouse_location"),
    ("/api/projects/purchase-xlsx", ('POST',), "purchase_xlsx"),
    ("/api/projects", ('GET',), "get_projects"),
    ("/api/projects/save", ('POST',), "save_project"),
    ("/api/projects/delete/<int:id>", ('DELETE',), "delete_project"),
    ("/api/projects/<int:id>/details", ('GET',), "get_project_details"),
    ("/api/projects/save_details", ('POST',), "save_project_details"),
    ("/api/projects/deduct", ('POST',), "deduct_project_bom"),
    ("/api/projects/duplicate/<int:id>", ('POST',), "duplicate_project"),
    ("/api/print-settings", ('GET',), "get_print_settings"),
    ("/api/print-settings", ('POST',), "save_print_settings"),
    ("/api/icons", ('GET',), "list_icons"),
    ("/api/icons/upload", ('POST',), "upload_icon"),
    ("/api/icons/<icon_id>", ('DELETE',), "delete_icon"),
    # ۰.۱۶۹: دروازهٔ لایسنس (routes_license.py) — وضعیت/فعال‌سازی/بازنشانی رمز مدیر اصلی
    ("/api/license/status", ('GET',), "license_status"),
    ("/api/license/activate", ('POST',), "license_activate"),
    ("/api/license/reset-admin-password", ('POST',), "license_reset_admin_password"),
]


def current_routes():
    """خواندن روت‌ها از همهٔ فایل‌های routes_*.py و routes.py"""
    found = []
    routes_dir = os.path.join(ROOT, "server", "routes")
    for name in sorted(os.listdir(routes_dir)):
        if not name.startswith("routes") or not name.endswith(".py"):
            continue
        with open(os.path.join(routes_dir, name), encoding="utf-8") as fh:
            source = fh.read()
        for path, methods, func in ROUTE_PATTERN.findall(source):
            method_list = tuple(sorted({m.strip().strip("'\"") for m in methods.split(",")})) if methods else ("GET",)
            found.append((path, method_list, func))
    return sorted(found)


class EndpointInventoryTest(unittest.TestCase):
    def test_routes_are_unchanged(self):
        expected = sorted(EXPECTED)
        actual = current_routes()
        missing = [item for item in expected if item not in actual]
        extra = [item for item in actual if item not in expected]
        self.assertEqual(
            (missing, extra), ([], []),
            f"مسیرهای گم‌شده: {missing} | مسیرهای تازه: {extra}",
        )

    def test_no_duplicate_endpoint_function_names(self):
        """نام تابع در Flask همان نام endpoint است؛ تکراری بودن یعنی خطای ثبت روت."""
        names = [item[2] for item in current_routes()]
        duplicates = sorted({name for name in names if names.count(name) > 1})
        self.assertEqual(duplicates, [], f"نام تابع تکراری: {duplicates}")

    def test_route_count_is_stable(self):
        self.assertEqual(len(current_routes()), 75)

    def test_routes_py_is_only_wiring(self):
        """routes.py باید فقط سیم‌کشی باشد؛ هیچ اندپوینتی داخلش تعریف نشود."""
        with open(os.path.join(ROOT, "server", "routes", "routes.py"), encoding="utf-8") as fh:
            source = fh.read()
        self.assertNotIn("@app.route", source, "routes.py دیگر نباید اندپوینت تعریف کند")
        self.assertIn("def register_routes(app, server_state):", source)

    def test_every_module_has_register_function(self):
        """هر ماژول مسیر باید تابع register_xxx_routes داشته باشد."""
        modules = {
            "server/routes/routes_auth.py": "register_auth_routes",
            "server/routes/routes_setup.py": "register_setup_routes",
            "server/routes/routes_parts.py": "register_parts_routes",
            "server/routes/routes_projects.py": "register_projects_routes",
            "server/routes/routes_admin.py": "register_admin_routes",
            "server/routes/routes_backup.py": "register_backup_routes",
            "server/routes/routes_print_settings.py": "register_print_settings_routes",
            "server/routes/routes_icons.py": "register_icon_routes",
        }
        for filename, func in modules.items():
            with open(os.path.join(ROOT, filename), encoding="utf-8") as fh:
                self.assertIn(f"def {func}(app, server_state):", fh.read(), f"{filename}: {func} نیست")


if __name__ == "__main__":
    unittest.main()
