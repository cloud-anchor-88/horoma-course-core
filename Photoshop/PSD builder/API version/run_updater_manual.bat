@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
set "PYTHON_EXE=python"
set "LAUNCHER=%SCRIPT_DIR%manual_updater_launcher.py"

if not exist "%LAUNCHER%" (
echo Could not find manual_updater_launcher.py
echo Expected at: %LAUNCHER%
pause
exit /b 1
)

%PYTHON_EXE% "%LAUNCHER%"

set "EXIT_CODE=%ERRORLEVEL%"

echo.
echo Exit code: %EXIT_CODE%
pause
exit /b %EXIT_CODE%
