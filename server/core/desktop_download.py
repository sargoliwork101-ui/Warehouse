# ==============================================================================
# نسخه: 0.2.20
# فایل: desktop_download.py
# توضیح کلی:
# در نسخهٔ نصب‌شده، برنامه داخل پنجرهٔ WebView2 (pywebview) اجرا می‌شود و دانلود
# با «لینک Blob» در WebView2 بی‌صدا نادیده گرفته می‌شود؛ نتیجه این بود که کلید
# دانلود فایل پشتیبان هیچ کاری نمی‌کرد. این ماژول یک پل کوچک است: صفحهٔ برنامه
# نام فایل را به پایتون می‌دهد، پایتون پنجرهٔ «ذخیره در کجا؟» ویندوز را باز می‌کند
# و فایل را همان‌جا می‌نویسد. در حالت مرورگر (بدون WebView2) این پل وجود ندارد و
# همان روش قبلی (Blob) استفاده می‌شود.
# ==============================================================================

import os

# نام فایل پشتیبان فقط «نام» است، نه مسیر؛ هر کاراکتر مسیرسازی رد می‌شود.
_FORBIDDEN_IN_NAME = ('/', '\\', ':', '*', '?', '"', '<', '>', '|')


def _safe_backup_path(folder: str, filename: str):
    """مسیر کامل فایل پشتیبان داخل پوشهٔ پشتیبان را برمی‌گرداند یا ValueError می‌دهد."""
    name = (filename or '').strip()
    if not name:
        raise ValueError('نام فایل پشتیبان خالی است')
    if name in ('.', '..') or '..' in name:
        raise ValueError('نام فایل پشتیبان نامعتبر است')
    if any(char in name for char in _FORBIDDEN_IN_NAME):
        raise ValueError('نام فایل پشتیبان نامعتبر است')
    if os.path.basename(name) != name:
        raise ValueError('نام فایل پشتیبان نامعتبر است')
    folder_path = os.path.abspath(folder)
    target = os.path.abspath(os.path.join(folder_path, name))
    if os.path.commonpath([folder_path, target]) != folder_path:
        raise ValueError('نام فایل پشتیبان نامعتبر است')
    if not os.path.isfile(target):
        raise FileNotFoundError(name)
    return target


def _default_directory() -> str:
    """پوشهٔ پیش‌فرض پنجرهٔ ذخیره: Downloads وگرنه Desktop وگرنه خانهٔ کاربر."""
    home = os.path.expanduser('~')
    for candidate in ('Downloads', 'Desktop'):
        path = os.path.join(home, candidate)
        if os.path.isdir(path):
            return path
    return home


def _save_dialog_type(webview_module):
    """نوع دیالوگ ذخیره در نسخه‌های مختلف pywebview."""
    dialog_type = getattr(webview_module, 'SAVE_DIALOG', None)
    if dialog_type:
        return dialog_type
    file_dialog = getattr(webview_module, 'FileDialog', None)
    if file_dialog is not None and getattr(file_dialog, 'SAVE', None):
        return file_dialog.SAVE
    return None


def _chosen_path(result) -> str:
    """pywebview در نسخه‌های مختلف رشته، تاپل یا None برمی‌گرداند."""
    if isinstance(result, str):
        return result
    if isinstance(result, (list, tuple)) and result:
        return str(result[0])
    return ''


class DesktopDownloadBridge:
    """توابعی که صفحهٔ برنامه از طریق window.pywebview.api صدا می‌زند."""

    def __init__(self, backup_folder: str):
        self.backup_folder = backup_folder

    def save_backup(self, filename: str):
        """ذخیرهٔ فایل پشتیبان روی کامپیوتر کاربر با پنجرهٔ «ذخیره در کجا؟».

        خروجی: {'saved': مسیر} یا {'cancelled': True} یا {'error': پیام}.
        """
        try:
            source = _safe_backup_path(self.backup_folder, filename)
        except FileNotFoundError:
            return {'error': 'فایل پشتیبان پیدا نشد؛ صفحه را تازه کنید.'}
        except ValueError as error:
            return {'error': str(error)}

        try:
            with open(source, 'rb') as stream:
                content = stream.read()
        except OSError as error:
            return {'error': f'فایل پشتیبان خوانده نشد: {error}'}

        try:
            import webview
        except ImportError:
            return {'error': 'پنجرهٔ برنامه در دسترس نیست'}

        dialog_type = _save_dialog_type(webview)
        windows = getattr(webview, 'windows', None) or []
        window = windows[0] if windows else None
        if dialog_type is None or window is None or not hasattr(window, 'create_file_dialog'):
            return {'error': 'پنجرهٔ ذخیره در این نسخهٔ برنامه در دسترس نیست'}

        try:
            result = window.create_file_dialog(dialog_type, directory=_default_directory(),
                                               save_filename=os.path.basename(source))
        except TypeError:
            # نسخه‌های قدیمی‌تر پارامتر save_filename را نمی‌شناسند
            result = window.create_file_dialog(dialog_type, _default_directory())
        except Exception as error:
            return {'error': f'پنجرهٔ ذخیره باز نشد: {error}'}

        target = _chosen_path(result)
        if not target:
            return {'cancelled': True}
        try:
            with open(target, 'wb') as stream:
                stream.write(content)
        except OSError as error:
            return {'error': f'نوشتن فایل انجام نشد: {error}'}
        return {'saved': target}
