# -*- coding: utf-8 -*-
"""
@file  auth_session.py
@brief مدیریت نشست کاربران (توکن ورود) برای محافظت از APIها
@note  کش توکن‌ها در حافظه سرور است؛ با بسته شدن برنامه پاک می‌شود.
       این ماژول به Flask وابسته نیست تا مستقل قابل تست باشد.
"""
import secrets
import threading
import time

# مدت اعتبار هر نشست (ثانیه) — بعد از آن کاربر باید دوباره وارد شود
SESSION_TTL_SECONDS = 8 * 60 * 60

_sessions = {}
_lock = threading.Lock()


def create_session(username: str, role: str = "operator", permissions=None) -> str:
    """ساخت توکن تازه برای کاربر و ذخیره نشست در حافظه"""
    token = secrets.token_urlsafe(32)
    now = time.time()
    with _lock:
        _sessions[token] = {
            "username": username,
            "role": role,
            "permissions": permissions or {},
            "created_at": now,
            "last_seen": now,
            "expires_at": now + SESSION_TTL_SECONDS,
        }
    return token


def get_session(token: str):
    """بازگرداندن نشست معتبر یا None (نشست منقضی همان‌جا حذف می‌شود)"""
    if not token:
        return None
    now = time.time()
    with _lock:
        session = _sessions.get(token)
        if not session:
            return None
        if session["expires_at"] <= now:
            _sessions.pop(token, None)
            return None
        session["last_seen"] = now
        return dict(session)


def rename_user_sessions(old_username: str, new_username: str) -> None:
    """نگه داشتن نام صحیح نشست‌های فعال پس از تغییر نام حساب اصلی."""
    with _lock:
        for session in _sessions.values():
            if session['username'] == old_username:
                session['username'] = new_username


def revoke_session(token: str) -> bool:
    """حذف نشست (خروج کاربر)"""
    with _lock:
        return _sessions.pop(token, None) is not None


def revoke_user_sessions(username: str) -> int:
    """باطل کردن همهٔ نشست‌های یک کاربر (مثلاً پس از بازنشانی اجباری رمز)."""
    if not username:
        return 0
    with _lock:
        doomed = [t for t, s in _sessions.items() if s.get('username') == username]
        for token in doomed:
            _sessions.pop(token, None)
        return len(doomed)


def session_count() -> int:
    """تعداد نشست‌های فعال (برای تست و پایش)"""
    with _lock:
        return len(_sessions)


def clear_all_sessions() -> None:
    """پاک کردن کامل نشست‌ها (فقط برای تست)"""
    with _lock:
        _sessions.clear()
