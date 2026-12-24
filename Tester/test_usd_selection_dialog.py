"""Rate selection dialog must expose real source status without invented quotes."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parent.parent

class UsdSelectionDialogTest(unittest.TestCase):
    def test_dialog_shows_sources_and_a_cached_quote_can_be_selected(self):
        js = (ROOT / 'static/js/core/usd-status.js').read_text(encoding='utf-8')
        self.assertIn('انتخاب نرخ دلار', js)
        self.assertIn('در حال بررسی', js)
        self.assertIn('/usd/quotes', js)
        self.assertIn('نرخ‌سنج', js)
        self.assertIn('الان‌چند', js)
        self.assertIn('در حال دریافت', js)
        self.assertIn('ذخیره‌شده', js)
        self.assertIn('data-usd-site-choice', js)

    def test_themed_sources_list_is_styled(self):
        css = (ROOT / 'static/js/inventory/styles.css').read_text(encoding='utf-8')
        self.assertIn('.usd-source-row', css)

    def test_each_source_has_manual_retry_action_and_cooldown(self):
        js = (ROOT / 'static/js/core/usd-status.js').read_text(encoding='utf-8')
        self.assertEqual(js.count('data-usd-retry disabled'), 4)
        self.assertIn("'/usd/retry'", js)
        self.assertIn('retry_after', js)
        self.assertIn('تلاش دوباره', js)
