"""Temporary USD rate must affect only one stats request and be validated."""
import os
import sys
from unittest import mock
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase
import server.core.usd_sources as services


class ManualUsdTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.db.raw.execute("INSERT INTO parts (val, quantity, toman_price, usd_rate, type) VALUES (?, ?, ?, ?, ?)", ('part', 2, 1000, 1000, 'Resistor'))
        self.db.commit()

    def test_no_rate_uses_100_in_calculations(self):
        with mock.patch.object(services, 'fetch_daily_usd_price', return_value=0):
            result = self.get('/api/inventory/stats').get_json()
        self.assertEqual(result['total_value_toman'], 200)
        self.assertEqual(result['total_value_usd_live'], 2)
        self.assertEqual(result['live_usd_price'], 0)

    def test_manual_price_is_temporary_and_does_not_fetch(self):
        with mock.patch.object(services, 'fetch_daily_usd_price', side_effect=AssertionError('network')):
            response = self.get('/api/inventory/stats?manual_usd=2000')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()['total_value_toman'], 4000)
        with mock.patch.object(services, 'fetch_daily_usd_price', return_value=0):
            self.assertEqual(self.get('/api/inventory/stats').get_json()['total_value_toman'], 200)

    def test_invalid_manual_prices_are_rejected(self):
        for price in ('0', '-1', 'NaN', 'Infinity', 'abc', '100000000000000'):
            with self.subTest(price=price):
                self.assertEqual(self.get('/api/inventory/stats?manual_usd=' + price).status_code, 400)

    def test_online_and_manual_rates_never_rewrite_purchase_rate(self):
        """The original purchase exchange rate is historical and must not be changed."""
        original = self.db.raw.execute("SELECT usd_rate FROM parts WHERE val = ?", ('part',)).fetchone()[0]
        with mock.patch.object(services, 'fetch_daily_usd_price', return_value=300000):
            self.assertEqual(self.get('/api/inventory/stats').status_code, 200)
        self.assertEqual(self.get('/api/inventory/stats?manual_usd=250000').status_code, 200)
        after = self.db.raw.execute("SELECT usd_rate FROM parts WHERE val = ?", ('part',)).fetchone()[0]
        self.assertEqual(original, 1000)
        self.assertEqual(after, original)
