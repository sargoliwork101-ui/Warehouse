# ==============================================================================
# نسخه: 0.131
# فایل: routes_admin.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# مدیریت: کاربران، تنظیمات برنامه، تغییر نام، مخاطبین و تنظیمات سرور.
# این فایل بخشی از routes.py است که برای خوانایی به فایل جداگانه منتقل شده؛
# منطق هیچ اندپوینتی تغییر نکرده و فقط محل تعریف آن‌ها جدا شده است.
# اتصال با register_routes در routes.py انجام می‌شود.
# ==============================================================================

import os
import json

import mysql.connector
from flask import g, jsonify, request

import server.core.config as config
import server.core.database as database
import server.core.cors_policy as cors_policy
from server.core.db_migrations import compute_part_dedup_hash
import server.core.db_secrets as db_secrets
from server.core.auth_utils import hash_password, verify_password, parse_permissions_recursive
from server.core.auth_session import rename_user_sessions


def _like_escape(text) -> str:
    """[۰.۲.۱۸] آماده‌سازی پیشوند برای `LIKE` با `ESCAPE '='`.

    پیشوند دسته دیگر فقط حرف نیست؛ اگر `_` یا `%` داشته باشد، در `LIKE` معنی «هر کاراکتر»
    می‌گیرد و تغییر پیشوند می‌توانست کدهای دسته‌های دیگر را هم عوض کند. پس آن‌ها را فرار می‌دهیم.
    """
    return str(text if text is not None else "").replace("=", "==").replace("_", "=_").replace("%", "=%")


def _normalize_entry_usd_decimal_places(new_config):
    """اعتبارسنجی تنظیم نمایش اعشار، بدون تغییر قیمت‌های ذخیره‌شده."""
    if not isinstance(new_config, dict):
        raise ValueError('تنظیمات ارسالی معتبر نیست.')
    general = new_config.get('General')
    if not isinstance(general, dict) or 'usd_decimal_places' not in general:
        return
    value = general['usd_decimal_places']
    if isinstance(value, bool):
        raise ValueError('تعداد رقم بعد از ممیز قیمت دلار باید یک عدد صحیح باشد.')
    if isinstance(value, str):
        value = value.strip()
        if not value.isdigit():
            raise ValueError('تعداد رقم بعد از ممیز قیمت دلار باید یک عدد صحیح باشد.')
        value = int(value)
    elif isinstance(value, float):
        if not value.is_integer():
            raise ValueError('تعداد رقم بعد از ممیز قیمت دلار باید یک عدد صحیح باشد.')
        value = int(value)
    elif not isinstance(value, int):
        raise ValueError('تعداد رقم بعد از ممیز قیمت دلار باید یک عدد صحیح باشد.')
    if not 0 <= value <= config.MAX_ENTRY_USD_DECIMAL_PLACES:
        raise ValueError(
            f'تعداد رقم بعد از ممیز قیمت دلار باید بین 0 تا {config.MAX_ENTRY_USD_DECIMAL_PLACES} باشد.'
        )
    general['usd_decimal_places'] = value


def _lock_users_for_admin_change(conn, cursor):
    # همه تغییرات کاربران را به ترتیب ثابت قفل می‌کنیم تا دو درخواست هم‌زمان
    # نتوانند هرکدام با دیدن مدیر دیگر، آخرین مدیر را حذف یا تنزل دهند.
    conn.start_transaction()
    cursor.execute("SELECT id, username, role, permissions FROM users ORDER BY id FOR UPDATE")
    return cursor.fetchall()


def _current_server_permission():
    # A session can outlive a permission change; consult the current user record.
    username = g.current_user.get('username')
    if not isinstance(username, str) or not username:
        return False
    conn = database.get_db_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('SELECT role, permissions FROM users WHERE username=%s', (username,))
            user = cursor.fetchone()
        finally:
            cursor.close()
    finally:
        conn.close()
    if not user:
        return False
    permissions = parse_permissions_recursive(user.get('permissions'))
    return user.get('role') == 'admin' or permissions.get('server') in (True, 1)


def _has_users_permission():
    """مجوز مدیریت کاربران از رکورد فعلی بانک خوانده می‌شود، نه از نشست که کهنه می‌شود.

    نقش مدیر و مجوز صریح «users» پذیرفته می‌شود؛ شکل تودرتوی قدیمی هم پشتیبانی می‌شود.
    خطا در بررسی به معنی رد درخواست است، نه اعطای دسترسی.
    """
    session = g.get('current_user') if hasattr(g, 'get') else None
    username = (session or {}).get('username')
    if not isinstance(username, str) or not username:
        return False
    conn = database.get_db_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('SELECT role, permissions FROM users WHERE username=%s', (username,))
            user = cursor.fetchone()
        finally:
            cursor.close()
    finally:
        conn.close()
    if not user:
        return False
    if user.get('role') == 'admin':
        return True
    permissions = parse_permissions_recursive(user.get('permissions'))
    if permissions.get('users') in (True, 1):
        return True
    nested = permissions.get('advanced')
    return isinstance(nested, dict) and nested.get('users') in (True, 1)


def _forbidden_users():
    return jsonify({"error": "دسترسی مدیریت کاربران لازم است."}), 403


def register_admin_routes(app, server_state):
    @app.route('/api/users', methods=['GET'])
    def get_users():
        try:
            if not _has_users_permission():
                return _forbidden_users()
        except Exception:
            app.logger.exception('Unable to verify users permission')
            return _forbidden_users()
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT id, username, role, full_name, mobile, permissions FROM users")
            users = cursor.fetchall()
            primary_id = database.primary_admin_id(cursor)
            unresolved = primary_id is None or not any(u['id'] == primary_id for u in users)
            result = []
            for u in users:
                u['is_primary_admin'] = u['id'] == primary_id and not unresolved
                u['primary_admin_unresolved'] = unresolved
                u['permissions'] = parse_permissions_recursive(u['permissions'])
                result.append(u)
            return jsonify(result)
        finally:
            cursor.close()
            conn.close()

    @app.route('/api/users/primary-admin', methods=['POST'])
    def select_primary_admin():
        data = request.get_json(silent=True) or {}
        target_id, password = data.get('id'), data.get('password')
        if type(target_id) is not int or target_id <= 0 or not isinstance(password, str) or not password:
            return jsonify({"error": "انتخاب مدیر و رمز عبور مدیر واردشده الزامی است."}), 400
        current = g.current_user
        if current.get('role') != 'admin':
            return jsonify({"error": "فقط مدیر واردشده می‌تواند حساب اصلی را تعیین کند."}), 403
        conn = database.get_db_connection()
        cursor = conn.cursor()
        try:
            users = _lock_users_for_admin_change(conn, cursor)
            cursor.execute("SELECT id, password FROM users WHERE username=%s AND role=%s", (current.get('username'), 'admin'))
            actor = cursor.fetchone()
            if not actor or not verify_password(actor[1], password):
                conn.rollback()
                return jsonify({"error": "رمز عبور مدیر واردشده صحیح نیست یا دسترسی مدیر ندارد."}), 403
            cursor.execute("SELECT `value` FROM app_config WHERE `key`=%s FOR UPDATE", ('primary_admin_id',))
            marker = cursor.fetchone()
            try:
                stored = int(marker[0]) if marker else None
            except (ValueError, TypeError):
                stored = None
            if stored is not None and any(u[0] == stored for u in users):
                conn.rollback()
                return jsonify({"error": "حساب ادمین اصلی قبلاً تعیین شده است."}), 409
            if not any(u[0] == target_id and u[2] == 'admin' for u in users):
                conn.rollback()
                return jsonify({"error": "حساب انتخاب‌شده باید نقش مدیر داشته باشد."}), 400
            if marker:
                cursor.execute("UPDATE app_config SET `value`=%s WHERE `key`=%s", (str(target_id), 'primary_admin_id'))
            else:
                cursor.execute("INSERT INTO app_config (`key`, `value`) VALUES (%s, %s)", ('primary_admin_id', str(target_id)))
            conn.commit()
            return jsonify({"success": True})
        except Exception:
            conn.rollback()
            raise
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # ذخیره کاربر: افزودن کاربر جدید یا ویرایش اطلاعات و دسترسی‌های کاربر فعلی
    # ------------------------------------------------------------------------------

    @app.route('/api/users/save', methods=['POST'])
    def save_user():
        try:
            if not _has_users_permission():
                return _forbidden_users()
            d = request.json
            user_id = d.get('id'); username = d.get('username'); password = d.get('password')
            role = d.get('role', 'operator'); full_name = d.get('full_name', ''); mobile = d.get('mobile', '')
            perms_input = d.get('permissions', {})
            if isinstance(perms_input, str): perms_input = parse_permissions_recursive(perms_input)
            perms_json = json.dumps(perms_input)
            if not username: return jsonify({"error": "نام کاربری الزامی است"}), 400

            conn = database.get_db_connection()
            cursor = conn.cursor()
            try:
                renamed_primary_from = None
                if user_id:
                    users = _lock_users_for_admin_change(conn, cursor)
                    primary_id = database.primary_admin_id(cursor)
                    if primary_id is None or not any(u[0] == primary_id for u in users):
                        conn.rollback()
                        return jsonify({"error": "حساب ادمین اصلی مشخص نیست؛ پیش از ویرایش کاربران با صاحب سیستم برای تعیین حساب اصلی هماهنگ کنید."}), 409
                    target = next((u for u in users if str(u[0]) == str(user_id)), None)
                    if target and target[2] == 'admin' and role != 'admin' and sum(u[2] == 'admin' for u in users) <= 1:
                        conn.rollback()
                        return jsonify({"error": "نقش آخرین مدیر قابل تغییر نیست؛ ابتدا مدیر دیگری تعیین کنید."}), 403
                    if target and target[0] == primary_id:
                        # مجوزهای ادمین اصلی حتی با درخواست مستقیم هم تغییر نمی‌کنند.
                        perms_json = target[3]
                        if target[1] != username:
                            renamed_primary_from = target[1]
                    if password and password.strip():
                        cursor.execute("UPDATE users SET username=%s, password=%s, role=%s, full_name=%s, mobile=%s, permissions=%s WHERE id=%s", 
                                    (username, hash_password(password), role, full_name, mobile, perms_json, user_id))
                    else:
                        cursor.execute("UPDATE users SET username=%s, role=%s, full_name=%s, mobile=%s, permissions=%s WHERE id=%s", 
                                    (username, role, full_name, mobile, perms_json, user_id))
                else:
                    if not password: return jsonify({"error": "رمز عبور برای کاربر جدید الزامی است"}), 400
                    cursor.execute("INSERT INTO users (username, password, role, full_name, mobile, permissions) VALUES (%s, %s, %s, %s, %s, %s)", 
                                (username, hash_password(password), role, full_name, mobile, perms_json))
                conn.commit()
                if renamed_primary_from is not None:
                    rename_user_sessions(renamed_primary_from, username)
                return jsonify({"success": True})
            finally:
                cursor.close()
                conn.close()
        except mysql.connector.Error as err:
            if err.errno == 1062: return jsonify({"error": "نام کاربری تکراری است"}), 400
            return jsonify({"error": str(err)}), 500
        except Exception as e: return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # حذف کاربر: حذف اکانت کاربر (به استثنای کاربر ادمین اصلی)
    # ------------------------------------------------------------------------------

    @app.route('/api/users/delete/<int:id>', methods=['DELETE'])
    def delete_user(id: int):
        try:
            if not _has_users_permission():
                return _forbidden_users()
        except Exception:
            app.logger.exception('Unable to verify users permission')
            return _forbidden_users()
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            users = _lock_users_for_admin_change(conn, cursor)
            primary_id = database.primary_admin_id(cursor)
            if primary_id is None or not any(u['id'] == primary_id for u in users):
                conn.rollback()
                return jsonify({"error": "حساب ادمین اصلی مشخص نیست؛ پیش از حذف کاربران با صاحب سیستم برای تعیین حساب اصلی هماهنگ کنید."}), 409
            target = next((u for u in users if u['id'] == id), None)
            if target and target['id'] == primary_id:
                conn.rollback()
                return jsonify({"error": "کاربر ادمین اصلی قابل حذف نیست"}), 403
            if target and target['role'] == 'admin' and sum(u['role'] == 'admin' for u in users) <= 1:
                conn.rollback()
                return jsonify({"error": "آخرین مدیر قابل حذف نیست؛ ابتدا مدیر دیگری تعیین کنید."}), 403
            cursor.execute("DELETE FROM users WHERE id=%s", (id,))
            conn.commit()
            return jsonify({"success": True})
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # تغییر رمز عبور: به‌روزرسانی گذرواژه کاربر فعلی با تایید رمز عبور قبلی
    # ------------------------------------------------------------------------------

    @app.route('/api/settings/config', methods=['GET'])
    def get_config():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT `value` FROM app_config WHERE `key` = 'component_config'")
            row = cursor.fetchone()
            if row: 
                stored_config = json.loads(row['value'])
                for key, val in config.DEFAULT_COMPONENT_CONFIG.items():
                    if key not in stored_config: stored_config[key] = val
                general = stored_config.get('General')
                if isinstance(general, dict):
                    general.setdefault('usd_decimal_places', config.DEFAULT_ENTRY_USD_DECIMAL_PLACES)
                return jsonify(stored_config)
            return jsonify(config.DEFAULT_COMPONENT_CONFIG)
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # ذخیره کانفیگ: ثبت تنظیمات جدید و بروزرسانی کدهای انبار در صورت تغییر پیشوند
    # ------------------------------------------------------------------------------

    @app.route('/api/settings/config', methods=['POST'])
    def save_config():
        try:
            new_config = request.json
            try:
                _normalize_entry_usd_decimal_places(new_config)
            except ValueError as exc:
                return jsonify({'error': str(exc)}), 400
            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                cursor.execute("SELECT `value` FROM app_config WHERE `key` = 'component_config'")
                old_row = cursor.fetchone()
                if old_row:
                    old_config = json.loads(old_row['value'])
                    # کلاینت‌های قدیمی ممکن است هنوز فیلد جدید را نفرستند؛
                    # ذخیرهٔ تنظیمات دسته‌ها نباید مقدار شخصی‌سازی‌شده را پاک کند.
                    old_general = old_config.get('General')
                    new_general = new_config.get('General')
                    if (isinstance(old_general, dict) and isinstance(new_general, dict)
                            and 'usd_decimal_places' in old_general):
                        new_general.setdefault('usd_decimal_places', old_general['usd_decimal_places'])
                    for category, settings in new_config.items():
                        if category in old_config:
                            old_prefix = old_config[category].get('prefix')
                            new_prefix = settings.get('prefix')
                            if old_prefix and new_prefix and old_prefix != new_prefix:
                                # استفاده از CONCAT در MySQL برای اتصال رشته‌ها
                                # [۰.۲.۱۸] پیشوند می‌تواند «_» یا «%» داشته باشد؛ بدون ESCAPE،
                                # الگوی LIKE کدهای دسته‌های دیگر را هم عوض می‌کرد.
                                like_pattern = f"{_like_escape(old_prefix)}%"
                                cursor.execute(
                                    "UPDATE parts SET part_code = CONCAT(%s, SUBSTR(part_code, %s)) WHERE type = %s AND part_code LIKE %s ESCAPE '='",
                                    (new_prefix, len(old_prefix) + 1, category, like_pattern)
                                )
                                cursor.execute(
                                    "UPDATE purchase_log SET part_code = CONCAT(%s, SUBSTR(part_code, %s)) WHERE type = %s AND part_code LIKE %s ESCAPE '='",
                                    (new_prefix, len(old_prefix) + 1, category, like_pattern)
                                )

                # استفاده از ON DUPLICATE KEY UPDATE در MySQL برای شبیه‌سازی Replace
                cursor.execute(
                    "INSERT INTO app_config (`key`, `value`) VALUES (%s, %s) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)", 
                    ('component_config', json.dumps(new_config))
                )
                conn.commit()
                return jsonify({"success": True})
            finally:
                cursor.close()
                conn.close()
        except Exception as e: 
            return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # تغییر نام آیتم: به‌روزرسانی نام دسته‌ها یا آیتم‌های لیست در کل دیتابیس
    # ------------------------------------------------------------------------------

    @app.route('/api/settings/rename', methods=['POST'])
    def rename_item_api():
        try:
            d = request.json
            mode = d.get('mode'); old_val = d.get('oldVal'); new_val = d.get('newVal'); category = d.get('category'); list_name = d.get('listName')
            if not old_val or not new_val: return jsonify({"error": "مقادیر نمی‌توانند خالی باشند"}), 400

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute("SELECT `value` FROM app_config WHERE `key` = 'component_config' FOR UPDATE")
                row = cursor.fetchone()
                if not row:
                    conn.rollback()
                    return jsonify({"error": "خطا در بارگذاری تنظیمات"}), 500
                config = json.loads(row['value'])

                affected_where = None
                affected_params = ()
                if mode == 'category':
                    if old_val not in config:
                        conn.rollback()
                        return jsonify({"error": "دسته یافت نشد"}), 404
                    if new_val in config:
                        conn.rollback()
                        return jsonify({"error": "دسته جدید از قبل وجود دارد"}), 400
                    config[new_val] = config.pop(old_val); config[new_val]['label'] = new_val
                    cursor.execute("UPDATE parts SET type = %s WHERE type = %s", (new_val, old_val))
                    affected_where = "type = %s"
                    affected_params = (new_val,)
                elif mode == 'item':
                    if category not in config:
                        conn.rollback()
                        return jsonify({"error": "دسته یافت نشد"}), 404
                    target_list = config[category].get(list_name)
                    if target_list is None or old_val not in target_list:
                        conn.rollback()
                        return jsonify({"error": "آیتم یافت نشد"}), 404
                    idx = target_list.index(old_val); target_list[idx] = new_val
                    col_map = {'packages': 'package', 'techs': 'tech', 'locations': 'storage_location', 'paramOptions': 'watt'}
                    if list_name in col_map:
                        db_col = col_map[list_name]
                        if category == 'General' and list_name == 'locations':
                            cursor.execute(f"UPDATE parts SET `{db_col}` = %s WHERE `{db_col}` = %s", (new_val, old_val))
                            affected_where = f"`{db_col}` = %s"
                            affected_params = (new_val,)
                        else:
                            cursor.execute(f"UPDATE parts SET `{db_col}` = %s WHERE `{db_col}` = %s AND type = %s", (new_val, old_val, category))
                            affected_where = f"`{db_col}` = %s AND type = %s"
                            affected_params = (new_val, category)

                if affected_where:
                    cursor.execute(
                        f"SELECT id, val, watt, tolerance, package, type, tech, storage_location FROM parts WHERE {affected_where}",
                        affected_params,
                    )
                    rehash = [
                        (
                            compute_part_dedup_hash(
                                r.get('val'), r.get('watt'), r.get('tolerance'),
                                r.get('package'), r.get('type'), r.get('tech'), r.get('storage_location'),
                            ),
                            r['id'],
                        )
                        for r in cursor.fetchall()
                    ]
                    if rehash:
                        cursor.executemany("UPDATE parts SET dedup_hash = %s WHERE id = %s", rehash)

                cursor.execute("UPDATE app_config SET `value` = %s WHERE `key` = 'component_config'", (json.dumps(config),))
                conn.commit()
                return jsonify({"success": True})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
                conn.close()
        except Exception:
            app.logger.exception('خطا در تغییر نام تنظیمات')
            return jsonify({"error": "خطای داخلی سرور هنگام تغییر نام رخ داد."}), 500

    # ------------------------------------------------------------------------------
    # [بخش: مدیریت موجودی و تراکنش‌ها (Parts & Transactions)]
    # مدیریت اصلی قطعات شامل ثبت، ورود، خروج و حذف.
    # ------------------------------------------------------------------------------

    # ------------------------------------------------------------------------------
    # لیست قطعات: دریافت مشخصات تمامی کالاهای موجود در انبار
    # ------------------------------------------------------------------------------

    @app.route('/api/contacts', methods=['GET'])
    def get_contacts():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('SELECT * FROM contacts ORDER BY name ASC')
            rows = cursor.fetchall()
            return jsonify(rows)
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # ذخیره مخاطب: افزودن تامین‌کننده جدید یا ویرایش اطلاعات فعلی
    # ------------------------------------------------------------------------------

    @app.route('/api/contacts/save', methods=['POST'])
    def save_contact():
        try:
            d = request.json
            params = (d.get("name"), d.get("phone"), d.get("mobile"), d.get("fax"), d.get("website"), d.get("email"), d.get("address"), d.get("notes"))

            conn = database.get_db_connection()
            cursor = conn.cursor()
            try:
                if d.get('id'): 
                    cursor.execute("UPDATE contacts SET name=%s, phone=%s, mobile=%s, fax=%s, website=%s, email=%s, address=%s, notes=%s WHERE id=%s", (*params, d['id']))
                else: 
                    cursor.execute("INSERT INTO contacts (name, phone, mobile, fax, website, email, address, notes) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)", params)
                conn.commit()
                return jsonify({"success": True})
            finally:
                cursor.close()
                conn.close()
        except Exception as e: return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # حذف مخاطب: پاک کردن یک تامین‌کننده از لیست مخاطبین
    # ------------------------------------------------------------------------------

    @app.route('/api/contacts/delete/<int:id>', methods=['DELETE'])
    def delete_contact(id: int):
        conn = database.get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute('DELETE FROM contacts WHERE id = %s', (id,))
            conn.commit()
            return jsonify({"success": True})
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # [بخش: لاگ و آمار (Logs & Stats)]
    # ------------------------------------------------------------------------------

    # ------------------------------------------------------------------------------
    # دریافت لاگ: مشاهده تاریخچه کامل ورود و خروج کالاها
    # ------------------------------------------------------------------------------
    # ------------------------------------------------------------------------------
    # دریافت لاگ: اصلاح شده برای تبدیل فرمت زمان و جلوگیری از خطای JSON
    # ------------------------------------------------------------------------------

    @app.route('/api/admin/allowed-origins', methods=['GET', 'POST'])
    def allowed_origins():
        user = g.current_user
        if user.get('role') != 'admin' and not user.get('permissions', {}).get('server'):
            return jsonify({'error': 'دسترسی تنظیمات سرور لازم است.'}), 403
        if request.method == 'GET':
            return jsonify(cors_policy.load_policy())
        data = request.get_json(silent=True)
        try:
            if not isinstance(data, dict):
                raise ValueError('فهرست آدرس‌ها لازم است.')
            current = cors_policy.load_policy()
            if 'origins' not in data and 'protection_enabled' not in data:
                raise ValueError('تنظیمی برای ذخیره ارسال نشده است.')
            policy = cors_policy.save_policy(data.get('origins', current['origins']), data.get('protection_enabled', current['protection_enabled']))
        except ValueError as exc:
            return jsonify({'error': str(exc)}), 400
        except OSError:
            app.logger.exception('Unable to save allowed origins')
            return jsonify({'error': 'ذخیره آدرس‌ها ممکن نشد؛ تنظیم قبلی حفظ شده است.'}), 500
        return jsonify({'success': True, **policy})

    @app.route('/api/admin/server-settings', methods=['GET', 'POST'])
    def server_settings():
        try:
            if not _current_server_permission():
                return jsonify({'error': 'دسترسی تنظیمات سرور لازم است.'}), 403
        except Exception:
            app.logger.exception('Unable to verify server settings permission')
            return jsonify({'error': 'بررسی دسترسی ممکن نشد؛ اتصال بانک را بررسی کنید.'}), 503
        try:
            if request.method == 'GET':
                saved = db_secrets.load_saved_settings(database.SERVER_CONFIG_FILE)
                data = config.DB_CONFIG.copy()
                data.update({k: v for k, v in saved.items() if k in db_secrets.PUBLIC_KEYS})
                data['password_configured'] = (db_secrets.ENV_NAME in os.environ or
                                               'password_dpapi' in saved or 'password' in saved)
                data['password_from_environment'] = db_secrets.ENV_NAME in os.environ
                response = jsonify(data)
                response.headers['Cache-Control'] = 'no-store'
                return response
            db_secrets.save_settings(database.SERVER_CONFIG_FILE, request.get_json(silent=True))
            response = jsonify({'success': True})
            response.headers['Cache-Control'] = 'no-store'
            return response
        except (db_secrets.SecretError, OSError, TypeError, ValueError):
            app.logger.exception('Unable to access secure server settings')
            return jsonify({'error': 'ذخیره یا خواندن تنظیمات امن ممکن نشد؛ فایل و روش تنظیم رمز را بررسی کنید.'}), 500

    # ------------------------------------------------------------------------------
    # [بخش جدید: ماژول مدیریت پروژه‌ها و BOM]
    # اضافه شده در نسخه 0.23 - شامل APIهای CRUD پروژه، BOM و کسر از انبار
    # ------------------------------------------------------------------------------

    # 1. دریافت لیست پروژه‌ها (با شمارش تعداد قطعات BOM)
