# -*- coding: utf-8 -*-
"""
@file  Tester/test_ui_pages.py
@brief تست بازدید همهٔ صفحه‌های برنامه در مرورگر شبیه‌سازی‌شده: هر صفحه باید رندر شود و خطا ندهد
@note  این تست «تور ایمنی» خرد کردن فایل‌های فرانت‌اند است.
       نیازمند Node.js و jsdom:  npm i jsdom
       اگر نصب نباشند تست Skip می‌شود.
"""
import json
import os
import shutil
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

EXPECTED_PAGES = [
    "dashboard", "entry", "withdraw", "inventory", "projects",
    "users", "management", "backup", "server", "contacts", "log",
]


def git_jsdom_available() -> bool:
    if shutil.which("node") is None:
        return False
    result = subprocess.run(["node", "-e", "require('jsdom')"], capture_output=True, text=True, timeout=60)
    return result.returncode == 0


@unittest.skipIf(not git_jsdom_available(), "jsdom نصب نیست (npm i jsdom)")
class UiPagesTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from flask_test_server import TestServer

        cls.server = TestServer().start()

    @classmethod
    def tearDownClass(cls):
        cls.server.stop()

    def setUp(self):
        # [۰.۱۹۱] هر سناریوی مرورگری از موجودی معلوم شروع شود: قطعهٔ نمونه ۱۰۰ عدد
        # در انبار پیش‌فرض. بدون این کار، تست‌های قبلی موجودی را کم می‌کنند و سناریوی
        # «کسری» به‌جای هشدار، برداشت موفق می‌گیرد (وابستگی به ترتیب اجرا).
        db = type(self).server.db
        row = db.raw.execute(
            "SELECT id FROM parts WHERE part_code='RES000000001'").fetchone()
        if row:
            part_id = row[0]
            db.raw.execute("UPDATE parts SET quantity=100 WHERE id=?", (part_id,))
            db.raw.execute("DELETE FROM part_stock WHERE part_id=?", (part_id,))
            db.raw.execute(
                "INSERT INTO part_stock (part_id, warehouse_id, quantity) "
                "VALUES (?, (SELECT id FROM warehouses WHERE is_default=1), 100)",
                (part_id,),
            )
            db.commit()

    def _report(self, script: str, *args) -> dict:
        result = subprocess.run(
            ["node", os.path.join(HERE, script), self.server.url, *args],
            capture_output=True, text=True, timeout=420,
        )
        self.assertEqual(result.returncode, 0, f"اسکریپت {script} خطا داد: {result.stderr[-400:]}")
        return json.loads(result.stdout.strip().splitlines()[-1])

    def test_main_admin_permissions_locked_in_ui_but_new_user_is_editable(self):
        report = self._report("ui_admin_permissions.js")
        self.assertTrue(report['main'])
        self.assertTrue(report['renameAllowed'])
        self.assertTrue(report['renamedProtected'])
        self.assertTrue(report['renamedLocked'])
        self.assertTrue(report['normal'])

    def test_primary_admin_recovery_asks_and_confirms(self):
        db = self.server.db
        original = db.raw.execute("SELECT id FROM users WHERE username='admin'").fetchone()[0]
        db.raw.execute("UPDATE users SET username='manager' WHERE id=?", (original,))
        db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
        db.commit()
        try:
            report = self._report("ui_primary_recovery.js")
            self.assertTrue(report['alert'])
            self.assertTrue(report['dialogText'])
            self.assertTrue(report['cleared'])
            self.assertEqual(db.raw.execute("SELECT `value` FROM app_config WHERE `key`='primary_admin_id'").fetchone()[0], str(original))
        finally:
            db.raw.execute("DELETE FROM app_config WHERE `key`='primary_admin_id'")
            db.raw.execute("UPDATE users SET username='admin' WHERE id=?", (original,))
            db.raw.execute("INSERT INTO app_config (`key`,`value`) VALUES ('primary_admin_id', ?)", (str(original),))
            db.commit()

    def test_backup_ui_deletes_legacy_name_and_uploads_sql_with_token(self):
        import tempfile
        from pathlib import Path
        import server.core.config as config
        original = config.BACKUP_FOLDER
        with tempfile.TemporaryDirectory() as folder:
            config.BACKUP_FOLDER = folder
            try:
                path = Path(folder) / 'پشتیبان #.db'
                path.write_text('sample', encoding='utf8')
                report = self._report('ui_backup_filename_and_upload.js')
                self.assertTrue(report['deleted'])
                self.assertFalse(path.exists())
                self.assertEqual(report['uploaded']['name'], 'flash_backup.sql')
                self.assertTrue(report['uploaded']['authorization'].startswith('Bearer '))
            finally:
                config.BACKUP_FOLDER = original

    def test_entry_receipt_cart_and_lost_response_retry(self):
        db = self.server.db.raw
        part = dict(db.execute("SELECT * FROM parts WHERE part_code='RES000000001'").fetchone())
        old_log_ids = {r[0] for r in db.execute('SELECT log_id FROM purchase_log')}
        old_receipts = {r[0] for r in db.execute('SELECT request_id FROM entry_receipts')}
        vendor_id = db.execute("INSERT INTO contacts(name) VALUES (?)", ('فروشنده تست',)).lastrowid
        db.execute("UPDATE parts SET purchase_links=? WHERE id=?", ('["https://example.test/old"]', part['id']))
        db.commit()
        try:
            report = self._report('ui_entry_receipts.js')
            self.assertTrue(report['ok'])
            self.assertEqual(report['submits'], 2)
            self.assertEqual(db.execute("SELECT quantity FROM parts WHERE id=?", (part['id'],)).fetchone()[0], part['quantity'] + 12)
            self.assertEqual(db.execute("SELECT part_description FROM parts WHERE id=?", (part['id'],)).fetchone()[0], 'توضیح ویرایش خرید')
            self.assertEqual(len({r[0] for r in db.execute('SELECT request_id FROM entry_receipts')} - old_receipts), 1)
        finally:
            columns = [k for k in part if k != 'id']
            db.execute('UPDATE parts SET ' + ','.join('`' + k + '`=?' for k in columns) + ' WHERE id=?', [part[k] for k in columns] + [part['id']])
            for log_id in {r[0] for r in db.execute('SELECT log_id FROM purchase_log')} - old_log_ids:
                db.execute('DELETE FROM purchase_log WHERE log_id=?', (log_id,))
            for receipt_id in {r[0] for r in db.execute('SELECT request_id FROM entry_receipts')} - old_receipts:
                db.execute('DELETE FROM entry_receipts WHERE request_id=?', (receipt_id,))
            db.execute('DELETE FROM contacts WHERE id=?', (vendor_id,))
            db.commit()

    def test_inventory_renders_while_dollar_request_is_delayed(self):
        report = self._report("ui_inventory_delayed.js")
        self.assertIn('ارزش کل انبار', report['early']['text'])
        self.assertEqual(report['early']['badge'], 'fetching')
        self.assertEqual(report['late']['badge'], 'online')
        self.assertIn('100,000.00', report['late']['text'])

    def test_temporary_manual_usd_rejects_online_and_resets_on_return(self):
        report = self._report("ui_manual_usd.js")
        self.assertTrue(report['rateFound'])
        self.assertIn('200,000.00', report['early'])
        self.assertIn('200,000.00', report['late'])
        self.assertEqual(report['offers'], 1)
        self.assertIn('200,000.00', report['afterReturn'])

    def test_projects_manual_rate_can_accept_online(self):
        report = self._report("ui_manual_usd.js", "accept", "projects")
        self.assertTrue(report['rateFound'])
        self.assertIn('200,000.00', report['early'])
        self.assertEqual(report['offers'], 1)
        self.assertIn('100,000.00', report['late'])
        self.assertIn('100,000.00', report['afterReturn'])

    def test_real_manual_dollar_dialog_has_theme_and_accepts_input(self):
        report = self._report("ui_usd_dialog_theme.js")
        self.assertTrue(report['themed'])
        self.assertTrue(report['manualApplied'])

    def test_select_saved_tgju_price_in_real_dialog(self):
        report = self._report("ui_usd_selection_dialog.js")
        self.assertTrue(report['hasOtherNames'])
        self.assertTrue(report['enabled'])
        self.assertIn('100,000', report['status'])
        self.assertEqual(report['inputValue'], '100000')
        self.assertTrue(report['manualApplied'])

    def test_select_other_source_as_manual_rate(self):
        report = self._report("ui_usd_select_alanchand.js")
        self.assertTrue(report['hasOtherNames'])
        self.assertTrue(report['enabled'])
        self.assertEqual(report['inputValue'], '110000')
        self.assertTrue(report['manualApplied'])
        self.assertIn('110,000.00', report['projects'])
        self.assertIn('الان‌چند', report['inventory'])
        self.assertIn('الان‌چند', report['projects'])
        self.assertIn('زمان دریافت', report['inventory'])
        self.assertNotIn('دستی', report['inventory'])
        self.assertIn('alanchand', report['stored'])
        self.assertIn('?manual_usd=110000', report['statsRequests'])
        self.assertIn('200,000.00', report['projectManual'])
        self.assertIn('200,000.00', report['inventoryManual'])
        self.assertIn('alanchand', report['storedAfterManual'])
        self.assertIn('110000', report['storedAfterManual'])
        self.assertNotIn('200000', report['storedAfterManual'])
        self.assertIn('110,000.00', report['restored'])
        self.assertIn('الان‌چند', report['restored'])
        self.assertNotIn('200,000.00', report['restored'])

    def test_retry_button_targets_only_selected_source(self):
        report = self._report("ui_usd_retry.js")
        # چهار منبع نرخ دلار از ۰.۱۳۶ (با رهاورد۳۶۵)؛ هر منبع یک دکمهٔ تلاش مجدد دارد
        self.assertEqual(report['buttonCount'], 4)
        self.assertTrue(report['wasEnabled'])
        self.assertEqual(report['calls'], [{'source': 'alanchand'}])

    def test_withdraw_shortage_user_corrects_and_retries(self):
        report = self._report("ui_withdraw_shortage.js")
        self.assertIn('درخواست: 10', report['warning'])
        self.assertIn('موجودی زمان بررسی: 5', report['warning'])
        self.assertIn('کسری: 5', report['warning'])
        self.assertEqual(report['reasonAfter'], 'تست برداشت')
        self.assertEqual(report['qtyAfter'], '10')
        self.assertTrue(report['cartAfter'])
        self.assertEqual(report['callsAfterShortage'], 1)
        self.assertFalse(report['warningAfterCorrection'])
        self.assertTrue(report['cartCleared'], report)
        self.assertEqual(report['calls'][-1]['items'][0]['qty'], 4)

    def test_withdraw_success_when_print_is_blocked(self):
        from flask_test_server import TestServer
        server = TestServer().start()
        try:
            result = subprocess.run(["node", os.path.join(HERE, "ui_withdraw_shortage.js"), server.url, "blocked"],
                                    capture_output=True, text=True, timeout=100)
            self.assertEqual(result.returncode, 0, result.stderr[-400:])
            report = json.loads(result.stdout.strip().splitlines()[-1])
            self.assertTrue(report['cartCleared'])
            self.assertIn('برداشت ثبت شد، اما حواله باز نشد', report['message'])
            self.assertEqual(len(report['calls']), 2)
        finally:
            server.stop()

    def test_withdraw_quantity_rejects_invalid_and_excess_input(self):
        report = self._report("ui_withdraw_qty.js")
        self.assertTrue(report['hasInput'])
        values = report['values']
        self.assertEqual(values['valid'], '10')
        for key in ('negative', 'decimal', 'paste', 'letters', 'excess', 'zero'):
            self.assertEqual(values[key], '10', f"{key}: {values}")
        self.assertEqual(values['empty'], '')
        self.assertEqual(values['persian'], '12')
        self.assertEqual(values['max'], '100')
        self.assertEqual(values['plusAtMax'], '100')
        self.assertTrue(report['emptyMessage'])
        self.assertEqual(report['calls'], 0)

    def test_timed_notices_can_be_read_and_closed(self):
        report = self._report("ui_notice_timing.js")
        for key in ('visibleAfterTwoSeconds', 'closedEarly', 'automaticallyClosed', 'foundPhone', 'copyVisible', 'copyClosed'):
            self.assertTrue(report[key], f"{key}: {report}")

    def test_project_shortage_popup_does_not_offer_force(self):
        from flask_test_server import TestServer
        server = TestServer()
        server.db.raw.execute('INSERT INTO project_bom (project_id, part_id, quantity) VALUES (1, 1, 60)')
        server.db.commit()
        server.start()
        try:
            result = subprocess.run(["node", os.path.join(HERE, "ui_project_shortage.js"), server.url],
                                    capture_output=True, text=True, timeout=90)
            self.assertEqual(result.returncode, 0, result.stderr[-400:])
            report = json.loads(result.stdout.strip().splitlines()[-1])
            for key in ('foundCard', 'foundCount', 'showShortage', 'hasMissing', 'closed', 'mismatched', 'foundBomQty', 'resetFinal'):
                self.assertTrue(report[key], f"{key}: {report}")
            self.assertFalse(report['hasForce'])
            self.assertEqual(report['countAppearance'], 'textfield')
            self.assertEqual(report['afterPlus'], '2')
            self.assertEqual(report['afterMinus'], '1')
            self.assertEqual(report['suggested'], '22')
            self.assertEqual(report['acceptedFinal'], '27')
            self.assertEqual(report['invalidFinal'], '27')
            self.assertIn('لیست خرید قطعات کسری پروژه', report['printedHtml'])
            self.assertIn('RES000000001', report['printedHtml'])
            self.assertIn('>27</td>', report['printedHtml'])
            self.assertIn('>22</td>', report['printedHtml'])
            self.assertIn('زمان بررسی موجودی', report['printedHtml'])
            self.assertEqual(report['xlsxStatus'], 200)
            self.assertEqual(report['downloadName'], 'purchase-list.xlsx')
            self.assertEqual(report['xlsxRows'][4][10], 27)
            self.assertEqual(report['xlsxRows'][4][9], 22)
            self.assertEqual(server.db.raw.execute('SELECT quantity FROM parts WHERE id=1').fetchone()[0], 100)
        finally:
            server.stop()

    def test_every_page_renders_without_errors(self):
        report = self._report("ui_pages_check.js")
        self.assertNotIn("fatal", report, f"خطای مهلک: {report.get('fatal')}")
        pages = {page["key"]: page for page in report["pages"]}

        self.assertEqual(sorted(pages), sorted(EXPECTED_PAGES), "فهرست صفحه‌ها عوض شده است")
        broken = []
        for key in EXPECTED_PAGES:
            page = pages[key]
            if not page["clicked"]:
                broken.append(f"{key}: دکمهٔ منو پیدا نشد")
            elif not page["rendered"]:
                broken.append(f"{key}: صفحه خالی ماند")
            elif page["errorBoundary"]:
                broken.append(f"{key}: ErrorBoundary نمایش داده شد")
            elif page["errors"]:
                broken.append(f"{key}: خطای کنسول {page['errors'][:2]}")
        self.assertEqual(broken, [], "صفحه‌های خراب: " + " | ".join(broken))

        inventory = pages["inventory"]
        self.assertIn(inventory.get("usdStatus"), ("online", "offline"),
                      "نشان وضعیت نرخ دلار در صفحهٔ موجودی نمایش داده نشد")
        self.assertEqual(inventory.get("usdStatus"), "online",
                         "با نرخ آنلاین، نشان باید تیک سبز (online) باشد")

        # صفحهٔ پروژه‌ها هم باید همان نشان وضعیت را نشان دهد (نرخ دلار مشترک است)
        self.assertEqual(pages["projects"].get("usdStatus"), "online",
                         "نشان وضعیت نرخ دلار در صفحهٔ پروژه‌ها نمایش داده نشد")

        # ساعت آخرین به‌روزرسانی و عدد نرخ باید کنار هم دیده شوند
        self.assertIn("آخرین به‌روزرسانی", inventory.get("usdLine", ""),
                      "ساعت آخرین به‌روزرسانی نرخ دلار نمایش داده نشد")
        self.assertIn("100,000", inventory.get("usdLine", ""),
                      "عدد نرخ دلار در خط نرخ دیده نشد")

        bom = report.get("bom", {})
        self.assertTrue(bom.get("opened"), "کارت پروژه پیدا نشد؛ نمای BOM آزمایش نشد")
        self.assertTrue(bom.get("rendered"), "بعد از کلیک روی پروژه، نمای BOM باز نشد")
        self.assertEqual(bom.get("errors"), [], f"خطای کنسول در BOM: {bom.get('errors')}")


if __name__ == "__main__":
    unittest.main()

@unittest.skipIf(not git_jsdom_available(), "jsdom نصب نیست (npm i jsdom)")
class DayOneUsdStateTest(unittest.TestCase):
    """روز اول: سرور هیچ نرخی ندارد ⇒ نمایش عدد ۱۰۰ به‌صورت نمایشی + ضربدر قرمز"""

    @classmethod
    def setUpClass(cls):
        from flask_test_server import TestServer

        cls.server = TestServer(usd_price=0).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.stop()

    def test_placeholder_price_with_offline_badge(self):
        result = subprocess.run(
            ["node", os.path.join(HERE, "ui_usd_state.js"), self.server.url],
            capture_output=True, text=True, timeout=300,
        )
        self.assertEqual(result.returncode, 0, f"اسکریپت وضعیت دلار خطا داد: {result.stderr[-400:]}")
        report = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertNotIn("fatal", report, f"خطای مهلک: {report.get('fatal')}")
        self.assertEqual(report["inventory"]["badge"], "offline",
                         "بدون نرخ، نشان باید ضربدر قرمز (offline) باشد")
        self.assertTrue(report["inventory"]["showsPlaceholder"],
                        f"بدون نرخ، عدد نمایشی ۱۰۰ دیده نشد: {report['inventory']['rateLine']}")
        self.assertEqual(report["projects"]["badge"], "offline",
                         "صفحهٔ پروژه‌ها هم بدون نرخ باید ضربدر قرمز نشان دهد")
