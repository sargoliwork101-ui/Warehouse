# -*- coding: utf-8 -*-
"""
@file  server/core/precompiled.py
@brief سرو خروجی پیش‌کامپایل JSX (۰.۱۱۵): درخواست‌های /static/js/... اگر نسخهٔ
       تولیدشده در static/compiled داشته باشند، همان را با MIME جاوااسکریپت
       برمی‌گردانند تا مرورگر اصلاً babel را لود نکند (≈۱.۱ ثانیه کمتر هر باز شدن صفحه).
@rule  منبع تغییر، فایل‌های static/js هستند؛ بعد از تغییر: node installer/build_jsx.js
"""
import os

from flask import request, send_from_directory

__all__ = ['register_precompiled_static']


def register_precompiled_static(app):
    """سیم‌کشی قبل از هر پردازش دیگری؛ فقط GET/HEAD روی static/js.

    - مسیر .jsx ← خروجی معادل (همان نام با پسوند .js) از static/compiled.
    - مسیر .js ← خروجی همان نام از static/compiled (اگر هست).
    - css و هر چه خروجی نداشت ← مسیر عادی static خود Flask.
    خروجی پیش‌کامپایل توسط installer/build_jsx.js ساخته می‌شود و تست
    test_jsx_precompile تازگی آن را قفل کرده است.
    """
    compiled_root = os.path.join(app.static_folder, 'compiled')

    @app.before_request
    def serve_precompiled():
        if request.method not in ('GET', 'HEAD'):
            return None
        prefix = '/static/js/'
        if not request.path.startswith(prefix):
            return None
        relative = request.path[len(prefix):]
        if not relative or '..' in relative.split('/'):
            return None
        if relative.endswith('.jsx'):
            relative = relative[:-4] + '.js'
        elif not relative.endswith('.js'):
            return None
        if not os.path.isfile(os.path.join(compiled_root, *relative.split('/'))):
            return None
        return send_from_directory(
            compiled_root, relative,
            mimetype='application/javascript', conditional=True,
        )

    return serve_precompiled
