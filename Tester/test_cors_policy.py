"""آزمون تنظیم امن دسترسی بین‌سایتی و سازگاری تنظیمات موجود."""
import json
import os
import tempfile
from unittest.mock import patch
from test_integration_flows import FlowBase
from server.core.auth_session import create_session
import server.core.cors_policy as cors_policy


class CorsPolicyTest(FlowBase):
    def setUp(self):
        super().setUp()
        self.temp = tempfile.TemporaryDirectory()
        self.config_path = os.path.join(self.temp.name, 'origins.json')
        self.patcher = patch.object(cors_policy, 'ORIGINS_FILE', self.config_path)
        self.patcher.start()

    def tearDown(self):
        self.patcher.stop()
        self.temp.cleanup()
        super().tearDown()

    def preflight(self, origin):
        return self.client.options('/api/parts', headers={'Origin': origin,
            'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization,content-type'})

    def test_default_denies_unknown_origin_and_same_origin_login_works(self):
        self.assertNotIn('Access-Control-Allow-Origin', self.preflight('https://evil.example').headers)
        self.assertEqual(self.add_part().status_code, 200)
        self.assertEqual(self.get('/api/parts').status_code, 200)

    def test_save_exact_https_origins_and_remove(self):
        path = '/api/admin/allowed-origins'
        self.assertEqual(self.post(path, {'origins':['https://trusted.example']}).status_code, 200)
        self.assertEqual(self.get(path).get_json()['origins'], ['https://trusted.example'])
        self.assertEqual(self.preflight('https://trusted.example').headers.get('Access-Control-Allow-Origin'), 'https://trusted.example')
        for origin in ('https://trusted.example.evil.test', 'https://evil.example', 'null'):
            self.assertNotIn('Access-Control-Allow-Origin', self.preflight(origin).headers)
        self.assertEqual(self.post(path, {'origins':[]}).status_code, 200)
        self.assertNotIn('Access-Control-Allow-Origin', self.preflight('https://trusted.example').headers)

    def test_reject_invalid_unsafe_and_unprivileged(self):
        path = '/api/admin/allowed-origins'
        for origin in ('*','null','http://public.example','https://trusted.example/path','https://user:pw@trusted.example','https://*.example.com'):
            with self.subTest(origin=origin): self.assertEqual(self.post(path, {'origins':[origin]}).status_code, 400)
        token = create_session('operator', 'operator', {})
        result = self.client.post(path, json={'origins':['https://evil.example']}, headers={'Authorization':f'Bearer {token}'})
        self.assertEqual(result.status_code,403)
        self.assertFalse(os.path.exists(self.config_path))

    def test_ui_settings_save_with_confirmation(self):
        import subprocess
        from pathlib import Path
        from flask_test_server import TestServer
        server = TestServer().start()
        try:
            root = Path(__file__).resolve().parents[1]
            result = subprocess.run(['node', str(root / 'Tester/ui_cors_settings.js'), server.url], cwd=root, capture_output=True, text=True, timeout=90)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertEqual(cors_policy.load_origins(), ['https://trusted.example'])
        finally:
            server.stop()

    def test_real_browser_same_origin_and_settings(self):
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional Chromium')
        import subprocess
        from pathlib import Path
        from flask_test_server import TestServer
        server = TestServer().start()
        try:
            root = Path(__file__).resolve().parents[1]
            result = subprocess.run(['node', str(root / 'Tester/ui_cors_browser.js'), server.url], cwd=root, capture_output=True, text=True, timeout=120)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        finally:
            server.stop()

    def test_old_settings_survive_invalid_configuration(self):
        self.assertEqual(self.post('/api/admin/allowed-origins', {'origins':['https://trusted.example']}).status_code, 200)
        self.assertEqual(self.post('/api/admin/allowed-origins', {'origins':['*']}).status_code, 400)
        self.assertEqual(self.get('/api/admin/allowed-origins').get_json()['origins'], ['https://trusted.example'])
