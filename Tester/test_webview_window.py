# -*- coding: utf-8 -*-
"""
@file  Tester/test_webview_window.py
@brief ۰.۹۹ — پنجره WebView2 به‌جای مرورگر (انتخاب صریح کاربر، الگوی پروژه ICT):
       باز شدن پنجره واقعی، سقوط امن به مرورگر پیش‌فرض، آماده‌سازی سرور
       قبل از باز کردن پنجره، و زنجیره کامل آفلاین (requirements + چرخ دنده‌ها
       + هایدن‌ایمپورت‌های PyInstaller + پارس marker در runtime_ready).
@note  پیش از پیاده‌سازی نوشته شد و باید قرمز باشد.
"""
import http.server
import sys
import tempfile
import threading
import types
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import server.core.services as services  # noqa: E402
import offline_setup  # noqa: E402

URL = 'http://127.0.0.1:8090/'


def fake_webview(start_error=None):
    mod = types.ModuleType('webview')
    mod.windows = []
    mod.started = False

    def create_window(title, url, **kwargs):
        mod.windows.append((title, url))

    def start(*args, **kwargs):
        if start_error:
            raise start_error
        mod.started = True

    mod.create_window = create_window
    mod.start = start
    return mod


class WebViewWindowTest(unittest.TestCase):
    def test_services_exports_window_functions(self):
        self.assertTrue(callable(getattr(services, 'open_ui_window', None)),
                        'services.open_ui_window وجود ندارد')
        self.assertTrue(callable(getattr(services, 'wait_until_ready', None)),
                        'services.wait_until_ready وجود ندارد')

    def test_opens_webview_window_when_available(self):
        fake = fake_webview()
        with patch.dict(sys.modules, {'webview': fake}):
            mode = services.open_ui_window(URL, title='H&Y Warehouse')
        self.assertEqual(mode, 'webview')
        self.assertEqual(fake.windows, [('H&Y Warehouse', URL)])
        self.assertTrue(fake.started)

    def test_falls_back_to_browser_without_webview(self):
        with patch.dict(sys.modules, {'webview': None}):
            with patch.object(services.webbrowser, 'open') as opener:
                mode = services.open_ui_window(URL)
        self.assertEqual(mode, 'browser')
        opener.assert_called_once_with(URL)

    def test_falls_back_when_start_raises(self):
        # مثلاً نبودن WebView2 Runtime روی ویندوز آفلاین
        fake = fake_webview(start_error=RuntimeError('WebView2 not found'))
        with patch.dict(sys.modules, {'webview': fake}):
            with patch.object(services.webbrowser, 'open') as opener:
                mode = services.open_ui_window(URL)
        self.assertEqual(mode, 'browser')
        opener.assert_called_once_with(URL)

    def test_wait_until_ready_false_when_port_closed(self):
        self.assertFalse(services.wait_until_ready('http://127.0.0.1:9/', timeout=0.5))

    def test_wait_until_ready_true_for_live_server(self):
        class Handler(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b'ok')

            def log_message(self, *args):
                pass

        server = http.server.HTTPServer(('127.0.0.1', 0), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            url = f'http://127.0.0.1:{server.server_address[1]}/'
            self.assertTrue(services.wait_until_ready(url, timeout=5))
        finally:
            server.shutdown()
            server.server_close()

    def test_warehouse_app_uses_window_service_not_browser(self):
        text = (ROOT / 'warehouse_app.py').read_text(encoding='utf-8')
        self.assertIn('open_ui_window', text)
        self.assertIn('wait_until_ready', text)
        self.assertIn('server_thread', text)
        self.assertNotIn('webbrowser.open', text,
                         'warehouse_app نباید مستقیم مرورگر باز کند')

    def test_requirements_and_vendor_wheels_include_webview(self):
        req = (ROOT / 'requirements' / 'requirements-offline.txt').read_text(encoding='utf-8')
        self.assertIn('pywebview==', req)
        self.assertIn('pythonnet==', req)
        self.assertIn('sys_platform', req)
        wheels = ROOT / 'vendor' / 'app-wheels'
        for prefix in ('pywebview-', 'pythonnet-', 'proxy_tools-', 'bottle-'):
            with self.subTest(prefix=prefix):
                self.assertTrue(list(wheels.glob(prefix + '*.whl')),
                                f'چرخ دنده {prefix}* در vendor نیست (آفلاین شکست می‌خورد)')

    def test_build_command_has_webview_hidden_imports(self):
        text = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn("'--hidden-import', 'webview.platforms.winforms'", text)
        self.assertIn("'--hidden-import', 'clr'", text)

    def test_windows_wheel_closure_resolves_offline(self):
        # حل وابستگی کل requirements برای تگ‌های ویندوز (چرخ‌دنده‌های بدون marker)
        import subprocess
        import tempfile
        for py_version in ('3.12', '3.13'):
            with self.subTest(python=py_version), tempfile.TemporaryDirectory() as tmp:
                result = subprocess.run(
                    [sys.executable, '-m', 'pip', 'download',
                     '--no-index', '--disable-pip-version-check',
                     '--find-links', str(ROOT / 'vendor' / 'app-wheels'),
                     '--platform', 'win_amd64', '--implementation', 'cp',
                     '--python-version', py_version, '--abi', 'cp' + py_version.replace('.', ''),
                     '--only-binary', ':all:',
                     '-r', str(ROOT / 'requirements' / 'requirements-build-offline.txt'),
                     '-d', tmp],
                    capture_output=True, text=True, cwd=str(ROOT))
                self.assertEqual(result.returncode, 0,
                                 f'زنجیره چرخ‌دنده‌های ویندوز/{py_version} کامل نیست:\n'
                                 + result.stdout + result.stderr)

    def test_windows_marker_packages_resolve_offline(self):
        # خطوط شرطیِ ویندوز (sys_platform == "win32") را بدون marker در فایل موقت
        # می‌نویسیم و همان حل وابستگی pip را برای ویندوز آفلاین از vendor اجرا
        # می‌کنیم؛ marker میزبان در pip به‌درستی به هدف نمی‌خورد وگرنه pythonnet
        # (و clr_loader گمشده) هرگز بررسی نمی‌شد — دقیقاً خطای build کاربر.
        import subprocess
        import tempfile
        win_lines = []
        for line in (ROOT / 'requirements' / 'requirements-offline.txt').read_text(encoding='utf-8').splitlines():
            line = line.strip()
            if line and not line.startswith('#') and 'sys_platform' in line:
                self.assertIn('win32', line, 'فقط marker ویندوز انتظار می‌رود: ' + line)
                win_lines.append(line.split(';', 1)[0].strip())
        self.assertTrue(win_lines, 'انتظار بسته شرطی ویندوز در requirements می‌رفت')
        with tempfile.TemporaryDirectory() as tmp:
            req_file = Path(tmp) / 'windows-only.txt'
            req_file.write_text('\n'.join(win_lines) + '\n', encoding='utf-8')
            result = subprocess.run(
                [sys.executable, '-m', 'pip', 'download',
                 '--no-index', '--disable-pip-version-check',
                 '--find-links', str(ROOT / 'vendor' / 'app-wheels'),
                 '--platform', 'win_amd64', '--implementation', 'cp',
                 '--python-version', '3.12', '--abi', 'cp312',
                 '--only-binary', ':all:',
                 '-r', str(req_file), '-d', tmp],
                capture_output=True, text=True, cwd=str(ROOT))
            self.assertEqual(result.returncode, 0,
                             'زنجیره بسته‌های شرطی ویندوز از vendor کامل نیست:\n'
                             + result.stdout + result.stderr)

    def test_runtime_ready_skips_platform_marker_lines(self):
        # خط شرطی pythonnet; sys_platform == "win32" نباید روی لینوکس runtime_ready را False کند
        installed_flask = __import__('importlib.metadata', fromlist=['version']).version('Flask')
        with tempfile.TemporaryDirectory() as tmp:
            req_dir = Path(tmp) / 'requirements'
            req_dir.mkdir()
            (req_dir / 'requirements-offline.txt').write_text(
                f'Flask=={installed_flask}\npythonnet==3.2.1; sys_platform == "win32"\n',
                encoding='utf-8')
            with patch.object(offline_setup, 'ROOT', Path(tmp)):
                self.assertTrue(offline_setup.runtime_ready(),
                                'runtime_ready خط marker دار را درست پارس نمی‌کند')


if __name__ == '__main__':
    unittest.main()
