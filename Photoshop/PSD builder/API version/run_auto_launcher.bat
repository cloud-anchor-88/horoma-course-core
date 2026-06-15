@echo off
setlocal

set LOGFILE=%~dp0auto_launcher_log.txt

echo ==== %date% %time% ====>> "%LOGFILE%"
echo Batch file: %~f0>> "%LOGFILE%"
echo Script folder: %~dp0>> "%LOGFILE%"
echo Current dir before cd: %cd%>> "%LOGFILE%"

cd /d "%~dp0"

echo Current dir after cd: %cd%>> "%LOGFILE%"
echo Argument 1: %~1>> "%LOGFILE%"

where python >> "%LOGFILE%" 2>&1
python --version >> "%LOGFILE%" 2>&1

python "%~dp0auto_launcher.py" "%~1" >> "%LOGFILE%" 2>&1

echo Exit code: %errorlevel%>> "%LOGFILE%"
echo.>> "%LOGFILE%"

exit /b %errorlevel%