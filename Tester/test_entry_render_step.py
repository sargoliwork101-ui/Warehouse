# -*- coding: utf-8 -*-
"""
@file  Tester/test_entry_render_step.py
@brief ۰.۲.۰۶ — ساخت تدریجی فهرست «ورود قطعه» (گزینهٔ «ب» صاحب پروژه: اول ۲۰ ردیف، بقیه با اسکرول).

ریشهٔ کندی: صفحهٔ ورود قطعه همهٔ ۱۰۰ ردیفِ گرفته‌شده را یک‌جا می‌ساخت؛ هر ردیف حدود ۴۰ تکهٔ
ریز دارد، پس در یک لحظه حدود ۴۱ هزار قطعهٔ صفحه ساخته می‌شد و باز شدن صفحه ۳.۵ ثانیه طول می‌کشید.
این تست قفل می‌کند که:
  ۱) صفحه با ۲۰ ردیف باز شود و درخواست سرور همان ۱۰۰تایی بماند،
  ۲) دکمهٔ «نمایش ۲۰ مورد بعدی» فقط در مرورگر ردیف بسازد و به سرور دست نزند،
  ۳) تا وقتی همهٔ ردیف‌های گرفته‌شده ساخته نشده‌اند درخواست تازه نرود،
  ۴) بعد از آن، اسکرول صفحهٔ بعدی را با keyset cursor بگیرد،
  ۵) شمارندهٔ پایین فهرست تعداد ساخته‌شده را بگوید و تغییر فیلتر شمارنده را به گام اول برگرداند.
"""
import os
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
PAGE = ROOT / 'static' / 'js' / 'entry' / 'page.jsx'
LOGIC = ROOT / 'static' / 'js' / 'entry' / 'logic.js'
COMPILED = ROOT / 'static' / 'compiled' / 'entry' / 'page.js'


def _read(path):
    return path.read_text(encoding='utf-8')


class EntryRenderStepSourceTest(unittest.TestCase):
    def test_render_step_is_twenty_and_server_page_stays_hundred(self):
        logic = _read(LOGIC)
        self.assertIn('ENTRY_PAGE_RENDER_STEP = 20', logic,
                      'گام ساخت ردیف‌ها باید ۲۰ باشد')
        self.assertIn('ENTRY_PAGE_BATCH_SIZE = 100', logic,
                      'اندازهٔ هر درخواست از سرور باید همان ۱۰۰ بماند')
        self.assertIn('window.ENTRY_PAGE_RENDER_STEP', logic,
                      'گام رندر باید به صفحه داده شود')

    def test_page_slices_the_list_before_rendering(self):
        page = _read(PAGE)
        self.assertIn('renderedParts', page, 'ردیف‌ها باید از فهرست بریده‌شده ساخته شوند')
        self.assertIn('renderedParts = visibleParts.slice(0, renderLimit)', page,
                      'برش فهرست باید با شمارندهٔ رندر انجام شود')
        self.assertIn('renderedParts.map', page,
                      'رندر باید روی فهرست بریده‌شده باشد، نه کل فهرست گرفته‌شده')
        self.assertNotIn('visibleParts.map', page,
                         'کل فهرست گرفته‌شده نباید یک‌جا ساخته شود')

    def test_filter_change_resets_the_step(self):
        page = _read(PAGE)
        self.assertIn('filterSignature', page, 'تغییر فیلتر باید شناسایی شود')
        self.assertIn('setRenderLimit(renderStep)', page,
                      'با فهرست تازه، شمارندهٔ رندر باید به گام اول برگردد')

    def test_reveal_happens_before_any_new_server_request(self):
        page = _read(PAGE)
        self.assertIn('handleNeedMoreRows', page)
        reveal_at = page.index('if (renderLimit < visibleParts.length)')
        fetch_at = page.index('if (hasMoreParts) loadMoreParts();')
        self.assertLess(reveal_at, fetch_at,
                        'اول باید ردیف‌های گرفته‌شده نشان داده شوند، بعد درخواست تازه برود')

    def test_counter_reports_rendered_rows(self):
        page = _read(PAGE)
        self.assertIn('نمایش {renderedParts.length} از {filteredTotal} قطعه', page,
                      'شمارندهٔ پایین فهرست باید تعداد ساخته‌شده را بگوید')

    def test_lucide_passes_are_coalesced(self):
        utils = _read(ROOT / 'static' / 'js' / 'core' / 'core-utils.js')
        self.assertIn('lucidePassTimer', utils,
                      'نوبت ساخت آیکن‌ها باید مشترک باشد تا هر ردیف یک بار کل صفحه را پیمایش نکند')
        self.assertIn('scheduleLucideIcons', utils)
        hook = utils[utils.index('const useLucide'):]
        hook = hook[:hook.index('};') + 2]
        self.assertIn('scheduleLucideIcons()', hook, 'هوک باید از نوبت مشترک استفاده کند')
        self.assertNotIn('setTimeout(', hook, 'هوک نباید خودش تایمر جدا بسازد')

    def test_compiled_page_matches_source(self):
        compiled = _read(COMPILED)
        self.assertIn('ENTRY_PAGE_RENDER_STEP', compiled, 'فایل پیش‌کامپایل‌شده به‌روز نیست')
        self.assertIn('handleNeedMoreRows', compiled)


class EntryRenderStepBrowserTest(unittest.TestCase):
    """آزمون واقعی DOM: باز شدن سبک صفحه، نمایش ۲۰تایی و بارگذاری مرحله‌ای."""

    def test_progressive_rendering_in_real_dom(self):
        try:
            sys.path.insert(0, str(HERE))
            import test_ui_pages
            if not test_ui_pages.git_jsdom_available():
                self.skipTest('jsdom در دسترس نیست')
            from flask_test_server import TestServer
        except ImportError:
            self.skipTest('وابستگی تست رابط در دسترس نیست')

        server = TestServer(extra_parts=False).start()
        try:
            cats = [('Resistor', 'RES', '10k'), ('Capacitor', 'CAP', '100nF'), ('IC', 'ICC', 'LM358')]
            for idx in range(1, 151):
                ctype, prefix, val = cats[(idx - 1) % 3]
                server.db.raw.execute(
                    "INSERT INTO parts (val,quantity,toman_price,type,part_code,min_quantity,package) VALUES (?,?,?,?,?,?,?)",
                    (f'{val}-{idx}', 10, 1000, ctype, f'{prefix}{idx:09d}', 1, '0805'),
                )
            server.db.commit()
            proc = subprocess.run(
                ['node', str(HERE / 'ui_entry_render_step.js'), server.url, '150'],
                cwd=ROOT, capture_output=True, text=True, timeout=120,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
            self.assertIn('"renderStep":20', proc.stdout.replace(' ', ''))
        finally:
            server.stop()


if __name__ == '__main__':
    unittest.main()
