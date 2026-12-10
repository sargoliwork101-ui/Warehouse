"""Offline tests for USD source parsing; purchase-price data is not involved."""
import unittest

class UsdSourceTest(unittest.TestCase):
    def test_tgju_rial_to_toman(self):
        from usd_sources import parse_tgju
        self.assertEqual(parse_tgju('<span data-col="info.last_trade.prc">price_dollar_rl: 1,000,000</span>'), 100000)

    def test_missing_or_zero_price_is_not_a_quote(self):
        from usd_sources import parse_tgju
        self.assertIsNone(parse_tgju('<html>not a rate</html>'))
        self.assertIsNone(parse_tgju('<span data-col="info.last_trade.prc">0</span>'))

    def test_fetching_and_cache_live_in_same_module(self):
        import usd_sources
        self.assertTrue(hasattr(usd_sources, 'USD_CACHE'))
        self.assertTrue(callable(getattr(usd_sources, 'fetch_daily_usd_price', None)))
        self.assertTrue(callable(getattr(usd_sources, '_use_saved_usd_price', None)))
