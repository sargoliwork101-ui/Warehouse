# -*- coding: utf-8 -*-
"""
@file  Tester/test_ui_boot.py
@brief تست بوت واقعی رابط کاربری: صفحه ورود بیاید، ورود انجام شود و پنل بالا بیاید
@note  به Node.js و بستهٔ jsdom نیاز دارد؛ اگر نصب نباشند تست Skip می‌شود:
           npm i jsdom   (در ریشهٔ پروژه یا با متغیر NODE_PATH)
       سرور واقعی Flask روی یک پورت آزاد بالا می‌آید و دیتابیس آزمایشی است.
"""
import json
import mysql.connector
import os
import shutil
import subprocess
import sys
import threading
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    from flask import Flask
    from werkzeug.serving import make_server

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


def jsdom_available() -> bool:
    if shutil.which("node") is None:
        return False
    result = subprocess.run(["node", "-e", "require('jsdom')"], capture_output=True, text=True, timeout=60)
    return result.returncode == 0


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
@unittest.skipIf(not jsdom_available(), "jsdom نصب نیست (npm i jsdom)")
class UiBootTest(unittest.TestCase):
    def setUp(self):
        clear_all_sessions()
        self.db = FakeConnection()
        create_schema(self.db)
        self.db.raw.execute(
            "INSERT INTO users (username, password, role, full_name, permissions) VALUES (?, ?, ?, ?, ?)",
            ("admin", hash_password("admin"), "admin", "مدیر", json.dumps({"entry": True})),
        )
        self.db.raw.execute("INSERT INTO app_config (`key`, `value`) VALUES (?, ?)",
                            ("component_config", json.dumps(DEFAULT_COMPONENT_CONFIG)))
        self.db.commit()

        self._real_db_getter = database_module.get_db_connection
        self._real_price = services_module.fetch_daily_usd_price
        database_module.get_db_connection = lambda: self.db
        services_module.fetch_daily_usd_price = lambda: 100_000
        mysql.connector.Error = FakeMySQLError

        app = Flask(__name__, static_folder=os.path.join(ROOT, "static"), static_url_path="/static")
        routes_module.register_routes(app, {"last_heartbeat": 0, "shutdown_trigger": False})
        self.server = make_server("127.0.0.1", 0, app, threaded=True)
        self.port = self.server.server_port
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        database_module.get_db_connection = self._real_db_getter
        services_module.fetch_daily_usd_price = self._real_price
        clear_all_sessions()
        self.db.close()

    def test_login_then_panel_without_stuck_loader(self):
        result = subprocess.run(
            ["node", os.path.join(HERE, "ui_boot_check.js"), f"http://127.0.0.1:{self.port}/"],
            capture_output=True, text=True, timeout=300,
        )
        self.assertEqual(result.returncode, 0, f"اسکریپت jsdom خطا داد: {result.stderr[-400:]}")
        report = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertNotIn("fatal", report, f"خطای مهلک در بوت: {report.get('fatal')}")
        self.assertTrue(report["loginVisible"], "صفحهٔ ورود رندر نشد")
        self.assertFalse(report["stuckOnInitializing"], "برنامه روی صفحهٔ INITIALIZING گیر کرد")
        self.assertTrue(report["panelVisible"], "بعد از ورود، پنل بالا نیامد")


if __name__ == "__main__":
    unittest.main()
