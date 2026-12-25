"""Offline start and build must fail safely and never contact an index."""
import importlib.util
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]

class OfflineSetupTest(unittest.TestCase):
    def test_launcher_and_build_scripts_exist(self):
        for name in ('offline_setup.py','run_warehouse.bat','installer/build_offline.bat','requirements/requirements-offline.txt'):
            self.assertTrue((ROOT/name).is_file(),name)
        source=(ROOT/'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn('--no-index',source)
        self.assertIn('--find-links',source)
        self.assertIn('PyInstaller',source)

    def test_no_secrets_are_in_portable_bundle_selection(self):
        spec=importlib.util.spec_from_file_location('offline_setup',ROOT/'offline_setup.py')
        mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
        self.assertIn('static',mod.PORTABLE_ASSETS)
        self.assertIn('index.html',mod.PORTABLE_ASSETS)
        self.assertNotIn('server_config.json',mod.PORTABLE_ASSETS)
        self.assertNotIn('allowed_origins.json',mod.PORTABLE_ASSETS)

class OfflineSafetyTest(unittest.TestCase):
    def setUp(self):
        spec=importlib.util.spec_from_file_location('offline_safety_setup',ROOT/'offline_setup.py')
        self.mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(self.mod)

    def test_bundle_offline_extras_errors_when_mysql_or_webview2_missing(self):
        # روی هر سیستم بدون اینترنت: MySQL همراه و WebView2 همراه جزو الزامات بیلدند؛ نبودن هر کدام باید خطا بدهد (نه بیلد ناقص).
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp); built = root / 'built'; built.mkdir()
            with patch.object(self.mod, 'ROOT', root):
                with self.assertRaises(RuntimeError) as caught:
                    self.mod.bundle_offline_extras(built)
                # هر دو مسیر جاافتاده در یک پیام: کاربر با یک بار بیلد هر دو را می‌فهمد.
                self.assertIn('vendor/mysql', str(caught.exception))
                self.assertIn('vendor/webview2', str(caught.exception))
                mysql_bin = root / 'vendor' / 'mysql' / 'bin'; mysql_bin.mkdir(parents=True)
                (mysql_bin / 'mysqld.exe').write_bytes(b'fake-mysql')
                with self.assertRaisesRegex(RuntimeError, 'webview2'):
                    self.mod.bundle_offline_extras(built)
                wv2 = root / 'vendor' / 'webview2'; wv2.mkdir()
                (wv2 / 'MicrosoftEdgeWebView2RuntimeInstallerX64.exe').write_bytes(b'fake-webview2')
                self.mod.bundle_offline_extras(built)
            self.assertTrue((built / 'mysql' / 'bin' / 'mysqld.exe').is_file())
            self.assertTrue((built / 'webview2' / 'MicrosoftEdgeWebView2RuntimeInstallerX64.exe').is_file())

    def test_build_fails_fast_when_offline_bundles_missing(self):
        # نبودن MySQL/WebView2 باید در همان اول بیلد خطا بدهد؛ نه بعد از آماده‌سازی pip و اجرای چنددقیقه‌ای PyInstaller.
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            with patch.object(self.mod, 'ROOT', root), patch.object(self.mod, 'is_windows', return_value=True), patch.object(self.mod.sys, 'version_info', (3, 13, 0, 'final', 0)), patch.object(self.mod, 'prepare_venv', return_value=Path('python')) as prep:
                with self.assertRaisesRegex(RuntimeError, 'vendor.mysql'):
                    self.mod.build_portable()
                prep.assert_not_called()

    def test_wheel_tampering_is_rejected(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp); (p/'a.whl').write_bytes(b'changed')
            (p/'SHA256SUMS').write_text('0'*64+'  a.whl\n')
            with patch.object(self.mod, 'WHEELS', p):
                with self.assertRaisesRegex(RuntimeError, 'verification'):
                    self.mod.verify_wheels()

    def test_config_secrets_are_not_embedded_in_staged_build(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)/'src'; root.mkdir()
            (root/'config.py').write_text("DB_CONFIG = {'password': 'DO_NOT_SHIP_THIS'}\nOTHER = 42\n")
            (root/'warehouse_app.py').write_text('pass\n')
            with patch.object(self.mod, 'ROOT', root), patch.object(self.mod, 'SOURCE_FILES', ('config.py','warehouse_app.py')):
                stage=Path(tmp)/'stage'; self.mod.stage_sources(stage)
            result=(stage/'config.py').read_text()
            self.assertNotIn('DO_NOT_SHIP_THIS', result)
            self.assertIn('OTHER = 42', result)

    def test_unmanaged_venv_is_never_overwritten(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            env=Path(tmp)/'env'; env.mkdir(); (env/'user-file').write_text('safe')
            with patch.object(self.mod, 'VENV', env), patch.object(self.mod, 'verify_wheels'):
                with self.assertRaisesRegex(RuntimeError, 'not managed'):
                    self.mod.prepare_venv()
            self.assertEqual((env/'user-file').read_text(), 'safe')

    def test_assets_ignore_unlisted_files_and_reject_links(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)/'root'; root.mkdir(); (root/'static').mkdir()
            (root/'index.html').write_text('html'); (root/'static'/'app.js').write_text('ok')
            (root/'static'/'private.txt').write_text('secret')
            (root/'requirements').mkdir(); (root/'requirements'/'offline-assets.txt').write_text('index.html\nstatic/app.js\n')
            out=Path(tmp)/'out'; out.mkdir()
            with patch.object(self.mod, 'ROOT', root):
                self.mod.copy_portable_assets(out)
                self.assertFalse((out/'static'/'private.txt').exists())
                (root/'static'/'app.js').unlink()
                try:
                    (root/'static'/'app.js').symlink_to(root/'static'/'private.txt')
                except (OSError, NotImplementedError):
                    return
                with self.assertRaisesRegex(RuntimeError, 'symbolic link'):
                    self.mod.copy_portable_assets(out)

    def test_non_windows_does_not_create_a_misleading_exe(self):
        import os
        if os.name != 'nt':
            with self.assertRaisesRegex(RuntimeError, 'requires Windows'):
                self.mod.build_portable()

    def test_build_publishes_unique_folder_and_zip_from_staged_sources(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); (root/'static').mkdir(); (root/'index.html').write_text('html')
            (root/'static'/'app.js').write_text('ok'); (root/'static'/'private.txt').write_text('secret')
            (root/'requirements').mkdir(); (root/'requirements'/'offline-assets.txt').write_text('index.html\nstatic/app.js\n')
            (root/'config.py').write_text("DB_CONFIG = {'password': 'PRIVATE'}\n")
            _mysql_bin=root/'vendor'/'mysql'/'bin'; _mysql_bin.mkdir(parents=True); (_mysql_bin/'mysqld.exe').write_bytes(b'fake-mysql')
            _wv2=root/'vendor'/'webview2'; _wv2.mkdir(parents=True); (_wv2/'MicrosoftEdgeWebView2RuntimeInstallerX64.exe').write_bytes(b'fake-webview2')
            (root/'warehouse_app.py').write_text('pass\n')
            def fake_build(command, cwd, check):
                self.assertIn('--noconsole', command)
                stage=Path(cwd)
                self.assertNotIn('PRIVATE', (stage/'config.py').read_text())
                dist=Path(command[command.index('--distpath')+1])/'HY-Warehouse'
                dist.mkdir(parents=True); (dist/'HY-Warehouse.exe').write_bytes(b'fake')
            with patch.object(self.mod, 'ROOT', root), patch.object(self.mod, 'SOURCE_FILES', ('config.py','warehouse_app.py')), patch.object(self.mod, 'is_windows', return_value=True), patch.object(self.mod.sys, 'version_info', (3, 13, 0, 'final', 0)), patch.object(self.mod, 'prepare_venv', return_value=Path('python')), patch.object(self.mod.subprocess, 'run', side_effect=fake_build):
                folder, archive=self.mod.build_portable()
                folder2, archive2=self.mod.build_portable()
            self.assertNotEqual(folder, folder2)
            self.assertTrue(archive.is_file() and archive2.is_file())
            self.assertTrue((folder/'HY-Warehouse.exe').is_file())
            self.assertTrue((folder/'configure_database.bat').is_file())
            self.assertTrue((folder/'mysql'/'bin'/'mysqld.exe').is_file(), 'MySQL همراه باید در خروجی باشد')
            self.assertTrue((folder/'webview2'/'MicrosoftEdgeWebView2RuntimeInstallerX64.exe').is_file(), 'WebView2 همراه باید در خروجی باشد')
            self.assertTrue((folder/'reset_users.bat').is_file())
            cfg_bat = (folder/'configure_database.bat').read_bytes()
            rst_bat = (folder/'reset_users.bat').read_bytes()
            self.assertNotIn(b'\r\r\n', cfg_bat)
            self.assertNotIn(b'\r\r\n', rst_bat)
            self.assertIn(b'start "" /wait', cfg_bat)
            self.assertIn(b'start "" /wait', rst_bat)
            self.assertIn(b'--configure-db', cfg_bat)
            self.assertIn(b'--reset-users', rst_bat)
            self.assertNotIn('password', (folder/'server_config.example.json').read_text())
            self.assertFalse((folder/'static'/'private.txt').exists())
            self.assertFalse((folder/'server_config.json').exists())
            self.assertNotIn('PRIVATE', (folder/'server_config.example.json').read_text())

    def test_pip_ignores_external_configuration(self):
        import os, tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            envdir=Path(tmp)/'env'; envdir.mkdir(); (envdir/'.warehouse-managed').write_text('ok')
            py=envdir/('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
            py.parent.mkdir(); py.write_text('')
            with patch.object(self.mod, 'VENV', envdir), patch.object(self.mod, 'verify_wheels'), patch.dict(os.environ, {'PIP_FIND_LINKS': 'https://example.invalid/'}), patch.object(self.mod.subprocess, 'run') as run:
                self.mod.prepare_venv()
            args, kwargs=run.call_args
            self.assertIn('--no-index', args[0]); self.assertIn('--only-binary=:all:', args[0])
            self.assertNotIn('PIP_FIND_LINKS', kwargs['env'])
            self.assertEqual(kwargs['env']['PIP_CONFIG_FILE'], os.devnull)

    def test_wrong_package_version_is_not_ready(self):
        from unittest.mock import patch
        with patch.object(self.mod.importlib.metadata, 'version', return_value='0.0.invalid'):
            self.assertFalse(self.mod.runtime_ready())


class FastVenvTest(unittest.TestCase):
    """سرعت بالا آمدن (۰.۱۱۴): محیط سالم ⇒ بدون hash دوبارهٔ wheelها و بدون pip در هر بار اجرا."""

    def setUp(self):
        spec = importlib.util.spec_from_file_location('offline_fast_setup', ROOT / 'offline_setup.py')
        self.mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.mod)

    @staticmethod
    def _fake_env(env):
        env.mkdir(parents=True, exist_ok=True)
        (env / '.warehouse-managed').write_text('Managed by H&Y Warehouse\n')
        pydir = env / ('Scripts' if __import__('os').name == 'nt' else 'bin')
        pydir.mkdir(exist_ok=True)
        (pydir / ('python.exe' if __import__('os').name == 'nt' else 'python')).write_text('')
        return env

    def test_healthy_environment_skips_verify_and_pip(self):
        import os
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            env = self._fake_env(Path(tmp) / 'env')
            with patch.object(self.mod, 'VENV', env):
                # اثر انگشت سالمِ همین لحظه را می‌سازیم (اولین اجرای موفق)
                stamp = self.mod._stage_stamp('requirements-offline.txt')
                (env / '.warehouse-stamp').write_text(stamp, encoding='utf-8')
                with patch.object(self.mod, 'verify_wheels') as verify, \
                        patch.object(self.mod.subprocess, 'run') as run:
                    py = self.mod.ensure_venv_ready()
                verify.assert_not_called(), 'محیط سالم نباید دوباره wheel ها را hash کند'
                run.assert_not_called(), 'محیط سالم نباید هر بار pip اجرا کند'
                self.assertTrue(str(py).endswith('python.exe' if os.name == 'nt' else 'python'))

    def test_stale_stamp_runs_full_prepare_and_refreshes_stamp(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            env = self._fake_env(Path(tmp) / 'env')
            (env / '.warehouse-stamp').write_text('stale-from-old-requirements', encoding='utf-8')
            fake_py = env / 'bin' / 'python'
            with patch.object(self.mod, 'VENV', env), \
                    patch.object(self.mod, 'prepare_venv', return_value=fake_py) as prepare:
                py = self.mod.ensure_venv_ready()
                expected = self.mod._stage_stamp('requirements-offline.txt')
            prepare.assert_called_once(), 'اثر انگشت کهنه باید مسیر کامل را اجرا کند'
            self.assertEqual(py, fake_py)
            self.assertEqual(
                (env / '.warehouse-stamp').read_text(encoding='utf-8'),
                expected,
                'بعد از آماده‌سازی، اثر انگشت باید تازه شود')

    def test_missing_stamp_is_first_run_full_prepare(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            env = self._fake_env(Path(tmp) / 'env')
            fake_py = env / 'bin' / 'python'
            with patch.object(self.mod, 'VENV', env), \
                    patch.object(self.mod, 'prepare_venv', return_value=fake_py) as prepare:
                self.mod.ensure_venv_ready()
            prepare.assert_called_once(), 'بدون اثر انگشت (اولین اجرا) باید مسیر کامل برود'
            self.assertTrue((env / '.warehouse-stamp').is_file())

    def test_wiped_venv_invalidates_stamp(self):
        import tempfile
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as tmp:
            env = Path(tmp) / 'env'
            env.mkdir()
            # اثر انگشت هست ولی venv سالم نیست (پایتون یا marker ندارد)
            with patch.object(self.mod, 'VENV', env), \
                    patch.object(self.mod, 'prepare_venv', return_value=env / 'bin' / 'python') as prepare, \
                    patch.object(self.mod, 'verify_wheels'):
                self.mod.ensure_venv_ready()
            prepare.assert_called_once(), 'venv بدون پایتون/ marker نباید اثر انگشت را بپذیرد'


class PortableStagingAndStartupLogTest(unittest.TestCase):
    """جلوگیری از جاافتادن ماژول‌های سرور در بیلد EXE و ثبت خطای شروع (۰.۱۲۲)."""

    def setUp(self):
        spec = importlib.util.spec_from_file_location('offline_staging_setup', ROOT / 'offline_setup.py')
        self.mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.mod)

    def test_all_server_modules_are_in_source_files(self):
        actual = {
            p.relative_to(ROOT).as_posix()
            for p in (ROOT / 'server').rglob('*.py')
            if '__pycache__' not in p.parts
        }
        listed = set(self.mod.SOURCE_FILES)
        self.assertEqual(
            sorted(actual - listed),
            [],
            'ماژول‌های سرور از SOURCE_FILES در offline_setup.py جا افتاده‌اند و EXE کرش می‌کند',
        )
        missing_on_disk = [name for name in sorted(listed) if not (ROOT / name).is_file()]
        self.assertEqual(missing_on_disk, [], 'فایل‌های لیست‌شده در SOURCE_FILES روی دیسک نیستند')

    def test_staged_sources_import_and_serve_without_missing_modules(self):
        import subprocess
        import sys
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            stage = Path(tmp) / 'stage'
            self.mod.stage_sources(stage)
            self.mod.copy_portable_assets(stage)
            script = (
                "import sys\n"
                "sys.path.insert(0, '.')\n"
                "import warehouse_app\n"
                "warehouse_app.app.testing = True\n"
                "from server.routes.routes import register_routes\n"
                "register_routes(warehouse_app.app, warehouse_app.server_state)\n"
                "client = warehouse_app.app.test_client()\n"
                "assert client.get('/').status_code == 200\n"
                "resp = client.get('/static/js/core/user-guide.jsx')\n"
                "assert resp.status_code == 200 and resp.mimetype == 'application/javascript'\n"
            )
            result = subprocess.run(
                [sys.executable, '-I', '-c', script],
                cwd=str(stage),
                capture_output=True,
                text=True,
                timeout=30,
            )
        self.assertEqual(
            result.returncode,
            0,
            f'اجرای warehouse_app از پوشهٔ stage ناموفق بود:\n{result.stderr}',
        )

    def test_startup_error_helper_logs_traceback_and_notifies_frozen_windows(self):
        import tempfile
        import types
        from unittest.mock import MagicMock, patch
        import warehouse_app

        self.assertTrue(
            hasattr(warehouse_app, 'report_startup_error'),
            'warehouse_app باید تابع report_startup_error را برای ثبت کرش شروع داشته باشد',
        )
        try:
            raise RuntimeError('boom-startup-check')
        except RuntimeError as exc:
            sample_exc = exc

        with tempfile.TemporaryDirectory() as tmp:
            log_path = warehouse_app.report_startup_error(sample_exc, base_dir=tmp, show_dialog=False)
            self.assertEqual(Path(log_path).parent.resolve(), Path(tmp).resolve())
            self.assertEqual(Path(log_path).name, 'startup_error.log')
            content = Path(log_path).read_text(encoding='utf-8')
            self.assertIn('RuntimeError', content)
            self.assertIn('boom-startup-check', content)
            self.assertIn('Traceback', content)

            # مسیر غیرقابل نوشتن (یک فایل به جای پوشه) نباید خود گزارشگر را کرش دهد.
            blocker = Path(tmp) / 'not-a-dir'
            blocker.write_text('x', encoding='utf-8')
            fallback_dir = Path(tmp) / 'fallback-tmp'
            fallback_dir.mkdir()
            with patch('tempfile.gettempdir', return_value=str(fallback_dir)):
                fb_path = warehouse_app.report_startup_error(sample_exc, base_dir=str(blocker), show_dialog=False)
            self.assertTrue(Path(fb_path).is_file())
            self.assertIn('boom-startup-check', Path(fb_path).read_text(encoding='utf-8'))

            # فقط در ویندوز و حالت EXE (frozen) دیالوگ MessageBoxW نمایش داده می‌شود.
            # برای جلوگیری از ساخت WindowsPath در لینوکس، فقط ارجاع os داخل ماژول warehouse_app شبیه‌سازی می‌شود.
            fake_msg = MagicMock()
            fake_ctypes = types.SimpleNamespace(
                windll=types.SimpleNamespace(user32=types.SimpleNamespace(MessageBoxW=fake_msg))
            )
            fake_nt_os = types.SimpleNamespace(name='nt')
            with patch.object(warehouse_app, 'os', fake_nt_os), \
                    patch.object(warehouse_app.sys, 'frozen', True, create=True), \
                    patch.dict('sys.modules', {'ctypes': fake_ctypes}):
                dialog_log = warehouse_app.report_startup_error(sample_exc, base_dir=tmp, show_dialog=True)
            fake_msg.assert_called_once()
            self.assertIn('startup_error.log', fake_msg.call_args.args[1])
            self.assertEqual(Path(dialog_log).name, 'startup_error.log')

            # خارج از حالت frozen حتی روی ویندوز نباید دیالوگ باز شود.
            fake_msg.reset_mock()
            with patch.object(warehouse_app, 'os', fake_nt_os), \
                    patch.object(warehouse_app.sys, 'frozen', False, create=True), \
                    patch.dict('sys.modules', {'ctypes': fake_ctypes}):
                warehouse_app.report_startup_error(sample_exc, base_dir=tmp, show_dialog=True)
            fake_msg.assert_not_called()

    def test_main_entrypoint_guards_imports_and_start_app(self):
        import ast
        tree = ast.parse((ROOT / 'warehouse_app.py').read_text(encoding='utf-8'))
        text = (ROOT / 'warehouse_app.py').read_text(encoding='utf-8')
        self.assertIn('report_startup_error', text)
        main_ifs = [
            node for node in tree.body
            if isinstance(node, ast.If)
            and isinstance(node.test, ast.Compare)
            and isinstance(node.test.left, ast.Name)
            and node.test.left.id == '__name__'
        ]
        self.assertTrue(any(
            any(isinstance(stmt, ast.Try) for stmt in node.body)
            for node in main_ifs
        ), 'بلوک __main__ باید اجرای برنامه و importهای شروع را با try/except محافظت کند')
        # فراخوانی importهای Flask/server هم هنگام اجرای __main__ باید با report_startup_error محافظت شود.
        top_tries = [node for node in tree.body if isinstance(node, ast.Try)]
        self.assertTrue(any(
            'register_routes' in ast.unparse(node) and 'report_startup_error' in ast.unparse(node)
            for node in top_tries
        ), 'importهای سرور در سطح ماژول باید هنگام __main__ با report_startup_error محافظت شوند')

    def test_frozen_main_logs_missing_module_instead_of_silent_exit(self):
        import subprocess
        import sys
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            stage = Path(tmp) / 'stage'
            self.mod.stage_sources(stage)
            (stage / 'server' / 'core' / 'precompiled.py').unlink()
            fake_exe = stage / 'HY-Warehouse.exe'
            fake_exe.write_bytes(b'')
            script = (
                "import runpy, sys\n"
                "sys.frozen = True\n"
                f"sys.executable = {str(fake_exe)!r}\n"
                "sys.path.insert(0, '.')\n"
                "runpy.run_path('warehouse_app.py', run_name='__main__')\n"
            )
            result = subprocess.run(
                [sys.executable, '-I', '-c', script],
                cwd=str(stage),
                capture_output=True,
                text=True,
                timeout=30,
            )
            log_file = stage / 'startup_error.log'
            self.assertEqual(result.returncode, 1)
            self.assertIn('ModuleNotFoundError', result.stderr)
            self.assertIn('server.core.precompiled', result.stderr)
            self.assertTrue(log_file.is_file(), 'باید startup_error.log کنار فایل اجرایی ساخته شود')
            log_text = log_file.read_text(encoding='utf-8')
            self.assertIn('ModuleNotFoundError', log_text)
            self.assertIn('server.core.precompiled', log_text)
            self.assertIn('frozen=True', log_text)

    def test_windowed_streams_and_cli_console_helper(self):
        import sys
        import types
        from unittest.mock import patch
        import warehouse_app

        # جایگزینی امن stdout/stderr برابر None در EXE بدون کنسول
        orig_out, orig_err = sys.stdout, sys.stderr
        try:
            sys.stdout = None
            sys.stderr = None
            warehouse_app._ensure_windowed_streams()
            self.assertIsNotNone(sys.stdout)
            self.assertIsNotNone(sys.stderr)
            sys.stdout.write('ok')
            sys.stderr.write('ok')
        finally:
            sys.stdout.close()
            sys.stderr.close()
            sys.stdout, sys.stderr = orig_out, orig_err

        # در حالت غیرویندوز یا غیرfrozen هیچ کنسولی ساخته نمی‌شود
        self.assertFalse(warehouse_app._attach_console_for_cli())

        # در EXE فریز‌شدهٔ ویندوز وقتی AttachConsole ناموفق باشد، AllocConsole صدا زده می‌شود
        fake_kernel = types.SimpleNamespace(
            AttachConsole=lambda pid: 0,
            AllocConsole=lambda: 1,
        )
        fake_ctypes = types.SimpleNamespace(windll=types.SimpleNamespace(kernel32=fake_kernel))
        with patch.object(warehouse_app.os, 'name', 'nt'), \
             patch.object(warehouse_app.sys, 'frozen', True, create=True), \
             patch.dict(sys.modules, {'ctypes': fake_ctypes}):
            self.assertTrue(warehouse_app._attach_console_for_cli())


