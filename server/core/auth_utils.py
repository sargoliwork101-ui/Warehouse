# ==============================================================================
# نسخه: 0.2.10
# فایل: auth_utils.py
# تهیه کننده: ------
# توضیح توابع و ماژول های استفاده شده در برنامه:
# این ماژول وظایف مربوط به امنیت سیستم را بر عهده دارد.
# شامل توابعی برای نگهداری امن رمز عبور و سازگاری با رمزهای قدیمی
# و همچنین تجزیه و تحلیل (Parse) بازگشتی سطوح دسترسی کاربران از فرمت JSON به دیکشنری.
# ==============================================================================

import hashlib
import hmac
import json
import re

from argon2 import PasswordHasher, Type
from argon2.exceptions import InvalidHashError, VerificationError

# OWASP Argon2id minimum: 19 MiB, 2 iterations, one lane.
_PASSWORD_HASHER = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1, type=Type.ID)
_LEGACY_HASH = re.compile(r"[0-9a-f]{64}\Z")


def hash_password(password: str) -> str:
    """Hash a new password with an independently generated random salt."""
    return _PASSWORD_HASHER.hash(password)


def verify_password(stored: str, password: str) -> bool:
    """Verify current Argon2id or a strictly formatted legacy SHA-256 value."""
    if not isinstance(stored, str) or not isinstance(password, str):
        return False
    if _LEGACY_HASH.fullmatch(stored):
        return hmac.compare_digest(stored, hashlib.sha256(password.encode()).hexdigest())
    if not stored.startswith('$argon2id$'):
        return False
    try:
        return _PASSWORD_HASHER.verify(stored, password)
    except (VerificationError, InvalidHashError, ValueError, TypeError):
        return False


def password_needs_upgrade(stored: str) -> bool:
    if _LEGACY_HASH.fullmatch(stored):
        return True
    try:
        return _PASSWORD_HASHER.check_needs_rehash(stored)
    except (InvalidHashError, ValueError, TypeError):
        return False

# ------------------------------------------------------------------------------
# [تگ: تحلیل سطوح دسترسی]
# این تابع داده‌های مربوط به دسترسی کاربران را که ممکن است به صورت رشته JSON
# تو در تو ذخیره شده باشند، به صورت بازگشتی پردازش کرده و یک دیکشنری استاندارد برمی‌گرداند.
# ------------------------------------------------------------------------------
def parse_permissions_recursive(data, depth=0):
    """تجزیه و تحلیل بازگشتی سطوح دسترسی کاربران جهت اطمینان از صحت فرمت داده"""
    # جلوگیری از ایجاد حلقه‌های بی‌نهایت در صورت وجود داده‌های مخرب
    if depth > 3: return {}
    if data is None: return {}
    
    # اگر داده از قبل دیکشنری باشد، مستقیماً بازگردانده می‌شود
    if isinstance(data, dict): return data
    
    # اگر داده رشته باشد، تلاش برای تبدیل آن از JSON به دیکشنری
    if isinstance(data, str):
        cleaned = data.strip()
        # مدیریت رشته‌های خالی یا مقادیر نال
        if not cleaned or cleaned.lower() == "null" or cleaned == "{}": return {}
        try:
            parsed = json.loads(cleaned)
            # اگر پس از پارس کردن باز هم رشته بود، یک مرحله دیگر پردازش انجام می‌شود
            if isinstance(parsed, str): 
                return parse_permissions_recursive(parsed, depth + 1)
            elif isinstance(parsed, dict): 
                return parsed
            else: 
                return {}
        except json.JSONDecodeError: 
            return {}
            
    return {}