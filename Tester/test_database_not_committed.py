# -*- coding: utf-8 -*-
"""
@file  Tester/test_database_not_committed.py
@brief ۰.۸۸ — فایل بانک SQLite همراه پروژه نباید در گیت باشد و نباید داده شخصی داشته باشد.
@note  این آزمون پیش از اصلاح نوشته شد و باید قرمز باشد.
"""
import re
import sqlite3
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / 'nexus_warehouse.db'


class DatabaseNotCommittedTest(unittest.TestCase):
    def _git(self, *args):
        try:
            return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, timeout=30)
        except (OSError, subprocess.SubprocessError):
            self.skipTest('git در دسترس نیست')

    def test_database_file_is_not_tracked(self):
        result = self._git('ls-files', '--error-unmatch', 'nexus_warehouse.db')
        self.assertNotEqual(result.returncode, 0,
                            'فایل بانک nexus_warehouse.db در گیت کامیت شده است')

    def test_database_is_ignored_by_git(self):
        result = self._git('check-ignore', '--no-index', 'nexus_warehouse.db')
        self.assertEqual(result.returncode, 0,
                         'nexus_warehouse.db در .gitignore نیست و ممکن است دوباره کامیت شود')

    def test_tracked_database_has_no_personal_data(self):
        # اگر فایل روی دیسک هست، نباید شناسه شخصی داشته باشد.
        if not DB.exists():
            self.skipTest('فایل بانک محلی وجود ندارد')
        con = sqlite3.connect(str(DB))
        try:
            tables = [r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")]
            found = []
            for table in tables:
                cols = [d[1] for d in con.execute(f'PRAGMA table_info({table})')]
                for column in cols:
                    for (value,) in con.execute(f'SELECT {column} FROM {table} WHERE {column} IS NOT NULL'):
                        if re.fullmatch(r'09\d{9}', str(value)):
                            found.append(f'{table}.{column}')
            self.assertEqual(found, [], 'شناسه شخصی در فایل بانک: ' + ', '.join(sorted(set(found))))
        finally:
            con.close()


if __name__ == '__main__':
    unittest.main()
