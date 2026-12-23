# ==============================================================================
# نسخه: 0.128
# فایل: legacy_backup.py
# تهیه کننده: ------
# توضیح توابع و ماژول های استفاده شده در برنامه:
# این ماژول فقط یک کار دارد: هنگام شروع برنامه، از فایل‌های بانک قدیمی (*.db)
# که در ریشه پروژه هستند و در گیت نیستند، یک نسخه محافظتی در پوشه backups/ بگیرد.
# این فایل‌ها منبع داده برنامه نیستند (منبع داده فقط MySQL است) و فقط بک‌آپ
# می‌شوند تا با حذف یا گم‌شدن فایل اصلی، داده قدیمی از بین نرود.
# ==============================================================================

import shutil
from pathlib import Path


def backup_legacy_databases(base_dir, backup_dir):
    """کپی محافظتی فایل‌های *.db ریشه پروژه در پوشه بک‌آپ.

    فقط وقتی کپی می‌شود که نسخه بک‌آپ وجود نداشته باشد یا فایل اصلی
    جدیدتر از نسخه بک‌آپ باشد؛ بنابراین هر بار اجرا فایل تکراری نمی‌سازد.
    نام فایل‌های کپی‌شده برمی‌گردد.
    """
    base = Path(base_dir)
    backup = Path(backup_dir)
    copied = []
    if not base.is_dir():
        return copied
    for src in sorted(base.glob('*.db')):
        if not src.is_file():
            continue
        dst = backup / src.name
        try:
            if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
                continue
            backup.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            copied.append(src.name)
        except OSError as exc:
            print(f"[LEGACY BACKUP] {src.name}: {exc}")
    return copied
