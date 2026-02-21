@echo off
echo Pushing to GitHub...
cd /d "c:\Users\sowmy\OneDrive\Desktop\Web Content Analyzer"

REM Check if git is available
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Git not found in PATH. Adding Git to PATH...
    set "PATH=%PATH%;C:\Program Files\Git\bin"
)

REM Try to push
"C:\Program Files\Git\bin\git.exe" push -u origin main

echo.
echo If you see an authentication prompt, please complete it in your browser.
echo.
pause
