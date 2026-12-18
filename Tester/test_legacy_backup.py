# -*- coding: utf-8 -*-
"""
@file  Tester/test_legacy_backup.py
@brief ۰.۹۰ — بک‌آپ خودکار فایل بانک قدیمی ریشه (گزینه الف): هر فایل *.db
       در ریشه، هنگام اجرا در پوشه backups/ کپی می‌شود تا با حذف از گیت از بین نرود.
@note  پیش از پیاده‌سازی نوشته شد و باید قرمز باشد.
"""
import os
import sys
import tempfile
import time
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

try:
    import server.core.legacy_backup as legacy_backup
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "ماژول legacy_backup هنوز ساخته نشده است")
class LegacyBackupTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name) / 'project'
        self.backups = Path(self.tmp.name) / 'backups'
        self.base.mkdir()
        self.db_file = self.base / 'nexus_warehouse.db'
        self.db_file.write_bytes(b'SQLITE-LEGACY-DATA')

    def tearDown(self):
        self.tmp.cleanup()

    def test_root_db_file_is_copied_into_backups(self):
        result = legacy_backup.backup_legacy_databases(self.base, self.backups)
        target = self.backups / 'nexus_warehouse.db'
        self.assertTrue(target.exists(), 'فایل بانک قدیمی در backups/ کپی نشد')
        self.assertEqual(target.read_bytes(), b'SQLITE-LEGACY-DATA')
        self.assertIn('nexus_warehouse.db', result)

    def test_unchanged_file_is_not_copied_twice(self):
        legacy_backup.backup_legacy_databases(self.base, self.backups)
        result = legacy_backup.backup_legacy_databases(self.base, self.backups)
        self.assertEqual(result, [], 'فایل بدون تغییر دوباره کپی شد')

    def test_changed_file_is_copied_again(self):
        legacy_backup.backup_legacy_databases(self.base, self.backups)
        time.sleep(0.05)
        self.db_file.write_bytes(b'NEWER-DATA')
        result = legacy_backup.backup_legacy_databases(self.base, self.backups)
        self.assertIn('nexus_warehouse.db', result)
        self.assertEqual((self.backups / 'nexus_warehouse.db').read_bytes(), b'NEWER-DATA')

    def test_missing_file_is_harmless(self):
        self.db_file.unlink()
        result = legacy_backup.backup_legacy_databases(self.base, self.backups)
        self.assertEqual(result, [])


class StartAppCallsBackupTest(unittest.TestCase):
    """شروع برنامه باید بک‌آپ را قبل از init_db صدا بزند."""

    def test_start_app_contains_backup_call(self):
        text = (ROOT / 'warehouse_app.py').read_text(encoding='utf-8')
        self.assertIn('backup_legacy_databases(', text,
                      'start_app بک‌آپ فایل بانک قدیمی را صدا نمی‌زند')
        self.assertLess(text.index('backup_legacy_databases('), text.index('init_db()'),
                        'بک‌آپ باید قبل از init_db اجرا شود')


if __name__ == '__main__':
    unittest.main()
