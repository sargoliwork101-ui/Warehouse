# -*- coding: utf-8 -*-
"""
@file  Tester/test_installer_build.py
@brief ۰.۹۶ — زنجیره ساخت EXE + اینستالر آفلاین (مثل Build-All پروژه ICT Printer):
       installer/build_all.bat → build_offline.bat + build_installer.bat →
       installer/warehouse-installer.iss (Inno Setup 6) — از ۰.۱۴۹ همهٔ نصب/بیلد در installer/.
@note  پیش از ساخت نوشته شد و باید قرمز باشد.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class InstallerBuildChainTest(unittest.TestCase):
    def test_build_all_calls_both_builds(self):
        p = ROOT / 'installer' / 'build_all.bat'
        self.assertTrue(p.is_file(), 'installer/build_all.bat موجود نیست')
        text = p.read_text(encoding='utf-8', errors='replace')
        self.assertIn('build_offline.bat', text, 'build_all باید ساخت پوشه/EXE را صدا بزند')
        self.assertIn('build_installer.bat', text, 'build_all باید ساخت اینستالر را صدا بزند')
        self.assertIn('cd /d "%~dp0.."', text, 'باید به ریشه پروژه برگردد')

    def test_build_installer_finds_iscc_and_iss(self):
        p = ROOT / 'installer' / 'build_installer.bat'
        self.assertTrue(p.is_file(), 'installer/build_installer.bat موجود نیست')
        text = p.read_text(encoding='utf-8', errors='replace')
        self.assertIn('ISCC', text, 'مسیر ISCC (Inno Setup 6) جستجو نمی‌شود')
        self.assertIn('warehouse-installer.iss', text, 'اسکریپت iss صدا زده نمی‌شود')
        self.assertIn('cd /d "%~dp0.."', text)
        self.assertNotIn('password', text.lower(), 'نباید رمز در اسکریپت باشد')

    def test_inno_script_exists_and_packages_exe(self):
        p = ROOT / 'installer' / 'warehouse-installer.iss'
        self.assertTrue(p.is_file(), 'installer/warehouse-installer.iss موجود نیست')
        text = p.read_text(encoding='utf-8', errors='replace')
        self.assertIn('OutputBaseFilename=HY-Warehouse-Setup-', text)
        # خروجی باید در release\ ریشه پروژه بیاید (نه Output پیش‌فرض کنار iss)
        self.assertIn('OutputDir=..\\release', text)
        self.assertIn('HY-Warehouse.exe', text, 'باید exe ساخته‌شده را نصب کند')
        self.assertIn('{#SourceDir}', text, 'پوشه ساخت build_offline باید ورودی باشد')
        self.assertIn('ArchitecturesAllowed=x64', text)
        self.assertIn('PrivilegesRequired=lowest', text, 'بدون نیاز به ادمین نصب شود')
        self.assertNotIn('password', text.lower(), 'نباید رمز در iss باشد')
        # نصب کاملاً آفلاین روی سیستم خام: Runtime همراه باید بی‌صدا و فقط در صورت نبودن نصب شود (الگوی رسمی مایکروسافت)
        self.assertIn('MicrosoftEdgeWebView2RuntimeInstallerX64.exe', text)
        self.assertIn('/silent /install', text)
        self.assertIn('IsWebView2Installed', text)
        self.assertIn('{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', text)
        m = re.search(r'AppId=\{\{([0-9a-f-]{36})\}', text)
        self.assertIsNotNone(m, 'AppId باید GUID ثابت باشد تا ارتقا جایگزین نصب قبلی شود')

    def test_iss_exe_name_matches_pyinstaller_output(self):
        offline = (ROOT / 'offline_setup.py').read_text(encoding='utf-8')
        self.assertIn("'--name', 'HY-Warehouse'", offline,
                      'نام exe در offline_setup باید HY-Warehouse باشد')
        iss = (ROOT / 'installer' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        self.assertIn('HY-Warehouse.exe', iss)

    def test_uninstaller_is_explicit_and_asks_about_user_data(self):
        iss = (ROOT / 'installer' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        self.assertIn('Uninstallable=yes', iss, 'حذف‌کننده باید صریحاً فعال باشد')
        self.assertIn('CloseApplications=yes', iss, 'برنامهٔ در حال اجرا هنگام حذف/ارتقا باید بسته شود')
        self.assertIn('{uninstallexe}', iss, 'میانبر حذف برنامه باید در منوی شروع ساخته شود')
        self.assertIn('CurUninstallStepChanged', iss, 'پرسش حذف داده‌ها هنگام حذف باید در کد باشد')
        self.assertIn('usPostUninstall', iss)
        self.assertIn('DelTree', iss, 'حذف داده‌ها (در صورت تأیید) با DelTree انجام می‌شود')
        for token in ('backups', 'uploads', 'server_config.secure.json', 'local_mysql.json', 'HY-Warehouse'):
            self.assertIn(token, iss, f'مسیر دادهٔ جاافتاده در کد حذف: {token}')

    def test_update_only_package_skips_bundled_mysql_and_webview2(self):
        iss = (ROOT / 'installer' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        self.assertIn('#ifdef UpdateOnly', iss, 'اسکریپت باید حالت آپدیت-only داشته باشد')
        self.assertIn('HY-Warehouse-Update-', iss, 'خروجی آپدیت باید نام جدا داشته باشد')
        self.assertIn('Excludes:', iss, 'آپدیت نباید MySQL و WebView2 همراه را دوباره نصب کند')
        self.assertIn('\\mysql\\*', iss)
        self.assertIn('\\webview2\\*', iss)
        self.assertIn('InitializeSetup', iss, 'آپدیت روی سیستم بدون نصب قبلی باید متوقف شود')
        bat = ROOT / 'installer' / 'build_update.bat'
        self.assertTrue(bat.is_file(), 'installer/build_update.bat موجود نیست')
        text = bat.read_text(encoding='utf-8', errors='replace')
        self.assertIn('/DUpdateOnly=1', text)
        self.assertIn('ISCC', text)
        self.assertIn('warehouse-installer.iss', text)
        self.assertIn('cd /d "%~dp0.."', text)
        self.assertNotIn('password', text.lower(), 'نباید رمز در اسکریپت باشد')

    def test_build_logger_records_stderr_and_always_writes_step_footer(self):
        logger = (ROOT / 'installer' / 'build_log.ps1').read_text(encoding='utf-8')
        self.assertIn("$ErrorActionPreference = 'Continue'", logger,
                      'stderr برنامهٔ فرزند نباید اجرای ثبت‌کننده را متوقف کند')
        self.assertIn('finally', logger, 'پایان مرحله باید حتی پس از خطای logger ثبت شود')
        self.assertIn('[LOGGER ERROR]', logger, 'خطای خود logger هم باید قابل‌مشاهده باشد')
        self.assertIn('END exit={1}', logger, 'هر مرحله باید کد خروج نهایی داشته باشد')

    def test_uninstall_display_icon_is_declared_once(self):
        iss = (ROOT / 'installer' / 'warehouse-installer.iss').read_text(encoding='utf-8')
        directives = re.findall(r'(?im)^\s*UninstallDisplayIcon\s*=\s*(.+?)\s*$', iss)
        self.assertEqual(
            directives,
            [r'{app}\HY-Warehouse.exe'],
            'UninstallDisplayIcon باید فقط یک بار و به exe نصب‌شده اشاره کند',
        )

    def test_build_all_recreates_and_streams_full_log(self):
        bat = (ROOT / 'installer' / 'build_all.bat').read_text(encoding='utf-8')
        logger_path = ROOT / 'installer' / 'build_log.ps1'
        self.assertTrue(logger_path.is_file(), 'ثبت‌کنندهٔ لاگ ساخت وجود ندارد')
        logger = logger_path.read_text(encoding='utf-8')
        self.assertIn('set "WAREHOUSE_BUILD_LOG=%~dp0build_all.log"', bat)
        self.assertIn('>"%WAREHOUSE_BUILD_LOG%"', bat, 'هر اجرا باید لاگ قبلی را پاک کند')
        self.assertIn('-Mode Start', bat)
        self.assertIn('-Mode Finish', bat)
        self.assertIn('-Mode Run', bat)
        self.assertIn('set "WAREHOUSE_BUILD_ALL=1"', bat)
        self.assertIn('if defined WAREHOUSE_BUILD_NO_TEE goto :run_step_file_only', bat)
        self.assertIn('call "%WAREHOUSE_BUILD_SCRIPT%" >>"%WAREHOUSE_BUILD_LOG%" 2>&1', bat)
        self.assertIn('build_offline.bat', bat)
        self.assertIn('build_installer.bat', bat)
        self.assertIn('Tee-Object', logger, 'خروجی باید هم‌زمان روی صفحه و در لاگ ثبت شود')
        self.assertIn('2>&1', logger, 'خطاهای stderr هم باید وارد لاگ شوند')
        self.assertIn('Stopwatch', logger, 'مدت هر مرحله باید ثبت شود')
        self.assertIn('Environment variables are not dumped', logger,
                      'متغیرهای محیطی ممکن است رمز داشته باشند')
        self.assertIn('exit $code', logger, 'کد خطای build باید به فایل bat برگردد')
        start = re.search(r"(?s)'Start'\s*\{(.*?)'Run'\s*\{", logger)
        self.assertIsNotNone(start, 'حالت شروع لاگ پیدا نشد')
        self.assertRegex(start.group(1), r'Tee-Object\s+-FilePath\s+\$script:LogPath(?!\s+-Append)')
        for name in ('build_offline.bat', 'build_installer.bat'):
            child = (ROOT / 'installer' / name).read_text(encoding='utf-8')
            self.assertIn('if not defined WAREHOUSE_BUILD_ALL pause', child)
        self.assertIn('*.log', (ROOT / '.gitignore').read_text(encoding='utf-8'))

    def test_build_logger_unwraps_native_stderr_and_colors_semantically(self):
        logger = (ROOT / 'installer' / 'build_log.ps1').read_text(encoding='utf-8')
        # خطاهای کاذب قرمز PowerShell 5.1 برای stderr عادی (مثل INFO های PyInstaller) نباید رخ دهند
        self.assertIn('System.Management.Automation.ErrorRecord', logger,
                      'باید ErrorRecord ناشی از 2>&1 در PowerShell 5.1 به متن خام تبدیل شود')
        self.assertIn('function Get-BuildLineColor', logger,
                      'منطق رنگ‌بندی باید در یک تابع واحد و بدون تکرار باشد')
        self.assertIn('function Write-BuildLine', logger,
                      'ثبت لاگ و چاپ رنگی باید از یک تابع مشترک انجام شود')
        self.assertIn('function ConvertTo-PlainLine', logger,
                      'تبدیل خروجی نیتیو به متن ساده باید متمرکز باشد')
        self.assertIn('-ForegroundColor', logger,
                      'خروجی کنسول باید با رنگ معنایی چاپ شود')
        for color in ('Green', 'DarkGreen', 'Cyan', 'Yellow', 'Red'):
            self.assertIn(f"'{color}'", logger, f'رنگ {color} در پالت build_log.ps1 تعریف نشده')
        # بررسی برچسب INFO قبل از warning/error در خود تابع Get-BuildLineColor تا خطوطی مثل Warnings written یا client_error زرد/قرمز نشوند
        classifier_match = re.search(r'(?s)function Get-BuildLineColor\s*\{(.*?)\n\}', logger)
        self.assertIsNotNone(classifier_match, 'بدنه تابع Get-BuildLineColor پیدا نشد')
        classifier = classifier_match.group(1)
        idx_info = classifier.find(r'^\s*\d+\s+INFO:')
        idx_warn = classifier.find(r'\[WARNING\]')
        idx_err = classifier.find(r'\[ERROR\]')
        self.assertGreater(idx_info, -1, 'الگوی خطوط INFO در PyInstaller پیدا نشد')
        self.assertGreater(idx_warn, idx_info, 'بررسی INFO باید پیش از هشدار باشد')
        self.assertGreater(idx_err, idx_info, 'بررسی INFO باید پیش از خطا باشد')
        # نباید کاراکتر کنترل ANSI وارد فایل لاگ یا اسکریپت شود
        self.assertNotIn('\x1b', logger, 'کد خام ANSI نباید در build_log.ps1 باشد')
        # حفظ سازگاری انکودینگ بین Tee-Object در Start و نوشتن خطوط در Run/Finish
        self.assertIn('Get-LogEncoding', logger,
                      'باید انکودینگ فایل لاگ از روی BOM تشخیص داده شود تا متن فارسی خراب نشود')
        # در build_log.ps1 هیچ خطوط خروجی مستقیمی از node/py/python نباید بدون unwrap به Tee-Object بروند
        self.assertNotRegex(
            logger,
            r'&\s+\$(?:node|py|python)\.Source[^\r\n]*2>&1\s*\|\s*Tee-Object',
            'خروجی node/py/python هم باید از ConvertTo-PlainLine عبور کند تا NativeCommandError تولید نشود',
        )
        # بررسی متوازن بودن آکولاد و پرانتز
        self.assertEqual(logger.count('{'), logger.count('}'), 'تعداد آکولادهای build_log.ps1 متوازن نیست')
        self.assertEqual(logger.count('('), logger.count(')'), 'تعداد پرانتزهای build_log.ps1 متوازن نیست')

    def test_build_all_avoids_duplicate_plain_banners_when_color_logger_active(self):
        bat = (ROOT / 'installer' / 'build_all.bat').read_text(encoding='utf-8')
        logger = (ROOT / 'installer' / 'build_log.ps1').read_text(encoding='utf-8')
        self.assertIn('if defined WAREHOUSE_BUILD_NO_TEE echo Build EXE and offline installer', bat)
        self.assertIn('if defined WAREHOUSE_BUILD_NO_TEE echo Step 1 of 2:', bat)
        self.assertIn('if defined WAREHOUSE_BUILD_NO_TEE echo Step 2 of 2:', bat)
        self.assertIn('Done: release\\HY-Warehouse-Setup-*.exe', logger)
        self.assertIn('Build failed with exit code', logger)
        # بدون کد ANSI خام در فایل bat
        self.assertNotIn('\x1b', bat, 'کد خام ANSI نباید در build_all.bat باشد')


if __name__ == '__main__':
    unittest.main()
