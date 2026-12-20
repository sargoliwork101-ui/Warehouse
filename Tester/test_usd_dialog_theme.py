"""USD dialogs and warning edges follow the application's visual theme."""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class UsdDialogThemeTest(unittest.TestCase):
    def read(self, name):
        with open(os.path.join(ROOT, name), encoding='utf-8') as f:
            return f.read()

    def test_both_usd_dialogs_use_shared_theme(self):
        js = self.read('static/js/core/usd-status.js')
        css = self.read('static/js/inventory/styles.css')
        self.assertGreaterEqual(js.count('customClass: USD_DIALOG_THEME'), 2)
        self.assertIn('.usd-dialog-popup', css)
        self.assertIn('.usd-dialog-input', css)
        self.assertIn('.usd-dialog-confirm', css)
        self.assertIn('.usd-dialog-cancel', css)

    def test_warning_frame_has_rounded_corners(self):
        css = self.read('static/js/inventory/styles.css')
        self.assertRegex(css, r'\.usd-warning-background\s*\{[^}]*border-radius:\s*1rem')

    def test_work_rules_explicitly_cover_dialogs(self):
        self.assertIn('همهٔ پنجره‌ها', self.read('docs/WORK_RULES.md'))
