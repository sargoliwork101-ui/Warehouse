# ==============================================================================
# نسخه: 0.111
# فایل: print_settings.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# منطق خالص تنظیمات چاپ: اعتبارسنجی و نرمال‌سازی داده پیش از ذخیره یا اعمال.
# این ماژول به Flask بستگی ندارد تا مستقل آزمون شود؛ مسیرهای API در
# routes_print_settings.py هستند و فقط از همین توابع استفاده می‌کنند.
# ==============================================================================

import json

# نام گزارش‌های پشتیبانی‌شده؛ باید با data-report-name در قالب‌های چاپ یکی باشد.
REPORT_NAMES = ('bom', 'purchase', 'inventory', 'withdraw', 'entry')

MAX_TITLE_LENGTH = 60
MAX_COLUMNS = 60
MAX_HIDDEN = 30
MAX_WIDTH_KEYS = 60
MIN_WIDTH = 2.0
MAX_WIDTH = 100.0
MAX_SETTINGS_BYTES = 16 * 1024
MAX_REQUEST_BYTES = 64 * 1024


def _is_number(value) -> bool:
    """عدد واقعی باشد؛ بولین (که در پایتون عدد حساب می‌شود) پذیرفته نمی‌شود."""
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _column_key(key) -> str:
    """کلید ستون فقط رشته کوتاه است؛ شماره ستون یا عنوان ستون."""
    if not isinstance(key, str):
        raise ValueError('کلید ستون نامعتبر است.')
    key = key.strip()
    if not key or len(key) > MAX_TITLE_LENGTH:
        raise ValueError('کلید ستون نامعتبر است.')
    return key


def _clean_report(name, value) -> dict:
    """اعتبارسنجی تنظیمات یک گزارش؛ کلید ناشناخته پذیرفته نمی‌شود."""
    if name not in REPORT_NAMES:
        raise ValueError('گزارش ناشناخته است.')
    if not isinstance(value, dict):
        raise ValueError('تنظیمات گزارش باید شیء باشد.')
    unknown = set(value) - {'hidden', 'widths'}
    if unknown:
        raise ValueError('کلید ناشناخته در تنظیمات گزارش.')

    cleaned = {}
    if 'hidden' in value:
        hidden = value['hidden']
        if not isinstance(hidden, list) or len(hidden) > MAX_HIDDEN:
            raise ValueError('فهرست ستون‌های پنهان نامعتبر است.')
        unique = []
        for item in hidden:
            key = _column_key(item)
            if key not in unique:
                unique.append(key)
        if unique:
            cleaned['hidden'] = unique

    if 'widths' in value:
        widths = value['widths']
        if not isinstance(widths, dict) or len(widths) > MAX_WIDTH_KEYS:
            raise ValueError('فهرست عرض ستون‌ها نامعتبر است.')
        clean_widths = {}
        for key, width in widths.items():
            column = _column_key(key)
            if not _is_number(width) or not MIN_WIDTH <= float(width) <= MAX_WIDTH:
                raise ValueError('عرض ستون باید عددی بین ۲ تا ۱۰۰ باشد.')
            clean_widths[column] = round(float(width), 2)
        if clean_widths:
            cleaned['widths'] = clean_widths

    return cleaned


def clean_for_storage(payload) -> dict:
    """اعتبارسنجی و نرمال‌سازی تنظیمات پیش از ذخیره؛ ValueError با پیام فارسی."""
    if payload is None:
        raise ValueError('داده‌ای برای ذخیره ارسال نشده است.')
    if not isinstance(payload, dict):
        raise ValueError('تنظیمات باید شیء JSON باشد.')
    unknown = set(payload) - {'title', 'reports'}
    if unknown:
        raise ValueError('کلید ناشناخته در تنظیمات.')

    cleaned = {}
    if 'title' in payload:
        title = payload['title']
        if not isinstance(title, str) or len(title.strip()) > MAX_TITLE_LENGTH:
            raise ValueError('نام پروفایل نامعتبر است.')
        if title.strip():
            cleaned['title'] = title.strip()

    reports = payload.get('reports', {})
    if not isinstance(reports, dict):
        raise ValueError('بخش گزارش‌ها نامعتبر است.')
    clean_reports = {}
    for name, value in reports.items():
        report = _clean_report(name, value)
        if report:
            clean_reports[name] = report
    if clean_reports:
        cleaned['reports'] = clean_reports

    size = len(json.dumps(cleaned, ensure_ascii=False).encode('utf-8'))
    if size > MAX_SETTINGS_BYTES:
        raise ValueError('حجم تنظیمات بیش از حد مجاز است.')
    return cleaned
