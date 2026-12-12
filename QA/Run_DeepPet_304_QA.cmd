@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
py -3 -c "import playwright" >nul 2>&1
if errorlevel 1 py -3 -m pip install playwright
if errorlevel 1 goto done
py -3 Test_Interface_303.py --actual
set RC=%ERRORLEVEL%
py -3 -c "import zipfile; from pathlib import Path; p=Path('Interface_303_Actual_Result.json'); z=zipfile.ZipFile('DeepPet_304_QA_RESULT.zip','w',zipfile.ZIP_DEFLATED); z.write(p,p.name); z.close()"
echo Result: %~dp0DeepPet_304_QA_RESULT.zip
pause
exit /b %RC%
:done
pause
exit /b 1
