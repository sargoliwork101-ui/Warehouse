# -*- coding: utf-8 -*-
"""
@file  Tester/test_offline_runtime.py
@brief ۰.۱۰۳ — تضمین «اجرای کاملاً آفلاین»:
       ۱) index.html هیچ منبع/آدرس خارجی فعال ندارد.
       ۲) اسکریپت‌های برنامه هیچ fetch/axios مطلق به اینترنت ندارند.
       ۳) هنگام import برنامه هیچ اتصال/ DNS خارجی زده نمی‌شود.
       ۴) نرخ دلار در حالت قطع شبکه از کش برمی‌گردد و پس از شکست تا
          مهلت، دوباره تلاش نمی‌کند.
       ۵) کلید «دریافت خودکار» (حالت آفلاین کامل): خاموش = صفر شبکه،
          هم برای نرخ روزانه هم برای نقل‌قول منابع؛ + قرارداد API.
@note  بخش‌های ۱–۴ نگهبان‌اند (سبز از ابتدا)؛ بخش ۵ قرمز است و با
       پیاده‌سازی سبز می‌شود.
"""
import os
import re
import subprocess
import sys
import time
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import server.core.usd_sources as usd_sources  # noqa: E402


def _strip_comments(text, kind):
    if kind == 'html':
        return re.sub(r'<!--.*?-->', '', text, flags=re.S)
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    text = re.sub(r'(?m)^\s*//.*$', '', text)
    return text


class StaticOfflineTest(unittest.TestCase):
    def test_index_html_has_no_active_external_urls(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        active = _strip_comments(html, 'html')
        urls = sorted(set(re.findall(r'https?://[^\s"\'<>)]+', active)))
        self.assertEqual(urls, [], f'آدرس خارجی فعال در index.html: {urls}')

    def test_app_scripts_have_no_absolute_network_calls(self):
        bad = []
        for path in sorted((ROOT / 'static' / 'js').glob('*')):
            if path.suffix not in ('.js', '.jsx', '.css'):
                continue
            active = _strip_comments(path.read_text(encoding='utf-8', errors='replace'), 'js')
            for m in re.finditer(r'''(?:fetch|axios\.(?:get|post|put|delete|request))\s*\(\s*['"`]https?://''', active):
                bad.append(f'{path.name}: {m.group(0)[:60]}')
            for m in re.finditer(r'''(?:url\(\s*['"]?https?://|@import\s+(?:url\()?\s*['"]?https?://)''', active):
                bad.append(f'{path.name}: {m.group(0)[:60]}')
            for m in re.finditer(r'''(?:src|href)\s*=\s*['"`]https?://''', active):
                bad.append(f'{path.name}: {m.group(0)[:60]}')
        self.assertEqual(bad, [], 'ارتباط شبکه مطلق در اسکریپت‌های برنامه: ' + '; '.join(bad))


class StartupNetworkGuardTest(unittest.TestCase):
    def test_importing_app_makes_no_external_connection_or_dns(self):
        script = r'''
import socket, sys
sys.path.insert(0, r"''' + str(ROOT) + r'''")

BLOCKED = "EXTERNAL NETWORK ATTEMPT DURING IMPORT"
real_connect = socket.socket.connect
def guarded_connect(self, address):
    host = address[0] if isinstance(address, tuple) else address
    if isinstance(host, str) and host and not host.startswith("127.") and host not in ("localhost", "::1"):
        raise AssertionError(f"{BLOCKED}: connect {address!r}")
    return real_connect(self, address)
socket.socket.connect = guarded_connect

real_gai = socket.getaddrinfo
def guarded_gai(host, *args, **kwargs):
    if isinstance(host, str) and host and not host.startswith("127.") and host not in ("localhost", "::1"):
        raise AssertionError(f"{BLOCKED}: dns {host!r}")
    return real_gai(host, *args, **kwargs)
socket.getaddrinfo = guarded_gai

import warehouse_app  # noqa: F401
print("IMPORT_CLEAN")
'''
        result = subprocess.run([sys.executable, '-c', script], cwd=str(ROOT),
                                capture_output=True, text=True, timeout=120)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('IMPORT_CLEAN', result.stdout, result.stderr)


class UsdOfflineCacheTest(unittest.TestCase):
    def setUp(self):
        self._saved = dict(usd_sources.USD_CACHE)

    def tearDown(self):
        usd_sources.USD_CACHE.clear()
        usd_sources.USD_CACHE.update(self._saved)

    def _seed(self):
        usd_sources.USD_CACHE.update({
            'price': 51000, 'date_str': '2000-01-01', 'status': 'offline',
            'next_try': 0.0, 'db_loaded': True, 'updated_at': 0, 'error_code': '',
            'auto_fetch': True, 'auto_fetch_loaded': True,
        })

    def test_offline_fetch_returns_cache_and_backs_off(self):
        self._seed()
        connection_error = usd_sources.requests.exceptions.ConnectionError('offline')
        with patch.object(usd_sources.requests, 'get', side_effect=connection_error) as net:
            first = usd_sources.fetch_daily_usd_price()
            self.assertEqual(first, 51000, 'باید قیمت ذخیره‌شده برگردد')
            self.assertEqual(net.call_count, 1)
            second = usd_sources.fetch_daily_usd_price()
            self.assertEqual(second, 51000)
            self.assertEqual(net.call_count, 1, 'پس از شکست نباید در مهلت دوباره به شبکه رفت')
        self.assertGreater(usd_sources.USD_CACHE.get('next_try', 0), time.time(),
                           'مهلت backoff باید ثبت شود')


class UsdAutoFetchToggleTest(unittest.TestCase):
    """بخش قرمز/سبز ۰.۱۰۳: حالت آفلاین کامل (دریافت خودکار = خاموش)."""

    def setUp(self):
        self._saved = dict(usd_sources.USD_CACHE)
        usd_sources.USD_CACHE.update({
            'price': 51000, 'date_str': '2000-01-01', 'status': 'offline',
            'next_try': 0.0, 'db_loaded': True, 'updated_at': 0, 'error_code': '',
            'auto_fetch': True, 'auto_fetch_loaded': True,
        })

    def tearDown(self):
        usd_sources.USD_CACHE.clear()
        usd_sources.USD_CACHE.update(self._saved)

    def test_disabled_auto_fetch_blocks_daily_fetch_and_quotes(self):
        with patch.object(usd_sources, 'get_db_connection', return_value=MagicMock()):
            self.assertTrue(usd_sources.set_auto_fetch(False), 'ذخیره پرچم باید موفق باشد')
        self.assertFalse(usd_sources.auto_fetch_enabled())
        # نرخ روزانه: صفر تماس شبکه
        with patch.object(usd_sources.requests, 'get') as net:
            price = usd_sources.fetch_daily_usd_price()
            net.assert_not_called()
            self.assertEqual(price, 51000)
        # نقل‌قول منابع (شروع خودکار): صفر تماس شبکه
        with patch.object(usd_sources.PUBLIC_USD_QUOTES, 'fetch') as quote_fetch:
            started = usd_sources.PUBLIC_USD_QUOTES.start_if_due()
            self.assertFalse(started, 'در حالت آفلاین شروع خودکار نباید داشته باشیم')
            quote_fetch.assert_not_called()
        # برگرداندن به حالت عادی برای بقیه تست‌ها
        with patch.object(usd_sources, 'get_db_connection', return_value=MagicMock()):
            self.assertTrue(usd_sources.set_auto_fetch(True))
        self.assertTrue(usd_sources.auto_fetch_enabled())

    def test_status_and_quotes_report_the_flag(self):
        from flask import Flask
        from server.core.auth_session import clear_all_sessions, create_session
        from server.routes.routes import register_routes
        clear_all_sessions()
        app = Flask(__name__)
        app.config['TESTING'] = True
        app.config['PROPAGATE_EXCEPTIONS'] = False
        register_routes(app, {'last_heartbeat': 0, 'shutdown_trigger': False})
        client = app.test_client()
        token = create_session('admin', 'admin', {})
        headers = {'Authorization': f'Bearer {token}'}
        try:
            status = client.get('/api/usd/status', headers=headers)
            self.assertEqual(status.status_code, 200)
            self.assertIn('usd_auto_fetch', status.get_json(),
                          '/usd/status باید وضعیت دریافت خودکار را گزارش کند')
            quotes = client.get('/api/usd/quotes', headers=headers)
            self.assertEqual(quotes.status_code, 200)
            self.assertIn('auto_fetch', quotes.get_json(),
                          '/usd/quotes باید پرچم را هم بدهد تا دیالوگ UI همگام شود')
        finally:
            clear_all_sessions()

    def test_toggle_endpoint_contract(self):
        from flask import Flask
        from server.core.auth_session import clear_all_sessions, create_session
        from server.routes.routes import register_routes
        clear_all_sessions()
        app = Flask(__name__)
        app.config['TESTING'] = True
        app.config['PROPAGATE_EXCEPTIONS'] = False
        register_routes(app, {'last_heartbeat': 0, 'shutdown_trigger': False})
        client = app.test_client()
        token = create_session('admin', 'admin', {})
        headers = {'Authorization': f'Bearer {token}'}
        try:
            # بدون توکن: دروازه احراز هویت (مسیر عمومی نیست)
            self.assertEqual(client.post('/api/usd/auto_fetch', json={'enabled': False}).status_code, 401)
            with patch.object(usd_sources, 'get_db_connection', return_value=MagicMock()):
                # payload نامعتبر
                bad = client.post('/api/usd/auto_fetch', json={'enabled': 'yes'}, headers=headers)
                self.assertEqual(bad.status_code, 400)
                # ذخیره موفق
                ok = client.post('/api/usd/auto_fetch', json={'enabled': False}, headers=headers)
                self.assertEqual(ok.status_code, 200)
                self.assertFalse(ok.get_json()['enabled'])
                # status همان را گزارش کند
                status = client.get('/api/usd/status', headers=headers).get_json()
                self.assertFalse(status['usd_auto_fetch'])
                # برگرداندن
                back = client.post('/api/usd/auto_fetch', json={'enabled': True}, headers=headers)
                self.assertEqual(back.status_code, 200)
        finally:
            clear_all_sessions()


class OfflineDocsTest(unittest.TestCase):
    def test_readme_documents_full_offline_mode(self):
        readme = (ROOT / 'README.md').read_text(encoding='utf-8')
        self.assertIn('دریافت خودکار', readme,
                      'README باید حالت آفلاین کامل (کلید دریافت خودکار نرخ) را توضیح دهد')


if __name__ == '__main__':
    unittest.main()
