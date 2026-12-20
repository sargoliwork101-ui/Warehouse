# -*- coding: utf-8 -*-
"""
@file  Tester/test_js_syntax.py
@brief کامپایل همه فایل‌های فرانت‌اند با Babel خود پروژه (JSX هم بررسی می‌شود)
@note  به Node.js نیاز دارد؛ اگر نصب نباشد تست Skip می‌شود (نه Fail).
"""
import json
import os
import shutil
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS_DIR = os.path.join(ROOT, "static", "js")
BABEL = os.path.join(ROOT, "static", "libs", "babel.min.js")

NODE_SCRIPT = r"""
const Babel = require(process.argv[2]);
const files = JSON.parse(process.argv[3]);
const fs = require('fs');
const results = [];
for (const f of files) {
  try {
    const src = fs.readFileSync(f, 'utf8');
    Babel.transform(src, { presets: ['react'], filename: f });
    results.push({ file: f, ok: true });
  } catch (e) {
    results.push({ file: f, ok: false, error: String(e.message || e).split('\n')[0] });
  }
}
process.stdout.write(JSON.stringify(results));
"""


@unittest.skipIf(shutil.which("node") is None, "Node.js نصب نیست")
class JsSyntaxTest(unittest.TestCase):
    def test_all_frontend_js_compile(self):
        self.assertTrue(os.path.isfile(BABEL), "babel.min.js پروژه پیدا نشد")
        files = sorted(
            os.path.join(dirpath, fn)
            for dirpath, _dirnames, filenames in os.walk(JS_DIR)
            for fn in filenames
            if fn.endswith((".js", ".jsx"))
        )
        script_path = os.path.join(ROOT, "Tester", "_babel_check.js")
        with open(script_path, "w", encoding="utf-8") as fh:
            fh.write(NODE_SCRIPT)
        try:
            out = subprocess.run(
                ["node", script_path, BABEL, json.dumps(files)],
                capture_output=True, text=True, timeout=600,
            )
        finally:
            os.unlink(script_path)
        self.assertEqual(out.returncode, 0, f"اجرای Babel ناموفق: {out.stderr[-500:]}")
        results = json.loads(out.stdout or "[]")
        broken = [f"{os.path.basename(r['file'])}: {r.get('error')}" for r in results if not r["ok"]]
        self.assertEqual(broken, [], "خطای سینتکس در فایل‌های فرانت‌اند: " + " | ".join(broken))


if __name__ == "__main__":
    unittest.main()
