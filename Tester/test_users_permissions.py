# -*- coding: utf-8 -*-
"""
@file  Tester/test_users_permissions.py
@brief مجوز سمت سرور مسیرهای مدیریت کاربران: اپراتور بدون مجوز «users» نباید دسترسی داشته باشد
@note  با دیتابیس آزمایشی SQLite در حافظه؛ ورود از مسیر واقعی /api/login انجام می‌شود.
       پیش از اصلاح، این تست باید قرمز باشد و پس از اصلاح سبز شود (قانون ۲).
"""
import json
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

try:
    from test_integration_flows import FlowBase
    DEPS_OK = True
except ImportError:
    DEPS_OK = False


@unittest.skipIf(not DEPS_OK, "Flask یا mysql-connector نصب نیست")
class UsersPermissionTest(FlowBase):
    """اپراتور: نه دیدن کاربران، نه ساخت کاربر، نه حذف کاربر."""

    def make_operator(self, username='ali', password='ali123', permissions=None):
        """ساخت اپراتور با مجوز مدیر و ورود واقعی با رمز همان حساب."""
        response = self.post('/api/users/save', {
            'username': username, 'password': password, 'role': 'operator',
            'permissions': permissions or {},
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        login = self.client.post('/api/login', json={'username': username, 'password': password})
        self.assertEqual(login.status_code, 200, login.get_json())
        self.assertEqual(login.get_json()['role'], 'operator')
        return {'Authorization': 'Bearer ' + login.get_json()['token']}

    def test_operator_without_permission_cannot_list_users(self):
        headers = self.make_operator()
        self.assertEqual(self.client.get('/api/users', headers=headers).status_code, 403)

    def test_operator_without_permission_cannot_create_admin_for_themselves(self):
        headers = self.make_operator()
        response = self.client.post('/api/users/save', json={
            'username': 'ali2', 'password': 'p', 'role': 'admin'}, headers=headers)
        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.db.raw.execute(
            "SELECT COUNT(*) FROM users WHERE username='ali2'").fetchone()[0], 0)

    def test_operator_without_permission_cannot_edit_or_delete_any_user(self):
        headers = self.make_operator()
        admin_id = self.db.raw.execute("SELECT id FROM users WHERE username='admin'").fetchone()[0]
        edited = self.client.post('/api/users/save', json={
            'id': admin_id, 'username': 'admin', 'password': 'hijacked', 'role': 'admin'}, headers=headers)
        self.assertEqual(edited.status_code, 403)
        deleted = self.client.delete(f'/api/users/delete/{admin_id}', headers=headers)
        self.assertEqual(deleted.status_code, 403)
        self.assertEqual(self.db.raw.execute(
            "SELECT COUNT(*) FROM users WHERE username='admin'").fetchone()[0], 1)

    def test_operator_with_users_permission_keeps_access(self):
        headers = self.make_operator(username='reza', password='reza1', permissions={'users': True})
        self.assertEqual(self.client.get('/api/users', headers=headers).status_code, 200)
        created = self.client.post('/api/users/save', json={
            'username': 'new1', 'password': 'p', 'role': 'operator'}, headers=headers)
        self.assertEqual(created.status_code, 200)
        new_id = self.db.raw.execute("SELECT id FROM users WHERE username='new1'").fetchone()[0]
        self.assertEqual(self.client.delete(f'/api/users/delete/{new_id}', headers=headers).status_code, 200)

    def test_operator_with_old_nested_permissions_shape_keeps_access(self):
        """پیکربندی قدیمی که مجوز را تودرتو ذخیره کرده است هم پذیرفته شود."""
        headers = self.make_operator(username='sara', password='sara1',
                                     permissions={'advanced': {'users': True}})
        self.assertEqual(self.client.get('/api/users', headers=headers).status_code, 200)

    def test_anonymous_still_gets_unauthorized_before_forbidden(self):
        for method, path in (('get', '/api/users'), ('post', '/api/users/save'),
                             ('delete', '/api/users/delete/1')):
            with self.subTest(path=path):
                response = getattr(self.client, method)(path, json={})
                self.assertEqual(response.status_code, 401)
                self.assertEqual(response.get_json().get('code'), 'UNAUTHORIZED')

    def test_admin_keeps_full_access(self):
        self.assertEqual(self.client.get('/api/users', headers=self.headers).status_code, 200)
        primary_id = self.db.raw.execute(
            "SELECT id FROM users WHERE username='admin'").fetchone()[0]
        self.assertEqual(self.client.delete(
            f'/api/users/delete/{primary_id}', headers=self.headers).status_code, 403)  # حفاظت قبلی حفظ شد

    def test_primary_admin_protection_still_applies_for_permission_holder(self):
        headers = self.make_operator(username='omid', password='omid1', permissions={'users': True})
        primary_id = self.db.raw.execute(
            "SELECT id FROM users WHERE username='admin'").fetchone()[0]
        # مدیر اصلی حتی برای دارنده مجوز هم قابل حذف یا تغییر نقش نیست.
        self.assertEqual(self.client.delete(
            f'/api/users/delete/{primary_id}', headers=headers).status_code, 403)
        self.assertEqual(self.client.post('/api/users/save', json={
            'id': primary_id, 'username': 'admin', 'role': 'operator'}, headers=headers).status_code, 403)


if __name__ == '__main__':
    unittest.main()
