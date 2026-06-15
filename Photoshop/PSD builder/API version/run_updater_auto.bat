@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
set "PYTHON_EXE=python"
set "LAUNCHER=%SCRIPT_DIR%auto_updater_launcher.py"

if "%~1"=="" (
    echo Usage:
    echo run_updater_auto.bat "C:\full\path\to\render_output.jpg"
    pause
    exit /b 1
)

if not exist "%LAUNCHER%" (
    echo Could not find auto_updater_launcher.py
    echo Expected at: %LAUNCHER%
    pause
    exit /b 1
)

%PYTHON_EXE% "%LAUNCHER%" "%~1"

set "EXIT_CODE=%ERRORLEVEL%"

echo.
echo Exit code: %EXIT_CODE%
pause
exit /b %EXIT_CODE%