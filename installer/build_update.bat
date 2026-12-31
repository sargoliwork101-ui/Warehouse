@echo off
setlocal enableextensions
cd /d "%~dp0.."
title "H&Y Warehouse - Build offline update package"

rem Update-only package: replaces program files on an existing full install;
rem bundled MySQL and WebView2 on the destination stay untouched (see the
rem UpdateOnly branch in warehouse-installer.iss). The full Setup must already
rem be installed on the destination; the update installer refuses otherwise.
rem Inno Setup 6 compiler (ISCC.exe): install once, builds work offline after that.
set "ISCC=%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
if exist "%ISCC%" goto :have_iscc
set "ISCC=%ProgramFiles%\Inno Setup 6\ISCC.exe"
if exist "%ISCC%" goto :have_iscc
for /f "delims=" %%p in ('where iscc 2^>nul') do (set "ISCC=%%p" & goto :have_iscc)
echo [ERROR] Inno Setup 6 ^(ISCC.exe^) was not found.
echo Install Inno Setup 6 once on this build PC, or copy its installer from
echo another PC and install it. After that, every build works fully offline.
pause
exit /b 1

:have_iscc
set "PY=py -3.13"
%PY% -c "import struct,sys; sys.exit(not(sys.version_info[:2] in ((3,12),(3,13)) and struct.calcsize('P')==8))" >nul 2>&1
if errorlevel 1 (
  set "PY=python"
  python -c "import struct,sys; sys.exit(not(sys.version_info[:2] in ((3,12),(3,13)) and struct.calcsize('P')==8))" >nul 2>&1
  if errorlevel 1 (
    echo Python 3.12 or 3.13 64-bit is required.
    pause
    exit /b 1
  )
)

rem Newest portable folder produced by build_offline.bat (release\HY-Warehouse-<hash>)
set "SRCDIR="
for /f "usebackq delims=" %%d in (`%PY% -c "import pathlib;ds=[p for p in pathlib.Path('release').glob('HY-Warehouse-*') if p.is_dir()];print(max(ds,key=lambda p:p.stat().st_mtime) if ds else '')"`) do set "SRCDIR=%%d"
if not defined SRCDIR (
  echo [ERROR] No portable build found in release\. Run build_offline.bat first.
  pause
  exit /b 1
)

rem App version from the config.py header — full X.Y.Z (three parts, never shortened)
set "APPVER="
for /f "usebackq delims=" %%v in (`%PY% -c "import re,io;print(re.search(r'\d+\.\d+\.\d+',io.open('server/core/config.py',encoding='utf-8').read(300)).group(0))"`) do set "APPVER=%%v"
if not defined APPVER (
  echo [ERROR] Could not read the full version (X.Y.Z) from config.py — the version must always be written in full.
  pause
  exit /b 1
)

"%ISCC%" /DUpdateOnly=1 /DAppVersion=%APPVER% "/DSourceDir=%CD%\%SRCDIR%" "%~dp0..\installer\warehouse-installer.iss"
if errorlevel 1 (
  echo [ERROR] Update package build failed.
  pause
  exit /b 1
)
echo Done: release\HY-Warehouse-Update-%APPVER%.exe
exit /b 0
