"""V10.292: assert retired cards absent. Default full app; --isolated actual changed JS in fixture."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import sys,threading,json
R=Path(__file__).resolve().parent.parent; Q=R/'QA'; isolated='--isolated' in sys.argv
removed='.dp286-care-card,.dp286-source,.dp286-plan,.dp288-start,.dp288-baseline,.dp289-guide,.dp289-personal,.dp290-guide'
rows=[];errors=[]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)))
 if isolated:
  page.set_content('<div id="app"><main id="main-scroll"><div class="app-pad"></div></main></div>')
  page.add_script_tag(content='''var state={dog:0,tab:'home',lang:'zht',detail:null,petExtras:[],emptyPreview:false,mealItems:{},medsByDog:{},vaxByDog:{},dewormByPet:{},userReportEntries:{},petOverrides:{}};var real=false;const allPets=()=>Array.from({length:31},(_,i)=>({name:'Pet '+i,age:6,weight:20}));const currentDog=()=>allPets()[state.dog];const selectedBlank=()=>!!state.emptyPreview;const dpUsesRealMeasurements=()=>real;const baselineProfile=()=>({days:7});const dpPetId=i=>'pet'+i;const localDate=()=>new Date(2026,10,28);const iso=()=> '2026-11-28';function render(){document.querySelector('.app-pad').innerHTML='<div class="pet-top-strip-wrap"><button data-action="select-blank"><span>+</span><span>New User</span></button></div><h2 class="app-title">'+state.tab+'</h2><div class="original-content">Original content</div>'+(state.tab==='me'?'<button class="dp-owner-baseline-me" data-action="baseline-detail">Baseline</button>':'');}function navTo(t,d=null){state.tab=t;state.detail=d;render()}function openModal(x){state.modal=x;}window.DeepPetWalkthrough274={isBuiltIn:()=>true};window.DeepPetUnifiedDeep={breedProfile:()=>({}),lifeStage:()=>({})};render();''')
  for f in ['care-completion-286','owner-safety-288','personal-guide-289','new-user-guide-290']:page.add_script_tag(path=str(R/f'assets/js/{f}.js'))
  page.add_style_tag(path=str(R/'assets/css/new-user-guide-290.css'))
 else:
  page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=30000)
  page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=60000)
  assert not page.evaluate('!!window.__dpBootFailed'),'App boot failed'
  if page.locator('#dp-intro-root').count():
   page.locator('[data-intro-dot="4"]').click(force=True);page.locator('.dp-intro-start-zone').click(force=True)
  page.wait_for_function('!!window.DeepPetNewUser290')
 def ready():
  page.wait_for_function("document.querySelector('#main-scroll .app-pad') && !document.querySelector('#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating')",timeout=18000)
 def check(lang,pet):
  try:
   page.evaluate("l=>{state.lang=l;state.emptyPreview=false;state.tab='home';state.detail=null;render(true)}",lang);ready()
   if isolated:page.evaluate("i=>{state.dog=Math.max(i,0);state.emptyPreview=i<0;real=i===30;render()}",pet)
   elif pet<0:page.locator('[data-action="select-blank"]').first.click()
   else:page.locator(f'[data-action="select-pet"][data-index="{pet}"]').first.click()
   for tab in ['home','deep','health','me']:
    page.evaluate('t=>navTo(t)',tab);ready()
    assert page.locator('#app').locator(removed).count()==0,tab+' retired module rendered'
    assert page.evaluate('state.tab')==tab,tab+' navigation failed'
    assert page.locator('#app #main-scroll').inner_text().strip(),tab+' empty'
    if tab!='me':assert page.evaluate('selectedBlank()' if pet<0 else f'state.dog==={pet}'),tab+' wrong pet'
   rows.append({'name':f'{lang} pet {pet} all four tabs','status':'PASS'})
  except Exception as e:rows.append({'name':f'{lang} pet {pet} all four tabs','status':'FAIL','detail':str(e)})
  print(rows[-1],flush=True)
 for lang in ['zht','zh','en','ko']:
  for pet in [-1,*range(31)]:check(lang,pet)
 b.close()
server.shutdown();(Q/('Clean_292_Isolated_Result.json' if isolated else 'Clean_292_Result.json')).write_text(json.dumps({'version':(R/'VERSION.txt').read_text().strip(),'scope':'isolated actual module fixtures' if isolated else 'full app four tabs, 31 pets + New User, four languages','results':rows,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(1 if errors or any(x['status']!='PASS' for x in rows) else 0)
