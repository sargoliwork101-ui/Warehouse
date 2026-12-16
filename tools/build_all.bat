@echo off
chcp 65001 >nul
setlocal enableextensions
cd /d "%~dp0.."
title "H&Y Warehouse - Build EXE and offline installer"

echo Build EXE and offline installer - Windows x64
echo Step 1 of 2: portable folder and HY-Warehouse.exe (offline_setup)
call "%~dp0build_offline.bat"
if errorlevel 1 exit /b 1
echo Step 2 of 2: offline installer (Inno Setup 6)
call "%~dp0build_installer.bat"
if errorlevel 1 exit /b 1
echo.
echo Done: release\HY-Warehouse-Setup-*.exe plus the portable folder and zip.
echo Everything builds and runs fully offline. MySQL server is separate.
pause
exit /b 0
