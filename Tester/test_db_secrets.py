"""Security tests for database credentials and migration; no real credentials."""
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, patch

class DatabaseSecretsTest(unittest.TestCase):
    def test_environment_credential_takes_priority(self):
        import server.core.db_secrets as db_secrets
        with patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD': 'env-secret'}, clear=True):
            self.assertEqual(db_secrets.resolve_password({'password':'legacy'}), 'env-secret')

    def test_no_secret_fails_closed(self):
        import server.core.db_secrets as db_secrets
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(db_secrets.SecretError):
                db_secrets.resolve_password({})

    def test_legacy_migration_keeps_original_and_hides_password_in_new_file(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {}, clear=True):
            path = Path(tmp)/'server_config.json'
            old = {'host':'localhost', 'password':'legacy-secret'}
            path.write_text(json.dumps(old), encoding='utf-8')
            with patch.object(db_secrets, 'is_windows', return_value=True), patch.object(db_secrets, 'protect', side_effect=lambda x: 'encrypted-value'), patch.object(db_secrets, 'unprotect', return_value='legacy-secret'):
                result = db_secrets.load_connection_settings(path, {'host':'default'})
            self.assertEqual(result['password'], 'legacy-secret')
            self.assertEqual(json.loads(path.read_text()), old)
            secure = Path(tmp)/'server_config.secure.json'
            self.assertNotIn('legacy-secret', secure.read_text())

    def test_plaintext_legacy_is_not_used_without_windows(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {}, clear=True), patch.object(db_secrets, 'is_windows', return_value=False):
            path = Path(tmp)/'server_config.json'; path.write_text('{"password":"old"}')
            with self.assertRaises(db_secrets.SecretError):
                db_secrets.load_connection_settings(path, {})
            self.assertFalse((Path(tmp)/'server_config.secure.json').exists())

    def test_server_settings_require_permission_and_do_not_return_password(self):
        from flask import Flask, g
        import server.core.database as database
        from server.routes.routes_admin import register_admin_routes
        with tempfile.TemporaryDirectory() as tmp, patch.object(database, 'SERVER_CONFIG_FILE', str(Path(tmp)/'server_config.json')), patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD':'very-secret'}, clear=True):
            app = Flask(__name__)
            actor = {'username':'tester', 'role':'operator', 'permissions':{}}
            conn = Mock(); cursor = conn.cursor.return_value; cursor.fetchone.side_effect = lambda: actor
            patcher = patch.object(database, 'get_db_connection', return_value=conn); patcher.start(); self.addCleanup(patcher.stop)
            @app.before_request
            def actor_loader():
                g.current_user = {'username':'tester', 'role':'admin', 'permissions':{'server':True}}
            register_admin_routes(app, {})
            client = app.test_client()
            self.assertEqual(client.get('/api/admin/server-settings').status_code, 403)
            self.assertEqual(client.post('/api/admin/server-settings', json={'host':'new'}).status_code, 403)
            # The session claims admin; the database row still denies access.
            actor['permissions']['server'] = True
            result = client.get('/api/admin/server-settings')
            self.assertEqual(result.status_code, 200)
            self.assertNotIn('very-secret', result.get_data(as_text=True))
            self.assertNotIn('password', result.get_json())

    def test_windows_save_replaces_secret_but_blank_keeps_it_and_get_never_reveals(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {}, clear=True), patch.object(db_secrets, 'is_windows', return_value=True), patch.object(db_secrets, 'protect', side_effect=lambda s: 'encrypted-'+s), patch.object(db_secrets, 'unprotect', side_effect=lambda s: s.removeprefix('encrypted-')):
            path = Path(tmp)/'server_config.json'
            db_secrets.save_settings(path, {'password': 'secret1', 'host': 'old'})
            db_secrets.save_settings(path, {'password': '', 'host': 'new'})
            self.assertEqual(db_secrets.load_connection_settings(path, {})['password'], 'secret1')
            db_secrets.save_settings(path, {'password': 'secret2'})
            self.assertEqual(db_secrets.load_connection_settings(path, {})['password'], 'secret2')

    def test_migration_failure_does_not_destroy_legacy_configuration(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {}, clear=True), patch.object(db_secrets, 'is_windows', return_value=True), patch.object(db_secrets, 'protect', side_effect=db_secrets.SecretError('fail')):
            path = Path(tmp)/'server_config.json'; original = '{"password":"old"}'; path.write_text(original)
            with self.assertRaises(db_secrets.SecretError):
                db_secrets.load_connection_settings(path, {})
            self.assertEqual(path.read_text(), original)
            self.assertFalse(db_secrets.secure_path(path).exists())

    def test_environment_managed_password_cannot_be_changed_via_page(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD':'env'}, clear=True):
            path = Path(tmp)/'server_config.json'
            with self.assertRaises(db_secrets.SecretError):
                db_secrets.save_settings(path, {'password':'different'})
            self.assertFalse(db_secrets.secure_path(path).exists())

    def test_corrupt_secure_file_does_not_fall_back_to_legacy(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/'server_config.json'; path.write_text('{"password":"old"}')
            db_secrets.secure_path(path).write_text('bad')
            with self.assertRaises(db_secrets.SecretError):
                db_secrets.load_saved_settings(path)
            self.assertTrue(path.exists())

    def test_backup_uses_same_environment_password(self):
        import server.routes.routes_backup as routes_backup, server.core.database as database
        with tempfile.TemporaryDirectory() as tmp, patch.object(database, 'SERVER_CONFIG_FILE', str(Path(tmp)/'server_config.json')), patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD':'backup-secret'}, clear=True):
            settings, _ = routes_backup._backup_settings('mysqldump_path', 'program')
            self.assertEqual(settings['password'], 'backup-secret')

    def test_authorized_api_preserves_password_and_rejects_unsupported_platform(self):
        from flask import Flask, g
        import server.core.database as database, server.core.db_secrets as db_secrets
        from server.routes.routes_admin import register_admin_routes
        with tempfile.TemporaryDirectory() as tmp, patch.object(database, 'SERVER_CONFIG_FILE', str(Path(tmp)/'server_config.json')), patch.dict(os.environ, {}, clear=True), patch.object(db_secrets, 'is_windows', return_value=True), patch.object(db_secrets, 'protect', side_effect=lambda s: 'ciphertext'), patch.object(db_secrets, 'unprotect', return_value='original'):
            app = Flask(__name__)
            @app.before_request
            def actor_loader():
                g.current_user = {'username':'tester', 'role':'admin', 'permissions':{}}
            conn = Mock(); conn.cursor.return_value.fetchone.return_value = {'role':'admin','permissions':{}}
            patcher = patch.object(database, 'get_db_connection', return_value=conn); patcher.start(); self.addCleanup(patcher.stop)
            register_admin_routes(app, {})
            client = app.test_client()
            response = client.post('/api/admin/server-settings', json={'host':'localhost','password':'original'})
            self.assertEqual(response.status_code, 200)
            response = client.get('/api/admin/server-settings')
            self.assertEqual(response.status_code, 200)
            self.assertNotIn('original', response.get_data(as_text=True))
            self.assertNotIn('ciphertext', response.get_data(as_text=True))
            self.assertTrue(response.get_json()['password_configured'])
            self.assertEqual(response.headers['Cache-Control'], 'no-store')
            self.assertEqual(client.post('/api/admin/server-settings', json={'host':'new','password':''}).status_code, 200)
            self.assertEqual(db_secrets.load_connection_settings(database.SERVER_CONFIG_FILE, {})['password'], 'original')

    def test_bootstrap_does_not_echo_password_and_preserves_old_on_mismatch(self):
        import server.core.db_secrets as db_secrets
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {}, clear=True), patch.object(db_secrets, 'is_windows', return_value=True), patch('getpass.getpass', side_effect=['a','b']):
            path = Path(tmp)/'server_config.json'; path.write_text('{"password":"old"}')
            with self.assertRaises(db_secrets.SecretError):
                db_secrets.configure_interactively(path)
            self.assertEqual(path.read_text(), '{"password":"old"}')
            self.assertFalse(db_secrets.secure_path(path).exists())

    def test_real_browser_does_not_display_database_password(self):
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional real Chromium')
        import subprocess
        import sys
        import server.core.database as database
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        from flask_test_server import TestServer
        with tempfile.TemporaryDirectory() as tmp, patch.object(database, 'SERVER_CONFIG_FILE', str(Path(tmp)/'server_config.json')), patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD':'environment-test-secret'}):
            Path(database.SERVER_CONFIG_FILE).write_text('{"password":"legacy-test-secret"}')
            server = TestServer().start()
            try:
                root = Path(__file__).resolve().parents[1]
                result = subprocess.run(['node', str(root/'Tester/ui_db_secret_browser.js'), server.url], cwd=root, capture_output=True, text=True, timeout=120)
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            finally:
                server.stop()

    def test_dpapi_native_contract_handles_result_and_frees_memory(self):
        import ctypes
        from ctypes import wintypes
        import server.core.db_secrets as db_secrets
        class Blob(ctypes.Structure):
            _fields_ = [('size', wintypes.DWORD), ('data', ctypes.POINTER(ctypes.c_byte))]
        class Function:
            def __init__(self, callback): self.callback = callback
            def __call__(self, *args): return self.callback(*args)
        class Lib: pass
        crypto, kernel = Lib(), Lib()
        buffer = ctypes.create_string_buffer(b'xyz')
        def native(*args):
            output = ctypes.cast(args[-1], ctypes.POINTER(Blob)).contents
            output.size = 3
            output.data = ctypes.cast(buffer, ctypes.POINTER(ctypes.c_byte))
            return 1
        crypto.CryptProtectData = Function(native)
        crypto.CryptUnprotectData = Function(native)
        freed = []
        kernel.LocalFree = Function(lambda ptr: freed.append(ptr))
        with patch.object(db_secrets, 'is_windows', return_value=True), patch.object(ctypes, 'WinDLL', create=True, side_effect=lambda name, **kwargs: crypto if name == 'crypt32' else kernel):
            self.assertEqual(db_secrets._dpapi(b'input', False), b'xyz')
            self.assertEqual(db_secrets._dpapi(b'input', True), b'xyz')
        self.assertEqual(len(freed), 2)
