# ==============================================================================
# نسخه: 0.123
# فایل: server/routes/routes_setup.py
# توضیحات کلی فایل:
# اندپوینت‌های راه‌اندازی اولیه (First-Run Setup) برای سیستم خام:
# - فقط از آدرس محلی (127.0.0.1 / ::1) پذیرفته می‌شوند.
# - پس از برقراری اتصال و تکمیل راه‌اندازی، خودکار با کد 409 قفل می‌شوند.
# - هیچ رمز ذخیره‌شده‌ای در پاسخ برگردانده نمی‌شود.
# ==============================================================================

from flask import jsonify, request

import server.core.database as database
import server.core.db_secrets as db_secrets
import server.core.local_mysql as local_mysql

_LOOPBACK_ADDRS = frozenset({'127.0.0.1', '::1', 'localhost'})


def _is_loopback_request() -> bool:
    addr = (request.remote_addr or '').strip()
    return addr in _LOOPBACK_ADDRS


def _reject_non_loopback():
    return jsonify({'success': False, 'error': 'راه‌اندازی اولیه فقط روی همین کامپیوتر مجاز است.'}), 403


def _test_mysql_connection(host: str, port: int, user: str, password: str, database_name: str):
    """آزمایش اتصال واقعی به MySQL؛ در صورت نبودن دیتابیس (1049) اتصال پایه را چک می‌کند."""
    import mysql.connector
    params = {
        'host': host,
        'port': port,
        'user': user,
        'password': password,
        'database': database_name,
        'charset': 'utf8mb4',
        'collation': 'utf8mb4_unicode_ci',
        'connection_timeout': 8,
    }
    try:
        return mysql.connector.connect(**params)
    except mysql.connector.Error as exc:
        if getattr(exc, 'errno', None) != 1049:
            raise
        bare = {k: v for k, v in params.items() if k != 'database'}
        return mysql.connector.connect(**bare)


def inspect_setup_status() -> dict:
    """بررسی وضعیت اولیه بدون افشای رمز یا نام کاربری ذخیره‌شده."""
    bundled = local_mysql.find_bundled_mysql_bin() is not None
    local_enabled = local_mysql.is_local_mysql_enabled()
    base_info = {
        'bundled_mysql_available': bundled,
        'default_port': local_mysql.LOCAL_MYSQL_DEFAULT_PORT,
        'local_mysql_enabled': local_enabled,
        'local_data_dir': str(local_mysql.default_data_dir()),
    }
    try:
        conn = database.get_db_connection()
        conn.close()
        return {'configured': True, 'needs_setup': False, 'reason': 'ok', **base_info}
    except db_secrets.SecretError:
        reason = 'missing_config'
    except Exception as exc:
        errno = getattr(exc, 'errno', None)
        if errno == 1045:
            reason = 'access_denied'
        elif errno in (2002, 2003, 2006):
            reason = 'cannot_connect'
        else:
            reason = 'cannot_connect'
    return {
        'configured': False,
        'needs_setup': True,
        'reason': reason,
        'suggested_password': local_mysql.generate_root_password(),
        **base_info,
    }


def _is_already_configured() -> bool:
    return bool(inspect_setup_status().get('configured'))


def register_setup_routes(app, server_state):
    @app.route('/api/setup/status', methods=['GET'])
    def setup_status():
        if not _is_loopback_request():
            return _reject_non_loopback()
        status = inspect_setup_status()
        response = jsonify(status)
        response.headers['Cache-Control'] = 'no-store'
        return response

    @app.route('/api/setup/connect', methods=['POST'])
    def setup_connect():
        if not _is_loopback_request():
            return _reject_non_loopback()
        if _is_already_configured():
            return jsonify({'success': False, 'error': 'برنامه قبلاً راه‌اندازی شده است.'}), 409
        data = request.get_json(silent=True) or {}
        try:
            host, port, user, db_name = local_mysql.validate_setup_params(
                data.get('host', '127.0.0.1'),
                data.get('port', 3306),
                data.get('user', 'root'),
                data.get('database', 'HY'),
            )
            password = data.get('password', '')
            if not isinstance(password, str) or not password:
                raise ValueError('رمز اتصال MySQL الزامی است.')
        except ValueError as exc:
            return jsonify({'success': False, 'error': str(exc)}), 400

        try:
            conn = _test_mysql_connection(host, port, user, password, db_name)
            conn.close()
            db_secrets.save_settings(database.SERVER_CONFIG_FILE, {
                'host': host,
                'port': port,
                'user': user,
                'database': db_name,
                'password': password,
            })
            database.init_db()
        except Exception as exc:
            app.logger.exception('Setup connect failed')
            return jsonify({'success': False, 'error': f'اتصال به MySQL برقرار نشد: {exc}'}), 400

        response = jsonify({
            'success': True,
            'host': host,
            'port': port,
            'database': db_name,
            'admin_notice': True,
        })
        response.headers['Cache-Control'] = 'no-store'
        return response

    @app.route('/api/setup/init-local', methods=['POST'])
    def setup_init_local():
        if not _is_loopback_request():
            return _reject_non_loopback()
        if _is_already_configured():
            return jsonify({'success': False, 'error': 'برنامه قبلاً راه‌اندازی شده است.'}), 409
        data = request.get_json(silent=True) or {}
        password = data.get('password', '')
        if not isinstance(password, str) or not password.strip():
            return jsonify({'success': False, 'error': 'رمز مدیر MySQL نمی‌تواند خالی باشد.'}), 400
        try:
            _, port, _, db_name = local_mysql.validate_setup_params(
                '127.0.0.1',
                data.get('port', local_mysql.LOCAL_MYSQL_DEFAULT_PORT),
                'root',
                data.get('database', 'HY'),
            )
            result = local_mysql.initialize_local_mysql(
                root_password=password,
                port=port,
                database_name=db_name,
            )
        except ValueError as exc:
            return jsonify({'success': False, 'error': str(exc)}), 400
        except Exception as exc:
            app.logger.exception('Local MySQL initialization failed')
            return jsonify({'success': False, 'error': str(exc)}), 500

        response = jsonify({
            'success': True,
            'host': result['host'],
            'port': result['port'],
            'database': result['database'],
            'admin_notice': True,
        })
        response.headers['Cache-Control'] = 'no-store'
        return response
