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
        """هر فایل داخل static/js باید یا لود شود (js/css) یا دارایی جانبی باشد."""
        refs = referenced_js_files()
        on_disk = [f for f in os.listdir(JS_DIR) if os.path.isfile(os.path.join(JS_DIR, f))]
        dead = sorted(f for f in on_disk if f.endswith((".js", ".jsx", ".css")) and f not in refs)
        self.assertEqual(dead, [], f"فایل‌های مرده (لود نمی‌شوند): {dead}")

    def test_no_duplicate_script_dirs(self):
        """پوشه‌های تکراری نسخه‌های قدیمی نباید برگردند."""
        dirs = sorted(d for d in os.listdir(JS_DIR) if os.path.isdir(os.path.join(JS_DIR, d)))
        self.assertEqual(dirs, [], f"پوشهٔ تکراری/مرده در static/js: {dirs}")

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
            ("main shell.js", "Main Application.js"),
            ("entry page-parts.js", "Entry Page.jsx"),
            ("projects page-list.js", "Projects Page.js"),
            ("projects page-bom.js", "Projects Page.js"),
            ("projects page-print.js", "projects page-logic.js"),
            ("withdraw page-print.js", "Withdraw Page.js"),
        ]
        wrong = [f"{before} باید قبل از {after} بیاید" for before, after in pairs
                 if before in positions and after in positions and positions[before] > positions[after]]
        self.assertEqual(wrong, [], " | ".join(wrong))


if __name__ == "__main__":
    unittest.main()
