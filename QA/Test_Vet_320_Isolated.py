"""Real Chromium DOM test of the exact terminal route adapter, with legacy renderer stubs.
Not a full-app test; tests stale synchronous/asynchronous view replacement and localization.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).resolve().parent.parent
rows=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844})
 page.set_content('<div id="app"><main id="main-scroll"></main><nav id="nav">Navigation</nav></div><div id="overlay-root"></div>')
 page.evaluate('''()=>{window.state={emptyPreview:true,tab:'health',detail:'vet-empty',lang:'zht'};window.oldView=()=>'<h1>vet-empty</h1>';window.healthDetail=oldView;window.healthView=oldView;window.blankHealthView=oldView;window.freeCareHealthView=oldView;window.render=()=>{document.getElementById('main-scroll').innerHTML=oldView()};window.oldRender=render;}''')
 page.add_script_tag(path=str(R/'assets/js/vet-empty-320.js'))
 def check(name,expr):
  assert page.evaluate(expr),name;rows.append({'name':name,'status':'PASS'})
 for lang,title in [('zht','獸醫就診摘要'),('zh','兽医就诊摘要'),('en','Veterinary visit summary'),('ko','수의사 진료 요약')]:
  for detail in ['vet-empty','vet-report']:
   page.evaluate('([l,d])=>{state.lang=l;state.detail=d;render()}',[lang,detail]);check(lang+' '+detail+' terminal rendering',f'()=>DeepPetVetEmpty320.ready()&&document.querySelector("#main-scroll h1").textContent==={json.dumps(title)}')
  page.evaluate('()=>oldRender()');page.wait_for_function('DeepPetVetEmpty320.ready()');check(lang+' old captured renderer repaired','()=>DeepPetVetEmpty320.ready()')
  check(lang+' controls visible','()=>[...document.querySelectorAll("#main-scroll button")].length===2&&[...document.querySelectorAll("#main-scroll button")].every(e=>e.getBoundingClientRect().width>0)')
  check(lang+' canonical route no data','()=>!document.querySelector("#main-scroll .vet-report-root")&&document.querySelector("#main-scroll [data-measurement-state=empty]")!==null')
 for cfg,name in [({'emptyPreview':False,'tab':'health','detail':'vet-report'},'nonblank'),({'emptyPreview':True,'tab':'deep','detail':'vet-empty'},'other tab'),({'emptyPreview':True,'tab':'health','detail':'food'},'other health route'),({'emptyPreview':True,'tab':'health','detail':'vet-empty','dpExternalPublic':True},'external public')]:
  page.evaluate('s=>{state.dpExternalPublic=null;Object.assign(state,s);document.getElementById("main-scroll").innerHTML="<h1>unchanged</h1>";}',cfg)
  check(name+' unchanged','()=>!DeepPetVetEmpty320.ensure()&&document.querySelector("#main-scroll h1").textContent==="unchanged"')
 check('navigation and modal outside guard','()=>document.getElementById("nav").textContent==="Navigation"&&document.getElementById("overlay-root").innerHTML===""')
 b.close()
(R/'QA/Vet_320_Isolated_Result.json').write_text(json.dumps({'scope':'real Chromium exact adapter; legacy renderer isolated','rows':rows},ensure_ascii=False,indent=2));print(f'{len(rows)}/{len(rows)} passed')
