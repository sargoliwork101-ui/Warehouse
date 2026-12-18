"""Offline tests for USD source parsing; purchase-price data is not involved."""
import unittest

class UsdSourceTest(unittest.TestCase):
    def test_tgju_rial_to_toman(self):
        from server.core.usd_sources import parse_tgju
        self.assertEqual(parse_tgju('<span data-col="info.last_trade.prc">price_dollar_rl: 1,000,000</span>'), 100000)

    def test_missing_or_zero_price_is_not_a_quote(self):
        from server.core.usd_sources import parse_tgju
        self.assertIsNone(parse_tgju('<html>not a rate</html>'))
        self.assertIsNone(parse_tgju('<span data-col="info.last_trade.prc">0</span>'))

    def test_fetching_and_cache_live_in_same_module(self):
        import server.core.usd_sources as usd_sources
        self.assertTrue(hasattr(usd_sources, 'USD_CACHE'))
        self.assertTrue(callable(getattr(usd_sources, 'fetch_daily_usd_price', None)))
        self.assertTrue(callable(getattr(usd_sources, '_use_saved_usd_price', None)))

    def test_ui_schedules_retry_and_reports_status(self):
        from pathlib import Path
        root = Path(__file__).resolve().parent.parent
        line = (root / 'static/js/core/usd-status.js').read_text(encoding='utf-8')
        inventory = (root / 'static/js/inventory/logic.js').read_text(encoding='utf-8')
        projects = (root / 'static/js/projects/logic.js').read_text(encoding='utf-8')
        self.assertNotIn('data-usd-error-code', line)
        self.assertNotIn('قیمت در پاسخ سایت پیدا نشد', line)
        self.assertIn('<UsdRateBadge', line)
        self.assertIn('setInterval', inventory)
        self.assertIn('setInterval', projects)

    def test_timeout_is_not_printed_but_failure_is_recorded(self):
        import io
        from contextlib import redirect_stdout
        import server.core.usd_sources as usd_sources
        original = usd_sources.USD_CACHE.copy()
        try:
            output = io.StringIO()
            with redirect_stdout(output):
                usd_sources._mark_usd_failure('زمان پاسخ سایت تمام شد', 'timeout')
            self.assertNotIn('USD Scraper Error', output.getvalue())
            self.assertEqual(usd_sources.USD_CACHE['error_code'], 'timeout')
            self.assertEqual(usd_sources.USD_CACHE['status'], 'offline')
            self.assertGreater(usd_sources.USD_CACHE['next_try'], 0)
        finally:
            usd_sources.USD_CACHE.clear()
            usd_sources.USD_CACHE.update(original)
