"""One consolidated release check; do not replace slow results with visual PASS."""
from pathlib import Path
import datetime,subprocess,sys,zipfile,json,os,re
Q=Path(__file__).resolve().parent;R=Q.parent;OUT=Q/'DeepPet_311_QA_RESULT.zip'
missing=[p for p in sorted(set(x.split('?')[0] for x in re.findall(r'(?:src|href|data-src)="((?:assets|data)/[^"<>]+)"',(R/'index.html').read_text()))) if not (R/p).is_file()]
summary={'version':(R/'VERSION.txt').read_text().strip(),'missing_originals':missing,'runs':[],'performance_all_pass':False,'visual_all_pass':False,'release_ready':False}
if not missing:
 for name,script,args,zipname in [('actual_performance','Test_Actual_Performance_311.py',[],'DeepPet_311_Performance_RESULT.zip'),('full_visual','Run_DeepPet_299_QA.py',['--visual-only'],'DeepPet_QA_RESULT.zip')]:
  f=Q/zipname;f.unlink(missing_ok=True);print('\n>>>',name,flush=True)
  rc=subprocess.call([sys.executable,str(Q/script),*args],cwd=R,env={**os.environ,'PYTHONUTF8':'1','PYTHONUNBUFFERED':'1'})
  summary['runs'].append({'name':name,'returncode':rc,'result':zipname if f.is_file() else None})
  summary['performance_all_pass' if name=='actual_performance' else 'visual_all_pass']=rc==0 and f.is_file()
else: print('BLOCKED: missing required original assets:',*missing,sep='\n',flush=True)
summary['software_candidate_checks_all_pass']=summary['performance_all_pass'] and summary['visual_all_pass'] and not missing
with zipfile.ZipFile(OUT,'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('summary.json',json.dumps(summary,ensure_ascii=False,indent=2));
 for run in summary['runs']:
  if run['result']:
   with zipfile.ZipFile(Q/run['result']) as old:
    for n in old.namelist():
     if not n.endswith('/'):z.writestr(run['name']+'/'+n,old.read(n))
print('Result:',OUT,flush=True);sys.exit(0 if summary['software_candidate_checks_all_pass'] else 1)
