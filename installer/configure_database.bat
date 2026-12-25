@echo off
setlocal
cd /d "%~dp0.."
if exist "%~dp0..\.warehouse-venv\Scripts\python.exe" (
  "%~dp0..\.warehouse-venv\Scripts\python.exe" "%~dp0..\warehouse_app.py" --configure-db
) else (
  where py >nul 2>&1
  if errorlevel 1 (
    python "%~dp0..\warehouse_app.py" --configure-db
  ) else (
    py -3.13 "%~dp0..\warehouse_app.py" --configure-db
  )
)
pause
