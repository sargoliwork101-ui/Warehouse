# -*- coding: utf-8 -*-
"""
@file  Tester/test_entry_duplicate_scope.py
@brief ۰.۱۷۹ — دامنهٔ هشدار «قطعهٔ مشابه»: تفاوت فنی = قطعهٔ جدا بدون پرسش،
       تفاوت فقط در توضیحات = یک‌بار پرسش (و تکرارنشدن پرسش بعد از تأیید).

قاعدهٔ تأییدشدهٔ صاحب پروژه: «تفاوت فنی = قطعهٔ جدید، بدون سؤال؛ تفاوت فقط در توضیحات = یک سؤال.»
"""
import os
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOGIC = ROOT / 'static' / 'js' / 'entry' / 'logic.js'
PAGE = ROOT / 'static' / 'js' / 'entry' / 'page.jsx'
COMPILED_LOGIC = ROOT / 'static' / 'compiled' / 'entry' / 'logic.js'
COMPILED_PARTS = ROOT / 'static' / 'compiled' / 'entry' / 'parts.js'
UI_SCRIPT = ROOT / 'Tester' / 'ui_entry_duplicate_scope.js'


def _read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


def _duplicates_block() -> str:
    logic = _read(LOGIC)
    start = logic.index('const duplicates = useMemo')
    end = logic.index('// --- مدیریت شرط‌های جستجو ---', start)
    return logic[start:end]


def _submit_block() -> str:
    logic = _read(LOGIC)
    start = logic.index('const handleSubmit')
    end = logic.index('const resetForm', start)
    return logic[start:end]


class DuplicateScopeStructureTest(unittest.TestCase):
    """قفل‌های ساختاری قاعدهٔ تازه (قانون ۲: تست اول، بعد تغییر)."""

    def test_technical_equality_is_decided_by_exact_server_search(self):
        """۰.۱۸۰: برابری دقیق خانه‌های فنی در سرور (بدون LIKE و بدون سقف ۵۰) تعیین می‌شود."""
        logic = _read(LOGIC)
        self.assertIn('exact=${encodeURIComponent(mergeSpecKey)}', logic,
                      'فرم باید فهرست کاندیدها را با پارامتر exact از سرور بگیرد')
        for token in ("put('watt', formData.watt)", "put('tolerance', formData.tol)",
                      "put('package', formData.pkg)", "put('tech', formData.tech)",
                      "put('storage_location', formData.location)"):
            self.assertIn(token, logic, f'خانهٔ فنی ({token}) باید در شرط دقیق بیاید')
        self.assertNotIn('sameTechnicalSpec', logic,
                         '۰.۱۸۰: مقایسهٔ دستی مرورگری جای خود را به جستجوی دقیق سرور داد')
        self.assertNotIn('/limit=50&', logic, 'سقف ۵۰ همنام قبلی باید کنار برود')
        self.assertIn('MERGE_DEBOUNCE_MS', logic, 'تایپ نباید برای هر نویسه یک پرس‌وجو بسازد')

    def test_warning_requires_notes_difference_only(self):
        block = _duplicates_block()
        self.assertIn('mergeRowReady', block,
                      'کاندید فقط با پر بودن خانه‌های پرشدهٔ قطعهٔ موجود، «مشابه» حساب می‌شود')
        self.assertIn('mergeNotesDiffer', block,
                      'بدون تفاوت در توضیحات/فیلدهای تکمیلی هیچ پرسشی لازم نیست (ادغام بی‌صدا)')
        self.assertNotIn('hasDifference', block,
                         'منطق قبلی (هر تفاوت = هشدار) باید حذف شود؛ تفاوت فنی یعنی قطعهٔ دیگر')

    def test_submit_asks_once_and_explains_identical_specs(self):
        submit = _submit_block()
        self.assertIn('dialog.ask', submit)
        self.assertIn('allowDuplicateNewPart', submit,
                      'بعد از یک‌بار تأیید، ذخیرهٔ بعدی نباید دوباره بپرسد')
        self.assertIn('duplicates.length > 0', submit)
        self.assertIn('!formData.id', submit, 'پرسش فقط برای ثبت قطعهٔ جدید است، نه ویرایش')
        self.assertIn('یکسان', submit)
        self.assertIn('توضیحات', submit,
                      'متن پرسش باید بگوید فقط توضیحات/فیلدهای تکمیلی متفاوت است')
        self.assertLess(submit.index('dialog.ask'), submit.index('setShowSummary(true)'))
        self.assertIn('force_new_part', _read(LOGIC),
                      'تأیید کاربر باید به سرور برسد تا قطعه با کد تازه ثبت شود')

    def test_banner_hides_after_confirmation(self):
        page = _read(PAGE)
        self.assertIn('showMergeSuggestions', page,
                      'کارت پیشنهاد ادغام باید از روی فهرست زندهٔ سرور رندر شود')
        self.assertIn('<window.MergeSuggestions', page,
                      'کارت پیشنهاد ادغام باید کامپوننت مستقل entry/parts.js باشد')
        self.assertNotIn('{duplicates.length > 0 && !formData.id && (', page,
                         'شرط قدیمی هشدار (بدون توجه به تأیید کاربر) باید برداشته شود')
        self.assertIn('showDuplicateWarning', _duplicates_helper_source(),
                      'نوار/پرسش باید بعد از تأیید کاربر پنهان شود')
        self.assertIn('showDuplicateWarning', page,
                      'پرسش هنگام ذخیره باید همان قاعدهٔ «یک‌بار پرسیدن» را نگه دارد')

    def test_compiled_bundle_carries_new_rules(self):
        self.assertTrue(COMPILED_LOGIC.is_file(), 'خروجی کامپایل entry/logic.js باید موجود باشد')
        self.assertIn('mergeCandidates', _read(COMPILED_LOGIC),
                      'خروجی precompiled باید منطق تازهٔ پیشنهاد ادغام را داشته باشد')
        self.assertIn('showDuplicateWarning', _read(COMPILED_LOGIC))
        self.assertIn('MergeSuggestions', _read(COMPILED_PARTS),
                      'کارت پیشنهاد ادغام باید در خروجی precompiled هم باشد')


def _duplicates_helper_source() -> str:
    return _read(LOGIC)


@unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
class DuplicateScopeBrowserTest(unittest.TestCase):
    """آزمون واقعی مرورگر (jsdom) روی سرور تست: همان سناریوی «فقط ولتاژ فرق دارد»."""

    def test_voltage_difference_saves_silently_and_notes_difference_asks_once(self):
        from flask_test_server import TestServer
        if not (ROOT / 'node_modules' / 'jsdom').is_dir():
            self.skipTest('jsdom نصب نیست (npm install --no-save jsdom)')
        server = TestServer().start()
        try:
            server.db.raw.execute("INSERT INTO contacts(name) VALUES (?)", ('فروشنده تست',))
            server.db.commit()
            proc = subprocess.run(
                ['node', str(UI_SCRIPT), server.url],
                cwd=str(ROOT), capture_output=True, text=True, timeout=180,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
            self.assertIn('ui_entry_duplicate_scope OK', proc.stdout)
        finally:
            server.stop()


if __name__ == '__main__':
    unittest.main()
