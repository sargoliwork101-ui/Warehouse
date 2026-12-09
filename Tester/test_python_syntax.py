# -*- coding: utf-8 -*-
"""
@file  Tester/test_python_syntax.py
@brief کامپایل همه فایل‌های پایتون پروژه (خطای سینتکس = سرور بالا نمی‌آید)
"""
import os
import py_compile
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {"Tester", "installer_config", "__pycache__", ".git", "static", "backups", "uploads"}


def python_files():
    found = []
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            if name.endswith(".py"):
                found.append(os.path.join(base, name))
    return sorted(found)


class PythonSyntaxTest(unittest.TestCase):
    def test_all_python_files_compile(self):
        errors = []
        with tempfile.TemporaryDirectory() as tmp:
            for path in python_files():
                try:
                    py_compile.compile(path, cfile=os.path.join(tmp, "x.pyc"), doraise=True)
                except py_compile.PyCompileError as exc:
                    errors.append(f"{os.path.relpath(path, ROOT)}: {exc.msg.strip().splitlines()[-1]}")
        self.assertEqual(errors, [], "خطای سینتکس: " + " | ".join(errors))


if __name__ == "__main__":
    unittest.main()
