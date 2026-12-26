"""Offline multi-source parsing, isolation, deadline and retry contract."""
import threading
import time
import unittest
from unittest.mock import patch


class MultiUsdSourceTest(unittest.TestCase):
    def test_alanchand_reads_usd_sell_rial_and_converts_to_toman(self):
        from server.core.usd_sources import parse_alanchand
        html = '''<html><h1>Cash IRR</h1><table><thead><tr><th>Currency</th><th>Sell</th><th>Buy</th></tr></thead>
        <tbody><tr><td><a href="/en/currencies-price/usd">US Dollar USD</a></td><td>2,941,000</td><td>2,911,500</td></tr></tbody></table></html>'''
        self.assertEqual(parse_alanchand(html), 294100)
        self.assertIsNone(parse_alanchand(html.replace('Cash IRR', 'other unit')))
        self.assertIsNone(parse_alanchand(html.replace('/usd"', '/usd-hav"')))
        # لینک‌ها ممکن است با دامنهٔ کامل بیایند (نه نسبی)؛ پارسر نباید به خاطرشان کور شود
        self.assertEqual(parse_alanchand(html.replace('href="/en/currencies-price/usd"', 'href="https://alanchand.com/en/currencies-price/usd"')), 294100)
        # لینک با دامنهٔ www هم باید خوانده شود (۰.۱۷۳)
        self.assertEqual(parse_alanchand(html.replace('href="/en/currencies-price/usd"', 'href="https://www.alanchand.com/en/currencies-price/usd"')), 294100)

    def test_alanchand_reads_persian_page_in_toman_without_dividing(self):
        # صفحهٔ فارسی سایت (وقتی سرور با Accept-Language فارسی نسخهٔ fa می‌دهد):
        # هدرهای فروش/خرید، واحد تومان (بدون تقسیم بر ۱۰) و لینک بدون پیشوند /en.
        from server.core.usd_sources import parse_alanchand
        html = '''<html><h2>اسکناس · تومان</h2><table><thead><tr><th>ارز</th><th>فروش</th><th>خرید</th><th>تغییر</th></tr></thead>
        <tbody><tr><td><a href="/currencies-price/usd-hav">حواله دلار آمریکا USD-HAV</a></td><td>۲۸۸٬۷۰۰</td><td>۲۸۵٬۸۰۰</td><td>−۰٫۲۸٪</td></tr>
        <tr><td><a href="/currencies-price/usd">دلار آمریکا USD</a></td><td>۲۸۹٬۴۰۰</td><td>۲۸۶٬۵۰۰</td><td>−۰٫۲۸٪</td></tr></tbody></table></html>'''
        self.assertEqual(parse_alanchand(html), 289400)  # تومان است، تقسیم بر ۱۰ نمی‌شود

    def test_alanchand_hero_card_fallback_when_table_missing(self):
        # پشتیبان کارت قیمت بالای صفحه: اگر جدول عوض شود، قیمت فروش از متن کارت خوانده می‌شود
        from server.core.usd_sources import parse_alanchand
        en = '''<html><body><a href="/en/currencies-price/usd">Free-market US dollar Sell price · Tehran free market
        <strong>2,894,000</strong> IRR Buy price <strong>2,865,000</strong></a></body></html>'''
        self.assertEqual(parse_alanchand(en), 289400)
        fa = '''<html><body><a href="/currencies-price/usd">قیمت دلار آزاد قیمت فروش · بازار آزاد تهران
        <strong>۲۸۹٬۴۰۰</strong> تومان قیمت خرید <strong>۲۸۶٬۵۰۰</strong></a></body></html>'''
        self.assertEqual(parse_alanchand(fa), 289400)

    def test_tgju_rejects_unrelated_numbers(self):
        from server.core.usd_sources import parse_tgju
        self.assertIsNone(parse_tgju('<div>price_dollar_rl</div><div>1,234,567</div>'))

    def test_tgju_fallback_reads_current_rate_label(self):
        # اگر نشانگر data-col عوض شود، نرخ فعلیِ برچسب‌خوردهٔ خود صفحه هنوز خوانده می‌شود
        from server.core.usd_sources import parse_tgju
        html = '<div><span>نرخ فعلی:</span><span>2,900,000-</span></div><div>قیمت طلا 123,456,789</div>'
        self.assertEqual(parse_tgju(html), 290000)

    def test_fetch_follows_same_host_redirects_with_browser_headers(self):
        import server.core.usd_sources as usd_sources
        from unittest.mock import Mock
        redirect = Mock(status_code=301, headers={'Location': '/profile/price_dollar_rl?x=1'})
        ok = Mock(status_code=200, text='<span data-col="info.last_trade.prc">2,900,000</span>')
        with patch.object(usd_sources.requests, 'get', side_effect=[redirect, ok]) as get:
            self.assertEqual(usd_sources.fetch_public_quote('tgju')[0], 290000)
        self.assertEqual(get.call_count, 2)
        self.assertTrue(get.call_args_list[1].args[0].endswith('/profile/price_dollar_rl?x=1'))
        headers = get.call_args_list[0].kwargs['headers']
        self.assertIn('Chrome/', headers['User-Agent'])
        self.assertNotEqual(headers['User-Agent'], 'Mozilla/5.0')
        self.assertEqual(get.call_args_list[0].kwargs['timeout'], (5, 10))
        self.assertGreaterEqual(usd_sources.PUBLIC_USD_QUOTES.deadline_seconds, 15)

    def test_fetch_rejects_cross_host_redirect(self):
        import server.core.usd_sources as usd_sources
        from unittest.mock import Mock
        redirect = Mock(status_code=302, headers={'Location': 'https://evil.example/phish'})
        with patch.object(usd_sources.requests, 'get', return_value=redirect):
            with self.assertRaises(ValueError):
                usd_sources.fetch_public_quote('tgju')

    def test_rahavard365_reads_api_last_trade_close(self):
        import server.core.usd_sources as usd_sources
        from unittest.mock import Mock
        payload = {'data': {'trades': [{'close_price': 2895000, 'date_time': '2026-12-22T20:00:00+03:30'}]}}
        self.assertEqual(usd_sources.parse_rahavard365_payload(payload), 289500)
        response = Mock(status_code=200, **{'json.return_value': payload})
        with patch.object(usd_sources.requests, 'get', return_value=response) as get:
            self.assertEqual(usd_sources.fetch_public_quote('rahavard365'), (289500, ''))
        self.assertIn('/api/v2/asset/2', get.call_args.args[0])

    def test_nerkhsanj_uses_toman_and_retains_source_date(self):
        from server.core.usd_sources import parse_nerkhsanj
        quote = parse_nerkhsanj({'rates': {'dollar': 294050}, 'date': '1405/09/12', 'time': '10:25'})
        self.assertEqual(quote, (294050, '1405/09/12 10:25'))
        for bad in ({'rates': {'dollar': 'NaN'}}, {'rates': {'dollar': -1}}, {'rates': {}}):
            self.assertIsNone(parse_nerkhsanj(bad))

    def test_one_slow_source_does_not_hide_other_successes(self):
        from server.core.usd_sources import SourceQuoteManager
        unblock = threading.Event()
        def fetch(source):
            if source == 'slow':
                unblock.wait(2)
                raise ValueError('offline')
            return (120000 if source == 'first' else 130000, 'source timestamp')
        manager = SourceQuoteManager(('first', 'second', 'slow'), fetch, retry_seconds=600, deadline_seconds=0.1)
        try:
            manager.start_if_due()
            until = time.monotonic() + 1
            while time.monotonic() < until:
                state = manager.snapshot()
                if state['first']['status'] == 'online' and state['second']['status'] == 'online':
                    break
                time.sleep(0.01)
            self.assertEqual(state['first']['price'], 120000)
            self.assertEqual(state['second']['price'], 130000)
            time.sleep(0.12)
            self.assertEqual(manager.snapshot()['slow']['status'], 'offline')
            self.assertFalse(manager.start_if_due())
        finally:
            unblock.set()

    def test_unverified_zero_or_nonfinite_price_is_not_selectable(self):
        from server.core.usd_sources import parse_nerkhsanj
        for x in (0, -100, 'NaN', 'Infinity', 1000000001, True):
            self.assertIsNone(parse_nerkhsanj({'rates': {'dollar': x}}))

    def test_public_sources_are_keyless_and_independently_parsed(self):
        import server.core.usd_sources as usd_sources
        html = '<html>IRR<table><tr><th>Currency</th><th>Sell</th><th>Buy</th></tr><tr><td><a href="/en/currencies-price/usd">USD</a></td><td>2,941,000</td><td>2,911,500</td></tr></table></html>'
        from unittest.mock import Mock
        responses = {
            'tgju': Mock(status_code=200, text='<span data-col="info.last_trade.prc">2,900,000</span>'),
            'alanchand': Mock(status_code=200, text=html),
            'nerkhsanj': Mock(status_code=200, **{'json.return_value': {'rates': {'dollar': 294050}, 'date': '1405/09/12', 'time': ''}}),
        }
        for source, expected in [('tgju', 290000), ('alanchand', 294100), ('nerkhsanj', 294050)]:
            with self.subTest(source=source), patch.object(usd_sources.requests, 'get', return_value=responses[source]) as get:
                self.assertEqual(usd_sources.fetch_public_quote(source)[0], expected)
                self.assertNotIn('auth', get.call_args.kwargs)
                self.assertFalse(get.call_args.kwargs['allow_redirects'])

    def test_invalid_and_late_source_does_not_replace_saved_quote(self):
        from server.core.usd_sources import SourceQuoteManager
        unblock = threading.Event()
        def slow(_):
            unblock.wait(1)
            return (200000, '')
        manager = SourceQuoteManager(('slow',), slow, retry_seconds=600, deadline_seconds=0.05)
        manager.items['slow'].update(price=150000, fetched_at=123)
        try:
            manager.start_if_due()
            time.sleep(0.08)
            self.assertEqual(manager.snapshot()['slow']['status'], 'offline')
            self.assertEqual(manager.snapshot()['slow']['price'], 150000)
            unblock.set()
            time.sleep(0.03)
            self.assertEqual(manager.snapshot()['slow']['status'], 'offline')
            self.assertEqual(manager.snapshot()['slow']['price'], 150000)
        finally:
            unblock.set()

    def test_manual_retry_only_requested_source_and_respects_limit(self):
        from server.core.usd_sources import SourceQuoteManager
        called = []
        first_done = threading.Event()
        def fetch(source):
            called.append(source)
            first_done.set()
            return (125000, '')
        manager = SourceQuoteManager(('one', 'two'), fetch)
        self.assertTrue(manager.manual_retry('one')['started'])
        self.assertTrue(first_done.wait(1))
        until = time.monotonic() + 1
        while manager.snapshot()['one']['status'] == 'fetching' and time.monotonic() < until:
            time.sleep(.01)
        again = manager.manual_retry('one')
        self.assertFalse(again['started'])
        self.assertGreater(again['retry_after'], 0)
        self.assertEqual(called, ['one'])
        self.assertEqual(manager.snapshot()['two']['status'], 'init')
        with self.assertRaises(ValueError):
            manager.manual_retry('not-a-source')

    def test_manual_retry_bypasses_automatic_backoff_after_safety_window(self):
        from server.core.usd_sources import SourceQuoteManager
        complete = threading.Event()
        manager = SourceQuoteManager(('one',), lambda _: (complete.set() or (140000, '')))
        manager.items['one']['next_try'] = time.monotonic() + 600
        self.assertTrue(manager.manual_retry('one')['started'])
        self.assertTrue(complete.wait(1))

    def test_manual_retry_does_not_duplicate_an_inflight_request(self):
        from server.core.usd_sources import SourceQuoteManager
        unblock = threading.Event()
        manager = SourceQuoteManager(('one',), lambda _: (unblock.wait(1) and (110000, '')))
        try:
            manager.start_if_due()
            result = manager.manual_retry('one')
            self.assertFalse(result['started'])
            self.assertEqual(result['reason'], 'busy')
        finally:
            unblock.set()
