"""Run against the complete installation in a fresh Chromium profile. No forced clicks.
Measurements start at the real browser input (pointerdown) and include two paint frames.
A loading shell is NOT content-ready. All measured operations must be <= 1000 ms.
Cold first download and exact model preparation are measured separately, not hidden.
"""
import argparse, json, os, re, sys, time, threading, zipfile, traceback
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
R=Path(__file__).resolve().parent.parent; Q=R/'QA'; OUT=Q/'Performance_311_Actual';OUT.mkdir(exist_ok=True)
A=argparse.ArgumentParser();A.add_argument('--smoke',action='store_true');args=A.parse_args()
report={'version':(R/'VERSION.txt').read_text().strip(),'scope':'complete local app; real input to content-ready paint','budget_ms':1000,'rows':[],'errors':[],'complete':False}
PENDING='#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating'
def save():
 (OUT/'performance.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
def row(name,status,**values):
 report['rows'].append(dict(name=name,status=status,**values));save();print(name,status,values.get('ms',''),flush=True)
def archive():
 save();out=Q/'DeepPet_311_Performance_RESULT.zip'
 with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
  for f in OUT.rglob('*'):
   if f.is_file():z.write(f,f.relative_to(OUT))
 print('Result:',out,flush=True)
missing=[p for p in sorted(set(x.split('?')[0] for x in re.findall(r'(?:src|href|data-src)="((?:assets|data)/[^"<>]+)"',(R/'index.html').read_text()))) if not (R/p).is_file()]
if missing:
 row('complete original assets','BLOCKED',missing=missing);archive();sys.exit(1)
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R.parent)));threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{R.name}/index.html'
INIT='''()=>{window.__dp311Input=null;window.__dp311Long=[];for(const n of ['pointerdown','keydown'])document.addEventListener(n,e=>{if(e.isTrusted)window.__dp311Input=performance.now()},true);try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__dp311Long.push({start:e.startTime,duration:e.duration})}).observe({type:'longtask',buffered:true})}catch(e){}}'''
# Do not mistake a pending card or an old pet for a completed view.
READY='''()=>{const m=document.querySelector('#main-scroll');return !!m&&m.getBoundingClientRect().height>0&&!!m.innerText.trim()&&!document.querySelector('''+json.dumps(PENDING)+''')&&!document.getElementById('dp-intro-root')}'''
try:
 with sync_playwright() as p:
  browser=None
  for o in ([{'channel':'chrome'},{'channel':'msedge'},{}] if os.name=='nt' else [{'executable_path':'/usr/bin/chromium'},{}]):
   try:browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**o);break
   except Exception:pass
  if browser is None:raise RuntimeError('Chromium not installed')
  context=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='zh-TW',has_touch=True,is_mobile=True)
  context.add_init_script('('+INIT+')()');page=context.new_page();page.set_default_timeout(12000)
  page.on('pageerror',lambda e:report['errors'].append(str(e)))
  page.on('response',lambda r:report['errors'].append(f'HTTP {r.status} {r.url}') if r.status>=400 and r.url.startswith(url.rsplit('/',1)[0]) else None)
  page.on('requestfailed',lambda r:report['errors'].append(f'{r.failure} {r.url}') if r.url.startswith(url.rsplit('/',1)[0]) and 'ABORTED' not in str(r.failure) else None)
  def timing():
   return page.evaluate('''()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(window.__dp311Input===null?null:Math.round(performance.now()-window.__dp311Input)))))''')
  def snap(name):
   try:page.screenshot(path=str(OUT/(re.sub(r'[^a-zA-Z0-9_-]','_',name)[:110]+'.png')),timeout=3500)
   except Exception:pass
  def target(sel):
   for loc in page.locator(sel).all():
    if loc.is_visible() and loc.is_enabled():return loc
   raise RuntimeError('No visible enabled control: '+sel)
  def click(name,sel,expected='true',budget=1000,timeout=15000,full=True):
   try:
    loc=target(sel);loc.scroll_into_view_if_needed();page.evaluate('window.__dp311Input=null');loc.tap(timeout=10000)
    expr='()=>('+expected+')' + ('&&('+READY+')()' if full else '')
    page.wait_for_function(expr,timeout=timeout,polling='raf');ms=timing();good=isinstance(ms,int) and ms<=budget
    row(name,'PASS' if good else 'SLOW',ms=ms,budget_ms=budget,state=page.evaluate('()=>({tab:state.tab,detail:state.detail,range:state.range,deepType:state.deepType,pet:state.dog,empty:state.emptyPreview,lang:state.lang})'))
    if not good:snap(name)
    return True
   except Exception as e:
    row(name,'FAIL',error=str(e)[:900]);snap(name);return False
  def nav(tab):return click('tab '+tab,f'.bottom-nav [data-action="nav"][data-page="{tab}"]',f'state.tab==={json.dumps(tab)}&&!state.detail')
  def startup(label):
   t=time.monotonic();page.goto(url,wait_until='domcontentloaded',timeout=60000);row(label+' network+DOM','MEASURED',ms=round((time.monotonic()-t)*1000))
   if page.locator('#dp-intro-root').count():
    for i in range(1,5):
     target(f'[data-intro-dot="{i}"]').tap();page.wait_for_function(f'window.__DeepPetOnboarding?.index==={i}',timeout=12000)
    page.evaluate('window.__dp311Input=null');target('.dp-intro-start-zone').tap();page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=60000)
    if page.evaluate('!!window.__dpBootFailed'):raise RuntimeError(str(page.evaluate('window.DeepPetBootStage257?.error')))
    ms=timing();row(label+' Get Start shell','PASS' if ms is not None and ms<=1000 else 'SLOW',ms=ms,boot=page.evaluate('window.DeepPetBootStage257'))
    try:
     page.wait_for_function(READY,timeout=300000,polling='raf');ms=timing();row(label+' Get Start full content','PASS' if ms is not None and ms<=1000 else 'SLOW',ms=ms)
    except Exception as e:row(label+' Get Start full content','FAIL',error=str(e)[:700]);snap(label+' cold');raise
   else:
    page.wait_for_function(READY,timeout=300000);row(label+' full load','MEASURED',ms=round((time.monotonic()-t)*1000))
  startup('cold')
  # All four tab transitions and every Deep category/period, for LAFA and blank user.
  for who in ['LAFA','New User']:
   nav('home');sel='[data-action="select-pet"][data-index="0"]' if who=='LAFA' else '[data-action="select-blank"]';expect='!state.emptyPreview&&state.dog===0' if who=='LAFA' else 'state.emptyPreview===true&&!state.connected&&!state.gpsEnabled'
   if not click('select '+who,'#main-scroll .pet-top-strip '+sel,expect):continue
   for _ in range(1 if args.smoke else 2):
    for tab in ['deep','health','me','home']:nav(tab)
   nav('deep')
   for k in range(3):
    if not click(f'{who} category {k}',f'[data-action="deep-category"][data-index="{k}"]',f'state.tab==="deep"&&Number(state.deepType)==={k}'):continue
    for d in [7,30,1]:click(f'{who} category {k} period {d}',f'[data-action="range"][data-value="{d}"]',f'state.tab==="deep"&&Number(state.range)==={d}')
    if who=='LAFA':
     for d in [7,30]:
      if click(f'LAFA category {k} trend {d}',f'button[data-dp284-track="{d}"]',f'state.tab==="deep"&&Number(state.range)==={d}'):click(f'LAFA category {k} return daily','[data-action="range"][data-value="1"]','Number(state.range)===1')
     click(f'LAFA category {k} calendar range','[data-action="range"][data-value="7"]','Number(state.range)===7')
     try:
      b=target('[data-action="dp905-date-open"][data-date]');date=b.get_attribute('data-date');sel=f'[data-action="dp905-date-open"][data-date="{date}"]'
      if click(f'LAFA category {k} calendar date {date}',sel,'!!state.detail||!!state.modal'):
       click(f'LAFA category {k} calendar return','[data-action="dp905-detail-back"],[data-action="dp90-wave-back"],[data-action="health-back"],[data-action="owner-all-nights-back"]','state.tab==="deep"&&!state.detail&&!state.modal')
     except Exception as e:row(f'LAFA category {k} calendar date','FAIL',error=str(e)[:600])
     nav('deep')
   nav('health')
   for key in ['food','med','vaccines','deworming','recovery-care','summary','reports','vet-report']:
    if click(f'{who} health {key}',f'[data-action="health-detail"][data-page="{key}"],'+('[data-action="vet-brief"]' if key=='vet-report' else f'[data-action="empty-open-health"][data-page="{key}"]'),f'state.tab==="health"&&!!state.detail'):
     if not click(f'{who} health {key} back','[data-action="health-back"],[data-action="dp1011-care-back"],[data-action="vet-page-back"]','state.tab==="health"&&!state.detail'):nav('health')
    else:nav('health')
   nav('me')
   if who=='LAFA':
    if click('heart moment','[data-action="heart-moment"]','!!state.modal||!!state.detail||!!document.querySelector(".dp-moment-page")',full=True):nav('me')
   for lang in ['en','ko','zh','zht']:
    if click(f'{who} open language {lang}','[data-action="language-detail"]','!!state.modal||!!state.detail'):
     click(f'{who} choose language {lang}',f'[data-action="pick-language"][data-lang="{lang}"]',f'state.lang==="{lang}"&&!state.modal')
    else:nav('me')
  nav('home');click('warm New User to LAFA','#main-scroll .pet-top-strip [data-action="select-pet"][data-index="0"]','!state.emptyPreview&&state.dog===0');click('other gallery pet','#main-scroll .pet-top-strip [data-action="select-pet"][data-index="1"]','!state.emptyPreview&&state.dog===1');click('other gallery pet to LAFA','#main-scroll .pet-top-strip [data-action="select-pet"][data-index="0"]','!state.emptyPreview&&state.dog===0')
  startup('warm reload');report['long_tasks']=page.evaluate('window.__dp311Long||[]');report['complete']=True;browser.close()
except Exception as e:
 row('actual performance run','BLOCKED',error=str(e)[:1300]);traceback.print_exc()
finally:
 server.shutdown();report['all_under_one_second']=report['complete'] and not report['errors'] and all(r['status'] in ('PASS','MEASURED') for r in report['rows']);archive()
sys.exit(0 if report['all_under_one_second'] else 1)
