"""Reset explicitly requested users, without altering inventory or guessing an ambiguous admin."""
import json
from pathlib import Path
import sys
import unittest
from unittest import mock
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fake_mysql import FakeConnection, create_schema
from server.core.auth_utils import hash_password, verify_password

class ResetUsersTest(unittest.TestCase):
    def setUp(self):
        self.db=FakeConnection(); create_schema(self.db)
        self.db.raw.execute('INSERT INTO users (username,password,role,permissions) VALUES (?,?,?,?)', ('first',hash_password('old'),'admin',json.dumps({'users':True})))
        self.primary=self.db.raw.execute('SELECT id FROM users').fetchone()[0]
        self.db.raw.execute('INSERT INTO users (username,password,role) VALUES (?,?,?)',('admin',hash_password('other'),'operator'))
        self.db.raw.execute('INSERT INTO parts (val,quantity) VALUES (?,?)',('keep-me',12))
        self.db.raw.execute('INSERT INTO app_config (`key`,`value`) VALUES (?,?)',('primary_admin_id',str(self.primary)))
        self.db.commit()

    def test_reset_keeps_primary_id_and_inventory_and_replaces_password(self):
        import reset_users
        reset_users.reset_accounts(self.db)
        rows=self.db.raw.execute('SELECT id,username,password,role FROM users').fetchall()
        self.assertEqual(len(rows),1); self.assertEqual((rows[0]['id'],rows[0]['username'],rows[0]['role']),(self.primary,'admin','admin'))
        self.assertTrue(verify_password(rows[0]['password'],'admin'))
        self.assertFalse(verify_password(rows[0]['password'],'old'))
        self.assertEqual(self.db.raw.execute('SELECT quantity FROM parts WHERE val=?',('keep-me',)).fetchone()[0],12)
        self.assertEqual(self.db.raw.execute("SELECT value FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0],str(self.primary))

    def test_invalid_primary_causes_no_deletions(self):
        import reset_users
        self.db.raw.execute("UPDATE app_config SET value='9999' WHERE `key`='primary_admin_id'"); self.db.commit()
        with self.assertRaises(reset_users.ResetError): reset_users.reset_accounts(self.db)
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM users').fetchone()[0],2)

    def test_empty_database_default_admin_password_is_lowercase(self):
        import server.core.database as database
        db=FakeConnection(); create_schema(db)
        with mock.patch.object(database, 'get_db_connection', return_value=db): database.init_db()
        row=db.raw.execute("SELECT password FROM users WHERE username='admin'").fetchone()
        self.assertIsNotNone(row)
        self.assertTrue(verify_password(row['password'],'admin'))
        self.assertFalse(verify_password(row['password'],'Admin'))

    def test_ambiguous_administrators_without_marker_leave_users_unchanged(self):
        import reset_users
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.raw.execute("UPDATE users SET role='admin' WHERE username='admin'"); self.db.commit()
        with self.assertRaises(reset_users.ResetError): reset_users.reset_accounts(self.db)
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM users').fetchone()[0],2)

    def test_failure_during_update_rolls_back_deletion(self):
        import reset_users
        real_cursor = self.db.cursor
        def wrapped_cursor(*args, **kwargs):
            cursor = real_cursor(*args, **kwargs)
            real_execute = cursor.execute
            def execute(query, params=None):
                if query.startswith('UPDATE users SET'): raise RuntimeError('simulated failure')
                return real_execute(query, params)
            cursor.execute = execute
            return cursor
        with mock.patch.object(self.db, 'cursor', side_effect=wrapped_cursor):
            with self.assertRaises(RuntimeError): reset_users.reset_accounts(self.db)
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM users').fetchone()[0],2)
        self.assertEqual(self.db.raw.execute('SELECT quantity FROM parts').fetchone()[0],12)

    def test_no_users_creates_one_primary_admin(self):
        import reset_users
        db=FakeConnection(); create_schema(db); reset_users.reset_accounts(db)
        users=db.raw.execute('SELECT id,username,password,role FROM users').fetchall()
        self.assertEqual(len(users),1);self.assertEqual(users[0]['username'],'admin')
        self.assertTrue(verify_password(users[0]['password'],'admin'))
        self.assertEqual(db.raw.execute("SELECT value FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0],str(users[0]['id']))

    def test_cancelled_cli_does_not_connect_to_database(self):
        import reset_users, server.core.database as database
        with mock.patch.object(reset_users.socket, 'create_connection', side_effect=OSError()), mock.patch('builtins.input', return_value='no'), mock.patch.object(database,'get_db_connection') as connect:
            self.assertEqual(reset_users.main(), 1)
            connect.assert_not_called()

    def test_running_server_prevents_cli_reset(self):
        import reset_users, server.core.database as database
        with mock.patch.object(reset_users.socket, 'create_connection') as sock, mock.patch.object(database,'get_db_connection') as connect:
            self.assertEqual(reset_users.main(),1);connect.assert_not_called()

    def test_rule_requires_short_plain_responses(self):
        rules=(Path(__file__).resolve().parents[1]/'docs/WORK_RULES.md').read_text(encoding='utf-8')
        self.assertIn('پاسخ‌ها کوتاه و ساده باشند', rules)

    def test_launcher_forwards_explicit_reset_argument(self):
        import offline_setup
        with mock.patch.object(offline_setup, 'prepare_venv', return_value=Path('python')), mock.patch.object(offline_setup.subprocess, 'call', return_value=0) as call, mock.patch.object(sys, 'argv', ['offline_setup.py','run','--reset-users']):
            self.assertEqual(offline_setup.main(), 0)
        self.assertIn('--reset-users', call.call_args.args[0])

    def test_plain_run_does_not_reset_users(self):
        import offline_setup
        with mock.patch.object(offline_setup, 'prepare_venv', return_value=Path('python')), mock.patch.object(offline_setup.subprocess, 'call', return_value=0) as call, mock.patch.object(sys, 'argv', ['offline_setup.py','run']):
            self.assertEqual(offline_setup.main(), 0)
        self.assertNotIn('--reset-users', call.call_args.args[0])

    def test_sqlite_journal_files_are_not_committed_again(self):
        ignore=(Path(__file__).resolve().parents[1]/'.gitignore').read_text(encoding='utf-8').splitlines()
        self.assertIn('nexus_warehouse.db-shm', ignore)
        self.assertIn('nexus_warehouse.db-wal', ignore)

    def test_closed_prompt_cancels_without_database_connection(self):
        import reset_users, server.core.database as database
        with mock.patch.object(reset_users.socket, 'create_connection', side_effect=OSError()), mock.patch('builtins.input', side_effect=EOFError), mock.patch.object(database,'get_db_connection') as connect:
            self.assertEqual(reset_users.main(), 1)
            connect.assert_not_called()
