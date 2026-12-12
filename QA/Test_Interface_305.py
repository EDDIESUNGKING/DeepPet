"""New presentation and record-completion rules, isolated browser fixture with actual source."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
R=Path(__file__).resolve().parents[1]; rows=[]
def check(name,ok,value=None):
 rows.append(dict(name=name,status='PASS' if ok else 'FAIL',actual=value)); print(name,rows[-1]['status'],'' if ok else value,flush=True)
with sync_playwright() as p:
 b=None
 for opt in ([{'channel':'chrome'},{'channel':'msedge'},{}] if sys.platform=='win32' else [{'executable_path':'/usr/bin/chromium'},{}]):
  try:b=p.chromium.launch(headless=True,args=['--no-sandbox'],**opt);break
  except Exception:pass
 if b is None:raise RuntimeError('Browser unavailable')
 page=b.new_page(viewport={'width':390,'height':844});errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.set_content('<div id="app"><main id="main-scroll" class="app-main"></main></div>')
 page.evaluate('''()=>{window.state={lang:'zht',tab:'deep',detail:null,deepType:1,range:1};window.selectedBlank=()=>false;window.render=()=>{};window.localDate=()=>new Date(2026,10,28);window.iso=()=> '2026-11-28';window.DeepPetCare286={snapshot:()=>({}),calculate:()=>({canConfirmNoMed:false})}}''')
 for c in ['base.css','deep-layout-222.css','interface-303.css']:page.add_style_tag(path=str(R/'assets/css'/c))
 for j in ['experience-295.js','interface-303.js']:page.add_script_tag(path=str(R/'assets/js'/j))
 for lang in ['zht','zh','en','ko']:
  for n in [1,7,30]:
   v=page.evaluate('''([l,n])=>{state.lang=l;state.range=n;state.tab='deep';state.detail=null;state.deepType=1;document.querySelector('#main-scroll').innerHTML=`<div class="dp-owner-deep dp222-layout"><section class="dp-owner-sleep"><div class="dp-owner-status-heading dp1048-sleep-${n===1?'day':'period'}-head dp1052-sleep-flow"><div class="dp1054-sleep-copy"><h2>Sleep</h2><p>Rest duration, quality and continuity.</p></div><div class="dp1054-sleep-meter" style="height:118px!important">91</div></div></section></div>`;DeepPetInterface303.sync();let c=document.querySelector('.dp1054-sleep-copy').getBoundingClientRect(),r=document.querySelector('.dp1054-sleep-meter').getBoundingClientRect();return Math.abs(c.top+c.height/2-r.top-r.height/2)}''',[lang,n]);check(f'{lang} sleep {n} centered',v<=2,v)
   v=page.evaluate('''()=>{state.deepType=2;document.querySelector('#main-scroll').innerHTML=`<div class="dp-owner-deep dp222-layout"><section class="dp901-health-score"><div class="dp901-overall-head dp217-primary dp222-main-head"><div class="dp901-overall-copy dp217-title"><h2>Energy & Recovery</h2><p class="dp222-caption">Energy</p><p class="dp-observation-note">Record window</p><hr></div><div class="dp217-primary-score" style="height:118px!important">79</div></div><div class="dp284-track-actions"><button data-dp284-track="7">7</button><button data-dp284-track="30">30</button></div></section></div>`;DeepPetInterface303.sync();const c=document.querySelector('.dp305-overview-copy'),r=document.querySelector('.dp217-primary-score').getBoundingClientRect(),a=c.getBoundingClientRect(),paths=[...document.querySelectorAll('.dp303-trend-art path:last-child')].map(p=>p.getAttribute('d'));return {delta:Math.abs(a.top+a.height/2-r.top-r.height/2),notes:c.querySelectorAll('.dp-observation-note,hr').length,paths}}''');check(f'{lang} energy {n} center and trend',v['delta']<=2 and v['notes']==0 and (len(v['paths'])==2 and v['paths'][0]!=v['paths'][1] if n==1 else not v['paths']),v)
  for key in ['food','med','vaccines','deworming','recovery-care']:
   v=page.evaluate('''([l,k])=>{state.lang=l;state.tab='health';state.detail=k;document.querySelector('#main-scroll').innerHTML='<div class="app-pad"></div>';DeepPetExperience294.sync();return document.querySelector('.dp305-record-rule p')?.textContent||''}''',[lang,key]);check(f'{lang} {key} explanation',bool(v) and len(v)>20,v)
 vals=page.evaluate('''()=>DeepPetExperience294.completeness({day:'2026-11-28',meals:[{date:'2026-11-28',grams:20,kcal:30},{date:'2026-11-28',grams:20},{date:'2026-11-27',grams:30,kcal:40}],meds:[{name:'A',qty:1,unit:'mg',startDate:'2026-11-01',days:4,time:'08:00'},{name:'B',startDate:'2026-11-01'}],vax:[{status:'done',name:'A',date:'2026-10-01'},{status:'done',name:'B'},{status:'planned',name:'C',date:'2026-12-01'}],worms:[{brand:'A',date:'2026-11-01',nextDate:'2027-01-01'},{brand:'B',date:'2026-11-01'}],recoveryActive:true,recoveryToday:false})''');check('all eligible records, no cherry picking',vals=={'food':83,'med':75,'vaccines':75,'deworming':83,'recovery-care':0},vals)
 check('no page errors',not errs,errs);b.close()
result=dict(version='10.307',scope='isolated browser fixture with actual CSS and JS',rows=rows,passed=sum(r['status']=='PASS' for r in rows),failed=sum(r['status']=='FAIL' for r in rows));(R/'QA'/'Interface_305_Isolated_Result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(bool(result['failed']))
