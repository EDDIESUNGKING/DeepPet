@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 --version >nul 2>&1
if errorlevel 1 goto failed
py -3 -c "import playwright" >nul 2>&1
if errorlevel 1 py -3 -m pip install playwright
if errorlevel 1 goto failed
py -3 Run_DeepPet_299_QA.py
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_QA_RESULT.zip"
pause
exit /b %RC%
:failed
echo Python or Playwright setup failed.
pause
exit /b 1
