# -*- coding: utf-8 -*-
"""
@file  Tester/test_backup_download_bridge.py
@brief ۰.۲۰۳ — کلید دانلود صفحهٔ پشتیبان‌گیری در برنامهٔ نصب‌شده باید واقعاً فایل را ذخیره کند.

در پنجرهٔ WebView2 (pywebview) دانلود با لینک Blob بی‌صدا نادیده گرفته می‌شد و دکمهٔ
دانلود هیچ کاری نمی‌کرد. حالا پل پایتون پنجرهٔ «ذخیره در کجا؟» ویندوز را باز می‌کند.
این تست چهار چیز را می‌سنجد:
  ۱) اعتبارسنجی نام فایل (بدون مسیر و بدون `..`) تا فقط فایل‌های پوشهٔ پشتیبان خوانده شوند.
  ۲) نوشتن واقعی فایل در مسیری که کاربر انتخاب می‌کند و برگرداندن همان مسیر.
  ۳) انصراف کاربر و فایل ناموجود، بدون نوشتن و بدون خطای خام.
  ۴) اتصال درست: `open_ui_window` پل را به پنجره می‌دهد و `admin/backup.js` اول پل را صدا می‌زند.
"""
import os
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import server.core.services as services  # noqa: E402
from server.core.desktop_download import DesktopDownloadBridge, _safe_backup_path  # noqa: E402

BACKUP_NAME = 'HY_backup_2026-12-30_23-26-00.sql'
BACKUP_CONTENT = b'-- backup sample\n'


def fake_webview(dialog_result=None, dialog_error=None):
    """ماژول جعلی pywebview با یک پنجره که create_file_dialog دارد."""
    mod = types.ModuleType('webview')
    mod.SAVE_DIALOG = 'save-dialog'
    calls = []

    class _Window:
        def create_file_dialog(self, dialog_type, *args, **kwargs):
            calls.append({'type': dialog_type, 'args': args, 'kwargs': kwargs})
            if dialog_error:
                raise dialog_error
            return dialog_result

    window = _Window()
    mod.windows = [window]
    mod.create_window = lambda title, url, **kwargs: window
    mod.start = lambda *args, **kwargs: None
    mod.calls = calls
    return mod


class BackupDownloadBridgeTest(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.source = Path(self.folder.name) / BACKUP_NAME
        self.source.write_bytes(BACKUP_CONTENT)
        self.bridge = DesktopDownloadBridge(self.folder.name)
        self.target_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.target_dir.cleanup)
        self.target = os.path.join(self.target_dir.name, 'downloaded.sql')

    # ---------------------------------------------------------------- نام فایل
    def test_valid_name_resolves_inside_backup_folder(self):
        self.assertEqual(_safe_backup_path(self.folder.name, BACKUP_NAME), str(self.source))

    def test_traversal_names_are_rejected(self):
        for bad in ('../server_config.json', '..', 'sub/dir.sql', 'a\\b.sql', 'file?.sql', ''):
            with self.subTest(name=bad):
                with self.assertRaises(ValueError):
                    _safe_backup_path(self.folder.name, bad)

    def test_missing_file_raises_file_not_found(self):
        with self.assertRaises(FileNotFoundError):
            _safe_backup_path(self.folder.name, 'not_there.sql')

    # ------------------------------------------------------- ذخیره از راه پل
    def test_saves_file_to_chosen_path_and_reports_it(self):
        fake = fake_webview(dialog_result=self.target)
        with patch.dict(sys.modules, {'webview': fake}):
            result = self.bridge.save_backup(BACKUP_NAME)
        self.assertEqual(result, {'saved': self.target})
        with open(self.target, 'rb') as stream:
            self.assertEqual(stream.read(), BACKUP_CONTENT)
        # نام پیشنهادی پنجرهٔ ذخیره همان نام فایل پشتیبان است
        self.assertEqual(fake.calls[0]['kwargs'].get('save_filename'), BACKUP_NAME)

    def test_tuple_result_from_older_pywebview_is_understood(self):
        fake = fake_webview(dialog_result=(self.target,))
        with patch.dict(sys.modules, {'webview': fake}):
            result = self.bridge.save_backup(BACKUP_NAME)
        self.assertEqual(result, {'saved': self.target})
        self.assertTrue(os.path.isfile(self.target))

    def test_cancel_writes_nothing(self):
        fake = fake_webview(dialog_result=None)
        with patch.dict(sys.modules, {'webview': fake}):
            result = self.bridge.save_backup(BACKUP_NAME)
        self.assertEqual(result, {'cancelled': True})
        self.assertFalse(os.path.exists(self.target))

    def test_missing_backup_returns_readable_error(self):
        result = self.bridge.save_backup('ghost.sql')
        self.assertIn('error', result)
        self.assertIn('پیدا نشد', result['error'])

    def test_invalid_name_returns_readable_error_without_touching_disk(self):
        result = self.bridge.save_backup('../server_config.json')
        self.assertIn('error', result)
        self.assertIn('نامعتبر', result['error'])

    def test_dialog_failure_is_reported_not_raised(self):
        fake = fake_webview(dialog_error=RuntimeError('dialog exploded'))
        with patch.dict(sys.modules, {'webview': fake}):
            result = self.bridge.save_backup(BACKUP_NAME)
        self.assertIn('error', result)
        self.assertIn('پنجرهٔ ذخیره', result['error'])

    def test_without_webview_returns_error_instead_of_crashing(self):
        with patch.dict(sys.modules, {'webview': None}):
            result = self.bridge.save_backup(BACKUP_NAME)
        self.assertIn('error', result)

    # --------------------------------------------------- اتصال به پنجرهٔ برنامه
    def test_build_download_bridge_exposes_save_backup(self):
        bridge = services.build_download_bridge()
        self.assertTrue(callable(getattr(bridge, 'save_backup', None)))

    def test_open_ui_window_gives_bridge_to_webview(self):
        captured = {}
        fake = fake_webview(dialog_result=None)

        def create_window(title, url, **kwargs):
            captured.update(kwargs)
            return None

        fake.create_window = create_window
        with patch.dict(sys.modules, {'webview': fake}):
            mode = services.open_ui_window('http://127.0.0.1:8090/')
        self.assertEqual(mode, 'webview')
        self.assertTrue(callable(getattr(captured.get('js_api'), 'save_backup', None)))

    # --------------------------------------------------------- سمت صفحه (JS)
    def test_frontend_calls_bridge_before_blob_download(self):
        source = (ROOT / 'static' / 'js' / 'admin' / 'backup.js').read_text(encoding='utf-8')
        self.assertIn('pywebview', source, 'صفحه باید پل پایتون را بشناسد')
        self.assertIn('save_backup', source)
        bridge_at = source.index('const desktopBridge')
        blob_at = source.index('URL.createObjectURL')
        self.assertLess(bridge_at, blob_at, 'اول پل، بعد روش قبلی Blob')
        compiled = (ROOT / 'static' / 'compiled' / 'admin' / 'backup.js').read_text(encoding='utf-8')
        self.assertIn('save_backup', compiled, 'فایل کامپایل‌شده هم باید پل را داشته باشد')


if __name__ == '__main__':
    unittest.main()
