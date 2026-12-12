@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 Test_Actual_Vet_321.py --remaining-only
set RC=%ERRORLEVEL%
echo Result: "%~dp0DeepPet_321_Remaining_QA_RESULT.zip"
pause
exit /b %RC%
