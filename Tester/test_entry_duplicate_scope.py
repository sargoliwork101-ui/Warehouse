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

    def test_technical_cells_must_be_equal_before_any_warning(self):
        block = _duplicates_block()
        self.assertIn('sameTechnicalSpec', block,
                      'هشدار «مشابه» فقط با یکسان‌بودن همهٔ سلول‌های فنی معنا دارد')
        for token in ('formData.watt', 'p.watt', 'formData.tol', 'p.tolerance',
                      'formData.tech', 'p.tech', 'formData.location', 'p.storage_location'):
            self.assertIn(token, block, f'مقایسهٔ سلول فنی ({token}) باید در همین بلوک باشد')
        self.assertNotIn('hasDifference', block,
                         'منطق قبلی (هر تفاوت = هشدار) باید حذف شود؛ تفاوت فنی یعنی قطعهٔ دیگر')

    def test_warning_requires_notes_difference_only(self):
        block = _duplicates_block()
        self.assertIn('notesDiffer', block,
                      'بدون تفاوت در توضیحات/فیلدهای تکمیلی هیچ پرسشی لازم نیست (ادغام بی‌صدا)')
        for token in ('formData.part_description', 'p.part_description', 'list5', 'list10'):
            self.assertIn(token, block, f'تفاوت توضیحات/فیلد تکمیلی ({token}) باید دیده شود')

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
        self.assertIn('showDuplicateWarning', page,
                      'نوار هشدار باید بعد از تأیید کاربر پنهان شود')
        self.assertNotIn('{duplicates.length > 0 && !formData.id && (', page,
                         'شرط قدیمی هشدار (بدون توجه به تأیید کاربر) باید برداشته شود')
        self.assertIn('showDuplicateWarning', _duplicates_helper_source())

    def test_compiled_bundle_carries_new_rules(self):
        self.assertTrue(COMPILED_LOGIC.is_file(), 'خروجی کامپایل entry/logic.js باید موجود باشد')
        self.assertIn('sameTechnicalSpec', _read(COMPILED_LOGIC))
        self.assertIn('showDuplicateWarning', _read(COMPILED_LOGIC))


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
