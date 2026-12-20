# ==============================================================================
# نسخه: 0.123
# فایل: routes_auth.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# احراز هویت، ورود و خروج، صفحهٔ ریشه، ضربان زنده‌بودن کلاینت و خاموش‌کردن برنامه.
# این فایل بخشی از routes.py است که برای خوانایی به فایل جداگانه منتقل شده؛
# منطق هیچ اندپوینتی تغییر نکرده و فقط محل تعریف آن‌ها جدا شده است.
# اتصال با register_routes در routes.py انجام می‌شود.
# ==============================================================================

import server.routes.routes_common as routes_common
import os
import time
import threading

from flask import jsonify, request, Response, g

import server.core.config as config
import server.core.database as database
from server.core.auth_utils import hash_password, verify_password, password_needs_upgrade, parse_permissions_recursive
from server.core.auth_session import create_session, get_session, revoke_session
from server.routes.routes_common import PUBLIC_API_PATHS, current_username, extract_request_token


def register_auth_routes(app, server_state):
    # دروازهٔ احراز هویت: همهٔ مسیرهای /api به‌جز مسیرهای عمومی، توکن معتبر می‌خواهند
    @app.before_request
    def require_valid_session():
        if not request.path.startswith('/api/'):
            return None
        if request.path in PUBLIC_API_PATHS:
            return None
        # درخواست پیش‌پرواز مرورگر توکن ندارد و باید بی‌مانع رد شود
        if request.method == 'OPTIONS':
            return None

        session = get_session(extract_request_token())
        if not session:
            return jsonify({"success": False, "error": "دسترسی غیرمجاز؛ دوباره وارد شوید", "code": "UNAUTHORIZED"}), 401

        g.current_user = session
        return None

    @app.route('/')
    def serve_index() -> Response:
        # کش محتوای index.html در routes_common نگه داشته می‌شود تا بین ماژول‌ها یکی باشد
        if routes_common.GLOBAL_INDEX_CACHE:
            return Response(routes_common.GLOBAL_INDEX_CACHE, mimetype='text/html')
        if os.path.exists(config.INDEX_FILE):
            with open(config.INDEX_FILE, 'rb') as f:
                routes_common.GLOBAL_INDEX_CACHE = f.read()
            return Response(routes_common.GLOBAL_INDEX_CACHE, mimetype='text/html')
        return "Error: index.html not found.", 404

    # ------------------------------------------------------------------------------
    # مسیر Heartbeat: به‌روزرسانی زمان آخرین فعالیت کلاینت برای جلوگیری از بسته شدن سرور
    # ------------------------------------------------------------------------------

    @app.route('/api/heartbeat', methods=['POST'])
    def heartbeat() -> Response:
        server_state["last_heartbeat"] = time.time(); server_state["shutdown_trigger"] = False
        return jsonify({"status": "alive"})

    # ------------------------------------------------------------------------------
    # مسیر Client Closed: اعلام بسته شدن دستی پنجره مرورگر توسط کلاینت
    # ------------------------------------------------------------------------------

    @app.route('/api/client_closed', methods=['POST'])
    def client_closed() -> Response:
        server_state["shutdown_trigger"] = True
        return jsonify({"status": "closing_soon"})

    # ------------------------------------------------------------------------------
    # مسیر Exit App: خاموش کردن کامل سرور و خروج از برنامه
    # ------------------------------------------------------------------------------

    @app.route('/api/exit_app', methods=['POST'])
    def exit_app() -> Response:
        def shutdown():
            time.sleep(0.5)
            try:
                from server.core.local_mysql import stop_local_mysql
                stop_local_mysql()
            except Exception as exc:
                print(f"[INFO] local MySQL stop skipped: {exc}")
            os._exit(0)
        threading.Thread(target=shutdown).start()
        return jsonify({"status": "exiting"}), 200

    # ------------------------------------------------------------------------------
    # [بخش: مدیریت پشتیبان‌گیری (Backup)]
    # این بخش شامل ایجاد، لیست کردن، دانلود و بازگردانی دیتابیس است.
    # ------------------------------------------------------------------------------

    # ------------------------------------------------------------------------------
    # ایجاد بک‌آپ: تهیه نسخه کپی از دیتابیس فعلی با نام کاربر و برچسب زمانی
    # ------------------------------------------------------------------------------

    @app.route('/api/login', methods=['POST'])
    def login():
        try:
            data = request.json
            if not data: return jsonify({"error": "No data"}), 400
            username = data.get('username')
            password = data.get('password')
            if not username or not password: return jsonify({"success": False, "message": "نام کاربری و رمز عبور الزامی است"}), 400

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True) 
            try:
                conn.start_transaction()
                cursor.execute("SELECT * FROM users WHERE username = %s FOR UPDATE", (username,))
                user = cursor.fetchone()
                if not user or not verify_password(user['password'], password):
                    conn.rollback()
                    return jsonify({"success": False, "message": "نام کاربری یا رمز عبور اشتباه است"}), 401
                if password_needs_upgrade(user['password']):
                    cursor.execute("UPDATE users SET password = %s WHERE id = %s", (hash_password(password), user['id']))
                conn.commit()
                perms = parse_permissions_recursive(user['permissions'])
                token = create_session(user['username'], user['role'], perms)
                return jsonify({ "success": True, "token": token, "role": user['role'], "username": user['username'], "permissions": perms, "full_name": user['full_name'] })
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
                conn.close()
        # خطای غیر از اعتبار (مثلاً دیتابیس/رمز تنظیم‌نشده) باید با پیام واقعی به فرانت برسد؛
        # وگرنه UI با متن عمومی «نام کاربری یا رمز عبور اشتباه» آن را ماسک می‌کند (۰.۱۰۱).
        except Exception as e:
            return jsonify({"success": False, "message": str(e), "error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # خروج (Logout): ابطال توکن نشست کاربر جاری
    # ------------------------------------------------------------------------------

    @app.route('/api/logout', methods=['POST'])
    def logout():
        revoke_session(extract_request_token())
        return jsonify({"success": True})

    # ------------------------------------------------------------------------------
    # لیست کاربران: دریافت اطلاعات تمامی کاربران ثبت شده در سیستم
    # ------------------------------------------------------------------------------

    @app.route('/api/user/change_password', methods=['POST'])
    def change_password_api():
        try:
            d = request.json
            username = current_username(); old_pass = d.get('old_password'); new_pass = d.get('new_password')
            if not username or not old_pass or not new_pass: return jsonify({"success": False, "message": "اطلاعات ناقص است"}), 400

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute("SELECT id, password FROM users WHERE username = %s FOR UPDATE", (username,))
                user = cursor.fetchone()
                if not user or not verify_password(user['password'], old_pass):
                    conn.rollback()
                    return jsonify({"success": False, "message": "رمز عبور فعلی اشتباه است"}), 401
                cursor.execute("UPDATE users SET password = %s WHERE id = %s", (hash_password(new_pass), user['id']))
                conn.commit()
                return jsonify({"success": True})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
                conn.close()
        except Exception as e: return jsonify({"success": False, "error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # [بخش: تنظیمات سیستم (Settings)]
    # مدیریت پیکربندی قطعات، دسته‌بندی‌ها و تغییر نام لیست‌ها.
    # ------------------------------------------------------------------------------

    # ------------------------------------------------------------------------------
    # دریافت کانفیگ: خواندن تنظیمات ذخیره شده برای انواع قطعات و فیلدها
    # ------------------------------------------------------------------------------
