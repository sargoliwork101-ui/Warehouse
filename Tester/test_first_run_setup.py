# -*- coding: utf-8 -*-
"""
@file  Tester/test_first_run_setup.py
@brief آزمون‌های راه‌اندازی اولیه (First-Run Setup) و مدیریت MySQL داخلی قابل حمل (۰.۱۲۳).
@note  همه آزمون‌ها بدون اینترنت و بدون نیاز به MySQL واقعی (با mock/tempdir) اجرا می‌شوند.
"""
import importlib.util
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import MagicMock, patch

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from flask import Flask


def _make_setup_app():
    from server.routes.routes_auth import register_auth_routes
    from server.routes.routes_setup import register_setup_routes
    app = Flask(__name__)
    app.testing = True
    state = {"last_heartbeat": 0, "shutdown_trigger": False}
    register_auth_routes(app, state)
    register_setup_routes(app, state)
    return app


class LocalMysqlUnitTest(unittest.TestCase):
    def test_generate_root_password_is_strong_and_unique(self):
        from server.core import local_mysql
        p1 = local_mysql.generate_root_password()
        p2 = local_mysql.generate_root_password()
        self.assertGreaterEqual(len(p1), 16)
        self.assertNotEqual(p1, p2)
        self.assertTrue(p1.isalnum(), 'رمز تصادفی نباید شامل کاراکتر مشکل‌ساز برای SQL/shell باشد')

    def test_validate_setup_params(self):
        from server.core import local_mysql
        host, port, user, db = local_mysql.validate_setup_params('127.0.0.1', '3307', 'root', 'HY')
        self.assertEqual((host, port, user, db), ('127.0.0.1', 3307, 'root', 'HY'))
        for bad in (
            ('', 3306, 'root', 'HY'),
            ('127.0.0.1', 0, 'root', 'HY'),
            ('127.0.0.1', 70000, 'root', 'HY'),
            ('127.0.0.1', 'abc', 'root', 'HY'),
            ('127.0.0.1', 3306, '', 'HY'),
            ('127.0.0.1', 3306, 'root', 'HY; DROP TABLE users'),
        ):
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError):
                    local_mysql.validate_setup_params(*bad)

    def test_find_bundled_mysql_bin_and_meta_has_no_password(self):
        from server.core import local_mysql
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            self.assertIsNone(local_mysql.find_bundled_mysql_bin(base))
            bin_dir = base / 'mysql' / 'bin'
            bin_dir.mkdir(parents=True)
            (bin_dir / 'mysqld.exe').write_bytes(b'')
            (bin_dir / 'mysql.exe').write_bytes(b'')
            (bin_dir / 'mysqldump.exe').write_bytes(b'')
            found = local_mysql.find_bundled_mysql_bin(base)
            self.assertEqual(found, bin_dir.resolve())

            local_mysql.save_local_mysql_meta(base, {
                'enabled': True,
                'port': 3307,
                'data_dir': str(base / 'data'),
                'mysql_bin_dir': str(bin_dir),
                'password': 'SHOULD_NOT_BE_STORED',
            })
            meta_file = base / local_mysql.LOCAL_MYSQL_META_FILE
            raw = json.loads(meta_file.read_text(encoding='utf-8'))
            self.assertNotIn('password', raw)
            self.assertTrue(raw['enabled'])
            self.assertEqual(raw['port'], 3307)

    def test_initialize_local_mysql_orchestrates_securely_without_echoing_password(self):
        from server.core import local_mysql
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp) / 'app'
            data_dir = Path(tmp) / 'data'
            bin_dir = base / 'mysql' / 'bin'
            bin_dir.mkdir(parents=True)
            (bin_dir / 'mysqld.exe').write_bytes(b'')
            (bin_dir / 'mysql.exe').write_bytes(b'')
            (bin_dir / 'mysqldump.exe').write_bytes(b'')

            fake_proc = MagicMock()
            fake_proc.poll.return_value = None
            commands = []
            captured_init_sql = []
            captured_init_paths = []

            def fake_run(cmd, **kwargs):
                commands.append(cmd)
                (data_dir / 'mysql').mkdir(parents=True, exist_ok=True)
                return MagicMock(returncode=0, stdout=b'', stderr=b'')

            def fake_popen(cmd, **kwargs):
                commands.append(cmd)
                for arg in cmd:
                    if arg.startswith('--init-file='):
                        p = Path(arg.split('=', 1)[1])
                        captured_init_paths.append(p)
                        captured_init_sql.append(p.read_text(encoding='utf-8'))
                return fake_proc

            connect_calls = []

            def fake_connect(**kwargs):
                connect_calls.append(kwargs)
                self.assertEqual(kwargs.get('host'), '127.0.0.1')
                self.assertEqual(kwargs.get('password'), 'MyStrongTestPassword123')
                conn = MagicMock()
                return conn

            saved_calls = []
            init_db_mock = MagicMock()

            with patch.object(local_mysql.subprocess, 'run', side_effect=fake_run), \
                    patch.object(local_mysql.subprocess, 'Popen', side_effect=fake_popen), \
                    patch.object(local_mysql, 'is_tcp_port_open', side_effect=[False, True]), \
                    patch.object(local_mysql, '_mysql_connect', side_effect=fake_connect), \
                    patch.object(local_mysql.db_secrets, 'save_settings',
                                 side_effect=lambda path, data: saved_calls.append((path, data))), \
                    patch('server.core.database.init_db', init_db_mock):
                result = local_mysql.initialize_local_mysql(
                    root_password='MyStrongTestPassword123',
                    port=3307,
                    database_name='HY',
                    base_dir=base,
                    data_dir=data_dir,
                )

            self.assertTrue(result['success'])
            self.assertNotIn('password', result)
            self.assertNotIn('MyStrongTestPassword123', json.dumps(result))
            self.assertTrue(any('--initialize-insecure' in c for c in commands))
            self.assertTrue(any('--bind-address=127.0.0.1' in c and '--port=3307' in c for c in commands))
            # جلوگیری از خطای 1130 و 1044: رمز و مجوز کامل root@127.0.0.1 باید با --init-file اعمال شود.
            self.assertEqual(len(captured_init_sql), 1)
            sql_text = captured_init_sql[0]
            self.assertIn("ALTER USER 'root'@'localhost'", sql_text)
            self.assertIn("CREATE USER IF NOT EXISTS 'root'@'127.0.0.1'", sql_text)
            self.assertIn("ALTER USER 'root'@'127.0.0.1'", sql_text)
            self.assertIn("GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION", sql_text)
            self.assertIn('FLUSH PRIVILEGES', sql_text)
            # فایل موقت SQL حاوی رمز باید بلافاصله پاک شود.
            self.assertFalse(captured_init_paths[0].exists())
            self.assertEqual(len(saved_calls), 1)
            _, saved_data = saved_calls[0]
            self.assertEqual(saved_data['host'], '127.0.0.1')
            self.assertEqual(saved_data['port'], 3307)
            self.assertEqual(saved_data['password'], 'MyStrongTestPassword123')
            self.assertTrue(saved_data['mysqldump_path'].endswith('mysqldump.exe'))
            self.assertTrue(saved_data['mysql_client_path'].endswith('mysql.exe'))
            init_db_mock.assert_called_once()
            # بعد از init_db باید اتصال واقعی به خود دیتابیس مقصد هم تأیید شود تا 1044 بی‌صدا رد نشود.
            self.assertTrue(any(call.get('database') == 'HY' for call in connect_calls))
            # metadata روی دیسک هیچ رمزی ندارد و نشانگر grants_v2 ثبت می‌شود.
            meta_raw = (base / local_mysql.LOCAL_MYSQL_META_FILE).read_text(encoding='utf-8')
            self.assertNotIn('MyStrongTestPassword123', meta_raw)
            self.assertTrue(json.loads(meta_raw).get('grants_v2'))
            local_mysql.stop_local_mysql()

    def test_start_upgrades_existing_local_mysql_missing_grants_v2(self):
        from server.core import local_mysql
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp) / 'app'
            data_dir = Path(tmp) / 'data'
            bin_dir = base / 'mysql' / 'bin'
            bin_dir.mkdir(parents=True)
            (bin_dir / 'mysqld.exe').write_bytes(b'')
            (data_dir / 'mysql').mkdir(parents=True)
            # شبیه‌سازی نصب ۰.۱۲۴: local_mysql.json فعال است ولی grants_v2 ندارد (خطای 1044).
            local_mysql.save_local_mysql_meta(base, {
                'enabled': True, 'port': 3307, 'data_dir': str(data_dir), 'mysql_bin_dir': str(bin_dir),
            })

            captured_sql = []
            captured_files = []
            fake_proc = MagicMock()
            fake_proc.poll.return_value = None

            def fake_popen(cmd, **kwargs):
                for arg in cmd:
                    if arg.startswith('--init-file='):
                        p = Path(arg.split('=', 1)[1])
                        captured_files.append(p)
                        captured_sql.append(p.read_text(encoding='utf-8'))
                return fake_proc

            with patch.object(local_mysql, 'is_tcp_port_open', side_effect=[False, True]), \
                    patch.object(local_mysql.subprocess, 'Popen', side_effect=fake_popen):
                status = local_mysql.start_local_mysql_if_configured(base)
            self.assertTrue(status['started'])
            self.assertEqual(len(captured_sql), 1)
            self.assertIn("GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION", captured_sql[0])
            self.assertIn('FLUSH PRIVILEGES', captured_sql[0])
            self.assertNotIn('IDENTIFIED BY', captured_sql[0])
            self.assertFalse(captured_files[0].exists())
            self.assertTrue(local_mysql.load_local_mysql_meta(base).get('grants_v2'))
            local_mysql.stop_local_mysql()

            # اجرای بعدی دیگر --init-file لازم ندارد.
            captured_sql.clear()
            with patch.object(local_mysql, 'is_tcp_port_open', side_effect=[False, True]), \
                    patch.object(local_mysql.subprocess, 'Popen', side_effect=fake_popen):
                status2 = local_mysql.start_local_mysql_if_configured(base)
            self.assertTrue(status2['started'])
            self.assertEqual(captured_sql, [])
            local_mysql.stop_local_mysql()

    def test_retry_after_partial_init_reapplies_init_file_only_without_user_schema(self):
        from server.core import local_mysql
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp) / 'app'
            data_dir = Path(tmp) / 'data'
            bin_dir = base / 'mysql' / 'bin'
            bin_dir.mkdir(parents=True)
            (bin_dir / 'mysqld.exe').write_bytes(b'')
            (bin_dir / 'mysql.exe').write_bytes(b'')
            (bin_dir / 'mysqldump.exe').write_bytes(b'')
            # شبیه‌سازی تلاش اول ناموفق: پوشه داده سیستم ساخته شده اما هیچ دیتابیس کاربری یا local_mysql.json وجود ندارد.
            (data_dir / 'mysql').mkdir(parents=True)
            (data_dir / 'sys').mkdir()

            seen_cmds = []
            seen_files = []
            fake_proc = MagicMock()
            fake_proc.poll.return_value = None

            def fake_popen(cmd, **kwargs):
                seen_cmds.append(cmd)
                for arg in cmd:
                    if arg.startswith('--init-file='):
                        seen_files.append(Path(arg.split('=', 1)[1]))
                return fake_proc

            with patch.object(local_mysql.subprocess, 'Popen', side_effect=fake_popen), \
                    patch.object(local_mysql, 'is_tcp_port_open', side_effect=[False, True]), \
                    patch.object(local_mysql, '_mysql_connect', return_value=MagicMock()), \
                    patch.object(local_mysql.db_secrets, 'save_settings'), \
                    patch('server.core.database.init_db'):
                local_mysql.initialize_local_mysql('RetryPass123', port=3307, database_name='Warehouse',
                                                   base_dir=base, data_dir=data_dir)
            self.assertTrue(any(any(a.startswith('--init-file=') for a in cmd) for cmd in seen_cmds))
            self.assertTrue(seen_files and not seen_files[0].exists())
            local_mysql.stop_local_mysql()

            # اگر دیتابیس کاربری وجود داشته باشد (مثلاً Warehouse)، نباید رمز را با --init-file بازنویسی کند.
            (base / local_mysql.LOCAL_MYSQL_META_FILE).unlink()
            (data_dir / 'Warehouse').mkdir()
            seen_cmds.clear()
            with patch.object(local_mysql.subprocess, 'Popen', side_effect=fake_popen), \
                    patch.object(local_mysql, 'is_tcp_port_open', side_effect=[False, True]), \
                    patch.object(local_mysql, '_mysql_connect', return_value=MagicMock()), \
                    patch.object(local_mysql.db_secrets, 'save_settings'), \
                    patch('server.core.database.init_db'):
                local_mysql.initialize_local_mysql('RetryPass123', port=3307, database_name='Warehouse',
                                                   base_dir=base, data_dir=data_dir)
            self.assertFalse(any(any(a.startswith('--init-file=') for a in cmd) for cmd in seen_cmds))
            local_mysql.stop_local_mysql()

    def test_sql_string_literal_escapes_and_rejects_control_chars(self):
        from server.core import local_mysql
        self.assertEqual(local_mysql._sql_string_literal("a'b\\c"), "'a\\'b\\\\c'")
        for bad in ('abc\n', 'abc\r', 'abc\x00'):
            with self.assertRaises(ValueError):
                local_mysql._sql_string_literal(bad)

    def test_initialize_local_mysql_stops_process_on_failure(self):
        from server.core import local_mysql
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp) / 'app'
            data_dir = Path(tmp) / 'data'
            bin_dir = base / 'mysql' / 'bin'
            bin_dir.mkdir(parents=True)
            (bin_dir / 'mysqld.exe').write_bytes(b'')
            (bin_dir / 'mysql.exe').write_bytes(b'')
            (bin_dir / 'mysqldump.exe').write_bytes(b'')

            fake_proc = MagicMock()
            fake_proc.poll.return_value = None
            with patch.object(local_mysql.subprocess, 'run',
                              side_effect=lambda *a, **k: ((data_dir / 'mysql').mkdir(parents=True, exist_ok=True), MagicMock(returncode=0))[1]), \
                    patch.object(local_mysql.subprocess, 'Popen', return_value=fake_proc), \
                    patch.object(local_mysql, 'is_tcp_port_open', side_effect=[False, True]), \
                    patch.object(local_mysql, '_mysql_connect', side_effect=RuntimeError('auth fail')):
                with self.assertRaises(RuntimeError):
                    local_mysql.initialize_local_mysql('StrongPass99', port=3307, base_dir=base, data_dir=data_dir)
            fake_proc.terminate.assert_called_once()

    def test_start_skips_when_disabled_or_port_already_open(self):
        from server.core import local_mysql
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            self.assertFalse(local_mysql.start_local_mysql_if_configured(base)['started'])
            bin_dir = base / 'mysql' / 'bin'
            bin_dir.mkdir(parents=True)
            (bin_dir / 'mysqld.exe').write_bytes(b'')
            local_mysql.save_local_mysql_meta(base, {
                'enabled': True, 'port': 3307, 'data_dir': str(base / 'data'), 'mysql_bin_dir': str(bin_dir),
            })
            with patch.object(local_mysql, 'is_tcp_port_open', return_value=True), \
                    patch.object(local_mysql.subprocess, 'Popen') as popen:
                status = local_mysql.start_local_mysql_if_configured(base)
            self.assertFalse(status['started'])
            self.assertEqual(status['reason'], 'already_running')
            popen.assert_not_called()


class SetupRoutesTest(unittest.TestCase):
    def setUp(self):
        self.app = _make_setup_app()
        self.client = self.app.test_client()

    def test_non_loopback_requests_are_rejected(self):
        for method, path in (
            ('get', '/api/setup/status'),
            ('post', '/api/setup/connect'),
            ('post', '/api/setup/init-local'),
        ):
            fn = getattr(self.client, method)
            resp = fn(path, environ_overrides={'REMOTE_ADDR': '192.168.1.50'}, json={})
            self.assertEqual(resp.status_code, 403, f'{path} نباید از شبکه بیرونی در دسترس باشد')

    def test_status_when_unconfigured_suggests_password_without_leaking_secrets(self):
        with patch('server.routes.routes_setup.inspect_setup_status', return_value={
            'configured': False,
            'needs_setup': True,
            'reason': 'missing_config',
            'bundled_mysql_available': True,
            'default_port': 3307,
            'suggested_password': 'GeneratedRandomPass123',
            'local_mysql_enabled': False,
            'local_data_dir': 'C:/Users/demo/AppData/Local/HY-Warehouse/mysql-data',
        }):
            resp = self.client.get('/api/setup/status', environ_overrides={'REMOTE_ADDR': '127.0.0.1'})
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data['needs_setup'])
        self.assertTrue(data['bundled_mysql_available'])
        self.assertTrue(data['suggested_password'])

    def test_status_when_configured_locks_setup_and_hides_suggested_password(self):
        with patch('server.routes.routes_setup.inspect_setup_status', return_value={
            'configured': True,
            'needs_setup': False,
            'reason': 'ok',
            'bundled_mysql_available': False,
            'default_port': 3307,
            'local_mysql_enabled': False,
            'local_data_dir': '',
        }):
            resp = self.client.get('/api/setup/status', environ_overrides={'REMOTE_ADDR': '127.0.0.1'})
            self.assertEqual(resp.status_code, 200)
            self.assertNotIn('suggested_password', resp.get_json())
            c_resp = self.client.post('/api/setup/connect', environ_overrides={'REMOTE_ADDR': '127.0.0.1'}, json={})
            self.assertEqual(c_resp.status_code, 409)
            i_resp = self.client.post('/api/setup/init-local', environ_overrides={'REMOTE_ADDR': '127.0.0.1'}, json={})
            self.assertEqual(i_resp.status_code, 409)

    def test_connect_validates_saves_and_initializes_db(self):
        fake_conn = MagicMock()
        with patch('server.routes.routes_setup._is_already_configured', return_value=False), \
                patch('server.routes.routes_setup._test_mysql_connection', return_value=fake_conn) as test_conn, \
                patch('server.core.db_secrets.save_settings') as save_settings, \
                patch('server.core.database.init_db') as init_db:
            bad = self.client.post('/api/setup/connect', environ_overrides={'REMOTE_ADDR': '127.0.0.1'}, json={
                'host': '127.0.0.1', 'port': 99999, 'user': 'root', 'password': 'pw', 'database': 'HY',
            })
            self.assertEqual(bad.status_code, 400)

            ok = self.client.post('/api/setup/connect', environ_overrides={'REMOTE_ADDR': '127.0.0.1'}, json={
                'host': '127.0.0.1', 'port': 3306, 'user': 'root', 'password': 'secret-user-pw', 'database': 'HY',
            })
            self.assertEqual(ok.status_code, 200)
            payload = ok.get_json()
            self.assertTrue(payload['success'])
            self.assertTrue(payload['admin_notice'])
            self.assertNotIn('secret-user-pw', json.dumps(payload))
            test_conn.assert_called_once()
            save_settings.assert_called_once()
            init_db.assert_called_once()

    def test_init_local_validates_and_delegates_to_local_mysql(self):
        with patch('server.routes.routes_setup._is_already_configured', return_value=False), \
                patch('server.core.local_mysql.initialize_local_mysql', return_value={
                    'success': True, 'host': '127.0.0.1', 'port': 3307, 'database': 'HY',
                }) as init_local:
            bad = self.client.post('/api/setup/init-local', environ_overrides={'REMOTE_ADDR': '127.0.0.1'}, json={
                'port': 3307, 'password': '', 'database': 'HY',
            })
            self.assertEqual(bad.status_code, 400)

            ok = self.client.post('/api/setup/init-local', environ_overrides={'REMOTE_ADDR': '127.0.0.1'}, json={
                'port': 3307, 'password': 'MyCustomLocalPass9', 'database': 'HY',
            })
            self.assertEqual(ok.status_code, 200)
            payload = ok.get_json()
            self.assertTrue(payload['success'])
            self.assertTrue(payload['admin_notice'])
            self.assertNotIn('MyCustomLocalPass9', json.dumps(payload))
            init_local.assert_called_once()


class SetupFrontendContractTest(unittest.TestCase):
    def test_setup_wizard_exists_is_referenced_and_wired_into_login(self):
        wizard_path = ROOT / 'static' / 'js' / 'core' / 'setup-wizard.jsx'
        self.assertTrue(wizard_path.is_file(), 'setup-wizard.jsx هنوز ساخته نشده است')
        wizard = wizard_path.read_text(encoding='utf-8')
        for phrase in (
            'MySQL دارم',
            'MySQL ندارم',
            '/setup/connect',
            '/setup/init-local',
            'admin',
            'کپی رمز',
        ):
            self.assertIn(phrase, wizard)
        shell = (ROOT / 'static' / 'js' / 'core' / 'main-shell.js').read_text(encoding='utf-8')
        self.assertIn('SetupWizard', shell)
        self.assertIn('/setup/status', shell)
        index = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.assertIn('/static/js/core/setup-wizard.jsx', index)
        assets = (ROOT / 'requirements' / 'offline-assets.txt').read_text(encoding='utf-8')
        self.assertIn('static/compiled/core/setup-wizard.js', assets)

    def test_offline_setup_bundles_vendor_mysql_and_webview2_required_and_ignores_them_in_git(self):
        src = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn("'server/core/local_mysql.py'", src)
        self.assertIn("'server/routes/routes_setup.py'", src)
        self.assertIn("vendor' / 'mysql'", src)
        self.assertIn('def bundle_offline_extras', src)
        self.assertIn('def require_offline_bundles', src)
        self.assertIn("vendor' / 'webview2'", src)
        self.assertIn('MicrosoftEdgeWebView2RuntimeInstallerX64.exe', src)
        gitignore = (ROOT / '.gitignore').read_text(encoding='utf-8')
        self.assertIn('vendor/mysql/', gitignore)
        self.assertIn('local_mysql.json', gitignore)
        self.assertIn('vendor/webview2/*.exe', gitignore)
        # پوشه‌های دستی از قبل ساخته شده‌اند تا کاربر فقط فایل را بگذارد (۰.۱۵۲): README هر دو در گیت است.
        self.assertTrue((ROOT / 'vendor' / 'mysql' / 'README.md').is_file())
        self.assertTrue((ROOT / 'vendor' / 'webview2' / 'README.md').is_file())
        self.assertIn('!vendor/mysql/README.md', gitignore)


if __name__ == '__main__':
    unittest.main()
