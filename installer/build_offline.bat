@echo off
setlocal
cd /d "%~dp0.."
rem Frontend precompile: rebuild static/compiled from static/js when Node.js is available (auto, every build).
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found - using the committed static/compiled output.
) else (
  node installer\build_jsx.js
  if errorlevel 1 (
    echo Frontend build failed. Fix the files in static/js and build again.
    if not defined WAREHOUSE_BUILD_ALL pause
    exit /b 1
  )
)
set "PY=py -3.13"
%PY% -c "import struct,sys; sys.exit(not(sys.version_info[:2] in ((3,12),(3,13)) and struct.calcsize('P')==8))" >nul 2>&1
if errorlevel 1 (
  set "PY=python"
  python -c "import struct,sys; sys.exit(not(sys.version_info[:2] in ((3,12),(3,13)) and struct.calcsize('P')==8))" >nul 2>&1
  if errorlevel 1 (
    echo Python 3.12 or 3.13 64-bit is required for the offline build.
    if not defined WAREHOUSE_BUILD_ALL pause
    exit /b 1
  )
)
rem همگام‌سازی کلید عمومی لایسنس فروشنده با سورس، قبل از ساخت EXE (ابزار فروشنده هرگز وارد EXE نمی‌شود)
if exist license_tool\manager.py (
  %PY% license_tool\manager.py --sync-before-build
  if errorlevel 1 (
    echo License public-key sync failed. Run license_manager.bat first.
    if not defined WAREHOUSE_BUILD_ALL pause
    exit /b 1
  )
)
%PY% offline_setup.py build
if errorlevel 1 (
  echo Build failed. No online installation was attempted.
  if not defined WAREHOUSE_BUILD_ALL pause
  exit /b 1
)
start "" "%~dp0..\release"
exit /b 0
