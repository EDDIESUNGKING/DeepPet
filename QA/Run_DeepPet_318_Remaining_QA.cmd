@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 Test_Actual_Performance_311.py --remaining-only
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_318_Remaining_QA_RESULT.zip"
pause
exit /b %RC%
