"""Non-destructive DeepPet UI smoke test. Run next to extracted index.html, or pass its folder.
Requires Playwright and an installed Chromium. Uses a fresh browser context, no personal profile.
This checks main routes and selected states, not every detail/form or clinical accuracy. Captures route text and representative screenshots for manual review.
"""
from pathlib import Path
import sys, json, threading, time, traceback, zipfile
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from datetime import datetime
from playwright.sync_api import sync_playwright
import re, argparse
parser=argparse.ArgumentParser(description="DeepPet V10.247 targeted UI retest")
parser.add_argument("folder",nargs="?",default=str(Path(__file__).resolve().parent))
parser.add_argument("--langs",nargs="+",choices=["zht","zh","en","ko"],default=["zht","zh","en","ko"])
args=parser.parse_args()
root=Path(args.folder).expanduser().resolve()
if not (root/'index.html').is_file(): raise SystemExit('Place this file beside index.html, or pass the extracted folder path.')
if not (root/'VERSION.txt').is_file() or (root/'VERSION.txt').read_text(encoding='utf-8').strip()!='10.247': raise SystemExit('Expected DeepPet V10.247. Extract the new ZIP, then place this script beside its index.html.')
out=Path.home()/('DeepPet_UI_QA_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); out.mkdir()
visual=[]
(out/'screenshots').mkdir()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root))); threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/index.html'; results=[]; errors=[]; attempts=[]; onboarding=[]; steps=0
langs={'zht':('zh-TW','zh-Hant'),'zh':('zh-CN','zh-Hans'),'en':('en-US','en'),'ko':('ko-KR','ko')}
def check(p,name,fn):
 global steps
 steps+=1
 try: fn(); results.append({'name':name,'status':'pass'}); print('PASS',name,flush=True); return True
 except Exception as e:
  results.append({'name':name,'status':'fail','error':str(e)}); print('FAIL',name,str(e).splitlines()[0],flush=True)
  try: p.screenshot(path=str(out/f'fail-{steps}.png'),full_page=False,timeout=4000)
  except Exception: pass
  return False
def capture(p,lang,pet,section):
 # Capture displayed text from every successful route, and representative screenshots.
 # Overflow signals are review candidates, not automatically confirmed layout bugs.
 try:
  result=p.evaluate("""() => {
    const main=document.querySelector('#app .app-main');
    const rect=main.getBoundingClientRect();
    return {text:main.innerText, htmlLang:document.documentElement.lang,
      viewport:innerWidth, horizontalOverflow:document.documentElement.scrollWidth>innerWidth+2,
      clippedText:[...main.querySelectorAll('button,span,label')].filter(e=>e.clientWidth>0 && e.scrollWidth>e.clientWidth+3 && getComputedStyle(e).overflowX==='hidden').slice(0,40).map(e=>e.innerText.slice(0,160))};
  }""")
  result.update({'lang':lang,'pet':pet,'section':section})
  if pet in (0,1,'blank'):
   name=re.sub(r'[^a-zA-Z0-9_-]','_',f'{lang}-{pet}-{section}')+'.png'
   try:
    p.screenshot(path=str(out/'screenshots'/name),full_page=False,timeout=8000)
    result['screenshot']='screenshots/'+name
   except Exception as e: result['screenshotError']=str(e)
  visual.append(result)
 except Exception as e:
  errors.append({'type':'capture','lang':lang,'pet':pet,'section':section,'error':str(e)})
def click(p,sel): p.locator(sel).first.click(timeout=15000)
def wait(p,js): p.wait_for_function(js,timeout=30000)
def ready(p,timeout=30000):
 p.wait_for_function("document.querySelector('#app .app-main') && !document.querySelector('.dp-gallery-loading') && !document.querySelector('.dp-boot-error')",timeout=timeout)
def nav(p,name):
 click(p,f'.bottom-nav [data-action="nav"][data-page="{name}"]');wait(p,f"state.tab === {json.dumps(name)} && document.querySelector('.bottom-nav [data-page=\"{name}\"].active')");ready(p)
def pick(p,pet):
 sel='.pet-top-strip [data-action="select-blank"]' if pet=='blank' else f'.pet-top-strip [data-action="select-pet"][data-index="{pet}"]'
 click(p,sel);wait(p,'state.emptyPreview===true' if pet=='blank' else f'!state.emptyPreview && state.dog==={pet}');ready(p)
 wait(p,f'document.querySelector({json.dumps(sel+".active")}) !== null')
def screen(p,pet,k,n):
 click(p,f'.tabs [data-action="deep-category"][data-index="{k}"]');wait(p,f'state.tab==="deep" && Number(state.deepType)==={k}');ready(p)
 click(p,f'.segment [data-action="range"][data-value="{n}"]');wait(p,f'Number(state.range)==={n}');ready(p)
 wait(p,f"document.querySelector('.tabs [data-index=\"{k}\"].active') && document.querySelector('.segment [data-value=\"{n}\"].active')")
 assert p.evaluate('state.emptyPreview===true' if pet=='blank' else f'!state.emptyPreview && state.dog==={pet}'),'Pet state changed during navigation'
 if n!=1: assert p.locator('.dp236-today-summary').count()==0,'Today summary visible outside single day'
 text=p.locator('#app .app-main').inner_text(); assert text.strip(), 'Empty page'
 if pet not in ('blank',31):
  mismatches=p.evaluate("""() => {const nodes=[...document.querySelectorAll('#app .dp215-guidance[data-dp215-metric]')];const rows=DeepPetSignalScoring.getDaily(state.dog),date=deepChosenDate(),n=Number(state.range);return nodes.filter(e=>{const key=e.dataset.dp215Metric;const expected=DeepPetUnifiedDeep.period(rows,n,key,date).score;return e.dataset.date!==date||Number(e.dataset.range)!==n||(e.dataset.score===''?null:Number(e.dataset.score))!==expected;}).map(e=>({key:e.dataset.dp215Metric,date:e.dataset.date,score:e.dataset.score}));}""")
  assert not mismatches, f'Rendered guidance/period mismatch: {mismatches}'
 if pet==0 and n>1 and k==0:
  assert p.locator('[data-dp903-metric="heart"] .milo-verified-value,[data-dp903-metric="breath"] .milo-verified-value').count()==0,'Unlabelled LAFA period raw heading'
 if pet==0 and n>1:
  mixed=p.evaluate("""()=>{const key=['cardio','sleep','activityRecovery'][Number(state.deepType)];const s=DeepPetUnifiedDeep.period(DeepPetSignalScoring.getDaily(state.dog),Number(state.range),key,deepChosenDate());return Boolean(s.sourceDays?.real&&s.sourceDays?.synthetic);}""")
  if mixed: assert p.locator('.dp-range-quality').count()>0 and any(x in p.locator('.dp-range-quality').first.inner_text() for x in ('不混算','Only measured records','실측만 사용')),'Mixed provenance explanation missing'
 # Review untranslated text and clipping separately; do not auto-fail on user names or legitimate acronyms.
 return
try:
 with sync_playwright() as w:
  for lang in dict.fromkeys(args.langs):
   locale,html_lang=langs[lang]
   b=w.chromium.launch(headless=True)
   def new_page():
    page=b.new_page(locale=locale,viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
    page.on('pageerror',lambda e,l=lang:errors.append({'lang':l,'type':'pageerror','error':str(e)}))
    page.on('console',lambda m,l=lang:errors.append({'lang':l,'type':'console-error','error':m.text}) if m.type=='error' else None)
    return page
   p=new_page()
   def boot_once():
    started=time.monotonic()
    print(f'{lang}: loading local V10.247...',flush=True)
    p.goto(url,wait_until='commit',timeout=120000)
    # The controller is installed partway through verified.js. Wait for the
    # LAST entry script and the real app before touching the introduction.
    p.wait_for_function("""() => window.__dpBooting===false &&
      document.querySelector('#app .app-main') &&
      !document.querySelector('.dp-gallery-loading') &&
      !document.querySelector('.dp-boot-error') &&
      (!document.querySelector('#dp-intro-root') ||
        (typeof window.__DeepPetOnboarding?.go==='function' && typeof window.__DeepPetOnboarding?.finish==='function'))""",timeout=240000)
    print(f'{lang}: app initialization complete ({time.monotonic()-started:.1f}s)',flush=True)
    if p.locator('#dp-intro-root').count():
     record={'lang':lang,'method':'physical-click','status':'pending'}
     try:
      p.locator('[data-intro-dot="4"]').click(timeout=12000)
      p.wait_for_function('window.__DeepPetOnboarding.index===4',timeout=12000)
      p.locator('.dp-intro-start-zone').click(timeout=12000)
      p.wait_for_function('!document.querySelector("#dp-intro-root")',timeout=20000)
      record['status']='pass'
     except Exception as e:
      record.update(status='fail',error=str(e))
      print(f'{lang}: onboarding physical click failed; testing main routes separately',flush=True)
      try:
       record['diagnostics']=p.evaluate("""()=>({booting:window.__dpBooting,readyState:document.readyState,index:window.__DeepPetOnboarding?.index,controls:[...document.querySelectorAll('#dp-intro-root button')].map(e=>{const r=e.getBoundingClientRect();return {label:e.getAttribute('aria-label'),hidden:e.hidden,x:r.x,y:r.y,width:r.width,height:r.height,display:getComputedStyle(e).display,visibility:getComputedStyle(e).visibility,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,150)}})})""")
       p.screenshot(path=str(out/f'onboarding-{lang}.png'),timeout=8000)
      except Exception as diag:record['diagnosticError']=str(diag)
      # Use the existing production controller for main-route setup only.
      # Do not count the unsuccessful physical click as passed.
      p.evaluate("""()=>{const c=window.__DeepPetOnboarding;if(document.querySelector('#dp-intro-root')){c.go(4);c.finish();}}""")
      record['mainRouteSetup']='production-controller'
     finally: onboarding.append(record)
    ready(p,timeout=180000)
    assert p.locator('#dp-intro-root').count()==0,'Onboarding still visible'
    assert p.evaluate('!document.getElementById("app").hasAttribute("inert")'),'App still inert'
    nav(p,'me');click(p,'[data-action="language-detail"]');click(p,f'[data-action="pick-language"][data-lang="{lang}"]')
    wait(p,f'state.lang==={json.dumps(lang)} && document.documentElement.lang==={json.dumps(html_lang)}');ready(p);nav(p,'home')
   def boot():
    global p
    for attempt in (1,2,3):
     try:
      boot_once()
      attempts.append({'lang':lang,'attempt':attempt,'status':'pass'})
      return
     except Exception as e:
      attempts.append({'lang':lang,'attempt':attempt,'status':'fail','error':str(e)})
      print('BOOT ATTEMPT FAILED',lang,attempt,str(e).splitlines()[0],flush=True)
      try:p.screenshot(path=str(out/f'boot-{lang}-{attempt}.png'),timeout=4000)
      except Exception:pass
      if attempt==3:raise
      p.close();p=new_page()
   if not check(p,f'{lang}: boot & language switch',boot):
    p.close();b.close();continue
   pets=p.locator('.pet-top-strip [data-action="select-pet"]').evaluate_all('(els)=>[...new Set(els.map(e=>Number(e.dataset.index)))]')
   check(p,f'{lang}: 32 selectable profiles (31 gallery + New Pet)',lambda: (_ for _ in ()).throw(AssertionError(f'Found {len(pets)}')) if len(pets)!=32 else None)
   # Extended report regression: use the native report controls, never print or upload.
   for pet in [1]:
    def report_open(pet=pet):
     nav(p,'home');pick(p,pet);nav(p,'health')
     click(p,'#app [data-action="vet-brief"]')
     if pet=='blank':
      p.wait_for_function("() => state.emptyPreview===true && ((state.modal==='pet-add' && !!document.querySelector('#overlay-root #addPetName')) || (state.detail==='vet-empty' && !!document.querySelector('#app .app-main')))",timeout=20000)
      assert p.locator('.vet-report-root').count()==0,'Blank profile exposed a report'
      assert p.locator('#overlay-root #addPetName').count()==0 or not p.locator('#overlay-root #addPetName').input_value(),'Blank name prefilled'
      if p.locator('#overlay-root #addPetName').count():
       for field in ('#addPetAge','#addPetWeight'):
        if p.locator(field).count():assert not p.locator(field).input_value(),f'Unexpected prefilled {field}'
       p.screenshot(path=str(out/f'blank-vet-{lang}.png'),timeout=8000)
     else:
      p.wait_for_function("() => !!document.querySelector('.vet-report-root')",timeout=20000)
      assert p.evaluate("!state.emptyPreview && vetReportData().baseline === Boolean(vetReportData().sensor && baselineProfile()?.ready===true)"),'Baseline differs from Me' 
    if check(p,f'{lang}/{pet}: veterinary report entry',report_open):
     if p.locator('.vet-report-root').count():
      for n in (1,7,30):
       def report_period(n=n):
        click(p,f'[data-action="vet-page-days"][data-days="{n}"], [data-action="vet-days"][data-days="{n}"]')
        wait(p,f'Number(state.vetDays)==={n}')
        p.wait_for_selector('.vet-report-root',timeout=20000)
        if pet!='blank':
         result=p.evaluate("""()=>{const d=vetReportData(),s=d.dp245?.stat;return {present:!!s,source:s?.sourceMode,real:d.real,days:d.days,rows:d.rows?.length,dates:d.valid?.map(r=>r.date)||[],selected:d.dp245?.dates||[]}}""")
         assert result['present'], 'Canonical report statistics unavailable'
         if result['present']:
          assert result['days']==n and result['rows']==n, str(result)
          assert set(result['dates']).issubset(set(result['selected'])),str(result)
          assert result['source']!='real' or result['real'],str(result)
          assert p.evaluate("vetReportData().baseline === Boolean(vetReportData().sensor && baselineProfile()?.ready===true)"),'Baseline differs from Me' 
          # Compare each reported rest value against the canonical same-pet/date/source rest model,
          # and compare the actual displayed report average. Missing or unqualified night data stay blank.
          rest=p.evaluate("""()=>{const d=vetReportData(),U=window.DeepPetUnifiedDeep,all=d.dp245.all,mode=d.dp245.stat.sourceMode;
            const rows=d.usable.map(({record,valid})=>{const stat=d.dp245.stat;const match=all.filter(x=>x && record && x.date===record.date && mode && !stat.ownerConflict && !stat.excludedInvalidDates.includes(x.date) && !stat.excludedSourceConflictDates.includes(x.date) && U.periodOwner(x)===String(state.dog)&&U.sourceKind(x)===mode);const m=match.length===1?(match[0].unified||match[0]):null;const night=m?.rest?.night;const expected=night?.qualified===true&&Number.isFinite(night.hours)&&night.hours>=0&&night.hours<=12?night.hours:null;return {date:record.date,value:Number.isFinite(record.sleep)?record.sleep:null,expected,valid};});
            const values=rows.filter(x=>x.valid&&x.value!==null).map(x=>x.value),mean=values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
            const el=document.querySelector('.vet-report-root .vet-report-section .vet-stat-grid>div:nth-child(4) strong');
            return {rows,mean,display:el?.firstChild?.textContent?.trim()||'',expectedDisplay:mean===null?'—':mean.toFixed(1)};}""")
          assert len(rest['rows'])==n, str(rest)
          assert all(r['value'] is None or (r['expected'] is not None and abs(r['value']-r['expected'])<1e-8 and 0<=r['value']<=12) for r in rest['rows']),str(rest)
          assert all(not r['valid'] or r['expected'] is None or r['value'] is not None for r in rest['rows']),str(rest)
          if result['source']=='real': assert all(r['expected'] is None or r['value'] is not None for r in rest['rows']),str(rest)
          assert rest['display']==rest['expectedDisplay'],str(rest)
          # Retain evidence from every tested period, even if all days are missing.
          (out/f'night-{lang}-{pet}-{n}.json').write_text(json.dumps(rest,ensure_ascii=False,indent=2),encoding='utf-8')

       if check(p,f'{lang}/{pet}: veterinary report {n} days',report_period):capture(p,lang,pet,f'vet-{n}')
     else: capture(p,lang,pet,'vet-entry')
    # Close any report modal with its native close control before next pet.
    try:
     if p.locator('.dp-vet-page [data-action="vet-page-back"]').count():click(p,'.dp-vet-page [data-action="vet-page-back"]')
     elif p.locator('[data-action="close-modal"]').count():click(p,'[data-action="close-modal"]')
    except Exception as e:errors.append({'lang':lang,'type':'report-close','error':str(e)})
   p.close()
   b.close()
except Exception as e:errors.append({'type':'runner','error':str(e),'trace':traceback.format_exc()});print(str(e))
finally:
 srv.shutdown();(out/'results.json').write_text(json.dumps({'scope':'targeted V10.247 report regression: Luna only: canonical overnight rest, displayed means, null-date regression and four languages; not full clinical validation','root':str(root),'selectedLanguages':args.langs,'bootAttempts':attempts,'onboarding':onboarding,'results':results,'errors':errors,'counts':{'pass':sum(r['status']=='pass' for r in results),'fail':sum(r['status']=='fail' for r in results)}},ensure_ascii=False,indent=2),encoding='utf-8')
 (out/'visual_review.json').write_text(json.dumps(visual,ensure_ascii=False,indent=2),encoding='utf-8')
 z=out.with_suffix('.zip')
 with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED) as f:
  for p in out.rglob('*'):
   if p.is_file():f.write(p,p.relative_to(out))
 print('RESULT ZIP:',z,flush=True)
 print('MAIN ROUTES:',sum(r['status']=='pass' for r in results),'pass,',sum(r['status']=='fail' for r in results),'fail; onboarding physical clicks:',[(r['lang'],r['status']) for r in onboarding],flush=True)
