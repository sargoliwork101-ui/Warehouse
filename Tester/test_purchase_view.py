from pathlib import Path
import unittest
ROOT = Path(__file__).resolve().parent.parent

class PurchaseViewTest(unittest.TestCase):
    def test_popup_has_purchase_fields_and_print_action(self):
        bom = (ROOT / 'static/js/projects page-bom.js').read_text(encoding='utf8')
        logic = (ROOT / 'static/js/projects page-logic.js').read_text(encoding='utf8')
        self.assertIn('تعداد نهایی', bom)
        self.assertIn('۱۰٪', bom)
        self.assertIn('چاپ لیست خرید', bom)
        self.assertIn('handlePrintShortages', logic)
        self.assertIn('checkedAt', logic)
