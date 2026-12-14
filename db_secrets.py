"""Database credential sources: environment injection or Windows user DPAPI.

Legacy plaintext configuration is never deleted. A separate encrypted settings file is
created first on Windows; existing installations must securely remove/rotate the old
credential after verifying the migration. No plaintext fallback is used elsewhere.
"""
from __future__ import annotations

import base64
import ctypes
import json
import os
from pathlib import Path
import tempfile
import threading

ENV_NAME = 'WAREHOUSE_DB_PASSWORD'
SECURE_NAME = 'server_config.secure.json'
PUBLIC_KEYS = frozenset({'host', 'user', 'database', 'port', 'charset', 'collation', 'mysqldump_path', 'mysql_client_path'})
_lock = threading.RLock()


class SecretError(RuntimeError):
    pass


def is_windows():
    return os.name == 'nt'


def _dpapi(data: bytes, decrypt: bool) -> bytes:
    if not is_windows():
        raise SecretError('محافظ رمز ویندوز در این سیستم در دسترس نیست.')
    from ctypes import wintypes

    class Blob(ctypes.Structure):
        _fields_ = [('cbData', wintypes.DWORD), ('pbData', ctypes.POINTER(ctypes.c_byte))]

    crypt32 = ctypes.WinDLL('crypt32', use_last_error=True)
    kernel32 = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel32.LocalFree.argtypes = [ctypes.c_void_p]
    kernel32.LocalFree.restype = ctypes.c_void_p
    buffer = ctypes.create_string_buffer(data, max(1, len(data)))
    input_blob = Blob(len(data), ctypes.cast(buffer, ctypes.POINTER(ctypes.c_byte)))
    output_blob = Blob()
    if decrypt:
        fn = crypt32.CryptUnprotectData
        fn.argtypes = [ctypes.POINTER(Blob), ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p,
                       ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(Blob)]
    else:
        fn = crypt32.CryptProtectData
        fn.argtypes = [ctypes.POINTER(Blob), wintypes.LPCWSTR, ctypes.c_void_p, ctypes.c_void_p,
                       ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(Blob)]
    fn.restype = wintypes.BOOL
    if not fn(ctypes.byref(input_blob), None, None, None, None, 1, ctypes.byref(output_blob)):
        raise SecretError('باز کردن یا حفاظت رمز ویندوز ممکن نشد؛ حساب ویندوز و تنظیمات را بررسی کنید.')
    try:
        return ctypes.string_at(output_blob.pbData, output_blob.cbData)
    finally:
        kernel32.LocalFree(output_blob.pbData)


def protect(password: str) -> str:
    if not isinstance(password, str):
        raise SecretError('رمز باید متن باشد.')
    return base64.b64encode(_dpapi(password.encode('utf-8'), False)).decode('ascii')


def unprotect(value: str) -> str:
    try:
        return _dpapi(base64.b64decode(value, validate=True), True).decode('utf-8')
    except (ValueError, TypeError, UnicodeError) as exc:
        raise SecretError('رمز حفاظت‌شده نامعتبر است.') from exc


def secure_path(legacy_path):
    return Path(legacy_path).with_name(SECURE_NAME)


def _read(path):
    try:
        value = json.loads(Path(path).read_text(encoding='utf-8'))
        if not isinstance(value, dict):
            raise ValueError('settings must be an object')
        return value
    except (OSError, ValueError, UnicodeError) as exc:
        raise SecretError('خواندن تنظیمات اتصال ممکن نیست؛ فایل تنظیمات را بررسی کنید.') from exc


def _write(path, settings, exclusive=False):
    path = Path(path)
    fd, temp = tempfile.mkstemp(prefix='.warehouse-settings-', dir=str(path.parent))
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as out:
            json.dump(settings, out, ensure_ascii=False, indent=2)
            out.flush()
            os.fsync(out.fileno())
        if exclusive:
            try:
                os.link(temp, path)
            except FileExistsError:
                pass
        else:
            os.replace(temp, path)
    finally:
        if os.path.exists(temp):
            os.unlink(temp)


def load_saved_settings(legacy_path):
    """Load secure settings if present, otherwise legacy. No silent bad-file fallback."""
    path = secure_path(legacy_path)
    if path.exists():
        settings = _read(path)
        if 'password' in settings:
            raise SecretError('فایل تنظیمات حفاظت‌شده نباید رمز آشکار داشته باشد.')
        return settings
    if Path(legacy_path).exists():
        return _read(legacy_path)
    return {}


def resolve_password(settings):
    if ENV_NAME in os.environ:
        return os.environ[ENV_NAME]
    if 'password_dpapi' in settings:
        return unprotect(settings['password_dpapi'])
    raise SecretError('رمز اتصال بانک تنظیم نشده است. تنظیمات امن ویندوز یا متغیر محیطی را بررسی کنید.')


def load_connection_settings(legacy_path, defaults):
    with _lock:
        saved = load_saved_settings(legacy_path)
        if 'password' in saved and ENV_NAME not in os.environ:
            if not is_windows():
                raise SecretError('رمز قدیمی آشکار است؛ برای این سیستم متغیر محیطی امن را تنظیم کنید.')
            protected = {k: v for k, v in saved.items() if k in PUBLIC_KEYS}
            protected['password_dpapi'] = protect(saved['password'])
            _write(secure_path(legacy_path), protected, exclusive=True)
            saved = _read(secure_path(legacy_path))
        settings = dict(defaults)
        settings.update({k: v for k, v in saved.items() if k not in ('password', 'password_dpapi')})
        settings['password'] = resolve_password(saved)
        return settings


def save_settings(legacy_path, incoming):
    """Store only protected credentials; blank input keeps existing credential."""
    if not isinstance(incoming, dict):
        raise SecretError('تنظیمات نامعتبر است.')
    allowed = PUBLIC_KEYS
    with _lock:
        existing = load_saved_settings(legacy_path)
        new = {k: v for k, v in existing.items() if k in allowed or k == 'password_dpapi'}
        new.update({k: v for k, v in incoming.items() if k in allowed})
        password = incoming.get('password', '')
        if not isinstance(password, str):
            raise SecretError('رمز باید متن باشد.')
        if ENV_NAME in os.environ:
            if password:
                raise SecretError('رمز از محیط سرور تأمین می‌شود و از این صفحه تغییر نمی‌کند.')
        elif password:
            new['password_dpapi'] = protect(password)
        elif 'password_dpapi' not in new and 'password' in existing:
            new['password_dpapi'] = protect(existing['password'])
        elif 'password_dpapi' not in new:
            raise SecretError('رمز اتصال بانک تنظیم نشده است.')
        _write(secure_path(legacy_path), new)
        return new


def configure_interactively(legacy_path):
    """Local recovery, available before database connection; secret is not echoed."""
    import getpass
    if ENV_NAME in os.environ:
        raise SecretError('رمز از محیط سرور تأمین می‌شود؛ آن را در همان محیط تغییر دهید.')
    if not is_windows():
        raise SecretError('در این سیستم رمز را با متغیر محیطی امن تنظیم کنید.')
    first = getpass.getpass('MySQL password (not displayed): ')
    second = getpass.getpass('Repeat MySQL password: ')
    if not first or first != second:
        raise SecretError('رمز خالی است یا دو مقدار یکسان نیستند؛ تنظیمات تغییر نکرد.')
    save_settings(legacy_path, {'password': first})
