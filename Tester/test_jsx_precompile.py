# -*- coding: utf-8 -*-
"""
@file  Tester/test_jsx_precompile.py
@brief ۰.۱۱۵ — پیش‌کامپایل JSX در build: مرورگر بدون babel، خروجی آماده در static/compiled
@note  تست تازگی به Node.js نیاز دارد؛ نصب نباشد Skip می‌شود (نه Fail).
"""
import os
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INDEX = ROOT / 'index.html'
JS_DIR = ROOT / 'static' / 'js'
COMPILED = ROOT / 'static' / 'compiled'
BUILDER = ROOT / 'installer' / 'build_jsx.js'
ASSETS = ROOT / 'requirements' / 'offline-assets.txt'


def active_html() -> str:
    """index.html بدون کامنت‌ها (کامنت‌ها فقط مستندات‌اند، اجرا نمی‌شوند)"""
    return re.sub(r'<!--.*?-->', '', INDEX.read_text(encoding='utf-8'), flags=re.S)


def index_js_refs():
    """مسیرهای اسکریپت static/js که صفحه واقعاً از آن‌ها بار می‌کند"""
    return [m for m in re.findall(r'src="(/static/js/[^"]+)"', active_html())
            if m.endswith(('.js', '.jsx'))]


def compiled_rel(url_path: str) -> str:
    """/static/js/entry/page.jsx ←→ entry/page.js (خروجی همیشه .js است)"""
    name = url_path[len('/static/js/'):]
    return name[:-4] + '.js' if name.endswith('.jsx') else name


class NoBabelInBrowserTest(unittest.TestCase):
    """مرورگر نباید اصلاً babel را بارگذاری کند؛ تگ text/babel هم نباید بماند."""

    def test_no_active_text_babel_tags(self):
        self.assertNotIn('type="text/babel"', active_html(),
                         'تگ text/babel مانده است؛ بدون babel مرورگر آن را اجرا نمی‌کند')

    def test_no_active_babel_script(self):
        self.assertNotIn('/static/libs/babel.min.js"', active_html(),
                         'babel.min.js هنوز در صفحه بارگذاری می‌شود؛ پیش‌کامپایل یعنی حذف آن از مرورگر')


class CompiledOutputExistsTest(unittest.TestCase):
    def test_builder_exists(self):
        self.assertTrue(BUILDER.is_file(), 'installer/build_jsx.js ساخته نشده است')

    def test_compiled_dir_documented(self):
        """هر پوشه باید توضیح و تاریخچه داشته باشد (قانون کاربر)"""
        self.assertTrue((COMPILED / 'README.md').is_file(), 'static/compiled/README.md نیست')
        self.assertTrue((COMPILED / 'CHANGELOG.md').is_file(), 'static/compiled/CHANGELOG.md نیست')

    def test_every_index_js_ref_has_compiled_output(self):
        missing = [rel for rel in index_js_refs()
                   if not (COMPILED / compiled_rel(rel)).is_file()]
        self.assertEqual(missing, [],
                         'خروجی پیش‌کامپایل ندارد (صفحه بدون babel اجرا نمی‌شود): ' + ', '.join(missing))

    def test_compiled_all_shipped_in_offline_assets(self):
        """نسخهٔ قابل‌حمل/EXE فقط فایل‌های offline-assets را کپی می‌کند"""
        generated = sorted(p for p in COMPILED.rglob('*.js')) if COMPILED.is_dir() else []
        self.assertTrue(generated, 'static/compiled خالی یا نیست؛ build_jsx.js اجرا نشده')
        assets = set(ASSETS.read_text(encoding='utf-8').splitlines())
        missing = ['static/compiled/' + str(p.relative_to(COMPILED)).replace(os.sep, '/')
                   for p in generated
                   if 'static/compiled/' + str(p.relative_to(COMPILED)).replace(os.sep, '/') not in assets]
        self.assertEqual(missing, [],
                         'در offline-assets نیست (در EXE نخواهد بود): ' + ', '.join(missing))


@unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
class CompiledFreshnessTest(unittest.TestCase):
    def test_compiled_files_match_sources(self):
        """خروجی باید دقیقاً از همین منابعِ فعلی ساخته شده باشد (جلوگیری از کهنه‌ماندن)"""
        result = subprocess.run(['node', str(BUILDER), '--check'],
                                capture_output=True, text=True, cwd=str(ROOT), timeout=300)
        self.assertEqual(result.returncode, 0,
                         'خروجی پیش‌کامپایل از منابع عقب است — node installer/build_jsx.js اجرا کن:\n'
                         + (result.stdout + result.stderr))


class ShippedOutputIsNotReadableTest(unittest.TestCase):
    """مورد ۰ — فایل نهایی نباید کدِ خوانا داشته باشد: فقط خروجی فشردهٔ کامپایل‌شده."""

    def test_offline_assets_have_no_readable_js_sources(self):
        lines = ASSETS.read_text(encoding='utf-8').splitlines()
        readable = [line for line in lines
                    if line.startswith('static/js/') and line.endswith(('.js', '.jsx'))]
        self.assertEqual(readable, [],
                         'منبع خوانا در خروجی نهایی است (فقط static/compiled باید برود): '
                         + ', '.join(readable[:6]))

    def test_module_css_stays_in_offline_assets(self):
        """css ماژول‌ها کد نیست و باید برای ظاهر صفحه بماند"""
        lines = ASSETS.read_text(encoding='utf-8').splitlines()
        css = [line for line in lines if line.startswith('static/js/') and line.endswith('.css')]
        self.assertTrue(css, 'css های ماژول از offline-assets حذف شده‌اند')

    def test_compiled_output_has_no_comments(self):
        """خروجی پیش‌کامپایل باید فشرده و بدون کامنت باشد (خوانا نباشد)"""
        offenders = []
        for path in sorted(COMPILED.rglob('*.js')):
            text = path.read_text(encoding='utf-8')
            if 'تولیدشده توسط' in text:
                offenders.append(str(path.relative_to(COMPILED)) + ' (سربرگ تولید)')
            for number, line in enumerate(text.splitlines(), 1):
                if line.lstrip().startswith('//'):
                    offenders.append(f'{path.relative_to(COMPILED)}:{number}')
                    break
        self.assertEqual(offenders, [],
                         'کامنت/کد خوانا در خروجی پیش‌کامپایل: ' + ', '.join(offenders[:8]))


class ServerServesPrecompiledTest(unittest.TestCase):
    """سرور به‌جای منبع JSX، خروجی پیش‌کامپایل را با MIME جاوااسکریپت بدهد."""

    @staticmethod
    def _client():
        from flask import Flask
        from server.core.precompiled import register_precompiled_static
        app = Flask(__name__, static_folder=str(JS_DIR.parent), static_url_path='/static')
        register_precompiled_static(app)
        return app.test_client()

    def test_jsx_url_serves_compiled_javascript(self):
        response = self._client().get('/static/js/entry/page.jsx')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, 'application/javascript')
        self.assertEqual(response.data, (COMPILED / 'entry' / 'page.js').read_bytes())

    def test_plain_js_url_serves_compiled_javascript(self):
        response = self._client().get('/static/js/core/dashboard.js')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, 'application/javascript')
        self.assertEqual(response.data, (COMPILED / 'core' / 'dashboard.js').read_bytes())

    def test_css_falls_through_to_normal_static(self):
        response = self._client().get('/static/js/log/styles.css')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, 'text/css')
        self.assertEqual(response.data, (JS_DIR / 'log' / 'styles.css').read_bytes())

    def test_wired_in_register_routes(self):
        """هم سرور اصلی و هم سرور تست از register_routes رد می‌شوند"""
        text = (ROOT / 'server' / 'routes' / 'routes.py').read_text(encoding='utf-8')
        self.assertIn('register_precompiled_static', text,
                      'در register_routes وصل نشده؛ سرور خروجی پیش‌کامپایل نمی‌بیند')


if __name__ == '__main__':
    unittest.main()
