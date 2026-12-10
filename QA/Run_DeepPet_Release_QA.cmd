@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 --version >nul 2>&1
if errorlevel 1 goto failed
py -3 -c "import playwright" >nul 2>&1
if errorlevel 1 py -3 -m pip install playwright
if errorlevel 1 goto failed
py -3 -m playwright install chromium
if errorlevel 1 goto failed
py -3 Run_DeepPet_Release_QA.py
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_RELEASE_QA_RESULT.zip"
pause
exit /b %RC%
:failed
echo Python or Playwright setup failed. No new result.
pause
exit /b 1
