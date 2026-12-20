# -*- coding: utf-8 -*-
"""
@file  Tester/test_frontend_inventory.py
@brief فهرست فایل‌های فرانت‌اند را قفل می‌کند: هر چیزی که index.html صدا می‌زند باید باشد،
       هیچ فایل مرده‌ای نماند، و هیچ فایلی بی‌دلیل بزرگ نشود.
@note  این تست «تور ایمنی» مرحلهٔ خرد کردن و پاک‌سازی فرانت است.
"""
import os
import re
import unittest
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS_DIR = os.path.join(ROOT, "static", "js")
INDEX = os.path.join(ROOT, "index.html")

# سقف خط برای هر فایل لودشده (جلوگیری از برگشتن فایل‌های غول‌پیکر)
MAX_LINES = 500


def active_html() -> str:
    """HTML بدون کامنت‌ها، تا تگ‌های کامنت‌شده به‌عنوان «لودشده» حساب نشوند"""
    with open(INDEX, encoding="utf-8") as fh:
        return re.sub(r"<!--.*?-->", "", fh.read(), flags=re.S)


def referenced_js_files() -> set:
    """فایل‌های JS/CSS داخل static/js که واقعاً از index.html صدا زده می‌شوند"""
    refs = set()
    for match in re.finditer(r'(?:src|href)="/static/js/([^"]+)"', active_html()):
        refs.add(urllib.parse.unquote(match.group(1)))
    # پنجره‌های چاپ HTML مستقل تولید می‌کنند و اسکریپت خود را در همان پنجره لود می‌کنند.
    for name in list(refs):
        path = os.path.join(JS_DIR, name)
        if not name.endswith(('.js', '.jsx')) or not os.path.isfile(path):
            continue
        with open(path, encoding='utf-8') as fh:
            for match in re.finditer(r'<script\s+src="/static/js/([^"\s]+)"', fh.read()):
                refs.add(urllib.parse.unquote(match.group(1)))
    return refs


class FrontendInventoryTest(unittest.TestCase):
    def test_every_referenced_file_exists(self):
        missing = sorted(name for name in referenced_js_files()
                         if not os.path.isfile(os.path.join(JS_DIR, name)))
        self.assertEqual(missing, [], f"این فایل‌ها در index.html صدا زده می‌شوند ولی وجود ندارند: {missing}")

    def test_no_dead_files_in_static_js(self):
        """هر فایل داخل static/js (در هر ماژولی) باید یا لود شود (js/css) یا دارایی جانبی باشد."""
        refs = referenced_js_files()
        on_disk = []
        for dirpath, _dirnames, filenames in os.walk(JS_DIR):
            for fn in filenames:
                rel = os.path.relpath(os.path.join(dirpath, fn), JS_DIR).replace(os.sep, "/")
                on_disk.append(rel)
        dead = sorted(f for f in on_disk if f.endswith((".js", ".jsx", ".css")) and f not in refs)
        self.assertEqual(dead, [], f"فایل‌های مرده (لود نمی‌شوند): {dead}")

    # ماژول‌های مجاز static/js (بازآرایی ۰.۱۱۲) — پوشهٔ جدید فقط با افزودن به این فهرست
    ALLOWED_MODULE_DIRS = ["admin", "contacts", "core", "entry", "inventory", "log", "projects", "withdraw"]

    def test_no_duplicate_script_dirs(self):
        """فقط پوشه‌های ماژول مجاز در static/js هستند و پوشهٔ تو در تو نداریم."""
        dirs = sorted(d for d in os.listdir(JS_DIR) if os.path.isdir(os.path.join(JS_DIR, d)))
        self.assertEqual(dirs, self.ALLOWED_MODULE_DIRS,
                         f"پوشه‌های static/js با فهرست ماژول‌ها هم‌خوان نیست: {dirs}")
        nested = []
        for d in dirs:
            for sub in os.listdir(os.path.join(JS_DIR, d)):
                if os.path.isdir(os.path.join(JS_DIR, d, sub)):
                    nested.append(f"{d}/{sub}")
        self.assertEqual(nested, [], f"پوشهٔ تو در تو ممنوع است: {nested}")

    def test_no_oversized_script_file(self):
        oversized = []
        for name in sorted(referenced_js_files()):
            if not name.endswith((".js", ".jsx")):
                continue
            path = os.path.join(JS_DIR, name)
            if not os.path.isfile(path):
                continue
            with open(path, encoding="utf-8", errors="ignore") as fh:
                lines = sum(1 for _ in fh)
            if lines > MAX_LINES:
                oversized.append(f"{name}={lines}")
        self.assertEqual(oversized, [], f"فایل‌های بزرگ‌تر از {MAX_LINES} خط: {oversized}")

    def test_split_files_are_loaded_before_main(self):
        """فایل‌های جدا شده باید قبل از فایل اصلی خودشان بارگذاری شوند."""
        order = list(re.finditer(r'/static/js/([^"]+)"', active_html()))
        positions = {urllib.parse.unquote(m.group(1)): i for i, m in enumerate(order)}
        pairs = [
            ("core/main-shell.js", "core/main-application.js"),
            ("entry/parts.js", "entry/page.jsx"),
            ("projects/list.js", "projects/page.js"),
            ("projects/bom.js", "projects/page.js"),
            ("projects/print.js", "projects/logic.js"),
            ("withdraw/print.js", "withdraw/page.js"),
        ]
        wrong = [f"{before} باید قبل از {after} بیاید" for before, after in pairs
                 if before in positions and after in positions and positions[before] > positions[after]]
        self.assertEqual(wrong, [], " | ".join(wrong))


if __name__ == "__main__":
    unittest.main()
