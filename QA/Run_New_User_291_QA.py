"""Run actual full-app New User navigation only, preserving results on failure."""
from pathlib import Path
import subprocess,sys,json,zipfile,datetime,os
Q=Path(__file__).resolve().parent
report=Q/'New_User_290_Result.json'
report.unlink(missing_ok=True)
for p in Q.glob('new_user_290_*_FAIL.png'):p.unlink(missing_ok=True)
start=datetime.datetime.now(datetime.timezone.utc).isoformat()
rc=subprocess.call([sys.executable,str(Q/'Test_New_User_290.py')],env={**os.environ,'PYTHONUTF8':'1'})
meta={'version':(Q.parent/'VERSION.txt').read_text().strip(),'started_utc':start,'exit_code':rc,'report_created':report.exists(),'scope':'actual full-app New User navigation'}
with zipfile.ZipFile(Q/'DeepPet_NEW_USER_QA_RESULT.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('run.json',json.dumps(meta,indent=2))
 if report.exists():z.write(report,report.name)
 for p in Q.glob('new_user_290_*_FAIL.png'):z.write(p,'screenshots/'+p.name)
print('Result:',Q/'DeepPet_NEW_USER_QA_RESULT.zip',flush=True)
sys.exit(rc if report.exists() else 1)
