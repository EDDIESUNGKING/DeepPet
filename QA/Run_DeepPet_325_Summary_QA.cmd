@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 Run_DeepPet_325_Summary_QA.py --visual-only
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_325_Summary_QA_RESULT.zip"
pause
exit /b %RC%
