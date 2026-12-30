"""راهنمای پاپ‌آپی (۰.۱۰۴): آیکون هدر، کلید F1، حذف تب/دکمه سایدبار، بخش‌بندی ۴گانه."""
import os
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class UserGuideTest(unittest.TestCase):
    def setUp(self):
        self.index = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.main = (ROOT / 'static/js/core/main-application.js').read_text(encoding='utf-8')
        self.guide = (ROOT / 'static/js/core/user-guide.jsx').read_text(encoding='utf-8')

    def test_guide_is_loaded_locally(self):
        self.assertTrue((ROOT / 'static/js/core/user-guide.jsx').exists(), 'فایل راهنما وجود ندارد')
        self.assertIn('/static/js/core/user-guide.jsx', self.index)

    def test_guide_content_words_are_kept(self):
        for word in ('ورود قطعه', 'برداشت', 'موجودی', 'پروژه', 'تاریخچه', 'پشتیبان', 'صفر'):
            self.assertIn(word, self.guide)

    def test_guide_covers_recent_features_with_clear_examples(self):
        """پوشش قابلیت‌های واقعی تا نسخه ۰.۱۲۰ با مثال روشن (بدون حذف متن‌های قبلی)."""
        expected_phrases = (
            'build_all.log',
            'جستجوی قطعه',
            'AND',
            'OR',
            'دریافت خودکار نرخ از اینترنت',
            'الان‌چند',
            'نرخ‌سنج',
            'مدیریت لیست‌ها و انبارها',
            'ظاهر برنامه',
            'زمردی',
            'بنفش مدرن',
            'کهربایی',
            'inventory-a5.json',
            'RES000000001',
        )
        for phrase in expected_phrases:
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, self.guide, f'راهنما درباره «{phrase}» توضیح/مثال ندارد')

    def test_guide_is_modal_not_tab(self):
        """راهنمای دیگر تب بدنه نیست؛ پاپ‌آپ است و از سایدبار حذف شده."""
        self.assertIn('UserGuideModal', self.main)
        self.assertNotIn("setActiveTab('guide')", self.main, 'دکمه تب راهنما باید از سایدبار حذف شود')
        self.assertNotIn('UserGuidePage', self.main)
        self.assertIn('role="dialog"', self.guide)
        self.assertIn('data-testid="user-guide"', self.guide)

    def test_header_icon_and_f1_exist(self):
        """آیکون کوچک هدر + کلید F1 هر دو پاپ‌آپ را باز می‌کنند."""
        self.assertIn('aria-label="راهنمای برنامه"', self.main, 'آیکون هدر راهنما نیست')
        self.assertIn("key === 'F1'", self.guide, 'کلید F1 تعریف نشده')
        self.assertIn('preventDefault', self.guide)

    def test_guide_is_sectioned_into_four_categories(self):
        """بخش‌بندی مدرن: ۴ دستهٔ ثابت."""
        for category in ('شروع و کلیات', 'انبار و قطعات', 'پروژه‌ها و چاپ', 'مدیریت سیستم'):
            self.assertIn(category, self.guide, f'دسته {category} در راهنما نیست')
        for section_id in ('start', 'entry', 'minimum', 'withdraw', 'inventory', 'projects',
                           'log', 'contacts', 'users', 'settings', 'print', 'backup'):
            self.assertIn(f"id:'{section_id}'", self.guide)

    def test_every_section_writes_for_a_human_with_numeric_example(self):
        """هر ۱۲ بخش باید به زبان انسانی و با مثال عددی (مثلاً + رقم فارسی) نوشته شده باشد.

        متن ماشینیِ قبلی بدون هیچ عدد مشخصی بود؛ قرار شد کاربر با خواندن متن
        بفهمد و مثال عددی از ریاضی خود برنامه ببیند.
        """
        import re
        section_ids = ('start', 'entry', 'minimum', 'withdraw', 'inventory', 'projects',
                       'log', 'contacts', 'users', 'settings', 'print', 'backup',
                       'altium', 'bom_import')
        for section_id in section_ids:
            part = self.guide.split(f"id:'{section_id}'", 1)[1]
            chunk = part.split(']}', 1)[0]  # بدنهٔ همان بخش (آرایهٔ paragraphs)
            self.assertIn('مثال', chunk, f'بخش {section_id} مثال ندارد')
            self.assertRegex(chunk, r'[۰-۹]',
                             f'بخش {section_id} رقم فارسی (عدد مشخص) ندارد')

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


if __name__ == '__main__':
    unittest.main()
