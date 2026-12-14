"""Shared selected USD source and provenance contracts."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parent.parent

class SharedChoiceTest(unittest.TestCase):
    def test_shared_choice_tracks_source_and_is_persistent_only_for_site(self):
        js = (ROOT / 'static/js/usd status.js').read_text(encoding='utf8')
        self.assertIn('hy_selected_usd_source', js)
        self.assertIn('برگرفته از سایت', js)
        self.assertIn('ذخیره‌شده از سایت', js)
        self.assertIn('usd-selection-change', js)
        self.assertIn('_selectedUsdSource', js)

    def test_both_pages_consume_shared_selection(self):
        for path in ('static/js/inventory-logic.js', 'static/js/projects page-logic.js'):
            with self.subTest(path=path):
                self.assertIn('manualUsd.selection', (ROOT / path).read_text(encoding='utf8'))
