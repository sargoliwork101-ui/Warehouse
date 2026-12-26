# -*- coding: utf-8 -*-
"""
@file  Tester/test_frontend_boot.py
@brief تست ضدبازگشت «گیر کردن روی صفحه H&Y SYSTEM INITIALIZING»
@note  ریشهٔ باگ: تنظیمات (`/settings/config`) فقط یک‌بار و قبل از ورود گرفته می‌شد؛
       با فعال شدن توکن، آن درخواست ۴۰۱ می‌خورد و `globalConfig` هیچ‌وقت پر نمی‌شد.
       پس این تست تضمین می‌کند درخواست تنظیمات به ورود کاربر گره خورده باشد و
       صفحهٔ لودینگ فقط برای کاربر وارد‌شده نمایش داده شود.
"""
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIN_APP = os.path.join(ROOT, "static", "js", "core/main-application.js")


def read_main_app():
    with open(MAIN_APP, encoding="utf-8") as fh:
        return fh.read()


class FrontendBootTest(unittest.TestCase):
    def test_config_is_fetched_after_login(self):
        source = read_main_app()
        effects = re.findall(r"useEffect\(\(\) => \{(.*?)\n\s*\}, \[(.*?)\]\);", source, re.DOTALL)
        config_effects = [(body, deps) for body, deps in effects if "settings/config" in body]
        self.assertTrue(config_effects, "درخواست /settings/config در هیچ useEffect‌ای پیدا نشد")
        for body, deps in config_effects:
            self.assertIn("user", deps, "درخواست تنظیمات به ورود کاربر گره نخورده (دوباره روی لودینگ گیر می‌کند)")
            self.assertIn("if (!user)", body, "بدون بررسی ورود، درخواست تنظیمات قبل از لاگین ۴۰۱ می‌شود")

    def test_loading_screen_requires_logged_in_user(self):
        source = read_main_app()
        self.assertNotRegex(
            source,
            r"if \(!globalConfig\) return\s*<div[^>]*>H&Y SYSTEM INITIALIZING",
            "صفحهٔ لودینگ باید فقط برای کاربر وارد‌شده نمایش داده شود (user && !globalConfig)",
        )
        self.assertIn("user && !globalConfig", source)

    def test_login_page_renders_before_config(self):
        """صفحه ورود نباید به تنظیمات وابسته باشد؛ وگرنه کاربر هیچ‌وقت فرم را نمی‌بیند."""
        source = read_main_app()
        # از ۰.۱۶۹ بلوک بی‌نشست اول وضعیت لایسنس را چک می‌کند (لودینگ/دروازهٔ فعال‌سازی) و بعد LoginPage؛
        # پنجرهٔ جست‌وجو به اندازهٔ همان بلوک دروازه باز شد، اصل قفل تست دست نخورده است.
        login_return = re.search(r"if \(!user\)(.{0,2000}?)LoginPage", source, re.DOTALL)
        self.assertIsNotNone(login_return, "بازگشت صفحهٔ ورود برای کاربر بدون نشست پیدا نشد")


if __name__ == "__main__":
    unittest.main()
