
# requirements/ — وابستگی‌ها و دارایی‌های نسخهٔ آفلاین

| فایل | کار |
|---|---|
| `requirements-offline.txt` | کتابخانه‌های لازم اجرای برنامه (نصب از `vendor/app-wheels` بدون اینترنت) |
| `requirements-build-offline.txt` | کتابخانه‌های لازم ساخت نسخهٔ اجرایی (PyInstaller) |
| `requirements-password-offline.txt` | کتابخانه‌های مربوط به بخش رمز/امنیت |
| `offline-assets.txt` | فهرست دقیق فایل‌های فرانت‌اند که در نسخهٔ آفلاین کپی می‌شوند (مسیرها با `/` و بدون فاصله؛ هر فایل جدید در static/js باید اینجا هم ثبت شود) |

**نکته:** فهرست `offline-assets.txt` با تست `test_project_structure.py` قفل شده و `offline_setup.py` هنگام ساخت ZIP دقیقاً همین فایل‌ها را برمی‌دارد.
