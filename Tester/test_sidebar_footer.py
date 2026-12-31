# -*- coding: utf-8 -*-
"""
@file  Tester/test_sidebar_footer.py
@brief پایین سایدبار (پایین سمت راست صفحهٔ اصلی): نشان کوتاه زمان باقی‌ماندهٔ لایسنس و
       شمارهٔ نسخهٔ واقعی برنامه (۰.۱۸۳).

درخواست صاحب پروژه (دو مورد در یک پیام):
  ۱. «اون ورژن پایین سمت راست هم هر بار که ورژن می‌دی عددشو اصلاح کن و توی قوانینت هم بنویس»
     → متن پایین سایدبار به‌جای `v1.0` ثابت، از ثابت `APP_VERSION` می‌آید و همین تستر آن را با
       هدر همهٔ فایل‌های نسخه‌دار و بج README مقایسه می‌کند؛ فراموش‌کردن آپدیت = تست قرمز.
  ۲. «نه الف بهتره، نمی‌خوام خیلی شلوغ کاری کنی»
     → در پایین سایدبار فهرست بلند بسته‌ها/tooltip حذف شده و فقط نشان کوتاه «۱۲ روز مانده» با
       رنگ زرد (۵ روز یا کمتر) و قرمز (۱ روز یا کمتر) می‌ماند که با کلیک پنجرهٔ جزئیات را باز می‌کند.
"""
import os
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAIN_APP = ROOT / 'static' / 'js' / 'core' / 'main-application.js'
MAIN_APP_COMPILED = ROOT / 'static' / 'compiled' / 'core' / 'main-application.js'
LICENSE_JSX = ROOT / 'static' / 'js' / 'core' / 'license.jsx'
LICENSE_COMPILED = ROOT / 'static' / 'compiled' / 'core' / 'license.js'
README = ROOT / 'README.md'
HISTORY = ROOT / 'docs' / 'HISTORY.md'

# فایل‌های نسخه‌دار (قانون ۱۰). هر فایل تازه‌ای که «نسخه:» دارد باید اینجا هم بیاید.
VERSIONED_FILES = (
    'warehouse_app.py',
    'server/core/config.py',
    'server/core/auth_utils.py',
    'server/core/database.py',
    'server/core/services.py',
    'server/routes/routes.py',
    'index.html',
    'installer/warehouse-installer.iss',
)


def _read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


def _app_version_from_frontend() -> str:
    found = re.search(r"const APP_VERSION = '([0-9]+\.[0-9]+\.[0-9]+)';", _read(MAIN_APP))
    assert found is not None, 'ثابت APP_VERSION در main-application.js پیدا نشد'
    return found.group(1)


class SidebarFooterRenderTest(unittest.TestCase):
    """پایین سایدبار: نشان کوتاه + رنگ هشدار + کلیک برای جزئیات."""

    def test_footer_shows_short_remaining_badge_instead_of_the_long_list(self):
        source = _read(MAIN_APP)
        self.assertIn('licenseRemaining', source, 'پایین سایدبار باید از خلاصهٔ کوتاه استفاده کند')
        self.assertIn('data-license-remaining', source, 'نشان باید قلاب تست داشته باشد')
        self.assertNotIn('licenseStatus.license.planLabel', source,
                         'برچسب بلند بسته (فهرست همهٔ ماژول‌ها) نباید در پایین سایدبار بیاید')
        # tooltip بلند قبلی نباید برگردد
        self.assertNotRegex(source, r'title=\{licenseStatus\.license',
                            'tooltip فهرست بلند باید حذف شده باشد')

    def test_badge_is_clickable_and_opens_account_modal(self):
        source = _read(MAIN_APP)
        block = source[source.index('data-license-remaining') - 400:
                       source.index('data-license-remaining') + 400]
        self.assertIn('setShowAccountModal(true)', block, 'کلیک روی نشان باید پنجرهٔ جزئیات را باز کند')

    def test_remaining_helper_defines_the_owner_thresholds(self):
        source = _read(LICENSE_JSX)
        for token in ('licenseRemainingSummary', 'LICENSE_REMAINING_TONES',
                      'text-emerald-400', 'text-amber-300', 'text-red-400',
                      'روز مانده', 'منقضی', 'دائمی'):
            self.assertIn(token, source, f'license.jsx باید «{token}» را داشته باشد')
        helper = source[source.index('const licenseRemainingSummary'):
                        source.index('const LicenseContactLines')]
        self.assertIn('days <= 5', helper, 'آستانهٔ زرد (۵ روز یا کمتر) در helper باشد')
        self.assertIn('days <= 1', helper, 'آستانهٔ قرمز (۱ روز یا کمتر) در helper باشد')
        self.assertIn('window.licenseRemainingSummary', source,
                      'helper باید روی window باشد تا سایدبار بتواند استفاده کند')

    def test_compiled_output_carries_the_badge(self):
        self.assertTrue(LICENSE_COMPILED.exists(), 'خروجی کامپایل license.js باید موجود باشد')
        self.assertTrue(MAIN_APP_COMPILED.exists(), 'خروجی کامپایل main-application.js باید موجود باشد')
        self.assertIn('licenseRemainingSummary', _read(LICENSE_COMPILED))
        self.assertIn('licenseRemaining', _read(MAIN_APP_COMPILED))

    @unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
    def test_thresholds_measured_with_real_javascript(self):
        if not (ROOT / 'node_modules' / 'jsdom').is_dir():
            self.skipTest('jsdom نصب نیست (npm install --no-save jsdom)')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_license_remaining_badge.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=120,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('ui_license_remaining_badge OK', proc.stdout)


class SidebarVersionTest(unittest.TestCase):
    """شمارهٔ نسخهٔ پایین سایدبار: عدد واقعی و هم‌خوان با همهٔ فایل‌های نسخه‌دار (قانون ۱۰)."""

    def test_footer_no_longer_hardcodes_v1_0(self):
        source = _read(MAIN_APP)
        self.assertNotIn('H&Y Warehouse v1.0', source,
                         'نسخهٔ ثابت v1.0 باید حذف شده باشد')
        self.assertIn('data-app-version', source, 'متن نسخه باید قلاب تست داشته باشد')
        self.assertIn('H&Y Warehouse v{APP_VERSION}', source,
                      'متن پایین سایدبار باید از ثابت APP_VERSION ساخته شود')

    def test_app_version_matches_every_versioned_file_and_badge(self):
        version = _app_version_from_frontend()
        self.assertRegex(version, r'^0\.\d+\.\d{2}$', 'شمارهٔ نسخه باید شکل 0.x.yy داشته باشد (۰.۲.۰۵)')
        for name in VERSIONED_FILES:
            text = _read(ROOT / name)
            self.assertIn(version, text,
                          f'«{name}» نسخهٔ {version} را ندارد (قانون ۱۰: همهٔ فایل‌های نسخه‌دار هم‌زمان)')
        self.assertIn(f'Version-{version}-blue', _read(README),
                      'بج نسخه در README باید همان عدد باشد')
        history = _read(HISTORY)
        fa = version.translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹'))
        self.assertIn(fa, history, f'HISTORY باید نسخهٔ {fa} را داشته باشد')
        self.assertIn(f'| **{fa} (جاری)**', history,
                      'ردیف «نسخهٔ جاری» در جدول HISTORY باید به‌روز شود')

    def test_rules_document_mentions_the_sidebar_version(self):
        rules = _read(ROOT / 'docs' / 'WORK_RULES.md')
        self.assertIn('پایین سایدبار', rules,
                      'قانون ۱۰ باید به‌روزرسانی نسخهٔ نمایشی پایین سایدبار را صریح بگوید')
        self.assertIn('APP_VERSION', rules,
                      'قانون ۱۰ باید نام ثابت APP_VERSION را بیاورد')
        self.assertIn('test_sidebar_footer', rules,
                      'قانون ۱۰ باید تستر قفل‌کنندهٔ نسخه را نام ببرد')


if __name__ == '__main__':
    unittest.main()
