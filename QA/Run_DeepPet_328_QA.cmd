@echo off
cd /d "%~dp0"
set PYTHONUTF8=1
python Run_DeepPet_328_QA.py
if errorlevel 1 echo See DeepPet_328_QA_RESULT.zip for actual failures.
pause
