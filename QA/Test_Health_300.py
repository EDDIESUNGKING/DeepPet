"""Health progress and origin routing; fixture mode is not full app QA."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import argparse, json, threading, sys
APP=Path(__file__).resolve().parent.parent
P=argparse.ArgumentParser();P.add_argument('--fixture',action='store_true');a=P.parse_args()
rows=[]
def check(name,ok,actual=None):
 rows.append(dict(name=name,status='PASS' if ok else 'FAIL',actual=actual)); print(name,rows[-1]['status'],flush=True)
langs=['zht','zh','en','ko']; keys=['food','med','vaccines','deworming','recovery-care']
with sync_playwright() as pw:
 browser=None
 for opts in ([{'channel':'chrome'},{'channel':'msedge'},{}] if sys.platform=='win32' else [{'executable_path':'/usr/bin/chromium'},{}]):
  try:browser=pw.chromium.launch(headless=True,args=['--no-sandbox']);break
  except Exception:
   try:browser=pw.chromium.launch(headless=True,args=['--no-sandbox'],**opts);break
   except Exception:pass
 if browser is None:raise RuntimeError('No Chromium available')
 page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 if a.fixture:
  page.set_content('<div id="app"><div id="main-scroll"></div></div>')
  page.evaluate('''()=>{window.state={tab:'health',detail:null,lang:'zht',dog:0};window.blank=false;window.selectedBlank=()=>blank;window.currentDog=()=>({heightCm:65});window.localDate=()=>new Date(2026,11,11);window.iso=()=> '2026-12-11';window.records={day:'2026-12-11'};window.DeepPetCare286={snapshot:()=>records,calculate:()=>({explicitNoMed:!!records.explicitNoMed,canConfirmNoMed:true})};window.render=()=>{};window.navTo=(tab,detail=null)=>{state.tab=tab;state.detail=detail;window.lastRoute=[tab,detail]};window.paint=()=>{document.querySelector('#main-scroll').innerHTML='<div class="dp1075-health-page"><section class="dp941-prevention"><div class="dp941-prevention-heading"></div><button data-action="dp70-watch-open">priority</button></section>'+['food','med','vaccines','deworming','recovery-care','summary','reports','vet-report'].map(k=>`<button data-action="health-detail" data-page="${k}"><span class="grow">${k}</span></button>`).join('')+'<section class="dp1075-exam"><div class="dp294-meter">old</div></section></div>'};paint();}''')
  page.add_script_tag(path=str(APP/'assets/js/experience-295.js'))
 else:
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(APP)));threading.Thread(target=server.serve_forever,daemon=True).start()
  page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=60000)
  if page.locator('#dp-intro-root').count():
   for i in range(1,5):page.locator(f'[data-intro-dot="{i}"]').click(force=True);page.wait_for_function('(i)=>window.__DeepPetOnboarding?.index===i',arg=i)
   page.locator('.dp-intro-start-zone').click(force=True)
  page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=600000)
  if page.evaluate('!!window.__dpBootFailed'):raise RuntimeError('App boot failed; check original source files')
  page.wait_for_function('!document.querySelector("#dp-intro-root")',timeout=30000)
  page.wait_for_function('!window.DeepPetLafaBackground258?.status()?.pending && !document.querySelector(".dp258-pending,.dp-gallery-loading")',timeout=600000)
  page.evaluate('()=>navTo("health")')
 for lang in langs:
  page.evaluate('''l=>{state.lang=l; if(window.paint)paint();else navTo('health');DeepPetExperience294.sync()}''',lang)
  page.wait_for_timeout(150)
  vals=page.evaluate('''()=>Array.from(document.querySelectorAll('#main-scroll .dp294-meter')).map(e=>({key:e.closest('[data-page]')?.dataset.page,val:e.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')}))''')
  check(lang+' exact five rows',sorted(v['key'] or '' for v in vals)==sorted(keys),vals)
  note=page.locator('.dp941-prevention .dp1041-prevention-intro').text_content() or ''
  check(lang+' individualized note', 'DeepPet AI' in note,note)
  if a.fixture:
   page.evaluate('''()=>{state.dp909FromWatchAll=true;state.detail=null;document.querySelector('[data-action=dp70-watch-open]').click();state.detail='dp70-watch';const b=document.createElement('button');b.dataset.action='dp70-watch-back';document.body.append(b);b.click();b.remove()}''')
   check(lang+' direct return clears stale list origin',page.evaluate('JSON.stringify(lastRoute)===JSON.stringify(["health",null])'))
  else:
   b=page.locator('.dp941-prevention [data-action="dp70-watch-open"]').first
   if b.count() and b.is_enabled():
    page.evaluate('state.dp909FromWatchAll=true');b.click();page.wait_for_function('state.detail==="dp70-watch"')
    page.locator('.dp70-watch-detail-page [data-action="dp70-watch-back"],.dp70-watch-detail-page [data-action="dp909-watch-all-back"]').first.click();page.wait_for_function('state.tab==="health"&&state.detail===null');check(lang+' direct return',True)
   else:check(lang+' direct return',False,'No enabled prevention row')
 if a.fixture:
  page.evaluate('''()=>{state.lang='zht';state.detail=null;records={day:'2026-12-11',meals:[{date:'2026-12-11',grams:50,kcal:90}],explicitNoMed:true,vax:[{date:'2026-12-01',status:'done',name:'vaccine'}],worms:[{date:'2026-12-01',nextDate:'2027-01-01',brand:'product'}],recoveryActive:true,recoveryToday:true};paint();DeepPetExperience294.sync()}''')
  check('five complete saved record fixtures',page.evaluate("Array.from(document.querySelectorAll('.dp294-track')).every(x=>x.getAttribute('aria-valuenow')==='100')"))
  page.evaluate('''()=>{records.meals=[];records.recoveryToday=false;DeepPetExperience294.sync()}''')
  check('deletion and incomplete recovery reflected',page.evaluate("['food','recovery-care'].every(k=>document.querySelector('[data-page='+k+'] .dp294-track').getAttribute('aria-valuenow')==='0')"))
  page.evaluate('''()=>{blank=true;DeepPetExperience294.sync()}''')
  check('blank isolated from preceding pet',page.evaluate("Array.from(document.querySelectorAll('.dp294-track')).every(x=>x.getAttribute('aria-valuenow')==='0')"))
  page.evaluate('''()=>{state.detail='dp905-watch-all';document.querySelector('[data-action=dp70-watch-open]').click();state.detail='dp70-watch';const b=document.createElement('button');b.dataset.action='dp909-watch-all-back';document.body.append(b);b.click();b.remove()}''')
  check('explicit list origin preserved',page.evaluate('JSON.stringify(lastRoute)===JSON.stringify(["health","dp905-watch-all"])'))
 check('page errors',not errors,errors);browser.close()
result={'scope':'isolated fixture' if a.fixture else 'actual local app','rows':rows,'passed':sum(x['status']=='PASS' for x in rows),'failed':sum(x['status']=='FAIL' for x in rows)}
out=APP/'QA'/('Health_300_Isolated_Result.json' if a.fixture else 'Health_300_Local_Result.json');out.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');print(out);sys.exit(bool(result['failed']))
