# -*- coding: utf-8 -*-
"""
@file  Tester/test_themes.py
@brief ۰.۱۰۲ — سیستم چندتمی: فایل تم، سیم‌کشی در index.html و offline-assets،
       scope بودن همه قواعد CSS (ظاهر پیش‌فرض دست نمی‌خورد)، بخش تم در
       صفحه تنظیمات و رفتار theme-boot در jsdom.
@note  پیش از پیاده‌سازی نوشته شد و باید قرمز باشد.
"""
import re
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
THEME_IDS = ('violet', 'emerald', 'rose', 'amber')


class ThemesStructureTest(unittest.TestCase):
    def test_files_exist_and_are_wired(self):
        css = ROOT / 'static' / 'themes.css'
        boot = ROOT / 'static' / 'js' / 'core/theme-boot.js'
        self.assertTrue(css.is_file(), 'static/themes.css وجود ندارد')
        self.assertTrue(boot.is_file(), 'static/js/core/theme-boot.js وجود ندارد')
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.assertIn('/static/themes.css', html, 'themes.css در index.html لینک نشده')
        self.assertIn('/static/js/core/theme-boot.js', html, 'core/theme-boot.js در index.html لینک نشده')
        assets = (ROOT / 'requirements' / 'offline-assets.txt').read_text(encoding='utf-8')
        self.assertIn('static/themes.css', assets, 'themes.css در offline-assets نیست (در EXE نخواهد بود)')
        # ۰.۱۱۶: منابع خوانا دیگر به EXE نمی‌روند؛ نسخهٔ کامپایل‌شده باید باشد
        self.assertIn('static/compiled/core/theme-boot.js', assets,
                      'نسخهٔ کامپایل‌شدهٔ theme-boot در offline-assets نیست (در EXE نخواهد بود)')
        self.assertNotIn('static/js/core/theme-boot.js', assets,
                         'منبع خوانا نباید به offline-assets برود (کدِ نهایی پیدا باشد)')

    def test_every_css_rule_is_scoped_to_non_default_theme(self):
        css = (ROOT / 'static' / 'themes.css').read_text(encoding='utf-8')
        body = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
        for tid in THEME_IDS:
            self.assertIn(f'html[data-theme="{tid}"]', css, f'پالت تم {tid} تعریف نشده')
        self.assertNotIn('html[data-theme="default"]', body,
                         'تم پیش‌فرض نباید هیچ override‌ای داشته باشد')
        blocks = re.findall(r'([^{}]+)\{[^{}]*\}', body)
        self.assertGreater(len(blocks), 60, 'themes.css خیلی کوچک است؛ قواعد بازنویسی کم است')
        for selector in blocks:
            selector = selector.strip()
            if not selector:
                continue
            with self.subTest(selector=selector[:80]):
                self.assertTrue(
                    selector.startswith('html[data-theme="') or
                    selector.startswith('html[data-theme]:not([data-theme="default"])'),
                    f'selector خارج از scope تم: {selector}')
                self.assertNotIn('@media', selector)

    def test_default_look_has_no_theme_attribute_dependency(self):
        # تم پیش‌فرض = بدون attribute؛ یعنی CSS تم‌ها فقط با data-theme فعال می‌شوند
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        self.assertNotRegex(html, r'data-theme="(violet|emerald|rose|amber)"',
                            'index.html نباید تم پیش‌فرض را از قبل set کند')

    def test_settings_page_offers_theme_section(self):
        src = (ROOT / 'static' / 'js' / 'admin/server.js').read_text(encoding='utf-8')
        self.assertIn('HYTheme.list()', src, 'بخش تم در صفحه تنظیمات نیست')
        self.assertIn('HYTheme.set', src)
        self.assertIn('ظاهر برنامه', src)
        for tid in THEME_IDS:
            pass  # شناسه‌ها از list() می‌آیند؛ در theme-boot چک می‌شود

    def test_theme_boot_defines_five_themes(self):
        src = (ROOT / 'static' / 'js' / 'core/theme-boot.js').read_text(encoding='utf-8')
        self.assertIn("id: 'default'", src)
        for tid in THEME_IDS:
            self.assertIn(f"id: '{tid}'", src, f'تم {tid} در theme-boot نیست')
        self.assertIn('hy-theme', src)


class ThemeBootBehaviorTest(unittest.TestCase):
    def test_theme_boot_behavior_in_jsdom(self):
        if not (ROOT / 'node_modules' / 'jsdom').is_dir():
            self.skipTest('jsdom نصب نیست (npm install jsdom)')
        result = subprocess.run(['node', str(ROOT / 'Tester' / 'ui_theme_boot.js')],
                                cwd=str(ROOT), capture_output=True, text=True, timeout=60)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)


if __name__ == '__main__':
    unittest.main()
