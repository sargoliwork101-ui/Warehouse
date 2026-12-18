# -*- coding: utf-8 -*-
"""
@file  Tester/test_api_contract.py
@brief تطبیق قرارداد فرانت‌اند و بک‌اند: هر آدرسی که فرانت صدا می‌زند باید در ماژول‌های routes*.py باشد
@note  `fetchAPI` در فرانت، خودش پیشوند `/api` را اضافه می‌کند؛ مسیرهای پویا نرمال می‌شوند.
"""
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def route_files():
    """همهٔ فایل‌های مسیر: routes.py و ماژول‌های routes_*.py"""
    routes_dir = os.path.join(ROOT, "server", "routes")
    return [os.path.join(routes_dir, name) for name in sorted(os.listdir(routes_dir))
            if name.startswith("routes") and name.endswith(".py")]

ROUTES = route_files()
JS_DIR = os.path.join(ROOT, "static", "js")

ROUTE_RE = re.compile(r"@app\.route\(\s*['\"]([^'\"]+)['\"]\s*(?:,\s*methods=\[([^\]]*)\])?")
CALL_RE = re.compile(r"fetchAPI\(\s*[`'\"]([^`'\"]+)")


def normalize(path):
    path = path.split("?")[0]
    path = re.sub(r"\$\{[^}]+\}", "<>", path)
    path = re.sub(r"<[^>]+>", "<>", path)
    return path.rstrip("/") or "/"


def backend_routes():
    """نگاشت مسیر → مجموعه متدها"""
    routes = {}
    for filename in ROUTES:
        with open(filename, encoding="utf-8") as fh:
            for path, methods in ROUTE_RE.findall(fh.read()):
                methods = {m.strip().strip("'\"") for m in methods.split(",")} if methods else {"GET"}
                routes.setdefault(normalize(path), set()).update(methods)
    return routes


def frontend_calls():
    calls = {}
    for dirpath, _dirnames, filenames in os.walk(JS_DIR):
        for name in sorted(filenames):
            path = os.path.join(dirpath, name)
            if not name.endswith((".js", ".jsx")):
                continue
            rel = os.path.relpath(path, JS_DIR).replace(os.sep, "/")
            with open(path, encoding="utf-8") as fh:
                for raw in CALL_RE.findall(fh.read()):
                    calls.setdefault("/api" + normalize(raw), set()).add(rel)
    return calls


class ApiContractTest(unittest.TestCase):
    def test_every_frontend_call_has_backend_route(self):
        routes = backend_routes()
        orphan = {p: sorted(files) for p, files in frontend_calls().items() if p not in routes}
        self.maxDiff = None
        self.assertEqual(
            orphan, {},
            "این آدرس‌ها در فرانت صدا زده می‌شوند ولی در routes.py نیستند: " + str(orphan),
        )

    def test_no_duplicate_route_with_same_methods(self):
        seen, dupes = {}, []
        for filename in ROUTES:
            with open(filename, encoding="utf-8") as fh:
                for path, methods in ROUTE_RE.findall(fh.read()):
                    key = normalize(path)
                    method_set = {m.strip().strip("'\"") for m in methods.split(",")} if methods else {"GET"}
                    overlap = seen.get(key, set()) & method_set
                    if overlap:
                        dupes.append(f"{key} {sorted(overlap)}")
                    seen[key] = seen.get(key, set()) | method_set
        self.assertEqual(dupes, [], f"مسیر تکراری با همان متد در routes.py: {dupes}")


if __name__ == "__main__":
    unittest.main()
