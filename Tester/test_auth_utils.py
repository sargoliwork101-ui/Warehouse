# -*- coding: utf-8 -*-
"""
@file  Tester/test_auth_utils.py
@brief تست منطق خالص امنیتی: هش رمز و تحلیل بازگشتی سطوح دسترسی
@note  فقط auth_utils.py را لود می‌کند (به Flask و دیتابیس نیاز ندارد).
"""
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from server.core.auth_utils import hash_password, verify_password, parse_permissions_recursive  # noqa: E402


class HashPasswordTest(unittest.TestCase):
    def test_verify(self):
        encoded = hash_password('')
        self.assertTrue(verify_password(encoded, ''))
        self.assertFalse(verify_password(encoded, 'other'))

    def test_random_salt(self):
        self.assertNotEqual(hash_password('1234'), hash_password('1234'))

    def test_different_inputs_differ(self):
        encoded = hash_password('admin')
        self.assertFalse(verify_password(encoded, 'Admin'))


class PermissionsParseTest(unittest.TestCase):
    def test_none_and_empty(self):
        self.assertEqual(parse_permissions_recursive(None), {})
        self.assertEqual(parse_permissions_recursive(""), {})
        self.assertEqual(parse_permissions_recursive("{}"), {})
        self.assertEqual(parse_permissions_recursive("null"), {})

    def test_valid_json_string(self):
        self.assertEqual(parse_permissions_recursive('{"entry": true}'), {"entry": True})

    def test_dict_passthrough(self):
        data = {"log": True}
        self.assertEqual(parse_permissions_recursive(data), data)

    def test_double_encoded_json(self):
        self.assertEqual(parse_permissions_recursive('"{\\"log\\": true}"'), {"log": True})

    def test_broken_json_returns_empty(self):
        self.assertEqual(parse_permissions_recursive("{broken"), {})

    def test_recursion_depth_guard(self):
        raw = '{"a": true}'
        for _ in range(10):
            raw = '"' + raw.replace('"', '\\"') + '"'
        self.assertEqual(parse_permissions_recursive(raw), {})


if __name__ == "__main__":
    unittest.main()
