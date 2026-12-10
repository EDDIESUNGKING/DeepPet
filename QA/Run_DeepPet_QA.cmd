@echo off
setlocal
cd /d "%~dp0"
py -3 --version >nul 2>&1
if errorlevel 1 (
  echo Python 3 is required. Install it from python.org, then run this file again.
  pause
  exit /b 1
)
py -3 -c "import playwright" >nul 2>&1
if errorlevel 1 py -3 -m pip install playwright
if errorlevel 1 goto failed
py -3 -m playwright install chromium
if errorlevel 1 goto failed
py -3 Run_DeepPet_QA.py %*
set RC=%ERRORLEVEL%
echo.
echo Result ZIP: "%~dp0DeepPet_QA_RESULT.zip"
echo Result JSON: "%~dp0DeepPet_QA_RESULT.json"
if not "%RC%"=="0" echo Some checks failed or were not completed. Please send the result ZIP.
pause
exit /b %RC%
:failed
echo Setup failed. Check Python and network connection. No new QA result was produced.
pause
exit /b 1
