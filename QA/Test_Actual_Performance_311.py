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
A=argparse.ArgumentParser();A.add_argument('--smoke',action='store_true');A.add_argument('--remaining-only',action='store_true');args=A.parse_args()
if args.remaining_only:
 OUT=Q/'Performance_319_Remaining';OUT.mkdir(exist_ok=True)
report={'version':(R/'VERSION.txt').read_text().strip(),'scope':'complete local app; real input to content-ready paint','budget_ms':1000,'rows':[],'errors':[],'complete':False,'remaining_only':args.remaining_only,'qa_revision':'319-r1'}
PENDING='#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating'
BLANK_READY='''(()=>{const m=document.querySelector('#main-scroll'),h=m?.querySelector('.home-hero-poster'),b=m?.querySelector('[data-action="select-blank"].active');const visible=e=>!!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;return state.tab==='home'&&state.emptyPreview===true&&!state.connected&&!state.gpsEnabled&&visible(b)&&visible(h)&&h.matches('.dp935-empty-hero,.blank-home-hero,.dp936-no-photo')&&!h.querySelector('.dp298-hero-image,.dp298-battery')})()'''
def save():
 (OUT/'performance.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
def row(name,status,**values):
 report['rows'].append(dict(name=name,status=status,**values));save();print(name,status,values.get('ms',''),flush=True)
def archive():
 save();out=Q/('DeepPet_319_Remaining_QA_RESULT.zip' if args.remaining_only else 'DeepPet_311_Performance_RESULT.zip')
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
    loc=target(sel);loc.scroll_into_view_if_needed();page.evaluate('window.__dp311Input=null');attempt=time.monotonic();loc.tap(timeout=10000)
    expr='()=>('+expected+')' + ('&&('+READY+')()' if full else '')
    page.wait_for_function(expr,timeout=timeout,polling='raf');ms=timing();good=isinstance(ms,int) and ms<=budget
    attempt_ms=round((time.monotonic()-attempt)*1000)
    row(name,'PASS' if good else 'SLOW',ms=ms,attempt_ms=attempt_ms,automation_overhead_ms=max(0,attempt_ms-ms) if isinstance(ms,int) else None,budget_ms=budget,state=page.evaluate('()=>({tab:state.tab,detail:state.detail,range:state.range,deepType:state.deepType,pet:state.dog,empty:state.emptyPreview,lang:state.lang})'),switch_trace=page.evaluate('window.DeepPetPetSwitch307?.trace()?.slice(-1) || []') if any(w in name for w in ['LAFA','gallery pet','select New User']) else [])
    if not good or attempt_ms>budget:snap(name)
    return True
   except Exception as e:
    diagnostic={}
    try:diagnostic=page.evaluate("""()=>({state:{tab:state.tab,detail:state.detail,dog:state.dog,empty:state.emptyPreview,connected:state.connected,gps:state.gpsEnabled,modal:state.modal},overlay:document.getElementById("overlay-root")?.dataset.currentModal,pending:[...document.querySelectorAll('#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating')].map(e=>e.className),hero:document.querySelector('#main-scroll .home-hero-poster')?.className,blankActive:!!document.querySelector('#main-scroll [data-action=select-blank].active'),switchTrace:window.DeepPetPetSwitch307?.trace(),boot:window.DeepPetBootStage257,longTasks:window.__dp311Long?.slice(-30)})""")
    except Exception:pass
    if name=='select New User':
     try:diagnostic['blankReadiness']=page.evaluate('()=>({ready:'+BLANK_READY+',heroClass:document.querySelector("#main-scroll .home-hero-poster")?.className,selected:!!document.querySelector("#main-scroll [data-action=select-blank].active"),photo:!!document.querySelector("#main-scroll .home-hero-poster .dp298-hero-image"),battery:!!document.querySelector("#main-scroll .home-hero-poster .dp298-battery")})')
     except Exception:pass
    row(name,'FAIL',error=str(e)[:900],diagnostic=diagnostic);snap(name);return False
  def require(ok,description):
   if not ok:raise RuntimeError('Dependent operations blocked: '+description)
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
     boot=page.evaluate('window.DeepPetBootStage257');row(label+' pre-click preparation','MEASURED',ms=round(boot['homeReadyAt']-boot['started']) if isinstance(boot,dict) and boot.get('homeReadyAt') is not None and boot.get('started') is not None else None,render_ms=boot.get('renderMs') if isinstance(boot,dict) else None)
    except Exception as e:row(label+' Get Start full content','FAIL',error=str(e)[:700]);snap(label+' cold');raise
   else:
    page.wait_for_function(READY,timeout=300000);row(label+' full load','MEASURED',ms=round((time.monotonic()-t)*1000))
  startup('cold 1')
  if args.remaining_only:
   for trial in (2,3):
    context.close();context=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='zh-TW',has_touch=True,is_mobile=True)
    context.add_init_script('('+INIT+')()');page=context.new_page();page.set_default_timeout(12000)
    page.on('pageerror',lambda e:report['errors'].append(str(e)))
    page.on('response',lambda r:report['errors'].append(f'HTTP {r.status} {r.url}') if r.status>=400 and r.url.startswith(url.rsplit('/',1)[0]) else None)
    page.on('requestfailed',lambda r:report['errors'].append(f'{r.failure} {r.url}') if r.url.startswith(url.rsplit('/',1)[0]) and 'ABORTED' not in str(r.failure) else None)
    startup('cold '+str(trial))
  HEART_BACK='#dp-story-panel.open .hm-back'
  HEART_READY='(()=>{const p=document.querySelector("#dp-story-panel.open .dp54-photo"),b=document.querySelector("#dp-story-panel.open .hm-back");return !!p&&p.complete&&p.naturalWidth>0&&!!b&&b.getBoundingClientRect().width>0&&b.getBoundingClientRect().height>0})()'
  # All four tab transitions and every Deep category/period, for LAFA and blank user.
  for who in ['LAFA','New User']:
   require(nav('home'),'Home navigation');sel='[data-action="select-pet"][data-index="0"]' if who=='LAFA' else '[data-action="select-blank"]';expect='!state.emptyPreview&&state.dog===0&&!!document.querySelector("#main-scroll .home-hero-poster")' if who=='LAFA' else BLANK_READY
   require(click('select '+who,'#main-scroll .pet-top-strip '+sel,expect),'pet selection '+who)
   if who=='New User':
    iso=page.evaluate('()=>({days:window.DeepPetSignalScoring.getDaily(state.dog).length,features:window.DeepPetSignalScoring.getFeatures(state.dog).length,quality:qualityForDay(29).valid,capture:dp143Capture(state.dog,iso(localDate()))===null})')
    ok=iso=={'days':0,'features':0,'quality':False,'capture':True};row('New User data isolation','PASS' if ok else 'FAIL',actual=iso);require(ok,'blank data isolation')
   if not args.remaining_only or who=='New User':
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
       if click(f'LAFA category {k} calendar date {date}',sel,f'state.tab==="deep"&&((Number(state.range)===1&&state.deepSelectedDate==={json.dumps(date)})||((!!state.detail||!!state.modal)&&[state.dp905ChosenDate,state.dp90WaveDate,state.dp936EnergyDate].includes({json.dumps(date)})))'):
        if page.evaluate('!!state.detail||!!state.modal'):
         click(f'LAFA category {k} calendar return','[data-action="dp905-detail-back"],[data-action="dp90-wave-back"],[data-action="health-back"],[data-action="owner-all-nights-back"]','state.tab==="deep"&&!state.detail&&!state.modal')
        else:click(f'LAFA category {k} calendar return','[data-action="range"][data-value="7"]','state.tab==="deep"&&Number(state.range)===7&&!state.detail')
      except Exception as e:row(f'LAFA category {k} calendar date','FAIL',error=str(e)[:600])
      nav('deep')
    nav('health')
    for key in (['vet-report','food','med','vaccines','deworming','recovery-care','summary','reports'] if who=='New User' else ['food','med','vaccines','deworming','recovery-care','summary','reports','vet-report']):
     if who=='New User' and key=='vet-report':
      ok=click('New User health vet-report','#main-scroll [data-action="vet-brief"],#main-scroll [data-action="health-detail"][data-page="vet-report"]','state.tab==="health"&&state.emptyPreview===true&&state.detail==="vet-empty"&&!state.modal&&!!document.querySelector("#main-scroll .dp319-vet-empty[data-measurement-state=empty] h1")&&!!document.querySelector("#main-scroll .dp319-vet-empty [data-action=pet-add]")&&!document.querySelector("#main-scroll .vet-report-root")')
      if ok:click('New User health vet-report back','#main-scroll [data-action="health-back"]','state.tab==="health"&&!state.detail&&!state.modal&&state.emptyPreview===true')
      elif page.evaluate('!!state.modal'):
       click('recover unexpected vet modal','#overlay-root [data-action="modal-close"]','!state.modal&&state.emptyPreview===true')
      nav('health');continue
     if click(f'{who} health {key}',f'[data-action="health-detail"][data-page="{key}"],[data-action="empty-open-health"][data-page="{key}"]'+(',[data-action="vet-brief"]' if key=='vet-report' else ', .dp1075-exam .dp916-secondary[data-dp916="open"],.dp1075-exam .dp916-secondary[data-dp921="list"]' if key=='reports' else ''),f'state.tab==="health"&&!!state.detail'):
      if not click(f'{who} health {key} back','[data-action="health-back"],[data-action="dp1011-care-back"],[data-action="vet-page-back"],[data-dp921="back-health"]','state.tab==="health"&&!state.detail'):nav('health')
     else:nav('health')
   require(nav('me'),'Me navigation')
   if who=='LAFA':
    require(click('heart moment','[data-action="heart-moment"]',HEART_READY,full=False),'Heart Moment opening')
    require(click('heart moment back',HEART_BACK,'state.tab==="me"&&!document.querySelector("#dp-story-panel.open")&&!state.detail&&!state.modal'),'visible Heart Moment return')
   for lang in ['en','ko','zh','zht']:
    require(click(f'{who} open language {lang}','[data-action="language-detail"]','state.modal==="language-detail"&&!!document.querySelector("[data-action=pick-language]")'),'language menu '+who)
    require(click(f'{who} choose language {lang}',f'[data-action="pick-language"][data-lang="{lang}"]',f'state.lang==="{lang}"&&!state.modal&&state.tab==="me"&&!state.detail'),'language switch '+lang)
  require(nav('home'),'Home after language switching');click('warm New User to LAFA','#main-scroll .pet-top-strip [data-action="select-pet"][data-index="0"]','!state.emptyPreview&&state.dog===0');click('other gallery pet','#main-scroll .pet-top-strip [data-action="select-pet"][data-index="1"]','!state.emptyPreview&&state.dog===1');click('other gallery pet to LAFA','#main-scroll .pet-top-strip [data-action="select-pet"][data-index="0"]','!state.emptyPreview&&state.dog===0')
  if args.remaining_only:
   for trial in (2,3):
    click(f'other gallery pet {trial}', '#main-scroll .pet-top-strip [data-action="select-pet"][data-index="1"]','!state.emptyPreview&&state.dog===1');click(f'other gallery pet to LAFA {trial}', '#main-scroll .pet-top-strip [data-action="select-pet"][data-index="0"]','!state.emptyPreview&&state.dog===0')
  report['cold_long_tasks']=page.evaluate('window.__dp311Long||[]');startup('warm reload');report['long_tasks']=page.evaluate('window.__dp311Long||[]');report['complete']=True;browser.close()
except Exception as e:
 row('actual performance run','BLOCKED',error=str(e)[:1300]);traceback.print_exc()
finally:
 server.shutdown();report['all_under_one_second']=report['complete'] and not report['errors'] and all(r['status'] in ('PASS','MEASURED') for r in report['rows']);archive()
sys.exit(0 if report['all_under_one_second'] else 1)
