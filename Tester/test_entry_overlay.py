# -*- coding: utf-8 -*-
"""
@file  Tester/test_entry_overlay.py
@brief قفل منطق، ظاهر ۶ستونهٔ فعلی و رفتار صفحهٔ ورود بازشونده (Overlay) روی لیست تمام‌عرض.
@note  تست‌های ساختاری بدون مرورگر اجرا می‌شوند؛ تست تعاملی jsdom در صورت نصب‌بودن jsdom اجرا می‌شود.
"""
import re
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / 'static' / 'js' / 'entry' / 'page.jsx'
PARTS = ROOT / 'static' / 'js' / 'entry' / 'parts.js'
LOGIC = ROOT / 'static' / 'js' / 'entry' / 'logic.js'
CODE_EDITOR = ROOT / 'static' / 'js' / 'entry' / 'code-editor.js'
# در VM فقط نسخهٔ پیش‌کامپایل‌شده اجرا می‌شود (فایل منبع JSX دارد و node خالی آن را نمی‌خواند).
CODE_EDITOR_COMPILED = ROOT / 'static' / 'compiled' / 'entry' / 'code-editor.js'
SEARCH = ROOT / 'static' / 'js' / 'entry' / 'search.js'
SEARCH_PANEL = ROOT / 'static' / 'js' / 'entry' / 'search-panel.jsx'
RECEIPTS = ROOT / 'static' / 'js' / 'entry' / 'receipts.jsx'
RECEIPTS_PRINT = ROOT / 'static' / 'js' / 'entry' / 'receipts-print.js'
CSS = ROOT / 'static' / 'js' / 'entry' / 'styles.css'
GUIDE = ROOT / 'static' / 'js' / 'core' / 'user-guide.jsx'


def _read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


class EntryOverlayStructureTest(unittest.TestCase):
    """حفظ نمایش فعلی ۶ستونه (تمام‌عرض، بدون KPI) + انتقال فرم به صفحهٔ بازشونده."""

    def test_full_width_list_without_permanent_side_form_or_kpi_cards(self):
        page = _read(PAGE)
        self.assertIn('col-span-12 flex flex-col entry-list-container', page,
                      'لیست باید تمام‌عرض (col-span-12) بدون ستون ثابت کناری باشد')
        self.assertIn('glass-panel entry-list-card', page,
                      'اسکرول باید داخل کارت قطعات قرار بگیرد')
        self.assertIn('ref={listScrollRef} className="entry-list-scroll custom-scroll flex-1 min-h-0" onScroll={handleListScroll}', page,
                      'اسکرول و رویداد صفحه‌بندی باید روی scrollport داخلی کارت باشند')
        self.assertIn('entry-list-footer', page,
                      'فوتر شمارش باید پایین کارت و خارج از ناحیهٔ اسکرول بماند')
        self.assertNotIn('lg:col-span-8', page,
                         'ستون ۸تایی قدیمی نباید بماند؛ لیست باید تمام‌عرض باشد')
        self.assertNotIn('lg:col-span-4', page,
                         'ستون ۴تایی ثابت فرم نباید کنار لیست بماند')
        for forbidden_kpi in (
            'کل اقلام نمایش‌داده‌شده',
            'نیاز به شارژ (کسری)',
            'اقلام با موجودی سالم',
            'ردیف‌های داخل سبد ورود',
            'kpi-strip',
        ):
            self.assertNotIn(forbidden_kpi, page,
                             f'نوار آمار اضافه ({forbidden_kpi}) نباید در صفحهٔ ورود باشد')

    def test_parts_scrollport_is_inside_card_not_around_it(self):
        css = re.sub(r'/\*.*?\*/', '', _read(CSS), flags=re.S)
        card = re.search(r'\.glass-panel\.entry-list-card\s*\{([^}]*)\}', css)
        scroller = re.search(r'\.entry-list-card > \.entry-list-scroll\s*\{([^}]*)\}', css)
        self.assertIsNotNone(card, 'کارت قطعات باید محدودیت ارتفاع و کلیپ داشته باشد')
        self.assertIn('overflow: hidden', card.group(1))
        self.assertIsNotNone(scroller, 'اسکرول‌پورت باید فرزند مستقیم کارت باشد')
        self.assertIn('overflow-y: auto', scroller.group(1))
        self.assertIn('min-height: 0', scroller.group(1))
        self.assertIn('scrollbar-gutter: stable', scroller.group(1),
                      'فضای نوار اسکرول باید داخل کارت رزرو شود')
        self.assertNotIn('.entry-list-scroll > .glass-panel', css,
                         'اسکرول نباید دوباره اطراف کارت شیشه‌ای تعریف شود')

    def test_category_column_display_and_row_actions_preserved(self):
        page = _read(PAGE)
        headers = ('کد اختصاصی', 'مشخصات فنی', 'توضیحات', 'تعداد', 'قیمت واحد', 'قیمت دلاری', 'عملیات')
        for header in headers:
            self.assertIn(header, page, f'ستون فعلی «{header}» نباید حذف یا تغییر نام داده شود')
        header_block = page[page.index('entry-list-header'):page.index('entry-list-scroll')]
        category_marker = '<window.EntryCategoryFilter'
        self.assertIn(category_marker, header_block, 'ستون دسته‌بندی و فیلتر آن باید در هدر باشد')
        self.assertLess(header_block.index('کد اختصاصی'), header_block.index(category_marker))
        self.assertLess(header_block.index(category_marker), header_block.index('مشخصات فنی'))
        positions = [header_block.index(header) for header in headers]
        self.assertEqual(positions, sorted(positions), 'ترتیب ستون‌ها باید کد ← دسته ← مشخصات ← توضیحات ← تعداد ← قیمت‌ها ← عملیات باشد')
        for token in (
            'p.val', 'p.quantity', 'p.toman_price', 'p.usd_rate',
            'p.part_description', 'data-label="توضیحات"',
            'purchasePrice / purchaseUsdRate', 'purchaseUsdPrice',
            'title="افزودن موجودی"', 'title="ویرایش"', 'title="حذف"',
            'نتیجه‌ای یافت نشد', 'شرط‌های جستجو را تغییر دهید',
            'grid grid-cols-12 gap-2 items-center py-1.5 px-2', 'space-y-0.5',
        ):
            self.assertIn(token, page, f'جزئیات نمایش فعلی ردیف ({token}) باید حفظ شود')
        # [۰.۲.۱۵] مشخصات قطعه (پکیج/پارامتر/تولرانس/تکنولوژی/فیلد ۵ تا ۱۰/آدرس) با خط مشترک
        # رندر می‌شود تا آیکون هر لیست کنار مقدارش بیاید؛ پس همان فیلدها در spec-line.jsx هستند.
        self.assertIn('<window.EntryCategoryCell part={p} config={globalConfig} />', page,
                      'دستهٔ قطعه باید در ستون جدا نمایش داده شود')
        self.assertNotIn('<window.SpecLine item={p} config={globalConfig} showType', page,
                         'دسته نباید دوباره داخل مشخصات فنی تکرار شود')
        self.assertIn('<window.SpecLine item={p} config={globalConfig} variant="inline" testId="entry-part-specs" />', page,
                      'ردیف قطعه باید مشخصات فنی و آیکون همهٔ لیست‌ها را نشان دهد')
        spec = (ROOT / 'static' / 'js' / 'core' / 'spec-line.jsx').read_text(encoding='utf-8')
        for token in ("'package'", "'watt'", "'tolerance'", "'tech'",
                      "'list5'", "'list10'", "'storage_location'"):
            self.assertIn(token, spec, f'خط مشخصات فیلد {token} را نشان نمی‌دهد')

    def test_usd_column_uses_historical_purchase_rate_not_todays_rate(self):
        page = _read(PAGE)
        logic = _read(LOGIC)
        self.assertIn('Number(p.usd_rate)', page,
                      'ستون دلاری باید از نرخ دلار ثبت‌شده هنگام خرید استفاده کند')
        self.assertIn('purchasePrice / purchaseUsdRate', page)
        for forbidden in ('live_usd_price', 'usd/quotes', 'fetch_daily_usd_price'):
            self.assertNotIn(forbidden, page + logic,
                             f'نرخ روز/زنده ({forbidden}) نباید در قیمت دلاری خرید استفاده شود')

    def test_usd_purchase_price_uses_configurable_decimals_with_three_default(self):
        page = _read(PAGE)
        logic = _read(LOGIC)
        self.assertIn('formatEntryUsdPrice(purchaseUsdPrice, globalConfig)', page,
                      'ستون قیمت دلاری باید از قالب‌کنندهٔ واقعی و تنظیم تعداد اعشار استفاده کند')
        self.assertIn('window.formatEntryUsdPrice = formatEntryUsdPrice', logic)
        self.assertNotIn('purchaseUsdPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })', page)

        # اجرای همان تابع واقعی، نه تکرار تنظیمات آن در آزمون:
        # گردکردن، حفظ صفر پایانی، صفر و نبود مقدار.
        script = r"""
        const assert = require('assert');
        const fs = require('fs');
        const vm = require('vm');
        const context = { window: {}, React: {} };
        vm.createContext(context);
        vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), context);
        const format = context.window.formatEntryUsdPrice;
        assert.strictEqual(typeof format, 'function');
        assert.strictEqual(format(1.234567), '1.235');
        assert.strictEqual(format(1.2), '1.200');
        assert.strictEqual(format(0), '0.000');
        assert.strictEqual(format(null), '—');
        assert.strictEqual(format(undefined), '—');
        assert.strictEqual(format(NaN), '—');
        assert.strictEqual(format(1.2, { General: { usd_decimal_places: 2 } }), '1.20');
        assert.strictEqual(format(1.234, { General: { usd_decimal_places: 0 } }), '1');
        assert.strictEqual(format(1.2, { General: { usd_decimal_places: 5 } }), '1.20000');
        assert.strictEqual(format(1.2, { General: { usd_decimal_places: 99 } }), '1.200');
        assert.strictEqual(context.window.getEntryUsdDecimalPlaces({ General: { usd_decimal_places: 4 } }), 4);
        assert.strictEqual(context.window.getEntryUsdDecimalPlaces({}), 3);
        assert.strictEqual(context.window.getEntryUsdDecimalPlaces({ General: { usd_decimal_places: [] } }), 3);
        assert.strictEqual(context.window.getEntryUsdDecimalPlaces({ General: { usd_decimal_places: '+2' } }), 3);
        """
        result = subprocess.run(('node', '-e', script, str(LOGIC)), capture_output=True, text=True, timeout=15)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_price_cells_show_currency_units_and_dollar_icon(self):
        page = _read(PAGE)
        self.assertIn('data-lucide="dollar-sign"', page,
                      'آیکون دلار باید کنار مقدار دلاری نمایش داده شود')
        self.assertIn('dir="ltr" className="inline-flex items-center justify-center gap-1"', page,
                      'آیکون دلار باید با چیدمان LTR قبل از عدد قرار بگیرد')
        self.assertIn('>تومان</span>', page,
                      'واحد تومان باید کنار قیمت تومانی نوشته شود')

    def test_double_click_edits_row_and_search_heading_shows_total_count(self):
        page = _read(PAGE)
        panel = _read(SEARCH_PANEL)
        self.assertIn('onDoubleClick=', page,
                      'ردیف قطعه باید رویداد دابل‌کلیک داشته باشد')
        self.assertIn('handlePartRowDoubleClick(event, p)', page)
        self.assertIn('openEditOverlay(part)', page,
                      'دابل‌کلیک باید همان فرم ویرایش را باز کند')
        self.assertIn("event.target.closest('button, a, input, select, textarea')", page,
                      'دابل‌کلیک روی کنترل‌های ردیف نباید فرم ویرایش را باز کند')
        self.assertIn('partCount={filteredTotal}', page,
                      'عدد داخل پرانتز عنوان جستجو باید تعداد نتایج فیلتر جاری باشد (بدون فیلتر = کل انبار)')
        self.assertNotIn('partCount={totalPartsCount}', page,
                         'عدد عنوان جستجو نباید کل انبار باشد؛ کل انبار فقط در فوتر پایین می‌آید')
        self.assertIn('تعداد قطعات موجود:', page)
        self.assertIn('{totalPartsCount}</span>', page,
                      'فوتر پایین باید همچنان تعداد کل قطعات انبار را نشان دهد')
        self.assertIn('partCount !== null', panel)
        self.assertIn('(${partCount})', panel,
                      'تعداد قطعات باید داخل پرانتز کنار عنوان جستجو باشد')

    def test_single_default_search_and_legacy_column_filters_kept(self):
        page = _read(PAGE)
        self.assertIn('EntrySearchPanel', page)
        self.assertIn(
            'oldFiltersActive={Boolean(codeFilter.trim() || categoryFilter.trim() || specConditions.some(c => c.value && c.value.trim()))}',
            page,
            'نشانگر فیلتر قدیمی فقط وقتی مقدار دارد باید فعال شود',
        )
        self.assertIn('<ActiveFiltersBar', page)
        self.assertIn("toggleFilterPopup('code')", page)
        self.assertIn("toggleFilterPopup('specs')", page)
        self.assertIn('EntryReceipts', page)

    def test_category_filter_is_independent_and_clears_like_code(self):
        page = _read(PAGE)
        logic = _read(LOGIC)
        parts = _read(PARTS)
        self.assertIn('categoryFilter={categoryFilter}', page)
        self.assertIn('onClearCategory={() => clearFilterGroup(\'category\')}', page)
        self.assertIn('categoryFilter, setCategoryFilter', logic)
        self.assertIn("params.set('category', category.trim())", logic)
        self.assertIn("group === 'category'", logic)
        for token in (
            'EntryCategoryFilter', 'EntryCategoryCell', "toggleFilterPopup('category')",
            'entry-category-filter-input', 'data-filter-chip="category"',
        ):
            self.assertIn(token, parts, f'فیلتر مستقل دسته باید {token} را داشته باشد')

    def test_overlay_entry_page_controls_and_dirty_guard(self):
        page = _read(PAGE)
        self.assertIn('aria-label="ثبت قطعه جدید"', page,
                      'دکمهٔ باز کردن صفحهٔ ورود قطعه جدید باید وجود داشته باشد')
        self.assertIn('data-testid="entry-form-overlay"', page,
                      'فرم باید داخل صفحهٔ بازشونده (Overlay) روی صفحه اصلی نمایش داده شود')
        self.assertIn('role="dialog"', page)
        self.assertIn('aria-modal="true"', page)
        self.assertIn('aria-label="بستن فرم ورود"', page,
                      'دکمهٔ بستن صفحهٔ ورود باید وجود داشته باشد')
        self.assertRegex(page, r"e\.key\s*[!=]==\s*'Escape'",
                         'بستن صفحهٔ ورود با کلید Escape باید پشتیبانی شود')
        self.assertIn('dialog.ask', page,
                      'در صورت تغییر فرم، بستن نباید بدون تأیید کاربر اطلاعات را پاک کند')
        self.assertIn('entry-overlay-footer', page,
                      'فوتر دکمهٔ ذخیره باید همیشه پایین صفحهٔ ورود ثابت بماند')
        self.assertIn('<window.PartCodeEditor', page,
                      'کادر کد ۱۲ کاراکتری (سه حرف قفل + ۹ رقم) باید بالای صفحهٔ ورود باشد')
        self.assertIn('<window.GuideHelp section="entry" label="ورود قطعه" />', page)
        self.assertIn('entry-form-scroll', page,
                      'کلاس اسکرول فرم باید روی بدنهٔ فرم داخل صفحهٔ بازشونده بماند')

    def test_all_existing_form_fields_and_actions_preserved(self):
        page = _read(PAGE)
        for token in (
            'window.MergeSuggestions',
            'mergeCandidates',
            'formData.type',
            'formData.val',
            'formData.unit',
            'formData.watt',
            'formData.tol',
            'formData.pkg',
            'formData.tech',
            'DYNAMIC_FIELDS_MAP',
            'formData.part_description',
            'formData.qty',
            'formData.min_qty',
            'MinimumStockGuide',
            'formData.price_toman',
            'formData.usd_rate',
            'formData.location',
            'formData.vendor_name',
            'PersianDatePicker',
            'formData.invoice_number',
            'formData.reason',
            'formData.purchase_links',
            'handleAddLink',
            'handleRemoveLink',
            'handleSubmit',
            'ذخیره تغییرات',
            'ذخیره در انبار',
            'سرور قطع است',
            'انصراف',
            'SummaryModal',
        ):
            self.assertIn(token, page, f'فیلد یا دکمهٔ ضروری «{token}» از صفحهٔ ورود حذف شده است')

    def test_new_part_code_explains_that_it_is_generated_on_save(self):
        logic = _read(LOGIC)
        page = _read(PAGE)
        parts = _read(ROOT / 'static' / 'js' / 'entry' / 'parts.js')
        message = 'کد پس از ذخیره ساخته می‌شود'
        self.assertIn(message, logic)
        self.assertIn('<window.PartCodeEditor', page, 'کادر کد تازه باید در فرم باشد')
        editor = _read(ROOT / 'static' / 'js' / 'entry' / 'code-editor.js')
        self.assertIn('خالی = برنامه خودش کد بعدی این دسته را می‌سازد', editor,
                      'زیر کادر کد باید بگوید رقم خالی یعنی ساخت خودکار')
        self.assertIn('getPartCode(data, globalConfig)', parts)
        self.assertIn("dir={isCodePending ? 'rtl' : 'ltr'}", parts)

        # اجرای تابع واقعی: فرم تازه پیام می‌دهد، ولی کد ذخیره‌شده و حالت قدیمی
        # با پیشوند همان دسته بدون تغییر باقی می‌ماند.
        script = r"""
        const assert = require('assert');
        const fs = require('fs');
        const vm = require('vm');
        const context = { window: {}, React: {} };
        vm.createContext(context);
        vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), context);
        // [۰.۲۰۱] جزئیات کد به entry/code-editor.js منتقل شد؛ همان فایل هم در این بستر لود می‌شود.
        vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), context);
        const getPartCode = context.window.getPartCode;
        const config = { Transistor: { prefix: 'TRA' } };
        assert.strictEqual(getPartCode({ id: null, part_code: '', type: 'Transistor' }, config), 'کد پس از ذخیره ساخته می‌شود');
        assert.strictEqual(getPartCode(null, config), 'کد پس از ذخیره ساخته می‌شود');
        assert.strictEqual(getPartCode({ id: 7, part_code: '', type: 'Transistor' }, config), 'TRA000000007');
        assert.strictEqual(getPartCode({ id: 7, part_code: 'TRA000000007', type: 'Transistor' }, config), 'TRA000000007');
        """
        result = subprocess.run(('node', '-e', script, str(LOGIC), str(CODE_EDITOR_COMPILED)),
                                capture_output=True, text=True, timeout=15)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_logic_keeps_contract_and_provides_empty_form_and_on_saved(self):
        logic = _read(LOGIC)
        for token in (
            'window.useEntryPageLogic',
            'window.getPartCode',
            'duplicates',
            'entrySearch',
            'codeFilter',
            'specConditions',
            'onSaved',
            'invoice_number',
            'list10',
        ):
            self.assertIn(token, logic, f'قرارداد منطق صفحهٔ ورود ({token}) باید حفظ شود')
        # ثابت‌های فرم از ۰.۱۶۴ در entry/parts.js هستند (سقف اندازهٔ logic.js) و قراردادشان حفظ شده است
        parts = _read(ROOT / 'static' / 'js' / 'entry' / 'parts.js')
        self.assertIn('window.DYNAMIC_FIELDS_MAP', parts)
        self.assertIn('createEmptyEntryForm', parts)
        # جستجو و چاپ رسید نباید در این بازنویسی دستکاری شوند
        self.assertIn('EntrySearchEngine', _read(SEARCH))
        self.assertIn('buildEntryReceiptHtml', _read(RECEIPTS_PRINT))
        self.assertIn('EntryReceipts', _read(RECEIPTS))
        self.assertIn('EntrySearchPanel', _read(SEARCH_PANEL))

    def test_summary_modal_is_portaled_above_entry_overlay(self):
        page = _read(PAGE)
        self.assertIn('showSummary ? ReactDOM.createPortal(', page,
                      'پیش‌نمایش تأیید باید با portal به document.body برود تا پشت فرم ورود نیفتد')
        summary_start = page.index('<SummaryModal')
        portal_start = page.rfind('ReactDOM.createPortal(', 0, summary_start)
        self.assertGreaterEqual(portal_start, 0)
        portal_end = page.index('{formOverlay}', summary_start)
        self.assertIn('document.body', page[portal_start:portal_end])

    def test_summary_modal_value_is_ltr_number_before_unit(self):
        parts = _read(ROOT / 'static' / 'js' / 'entry' / 'parts.js')
        match = re.search(r'مقدار:</span> <span([^>]*)>\{data\.val\} \{data\.unit\}</span>', parts)
        self.assertIsNotNone(match, 'ردیف مقدار پیش‌نمایش باید مقدار و واحد را کنار هم نشان دهد')
        self.assertIn('dir="ltr"', match.group(1),
                      'مقدار فنی (عدد + واحد، مثل 1 uF) باید چپ‌به‌راست باشد تا در متن راست‌به‌چپ برعکس (uF 1) دیده نشود')

    def test_duplicate_cards_show_complete_part_info(self):
        """۰.۱۸۰: کارت پیشنهاد ادغام به entry/parts.js منتقل شد ولی هیچ اطلاعاتی کم نشده است."""
        parts = _read(ROOT / 'static' / 'js' / 'entry' / 'parts.js')
        start = parts.index('const MergeSuggestions =')
        end = parts.index('window.MergeSuggestions', start)
        card = parts[start:end]
        self.assertIn('انتخاب و ادغام', card, 'دکمهٔ ادغام باید در همان کارت بماند')
        self.assertIn('data-merge-action', card, 'دکمهٔ ادغام باید قلاب تست داشته باشد')
        for token in (
            'getPartCode(part, globalConfig)',
            'part.type',
            'part.watt',
            'part.tolerance',
            'part.min_quantity',
            'part.part_description',
            'توضیحات:',
            'part.toman_price',
            'part.usd_rate',
            'part.quantity',
            'part.vendor_name',
            'part.storage_location',
        ):
            self.assertIn(token, card, f'کارت قطعهٔ مشابه باید اطلاعات کامل قطعه را نشان دهد ({token})')

    def test_copy_action_before_delete_and_copy_form_is_new_part(self):
        page = _read(PAGE)
        row_start = page.index('data-testid="entry-part-row"')
        row_region = page[row_start:row_start + 12000]
        positions = [row_region.index(marker) for marker in (
            'aria-label="افزودن موجودی"',
            'aria-label="ویرایش"',
            'aria-label="کپی قطعه"',
            'aria-label="حذف"',
        )]
        self.assertEqual(positions, sorted(positions),
                         'ترتیب عملیات هر ردیف باید افزودن موجودی ← ویرایش ← کپی ← حذف باشد؛ کپی درست قبل از سطل زباله است')
        self.assertIn('openCopyOverlay', page)
        self.assertIn('handleCopy', page)
        # آیکن کپی هم‌اندازه و هم‌راستا با بقیهٔ عملیات ردیف (دکمهٔ w-7 h-7 و آیکن w-5 h-5)
        copy_line = next(line for line in page.splitlines() if 'aria-label="کپی قطعه"' in line)
        self.assertIn('className="w-7 h-7 rounded-full bg-amber-500/20', copy_line)
        self.assertIn('className="w-5 h-5"', copy_line)

        logic = _read(LOGIC)
        self.assertIn("asCopy ? { id: null, part_code: '', qty: '', date: getJalaliDate() }", logic,
                      'کپی باید قطعهٔ جدید بسازد: کد خالی (ساخته‌شدن هنگام ذخیره)، تعداد خالی و تاریخ امروز')
        self.assertIn('handleCopy', logic)

    def test_submit_asks_before_registering_duplicate_with_new_code(self):
        logic = _read(LOGIC)
        start = logic.index('const handleSubmit')
        end = logic.index('const resetForm', start)
        submit = logic[start:end]
        self.assertIn('dialog.ask', submit, 'ثبت قطعهٔ مشابه باید با پرسش از کاربر انجام شود')
        self.assertIn('قطعهٔ مشابه یافت شد', submit)
        self.assertIn('کد اختصاصی جدید', submit)
        self.assertIn('duplicates.length > 0', submit)
        self.assertIn('!formData.id', submit, 'پرسش تکراری فقط برای ثبت قطعهٔ جدید است، نه ویرایش')
        self.assertLess(submit.index('dialog.ask'), submit.index('setShowSummary(true)'),
                        'پرسش باید قبل از پیش‌نمایش و صدور کد انجام شود')
        self.assertIn('force_new_part', logic, 'تأیید کاربر باید به سرور برسد تا قطعه جدا با کد تازه ثبت شود (نه ادغام)')
        self.assertIn('!allowDuplicateNewPart', submit,
                      '۰.۱۷۹: بعد از یک‌بار تأیید، دوباره نباید پرسیده شود')
        self.assertIn('یکسان', submit, 'متن پرسش باید بگوید مشخصات فنی یکسان است')

    def test_duplicates_require_identical_technical_cells(self):
        """۰.۱۷۹: تفاوت فنی = قطعهٔ دیگر (بدون هشدار)؛ پرسش فقط برای تفاوت توضیحات."""
        logic = _read(LOGIC)
        start = logic.index('const duplicates = useMemo')
        end = logic.index('// --- مدیریت شرط‌های جستجو ---', start)
        block = logic[start:end]
        # ۰.۱۸۰: تصمیم «یکسان است یا نه» به سرور منتقل شد (برابری دقیق، بدون LIKE)؛
        # مرورگر فقط کاندیدهای سرور را با آماده‌بودن ردیف و تفاوت توضیحات غربال می‌کند.
        self.assertIn('mergeRowReady', block,
                      'کاندید فقط وقتی «قطعهٔ مشابه» است که همهٔ خانه‌های پرشده‌اش در فرم هم پر و برابر باشد')
        self.assertIn('mergeNotesDiffer', block,
                      'پرسش فقط وقتی است که توضیحات/فیلدهای تکمیلی متفاوت باشند')
        self.assertNotIn('hasDifference', block,
                         'منطق قبلی (هر تفاوت = هشدار) باید حذف شود')
        self.assertNotIn('sameTechnicalSpec', logic,
                         '۰.۱۸۰: مقایسهٔ دستی مرورگری جای خود را به جستجوی دقیق سرور داد')

    def test_overlay_css_stacks_below_modal_overlay_and_keeps_sticky_search(self):
        css = re.sub(r'/\*.*?\*/', '', _read(CSS), flags=re.S)
        for selector in (
            '.entry-overlay-backdrop',
            '.entry-overlay-dialog',
            '.entry-overlay-body',
            '.entry-overlay-footer',
        ):
            self.assertIn(selector, css, f'کلاس CSS «{selector}» در entry/styles.css نیست')
        backdrop = re.search(r'\.entry-overlay-backdrop\s*\{([^}]*)\}', css)
        self.assertIsNotNone(backdrop)
        z_match = re.search(r'z-index\s*:\s*(\d+)', backdrop.group(1))
        self.assertIsNotNone(z_match, 'z-index روی .entry-overlay-backdrop تعریف نشده است')
        self.assertLess(int(z_match.group(1)), 100,
                        'لایهٔ صفحهٔ ورود باید زیر ModalOverlay (z-[100]) باشد تا SummaryModal و ConfirmDialog رویش باز شوند')
        self.assertGreater(int(z_match.group(1)), 25,
                           'لایهٔ صفحهٔ ورود باید بالای نوار جستجوی sticky (z-index: 25) باشد')
        self.assertIn('position: sticky', css)
        self.assertIn('var(--entry-search-h', css)

    def test_user_guide_documents_new_entry_overlay_button(self):
        guide = _read(GUIDE)
        start = guide.index("id:'entry'")
        end = guide.index("id:'minimum'")
        entry_section = guide[start:end]
        self.assertIn('ثبت قطعه جدید', entry_section,
                      'راهنمای کاربری بخش ورود باید دکمهٔ «ثبت قطعه جدید» را توضیح دهد')

    def test_no_hidden_category_filter_and_batch_size_100(self):
        logic = _read(LOGIC)
        page = _read(PAGE)
        self.assertNotIn('normalize(p.type) !== activeCategory', logic,
                         'نباید فیلتر پنهان دسته‌بندی از فرم بسته روی لیست اعمال شود')
        self.assertIn('ENTRY_PAGE_BATCH_SIZE = 100', logic,
                      'اندازهٔ دستهٔ بارگذاری لیست باید روی ۱۰۰ تعریف شود')
        self.assertIn('paged=1', logic,
                      'درخواست فهرست باید صفحه‌بندی SQL (paged=1) بفرستد')
        self.assertIn('totalPartsCount', page,
                      'شمارش کل سربرگ باید از total_all سرور (SQL COUNT) خوانده شود')
        self.assertIn('loadMoreParts', page,
                      'بارگذاری دستهٔ بعدی باید از سرور درخواست شود')
        self.assertIn('renderedParts.length', page,
                      'useLucide باید هنگام ساخت ردیف‌های تازه (گام ۲۰تایی) آیکون‌هایشان را بسازد')


class EntryOverlayBrowserTest(unittest.TestCase):
    """آزمون تعاملی DOM برای لیست تمام‌عرض و صفحهٔ ورود بازشونده."""

    def test_interactive_all_categories_and_infinite_scroll_100_batches(self):
        try:
            sys.path.insert(0, str(ROOT / 'Tester'))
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
                ['node', str(ROOT / 'Tester' / 'ui_entry_pagination.js'), server.url, '150'],
                cwd=ROOT, capture_output=True, text=True, timeout=90,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        finally:
            server.stop()

    def test_interactive_overlay_open_dirty_guard_edit_and_save(self):
        try:
            sys.path.insert(0, str(ROOT / 'Tester'))
            import test_ui_pages
            if not test_ui_pages.git_jsdom_available():
                self.skipTest('jsdom در دسترس نیست')
            from flask_test_server import TestServer
        except ImportError:
            self.skipTest('وابستگی تست رابط در دسترس نیست')

        server = TestServer(extra_parts=True).start()
        try:
            server.db.raw.execute("INSERT INTO contacts(name) VALUES (?)", ('فروشنده تست',))
            # فیلدهای الزامی فرم را روی قطعهٔ نمونه کامل می‌کنیم تا ذخیرهٔ واقعی از اعتبارسنجی رد شود
            server.db.raw.execute(
                "UPDATE parts SET package=?, storage_location=?, vendor_name=?, usd_rate=?, watt=?, tolerance=?, tech=?, part_description=? WHERE part_code=?",
                ('0805', 'کشوی A1', 'فروشنده تست', 100000, '0.25W', '1%', 'SMD', 'دقیق و کم‌مصرف', 'RES000000001'),
            )
            server.db.commit()
            proc = subprocess.run(
                ['node', str(ROOT / 'Tester' / 'ui_entry_overlay.js'), server.url],
                cwd=ROOT, capture_output=True, text=True, timeout=90,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        finally:
            server.stop()


if __name__ == '__main__':
    unittest.main()
