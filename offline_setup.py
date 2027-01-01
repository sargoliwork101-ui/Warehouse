"""Offline dependency preparation and portable build; no network fallback."""
from __future__ import annotations

import ast
import hashlib
import importlib
import importlib.metadata
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import uuid

ROOT = Path(__file__).resolve().parent
WHEELS = ROOT / 'vendor' / 'app-wheels'
VENV = ROOT / '.warehouse-venv'
PORTABLE_ASSETS = ('index.html', 'static')
SOURCE_FILES = ('warehouse_app.py', 'offline_setup.py', 'reset_users.py',
                'server/__init__.py', 'server/core/__init__.py', 'server/routes/__init__.py',
                'server/core/config.py', 'server/core/database.py', 'server/core/legacy_backup.py',
                'server/core/auth_session.py', 'server/core/auth_utils.py', 'server/core/cors_policy.py',
                'server/core/db_secrets.py', 'server/core/local_mysql.py', 'server/core/precompiled.py',
                'server/core/purchase_excel.py', 'server/core/print_settings.py',
                'server/core/db_migrations.py', 'server/core/custom_icons.py',
                'server/core/parts_query.py', 'server/core/part_codes.py', 'server/core/project_codes.py',
                'server/core/project_rollup.py', 'server/core/project_categories.py', 'server/core/product_stock.py', 'server/core/warehouses.py', 'server/core/warehouse_stock.py',
                'server/core/services.py', 'server/core/desktop_download.py', 'server/core/usd_sources.py',
                'server/core/license_guard.py', 'server/core/_public_key.py',
                'server/core/_vendor_config.py',
                'server/routes/routes_license.py',
                'server/routes/routes.py', 'server/routes/routes_common.py',
                'server/routes/routes_auth.py', 'server/routes/routes_setup.py', 'server/routes/routes_parts.py',
                'server/routes/routes_entry_receipts.py', 'server/routes/routes_projects.py',
                'server/routes/routes_admin.py', 'server/routes/routes_warehouses.py', 'server/routes/routes_backup.py',
                'server/routes/routes_print_settings.py', 'server/routes/routes_icons.py')
CLEAN_DB_CONFIG = "DB_CONFIG = {'host': '127.0.0.1', 'user': 'root', " \
                  "'database': 'HY', 'port': 3306, 'charset': 'utf8mb4', " \
                  "'collation': 'utf8mb4_unicode_ci'}\n"
RUNTIME_MODULES = ('flask', 'mysql.connector', 'requests', 'bs4', 'argon2', '_argon2_cffi_bindings',
                   'webview')
WEBVIEW2_STANDALONE = 'MicrosoftEdgeWebView2RuntimeInstallerX64.exe'


def verify_wheels():
    manifest = WHEELS / 'SHA256SUMS'
    expected = {}
    for line in manifest.read_text(encoding='utf-8').splitlines():
        digest, name = line.split(maxsplit=1)
        name = name.strip()
        if Path(name).name != name or name in expected or not name.endswith('.whl'):
            raise RuntimeError('Invalid offline wheel manifest')
        expected[name] = digest
    if not expected or {p.name for p in WHEELS.glob('*.whl')} != set(expected):
        raise RuntimeError('Offline wheel set is incomplete or contains unexpected files')
    for name, digest in expected.items():
        if hashlib.sha256((WHEELS / name).read_bytes()).hexdigest() != digest:
            raise RuntimeError('Offline package verification failed: ' + name)


def python_in_venv():
    return VENV / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')


def _marker_matches(marker):
    """پشتیبانی از شرط ساده sys_platform == \"...\"؛ شرط ناشناخته True (نصب را واگذار می‌کنیم)."""
    field, op, value = marker.partition('==')
    if field.strip() == 'sys_platform' and op == '==':
        return value.strip().strip('\"\'') == sys.platform
    return True


def runtime_ready():
    try:
        for line in (ROOT / 'requirements' / 'requirements-offline.txt').read_text(encoding='utf-8').splitlines():
            if not line or line.startswith('#'):
                continue
            spec, semicolon, marker = line.partition(';')
            if semicolon and not _marker_matches(marker.strip()):
                continue # بسته شرطیِ مخصوص پلتفرم دیگر؛ اینجا لازم نیست
            name, version = spec.split('==', 1)
            if importlib.metadata.version(name.strip()) != version.strip():
                return False
        for name in RUNTIME_MODULES:
            importlib.import_module(name)
        return True
    except (ImportError, OSError, ValueError, importlib.metadata.PackageNotFoundError):
        return False


def prepare_venv(build=False):
    """Create only our own environment and install exclusively from local wheels."""
    verify_wheels()
    marker = VENV / '.warehouse-managed'
    if VENV.exists() and not marker.is_file():
        raise RuntimeError('Existing .warehouse-venv is not managed by this program; it was not modified')
    if not VENV.exists():
        subprocess.run([sys.executable, '-m', 'venv', str(VENV)], check=True)
        marker.write_text('Managed by H&Y Warehouse\n', encoding='utf-8')
    py = python_in_venv()
    if not py.is_file():
        raise RuntimeError('Offline environment is incomplete; fix or remove .warehouse-venv and try again')
    req = ROOT / 'requirements' / ('requirements-build-offline.txt' if build else 'requirements-offline.txt')
    env = {key: value for key, value in os.environ.items() if not key.upper().startswith('PIP_')}
    env['PIP_CONFIG_FILE'] = os.devnull
    subprocess.run([str(py), '-m', 'pip', 'install', '--no-index', '--only-binary=:all:',
                    '--disable-pip-version-check', '--find-links', str(WHEELS), '-r', str(req)],
                   check=True, cwd=str(ROOT), env=env)
    return py


def _stage_stamp(req_name):
    """اثر انگشت محیط سالم (۰.۱۱۴): requirements + manifest + وضعیت wheel ها + پایتون venv.
    تا این مقدار عوض نشود، verify_wheels و pip در هر بار اجرا لازم نیست."""
    digest = hashlib.sha256()
    digest.update((ROOT / 'requirements' / req_name).read_bytes())
    digest.update((WHEELS / 'SHA256SUMS').read_bytes())
    for wheel in sorted(WHEELS.glob('*.whl')):
        stat = wheel.stat()
        digest.update(f'{wheel.name}:{stat.st_size}:{int(stat.st_mtime)}'.encode('utf-8'))
    digest.update(str(python_in_venv()).encode('utf-8'))
    return digest.hexdigest()


def ensure_venv_ready(build=False):
    """آماده‌سازی سریع محیط: اگر اثر انگشت سالم است همان را برمی‌گرداند (بدون hash و pip)؛
    وگرنه مسیر کامل verify_wheels + pip را اجرا و اثر انگشت را تازه می‌کند.
    خودِِ runtime_ready در فرایند اجرا می‌ماند تا شکستنِ نصب‌شده همچنان ترمیم شود."""
    req_name = 'requirements-build-offline.txt' if build else 'requirements-offline.txt'
    stamp = VENV / '.warehouse-stamp'
    try:
        if (stamp.is_file()
                and stamp.read_text(encoding='utf-8') == _stage_stamp(req_name)
                and python_in_venv().is_file()
                and (VENV / '.warehouse-managed').is_file()):
            return python_in_venv()
    except OSError:
        pass
    py = prepare_venv(build=build)
    try:
        stamp.write_text(_stage_stamp(req_name), encoding='utf-8')
    except OSError:
        pass
    return py


def ensure_runtime_for_script():
    """When invoked directly, use existing imports or restart in the local offline environment."""
    if Path(sys.prefix).resolve() == VENV.resolve():
        if not runtime_ready():
            prepare_venv()
            if not runtime_ready():
                raise RuntimeError('Offline packages failed to import after installation')
        return
    py = ensure_venv_ready()
    raise SystemExit(subprocess.call([str(py), str(ROOT / 'warehouse_app.py'), *sys.argv[1:]], cwd=str(ROOT)))


def stage_sources(stage):
    """Only explicit program files are staged; local DB credentials never enter the executable."""
    stage.mkdir(parents=True)
    for name in SOURCE_FILES:
        source = ROOT / name
        if source.is_symlink() or not source.is_file():
            raise RuntimeError('Missing or unsafe source file: ' + name)
        destination = stage / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        if Path(name).name != 'config.py':
            shutil.copy2(source, destination)
            continue
        text = source.read_text(encoding='utf-8')
        tree = ast.parse(text)
        assignments = [node for node in tree.body if isinstance(node, ast.Assign)
                       and any(isinstance(t, ast.Name) and t.id == 'DB_CONFIG' for t in node.targets)]
        if len(assignments) != 1 or len(assignments[0].targets) != 1:
            raise RuntimeError('Cannot safely remove local database settings from config.py')
        node = assignments[0]
        lines = text.splitlines(keepends=True)
        lines[node.lineno - 1:node.end_lineno] = [CLEAN_DB_CONFIG]
        destination.write_text(''.join(lines), encoding='utf-8')


def copy_portable_assets(destination):
    """Copy only shipped frontend files, not arbitrary user files in the static tree."""
    names = (ROOT / 'requirements' / 'offline-assets.txt').read_text(encoding='utf-8').splitlines()
    if not names or 'index.html' not in names or len(names) != len(set(names)):
        raise RuntimeError('Invalid offline asset manifest')
    for name in names:
        relative = Path(name)
        if relative.is_absolute() or '..' in relative.parts or not (name == 'index.html' or name.startswith('static/')):
            raise RuntimeError('Invalid asset path: ' + name)
        source = ROOT / relative
        if any((ROOT.joinpath(*relative.parts[:i])).is_symlink() for i in range(1, len(relative.parts)+1)):
            raise RuntimeError('Unsafe symbolic link: ' + name)
        if not source.is_file():
            raise RuntimeError('Missing frontend file: ' + name)
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)


def is_windows():
    return os.name == 'nt'


def require_offline_bundles():
    """بررسی اول بیلد: هر دو بستهٔ همراه باید باشند؛ نبودنشان خطای صریح است.

    نصب روی سیستم خام بدون اینترنت باید با همان Setup کامل شود: MySQL داخلی
    از vendor/mysql و نصب‌کنندهٔ کامل WebView2 (Evergreen Standalone) از
    vendor/webview2. فایل کوچک Bootstrapper به کار نمی‌آید چون هنگام نصب
    از اینترنت دانلود می‌کند. جای‌گذاری دستی هر دو در INSTALL_GUIDE آمده است.
    این چک در ابتدای build_portable اجرا می‌شود تا بیلدِ چنددقیقه‌ای PyInstaller
    پیش از خطای نبودن فایل‌ها وقت تلف نکند.
    """
    bundled_mysql = ROOT / 'vendor' / 'mysql'
    webview2_runtime = ROOT / 'vendor' / 'webview2' / WEBVIEW2_STANDALONE
    problems = []
    if not (bundled_mysql / 'bin' / 'mysqld.exe').is_file():
        problems.append(
            'Bundled MySQL not found: extract mysql-8.0.x-winx64.zip into vendor/mysql '
            'so vendor/mysql/bin/mysqld.exe exists (see installer/INSTALL_GUIDE.md). '
            'The offline installer build requires it.')
    if not webview2_runtime.is_file():
        problems.append(
            'WebView2 standalone runtime not found: download the Evergreen Standalone Installer '
            f'({WEBVIEW2_STANDALONE}) and place it in vendor/webview2/ '
            '(see installer/INSTALL_GUIDE.md). The offline installer build requires it; '
            'the small bootstrapper needs internet and is not accepted.')
    if problems:
        # هر دو مسیر جاافتاده در یک پیام می‌آیند تا با یک بار بیلد هر دو اصلاح شوند.
        raise RuntimeError('Offline bundles missing: ' + ' | '.join(problems))
    if bundled_mysql.is_symlink():
        raise RuntimeError('Unsafe symbolic link: vendor/mysql')
    if webview2_runtime.is_symlink():
        raise RuntimeError('Unsafe symbolic link: vendor/webview2 runtime installer')
    return bundled_mysql, webview2_runtime


def bundle_offline_extras(built):
    """بسته‌های همراهِ آفلاین را داخل خروجی می‌گذارد؛ نبودن هر کدام خطای صریح است."""
    bundled_mysql, webview2_runtime = require_offline_bundles()
    shutil.copytree(
        bundled_mysql,
        built / 'mysql',
        ignore=shutil.ignore_patterns('data', '*.log', '*.pid'),
        dirs_exist_ok=True,
    )
    print('Bundled portable MySQL from vendor/mysql into build.')
    (built / 'webview2').mkdir(parents=True, exist_ok=True)
    shutil.copy2(webview2_runtime, built / 'webview2' / WEBVIEW2_STANDALONE)
    print('Bundled WebView2 standalone runtime from vendor/webview2 into build.')


def build_portable():
    """Build in a temporary directory and publish to a new folder and zip, never overwrite user data."""
    if not is_windows():
        raise RuntimeError('Building a Windows executable requires Windows and 64-bit Python')
    if sys.version_info[:2] not in ((3, 12), (3, 13)):
        raise RuntimeError('Building a Windows executable requires 64-bit Python 3.12 or 3.13')
    require_offline_bundles()
    py = prepare_venv(build=True)
    output_root = ROOT / 'release'
    output_root.mkdir(exist_ok=True)
    name = 'HY-Warehouse-' + uuid.uuid4().hex[:12]
    destination = output_root / name
    with tempfile.TemporaryDirectory(prefix='warehouse-build-') as tmp:
        base = Path(tmp)
        stage = base / 'source'
        stage_sources(stage)
        command = [str(py), '-m', 'PyInstaller', '--noconfirm', '--clean', '--onedir',
                   '--noconsole',
                   '--name', 'HY-Warehouse',
                   '--icon', str(ROOT / 'installer' / 'warehouse.ico'),
                   '--add-data', str(ROOT / 'installer' / 'warehouse.ico') + os.pathsep + 'installer',
                   '--distpath', str(base / 'dist'),
                   '--workpath', str(base / 'work'), '--specpath', str(base / 'spec'),
                   '--collect-all', 'argon2', '--collect-all', '_argon2_cffi_bindings',
                   '--collect-submodules', 'mysql.connector',
                   '--hidden-import', 'webview.platforms.winforms',
                   '--hidden-import', 'webview.platforms.edgechromium',
                   '--hidden-import', 'clr',
                   str(stage / 'warehouse_app.py')]
        subprocess.run(command, cwd=str(stage), check=True)
        built = base / 'dist' / 'HY-Warehouse'
        if not built.is_dir() or not any((built / x).is_file() for x in ('HY-Warehouse.exe', 'HY-Warehouse')):
            raise RuntimeError('Portable executable was not produced')
        copy_portable_assets(built)
        bundle_offline_extras(built)
        (built / 'server_config.example.json').write_text(
            '{\n  "host": "127.0.0.1",\n  "user": "root",\n'
            '  "database": "HY",\n  "port": 3306\n}\n', encoding='utf-8')
        (built / 'configure_database.bat').write_bytes(
            b'@echo off\r\ncd /d "%~dp0"\r\nstart "" /wait "%~dp0HY-Warehouse.exe" --configure-db\r\npause\r\n'
        )
        (built / 'reset_users.bat').write_bytes(
            b'@echo off\r\ncd /d "%~dp0"\r\nstart "" /wait "%~dp0HY-Warehouse.exe" --reset-users\r\npause\r\n'
        )
        shutil.copytree(built, destination)
    archive = shutil.make_archive(str(destination), 'zip', root_dir=str(output_root), base_dir=name)
    print('Portable folder:', destination)
    print('Offline zip:', archive)
    print('Bundled MySQL and WebView2 runtime are included, so the installer works fully offline on a clean machine. Existing server settings and database were not copied.')
    return destination, Path(archive)


def main():
    try:
        action = sys.argv[1] if len(sys.argv) > 1 else 'run'
        if action == 'run':
            py = ensure_venv_ready()
            return subprocess.call([str(py), str(ROOT / 'warehouse_app.py'), *sys.argv[2:]], cwd=str(ROOT))
        if action == 'build':
            build_portable()
            return 0
        raise ValueError('Use run or build')
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as exc:
        print('Offline setup failed:', exc, file=sys.stderr)
        print('No online installation was attempted. Verify Python, local packages and the installation guide.', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
