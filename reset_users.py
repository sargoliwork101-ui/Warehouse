"""Explicit, local-only reset of application accounts; never runs on startup."""
from __future__ import annotations

import json
import socket

from server.core.auth_utils import hash_password


class ResetError(RuntimeError):
    pass


def reset_accounts(conn):
    """Keep the recorded primary account, or the sole admin, and reset only users.

    Caller must stop all app processes and back up the MySQL database first.
    All database changes are made in one transaction; unknown primary identity
    fails closed instead of guessing between several administrators.
    """
    cursor = None
    try:
        conn.start_transaction()
        cursor = conn.cursor()
        cursor.execute("SELECT id, username, role FROM users ORDER BY id FOR UPDATE")
        users = cursor.fetchall()
        cursor.execute("SELECT `value` FROM app_config WHERE `key`=%s FOR UPDATE", ('primary_admin_id',))
        marker = cursor.fetchone()
        if marker:
            try:
                primary_id = int(marker[0])
            except (TypeError, ValueError) as exc:
                raise ResetError('The primary administrator record is invalid; no users were changed.') from exc
            if not any(row[0] == primary_id and row[2] == 'admin' for row in users):
                raise ResetError('The primary administrator cannot be identified; no users were changed.')
        elif users:
            admins = [row for row in users if row[2] == 'admin']
            if len(admins) != 1:
                raise ResetError('The primary administrator is ambiguous; no users were changed.')
            primary_id = admins[0][0]
            cursor.execute("INSERT INTO app_config (`key`, `value`) VALUES (%s, %s)", ('primary_admin_id', str(primary_id)))
        else:
            permissions = json.dumps({'entry': True, 'withdraw': True, 'inventory': True, 'users': True,
                                      'management': True, 'backup': True, 'contacts': True, 'log': True,
                                      'projects': True})
            cursor.execute("INSERT INTO users (username, password, role, full_name, permissions) VALUES (%s,%s,%s,%s,%s)",
                           ('admin', hash_password('admin'), 'admin', 'مدیر سیستم', permissions))
            primary_id = cursor.lastrowid
            cursor.execute("INSERT INTO app_config (`key`, `value`) VALUES (%s, %s)", ('primary_admin_id', str(primary_id)))
        cursor.execute('DELETE FROM users WHERE id != %s', (primary_id,))
        cursor.execute('UPDATE users SET username=%s, password=%s, role=%s WHERE id=%s',
                       ('admin', hash_password('admin'), 'admin', primary_id))
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        if cursor is not None:
            cursor.close()


def main():
    import server.core.database as database
    from server.core.config import API_PORT
    print('WARNING: This deletes all other application users and resets the primary administrator.')
    print('Stop ALL Warehouse servers first, and make a secure MySQL backup before proceeding.')
    print('Inventory, projects and transaction history are not deliberately removed.')
    try:
        with socket.create_connection(('127.0.0.1', API_PORT), timeout=1):
            print('The application port is in use. Stop the server and try again.')
            return 1
    except OSError:
        pass
    try:
        confirmation = input('Type RESET to confirm that the server is stopped and a backup exists: ').strip()
    except (EOFError, KeyboardInterrupt):
        confirmation = ''
    if confirmation != 'RESET':
        print('Cancelled. No changes made.')
        return 1
    conn = None
    try:
        conn = database.get_db_connection()
        reset_accounts(conn)
        print('Done. Username: admin. Password: admin. Change this weak password after login.')
        return 0
    except Exception as exc:
        print('Reset failed. Check the backup and database state before retrying:', type(exc).__name__)
        return 1
    finally:
        if conn is not None:
            conn.close()


if __name__ == '__main__':
    raise SystemExit(main())
