# ==============================================================================
# نسخه: 0.131
# فایل: routes_license.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# دروازهٔ لایسنس برنامه (اقتباس از سازوکار برنامهٔ ICT) و مسیرهای عمومی آن:
#   - وضعیت لایسنس و دورهٔ آزمایشی ۲۴ ساعته: GET  /api/license/status (عمومی)
#   - فعال‌سازی با کلید امضاشدهٔ فروشنده:    POST /api/license/activate (عمومی)
#   - بازنشانی رمز «مدیر اصلی» با کد فروشنده: POST /api/license/reset-admin-password
#     (بدون نشست کاربر ولی فقط وقتی لایسنس پولی فعال است؛ رمز موقت یک‌بار نشان داده می‌شود)
# دروازه (before_request) قبل از دروازهٔ احراز هویت اجرا می‌شود: تا لایسنس معتبر
# (کلید پولی یا دورهٔ آزمایشی) نباشد هیچ APIای — حتی ورود — پاسخ نمی‌دهد و هر بخش
# ماژولی (ورود قطعه / برداشت / موجودی و آمار / پروژه‌ها) کلید خودش را می‌خواهد.
# مسیرهای راه‌اندازی اولیهٔ دیتابیس و ضربان کلاینت از دروازهٔ لایسنس معاف‌اند.
# ==============================================================================

import secrets
import threading
import time

from flask import jsonify, request

import server.core.database as database
from server.core import license_guard as license_guard_module
from server.core.auth_utils import hash_password
from server.core.auth_session import revoke_user_sessions
from server.core.license_guard import LICENSE_MODULES, MODULE_LABELS_FA, SECURITY_GATE, LicenseError

# مسیرهایی که حتی بی‌لایسنس هم باید کار کنند (صفحهٔ فعال‌سازی و راه‌اندازی اولیه)
LICENSE_EXEMPT_PATHS = {
    '/api/license/status', '/api/license/activate',
    '/api/setup/status', '/api/setup/connect', '/api/setup/init-local',
    '/api/heartbeat', '/api/client_closed',
}

# سقف تلاش ناموفق در دقیقه برای فعال‌سازی و بازنشانی (مثل ICT: ۵ تلاش)
_RATE_LIMIT_MAX = 5
_RATE_LIMIT_WINDOW_SEC = 60.0
_rate_lock = threading.Lock()
_failed_attempts: dict[str, list[float]] = {}


def _rate_limited(key: str) -> bool:
    now = time.time()
    with _rate_lock:
        stamps = [t for t in _failed_attempts.get(key, []) if t >= now - _RATE_LIMIT_WINDOW_SEC]
        _failed_attempts[key] = stamps
        return len(stamps) >= _RATE_LIMIT_MAX


def _record_failure(key: str) -> None:
    with _rate_lock:
        _failed_attempts.setdefault(key, []).append(time.time())


def _too_many_attempts_response():
    return jsonify({
        "success": False,
        "message": "تعداد تلاش‌های ناموفق بیش از حد مجاز است. کمی صبر کنید و دوباره تلاش کنید.",
        "code": "TOO_MANY_ATTEMPTS",
    }), 429


def _required_modules_for(path: str, method: str) -> tuple[str, ...]:
    """ماژول‌های لازم برای یک مسیر API؛ خالی یعنی فقط «لایسنس فعال» کافی است.

    اگر چند ماژول برگردد، فعال‌بودن دست‌کم یکی از آن‌ها کافی است (۰.۱۷۵):
    فهرست قطعات خوراک ورود/برداشت/موجودی/پروژه‌هاست، پس فقط بستهٔ تنهاییِ
    «تنظیمات سرور» آن را نمی‌خواند. ویرایش/حذف گزارش تاریخچه موجودی را
    دست‌کاری می‌کند، پس ماژول inventory می‌خواهد؛ مشاهدهٔ تاریخچه هرچند
    با هر لایسنس فعال باز می‌ماند (تصمیم طراحی ۰.۱۶۹).
    """
    if path.startswith('/api/admin/server-settings') or path.startswith('/api/admin/allowed-origins'):
        return ('server',)
    if path.startswith('/api/projects'):
        return ('projects',)
    if path == '/api/save' or path.startswith('/api/entry-receipts'):
        return ('entry',)
    if path.startswith('/api/delete/'):
        return ('entry',)
    if path == '/api/withdraw':
        return ('withdraw',)
    if path == '/api/inventory/stats':
        return ('inventory',)
    if path == '/api/parts':
        return ('entry', 'withdraw', 'inventory', 'projects')
    if path == '/api/log/update' or path.startswith('/api/log/delete/'):
        return ('inventory',)
    return ()


def _license_error_response(exc: LicenseError):
    return jsonify({
        "success": False,
        "message": exc.message,
        "error": exc.message,
        "code": exc.code,
    }), exc.status_code


def register_license_routes(app, server_state):
    # دروازهٔ لایسنس: قبل از دروازهٔ نشست اجرا می‌شود (ترتیب ثبت در routes.py)
    @app.before_request
    def require_active_license():
        if not request.path.startswith('/api/'):
            return None
        if request.path in LICENSE_EXEMPT_PATHS:
            return None
        if request.method == 'OPTIONS':
            return None

        status = SECURITY_GATE.inspect_status()
        if not status.get('licensed'):
            phone = status.get('supportPhone') or ''
            return jsonify({
                "success": False,
                "message": status.get('message') or f"لایسنس معتبری فعال نیست. برای دریافت لایسنس با شمارهٔ {phone} تماس بگیرید.",
                "error": status.get('message') or "LICENSE_REQUIRED",
                "code": "LICENSE_REQUIRED",
                "reason": status.get('reason'),
                "hardwareId": status.get('hardwareId'),
                "supportPhone": phone,
            }), 402

        required_modules = _required_modules_for(request.path, request.method)
        modules_status = status.get('modules') or {}
        if required_modules and not any(
                (modules_status.get(module_id) or {}).get('active')
                for module_id in required_modules):
            phone = status.get('supportPhone') or ''
            if len(required_modules) == 1:
                required = required_modules[0]
                label = MODULE_LABELS_FA.get(required, required)
                return jsonify({
                    "success": False,
                    "message": (
                        f"لایسنس بخش «{label}» فعال نیست یا مهلت آن پایان یافته است. "
                        f"برای تهیه یا تمدید این ماژول با شمارهٔ {phone} تماس بگیرید."
                    ),
                    "error": f"MODULE_{required.upper()}_REQUIRED",
                    "code": f"MODULE_{required.upper()}_REQUIRED",
                    "module": required,
                    "supportPhone": phone,
                }), 402
            labels = "، ".join(MODULE_LABELS_FA.get(module_id, module_id) for module_id in required_modules)
            return jsonify({
                "success": False,
                "message": (
                    f"برای خواندن فهرست قطعات، دست‌کم یکی از بخش‌های «{labels}» باید لایسنس فعال داشته باشد. "
                    f"برای تهیه یا تمدید لایسنس با شمارهٔ {phone} تماس بگیرید."
                ),
                "error": "MODULE_PARTS_REQUIRED",
                "code": "MODULE_PARTS_REQUIRED",
                "module": "parts",
                "requiredModules": list(required_modules),
                "supportPhone": phone,
            }), 402
        return None

    @app.route('/api/license/status', methods=['GET'])
    def license_status():
        return jsonify(SECURITY_GATE.inspect_status())

    @app.route('/api/license/activate', methods=['POST'])
    def license_activate():
        rate_key = f"activate:{request.remote_addr or 'local'}"
        if _rate_limited(rate_key):
            return _too_many_attempts_response()
        data = request.get_json(silent=True) or {}
        token = str(data.get('token') or '')
        if not token.strip():
            _record_failure(rate_key)
            return jsonify({
                "success": False,
                "message": "کلید لایسنس وارد نشده است.",
                "code": "EMPTY_TOKEN",
            }), 400
        try:
            status = SECURITY_GATE.activate_token(token)
        except LicenseError as exc:
            _record_failure(rate_key)
            return _license_error_response(exc)
        status = {"success": True, **status}
        return jsonify(status)

    @app.route('/api/license/reset-admin-password', methods=['POST'])
    def license_reset_admin_password():
        rate_key = f"reset:{request.remote_addr or 'local'}"
        if _rate_limited(rate_key):
            return _too_many_attempts_response()
        data = request.get_json(silent=True) or {}
        token = str(data.get('token') or '')
        if not token.strip():
            _record_failure(rate_key)
            return jsonify({
                "success": False,
                "message": "کد بازنشانی وارد نشده است.",
                "code": "EMPTY_RESET_TOKEN",
            }), 400

        status = SECURITY_GATE.inspect_status()
        if not status.get('licensed'):
            _record_failure(rate_key)
            return jsonify({
                "success": False,
                "message": status.get('message') or "لایسنس معتبری فعال نیست.",
                "code": "LICENSE_REQUIRED",
            }), 402
        if status.get('isTrial'):
            return jsonify({
                "success": False,
                "message": "برای دورهٔ آزمایشی کد بازنشانی صادر نمی‌شود؛ برای ادامه، لایسنس تهیه کنید.",
                "code": "RESET_REQUIRES_LICENSE",
            }), 409

        try:
            # بررسی امضا/کد سیستم/مهلت و سوزاندن یک‌بارمصرف کد (در هستهٔ لایسنس)
            license_guard_module.SECURITY_GATE.consume_password_reset_token(token)
        except LicenseError as exc:
            _record_failure(rate_key)
            return _license_error_response(exc)

        temp_password = secrets.token_urlsafe(9)
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            conn.start_transaction()
            primary_id = database.primary_admin_id(cursor)
            target = None
            if primary_id is not None:
                cursor.execute(
                    "SELECT id, username FROM users WHERE id = %s FOR UPDATE", (primary_id,))
                target = cursor.fetchone()
            if target is None:
                # مدیر اصلی ثبت نشده: اولین حساب مدیر سیستم همان هدف بازنشانی است
                cursor.execute(
                    "SELECT id, username FROM users WHERE role = 'admin' ORDER BY id LIMIT 1 FOR UPDATE")
                target = cursor.fetchone()
            if not target:
                conn.rollback()
                return jsonify({
                    "success": False,
                    "message": "حساب مدیر اصلی در دیتابیس پیدا نشد.",
                    "code": "PRIMARY_ADMIN_NOT_FOUND",
                }), 404
            cursor.execute(
                "UPDATE users SET password = %s WHERE id = %s",
                (hash_password(temp_password), target['id']),
            )
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            cursor.close()
            conn.close()

        # نشست‌های قبلی مدیر اصلی باطل می‌شوند تا با رمز موقت تازه وارد شود
        revoke_user_sessions(target['username'])
        return jsonify({
            "success": True,
            "username": target['username'],
            "tempPassword": temp_password,
            "message": "رمز عبور مدیر اصلی بازنشانی شد. با رمز موقت وارد شوید و بلافاصله آن را عوض کنید.",
        })
