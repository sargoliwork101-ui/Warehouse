# -*- coding: utf-8 -*-
"""
@file  Tester/test_auth_session.py
@brief تست ماژول نشست (auth_session): ساخت، اعتبار، انقضا و ابطال توکن
@note  بدون Flask و بدون دیتابیس اجرا می‌شود.
"""
import os
import sys
import time
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import server.core.auth_session as auth_session  # noqa: E402
from server.core.auth_session import (  # noqa: E402
    clear_all_sessions,
    create_session,
    get_session,
    revoke_session,
    session_count,
)


class SessionTest(unittest.TestCase):
    def setUp(self):
        clear_all_sessions()

    def tearDown(self):
        clear_all_sessions()

    def test_token_is_unpredictable_and_unique(self):
        first = create_session("admin", "admin")
        second = create_session("admin", "admin")
        self.assertNotEqual(first, second)
        self.assertGreaterEqual(len(first), 32)

    def test_valid_token_returns_user(self):
        token = create_session("ali", "operator", {"entry": True})
        session = get_session(token)
        self.assertIsNotNone(session)
        self.assertEqual(session["username"], "ali")
        self.assertEqual(session["role"], "operator")
        self.assertTrue(session["permissions"]["entry"])

    def test_unknown_or_empty_token_rejected(self):
        self.assertIsNone(get_session(""))
        self.assertIsNone(get_session(None))
        self.assertIsNone(get_session("token-جعلی"))

    def test_expired_token_rejected_and_removed(self):
        original_ttl = auth_session.SESSION_TTL_SECONDS
        auth_session.SESSION_TTL_SECONDS = -1  # انقضا در گذشته
        try:
            token = create_session("reza")
        finally:
            auth_session.SESSION_TTL_SECONDS = original_ttl
        self.assertEqual(session_count(), 1)
        self.assertIsNone(get_session(token))
        self.assertEqual(session_count(), 0)

    def test_revoke_removes_session(self):
        token = create_session("sara")
        self.assertTrue(revoke_session(token))
        self.assertFalse(revoke_session(token))
        self.assertIsNone(get_session(token))

    def test_last_seen_updates(self):
        token = create_session("omid")
        before = get_session(token)["last_seen"]
        time.sleep(0.01)
        after = get_session(token)["last_seen"]
        self.assertGreater(after, before)


if __name__ == "__main__":
    unittest.main()
