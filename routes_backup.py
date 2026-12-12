# ==============================================================================
# نسخه: 0.75
# فایل: routes_backup.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# پشتیبان‌گیری: ساخت، فهرست، دانلود، بازیابی و حذف فایل پشتیبان.
# این فایل بخشی از routes.py است که برای خوانایی به فایل جداگانه منتقل شده؛
# منطق هیچ اندپوینتی تغییر نکرده و فقط محل تعریف آن‌ها جدا شده است.
# اتصال با register_routes در routes.py انجام می‌شود.
# ==============================================================================

import os
import json
import subprocess
import stat
import errno
from datetime import datetime

from flask import jsonify, request, send_file

import config
import database
from routes_common import current_username, remove_empty_file


def _resolve_stored_backup(filename):
    """فقط فایل عادی داخل پوشه بک‌آپ پذیرفته می‌شود؛ نام مسیر اصلاح نمی‌شود."""
    if (not isinstance(filename, str) or not filename or filename in ('.', '..')
            or any(c in filename for c in ('/', '\\', ':', '\x00'))
            or not filename.endswith(('.sql', '.db'))):
        raise ValueError('نام فایل پشتیبان نامعتبر است')
    root = os.path.realpath(config.BACKUP_FOLDER)
    path = os.path.join(root, filename)
    resolved = os.path.realpath(path)
    try:
        if os.path.normcase(os.path.commonpath((root, resolved))) != os.path.normcase(root):
            raise ValueError('فایل خارج از پوشه پشتیبان است')
    except ValueError:
        raise ValueError('فایل خارج از پوشه پشتیبان است') from None
    if not stat.S_ISREG(os.lstat(path).st_mode):
        raise ValueError('فایل پشتیبان باید فایل عادی باشد')
    return path


def _open_stored_backup(path, mode='rb'):
    # O_NOFOLLOW در سیستم‌های پشتیبان تعویض فایل با پیوند هنگام بازکردن را رد می‌کند.
    flags = os.O_RDONLY | getattr(os, 'O_BINARY', 0) | getattr(os, 'O_NOFOLLOW', 0)
    try:
        fd = os.open(path, flags)
    except OSError as exc:
        if exc.errno == errno.ELOOP:
            raise ValueError('فایل پشتیبان نباید پیوند نمادین باشد') from exc
        raise
    try:
        if not stat.S_ISREG(os.fstat(fd).st_mode):
            raise ValueError('فایل پشتیبان باید فایل عادی باشد')
        return os.fdopen(fd, mode, **({'encoding': 'utf-8'} if mode == 'r' else {}))
    except Exception:
        os.close(fd)
        raise


def register_backup_routes(app, server_state):
    @app.route('/api/backup/create', methods=['POST'])
    def create_backup():
        try:
            data = request.json or {}
            username = current_username('System')
            safe_username = "".join([c for c in username if c.isalnum() or c in ('-','_')])
            timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
            filename = f"HY_backup_{safe_username}_{timestamp}.sql"
            dest_path = os.path.join(config.BACKUP_FOLDER, filename)

            # --- خواندن تنظیمات ---
            current_conf = config.DB_CONFIG.copy()
            # مقادیر پیش‌فرض مسیرها (برای اینکه اگر تنظیم نشده بود، روی سیستم فعلی کار کند)
            mysqldump_path = r"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe"

            if os.path.exists(database.SERVER_CONFIG_FILE):
                try:
                    with open(database.SERVER_CONFIG_FILE, 'r', encoding='utf-8') as f:
                        saved = json.load(f)
                        current_conf.update(saved)
                        # اگر کاربر مسیر جدید داده بود، جایگزین کن
                        if saved.get('mysqldump_path'):
                            mysqldump_path = saved.get('mysqldump_path')
                except: pass

            # بررسی وجود برنامهٔ mysqldump قبل از شروع (خطای واضح به‌جای فایل خالی)
            if not os.path.exists(mysqldump_path):
                message = ("ابزار ساخت نسخه پشتیبان پیدا نشد. مسیر فایل mysqldump.exe را در صفحه تنظیمات سرور، "
                           "بخش مسیر فایل mysqldump.exe بررسی کنید و مسیر کامل فایل را وارد کنید. "
                           "اگر فایل را روی کامپیوتر سرور پیدا نمی‌کنید، ابزار مربوط به MySQL باید نصب یا محل آن مشخص شود. "
                           f"مسیر بررسی‌شده: {mysqldump_path}")
                return jsonify({"success": False, "error": message}), 400

            dump_cmd = [
                mysqldump_path,
                f'--host={current_conf["host"]}',
                f'--user={current_conf["user"]}',
                f'--password={current_conf["password"]}',
                f'--port={current_conf["port"]}',
                current_conf["database"]
            ]

            # اجرای دامپ و بررسی نتیجه: خروجی خالی یا خطا نباید «پشتیبان موفق» گزارش شود
            with open(dest_path, 'w', encoding='utf-8') as f:
                result = subprocess.run(dump_cmd, stdout=f, stderr=subprocess.PIPE, check=False)

            dump_error = (result.stderr or b"").decode('utf-8', errors='replace').strip()
            if result.returncode != 0:
                remove_empty_file(dest_path)
                return jsonify({"success": False, "error": f"mysqldump با خطا تمام شد: {dump_error or result.returncode}"}), 400

            if os.path.getsize(dest_path) == 0:
                remove_empty_file(dest_path)
                return jsonify({"success": False, "error": "خروجی پشتیبان خالی بود؛ فایل ناقص حذف شد"}), 400

            return jsonify({"success": True, "filename": filename})
        except Exception as e: return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # دانلود بک‌آپ: ارسال فایل دیتابیس مشخص شده به سیستم کلاینت
    # ------------------------------------------------------------------------------

    @app.route('/api/backup/download/<filename>', methods=['GET'])
    def download_backup(filename: str):
        try:
            path = _resolve_stored_backup(filename)
            stream = _open_stored_backup(path)
            try:
                response = send_file(stream, as_attachment=True, download_name=filename)
            except Exception:
                stream.close()
                raise
            response.call_on_close(stream.close)
            return response
        except FileNotFoundError:
            return jsonify({"error": "فایل یافت نشد"}), 404
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # لیست بک‌آپ‌ها: نمایش تمامی فایل‌های پشتیبان موجود در پوشه مخصوص
    # ------------------------------------------------------------------------------

    @app.route('/api/backup/list', methods=['GET'])
    def list_backups():
        try:
            # جستجو برای هر دو فرمت .sql و .db جهت سازگاری با فایل‌های قدیمی
            files = []
            for f in os.listdir(config.BACKUP_FOLDER):
                try:
                    path = _resolve_stored_backup(f)
                    info = os.stat(path)
                    files.append((f, info.st_mtime, info.st_size))
                except (OSError, ValueError):
                    continue
            files.sort(key=lambda item: item[1], reverse=True)
            backups = []
            for f, _mtime, file_size in files:
                size = file_size / 1024
                ext = ".sql" if f.endswith('.sql') else ".db"
                name_part = f.replace("HY_backup_", "").replace(ext, "")
                creator = "سیستم"
                readable_date = f
                if len(name_part) >= 19:
                    ts_str = name_part[-19:]
                    if len(name_part) > 20: creator = name_part[:-20]
                    try: 
                        dt = datetime.strptime(ts_str, "%Y-%m-%d_%H-%M-%S")
                        readable_date = dt.strftime("%Y-%m-%d %H:%M:%S")
                    except: readable_date = f
                backups.append({"name": f, "size": round(size, 2), "date": readable_date, "creator": creator})
            return jsonify(backups)
        except Exception as e: return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # آپلود و بازگردانی: اجرای اسکریپت SQL آپلود شده روی دیتابیس MySQL
    # ------------------------------------------------------------------------------

    @app.route('/api/backup/restore_upload', methods=['POST'])
    def restore_database_upload():
        if 'file' not in request.files:
            return jsonify({"success": False, "error": "فایلی ارسال نشده است"}), 400

        file = request.files['file']
        if not file.filename.endswith('.sql'):
            return jsonify({"success": False, "error": "فقط فایل‌های .sql مجاز هستند"}), 400

        try:
            content = file.read()
            if not content.strip():
                return jsonify({"success": False, "error": "فایل بازگردانی خالی است"}), 400
            file.stream.seek(0)

            temp_path = os.path.join(config.BACKUP_FOLDER, "temp_restore.sql")
            file.save(temp_path)

            current_conf = config.DB_CONFIG.copy()
            mysql_client_path = r"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

            if os.path.exists(database.SERVER_CONFIG_FILE):
                try:
                    with open(database.SERVER_CONFIG_FILE, 'r', encoding='utf-8') as f:
                        saved = json.load(f)
                        current_conf.update(saved)
                        if saved.get('mysql_client_path'):
                            mysql_client_path = saved.get('mysql_client_path')
                except: pass

            restore_cmd = [
                mysql_client_path,
                f'--host={current_conf["host"]}',
                f'--user={current_conf["user"]}',
                f'--password={current_conf["password"]}',
                f'--port={current_conf["port"]}',
                current_conf["database"]
            ]

            with open(temp_path, 'r', encoding='utf-8') as f:
                subprocess.run(restore_cmd, stdin=f, check=True)

            if os.path.exists(temp_path): os.remove(temp_path)
            return jsonify({"success": True, "message": "دیتابیس با موفقیت بازگردانی شد."})
        except Exception as e:
            return jsonify({"success": False, "error": f"خطا در بازگردانی: {str(e)}"}), 500

    # ------------------------------------------------------------------------------
    # بازگردانی داخلی: اجرای یکی از بک‌آپ‌های ذخیره شده در سرور روی دیتابیس
    # ------------------------------------------------------------------------------

    @app.route('/api/backup/restore/<filename>', methods=['POST'])
    def restore_backup(filename):
        try:
            file_path = _resolve_stored_backup(filename)
            if os.path.getsize(file_path) == 0:
                return jsonify({"success": False, "error": "فایل پشتیبان خالی است و بازگردانی نمی‌شود"}), 400

            current_conf = config.DB_CONFIG.copy()
            mysql_client_path = r"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

            if os.path.exists(database.SERVER_CONFIG_FILE):
                try:
                    with open(database.SERVER_CONFIG_FILE, 'r', encoding='utf-8') as f:
                        saved = json.load(f)
                        current_conf.update(saved)
                        if saved.get('mysql_client_path'):
                            mysql_client_path = saved.get('mysql_client_path')
                except: pass

            restore_cmd = [
                mysql_client_path,
                f'--host={current_conf["host"]}',
                f'--user={current_conf["user"]}',
                f'--password={current_conf["password"]}',
                f'--port={current_conf["port"]}',
                current_conf["database"]
            ]

            with _open_stored_backup(file_path, 'r') as f:
                subprocess.run(restore_cmd, stdin=f, check=True)

            return jsonify({"success": True, "message": "Database restored successfully"})
        except FileNotFoundError:
            return jsonify({"error": "فایل یافت نشد"}), 404
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # حذف بک‌آپ: پاک کردن دائمی یک فایل پشتیبان از روی سرور
    # ------------------------------------------------------------------------------

    @app.route('/api/backup/delete/<filename>', methods=['DELETE'])
    def delete_backup(filename: str):
        try:
            src = _resolve_stored_backup(filename)
            os.remove(src)
            return jsonify({"success": True})
        except FileNotFoundError:
            return jsonify({"error": "فایل پیدا نشد"}), 404
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e: return jsonify({"error": str(e)}), 500

    # ------------------------------------------------------------------------------
    # [بخش: احراز هویت و مدیریت کاربران (Auth)]
    # مدیریت ورود، لیست کاربران، ذخیره و تغییر گذرواژه.
    # ------------------------------------------------------------------------------

    # ------------------------------------------------------------------------------
    # ورود (Login): بررسی اعتبار کاربر و ارسال سطوح دسترسی
    # ------------------------------------------------------------------------------
