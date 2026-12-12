@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 Run_DeepPet_299_QA.py --visual-only
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_QA_RESULT.zip"
pause
exit /b %RC%
