from pathlib import Path
from datetime import datetime
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import threading, json, time, traceback, zipfile, urllib.parse
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
assert (root/'index.html').is_file(), 'Place QA260.py next to index.html'
assert 'V10.260' in (root/'index.html').read_text(encoding='utf-8'), 'Expected V10.260'
out=Path.home()/('DeepPet_BACKGROUND_QA_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'));out.mkdir()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'; results=[];errors=[];network=[]
EXPECTED={'2026-12-05': {'heart': 96, 'breath': 98, 'hrv': 79, 'stable': 97, 'cardio': 88, 'sleep': 96, 'energy': 93, 'recovery': 17, 'calm': 87, 'activityRecovery': 48, 'physiol': 68, 'rhythm': 91}, '2026-12-06': {'heart': 98, 'breath': 98, 'hrv': 79, 'stable': 92, 'cardio': 88, 'sleep': 96, 'energy': 93, 'recovery': 19, 'calm': 87, 'activityRecovery': 49, 'physiol': 68, 'rhythm': 90}, '2026-12-12': {'heart': 98, 'breath': 99, 'hrv': 79, 'stable': 86, 'cardio': 88, 'sleep': 97, 'energy': 93, 'recovery': 19, 'calm': 87, 'activityRecovery': 49, 'physiol': 69, 'rhythm': 88}, '2026-12-13': {'heart': 98, 'breath': 98, 'hrv': 78, 'stable': 97, 'cardio': 88, 'sleep': 97, 'energy': 93, 'recovery': 18, 'calm': 87, 'activityRecovery': 49, 'physiol': 69, 'rhythm': 91}}
boot="""()=>window.__dpBooting===false && window.DeepPetBootStage257?.completeAt!=null && document.querySelector('#app .app-main') && !document.querySelector('.dp-boot-error')"""
full="""()=>!window.DeepPetLafaBackground258?.status().pending && !document.querySelector(".dp-gallery-loading,.dp258-pending,.dp-boot-error") && document.querySelector("#app .app-main")"""
init="""(()=>{const q=new URLSearchParams(location.search),date=q.get('qaDate');if(date){const Native=Date,offset=Native.parse(date+'T12:00:00+08:00')-Native.now();window.Date=new Proxy(Native,{construct(t,a,n){return Reflect.construct(t,a.length?a:[Native.now()+offset],n)},apply(){return new Native(Native.now()+offset).toString()},get(t,p,r){return p==='now'?()=>Native.now()+offset:Reflect.get(t,p,r)}});}window.__qaLongTasks=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__qaLongTasks.push({start:e.startTime,ms:e.duration})}).observe({type:'longtask',buffered:true})}catch(e){}})();"""
probe="""()=>{const d=iso(localDate()),m=DeepPetMiloAdaptiveScores.dayScores(d);return {date:d,source:m?.dataProvenance,scores:m?.unified?.scores??null,modelDate:m?.unified?.date??null,fixture:DeepPetMiloAdaptiveScores.usesFixture(d),bundled:window.DeepPetLafaFixtureCache255?.stats(),persistent:window.DeepPetLafaPersistent256?.stats(),anchor:DeepPetUnifiedDeep.storedAnchor('synthetic:0'),nav:performance.getEntriesByType('navigation').map(x=>({duration:x.duration,load:x.loadEventEnd,dom:x.domContentLoadedEventEnd})),longTasks:window.__qaLongTasks||[],htmlLang:document.documentElement.lang,pet:state.dog,background:window.DeepPetLafaBackground258?.status(),bootStage:window.DeepPetBootStage257};}"""
def context(b,locale):
 c=b.new_context(locale=locale,timezone_id='Asia/Singapore',viewport={'width':390,'height':844},is_mobile=True,has_touch=True);c.add_init_script(init);return c
def run(c,date,phase,locale,previous=None):
 p=c.new_page();label=f'{locale}-{date}-{phase}'
 p.on('pageerror',lambda e:errors.append({'case':label,'error':str(e)}))
 p.on('requestfailed',lambda r:network.append({'case':label,'url':r.url,'failure':r.failure}))
 p.on('response',lambda r:network.append({'case':label,'url':r.url,'status':r.status}) if r.status>=400 else None)
 try:
  start=time.monotonic();print(label,'starting',flush=True)
  res=p.goto(url+'?'+urllib.parse.urlencode({'qaDate':date}),wait_until='commit',timeout=120000)
  p.wait_for_function(boot,timeout=240000);elapsed=round(time.monotonic()-start,3)
  assert 'V10.260' in p.title(),p.title()
  # Capture actual initialization metrics before clicking the introduction.
  initial=p.evaluate('()=>({bootStage:window.DeepPetBootStage257,persistent:window.DeepPetLafaPersistent256.stats(),background:window.DeepPetLafaBackground258.status()})')
  assert initial['bootStage']['error'] is None and initial['bootStage']['cacheReadyAt'] is not None,initial['bootStage']
  assert len(initial['bootStage']['executed'])==35,initial['bootStage']
  intro_start=time.monotonic()
  if p.locator('#dp-intro-root').count():
   p.locator('[data-intro-dot="4"]').click(timeout=15000)
   p.wait_for_function('window.__DeepPetOnboarding?.index===4',timeout=15000)
   p.locator('.dp-intro-start-zone').click(timeout=15000)
   p.wait_for_function('!document.querySelector("#dp-intro-root")',timeout=20000)
  p.wait_for_function(boot,timeout=120000)
  assert p.locator('#app').get_attribute('inert') is None, 'APP is still inert'
  assert p.locator('#app .app-main').is_visible(), 'Home is not visible'
  intro_seconds=round(time.monotonic()-intro_start,3)
  visible_seconds=round(time.monotonic()-start,3)
  shell=p.evaluate("()=>({pending:!!document.querySelector('.dp258-pending'),text:document.querySelector('#app .app-main')?.innerText,nav:!!document.querySelector('#app .bottom-nav'),background:window.DeepPetLafaBackground258.status()})")
  if shell['pending']:
   assert '/100' not in shell['text'], 'Partial health score displayed'
   assert shell['nav'], 'Navigation unavailable during analysis'
   p.screenshot(path=str(out/(label+'-pending.png')),timeout=15000)
  p.wait_for_function(full,timeout=300000)
  full_seconds=round(time.monotonic()-start,3)
  data=p.evaluate(probe)
  assert not data['background']['pending'] and not data['background']['error'],data['background'] 
  assert data['date']==date and data['modelDate']==date and data['fixture'] and data['source']=='synthetic-waveform-lafa' and data['scores'] is not None, data
  assert data['persistent'] is not None,'Persistent module missing'
  heading=p.locator('#app .summary-card .summary-day strong')
  assert heading.count()==1,'Home summary heading missing'
  assert heading.get_attribute('data-dp260-source')=='sample','LAFA sample source label missing'
  data['homeSourceHeading']=heading.inner_text()
  data['homeSourceLabelPass']=True
  if previous is not None: assert data['scores']==previous,'Scores changed on reopening'
  before=data['persistent'];flush_start=time.monotonic()
  p.evaluate('()=>window.DeepPetLafaPersistent256.flush()');flush_sec=round(time.monotonic()-flush_start,3)
  after=p.evaluate('()=>window.DeepPetLafaPersistent256.stats()')
  # Saving is reported separately; a 5s performance failure is not mislabeled a functional pass.
  results.append({'case':label,'date':date,'phase':phase,'locale':locale,'bootSeconds':elapsed,'visibleHomeSeconds':visible_seconds,'fullHealthSeconds':full_seconds,'loadingShell':shell,'fullHealthUnder5s':full_seconds<=5,'introSeconds':intro_seconds,'onboardingPhysicalClick':'pass','initialPersistent':initial['persistent'],'cacheReadBeforeScoring':initial['persistent']['beforeReady']==0,'persistentReuseOnReopen': (data['persistent']['hits']>0 if 'reopen' in phase and date>'2026-12-05' else None),'functionalStatus':'pass','speedUnder5s':visible_seconds<=5,'reopenUnder2s':visible_seconds<=2 if 'reopen' in phase else None,'sameScoresAs258':data['scores']==EXPECTED.get(date),'workerStatus':'pass' if data['background']['workerErrors']==0 and data['background']['rejected']==0 and data['background']['fallbackDays']==0 else 'fail','sameScoresOnReopen':previous is None or data['scores']==previous,'httpStatus':res.status if res else None,'flushSeconds':flush_sec,'persistentAfterFlush':after,**data})
  p.screenshot(path=str(out/(label+'.png')),timeout=15000)
  print(label,'home',visible_seconds,'full',full_seconds,'worker',results[-1]['workerStatus'],'score parity',results[-1]['sameScoresAs258'],'background',data['background'],flush=True)
  return data['scores']
 except Exception as e:
  try:p.screenshot(path=str(out/(label+'-failure.png')),timeout=8000)
  except Exception:pass
  results.append({'case':label,'date':date,'phase':phase,'locale':locale,'functionalStatus':'fail','error':str(e),'trace':traceback.format_exc()});print('FAIL',label,str(e),flush=True);return None
 finally:p.close()
try:
 with sync_playwright() as w:
  b=w.chromium.launch(headless=True)
  # Same origin/storage across successive dates, then entirely new pages (not JS in-memory cache).
  c=context(b,'zh-TW')
  try:
   for date in ('2026-12-05','2026-12-06','2026-12-12','2026-12-13'):
    scores=run(c,date,'daily-first','zh-TW');run(c,date,'reopen','zh-TW',scores)
  finally:c.close()
  # Independent empty browser storage one week later; explicitly measures initial catch-up.
  c=context(b,'zh-TW')
  try:
   scores=run(c,'2026-12-12','empty-storage-first','zh-TW');run(c,'2026-12-12','empty-storage-reopen','zh-TW',scores)
  finally:c.close()
  for locale in ('zh-CN','en-US','ko-KR'):
   c=context(b,locale)
   try:run(c,'2026-12-12','language-boot',locale)
   finally:c.close()
  b.close()
except Exception as e:errors.append({'type':'runner','error':str(e),'trace':traceback.format_exc()})
finally:
 server.shutdown();server.server_close()
 (out/'results.json').write_text(json.dumps({'scope':'V10.260 local synthetic date simulation; actual onboarding clicks; background boot, visible loading shell and full health results timed separately; browser IndexedDB; no measured data or hardware validation','results':results,'errors':errors,'networkFailures':network,'summary':{'functionalPass':sum(r.get('functionalStatus')=='pass' for r in results),'workerPass':sum(r.get('workerStatus')=='pass' for r in results),'scoreParityPass':sum(r.get('sameScoresAs258') is True for r in results),'visibleUnder5s':sum(r.get('speedUnder5s') is True for r in results),'fullUnder5s':sum(r.get('fullHealthUnder5s') is True for r in results),'reopenUnder2s':sum(r.get('reopenUnder2s') is True for r in results)}},ensure_ascii=False,indent=2),encoding='utf-8')
 target=out.with_suffix('.zip')
 with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
  for f in out.iterdir():
   if f.is_file():z.write(f,f.name)
 print('RESULT ZIP:',target,flush=True)
