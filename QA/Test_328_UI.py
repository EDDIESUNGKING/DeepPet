"""Isolated Chromium checks using production step and medication UI functions."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
R=Path(__file__).resolve().parent.parent
rows=[];errors=[]
def check(name,fn):
 try:
  assert fn();rows.append({'name':name,'status':'PASS'})
 except Exception as e:print(name,str(e),flush=True);rows.append({'name':name,'status':'FAIL','error':str(e)})
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844});page.set_default_timeout(1000);page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<div id="app"><main id="main-scroll"><div class="app-pad home-page-v30"><div id="dp-owner-gps-card"></div></div></main></div>')
 page.add_style_tag(content='body{font:15px system-ui,sans-serif} #app .dp294-steps{display:flex;align-items:center;gap:12px;padding:13px 14px;border:1px solid #e5e8f0;border-radius:17px;background:#fff;color:#2d3546}#app .dp294-step-icon{width:32px;height:32px}#app .dp294-step-copy{display:flex;flex:1;flex-direction:column}#app .dp294-steps>strong{font-size:25px}')
 page.add_style_tag(path=str(R/'assets/css/steps-326.css'))
 page.evaluate('''()=>{window.state={lang:'zht',tab:'home',detail:null,dog:0,connectedId:'real-0',emptyPreview:false,medHistoryByPet:{'0':[{id:'m1',date:'2026-12-10',time:'09:00',timestamp:'2026-12-10T01:00:00Z',name:'Medicine',status:'taken'}]}};window.selectedBlank=()=>state.emptyPreview;window.dpPetId=i=>'pet-'+i;window.dp273IsOwner=()=>true;window.DeepPetPresentationMode299={eligible:()=>false};window.DeepPetLiveRadioSession={bound:(i,d)=>d==='real-'+i};window.dpMedicationSchedules=()=>[];window.notes=[];window.notesForDog=()=>notes;window.dpCareCommit=(a,f)=>{f();return true};window.iso=d=>d.toISOString().slice(0,10);window.localDate=()=>new Date();window.toast=()=>{};}''')
 page.add_script_tag(path=str(R/'assets/js/steps-326.js'));page.add_script_tag(path=str(R/'assets/js/experience-295.js'))
 page.evaluate('''()=>{const day=DeepPetSteps326.shift(DeepPetStepsView326.current(),-1),base=Date.parse(day+'T00:00:00+08:00');for(let i of [0,1,2,4,5])DeepPetExperience294.ingestSteps({source:'real',mappingVerified:true,petIndex:0,deviceId:'real-0',day,timestampMs:base+i*3600000,steps:i*100,counterMode:'day-cumulative',offsetMinutes:480,quality:true,contactGood:true});DeepPetExperience294.syncSteps();}''')
 for lang in ['zht','zh','en','ko']:
  for width in [320,390,430]:
   page.set_viewport_size({'width':width,'height':844});page.evaluate('l=>{state.lang=l;DeepPetExperience294.syncSteps()}',lang)
   def verify():
    page.locator('#app button.dp294-steps').click();page.locator('[data-dp326-date="-1"]').click()
    assert page.locator('#dp326-steps-dialog').is_visible();assert page.locator('.dp326-chart circle').count()==3
    assert page.locator('.dp326-total strong').inner_text()=='500'
    assert page.evaluate('''()=>{const x=document.querySelector('#dp326-steps-dialog');return x.scrollWidth<=x.clientWidth+1&&x.getBoundingClientRect().width<=innerWidth}''')
    page.locator('[data-dp326-close]').click();return page.locator('#dp326-steps-dialog').count()==0
   check(f'{lang} {width}px actual step entry / date / gaps / return',verify)
 def blank():
  page.evaluate('()=>{state.emptyPreview=true;state.connectedId=null;DeepPetExperience294.syncSteps()}');page.locator('#app button.dp294-steps').click();assert page.locator('.dp326-total strong').inner_text()=='—';assert page.locator('.dp326-chart').count()==0;page.keyboard.press('Escape');return page.locator('#dp326-steps-dialog').count()==0
 check('New User empty timeline and Escape return',blank)
 def invalid():return page.evaluate('''()=>!DeepPetExperience294.ingestSteps({source:'real',mappingVerified:true,petIndex:1,deviceId:'real-0',day:DeepPetStepsView326.current(),timestampMs:Date.now(),steps:7})''')
 check('wrong device rejected',invalid)
 def med():
  page.evaluate('''()=>{state.emptyPreview=false;state.tab='health';state.detail='med';document.querySelector('#main-scroll').innerHTML=DeepPetStepsView326.medMarkup()}''');page.locator('.dp326-med-note summary').click();page.locator('[data-dp326-observation]').fill('Quiet after dose');page.locator('[data-dp326-save]').click();return page.evaluate('''()=>notes.length===1&&notes[0].doseRecord.id==='m1'&&notes[0].text.includes('Quiet after dose')''')
 check('optional medication note uses journal and linked confirmed dose',med)
 check('blank medication user cannot write observation',lambda:page.evaluate('''()=>{state.emptyPreview=true;return !DeepPetStepsView326.medMarkup().includes('data-dp326-save')}'''))
 def setup_preview():
  page.evaluate("""()=>{state.emptyPreview=false;state.tab='home';state.detail=null;state.dog=0;state.connectedId='DP-VIRTUAL-LAFA';document.querySelector('#main-scroll').innerHTML='<div class="app-pad home-page-v30"><div id="dp-owner-gps-card"></div></div>';window.DeepPetInternalPartner313=true;window.DeepPetPresentationMode299={eligible:()=>true};DeepPetExperience294.syncSteps()}""")
 setup_preview()
 for lang in ['zht','zh','en','ko']:
  for width in [320,390,430]:
   page.set_viewport_size({'width':width,'height':844});page.evaluate('l=>{state.lang=l;DeepPetExperience294.syncSteps()}',lang)
   def preview():
    page.locator('#app button.dp294-steps').click();assert page.locator('.dp326-total strong').inner_text()=='4,826';assert page.locator('.dp326-chart circle').count()==24
    v=page.locator('.dp326-chart circle title').all_text_contents();assert sum(int(x.split(' · ')[-1].replace(',','')) for x in v)==4826
    assert page.locator('.dp326-total small').inner_text() in ['預載單日步數（非實測）','预载单日步数（非实测）','Preloaded daily steps (not measured)','사전 로드 걸음 수 (실측 아님)']
    assert page.evaluate("""()=>{const d=document.querySelector('#dp326-steps-dialog');return d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().width<=innerWidth}""")
    page.locator('[data-dp326-date="-1"]').click();assert page.locator('.dp326-chart').count()==0;assert page.locator('.dp326-total strong').inner_text()=='—'
    page.locator('[data-dp326-date="1"]').click();assert page.locator('.dp326-chart circle').count()==24;page.locator('[data-dp326-close]').click();return True
   check(f'preloaded LAFA {lang} {width}px chart sum/date/label',preview)
 for name,change in [('blank','state.emptyPreview=true'),('other pet','state.dog=1'),('external','state.dpExternalPublic=true'),('non-internal','window.DeepPetInternalPartner313=false'),('real device','state.connectedId="real-0"')]:
  setup_preview();page.evaluate('()=>{'+change+'}');check('preview prohibited: '+name,lambda:page.evaluate('!DeepPetStepsView326.previewAllowed()'));page.evaluate('()=>{state.dpExternalPublic=false}')
 check('no browser errors',lambda:not errors);browser.close()
result={'scope':'isolated production functions; not full app or hardware','rows':rows,'errors':errors};(R/'QA'/'Steps_328_UI_Result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(result,ensure_ascii=False));sys.exit(any(r['status']!='PASS' for r in rows))
