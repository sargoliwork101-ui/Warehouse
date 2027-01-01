@echo off
rem ====================================================================================================
rem نسخه: 0.2.30
rem فایل: installer/build_installer.bat
rem ساخت اینستالر آفلاین با Inno Setup 6 (از build_all.bat یا build_update.bat صدا زده می‌شود).
rem
rem [۰.۲.۱۶] چرا این فایل بازنویسی شد:
rem   روی ویندوز پیام «from was unexpected at this time.» می‌آمد و ساخت با کد ۲۵۵ در نیم‌ثانیه
rem   می‌شکست. علت: cmd.exe هنگام خواندن بلوک‌های پرانتزی یک فایل بچ با خط‌پایان LF یا خط‌های
rem   بسیار بلند، خط را نصف می‌کند و ادامهٔ خط را «دستور» می‌بیند (اینجا ادامهٔ خطِ
rem   سه خط بالاتر با کلمهٔ from شروع می‌شد). پس:
rem     ۱) هیچ بلوک پرانتزی چندخطی نماند؛ همه‌جا goto برچسب‌دار.
rem     ۲) خروجی پایتون به فایل موقت می‌رود و با for /f از «فایل» خوانده می‌شود،
rem        نه از خروجی مستقیم دستور؛ پس پرانتزهای پایتون هیچ‌وقت به cmd نمی‌رسد.
rem     ۳) متن دستورها ASCII است؛ متن فارسی فقط در خط‌های rem می‌آید.
rem     ۴) خط‌پایان فایل CRLF است (در .gitattributes).
rem ====================================================================================================
setlocal enableextensions
cd /d "%~dp0.."
title "H&Y Warehouse - Build offline installer"

set "WORKDIR=%TEMP%\warehouse-build-info"
if not defined TEMP set "WORKDIR=%CD%\release\.build-info"
if not exist "%WORKDIR%" md "%WORKDIR%" >nul 2>&1
set "ISCC_FILE=%WORKDIR%\iscc.txt"
set "SRCDIR_FILE=%WORKDIR%\srcdir.txt"
set "APPVER_FILE=%WORKDIR%\appver.txt"

rem ---------------------------------------------------------------- ۱) کامپایلر Inno Setup 6
set "ISCC=%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
if exist "%ISCC%" goto have_iscc
set "ISCC=%ProgramFiles%\Inno Setup 6\ISCC.exe"
if exist "%ISCC%" goto have_iscc
set "ISCC="
where iscc >"%ISCC_FILE%" 2>nul
for /f "usebackq delims=" %%p in ("%ISCC_FILE%") do set "ISCC=%%p"
if not defined ISCC goto no_iscc
goto have_iscc

:no_iscc
echo [ERROR] Inno Setup 6 ISCC.exe was not found.
echo Install Inno Setup 6 once on this build PC, or copy its installer from
echo another PC and install it. After that, every build works fully offline.
if not defined WAREHOUSE_BUILD_ALL pause
exit /b 1

rem ---------------------------------------------------------------- ۲) پایتون ۳٫۱۲/۳٫۱۳ ۶۴بیتی
:have_iscc
set "PY=py -3.13"
%PY% -c "import struct,sys;sys.exit(0 if sys.version_info[:2] in [(3,12),(3,13)] and struct.calcsize('P')==8 else 1)" >nul 2>&1
if not errorlevel 1 goto have_py
set "PY=python"
python -c "import struct,sys;sys.exit(0 if sys.version_info[:2] in [(3,12),(3,13)] and struct.calcsize('P')==8 else 1)" >nul 2>&1
if not errorlevel 1 goto have_py
echo Python 3.12 or 3.13 64-bit is required.
if not defined WAREHOUSE_BUILD_ALL pause
exit /b 1

rem ---------------------------------------------------------------- ۳) تازه‌ترین پوشهٔ پرتابل
:have_py
%PY% -c "import pathlib;ds=[p for p in pathlib.Path('release').glob('HY-Warehouse-*') if p.is_dir()];print(max(ds,key=lambda p:p.stat().st_mtime) if ds else '')" >"%SRCDIR_FILE%" 2>nul
set "SRCDIR="
for /f "usebackq delims=" %%d in ("%SRCDIR_FILE%") do set "SRCDIR=%%d"
if not defined SRCDIR goto no_srcdir
goto have_srcdir

:no_srcdir
echo [ERROR] No portable build found in release\. Run build_offline.bat first.
if not defined WAREHOUSE_BUILD_ALL pause
exit /b 1

rem ---------------------------------------------------------------- ۴) نسخهٔ کامل X.Y.Z
:have_srcdir
%PY% -c "import re,io;print(re.search(r'\d+\.\d+\.\d+',io.open('server/core/config.py',encoding='utf-8').read(300)).group(0))" >"%APPVER_FILE%" 2>nul
set "APPVER="
for /f "usebackq delims=" %%v in ("%APPVER_FILE%") do set "APPVER=%%v"
if not defined APPVER goto no_appver
goto have_appver

:no_appver
echo [ERROR] Could not read the full version X.Y.Z from config.py.
echo The version must always be written in full.
if not defined WAREHOUSE_BUILD_ALL pause
exit /b 1

rem ---------------------------------------------------------------- ۵) ساخت نصب‌کننده
:have_appver
"%ISCC%" /DAppVersion=%APPVER% "/DSourceDir=%CD%\%SRCDIR%" "%~dp0..\installer\warehouse-installer.iss"
if errorlevel 1 goto iscc_failed
echo Done: release\HY-Warehouse-Setup-%APPVER%.exe
exit /b 0

:iscc_failed
echo [ERROR] Installer build failed.
if not defined WAREHOUSE_BUILD_ALL pause
exit /b 1
