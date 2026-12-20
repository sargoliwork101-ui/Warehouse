"""Argon2id migration must preserve existing accounts and never accept wrong passwords."""
import hashlib
from test_integration_flows import FlowBase
from server.core.auth_utils import hash_password


def old_hash(password):
    return hashlib.sha256(password.encode()).hexdigest()


class PasswordMigrationTest(FlowBase):
    def stored(self, username='admin'):
        return self.db.raw.execute('SELECT password FROM users WHERE username=?',(username,)).fetchone()[0]

    def legacy(self, password='admin'):
        self.db.raw.execute('UPDATE users SET password=? WHERE username=?',(old_hash(password),'admin'))
        self.db.commit()

    def login(self, password, username='admin'):
        return self.client.post('/api/login',json={'username':username,'password':password})

    def test_hash_is_random_argon2id_and_verifiable(self):
        from server.core.auth_utils import verify_password
        first, second = hash_password('یک رمز امن'),hash_password('یک رمز امن')
        self.assertTrue(first.startswith('$argon2id$'))
        self.assertNotEqual(first,second)
        self.assertTrue(verify_password(first,'یک رمز امن'))
        self.assertFalse(verify_password(first,'اشتباه'))
        self.assertFalse(verify_password('invalid','یک رمز امن'))

    def test_legacy_wrong_does_not_migrate_success_migrates_and_works_again(self):
        self.legacy()
        self.assertEqual(self.login('bad').status_code,401)
        self.assertEqual(self.stored(),old_hash('admin'))
        self.assertEqual(self.login('admin').status_code,200)
        self.assertTrue(self.stored().startswith('$argon2id$'))
        self.assertEqual(self.login('admin').status_code,200)
        self.assertEqual(self.login('bad').status_code,401)

    def test_change_password_accepts_legacy_and_writes_argon2(self):
        self.legacy()
        r=self.post('/api/user/change_password',{'old_password':'admin','new_password':'newpass'})
        self.assertEqual(r.status_code,200)
        self.assertTrue(self.stored().startswith('$argon2id$'))
        self.assertEqual(self.login('admin').status_code,401)
        self.assertEqual(self.login('newpass').status_code,200)

    def test_migration_commit_failure_does_not_issue_token_or_lose_old_password(self):
        from unittest.mock import patch
        from server.core.auth_session import session_count
        self.legacy()
        before = session_count()
        with patch.object(self.db, 'commit', side_effect=RuntimeError('commit failed')):
            response = self.login('admin')
        self.assertEqual(response.status_code,500)
        self.assertEqual(session_count(),before)
        self.assertEqual(self.stored(),old_hash('admin'))
        self.assertEqual(self.login('admin').status_code,200)

    def test_primary_admin_recovery_accepts_legacy_password(self):
        self.legacy()
        self.db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        self.db.commit()
        uid=self.db.raw.execute("SELECT id FROM users WHERE username='admin'").fetchone()[0]
        self.assertEqual(self.post('/api/users/primary-admin',{'id':uid,'password':'wrong'}).status_code,403)
        self.assertEqual(self.post('/api/users/primary-admin',{'id':uid,'password':'admin'}).status_code,200)
        self.assertEqual(self.stored(),old_hash('admin'))
        self.assertEqual(self.login('admin').status_code,200)
        self.assertTrue(self.stored().startswith('$argon2id$'))

    def test_legacy_login_migrates_in_real_browser(self):
        import os
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional Chromium')
        import subprocess
        from pathlib import Path
        from flask_test_server import TestServer
        server=TestServer().start()
        try:
            server.db.raw.execute("UPDATE users SET password=? WHERE username='admin'",(old_hash('admin'),))
            server.db.commit()
            root=Path(__file__).resolve().parents[1]
            result=subprocess.run(['node',str(root/'Tester/ui_argon2_migration.js'),server.url],cwd=root,capture_output=True,text=True,timeout=100)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
            self.assertTrue(server.db.raw.execute("SELECT password FROM users WHERE username='admin'").fetchone()[0].startswith('$argon2id$'))
        finally:
            server.stop()

    def test_created_user_has_argon2_and_can_login(self):
        r=self.post('/api/users/save',{'username':'newuser','password':'newpass','role':'operator','permissions':{}})
        self.assertEqual(r.status_code,200)
        self.assertTrue(self.stored('newuser').startswith('$argon2id$'))
        self.assertEqual(self.login('newpass','newuser').status_code,200)
