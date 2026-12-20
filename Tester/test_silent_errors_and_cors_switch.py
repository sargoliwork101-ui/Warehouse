"""Failure paths and explicit opt-out for the browser-origin policy."""
import io
import os
from unittest.mock import patch
from test_backup_routes import BackupRoutesTest
from test_integration_flows import FlowBase
from test_cors_policy import CorsPolicyTest


class SilentBackupTest(BackupRoutesTest):
    def test_broken_config_stops_backup_and_restores_before_running_mysql(self):
        with open(self.config_path, 'w', encoding='utf-8') as f:
            f.write('{invalid')
        stored = os.path.join(self.backup_dir, 'backup.sql')
        with open(stored, 'w', encoding='utf-8') as f:
            f.write('CREATE TABLE t (id int);')
        with patch('server.routes.routes_backup.subprocess.run') as run:
            responses = [self.client.post('/api/backup/create', json={}, headers=self.headers),
                         self.client.post('/api/backup/restore/backup.sql', headers=self.headers),
                         self.client.post('/api/backup/restore_upload', data={'file': (io.BytesIO(b'SELECT 1;'), 'x.sql')}, headers=self.headers)]
            for response in responses:
                self.assertGreaterEqual(response.status_code, 400)
                self.assertIn('تنظیمات', response.get_json().get('error',''))
            run.assert_not_called()
        self.assertEqual(os.listdir(self.backup_dir), ['backup.sql'])


class SilentPartsTest(FlowBase):
    def test_invalid_existing_code_stops_new_part_without_logging(self):
        self.assertEqual(self.add_part().status_code, 200)
        self.db.raw.execute("UPDATE parts SET part_code='PRTZZZZ' WHERE val='10k'")
        self.db.commit()
        before = self.get('/api/log').get_json()
        response = self.add_part(val='new')
        self.assertGreaterEqual(response.status_code, 400)
        self.assertIn('کد', response.get_json().get('error',''))
        self.assertEqual(len(self.get('/api/parts').get_json()), 1)
        self.assertEqual(self.get('/api/log').get_json(), before)

    def test_invalid_links_are_visible_in_browser(self):
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional Chromium')
        import subprocess
        from pathlib import Path
        from flask_test_server import TestServer
        server = TestServer().start()
        try:
            server.db.raw.execute("UPDATE parts SET quantity=0,min_quantity=2,purchase_links='not-json'")
            server.db.commit()
            root=Path(__file__).resolve().parents[1]
            result=subprocess.run(['node',str(root/'Tester/ui_silent_errors_browser.js'),server.url],cwd=root,capture_output=True,text=True,timeout=120)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
        finally:
            server.stop()

    def test_invalid_shortage_links_are_reported(self):
        self.assertEqual(self.add_part(qty=0, min_qty=2).status_code, 200)
        self.db.raw.execute("UPDATE parts SET purchase_links='not-json'")
        self.db.commit()
        response = self.get('/api/inventory/stats')
        self.assertGreaterEqual(response.status_code, 400)
        self.assertIn('لینک', response.get_json().get('error',''))


class CorsSwitchTest(CorsPolicyTest):
    def test_switch_preserves_origins_and_restores_protection(self):
        path='/api/admin/allowed-origins'
        self.assertEqual(self.post(path, {'origins':['https://trusted.example']}).status_code,200)
        self.assertTrue(self.get(path).get_json()['protection_enabled'])
        self.assertEqual(self.post(path, {'protection_enabled':False}).status_code,200)
        self.assertEqual(self.preflight('https://evil.example').headers.get('Access-Control-Allow-Origin'), 'https://evil.example')
        self.assertEqual(self.get(path).get_json()['origins'], ['https://trusted.example'])
        self.assertEqual(self.post(path, {'protection_enabled':True}).status_code,200)
        self.assertNotIn('Access-Control-Allow-Origin', self.preflight('https://evil.example').headers)
        self.assertEqual(self.preflight('https://trusted.example').headers.get('Access-Control-Allow-Origin'), 'https://trusted.example')

    def test_legacy_list_and_unauthorized_toggle(self):
        import json
        from server.core.auth_session import create_session
        with open(self.config_path, 'w') as f: json.dump(['https://trusted.example'], f)
        path='/api/admin/allowed-origins'
        self.assertTrue(self.get(path).get_json()['protection_enabled'])
        token=create_session('operator', 'operator', {})
        result=self.client.post(path,json={'protection_enabled':False},headers={'Authorization':f'Bearer {token}'})
        self.assertEqual(result.status_code,403)
        self.assertNotIn('Access-Control-Allow-Origin',self.preflight('https://evil.example').headers)
        self.assertEqual(self.get(path).get_json()['origins'],['https://trusted.example'])

    def test_switch_rejects_non_boolean_and_corrupt_file_fails_closed(self):
        path='/api/admin/allowed-origins'
        self.assertEqual(self.post(path, {'protection_enabled':'false'}).status_code,400)
        with open(self.config_path,'w') as f: f.write('{bad')
        self.assertNotIn('Access-Control-Allow-Origin', self.preflight('https://evil.example').headers)
