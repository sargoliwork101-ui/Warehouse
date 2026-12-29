# -*- coding: utf-8 -*-
"""
@file  Tester/test_integration_flows.py
@brief تست جریان‌های واقعی برنامه با دیتابیس آزمایشی در حافظه (بدون MySQL)
@note  تست‌های عادی = رفتار درست؛ تست‌های expectedFailure = ایرادهای شناخته‌شده‌ای که
       هنوز تأیید/اصلاح نشده‌اند (وقتی اصلاح شوند، به‌صورت «unexpected success» دیده می‌شوند).
"""
import json
import mysql.connector
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    from flask import Flask

    import server.core.database as database_module
    import server.core.usd_sources as services_module
    import server.routes.routes as routes_module
    from server.core.auth_session import clear_all_sessions
    from server.core.auth_utils import hash_password
    from server.core.config import DEFAULT_COMPONENT_CONFIG
    from fake_mysql import FakeConnection, FakeMySQLError, create_schema
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class FlowBase(unittest.TestCase):
    """ساخت اپ با دیتابیس آزمایشی و ورود ادمین"""

    _project_code_seq = 0

    def new_project_code(self):
        """کد یکتای پروژه برای تست‌ها: ۳ حرف + ۹ رقم (قالب کدینگ برنامه)."""
        type(self)._project_code_seq += 1
        return f"TST{type(self)._project_code_seq:09d}"

    def create_project(self, name, description="", code=None):
        """ساخت پروژه با کد اجباریِ تازه؛ تست‌ها نباید کد دستی تکراری بسازند."""
        return self.post("/api/projects/save",
                         {"name": name, "description": description,
                          "code": code or self.new_project_code()})

    def setUp(self):
        clear_all_sessions()
        self.db = FakeConnection()
        create_schema(self.db)
        self.db.raw.execute(
            "INSERT INTO users (username, password, role, full_name, permissions) VALUES (?, ?, ?, ?, ?)",
            ("admin", hash_password("admin"), "admin", "مدیر", json.dumps({"entry": True, "withdraw": True})),
        )
        self.db.raw.execute(
            "INSERT INTO app_config (`key`, `value`) VALUES (?, ?)",
            ("component_config", json.dumps(DEFAULT_COMPONENT_CONFIG)),
        )
        self.db.raw.execute("INSERT INTO app_config (`key`,`value`) SELECT 'primary_admin_id', CAST(id AS TEXT) FROM users WHERE username='admin'")
        self.db.commit()

        # همهٔ مسیرهای اتصال برنامه به دیتابیس و شبکه به نسخهٔ آزمایشی وصل می‌شوند
        self._real_db_getter = database_module.get_db_connection
        self._real_price = services_module.fetch_daily_usd_price
        database_module.get_db_connection = lambda: self.db
        services_module.fetch_daily_usd_price = lambda: 100_000
        mysql.connector.Error = FakeMySQLError

        app = Flask(__name__)
        app.config["TESTING"] = True
        app.config["PROPAGATE_EXCEPTIONS"] = False
        routes_module.register_routes(app, {"last_heartbeat": 0, "shutdown_trigger": False})
        self.app = app
        self.client = app.test_client()

        response = self.client.post("/api/login", json={"username": "admin", "password": "admin"})
        self.assertEqual(response.status_code, 200, "ورود ادمین در تست شکست خورد")
        token = response.get_json()["token"]
        self.headers = {"Authorization": f"Bearer {token}"}

    def tearDown(self):
        database_module.get_db_connection = self._real_db_getter
        services_module.fetch_daily_usd_price = self._real_price
        clear_all_sessions()
        self.db.close()

    # --- کمک‌تابع‌ها -------------------------------------------------------
    def post(self, path, payload):
        return self.client.post(path, json=payload, headers=self.headers)

    def get(self, path):
        return self.client.get(path, headers=self.headers)

    def add_part(self, **overrides):
        payload = {
            "val": "10k", "watt": "1/4W", "tol": "1%", "pkg": "0603", "type": "Resistor",
            "date": "2026-12-09", "qty": 100, "price": "1000", "reason": "خرید اولیه",
            "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1", "tech": "Thin",
            "usd_rate": "100000",
        }
        payload.update(overrides)
        return self.post("/api/save", payload)

    def part_row(self, part_id):
        rows = self.get("/api/parts").get_json()
        return next((r for r in rows if r["id"] == part_id), None)

    def stock(self, part_id):
        row = self.part_row(part_id)
        return None if row is None else row["quantity"]


class SavePartFlowTest(FlowBase):
    def test_create_part_generates_code_and_stock(self):
        self.assertEqual(self.add_part().status_code, 200)
        parts = self.get("/api/parts").get_json()
        self.assertEqual(len(parts), 1)
        self.assertEqual(parts[0]["quantity"], 100)
        self.assertTrue(parts[0]["part_code"], "کد قطعه تولید نشد")
        self.assertEqual(parts[0]["last_modified_by"], "admin")

    def test_refill_same_part_merges_quantity(self):
        self.add_part()
        self.add_part(qty=50, reason="خرید دوم")
        parts = self.get("/api/parts").get_json()
        self.assertEqual(len(parts), 1, "قطعهٔ تکراری باید ادغام شود، نه اینکه ردیف جدید بسازد")
        self.assertEqual(parts[0]["quantity"], 150)

    def test_edit_part_writes_log_entry(self):
        self.add_part()
        part_id = self.get("/api/parts").get_json()[0]["id"]
        self.post("/api/save", {"id": part_id, "val": "10k", "watt": "1/4W", "tol": "1%",
                                "pkg": "0603", "type": "Resistor", "date": "2026-12-09",
                                "qty": 120, "price": "1000", "reason": "اصلاح",
                                "min_qty": 5, "vendor_name": "فروشنده", "location": "کشوی A1",
                                "tech": "Thin", "usd_rate": "100000"})
        self.assertEqual(self.stock(part_id), 120)
        logs = self.get("/api/log").get_json()
        self.assertTrue(any(log["operation_type"] == "ENTRY (Refill)" for log in logs))


class WithdrawFlowTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.add_part()
        self.part_id = self.get("/api/parts").get_json()[0]["id"]

    def test_withdraw_reduces_stock_and_logs(self):
        response = self.post("/api/withdraw", {"items": [{"id": self.part_id, "qty": 30}],
                                               "project": "برد نمونه", "description": "تست"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.stock(self.part_id), 70)
        logs = self.get("/api/log").get_json()
        exit_log = [log for log in logs if log["operation_type"] == "EXIT (Project)"]
        self.assertEqual(len(exit_log), 1)
        self.assertEqual(exit_log[0]["quantity_added"], -30)
        self.assertEqual(exit_log[0]["username"], "admin")

    def test_withdraw_more_than_stock_rejected(self):
        response = self.post("/api/withdraw", {"items": [{"id": self.part_id, "qty": 500}]})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.stock(self.part_id), 100)

    def test_withdraw_twice_same_part_in_one_request_keeps_stock_positive(self):
        """دو ردیف از یک قطعه در یک درخواست نباید موجودی را منفی کند."""
        response = self.post("/api/withdraw", {"items": [
            {"id": self.part_id, "qty": 60},
            {"id": self.part_id, "qty": 60},
        ]})
        stock = self.stock(self.part_id)
        self.assertGreaterEqual(stock, 0, f"موجودی منفی شد: {stock} (پاسخ سرور: {response.status_code})")

    def test_withdraw_unknown_part_returns_404(self):
        response = self.post("/api/withdraw", {"items": [{"id": 9999, "qty": 1}]})
        self.assertEqual(response.status_code, 404)

    def test_withdraw_without_items_rejected(self):
        self.assertEqual(self.post("/api/withdraw", {"items": []}).status_code, 400)


class DataIntegrityProbeTest(FlowBase):
    """رفتارهای مشکوکی که در بازبینی کد دیده شد؛ اینجا با دیتابیس واقعی سنجیده می‌شوند."""

    def setUp(self):
        super().setUp()
        self.add_part()
        self.part = self.get("/api/parts").get_json()[0]

    def test_edit_cannot_make_stock_negative(self):
        """ویرایش منفی نباید موجودی، مشخصات یا تاریخچه را تغییر دهد."""
        part = self.part
        before_parts = self.get("/api/parts").get_json()
        before_logs = self.get("/api/log").get_json()
        response = self.post("/api/save", {"id": part["id"], "val": "نام تغییر یافته", "watt": part["watt"],
                                "tol": part["tolerance"], "pkg": part["package"], "type": part["type"],
                                "date": "2026-12-09", "qty": -20, "price": "1000", "reason": "تست",
                                "min_qty": 5, "vendor_name": "فروشنده",
                                "location": part["storage_location"], "tech": part["tech"],
                                "usd_rate": "100000"})
        self.assertEqual(response.status_code, 400)
        self.assertTrue(response.get_json().get("error"))
        self.assertEqual(self.get("/api/parts").get_json(), before_parts)
        self.assertEqual(self.get("/api/log").get_json(), before_logs)

    def test_edit_negative_fraction_is_rejected_before_rounding(self):
        response = self.post("/api/save", {"id": self.part["id"], "qty": -0.5})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.stock(self.part["id"]), 100)
        self.assertEqual(len(self.get("/api/log").get_json()), 1)

    def test_edit_stock_to_zero_is_allowed_and_logged(self):
        part = self.part
        response = self.post("/api/save", {"id": part["id"], "val": part["val"], "watt": part["watt"],
                                "tol": part["tolerance"], "pkg": part["package"], "type": part["type"],
                                "date": "2026-12-09", "qty": 0, "price": "1000", "reason": "تست",
                                "min_qty": 5, "vendor_name": "فروشنده",
                                "location": part["storage_location"], "tech": part["tech"],
                                "usd_rate": "100000"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.stock(part["id"]), 0)
        logs = self.get("/api/log").get_json()
        self.assertTrue(any(log["part_id"] == part["id"] and log["quantity_added"] == -100
                            and log["operation_type"] == "UPDATE (Decrease)" for log in logs))

    def test_min_quantity_zero_is_kept(self):
        """حداقل صفر در ویرایش باید صفر بماند."""
        part = self.part
        self.post("/api/save", {"id": part["id"], "val": part["val"], "watt": part["watt"],
                                "tol": part["tolerance"], "pkg": part["package"], "type": part["type"],
                                "date": "2026-12-09", "qty": 100, "price": "1000", "reason": "تست",
                                "min_qty": 0, "vendor_name": "فروشنده",
                                "location": part["storage_location"], "tech": part["tech"],
                                "usd_rate": "100000"})
        self.assertEqual(self.part_row(part["id"])["min_quantity"], 0)

    def test_edit_updates_last_modified_date(self):
        """ویرایش واقعی مشخصات، زمان آخرین تغییر را به‌روز می‌کند."""
        from datetime import datetime
        from unittest.mock import patch
        part = self.part
        self.db.raw.execute("UPDATE parts SET entry_date = ? WHERE id = ?", ("2020-01-01 08:00:00", part["id"]))
        self.db.commit()
        with patch('server.routes.routes_parts.datetime') as clock:
            clock.now.return_value = datetime(2026, 12, 9, 13, 14, 15)
            response = self.post("/api/save", {"id": part["id"], "val": part["val"], "watt": part["watt"],
                                    "tol": part["tolerance"], "pkg": part["package"], "type": part["type"],
                                    "date": "2026-12-09", "qty": 100, "price": "1500", "reason": "تست",
                                    "min_qty": 5, "vendor_name": "فروشنده",
                                    "location": part["storage_location"], "tech": part["tech"],
                                    "usd_rate": "100000"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.part_row(part["id"])["entry_date"], "2026-12-09 13:14:15")

    def test_log_update_cannot_make_stock_negative(self):
        """ایراد: ویرایش لاگ به‌تنهایی می‌تواند موجودی را منفی کند."""
        log = self.get("/api/log").get_json()[0]
        self.post("/api/log/update", {"log_id": log["log_id"], "quantity_added": -1000,
                                      "reason": "x", "edit_reason": "y"})
        self.assertGreaterEqual(self.stock(self.part["id"]), 0)


class ProjectFlowTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.add_part()
        self.part_id = self.get("/api/parts").get_json()[0]["id"]
        self.project_id = self.create_project("پروژه تست").get_json()["id"]

    def save_bom(self, required=10, costs=None):
        return self.post("/api/projects/save_details", {
            "project_id": self.project_id,
            "bom": [{"part_id": self.part_id, "required_qty": required}],
            "costs": costs or [{"description": "مونتاژ", "cost": 5000}],
            "conversion_rate": 100000, "part_profit": 10,
            "total_price_usd": 1.5, "total_count": required,
        })

    def test_project_details_roundtrip(self):
        self.assertEqual(self.save_bom().status_code, 200)
        details = self.get(f"/api/projects/{self.project_id}/details").get_json()
        self.assertEqual(len(details["bom"]), 1)
        self.assertEqual(details["bom"][0]["required_qty"], 10)
        self.assertEqual(len(details["costs"]), 1)

    def test_deduct_reports_shortage_without_change(self):
        self.save_bom(required=10)
        response = self.post("/api/projects/deduct", {"project_id": self.project_id, "count": 20})
        body = response.get_json()
        self.assertEqual(body.get("status"), "shortage")
        self.assertEqual(body["shortages"][0]["missing"], 100)
        self.assertEqual(self.stock(self.part_id), 100)

    def test_deduct_enough_stock_succeeds(self):
        self.save_bom(required=10)
        self.assertEqual(self.post("/api/projects/deduct", {"project_id": self.project_id, "count": 3}).status_code, 200)
        self.assertEqual(self.stock(self.part_id), 70)

    def test_deduct_legacy_force_does_not_deduct_shortage(self):
        self.save_bom(required=10)
        result = self.post("/api/projects/deduct", {"project_id": self.project_id, "count": 50, "force": True})
        self.assertEqual(result.get_json()['status'], 'shortage')
        self.assertEqual(self.stock(self.part_id), 100)

    def test_deduct_writes_complete_log_row(self):
        """لاگ کسر پروژه باید مثل برداشت دستی، کد قطعه/پکیج/لوکیشن را هم ثبت کند."""
        self.save_bom(required=10)
        self.post("/api/projects/deduct", {"project_id": self.project_id, "count": 1})
        row = self.db.raw.execute(
            "SELECT part_code, package, storage_location FROM purchase_log WHERE operation_type = 'EXIT (Project)'"
        ).fetchone()
        self.assertIsNotNone(row, "لاگ کسر پروژه ثبت نشد")
        self.assertEqual(row["part_code"], self.part_row(self.part_id)["part_code"])
        self.assertEqual(row["package"], "0603")
        self.assertEqual(row["storage_location"], "کشوی A1")

    def test_duplicate_project_copies_bom(self):
        self.save_bom(required=7)
        self.assertEqual(self.post(f"/api/projects/duplicate/{self.project_id}", {}).status_code, 200)
        projects = self.get("/api/projects").get_json()
        self.assertEqual(len(projects), 2)
        copy = [p for p in projects if p["name"].endswith("Copy")][0]
        details = self.get(f"/api/projects/{copy['id']}/details").get_json()
        self.assertEqual(details["bom"][0]["required_qty"], 7)

    def test_delete_project_removes_bom(self):
        self.save_bom(required=5)
        self.assertEqual(self.client.delete(f"/api/projects/delete/{self.project_id}", headers=self.headers).status_code, 200)
        self.assertEqual(self.db.raw.execute("SELECT COUNT(*) FROM project_bom").fetchone()[0], 0)


class AdminFlowTest(FlowBase):
    def test_inventory_stats_reports_shortage(self):
        self.add_part(qty=3, min_qty=5)
        body = self.get("/api/inventory/stats").get_json()
        self.assertEqual(body["total_items"], 1)
        self.assertEqual(body["total_quantity"], 3)
        self.assertEqual(len(body["shortages"]), 1)
        self.assertEqual(body["live_usd_price"], 100_000)

    def test_users_list_does_not_expose_password(self):
        users = self.get("/api/users").get_json()
        self.assertTrue(users)
        self.assertNotIn("password", users[0])

    def test_change_password_requires_correct_old_password(self):
        bad = self.post("/api/user/change_password", {"old_password": "wrong", "new_password": "newpass"})
        self.assertEqual(bad.status_code, 401)
        good = self.post("/api/user/change_password", {"old_password": "admin", "new_password": "newpass"})
        self.assertEqual(good.status_code, 200)
        check = self.client.post("/api/login", json={"username": "admin", "password": "newpass"})
        self.assertEqual(check.status_code, 200)

    def test_delete_part_writes_delete_log(self):
        self.add_part()
        part_id = self.get("/api/parts").get_json()[0]["id"]
        self.assertEqual(self.client.delete(f"/api/delete/{part_id}", headers=self.headers).status_code, 200)
        self.assertEqual(self.get("/api/parts").get_json(), [])
        logs = self.get("/api/log").get_json()
        self.assertTrue(any(log["operation_type"] == "DELETE" for log in logs))

    def test_settings_config_accepts_rename_of_item(self):
        response = self.post("/api/settings/rename", {"mode": "item", "category": "Resistor",
                                                      "listName": "packages", "oldVal": "0603", "newVal": "0603-NEW"})
        self.assertEqual(response.status_code, 200)
        after = self.get("/api/settings/config").get_json()
        self.assertIn("0603-NEW", after["Resistor"]["packages"])

    def test_rename_category_moves_parts_to_new_category(self):
        self.add_part()
        response = self.post("/api/settings/rename", {"mode": "category", "oldVal": "Resistor", "newVal": "مقاومت"})
        self.assertEqual(response.status_code, 200)
        parts = self.get("/api/parts").get_json()
        self.assertEqual(parts[0]["type"], "مقاومت")

    def test_contacts_crud(self):
        self.assertEqual(self.post("/api/contacts/save", {"name": "تامین‌کننده", "mobile": "0912"}).status_code, 200)
        contacts = self.get("/api/contacts").get_json()
        self.assertEqual(len(contacts), 1)
        self.assertEqual(contacts[0]["name"], "تامین‌کننده")
        cid = contacts[0]["id"]
        self.assertEqual(self.post("/api/contacts/save", {"id": cid, "name": "تامین‌کننده ۲"}).status_code, 200)
        self.assertEqual(self.get("/api/contacts").get_json()[0]["name"], "تامین‌کننده ۲")
        self.assertEqual(self.client.delete(f"/api/contacts/delete/{cid}", headers=self.headers).status_code, 200)
        self.assertEqual(self.get("/api/contacts").get_json(), [])

    def test_duplicate_username_rejected(self):
        response = self.post("/api/users/save", {"username": "admin", "password": "x", "role": "operator"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("تکراری", response.get_json().get("error", ""))

    def test_last_admin_cannot_demote_itself(self):
        """ادمین نباید بتواند نقش خودش را بگیرد و سیستم را بدون ادمین بگذارد."""
        admin = self.get("/api/users").get_json()[0]
        response = self.post("/api/users/save", {"id": admin["id"], "username": admin["username"],
                                                 "role": "operator", "password": ""})
        role = self.db.raw.execute("SELECT role FROM users WHERE username = 'admin'").fetchone()[0]
        self.assertEqual(role, "admin", f"نقش ادمین پایین آمد (پاسخ: {response.status_code})")

    def test_main_admin_cannot_be_deleted(self):
        admin_id = self.get("/api/users").get_json()[0]["id"]
        response = self.client.delete(f"/api/users/delete/{admin_id}", headers=self.headers)
        self.assertEqual(response.status_code, 403)

    def test_delete_log_restores_stock(self):
        self.add_part()
        part_id = self.get("/api/parts").get_json()[0]["id"]
        self.post("/api/withdraw", {"items": [{"id": part_id, "qty": 25}]})
        self.assertEqual(self.stock(part_id), 75)
        exit_log = [log for log in self.get("/api/log").get_json() if log["operation_type"] == "EXIT (Project)"][0]
        self.assertEqual(self.client.delete(f"/api/log/delete/{exit_log['log_id']}", headers=self.headers).status_code, 200)
        self.assertEqual(self.stock(part_id), 100, "حذف لاگ خروج باید موجودی را برگرداند")

    def test_inventory_value_uses_live_rate(self):
        # ۱۰ قطعه، قیمت ۱۰۰۰ تومان با دلار ۱۰۰٬۰۰۰ ⇒ ارزش دلاری‌شده = (1000/100000)*10*100000 = 10000
        self.add_part(qty=10, price="1000", usd_rate="100000")
        body = self.get("/api/inventory/stats").get_json()
        self.assertEqual(body["total_value_toman"], 10_000)
        self.assertEqual(body["total_value_usd_live"], 0.1)

    def test_inventory_stats_reports_usd_status(self):
        """/api/inventory/stats باید وضعیت نرخ دلار را هم برگرداند (برای تیک/دایره/ضربدر در UI)."""
        self.add_part(qty=1, price="1000", usd_rate="100000")
        body = self.get("/api/inventory/stats").get_json()
        self.assertIn("usd_status", body, "وضعیت نرخ دلار در پاسخ نیست")
        self.assertIn(body["usd_status"], ("online", "offline_db", "offline", "init"))


if __name__ == "__main__":
    unittest.main()
