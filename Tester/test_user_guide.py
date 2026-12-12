"""راهنمای عمومی و اتصال راهنمای حداقل در مرورگر."""
import os
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class UserGuideTest(unittest.TestCase):
    def test_guide_is_loaded_locally_and_connected(self):
        index = (ROOT / 'index.html').read_text(encoding='utf-8')
        main = (ROOT / 'static/js/Main Application.js').read_text(encoding='utf-8')
        guide = ROOT / 'static/js/user-guide.jsx'
        self.assertTrue(guide.exists(), 'صفحه راهنمای عمومی وجود ندارد')
        self.assertIn('/static/js/user-guide.jsx', index)
        self.assertIn("activeTab === 'guide'", main)
        text = guide.read_text(encoding='utf-8')
        for word in ('ورود قطعه', 'برداشت', 'موجودی', 'پروژه', 'تاریخچه', 'پشتیبان', 'صفر'):
            self.assertIn(word, text)

    def test_guide_navigation_search_and_minimum_link_in_browser(self):
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional Chromium')
        from flask_test_server import TestServer
        server = TestServer().start()
        try:
            result = subprocess.run(['node', str(ROOT / 'Tester/ui_user_guide.js'), server.url], cwd=ROOT,
                                    capture_output=True, text=True, timeout=120)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        finally:
            server.stop()
