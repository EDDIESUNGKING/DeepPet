"""V10.322 final candidate check: fresh outputs only, actual installed-app tests."""
from pathlib import Path
import subprocess, sys, zipfile, json, os, re
Q=Path(__file__).resolve().parent; R=Q.parent; OUT=Q/'DeepPet_322_QA_RESULT.zip'
missing=[p for p in sorted(set(x.split('?')[0] for x in re.findall(r'(?:src|href|data-src)="((?:assets|data)/[^"<>]+)"',(R/'index.html').read_text()))) if not (R/p).is_file()]
summary={'version':(R/'VERSION.txt').read_text().strip(),'missing_originals':missing,'runs':[],'software_candidate_checks_all_pass':False,'release_ready':False}
plans=[('polish','Test_Polish_322.py',[],'Polish_322_Result.json')]
if not missing:
 plans += [('actual_performance','Test_Actual_Performance_311.py',[],'DeepPet_311_Performance_RESULT.zip'),('full_visual','Run_DeepPet_299_QA.py',['--visual-only'],'DeepPet_QA_RESULT.zip')]
else:print('BLOCKED: missing original assets:',*missing,sep='\n',flush=True)
for name,script,args,result in plans:
 f=Q/result;f.unlink(missing_ok=True);print('\n>>>',name,flush=True)
 try:rc=subprocess.call([sys.executable,str(Q/script),*args],cwd=R,env={**os.environ,'PYTHONUTF8':'1','PYTHONUNBUFFERED':'1'})
 except OSError:rc=1
 summary['runs'].append({'name':name,'returncode':rc,'result':result if f.is_file() else None})
summary['software_candidate_checks_all_pass']=not missing and len(summary['runs'])==3 and all(x['returncode']==0 and x['result'] for x in summary['runs'])
with zipfile.ZipFile(OUT,'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('summary.json',json.dumps(summary,ensure_ascii=False,indent=2))
 for run in summary['runs']:
  if not run['result']:continue
  f=Q/run['result']
  if f.suffix=='.zip':
   with zipfile.ZipFile(f) as old:
    for n in old.namelist():
     if not n.endswith('/'):z.writestr(run['name']+'/'+n,old.read(n))
  else:z.write(f,run['name']+'/'+f.name)
print('Result:',OUT,flush=True);sys.exit(0 if summary['software_candidate_checks_all_pass'] else 1)
