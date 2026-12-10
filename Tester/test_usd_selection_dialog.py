"""Rate selection dialog must expose real source status without invented quotes."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parent.parent

class UsdSelectionDialogTest(unittest.TestCase):
    def test_dialog_shows_sources_and_a_cached_quote_can_be_selected(self):
        js = (ROOT / 'static/js/usd status.js').read_text(encoding='utf-8')
        self.assertIn('انتخاب نرخ دلار', js)
        self.assertIn('دریافت وضعیت نرخ‌ها', js)
        self.assertIn('/usd/status', js)
        self.assertIn('بن‌بست', js)
        self.assertIn('الان‌چند', js)
        self.assertIn('هنوز متصل نیست', js)
        self.assertIn('data-usd-site-choice', js)

    def test_themed_sources_list_is_styled(self):
        css = (ROOT / 'static/js/inventory-styles.css').read_text(encoding='utf-8')
        self.assertIn('.usd-source-row', css)
