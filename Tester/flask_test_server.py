# -*- coding: utf-8 -*-
"""
@file  Tester/flask_test_server.py
@brief بالا آوردن یک سرور واقعی Flask با دیتابیس آزمایشی، برای تست‌های رابط کاربری (jsdom)
@note  به MySQL واقعی نیاز ندارد؛ از Tester/fake_mysql استفاده می‌کند و روی 127.0.0.1 و پورت آزاد گوش می‌دهد.
"""
import json
import os
import sys
import threading
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from flask import Flask  # noqa: E402
from werkzeug.serving import make_server  # noqa: E402

import server.core.database as database  # noqa: E402
import mysql.connector  # noqa: E402
import server.routes.routes as routes  # noqa: E402
import server.core.usd_sources as services  # noqa: E402
from server.core.auth_utils import hash_password  # noqa: E402
from server.core.config import DEFAULT_COMPONENT_CONFIG, LEGACY_GENERAL_LOCATIONS
from server.core import warehouse_stock
from server.core import warehouses as warehouse_core  # noqa: E402
from fake_mysql import FakeConnection, FakeMySQLError, create_schema  # noqa: E402


class TestServer:
    """سرور آزمایشی: دیتابیس جعلی + کاربر admin + یک قطعهٔ نمونه"""

    def __init__(self, extra_parts: bool = True, usd_price: int = 100_000):
        self.db = FakeConnection()
        create_schema(self.db)
        self.db.raw.execute(
            "INSERT INTO users (username, password, role, full_name, permissions) VALUES (?, ?, ?, ?, ?)",
            ("admin", hash_password("admin"), "admin", "مدیر", json.dumps({})),
        )
        self.db.raw.execute(
            "INSERT INTO app_config (`key`, `value`) VALUES (?, ?)",
            ("component_config", json.dumps(DEFAULT_COMPONENT_CONFIG)),
        )
        self.db.raw.execute("INSERT INTO app_config (`key`, `value`) SELECT 'primary_admin_id', CAST(id AS TEXT) FROM users WHERE username='admin'")
        if extra_parts:
            self.db.raw.execute(
                "INSERT INTO parts (val, quantity, toman_price, type, part_code, min_quantity) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                ("مقاومت ۱۰k", 100, 1500, "Resistor", "RES000000001", 1),
            )
        self.db.raw.execute(
            "INSERT INTO projects (name, description, conversion_rate, part_profit) VALUES (?, ?, ?, ?)",
            ("پروژهٔ نمونه", "برای تست باز شدن BOM", 60, 10),
        )
        self.db.commit()
        # [۰.۱۹۱] موجودی قطعهٔ نمونه مثل مهاجرت واقعی باید سند افتتاحیه در انبار پیش‌فرض داشته باشد،
        # وگرنه برداشت از انبار موجودی صفر می‌بیند.
        stock_cursor = self.db.cursor(dictionary=True)
        try:
            warehouse_core.ensure_default_warehouse(stock_cursor)
            # نصب تازه پس از migration 015 همین آدرس‌ها را در انبار اصلی دارد.
            warehouse_core.import_legacy_addresses(stock_cursor, LEGACY_GENERAL_LOCATIONS)
            warehouse_stock.opening_balances(stock_cursor)
            self.db.commit()
        finally:
            stock_cursor.close()

        # مقادیر واقعی نگه داشته می‌شوند تا بعد از تست برگردند
        self._real_db_getter = database.get_db_connection
        self._real_services_db_getter = services.get_db_connection
        self._real_usd_cache = services.USD_CACHE.copy()
        services.USD_CACHE.update({"price": 0, "date_str": "", "status": "init", "next_try": 0, "db_loaded": False, "updated_at": 0})
        services.get_db_connection = lambda: self.db
        self._real_price = services.fetch_daily_usd_price
        self._real_quote_manager = services.PUBLIC_USD_QUOTES
        class FakeQuoteManager:
            names = ('tgju', 'alanchand', 'nerkhsanj')
            def __init__(self):
                self.retries = []
            def manual_retry(self, name):
                self.retries.append(name)
                return {'started': True, 'reason': '', 'retry_after': 60}
            def start_if_due(self):
                return False
            def snapshot(self):
                return {
                    'tgju': {'status': 'online' if usd_price else 'offline', 'price': usd_price or None,
                             'fetched_at': time.time() if usd_price else 0, 'source_time': ''},
                    'alanchand': {'status': 'online' if usd_price else 'offline', 'price': 110000 if usd_price else None, 'fetched_at': time.time() if usd_price else 0, 'source_time': ''},
                    'nerkhsanj': {'status': 'online' if usd_price else 'offline', 'price': 120000 if usd_price else None, 'fetched_at': time.time() if usd_price else 0, 'source_time': '1405/09/12 10:25'}}
        services.PUBLIC_USD_QUOTES = FakeQuoteManager()
        database.get_db_connection = lambda: self.db

        def fake_usd_price():
            """شبیه‌سازی نرخ دلار: با عدد ⇒ online، با صفر ⇒ offline (روز اول بدون نرخ)"""
            if usd_price:
                services.USD_CACHE.update({"price": usd_price, "date_str": time.strftime("%Y-%m-%d"),
                                           "status": "online", "db_loaded": True,
                                           "updated_at": time.time()})
                return usd_price
            services.USD_CACHE.update({"price": 0, "date_str": "", "status": "offline",
                                       "db_loaded": True, "updated_at": 0})
            return 0

        services.fetch_daily_usd_price = fake_usd_price
        mysql.connector.Error = FakeMySQLError

        app = Flask(__name__, static_folder=os.path.join(ROOT, "static"), static_url_path="/static")
        app.config["PROPAGATE_EXCEPTIONS"] = False
        routes.register_routes(app, {"last_heartbeat": 0, "shutdown_trigger": False})
        self._server = make_server("127.0.0.1", 0, app, threaded=True)
        self.port = self._server.server_port
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)

    def start(self):
        self._thread.start()
        return self

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.port}/"

    def stop(self):
        self._server.shutdown()
        database.get_db_connection = self._real_db_getter
        services.get_db_connection = self._real_services_db_getter
        services.USD_CACHE.clear()
        services.USD_CACHE.update(self._real_usd_cache)
        services.fetch_daily_usd_price = self._real_price
        services.PUBLIC_USD_QUOTES = self._real_quote_manager
        self.db.close()
