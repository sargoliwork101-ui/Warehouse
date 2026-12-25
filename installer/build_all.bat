@echo off
chcp 65001 >nul
setlocal enableextensions
cd /d "%~dp0.."
title "H&Y Warehouse - Build EXE and offline installer"

set "WAREHOUSE_BUILD_LOG=%~dp0build_all.log"
set "WAREHOUSE_BUILD_ENTRY=%~f0"
set "WAREHOUSE_BUILD_ROOT=%CD%"
set "WAREHOUSE_BUILD_LOGGER=%~dp0build_log.ps1"
set "WAREHOUSE_BUILD_ALL=1"
>"%WAREHOUSE_BUILD_LOG%" echo Build started: %DATE% %TIME%
set "WAREHOUSE_BUILD_NO_TEE="
set "WAREHOUSE_LOGGER_REASON="

where powershell.exe >nul 2>nul
if errorlevel 1 set "WAREHOUSE_LOGGER_REASON=Windows PowerShell was not found"
if not exist "%WAREHOUSE_BUILD_LOGGER%" set "WAREHOUSE_LOGGER_REASON=installer\build_log.ps1 was not found"
if defined WAREHOUSE_LOGGER_REASON goto :fallback_logging

powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%WAREHOUSE_BUILD_LOGGER%" -Mode Start
set "WAREHOUSE_LOGGER_RC=%ERRORLEVEL%"
if not "%WAREHOUSE_LOGGER_RC%"=="0" goto :logger_start_failed
goto :logging_ready

:logger_start_failed
set "WAREHOUSE_LOGGER_REASON=PowerShell log initialization failed with exit code %WAREHOUSE_LOGGER_RC%"
:fallback_logging
set "WAREHOUSE_BUILD_NO_TEE=1"
>"%WAREHOUSE_BUILD_LOG%" echo === Warehouse build log ===
>>"%WAREHOUSE_BUILD_LOG%" echo Started: %DATE% %TIME%
>>"%WAREHOUSE_BUILD_LOG%" echo [WARNING] Live logging is unavailable; using file capture and displaying output after each step.
>>"%WAREHOUSE_BUILD_LOG%" echo Reason: %WAREHOUSE_LOGGER_REASON%
>>"%WAREHOUSE_BUILD_LOG%" echo Entry script: %WAREHOUSE_BUILD_ENTRY%
>>"%WAREHOUSE_BUILD_LOG%" echo Working directory: %WAREHOUSE_BUILD_ROOT%
>>"%WAREHOUSE_BUILD_LOG%" echo Architecture: %PROCESSOR_ARCHITECTURE%
ver >>"%WAREHOUSE_BUILD_LOG%" 2>&1
where node >>"%WAREHOUSE_BUILD_LOG%" 2>&1
node --version >>"%WAREHOUSE_BUILD_LOG%" 2>&1
where py >>"%WAREHOUSE_BUILD_LOG%" 2>&1
py -0p >>"%WAREHOUSE_BUILD_LOG%" 2>&1
where python >>"%WAREHOUSE_BUILD_LOG%" 2>&1
python --version >>"%WAREHOUSE_BUILD_LOG%" 2>&1
where iscc >>"%WAREHOUSE_BUILD_LOG%" 2>&1
goto :logging_ready

:logging_ready
if defined WAREHOUSE_BUILD_NO_TEE echo Build EXE and offline installer - Windows x64
if defined WAREHOUSE_BUILD_NO_TEE echo Log file: "%WAREHOUSE_BUILD_LOG%"

if defined WAREHOUSE_BUILD_NO_TEE echo Step 1 of 2: portable folder and HY-Warehouse.exe (offline_setup)
set "WAREHOUSE_BUILD_STEP=Step 1 of 2: portable folder and HY-Warehouse.exe"
set "WAREHOUSE_BUILD_SCRIPT=%~dp0build_offline.bat"
call :run_step
set "BUILD_RC=%ERRORLEVEL%"
if not "%BUILD_RC%"=="0" goto :failed

if defined WAREHOUSE_BUILD_NO_TEE echo Step 2 of 2: offline installer (Inno Setup 6)
set "WAREHOUSE_BUILD_STEP=Step 2 of 2: offline installer (Inno Setup 6)"
set "WAREHOUSE_BUILD_SCRIPT=%~dp0build_installer.bat"
call :run_step
set "BUILD_RC=%ERRORLEVEL%"
if not "%BUILD_RC%"=="0" goto :failed

if defined WAREHOUSE_BUILD_NO_TEE goto :fallback_success_summary
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%WAREHOUSE_BUILD_LOGGER%" -Mode Finish -ExitCode 0
set "WAREHOUSE_FINISH_RC=%ERRORLEVEL%"
if not "%WAREHOUSE_FINISH_RC%"=="0" goto :finish_logger_warning
goto :success_pause

:fallback_success_summary
>>"%WAREHOUSE_BUILD_LOG%" echo === BUILD SUCCESS exit=0 ended=%DATE% %TIME% ===
goto :success_message

:finish_logger_warning
echo [WARNING] Build succeeded, but the final log summary could not be written.

:success_message
echo.
echo Done: release\HY-Warehouse-Setup-*.exe plus the portable folder and zip.
echo Log saved beside this script: "%WAREHOUSE_BUILD_LOG%"
echo Everything builds and runs fully offline. MySQL server is separate.
:success_pause
pause
exit /b 0

:run_step
if defined WAREHOUSE_BUILD_NO_TEE goto :run_step_file_only
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%WAREHOUSE_BUILD_LOGGER%" -Mode Run -StepName "%WAREHOUSE_BUILD_STEP%" -BatchPath "%WAREHOUSE_BUILD_SCRIPT%"
exit /b %ERRORLEVEL%

:run_step_file_only
>>"%WAREHOUSE_BUILD_LOG%" echo.
>>"%WAREHOUSE_BUILD_LOG%" echo === %WAREHOUSE_BUILD_STEP% START %DATE% %TIME% ===
call "%WAREHOUSE_BUILD_SCRIPT%" >>"%WAREHOUSE_BUILD_LOG%" 2>&1
set "STEP_RC=%ERRORLEVEL%"
>>"%WAREHOUSE_BUILD_LOG%" echo === %WAREHOUSE_BUILD_STEP% END exit=%STEP_RC% %DATE% %TIME% ===
type "%WAREHOUSE_BUILD_LOG%"
exit /b %STEP_RC%

:failed
if defined WAREHOUSE_BUILD_NO_TEE goto :fallback_failure_summary
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%WAREHOUSE_BUILD_LOGGER%" -Mode Finish -ExitCode %BUILD_RC%
set "WAREHOUSE_FINISH_RC=%ERRORLEVEL%"
if not "%WAREHOUSE_FINISH_RC%"=="0" goto :failure_logger_warning
goto :failure_pause

:fallback_failure_summary
>>"%WAREHOUSE_BUILD_LOG%" echo === BUILD FAILED exit=%BUILD_RC% ended=%DATE% %TIME% ===
goto :failure_message

:failure_logger_warning
echo [WARNING] Build failed with code %BUILD_RC%; the final log summary could not be written.

:failure_message
echo.
echo [ERROR] Build failed with exit code %BUILD_RC%.
echo Send this log for diagnosis: "%WAREHOUSE_BUILD_LOG%"
:failure_pause
pause
exit /b %BUILD_RC%
