# -*- coding: utf-8 -*-
"""
@file  Tester/test_license_ui.py
@brief قفل رابط کاربری لایسنس (۰.۱۶۹): دروازهٔ فعال‌سازی پیش از ورود، قفل ماژول‌ها،
       جعبهٔ بازنشانی رمز مدیر اصلی و رندر واقعی کامپوننت‌ها در jsdom.
"""
import os
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LICENSE_JSX = ROOT / 'static' / 'js' / 'core' / 'license.jsx'
LICENSE_COMPILED = ROOT / 'static' / 'compiled' / 'core' / 'license.js'
MAIN_APP = ROOT / 'static' / 'js' / 'core' / 'main-application.js'
MAIN_SHELL = ROOT / 'static' / 'js' / 'core' / 'main-shell.js'
DASHBOARD = ROOT / 'static' / 'js' / 'core' / 'dashboard.js'
CORE_UTILS = ROOT / 'static' / 'js' / 'core' / 'core-utils.js'
INDEX = ROOT / 'index.html'


def _read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


class LicenseUiStructureTest(unittest.TestCase):
    def test_license_components_exist_and_are_loaded_first(self):
        self.assertTrue(LICENSE_JSX.exists(), 'license.jsx باید در core باشد')
        source = _read(LICENSE_JSX)
        for token in (
            'LicenseGate', 'ModuleLockedPage', 'LicenseResetBox', 'LicenseActivateBox',
            'LicenseAccountModal', 'حساب و لایسنس من', 'حساب کاربری',
            'window.LicenseGate', 'window.ModuleLockedPage', 'window.LicenseResetBox',
            'status.hardwareId', 'CLIC1', 'HAYAR1', 'کد شناسایی سیستم شما', 'فعال‌سازی لایسنس',
            'رمز عبور مدیر اصلی را فراموش کرده‌ام', '/license/status', '/license/activate',
            '/license/reset-admin-password',
        ):
            self.assertIn(token, source, f'license.jsx باید «{token}» را داشته باشد')
        index = _read(INDEX)
        self.assertIn('/static/js/core/license.jsx', index, 'license.jsx باید در index.html لود شود')
        self.assertLess(index.index('/static/js/core/license.jsx'),
                        index.index('/static/js/core/main-application.js'),
                        'license.jsx باید قبل از main-application لود شود')

    def test_compiled_output_is_fresh_enough(self):
        self.assertTrue(LICENSE_COMPILED.exists(), 'خروجی کامپایل license.js باید موجود باشد (بیلد JSX)')
        compiled = _read(LICENSE_COMPILED)
        self.assertIn('LicenseGate', compiled)
        self.assertIn('ModuleLockedPage', compiled)

    def test_main_application_wires_gate_and_module_locks(self):
        source = _read(MAIN_APP)
        for token in (
            'licenseStatus', 'refreshLicenseStatus', 'hasLicenseModule',
            '__onLicenseRequired', 'window.LicenseGate', 'window.ModuleLockedPage',
            'moduleKey="entry"', 'moduleKey="withdraw"', 'moduleKey="inventory"', 'moduleKey="projects"',
            'moduleKey="server"',
            'licenseModules',
            'LicenseAccountModal', 'حساب و لایسنس من', 'showAccountModal',
        ):
            self.assertIn(token, source, f'main-application باید «{token}» را سیم‌کشی کند')
        # برچسب فارسی بستهٔ تنظیمات سرور باید در کامپوننت‌های لایسنس باشد (۰.۱۷۱)
        self.assertIn('تنظیمات سرور', _read(LICENSE_JSX))
    def test_login_page_has_reset_box_and_dashboard_hides_locked_cards(self):
        self.assertIn('window.LicenseResetBox', _read(MAIN_SHELL),
                      'جعبهٔ بازنشانی رمز باید زیر فرم ورود باشد')
        dashboard = _read(DASHBOARD)
        self.assertIn('licenseModules', dashboard)
        self.assertIn("['entry', 'withdraw', 'inventory', 'projects']", dashboard)
        core_utils = _read(CORE_UTILS)
        self.assertIn('__onLicenseRequired', core_utils)
        self.assertIn('MODULE_', core_utils)


class AccountModalWidthTest(unittest.TestCase):
    """۰.۱۷۷ — عرض مودال «حساب و لایسنس من» باید ۷۰ درصد عرض صفحه باشد.

    درخواست صاحب پروژه: این صفحه به‌جای عرض باریک قبلی (`max-w-md`)، ۷۰٪ عرض صفحه را بگیرد.
    روی نمایشگرهای باریک (زیر md) ۷۰vw خوانا نیست، پس همان‌جا ۹۲vw می‌ماند؛ اسکرول عمودی و
    سقف ارتفاع قبلی هم حفظ می‌شود تا محتوای بلند صفحه را نشکند.
    """

    def _account_modal_block(self) -> str:
        source = _read(LICENSE_JSX)
        start = source.index('const LicenseAccountModal')
        end = source.index('window.LicenseAccountModal =')
        return source[start:end]

    def test_modal_is_70_percent_of_page_width_on_desktop(self):
        block = self._account_modal_block()
        self.assertIn('md:w-[70vw]', block,
                      'مودال حساب و لایسنس باید روی دسکتاپ ۷۰ درصد عرض صفحه باشد')
        self.assertNotIn('max-w-md', block,
                         'سقف عرض باریک قبلی (max-w-md) باید از این مودال برداشته شود')

    def test_modal_keeps_mobile_fallback_and_scroll(self):
        block = self._account_modal_block()
        self.assertIn('w-[92vw]', block, 'روی نمایشگر باریک باید ۹۲vw بماند تا خوانا باشد')
        self.assertIn('max-h-[92vh]', block, 'سقف ارتفاع قبلی باید حفظ شود')
        self.assertIn('overflow-y-auto', block, 'اسکرول عمودی محتوای بلند باید حفظ شود')

    def test_compiled_output_carries_the_new_width(self):
        self.assertTrue(LICENSE_COMPILED.exists(), 'خروجی کامپایل license.js باید موجود باشد')
        self.assertIn('md:w-[70vw]', _read(LICENSE_COMPILED),
                      'خروجی precompiled هم باید عرض تازه را داشته باشد (node installer/build_jsx.js)')

    def test_modal_is_two_columns_on_desktop_and_one_column_on_narrow(self):
        """چیدمان دوستونی: در سورس، دو ستون مشخص با بخش‌های درست (۰.۱۷۸)."""
        block = self._account_modal_block()
        self.assertIn('md:grid-cols-2', block,
                      'بخش‌های مودال باید روی نمایشگر پهن دوستونی چیده شوند')
        self.assertIn('grid-cols-1', block,
                      'روی نمایشگر باریک باید تک‌ستونی بماند')
        self.assertEqual(block.count('data-account-column='), 2,
                         'مودال باید دقیقاً دو ستون مشخص داشته باشد')
        info_index = block.index('data-account-column="info"')
        purchase_index = block.index('data-account-column="purchase"')
        self.assertLess(info_index, purchase_index,
                        'ستون حساب کاربری باید اول (سمت راست در RTL) باشد')
        # بخش‌ها باید داخل ستون درست خودشان باشند
        self.assertLess(info_index, block.index('حساب کاربری'))
        self.assertLess(info_index, block.index('وضعیت لایسنس'))
        self.assertLess(purchase_index, block.index('خرید یا تمدید لایسنس'))
        self.assertLess(purchase_index, block.index('<LicenseActivateBox'))
        self.assertLess(block.index('<LicenseActivateBox'), block.index('<LicenseContactLines'))

    def test_modal_layout_measured_in_real_chromium(self):
        """اندازه‌گیری واقعی با Chromium: عرض ۷۰٪/۹۲٪ و چیدمان دوستونی/تک‌ستونی (قانون ۱۵)."""
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional real Chromium test')
        if shutil.which('node') is None or not (ROOT / 'node_modules' / 'puppeteer-core').is_dir():
            self.skipTest('puppeteer-core نصب نیست (npm install --no-save puppeteer-core @sparticuz/chromium)')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_account_modal_layout.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=180,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('ui_account_modal_layout OK', proc.stdout)


class LicenseGateWidthTest(unittest.TestCase):
    """۰.۱۸۱ — دروازهٔ فعال‌سازی لایسنس (اولین صفحهٔ برنامه) هم مثل مودال «حساب و لایسنس من»:

    عرض ۷۰٪ روی نمایشگر پهن و ۹۲٪ روی باریک، و چیدمان دوستونی از `md` به بالا.
    درخواست صاحب پروژه: «این چرا هنوز یک ستون‌ست و ۷۰ درصد عرض برنامه نیست؟» →
    «درستش کن و مشابه بقیه قسمت‌ها کن».
    """

    def _gate_block(self) -> str:
        source = _read(LICENSE_JSX)
        start = source.index('const LicenseGate =')
        end = source.index('const ModuleLockedPage =')
        return source[start:end]

    def test_gate_is_70_percent_of_page_width_on_desktop(self):
        block = self._gate_block()
        self.assertIn('md:w-[70vw]', block,
                      'دروازهٔ لایسنس باید روی دسکتاپ ۷۰ درصد عرض صفحه باشد (مثل مودال حساب)')
        self.assertNotIn('max-w-md', block,
                         'سقف عرض باریک قبلی (max-w-md) باید از دروازه برداشته شود')

    def test_gate_keeps_mobile_fallback_and_scroll(self):
        block = self._gate_block()
        self.assertIn('w-[92vw]', block, 'روی نمایشگر باریک باید ۹۲vw بماند تا خوانا باشد')
        self.assertIn('max-h-[92vh]', block, 'سقف ارتفاع باید حفظ شود تا محتوای بلند صفحه را نشکند')
        self.assertIn('overflow-y-auto', block, 'اسکرول عمودی محتوای بلند باید حفظ شود')

    def test_gate_is_two_columns_on_desktop(self):
        block = self._gate_block()
        self.assertIn('grid-cols-1 md:grid-cols-2', block,
                      'بخش‌های دروازه باید روی نمایشگر پهن دوستونی و روی باریک تک‌ستونی باشند')
        self.assertEqual(block.count('data-gate-column='), 2,
                         'دروازه باید دقیقاً دو ستون مشخص داشته باشد')
        info_index = block.index('data-gate-column="info"')
        activation_index = block.index('data-gate-column="activation"')
        self.assertLess(info_index, activation_index,
                        'ستون وضعیت/مهلت باید اول (سمت راست در RTL) باشد')
        self.assertLess(info_index, block.index('مهلت استفادهٔ آزمایشی'))
        self.assertLess(activation_index, block.index('<LicenseActivateBox'))
        self.assertLess(block.index('<LicenseActivateBox'), block.index('<LicenseContactLines'))

    def test_compiled_gate_carries_new_layout(self):
        self.assertTrue(LICENSE_COMPILED.exists(), 'خروجی کامپایل license.js باید موجود باشد')
        compiled = _read(LICENSE_COMPILED)
        self.assertIn('data-gate-column', compiled,
                      'خروجی precompiled هم باید دو ستون دروازه را داشته باشد (node installer/build_jsx.js)')
        self.assertIn('md:w-[70vw]', compiled, 'خروجی precompiled هم باید عرض ۷۰٪ را داشته باشد')

    def test_gate_layout_measured_in_real_chromium(self):
        """اندازه‌گیری واقعی با Chromium: عرض ۷۰٪/۹۲٪ و دوستونی/تک‌ستونی (قانون ۱۵)."""
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1':
            self.skipTest('optional real Chromium test')
        if shutil.which('node') is None or not (ROOT / 'node_modules' / 'puppeteer-core').is_dir():
            self.skipTest('puppeteer-core نصب نیست (npm install --no-save puppeteer-core @sparticuz/chromium)')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_license_gate_layout.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=180,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('ui_license_gate_layout OK', proc.stdout)


@unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
class LicenseGateRenderTest(unittest.TestCase):
    def test_license_components_render_in_jsdom(self):
        if not (ROOT / 'node_modules' / 'jsdom').is_dir():
            self.skipTest('jsdom نصب نیست (npm install --no-save jsdom)')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_license_gate.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=120,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('ui_license_gate OK', proc.stdout)


def _activate_button_block(source: str) -> str:
    """بلوک دکمهٔ «فعال‌سازی لایسنس» در LicenseActivateBox را برمی‌گرداند."""
    # در jsx: onSubmit={handleActivate} — در خروجی Babel: onSubmit:handleActivate
    found = re.search(r'onSubmit\s*[:=]\s*\{?\s*handleActivate', source)
    assert found is not None, 'دکمهٔ فعال‌سازی (onSubmit={handleActivate}) پیدا نشد'
    start = found.start()
    # پایان بلوک: در jsx با </button> و در خروجی Babel با شروع بخش بعدی (اثر انگشت کلید)
    ends = [pos for pos in (source.find('</button>', start),
                            source.find('keyFingerprint', start)) if pos != -1]
    assert ends, 'پایان دکمهٔ فعال‌سازی پیدا نشد'
    end = min(ends)
    return source[start:end]


@unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
class LicenseActivationCrashTest(unittest.TestCase):
    """۰.۱۸۲ — صفحهٔ خالی بعد از فعال‌سازی لایسنس.

    گزارش صاحب پروژه: «وقتی لایسنس رو وارد کردم صفحه این شکلی شد و وارد نشد» (فقط با
    بستن/باز کردن دوبارهٔ برنامه درست می‌شد).
    علت: دکمهٔ فعال‌سازی، آیکون <i data-lucide="key-round"> را در حالت busy با چرخنده
    عوض می‌کرد؛ Lucide همان <i> را با <svg> جایگزین کرده بود، پس removeChild در React
    خطای «The node to be removed is not a child of this node» می‌داد و کل صفحه می‌خوابید.
    قفل: آیکون باید همیشه ساخته شود و چرخنده فقط به‌عنوان گرهٔ خواهر اضافه/حذف شود.
    """

    def test_activation_button_never_unmounts_the_lucide_icon(self):
        block = _activate_button_block(_read(LICENSE_JSX))
        self.assertIn('data-lucide="key-round"', block, 'آیکون کلید باید در دکمهٔ فعال‌سازی بماند')
        # الگوی باگ ۰.۱۸۱: آیکون داخل شاخهٔ سه‌گانه بود و در حالت busy حذف می‌شد
        self.assertNotRegex(block, r':\s*<>\s*<i data-lucide',
                            'آیکون نباید شاخهٔ سه‌گانه باشد (در حالت busy از DOM حذف می‌شود)')
        self.assertNotRegex(block, r'\?\s*<span className="w-5 h-5[^"]*animate-spin',
                            'چرخنده نباید جای آیکون را بگیرد')
        # راه‌حل: آیکون داخل پوششِ همیشه‌حاضر، فقط کلاس پوشش عوض می‌شود
        self.assertRegex(block, r'<span className=\{busy \?[^>]*>\s*<i data-lucide="key-round"',
                         'آیکون باید داخل یک span همیشه‌حاضر باشد تا React هرگز آن را برندارد')
        self.assertIn('{busy &&', block, 'چرخنده باید شرطی و کنار آیکون اضافه شود')

    def test_compiled_output_keeps_the_icon_mounted(self):
        self.assertTrue(LICENSE_COMPILED.exists(), 'خروجی کامپایل license.js باید موجود باشد')
        block = _activate_button_block(_read(LICENSE_COMPILED))
        self.assertIn('key-round', block, 'آیکون کلید باید در خروجی کامپایل هم داخل دکمه بماند')
        self.assertRegex(block, r'className:\s*busy\s*\?',
                         'خروجی کامپایل باید نسخهٔ اصلاح‌شده را داشته باشد (بیلد JSX اجرا شود)')

    def test_activation_flow_in_real_chromium(self):
        if not (ROOT / 'node_modules' / 'puppeteer-core').is_dir() \
                or not (ROOT / 'node_modules' / '@sparticuz' / 'chromium').is_dir():
            self.skipTest('puppeteer-core / Chromium آزمون نصب نیست')
        env = dict(os.environ)
        env.setdefault('LD_LIBRARY_PATH', '/tmp/al2023-libs/lib')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_license_activation_flow.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=180, env=env,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('ui_license_activation_flow OK', proc.stdout)


if __name__ == '__main__':
    unittest.main()
