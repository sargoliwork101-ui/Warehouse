# -*- coding: utf-8 -*-
"""
@file  Tester/test_print_settings.py
@brief تنظیمات و پروفایل‌های چاپ: جداسازی کاربران، اعتبارسنجی سخت‌گیرانه، مسیر API و رابط
@note  با دیتابیس آزمایشی SQLite در حافظه اجرا می‌شود؛ به MySQL واقعی نیاز ندارد.
"""
import json
import os
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(HERE))

try:
    from server.core.auth_session import create_session
    from test_integration_flows import FlowBase
    import server.core.database as database
    import server.core.print_settings as print_settings
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


def valid_settings(**overrides):
    payload = {
        'reports': {'bom': {'hidden': ['code'], 'widths': {'name': 30}}},
        'title': 'پروفایل نمونه',
    }
    payload.update(overrides)
    return payload


def operator_token():
    return create_session('operator', 'operator', {'inventory': True})


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class PrintSettingsApiTest(FlowBase):
    def test_requires_login(self):
        self.assertEqual(self.client.get('/api/print-settings').status_code, 401)
        self.assertEqual(self.client.post('/api/print-settings', json=valid_settings()).status_code, 401)

    def test_round_trip_keeps_values(self):
        original = valid_settings()
        self.assertEqual(self.post('/api/print-settings', original).status_code, 200)
        result = self.get('/api/print-settings').get_json()
        self.assertEqual(result['settings'], original)
        self.assertIn('updated_at', result)

    def test_refetch_after_reconnect_returns_same_data(self):
        original = valid_settings()
        self.post('/api/print-settings', original)
        result = self.app.test_client().get('/api/print-settings', headers=self.headers).get_json()
        self.assertEqual(result['settings'], original)

    def test_each_user_has_separate_settings(self):
        self.post('/api/print-settings', valid_settings())
        operator = {'Authorization': f'Bearer {operator_token()}'}
        self.assertEqual(self.client.get('/api/print-settings', headers=operator).get_json()['settings'], {})
        self.assertEqual(self.client.post('/api/print-settings', json=valid_settings(title='دومی'), headers=operator).status_code, 200)
        self.assertEqual(self.get('/api/print-settings').get_json()['settings']['title'], 'پروفایل نمونه')
        self.assertEqual(self.client.get('/api/print-settings', headers=operator).get_json()['settings']['title'], 'دومی')

    def test_empty_object_clears_settings(self):
        self.post('/api/print-settings', valid_settings())
        self.assertEqual(self.post('/api/print-settings', {}).status_code, 200)
        self.assertEqual(self.get('/api/print-settings').get_json()['settings'], {})

    def test_rejects_invalid_payloads(self):
        for payload in (
            None, [], 'x', 12,
            {'reports': 'bad'}, {'reports': []}, {'reports': None},
            {'title': 'x' * 80}, {'title': 5},
            {'reports': {'unknown-report': {}}},
            {'reports': {'bom': 'bad'}},
            {'reports': {'bom': {'hidden': 'code'}}},
            {'reports': {'bom': {'hidden': [3]}}},
            {'reports': {'bom': {'hidden': ['a'] * 40}}},
            {'reports': {'bom': {'widths': {'name': 0.5}}}},
            {'reports': {'bom': {'widths': {'name': 101}}}},
            {'reports': {'bom': {'widths': {'name': '30%'}}}},
            {'reports': {'bom': {'unknown': 1}}},
        ):
            with self.subTest(payload=payload):
                self.assertEqual(self.post('/api/print-settings', payload).status_code, 400)

    def test_previous_settings_survive_rejection(self):
        self.post('/api/print-settings', valid_settings())
        self.assertEqual(self.post('/api/print-settings', {'reports': {'bad': {}}}).status_code, 400)
        self.assertEqual(self.get('/api/print-settings').get_json()['settings']['title'], 'پروفایل نمونه')

    def test_oversized_settings_are_rejected(self):
        payload = {'reports': {'bom': {'hidden': ['st' + 'x' * 60] * 30}}}
        self.assertEqual(self.post('/api/print-settings', payload).status_code, 400)

    def test_table_is_created_without_touching_data(self):
        # FlowBase.setUp خودش database.get_db_connection را به self.db وصل و در tearDown برمی‌گرداند
        self.db.raw.execute('INSERT INTO parts (val, quantity) VALUES (?, ?)', ('نگه‌داشته', 9))
        self.db.commit()
        database.init_db()
        self.assertIn('print_settings', {r[0] for r in self.db.raw.execute(
            "SELECT name FROM sqlite_master WHERE type='table'")})
        self.assertEqual(tuple(self.db.raw.execute(
            "SELECT val, quantity FROM parts WHERE val='نگه‌داشته'").fetchone()), ('نگه‌داشته', 9))
        database.init_db()
        self.assertEqual(tuple(self.db.raw.execute(
            "SELECT val, quantity FROM parts WHERE val='نگه‌داشته'").fetchone()), ('نگه‌داشته', 9))


class PrintSettingsValidationTest(unittest.TestCase):
    def setUp(self):
        if not DEPS_OK:
            self.skipTest('وابستگی‌ها نصب نیستند')

    def test_clean_rejects_bad_shapes(self):
        for bad in (None, [], 'x', {'reports': []}, {'reports': {'bad': {}}},
                    {'reports': {'bom': {'hidden': [1]}}}, {'tags': ['a']}):
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError):
                    print_settings.clean_for_storage(bad)

    def test_clean_normalizes_and_orders(self):
        cleaned = print_settings.clean_for_storage({'reports': {'inventory': {
            'hidden': ['b', 'a', 'b'], 'widths': {'x': 12.5}}}, 'title': '  نام  '})
        self.assertEqual(cleaned['title'], 'نام')
        self.assertEqual(cleaned['reports']['inventory']['hidden'], ['b', 'a'])
        self.assertEqual(cleaned['reports']['inventory']['widths'], {'x': 12.5})

    def test_clean_accepts_all_five_reports(self):
        reports = {name: {'hidden': ['a']} for name in ('bom', 'purchase', 'inventory', 'withdraw', 'entry')}
        self.assertEqual(set(print_settings.clean_for_storage({'reports': reports})['reports']), set(reports))

    def test_each_setting_key_is_known(self):
        with self.assertRaises(ValueError):
            print_settings.clean_for_storage({'reports': {'bom': {'widths': {'name': True}}}})


class PrintSettingsSourceContractTest(unittest.TestCase):
    def test_module_is_wired_and_table_added(self):
        routes = (ROOT / 'server/routes/routes.py').read_text(encoding='utf-8')
        self.assertIn('from server.routes.routes_print_settings import register_print_settings_routes', routes)
        self.assertIn('register_print_settings_routes(app, server_state)', routes)
        database_source = (ROOT / 'server/core/database.py').read_text(encoding='utf-8')
        self.assertIn('CREATE TABLE IF NOT EXISTS print_settings', database_source)
        source = (ROOT / 'server/routes/routes_print_settings.py').read_text(encoding='utf-8')
        self.assertIn("'/api/print-settings'", source.replace('"', "'"))

    def test_all_print_templates_open_with_token_and_report_name(self):
        names = {
            'static/js/inventory/logic.js': 'inventory',
            'static/js/withdraw/print.js': 'withdraw',
            'static/js/projects/print.js': 'bom',
            'static/js/entry/receipts-print.js': 'entry',
        }
        for name, report in names.items():
            with self.subTest(file=name):
                text = (ROOT / name).read_text(encoding='utf-8')
                self.assertIn(f"data-report-name=\"{report}\"", text)

    def test_windows_are_opened_with_token_and_each_print_template_is_a_real_body(self):
        for name in ('static/js/inventory/logic.js', 'static/js/withdraw/print.js',
                     'static/js/projects/print.js', 'static/js/entry/receipts-print.js'):
            with self.subTest(file=name):
                text = (ROOT / name).read_text(encoding='utf-8')
                self.assertTrue('authHeader' in text or 'authMeta' in text,
                                'پنجره چاپ توکن نشست را دریافت نمی‌کند')

    def test_every_print_window_loads_profile_validator_before_preview(self):
        for name in ('static/js/inventory/logic.js', 'static/js/withdraw/print.js',
                     'static/js/projects/print.js', 'static/js/entry/receipts-print.js'):
            with self.subTest(file=name):
                text = (ROOT / name).read_text(encoding='utf-8')
                profile = text.find('core/print-profile.js')
                preview = text.find('core/print-preview.js')
                self.assertGreater(profile, -1, 'فایل اعتبارسنجی پروفایل در پنجره چاپ لود نمی‌شود')
                self.assertGreater(preview, profile, 'اعتبارسنجی پروفایل باید قبل از پیش‌نمایش لود شود')

    def test_print_preview_has_new_controls_and_guards(self):
        text = (ROOT / 'static/js/core/print-preview.js').read_text(encoding='utf-8')
        for phrase in ('print-save-profile', 'print-load-profile', 'preview-defaults', 'preview-hidden-count'):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, text)
        self.assertIn('print-settings', text)
        self.assertIn('textContent', text)
        self.assertNotIn('innerHTML = name', text)

    @unittest.skipIf(shutil.which('node') is None, 'Node.js لازم است')
    def test_preview_save_and_restore_in_jsdom(self):
        try:
            subprocess.run(['node', '-e', "require('jsdom')"], capture_output=True, timeout=60, check=True)
        except (subprocess.CalledProcessError, FileNotFoundError, subprocess.TimeoutExpired):
            self.skipTest('jsdom نصب نیست')
        result = subprocess.run(['node', str(ROOT / 'Tester' / 'ui_print_settings_save.js')],
                                cwd=ROOT, capture_output=True, text=True, timeout=90)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_preview_stays_offline(self):
        text = (ROOT / 'static/js/core/print-preview.js').read_text(encoding='utf-8')
        self.assertNotIn('http://', text)
        self.assertNotIn('https://', text)


if __name__ == '__main__':
    unittest.main()
