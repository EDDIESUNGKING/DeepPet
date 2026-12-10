"""Release check: existing full regression plus all four locales. Separate browser profiles, no user-record modifications."""
from pathlib import Path
import subprocess,sys,os,json,datetime,zipfile,uuid,hashlib,collections
Q=Path(__file__).resolve().parent; ROOT=Q.parent
env={**os.environ,'DEEPPET_QA_MODE':'local-http','PYTHONUTF8':'1'}
run_id=str(uuid.uuid4());start=datetime.datetime.now(datetime.timezone.utc).isoformat()
version=(ROOT/'VERSION.txt').read_text().strip()
h=hashlib.sha256()
for f in sorted(ROOT.rglob('*')):
 if f.is_file() and (f.relative_to(ROOT).parts[0] in ['assets','data'] or f.name in ['index.html','VERSION.txt']):h.update(str(f.relative_to(ROOT)).encode());h.update(hashlib.sha256(f.read_bytes()).digest())
digest=h.hexdigest()
targets=[(lang,scope,n) for lang in ['zht','zh','en','ko'] for scope,n in [('sample',21),('matrix',279),('workflow',19),('forms',5)]]
def validate(f,n):
 try:
  d=json.loads(f.read_text(encoding='utf-8'));return d.get('complete') and d.get('mode')=='local-http' and d.get('version')==version and d.get('project_sha256')==digest and len(d.get('results',[]))==n and not d.get('errors') and all(r.get('status')=='PASS' for r in d['results'])
 except Exception:return False
summary=[];reports=[]
for stale in Q.glob('*_FAIL.png'): stale.unlink(missing_ok=True)
def write():
 out=Q/'DeepPet_RELEASE_QA_RESULT.json'
 out.write_text(json.dumps({'version':version,'run_id':run_id,'started_utc':start,'updated_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'project_sha256':digest,'results':summary,'complete':len(summary)==len(targets)+7,'external_not_verified':['Production 4G collar and background push','Authenticated server-side permissions and cross-device sync','Representative real-world photographed OCR','Unexercised detailed chart and portrait combinations','Live phone location/weather provider and production licensing','Verified collar walking-duration/recovery event integration']},ensure_ascii=False,indent=2),encoding='utf-8')
 return out
base=Q/'DeepPet_QA_RESULT.json'
base.unlink(missing_ok=True)
print('Full original regression',flush=True)
rc=subprocess.call([sys.executable,str(Q/'Run_DeepPet_QA.py'),'--fresh'],env=env)
try:
 d=json.loads(base.read_text(encoding='utf-8'));counts=d.get('counts',{});ok=rc==0 and d.get('complete') and d.get('version')==version and d.get('mode')=='local-http' and d.get('project_sha256')==digest and not d.get('pageErrors') and not d.get('consoleErrors') and not counts.get('FAIL',0);reports.append(base)
except Exception:counts={};ok=False
summary.append({'suite':'original full regression','status':'PASS with external blockers' if ok else 'FAIL or BLOCKED','counts':counts});write()
for i,(lang,scope,n) in enumerate(targets,1):
 f=Q/f'language_{lang}_{scope}.json'
 print(f'[{i}/{len(targets)}] {lang} {scope} ({n} checks)',flush=True)
 if not validate(f,n):
  f.unlink(missing_ok=True)
  subprocess.call([sys.executable,str(Q/'Audit_DeepPet_Languages.py'),lang,scope],env=env)
 ok=validate(f,n)
 if f.exists():
  reports.append(f)
  try:d=json.loads(f.read_text(encoding='utf-8'));counts=dict(collections.Counter(r['status'] for r in d.get('results',[])))
  except Exception:counts={}
 else:counts={}
 summary.append({'suite':lang+' '+scope,'status':'PASS' if ok else 'FAIL or BLOCKED','counts':counts});write()
for script, report, expected, name in [('Test_Care_286_Module.py','Care_286_Module_Result.json',17,'care calculation and removed dashboard'),('Test_Owner_Safety_288.py','Owner_Safety_288_Result.json',17,'safety detail and baseline policy'),('Test_Personal_Guide_289.py','Personal_Guide_289_Result.json',17,'personal policy and removed inline guides'),('Test_Terminology_287.py','Terminology_287_Result.json',4,'isolated terminology and scroll anchor'),('Test_Core_Formula_288.py','Core_Formula_288_Result.json',9,'canonical formula synthetic regression'),('Test_Clean_292.py','Clean_292_Result.json',128,'full app clean dashboards across pets and locales')]:
 f=Q/report
 f.unlink(missing_ok=True)
 print(name,flush=True)
 rc=subprocess.call([sys.executable,str(Q/script)],env=env)
 try:
  d=json.loads(f.read_text(encoding='utf-8'));counts=dict(collections.Counter(r['status'] for r in d['results']));ok=rc==0 and d.get('version')==version and len(d['results'])==expected and counts.get('PASS')==expected and not d.get('errors');reports.append(f)
 except Exception:counts={};ok=False
 summary.append({'suite':name,'status':'PASS' if ok else 'FAIL or BLOCKED','counts':counts});write()
out=write()
with zipfile.ZipFile(Q/'DeepPet_RELEASE_QA_RESULT.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in [out]+reports:
  z.write(f,f.name)
 for f in Q.glob('*_FAIL.png'):z.write(f,'screenshots/'+f.name)
print('Result:',Q/'DeepPet_RELEASE_QA_RESULT.zip',flush=True)
sys.exit(0 if all(s['status'].startswith('PASS') for s in summary) else 1)
