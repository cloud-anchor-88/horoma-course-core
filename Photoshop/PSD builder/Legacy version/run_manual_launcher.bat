@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
set "PYTHON_EXE=python"
set "MANUAL_LAUNCHER=%SCRIPT_DIR%manual_launcher.py"

if not exist "%MANUAL_LAUNCHER%" (
    echo manual_launcher.py not found:
    echo %MANUAL_LAUNCHER%
    echo.
    pause
    exit /b 1
)

%PYTHON_EXE% "%MANUAL_LAUNCHER%"
set "EXIT_CODE=%ERRORLEVEL%"

echo.
echo Exit code: %EXIT_CODE%
pause
exit /b %EXIT_CODE%
