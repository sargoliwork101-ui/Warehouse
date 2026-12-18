# -*- coding: utf-8 -*-
"""
@file  Tester/test_services.py
@brief تست سرویس‌های جانبی: نرخ دلار (کش، ذخیره در دیتابیس، حالت آفلاین) و Watchdog
@note  اینترنت لازم نیست؛ پاسخ سایت با mock شبیه‌سازی می‌شود.
"""
import json
import os
import sys
import time
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    import server.core.services as services
    import server.core.usd_sources as usd_sources
    from fake_mysql import FakeConnection, create_schema
    DEPS_OK = usd_sources.SCRAPING_AVAILABLE
except ImportError:
    DEPS_OK = False

FAKE_HTML = '<html><span data-col="info.last_trade.prc">price_dollar_rl: 1,000,000</span></html>'


class FakeResponse:
    def __init__(self, text=FAKE_HTML, status_code=200):
        self.text = text
        self.status_code = status_code


@unittest.skipIf(not DEPS_OK, "requests/beautifulsoup نصب نیست")
class UsdPriceTest(unittest.TestCase):
    def setUp(self):
        usd_sources.USD_CACHE.update({"price": 0, "date_str": "", "status": "init",
                                   "next_try": 0.0, "db_loaded": False})
        self.db = FakeConnection()
        create_schema(self.db)
        usd_sources.get_db_connection = lambda: self.db

    def tearDown(self):
        self.db.close()

    def test_online_price_is_parsed_and_saved(self):
        with mock.patch.object(usd_sources.requests, "get", return_value=FakeResponse()):
            price = usd_sources.fetch_daily_usd_price()
        self.assertEqual(price, 100_000)  # ۱٬۰۰۰٬۰۰۰ ریال ÷ ۱۰
        self.assertEqual(usd_sources.USD_CACHE["status"], "online")
        row = self.db.raw.execute("SELECT `value` FROM app_config WHERE `key`='last_usd_info'").fetchone()
        self.assertIsNotNone(row, "قیمت در دیتابیس ذخیره نشد")
        self.assertEqual(json.loads(row[0])["price"], 100_000)

    def test_cache_prevents_repeated_requests(self):
        with mock.patch.object(usd_sources.requests, "get", return_value=FakeResponse()) as getter:
            usd_sources.fetch_daily_usd_price()
            usd_sources.fetch_daily_usd_price()
        self.assertEqual(getter.call_count, 1, "قیمت امروز باید از کش خوانده شود")

    def test_offline_falls_back_to_saved_price(self):
        self.db.raw.execute("INSERT INTO app_config (`key`, `value`) VALUES ('last_usd_info', ?)",
                            (json.dumps({"price": 90_000, "date_str": "2026-12-08", "status": "online"}),))
        self.db.commit()
        with mock.patch.object(usd_sources.requests, "get", side_effect=OSError("offline")):
            price = usd_sources.fetch_daily_usd_price()
        self.assertEqual(price, 90_000, "بدون اینترنت باید آخرین قیمت ذخیره‌شده برگردد")
        self.assertEqual(usd_sources.USD_CACHE["status"], "offline_db")

    def test_failed_fetch_is_cached_and_not_retried(self):
        """بعد از یک شکست، درخواست‌های بعدی نباید دوباره تا ۳ ثانیه منتظر شبکه بمانند."""
        with mock.patch.object(usd_sources.requests, "get", side_effect=OSError("offline")) as getter:
            for _ in range(5):
                usd_sources.fetch_daily_usd_price()
        self.assertEqual(getter.call_count, 1,
                         f"بعد از شکست باید فقط یک تلاش شبکه بشود، ولی {getter.call_count} بار شد")

    def test_retry_happens_after_wait_window(self):
        """بعد از گذشتن مهلت، باید دوباره تلاش کند (شکست برای همیشه کش نشود)."""
        with mock.patch.object(usd_sources.requests, "get", side_effect=OSError("offline")) as getter:
            usd_sources.fetch_daily_usd_price()
            self.assertEqual(getter.call_count, 1)
            usd_sources.USD_CACHE["next_try"] = 0  # مهلت تمام شد
            usd_sources.fetch_daily_usd_price()
        self.assertEqual(getter.call_count, 2, "بعد از پایان مهلت باید دوباره تلاش شود")

    def test_success_clears_retry_window(self):
        with mock.patch.object(usd_sources.requests, "get", return_value=FakeResponse()):
            usd_sources.fetch_daily_usd_price()
        self.assertEqual(usd_sources.USD_CACHE["next_try"], 0.0)

    def test_bad_page_returns_zero_without_crash(self):
        with mock.patch.object(usd_sources.requests, "get", return_value=FakeResponse("<html>no price</html>")):
            price = usd_sources.fetch_daily_usd_price()
        self.assertEqual(price, 0)
        self.db.close()
        self.db = FakeConnection()  # جلوگیری از خطای tearDown
        create_schema(self.db)
        usd_sources.get_db_connection = lambda: self.db


class WatchdogTest(unittest.TestCase):
    def test_exit_when_client_requests_shutdown(self):
        state = {"last_heartbeat": time.time(), "shutdown_trigger": True}
        with mock.patch.object(services.time, "sleep", return_value=None), \
                mock.patch.object(services.os, "_exit", side_effect=SystemExit) as exiter:
            with self.assertRaises(SystemExit):
                services.watchdog_service(state, 70)
        exiter.assert_called_once()

    def test_exit_when_heartbeat_expires(self):
        # مهلت صفر: اولین بررسی باید سرور را ببندد (بدون انتظار واقعی ۷۰ ثانیه)
        state = {"last_heartbeat": time.time() - 10_000, "shutdown_trigger": False}
        with mock.patch.object(services.time, "sleep", return_value=None), \
                mock.patch.object(services.os, "_exit", side_effect=SystemExit) as exiter:
            with self.assertRaises(SystemExit):
                services.watchdog_service(state, 0)
        exiter.assert_called_once()


if __name__ == "__main__":
    unittest.main()

class UsdRetryAndDiagnosticTest(unittest.TestCase):
    def setUp(self):
        self.old = usd_sources.USD_CACHE.copy()
        self.db_getter = usd_sources.get_db_connection
        self.db = FakeConnection()
        create_schema(self.db)
        usd_sources.get_db_connection = lambda: self.db
        usd_sources.USD_CACHE.update({'price': 90000, 'date_str': time.strftime('%Y-%m-%d'),
                                      'status': 'offline_db', 'next_try': 0, 'db_loaded': True, 'error_code': ''})

    def tearDown(self):
        usd_sources.USD_CACHE.clear()
        usd_sources.USD_CACHE.update(self.old)
        usd_sources.get_db_connection = self.db_getter
        self.db.close()

    def test_saved_today_retries_when_backoff_expires(self):
        with mock.patch.object(usd_sources.requests, 'get', return_value=FakeResponse()) as get:
            self.assertEqual(usd_sources.fetch_daily_usd_price(), 100000)
            self.assertEqual(get.call_count, 1)

    def test_saved_today_waits_during_backoff(self):
        usd_sources.USD_CACHE['next_try'] = time.time() + 300
        with mock.patch.object(usd_sources.requests, 'get') as get:
            self.assertEqual(usd_sources.fetch_daily_usd_price(), 90000)
            get.assert_not_called()

    def test_unavailable_dependencies_are_reported_and_delayed(self):
        with mock.patch.object(usd_sources, 'SCRAPING_AVAILABLE', False):
            usd_sources.fetch_daily_usd_price()
        self.assertEqual(usd_sources.USD_CACHE['error_code'], 'dependencies')
        self.assertGreater(usd_sources.USD_CACHE['next_try'], time.time())

    def test_failure_never_exposes_exception_text(self):
        with mock.patch.object(usd_sources.requests, 'get', side_effect=OSError('sensitive')):
            usd_sources.fetch_daily_usd_price()
        self.assertEqual(usd_sources.USD_CACHE['error_code'], 'connection')
        self.assertNotIn('sensitive', str(usd_sources.USD_CACHE))
