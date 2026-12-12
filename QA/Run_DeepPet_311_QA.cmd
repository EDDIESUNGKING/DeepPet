@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 Run_DeepPet_311_QA.py
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_311_QA_RESULT.zip"
pause
exit /b %RC%
