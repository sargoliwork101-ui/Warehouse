"""Offline start and build must fail safely and never contact an index."""
import importlib.util
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]

class OfflineSetupTest(unittest.TestCase):
    def test_launcher_and_build_scripts_exist(self):
        for name in ('offline_setup.py','tools/run_warehouse.bat','tools/build_offline.bat','requirements/requirements-offline.txt'):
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
            (root/'warehouse_app.py').write_text('pass\n')
            def fake_build(command, cwd, check):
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
            self.assertTrue((folder/'reset_users.bat').is_file())
            self.assertNotIn(b'\r\r\n', (folder/'configure_database.bat').read_bytes())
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
