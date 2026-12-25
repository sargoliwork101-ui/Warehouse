@echo off
setlocal
rem Standalone guard: save this BAT beside the project before updating.
set "WAREHOUSE_GUARD_FILE=%~f0"
set "WAREHOUSE_GUARD_ROOT=%~dp0"
if not exist "%~dp0warehouse_app.py" if exist "%~dp0..\warehouse_app.py" set "WAREHOUSE_GUARD_ROOT=%~dp0..\"
set "GUARD_RUN=import os;exec(compile(open(os.environ['WAREHOUSE_GUARD_FILE'],encoding='utf-8').read().split('#'+'__WAREHOUSE_GUARD_PYTHON__',1)[1],'<warehouse-guard>','exec'))"
if exist "%WAREHOUSE_GUARD_ROOT%.warehouse-venv\Scripts\python.exe" goto managed
py -3.13 -c "import sys" >nul 2>&1
if not errorlevel 1 goto launcher
python -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 goto python
 echo Python 3.8 or later is required. Nothing was changed.
set "RESULT=1"
goto finish
:managed
"%WAREHOUSE_GUARD_ROOT%.warehouse-venv\Scripts\python.exe" -c "%GUARD_RUN%"
goto result
:launcher
py -3.13 -c "%GUARD_RUN%"
goto result
:python
python -c "%GUARD_RUN%"
:result
set "RESULT=%ERRORLEVEL%"
:finish
pause
exit /b %RESULT%
#__WAREHOUSE_GUARD_PYTHON__
"""Back up connection settings before an update and restore only missing files.

Windows DPAPI protects the backup using the current user account. This helper
never executes git, installs packages, changes a database, or overwrites files.
"""
from __future__ import annotations

import ctypes
import hashlib
import os
from pathlib import Path
import shutil
import time
import uuid

NAMES = ('server_config.json', 'server_config.secure.json')
PREFIX = b'HY-Warehouse-Config-v1\x00'
MAX_FILE = 1024 * 1024


class GuardError(RuntimeError):
    pass


def _dpapi(value, decrypt):
    if os.name != 'nt':
        raise GuardError('Windows account protection is not available on this system.')
    from ctypes import wintypes

    class Blob(ctypes.Structure):
        _fields_ = [('cbData', wintypes.DWORD), ('pbData', ctypes.POINTER(ctypes.c_byte))]

    crypt32 = ctypes.WinDLL('crypt32', use_last_error=True)
    kernel32 = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel32.LocalFree.argtypes = [ctypes.c_void_p]
    kernel32.LocalFree.restype = ctypes.c_void_p
    buffer = ctypes.create_string_buffer(value, max(1, len(value)))
    source = Blob(len(value), ctypes.cast(buffer, ctypes.POINTER(ctypes.c_byte)))
    result = Blob()
    if decrypt:
        fn = crypt32.CryptUnprotectData
        fn.argtypes = [ctypes.POINTER(Blob), ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p,
                       ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(Blob)]
    else:
        fn = crypt32.CryptProtectData
        fn.argtypes = [ctypes.POINTER(Blob), wintypes.LPCWSTR, ctypes.c_void_p, ctypes.c_void_p,
                       ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(Blob)]
    fn.restype = wintypes.BOOL
    if not fn(ctypes.byref(source), None, None, None, None, 1, ctypes.byref(result)):
        raise GuardError('Windows could not protect or open the backup for this account.')
    try:
        return ctypes.string_at(result.pbData, result.cbData)
    finally:
        kernel32.LocalFree(result.pbData)


def protect(value):
    return _dpapi(value, False)


def unprotect(value):
    return _dpapi(value, True)


def _label(name):
    return PREFIX + name.encode('ascii') + b'\x00'


def _project_backups(project, backup_root):
    normalized = os.path.normcase(os.path.abspath(str(project)))
    project_hash = hashlib.sha256(normalized.encode('utf-8')).hexdigest()
    return Path(backup_root) / project_hash


def _read_stable(path):
    if path.is_symlink() or not path.is_file():
        raise GuardError('A settings file is not a normal file; nothing was changed.')
    before = path.stat()
    if before.st_size > MAX_FILE:
        raise GuardError('A settings file is unexpectedly large; nothing was changed.')
    data = path.read_bytes()
    after = path.stat()
    if (before.st_size, before.st_mtime_ns) != (after.st_size, after.st_mtime_ns) or len(data) != before.st_size:
        raise GuardError('Settings changed while reading. Stop the program and try again.')
    return data


def _write_new(path, data):
    with path.open('xb') as stream:
        try:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        except BaseException:
            stream.close()
            try:
                path.unlink()
            except OSError:
                pass
            raise


def backup_config(project, backup_root):
    project = Path(project)
    source = [name for name in NAMES if (project / name).exists() or (project / name).is_symlink()]
    if not source:
        raise GuardError('No connection settings were found. No backup was created.')
    payloads = {name: _read_stable(project / name) for name in source}
    parent = _project_backups(project, backup_root)
    parent.mkdir(parents=True, exist_ok=True)
    folder = parent / (str(time.time_ns()).zfill(20) + '-' + uuid.uuid4().hex)
    folder.mkdir()
    try:
        for name, data in payloads.items():
            tagged = _label(name) + data
            protected = protect(tagged)
            if unprotect(protected) != tagged:
                raise GuardError('Backup verification failed. Original files were not changed.')
            _write_new(folder / (name + '.dpapi'), protected)
        _write_new(folder / 'COMPLETE', b'HY-Warehouse-Config-v1\n')
        return folder
    except Exception:
        shutil.rmtree(folder, ignore_errors=True)
        raise


def restore_config(project, backup_root):
    project = Path(project)
    parent = _project_backups(project, backup_root)
    if not parent.is_dir():
        raise GuardError('No backup for this project folder was found.')
    candidates = sorted((p for p in parent.iterdir() if p.is_dir() and (p / 'COMPLETE').is_file()), reverse=True)
    if not candidates:
        raise GuardError('No completed backup for this project folder was found.')
    folder = candidates[0]
    present = [name for name in NAMES if (folder / (name + '.dpapi')).is_file()]
    if not present:
        raise GuardError('The latest backup contains no settings.')
    skipped = [name for name in present if (project / name).exists() or (project / name).is_symlink()]
    missing = [name for name in present if name not in skipped]
    decoded = {}
    try:
        for name in missing:
            tagged = unprotect((folder / (name + '.dpapi')).read_bytes())
            label = _label(name)
            if not tagged.startswith(label):
                raise GuardError('The backup contents do not match the expected file.')
            decoded[name] = tagged[len(label):]
    except Exception as exc:
        raise GuardError('The backup cannot be opened for this Windows account; no files were restored.') from exc
    restored = []
    for name in missing:
        try:
            _write_new(project / name, decoded[name])
            restored.append(name)
        except FileExistsError:
            skipped.append(name)
        except OSError as exc:
            raise GuardError('Could not restore every file. Check the project folder before retrying.') from exc
    return restored, skipped


def main():
    if os.name != 'nt':
        print('This helper requires Windows. Nothing was changed.')
        return 1
    localappdata = os.environ.get('LOCALAPPDATA')
    root = os.environ.get('WAREHOUSE_GUARD_ROOT')
    if not localappdata or not root:
        print('Windows account or project folder is unavailable. Nothing was changed.')
        return 1
    project = Path(root).resolve()
    if not (project / 'warehouse_app.py').is_file():
        print('Put this BAT in the project folder before running it. Nothing was changed.')
        return 1
    backup_root = Path(localappdata) / 'HY-Warehouse' / 'config-backups'
    print('Stop the Warehouse program on this computer first.')
    print('B = save a protected backup BEFORE updating; R = restore missing settings AFTER updating.')
    print('Use the same Windows account and project folder for both steps.')
    try:
        action = input('Choose B or R (anything else cancels): ').strip().upper()
        if action == 'B':
            folder = backup_config(project, backup_root)
            print('Protected backup saved and verified:', folder)
            print('Keep this BAT outside any update that may replace it. Then update the project.')
            print('After updating, run it again and choose R. Existing settings will not be overwritten.')
            return 0
        if action == 'R':
            restored, skipped = restore_config(project, backup_root)
            print('Restored:', ', '.join(restored) if restored else 'none')
            print('Already present and not overwritten:', ', '.join(skipped) if skipped else 'none')
            print('This restores the old file as it was; a legacy file may contain a readable password.')
            print('The backup itself remains protected. Check the MySQL connection before use.')
            return 0
        print('Cancelled. Nothing was changed.')
        return 1
    except (GuardError, OSError, ValueError, EOFError, KeyboardInterrupt) as exc:
        print('Could not complete the operation:', str(exc))
        print('Check the files and the Windows account. Do not remove existing settings.')
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
