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

    def _report(self, script: str) -> dict:
        result = subprocess.run(
            ["node", os.path.join(HERE, script), self.server.url],
            capture_output=True, text=True, timeout=420,
        )
        self.assertEqual(result.returncode, 0, f"اسکریپت {script} خطا داد: {result.stderr[-400:]}")
        return json.loads(result.stdout.strip().splitlines()[-1])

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

        bom = report.get("bom", {})
        self.assertTrue(bom.get("opened"), "کارت پروژه پیدا نشد؛ نمای BOM آزمایش نشد")
        self.assertTrue(bom.get("rendered"), "بعد از کلیک روی پروژه، نمای BOM باز نشد")
        self.assertEqual(bom.get("errors"), [], f"خطای کنسول در BOM: {bom.get('errors')}")


if __name__ == "__main__":
    unittest.main()
