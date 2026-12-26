"""مسیرها، نسخه و ثابت‌های ابزار فروشنده.

از تقسیم `manager.py` در نسخهٔ ۵.۴۱ بیرون کشیده شد. تنها جای تعریف مسیرها، نسخهٔ
ابزار و ثابت‌های کلید مادر است؛ بقیهٔ ماژول‌ها از همین‌جا می‌خوانند تا چرخهٔ ایمپورت نسازند.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent  # ریشهٔ پروژهٔ Warehouse
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))


_LICENSE_TOOL_DIR = Path(__file__).resolve().parent  # python_app/license_tool/


# ۵.۶۵: نسخهٔ پنل فروشنده دیگر عددی جدا نیست. قبلاً همین‌جا «4.53» هاردکد بود و
# نشان بالای پنل سال‌ها همان را نشان می‌داد، در حالی که Studio به ۵.۶۴ رسیده بود.
# حالا تنها منبع حقیقت، `comic_studio.APP_VERSION` است.
def _read_app_version() -> str:
    """نسخه از هدر `warehouse_app.py` خوانده می‌شود تا عدد نسخه هیچ‌جا جدا هاردکد نشود."""
    try:
        head = (APP_DIR / "warehouse_app.py").read_text(encoding="utf-8")[:2000]
    except OSError:
        return "0.0.0"
    match = re.search(r"نسخه:\s*([0-9]+(?:\.[0-9]+)+)", head)
    return match.group(1) if match else "0.0.0"


APP_VERSION = _read_app_version()


PUBLIC_KEY_MODULE_PATH = APP_DIR / "server" / "core" / "_public_key.py"


VENDOR_CONFIG_PY_PATH = APP_DIR / "server" / "core" / "_vendor_config.py"


VENDOR_CONTACT_JSON_PATH = APP_DIR / "vendor_contact.json"


MASTER_SECRET_BYTES = 256  # 256 bytes = 2048 bits (512 hex chars)


CUSTOM_MASTER_PBKDF2_ITERS = 600_000


_DIGIT_TRANS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


_FA_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")


_PUBLIC_KEY_MODULE_TEMPLATE = '''"""Embedded Ed25519 public verification key for H&Y Warehouse licenses.

IMPORTANT SECURITY NOTE:
- Only the 32-byte PUBLIC verification key lives in the client application.
- The corresponding 32-byte PRIVATE signing key NEVER ships with the app or repository;
  it stays exclusively inside the seller's private folder (`~/.hy-warehouse-seller/`).
- Running `license_manager.bat` (or `license_tool/manager.py`) on the seller's
  computer automatically creates the seller's private master key (if absent) and syncs
  its public verification key into `PUBLIC_VERIFY_KEY_HEX` below before building the installer.
"""

from __future__ import annotations

# 32-byte (64-hex) RFC 8032 Ed25519 public verification key.
PUBLIC_VERIFY_KEY_HEX: str = (
    "{key_hex}"
)
'''


_STATIC_ASSETS_DIR = APP_DIR / "static"  # فونت و لوگوی خود برنامه برای پنل فروشنده
