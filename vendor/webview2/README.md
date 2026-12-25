# vendor/webview2/ — نصب‌کنندهٔ آفلاین WebView2 (دانلود دستی)

اینجا باید فایل **`MicrosoftEdgeWebView2RuntimeInstallerX64.exe`** باشد؛ همین یک فایلِ کامل (Evergreen Standalone Installer از صفحهٔ رسمی WebView2 مایکروسافت، برای x64).

- روی رایانه‌ای که به اینترنت وصل است از صفحهٔ «Download the WebView2 Runtime» مایکروسافت گزینهٔ **Evergreen Standalone Installer** را برای x64 دانلود کن و همین‌جا بگذار (کنار همین README).
- فایل کوچک `MicrosoftEdgeWebview2Setup.exe` (Bootstrapper) را **نگذار**: آن هنگام نصب از اینترنت دانلود می‌کند و برای نصب آفلاین به کار نمی‌آید.
- ساخت اینستالر (`installer\build_all.bat`) بدون این فایل با پیام خطای صریح متوقف می‌شود تا مطمئن شویم خروجی روی هر سیستم خامِ بدون اینترنت هم پنجرهٔ برنامه دارد.
- خود فایل `.exe` در Git نیست (`.gitignore`)؛ فقط همین README در گیت می‌ماند و پوشه در کلون تازه وجود دارد.
- هنگام نصب روی مقصد، Setup اگر Runtime را پیدا نکند همین فایل را بی‌صدا (`/silent /install`، به‌صورت per-user و بدون ادمین) نصب می‌کند. جزئیات کامل در `installer/INSTALL_GUIDE.md`.
