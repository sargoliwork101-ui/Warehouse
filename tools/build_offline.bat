@echo off
setlocal
cd /d "%~dp0.."
set "PY=py -3.13"
%PY% -c "import struct,sys; sys.exit(not(sys.version_info[:2] in ((3,12),(3,13)) and struct.calcsize('P')==8))" >nul 2>&1
if errorlevel 1 (
  set "PY=python"
  python -c "import struct,sys; sys.exit(not(sys.version_info[:2] in ((3,12),(3,13)) and struct.calcsize('P')==8))" >nul 2>&1
  if errorlevel 1 (
    echo Python 3.12 or 3.13 64-bit is required for the offline build.
    pause
    exit /b 1
  )
)
%PY% offline_setup.py build
if errorlevel 1 (
  echo Build failed. No online installation was attempted.
  pause
  exit /b 1
)
start "" "%~dp0..\release"
exit /b 0
