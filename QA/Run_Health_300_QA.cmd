@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 -c "import playwright" >nul 2>&1
if errorlevel 1 py -3 -m pip install playwright
if exist Health_300_Local_Result.json del Health_300_Local_Result.json
py -3 Test_Health_300.py
set RC=%ERRORLEVEL%
echo Result: %~dp0Health_300_Local_Result.json
pause
exit /b %RC%
