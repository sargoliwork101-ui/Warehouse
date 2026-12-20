# ==============================================================================
# نسخه: 0.122
# فایل: routes_print_settings.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# مسیرهای API تنظیمات چاپ. هر کاربر فقط تنظیمات خودش را می‌خواند و می‌نویسد؛
# کاربر از نشست گرفته می‌شود نه از بدنه درخواست. اعتبارسنجی و منطق ذخیره در
# print_settings.py است و این فایل فقط لایه HTTP و دیتابیس است.
# ==============================================================================

import json

from flask import g, jsonify, request

import server.core.database as database
import server.core.print_settings as print_settings


def _current_username():
    session = g.get('current_user') if hasattr(g, 'get') else None
    return (session or {}).get('username')


def _read_row(cursor, username):
    cursor.execute(
        "SELECT settings_json, updated_at FROM print_settings WHERE username=%s",
        (username,),
    )
    return cursor.fetchone()


def _row_value(row, key):
    if isinstance(row, dict):
        return row.get(key)
    return None


def _read_settings(cursor, username):
    """تنظیمات ذخیره‌شده کاربر را می‌خواند؛ ردیف خراب یا نامعتبر خالی برگردانده می‌شود."""
    row = _read_row(cursor, username)
    if not row:
        return {}, None
    try:
        settings = json.loads(_row_value(row, 'settings_json') or '{}')
    except (TypeError, ValueError):
        settings = {}
    updated_at = _row_value(row, 'updated_at')
    return (settings if isinstance(settings, dict) else {}), (str(updated_at) if updated_at else None)


def register_print_settings_routes(app, server_state):
    @app.route('/api/print-settings', methods=['GET'])
    def get_print_settings():
        username = _current_username()
        if not username:
            return jsonify({"success": False, "error": "دسترسی غیرمجاز", "code": "UNAUTHORIZED"}), 401
        conn = None
        cursor = None
        try:
            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            settings, updated_at = _read_settings(cursor, username)
            return jsonify({"success": True, "settings": settings, "updated_at": updated_at})
        except Exception as exc:
            return jsonify({"success": False, "error": f"خواندن تنظیمات چاپ ناموفق بود: {exc}"}), 500
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

    @app.route('/api/print-settings', methods=['POST'])
    def save_print_settings():
        username = _current_username()
        if not username:
            return jsonify({"success": False, "error": "دسترسی غیرمجاز", "code": "UNAUTHORIZED"}), 401
        if request.content_length and request.content_length > print_settings.MAX_REQUEST_BYTES:
            return jsonify({"success": False, "error": "حجم درخواست بیش از حد مجاز است."}), 400
        try:
            cleaned = print_settings.clean_for_storage(request.get_json(silent=True))
        except ValueError as exc:
            return jsonify({"success": False, "error": str(exc)}), 400

        # شیء خالی یعنی پاک‌کردن تنظیمات؛ ردیف خالی نگه داشته نمی‌شود.
        conn = None
        cursor = None
        try:
            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            if cleaned:
                cursor.execute(
                    "INSERT INTO print_settings (username, settings_json, updated_at) "
                    "VALUES (%s, %s, NOW()) "
                    "ON DUPLICATE KEY UPDATE settings_json = VALUES(settings_json), updated_at = NOW()",
                    (username, json.dumps(cleaned, ensure_ascii=False)),
                )
            else:
                cursor.execute("DELETE FROM print_settings WHERE username=%s", (username,))
            conn.commit()
            settings, updated_at = _read_settings(cursor, username)
            return jsonify({"success": True, "settings": settings, "updated_at": updated_at})
        except Exception as exc:
            if conn:
                conn.rollback()
            return jsonify({"success": False, "error": f"ذخیره تنظیمات چاپ ناموفق بود: {exc}"}), 500
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
