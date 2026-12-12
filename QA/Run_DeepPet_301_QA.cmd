@echo off
cd /d "%~dp0\.."
where py >nul 2>nul
if errorlevel 1 (set "PY=python") else (set "PY=py -3")
%PY% QA\Test_Health_300.py
%PY% QA\Test_Interface_301.py
%PY% -c "import pathlib,zipfile; p=pathlib.Path('QA'); names=['Health_300_Local_Result.json','Interface_301_Local_Result.json']; z=zipfile.ZipFile('DeepPet_301_QA_RESULT.zip','w',zipfile.ZIP_DEFLATED); [z.write(p/n,n) for n in names if (p/n).exists()]; z.close()"
echo Return DeepPet_301_QA_RESULT.zip
pause
