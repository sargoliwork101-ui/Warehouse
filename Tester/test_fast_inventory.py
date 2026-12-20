"""Verify the inventory's initial response does not wait for the online USD lookup."""
import os
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase
import server.core.usd_sources as services


class FastInventoryTest(FlowBase):
    def test_cached_stats_does_not_call_network_fetch(self):
        with mock.patch.object(services, 'fetch_daily_usd_price', side_effect=AssertionError('network called')), \
             mock.patch.object(services, '_use_saved_usd_price', return_value=90000):
            response = self.get('/api/inventory/stats?cached=1')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()['live_usd_price'], 90000)

    def test_normal_stats_still_fetches_fresh_rate(self):
        with mock.patch.object(services, 'fetch_daily_usd_price', return_value=110000) as fetch:
            response = self.get('/api/inventory/stats')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()['live_usd_price'], 110000)
        fetch.assert_called_once()

    def test_stats_exposes_safe_usd_failure_category(self):
        previous = services.USD_CACHE.copy()
        try:
            services.USD_CACHE.update({'status': 'offline', 'error_code': 'timeout'})
            with mock.patch.object(services, 'fetch_daily_usd_price', return_value=0):
                response = self.get('/api/inventory/stats')
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.get_json()['usd_error_code'], 'timeout')
        finally:
            services.USD_CACHE.clear()
            services.USD_CACHE.update(previous)

    def test_usd_status_is_lightweight_and_does_not_fetch(self):
        previous = services.USD_CACHE.copy()
        try:
            services.USD_CACHE.update({'status': 'offline_db', 'price': 123456, 'date_str': '2026-12-09', 'updated_at': 42})
            with mock.patch.object(services, 'fetch_daily_usd_price', side_effect=AssertionError('network')), \
                 mock.patch.object(services, '_use_saved_usd_price', side_effect=AssertionError('db')):
                response = self.get('/api/usd/status')
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.get_json()['live_usd_price'], 123456)
            self.assertEqual(response.get_json()['usd_updated_at'], 42)
        finally:
            services.USD_CACHE.clear()
            services.USD_CACHE.update(previous)

    def test_multi_source_status_returns_independent_results(self):
        fake = mock.Mock()
        fake.snapshot.return_value = {
            'tgju': {'status': 'online', 'price': 100000, 'fetched_at': 123, 'source_time': ''},
            'alanchand': {'status': 'offline', 'price': None, 'fetched_at': 0, 'source_time': ''},
            'nerkhsanj': {'status': 'fetching', 'price': None, 'fetched_at': 0, 'source_time': ''}}
        with mock.patch.object(services, 'PUBLIC_USD_QUOTES', fake):
            response = self.get('/api/usd/quotes')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()['tgju']['price'], 100000)
        self.assertEqual(response.get_json()['alanchand']['status'], 'offline')
        self.assertEqual(response.get_json()['nerkhsanj']['status'], 'fetching')
        fake.start_if_due.assert_called_once()

    def test_manual_source_retry_requires_valid_source(self):
        fake = mock.Mock()
        fake.names = ('tgju', 'alanchand', 'nerkhsanj')
        fake.manual_retry.return_value = {'started': True, 'retry_after': 60}
        with mock.patch.object(services, 'PUBLIC_USD_QUOTES', fake):
            ok = self.post('/api/usd/retry', {'source': 'alanchand'})
            bad = self.post('/api/usd/retry', {'source': 'not-a-source'})
        self.assertEqual(ok.status_code, 200)
        self.assertTrue(ok.get_json()['started'])
        self.assertEqual(bad.status_code, 400)
        fake.manual_retry.assert_called_once_with('alanchand')
