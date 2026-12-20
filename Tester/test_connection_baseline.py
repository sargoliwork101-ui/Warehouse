"""Baseline of connection configuration; no real MySQL or credentials needed."""
import json
import os
import tempfile
import unittest
from unittest import mock
import server.core.database as database


class ConnectionBaselineTest(unittest.TestCase):
    def setUp(self):
        patcher = mock.patch.dict(os.environ, {'WAREHOUSE_DB_PASSWORD': 'test-only'})
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_config_changes_apply_to_next_connection_and_extra_keys_filtered(self):
        with tempfile.TemporaryDirectory() as directory:
            path = os.path.join(directory, 'config.json')
            with mock.patch.object(database, 'SERVER_CONFIG_FILE', path), \
                 mock.patch.object(database.mysql.connector, 'connect') as connect:
                for host in ('first.example', 'second.example'):
                    with open(path, 'w', encoding='utf-8') as config:
                        json.dump({'host': host, 'unrelated_setting': 'ignored'}, config)
                    database.get_db_connection()
                    self.assertEqual(connect.call_args.kwargs['host'], host)
                    self.assertNotIn('unrelated_setting', connect.call_args.kwargs)
                self.assertEqual(connect.call_count, 2)

    def test_missing_config_uses_defaults(self):
        with tempfile.TemporaryDirectory() as directory, \
             mock.patch.object(database, 'SERVER_CONFIG_FILE', os.path.join(directory, 'missing')), \
             mock.patch.object(database.mysql.connector, 'connect') as connect:
            database.get_db_connection()
            self.assertEqual(connect.call_args.kwargs['host'], database.DB_CONFIG['host'])

    def test_fifty_connections_can_be_closed_by_callers(self):
        connections = [mock.Mock() for _ in range(50)]
        with mock.patch.object(database, 'SERVER_CONFIG_FILE', '/nonexistent/test-config'), \
             mock.patch.object(database.mysql.connector, 'connect', side_effect=connections) as connect:
            for _ in range(50):
                conn = database.get_db_connection()
                conn.close()
        self.assertEqual(connect.call_count, 50)
        for conn in connections:
            conn.close.assert_called_once()

    def test_connection_error_propagates(self):
        with mock.patch.object(database.mysql.connector, 'connect', side_effect=RuntimeError('connection failed')):
            with self.assertRaisesRegex(RuntimeError, 'connection failed'):
                database.get_db_connection()
