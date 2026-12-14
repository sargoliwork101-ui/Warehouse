"""All number inputs have a consistent appearance without native spinner arrows."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parent.parent

class NumberSpinnerStyleTest(unittest.TestCase):
    def test_global_number_input_hides_both_browser_spinner_types(self):
        html = (ROOT / 'index.html').read_text(encoding='utf8')
        self.assertIn('input[type="number"]::-webkit-inner-spin-button', html)
        self.assertIn('input[type="number"]::-webkit-outer-spin-button', html)
        self.assertIn('-moz-appearance: textfield', html)
        self.assertIn('-webkit-appearance: none', html)
        self.assertIn('appearance: textfield', html)
        bom = (ROOT / 'static/js/projects page-bom.js').read_text(encoding='utf8')
        self.assertIn('setProductionCount(productionCount + 1)', bom)
        self.assertIn('setProductionCount(Math.max(1, productionCount - 1))', bom)
