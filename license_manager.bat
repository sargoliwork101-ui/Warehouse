@echo off
cd /d "%~dp0"
rem H&Y Warehouse seller license panel (فقط روی کامپیوتر فروشنده)
py -3.13 license_tool\manager.py %*
if errorlevel 1 python license_tool\manager.py %*
pause
