@echo off
echo ========================================
echo   PUSHING TO GITHUB
echo ========================================
echo.
cd /d "c:\Users\sowmy\OneDrive\Desktop\Web Content Analyzer"
"C:\Program Files\Git\bin\git.exe" push -u origin main
echo.
echo ========================================
if %ERRORLEVEL% EQU 0 (
    echo SUCCESS! Code pushed to GitHub!
    echo Visit: https://github.com/sowmyaboppidi/Web-Content-Analyzer
) else (
    echo Push requires authentication.
    echo Please complete sign-in in your browser.
)
echo ========================================
echo.
pause
