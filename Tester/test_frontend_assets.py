# -*- coding: utf-8 -*-
"""
@file  Tester/test_frontend_assets.py
@brief بررسی دارایی‌های فرانت‌اند: هر فایلی که index.html صدا می‌زند باید واقعاً وجود داشته باشد
       (با حساسیت به بزرگی/کوچکی حرف — روی لینوکس و سرور اشتباه بودن حرف = فایل ۴۰۴)
       و هیچ منبع اینترنتی فعال (CDN) نباید بارگذاری شود.
@note  بدون اینترنت اجرا می‌شود.
"""
import os
import re
import unittest
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, "index.html")

TAG_RE = re.compile(r"<(script|link)\b[^>]*?(?:src|href)=\"([^\"]+)\"[^>]*>", re.IGNORECASE)


def read_index():
    with open(INDEX, encoding="utf-8") as fh:
        return fh.read()


def strip_html_comments(html):
    return re.sub(r"<!--.*?-->", "", html, flags=re.DOTALL)


def local_references():
    """فهرست ارجاع‌های لوکال (شروع با /) از index.html، خارج از کامنت‌ها"""
    html = strip_html_comments(read_index())
    refs = []
    for _tag, url in TAG_RE.findall(html):
        if url.startswith("/"):
            refs.append(urllib.parse.unquote(url))
    return refs


def resolve(ref):
    """تبدیل مسیر URL به مسیر فایل روی دیسک"""
    return os.path.join(ROOT, ref.lstrip("/").replace("/", os.sep))


class FrontendAssetsTest(unittest.TestCase):
    def test_no_active_external_resource(self):
        """قانون ۹: برنامه باید آفلاین باشد؛ هیچ CDN فعالی مجاز نیست."""
        html = strip_html_comments(read_index())
        external = [u for _t, u in TAG_RE.findall(html) if u.startswith(("http://", "https://", "//"))]
        self.assertEqual(external, [], f"منبع اینترنتی فعال در index.html: {external}")

    def test_every_local_reference_exists(self):
        missing = []
        for ref in local_references():
            path = resolve(ref)
            if not os.path.isfile(path):
                missing.append(ref)
        self.assertEqual(missing, [], "این فایل‌ها در index.html صدا زده شده‌اند ولی وجود ندارند: " + ", ".join(missing))

    def test_case_sensitive_match(self):
        """روی سیستم فایل حساس به حرف، نام فایل باید دقیقاً یکی باشد (مثل Log Page-Logic.js)."""
        problems = []
        for ref in local_references():
            path = resolve(ref)
            folder = os.path.dirname(path)
            base = os.path.basename(path)
            if not os.path.isdir(folder):
                continue
            names = os.listdir(folder)
            if base not in names:
                similar = [n for n in names if n.lower() == base.lower()]
                if similar:
                    problems.append(f"{ref}  →  روی دیسک: {similar[0]}")
        self.assertEqual(problems, [], "نام فایل با حرف بزرگ/کوچک متفاوت است: " + " | ".join(problems))


if __name__ == "__main__":
    unittest.main()
