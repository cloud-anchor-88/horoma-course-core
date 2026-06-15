@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
set "PYTHON_EXE=python"
set "LAUNCHER=%SCRIPT_DIR%legacy_action_launcher.py"
set "INPUT_FOLDER=%~1"

if "%INPUT_FOLDER%"=="" (
    echo No render folder was provided.
    echo This batch file is meant to be launched from 3ds Max.
    pause
    exit /b 1
)

if not exist "%LAUNCHER%" (
    echo Could not find legacy_action_launcher.py
    echo Expected at: %LAUNCHER%
    pause
    exit /b 1
)

%PYTHON_EXE% "%LAUNCHER%" "%INPUT_FOLDER%"
set "EXIT_CODE=%ERRORLEVEL%"

echo.
echo Exit code: %EXIT_CODE%
pause
exit /b %EXIT_CODE%
