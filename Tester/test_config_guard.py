"""Standalone backup script: no overwrite or unprotected secret backup."""
import importlib.util
import json
import subprocess
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'installer' / 'safe_config_update.bat'
MARKER = '#__WAREHOUSE_GUARD_PYTHON__'


def load_guard():
    text = SCRIPT.read_text(encoding='utf-8')
    code = text.split('\n' + MARKER + '\n', 1)[1]
    module = types.ModuleType('config_guard_test')
    module.__file__ = str(SCRIPT)
    exec(compile(code, str(SCRIPT), 'exec'), module.__dict__)
    return module


class ConfigGuardTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.project = Path(self.temp.name) / 'project'; self.project.mkdir()
        self.backups = Path(self.temp.name) / 'backups'; self.backups.mkdir()
        self.guard = load_guard()
        # Reversible test double exercises the same file-handling logic, not DPAPI.
        for name in ('protect', 'unprotect'):
            patcher = mock.patch.object(self.guard, name, side_effect=lambda value: bytes(v ^ 0xA5 for v in value))
            patcher.start(); self.addCleanup(patcher.stop)

    def test_backup_and_restore_preserve_existing_files(self):
        secret = b'{"password":"fake-private-value"}'
        (self.project/'server_config.json').write_bytes(secret)
        (self.project/'server_config.secure.json').write_bytes(b'secure-settings')
        folder = self.guard.backup_config(self.project, self.backups)
        self.assertNotIn(secret, (folder/'server_config.json.dpapi').read_bytes())
        self.assertEqual((self.project/'server_config.json').read_bytes(), secret)
        (self.project/'server_config.json').unlink()
        (self.project/'server_config.secure.json').write_bytes(b'newer')
        restored, skipped = self.guard.restore_config(self.project, self.backups)
        self.assertEqual((self.project/'server_config.json').read_bytes(), secret)
        self.assertEqual((self.project/'server_config.secure.json').read_bytes(), b'newer')
        self.assertIn('server_config.json', restored)
        self.assertIn('server_config.secure.json', skipped)

    def test_backup_without_configuration_fails_without_creating_files(self):
        with self.assertRaises(self.guard.GuardError): self.guard.backup_config(self.project, self.backups)
        self.assertEqual(list(self.project.iterdir()), [])

    def test_restore_decrypt_failure_does_not_write_any_file(self):
        (self.project/'server_config.json').write_bytes(b'first')
        (self.project/'server_config.secure.json').write_bytes(b'second')
        self.guard.backup_config(self.project, self.backups)
        (self.project/'server_config.json').unlink(); (self.project/'server_config.secure.json').unlink()
        with mock.patch.object(self.guard, 'unprotect', side_effect=ValueError('bad key')):
            with self.assertRaises(self.guard.GuardError): self.guard.restore_config(self.project, self.backups)
        self.assertEqual(list(self.project.iterdir()), [])

    def test_separate_backups_do_not_overwrite_each_other(self):
        (self.project/'server_config.json').write_bytes(b'first')
        first = self.guard.backup_config(self.project, self.backups)
        (self.project/'server_config.json').write_bytes(b'second')
        second = self.guard.backup_config(self.project, self.backups)
        self.assertNotEqual(first, second)
        self.assertTrue((first/'COMPLETE').is_file()); self.assertTrue((second/'COMPLETE').is_file())

    def test_legacy_config_not_tracked_or_readded(self):
        tracked = subprocess.run(['git', 'ls-files', '--', 'server_config.json'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
        self.assertEqual(tracked, '')
        ignored = subprocess.run(['git', 'check-ignore', '--no-index', 'server_config.json'], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(ignored.returncode, 0)

    def test_example_contains_no_database_password(self):
        example=json.loads((ROOT/'server_config.example.json').read_text(encoding='utf-8'))
        self.assertNotIn('password', example)
        self.assertIn('host', example)
