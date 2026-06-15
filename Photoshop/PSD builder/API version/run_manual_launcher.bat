@echo off
setlocal

cd /d "%~dp0"

echo Checking Python modules...
python -c "import yaml, numpy, PIL, tifffile, photoshopapi" >nul 2>nul

if errorlevel 1 (
    echo.
    echo Some required Python packages are missing.
    echo Installing required packages...
    python -m pip install pyyaml numpy pillow tifffile PhotoshopAPI
    if errorlevel 1 (
        echo.
        echo Failed to install required packages.
        echo Please check that Python and pip are installed correctly.
        pause
        exit /b 1
    )
)

echo.
echo Launching tool...
python manual_launcher.py

if errorlevel 1 (
    echo.
    echo The launcher exited with an error.
    pause
    exit /b 1
)

endlocal