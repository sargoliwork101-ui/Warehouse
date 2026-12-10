"""The offline USD warning must remain visible without blocking content."""
import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class UsdWarningStyleTest(unittest.TestCase):
    def test_warning_has_visible_inset_edges_and_reduced_motion(self):
        with open(os.path.join(ROOT, 'static/js/inventory-styles.css'), encoding='utf-8') as f:
            css = f.read()
        self.assertIn('box-shadow: inset', css)
        self.assertIn('@media (prefers-reduced-motion: reduce)', css)
        self.assertIn('animation: none', css)
        self.assertIn('usd-warning-pulse', css)
