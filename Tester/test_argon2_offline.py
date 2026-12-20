"""The password-hashing dependency can be installed without network access."""
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
WHEELS = ROOT / 'vendor/password-wheels'


class OfflineArgonTest(unittest.TestCase):
    def test_wheel_manifest_matches(self):
        for line in (WHEELS/'SHA256SUMS').read_text().splitlines():
            digest, name = line.split(maxsplit=1)
            self.assertEqual(hashlib.sha256((WHEELS/name.strip()).read_bytes()).hexdigest(), digest, name)

    def test_install_and_use_from_local_wheels_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run([sys.executable,'-m','venv',tmp],check=True,capture_output=True,text=True,timeout=60)
            py=Path(tmp)/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
            result=subprocess.run([str(py),'-m','pip','install','--no-index','--find-links',str(WHEELS),'-r',str(ROOT/'requirements'/'requirements-password-offline.txt')],capture_output=True,text=True,timeout=90)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
            result=subprocess.run([str(py),'-c',"from argon2 import PasswordHasher; p=PasswordHasher(); h=p.hash('test'); assert p.verify(h,'test')"],capture_output=True,text=True,timeout=30)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
