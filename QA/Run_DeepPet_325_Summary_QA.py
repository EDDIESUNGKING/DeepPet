"""Real local Chromium regression. No existing browser profile or owner records are used."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import argparse,datetime,json,os,subprocess,sys,threading,time,zipfile,hashlib,shutil,traceback
BASE=Path(__file__).resolve().parent; APP=BASE.parent; OUT=BASE/'QA_325_RESULTS'; OUT.mkdir(exist_ok=True)
P=argparse.ArgumentParser();P.add_argument('--worker',choices=['new','lafa']);P.add_argument('--smoke',action='store_true');P.add_argument('--visual-only',action='store_true');A=P.parse_args()
LANGS=['zht','zh','en','ko']; WIDTHS=[320,360,390,430,768]; TABS=['home','deep','health','me']; VERSION=(APP/'VERSION.txt').read_text().strip()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

def write(path,data):
 tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8');tmp.replace(path)

def worker(mode):
 from playwright.sync_api import sync_playwright
 result={'mode':mode,'version':VERSION,'smoke':A.smoke,'rows':[],'errors':[],'requests_failed':[],'console_errors':[],'complete':False}; target=OUT/(mode+'.json'); shots=OUT/mode;shots.mkdir(exist_ok=True)
 def save():write(target,result)
 def row(name,status,**extra):
  result['rows'].append({'name':name,'status':status,**extra});save();print(mode,name,status,flush=True)
 save(); server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(APP)));threading.Thread(target=server.serve_forever,daemon=True).start()
 try:
  with sync_playwright() as p:
   browser=None; errors=[]
   for opts in ([{'channel':'chrome'},{'channel':'msedge'},{}] if os.name=='nt' else [{'executable_path':'/usr/bin/chromium'},{}]):
    try:browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**opts);break
    except Exception as e:errors.append(str(e)[:300])
   if browser is None:raise RuntimeError('Browser launch failed: '+'; '.join(errors))
   context=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='zh-TW')
   page=context.new_page();page.set_default_timeout(12000);page.on('pageerror',lambda e:result['errors'].append(str(e)));page.on('requestfailed',lambda r:result['requests_failed'].append({'url':r.url,'failure':r.failure}));page.on('console',lambda m:result['console_errors'].append(m.text[:500]) if m.type=='error' else None)
   page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=60000)
   if page.locator('#dp-intro-root').count():
    for idx in range(1,5):
     page.locator(f'[data-intro-dot="{idx}"]').click()
     page.wait_for_function('(i)=>window.__DeepPetOnboarding?.index===i',arg=idx,timeout=12000)
    row('original 5 slides responsive','PASS')
    page.locator('.dp-intro-start-zone').click()
   page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=600000)
   if page.evaluate('!!window.__dpBootFailed'):raise RuntimeError(str(page.evaluate('window.DeepPetBootStage257?.error')))
   if page.locator('#dp-intro-root').count():page.wait_for_function('!document.querySelector("#dp-intro-root")',timeout=30000)
   row('actual startup','PASS',build=page.evaluate('window.DeepPetBuildVersion'),initial=page.evaluate('()=>({empty:state.emptyPreview,dog:state.dog,lang:state.lang})'))
   def ready():
    page.wait_for_function("document.querySelector('#main-scroll') && !document.querySelector('#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating')",timeout=300000 if mode=='lafa' else 30000)
   ready()
   if mode=='lafa':row('explicit LAFA profile','PASS' if page.evaluate('!state.emptyPreview && Number(state.dog)===0') else 'FAIL')
   # Exercise the actual selector path after entering New User, rather than mutating state.
   page.evaluate('()=>navTo("home")');ready()
   for pet in ((None,0,None,1,0,None) if mode=='new' else (None,0,None,1,0)):
    sel='#main-scroll .pet-top-strip [data-action="select-blank"]' if pet is None else f'#main-scroll .pet-top-strip [data-action="select-pet"][data-index="{pet}"]'
    try:
     click_info=None;started=time.monotonic();button=page.locator(sel).first;button.scroll_into_view_if_needed(timeout=12000);click_info=button.evaluate('e=>({action:e.dataset.action,index:e.dataset.index||null,rect:e.getBoundingClientRect().toJSON(),text:e.innerText})');button.click(timeout=15000,no_wait_after=True)
     page.wait_for_function("p=>{const m=document.querySelector('#main-scroll');return !!m&&!document.querySelector('#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating')&&(p===null?state.emptyPreview===true&&!state.connected&&!state.gpsEnabled:!state.emptyPreview&&Number(state.dog)===p)&&state.tab==='home'&&!!m.querySelector('.home-page-v30,.home-hero-poster,.blank-home-hero')}",arg=pet,timeout=15000)
     elapsed=round(time.monotonic()-started,3)
     actual=page.evaluate("""()=>({dog:state.dog,empty:state.emptyPreview,connected:state.connected,ring:document.querySelector('.pet-pill[data-index=\"0\"]')?.dataset.dp267HealthRing||null})""")
     ok=actual['empty'] and not actual['connected'] if pet is None else not actual['empty'] and actual['dog']==pet
     if pet is None:
      isolation=page.evaluate('()=>({days:window.DeepPetSignalScoring.getDaily(state.dog).length,features:window.DeepPetSignalScoring.getFeatures(state.dog).length,quality:qualityForDay(29).valid,capture:dp143Capture(state.dog,iso(localDate()))===null})');actual['blank_isolation']=isolation;ok=ok and isolation=={'days':0,'features':0,'quality':False,'capture':True}
     if not ok or elapsed>15:raise RuntimeError('Pet selection failed its actual state / 15-second budget or blank-data isolation')
     row('actual pet selector '+str(pet),'PASS',actual={**actual,'elapsed_seconds':elapsed,'trace':page.evaluate('window.DeepPetPetSwitch307?.trace()?.at(-1)')})
    except Exception as e:
     diagnostic={}
     try:
      diagnostic=page.evaluate("()=>({state:{dog:state.dog,empty:state.emptyPreview,tab:state.tab,detail:state.detail,connected:state.connected,gps:state.gpsEnabled},switching:!!window.__dp299Switching,trace:window.DeepPetPetSwitch307?.trace(),pending:[...document.querySelectorAll('#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating')].map(e=>({class:e.className,text:e.innerText})),hero:!!document.querySelector('#main-scroll .home-page-v30,#main-scroll .home-hero-poster,#main-scroll .blank-home-hero'),visibleModal:state.modal,mainText:document.querySelector('#main-scroll')?.innerText.slice(0,1000)})")
      page.screenshot(path=str(shots/('pet-switch-'+str(pet)+'-FAIL.png')),timeout=4000)
     except Exception as diag_error:diagnostic['diagnostic_error']=str(diag_error)
     row('actual pet selector '+str(pet),'FAIL',detail=str(e)[:1200],diagnostic=diagnostic,click=locals().get('click_info'));raise
   if mode=='new':row('existing New User selector','PASS' if page.evaluate('state.emptyPreview===true&&!state.connected&&!state.gpsEnabled') else 'FAIL')
   audit_js=r'''()=>{const m=document.querySelector('#main-scroll');if(!m)return {empty:true};const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};let clipped=[],colors={},contrast=[];const parse=s=>{const x=s.match(/rgba?\(([^)]+)\)/);return x?x[1].split(',').map(Number):null};const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((t,x,i)=>t+x*[.2126,.7152,.0722][i],0);for(const e of m.querySelectorAll('h1,h2,h3,h4,p,small,span,strong,button,label,a')){if(!vis(e)||e.closest('svg')||e.children.length||!e.textContent.trim())continue;const s=getComputedStyle(e),text=e.textContent.trim().slice(0,100);colors[s.color]=(colors[s.color]||0)+1;if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+4&&['hidden','clip'].includes(s.overflowX)&&s.textOverflow!=='ellipsis')clipped.push({text,client:e.clientWidth,scroll:e.scrollWidth});let b=e,back=null,unknown=false;while(b){const cs=getComputedStyle(b);if(cs.backgroundImage!=='none'){unknown=true;break}const c=parse(cs.backgroundColor);if(c&&(c.length===3||c[3]>=.99)){back=c;break}if(c&&c[3]>0){unknown=true;break}b=b.parentElement}const fg=parse(s.color);if(!unknown&&back&&fg&&(fg.length===3||fg[3]>=.99)){const a=lum(fg),b=lum(back),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),large=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.67&&parseInt(s.fontWeight)>=700);if(ratio<(large?3:4.5))contrast.push({text,ratio:+ratio.toFixed(2),fg:s.color,bg:back,size:s.fontSize});}}return {empty:!m.innerText.trim(),text:m.innerText.slice(0,250),docOverflow:document.documentElement.scrollWidth>innerWidth+2,mainOverflow:m.scrollWidth>m.clientWidth+3,clipped:clipped.slice(0,40),contrast:contrast.slice(0,80),colors,bodyBackground:getComputedStyle(document.body).backgroundColor,mainBackground:getComputedStyle(m).backgroundColor,meterCount:m.querySelectorAll('.dp294-meter').length,photo:m.querySelector('.dp298-hero-image')?.getAttribute('src')||null,photoLoaded:!!m.querySelector('.dp298-hero-image')?.naturalWidth};}'''
   def capture(name,tab,detail=None,kind=None,period=None):
    try:
     page.evaluate('([tab,detail,kind,period])=>{if(kind!==null)state.deepType=kind;if(period!==null)state.range=period;navTo(tab,detail)}',[tab,detail,kind,period]);ready();page.wait_for_timeout(150)
     x=page.evaluate(audit_js);page.screenshot(path=str(shots/(name+'.png')),timeout=15000,full_page=True)
     if x.get('empty') or x.get('docOverflow') or x.get('mainOverflow') or x.get('clipped'):status='FAIL'
     elif x.get('contrast'):status='REVIEW'
     else:status='PASS'
     if mode=='lafa' and tab=='home' and not detail:
      x['gallery']=page.evaluate('()=>({paired:state.connected,virtual:/^DP-VIRTUAL-/.test(state.connectedId||""),gps:state.gpsEnabled,battery:document.querySelector(".hm-home-battery,.dp1035-battery-top")?.innerText||"",hero:!!document.querySelector(".dp298-hero-image"),fit:getComputedStyle(document.querySelector(".dp298-hero-image")||document.body).objectFit})')
      if not (x['gallery']['paired'] and x['gallery']['virtual'] and x['gallery']['gps'] and x['gallery']['hero'] and x['gallery']['fit']=='cover'):status='FAIL'
     row(name,status,visual=x)
    except Exception as e:
     row(name,'FAIL',detail=str(e)[:1200]);
     try:page.screenshot(path=str(shots/(name+'-FAIL.png')),timeout=3000)
     except Exception:pass
   for lang in LANGS:
    page.evaluate('l=>{state.lang=l}',lang)
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('()=>{navTo("health")}');ready()
    page.locator('#main-scroll [data-action="health-detail"][data-page="summary"],#main-scroll [data-action="empty-open-health"][data-page="summary"]').first.click();ready()
    for period in (7,30):
     page.locator(f'#main-scroll [data-action="health-summary-range"][data-value="{period}"]').first.click();ready()
     page.wait_for_function('(v)=>state.tab==="health"&&state.detail==="summary"&&Number(state.healthSummaryDays)===v',arg=period,timeout=5000)
     x=page.evaluate(audit_js)
     details=page.evaluate("""()=>{const m=document.querySelector('#main-scroll');return {panels:m.querySelectorAll('.dp850-score-panel,.dp324-empty-summary-panel').length,legacy:m.querySelectorAll('.dp850-panel-eyebrow,.dp850-care-header>div>span,.dp850-hero-kicker').length,blank:state.emptyPreview===true,care:!!m.querySelector('.dp850-care,.dp324-empty-care'),points:m.querySelectorAll('[data-action=dp905-review-point]').length,chart:m.querySelectorAll('.dp905-review-chart').length,compact:!!m.querySelector('.dp324-empty-summary-hero'),date:m.querySelector('.dp324-empty-summary-hero>span')?.textContent||'',expectedDate:iso(dateAdd(localDate(),1-Number(state.healthSummaryDays))).slice(5).replace('-','/')+' – '+iso(localDate()).slice(5).replace('-','/'),careRows:m.querySelectorAll('.dp324-empty-care-row').length,hero:m.querySelector('.dp850-hero,.dp324-empty-summary-hero')?.getBoundingClientRect().height||0,text:m.innerText.slice(0,1200)}}""")
     ok=not any([x['empty'],x['docOverflow'],x['mainOverflow'],x['clipped'],x['contrast']]) and details['panels']==2 and details['care'] and details['legacy']==0 and ((details['blank'] and details['compact'] and details['date']==details['expectedDate'] and details['careRows']==3 and details['chart']==0 and details['points']==0 and 0<details['hero']<150 and 'N/A' not in details['text'] and not any(t in details['text'] for t in ['LAFA','null','undefined'])) if mode=='new' else (not details['blank'] and details['chart']==2 and details['points']>0))
     page.screenshot(path=str(shots/f'{lang}-summary-{period}.png'),timeout=15000,full_page=True)
     row(f'{lang} summary {period} days','PASS' if ok else 'FAIL',visual=x,actual=details)
    page.locator('#main-scroll [data-action="health-back"]').first.click();ready();row(f'{lang} summary back','PASS' if page.evaluate('state.tab==="health"&&!state.detail') else 'FAIL')
   result['complete']=True;save();browser.close()
 except Exception as e:
  row('actual browser regression','BLOCKED',detail=str(e)[:1600]);traceback.print_exc()
 finally:server.shutdown();save()
 return 0 if result['complete'] and not result['errors'] and all(r['status']=='PASS' for r in result['rows']) else 1

def master():
 # Keep prior output separate; report only this run.
 for p in OUT.iterdir():
  if p.is_file():p.unlink()
  elif p.is_dir():shutil.rmtree(p)
 manifest={'version':VERSION,'started':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'V10.325 health summary only, both profiles and four languages, real range clicks','smoke':A.smoke,'missing_originals':[x for x in ['assets/js/walkthrough-274.js','assets/js/walkthrough-owner-data-274.js','assets/css/final-simple-277.css','assets/css/refine-275.css','assets/css/simple-276.css','assets/css/walkthrough-274.css'] if not (APP/x).is_file()],'clinical_or_hardware_not_verified':['DA215S protocol, rollover and true step accuracy','sleep and recovery physiological validity','production purchase URL and server sync'],'runs':[]}
 h=hashlib.sha256()
 for f in sorted(APP.rglob('*')):
  if f.is_file() and f.relative_to(APP).parts[0] in ('assets','data') or f.is_file() and f.name in ('index.html','VERSION.txt'):
   h.update(str(f.relative_to(APP)).encode());h.update(hashlib.sha256(f.read_bytes()).digest())
 manifest['source_sha256']=h.hexdigest()
 def checkpoint():write(OUT/'summary.json',manifest)
 def run(name,cmd,cwd,timeout):
  print('\n>>>',name,flush=True);start=time.monotonic();log=OUT/(name+'.log')
  try:
   with log.open('w',encoding='utf-8') as f:
    proc=subprocess.Popen(cmd,cwd=cwd,stdout=f,stderr=subprocess.STDOUT,env={**os.environ,'PYTHONUTF8':'1','PYTHONUNBUFFERED':'1'})
    offset=0
    while True:
     with log.open('r',encoding='utf-8',errors='replace') as reader:
      reader.seek(offset);chunk=reader.read();offset=reader.tell()
     if chunk:print(chunk,end='',flush=True)
     if proc.poll() is not None:break
     if time.monotonic()-start>timeout:
      proc.kill();proc.wait();raise subprocess.TimeoutExpired(cmd,timeout)
     time.sleep(1)
   status='PASS' if proc.returncode==0 else 'FAIL_OR_REVIEW';rec={'name':name,'status':status,'returncode':proc.returncode}
  except subprocess.TimeoutExpired:rec={'name':name,'status':'BLOCKED','reason':'Timeout'}
  except Exception as e:rec={'name':name,'status':'BLOCKED','reason':str(e)}
  rec['seconds']=round(time.monotonic()-start,1);manifest['runs'].append(rec);checkpoint();print(rec,flush=True)
 if not A.visual_only:
  for script in ['Test_Rest_Energy_Recovery_Boundaries.js']:
   if shutil.which('node'):run(script,['node',str(APP/'QA'/script)],APP,120)
   else:manifest['runs'].append({'name':script,'status':'BLOCKED','reason':'Node.js not installed'});checkpoint()
  run('Core_Formula',[sys.executable,str(APP/'QA'/'Test_Core_Formula_288.py')],APP,180)
  run('Health_300',[sys.executable,str(APP/'QA'/'Test_Health_300.py')],APP,1200)
  local=BASE/'Health_300_Local_Result.json'
  if local.exists():shutil.copy2(local,OUT/local.name)
  run('Interface_301_Actual',[sys.executable,str(APP/'QA'/'Test_Interface_301.py')],APP,1800)
  run('Interface_305_Fixture',[sys.executable,str(APP/'QA'/'Test_Interface_305.py')],APP,180)
  local305=BASE/'Interface_305_Isolated_Result.json'
  if local305.exists():shutil.copy2(local305,OUT/local305.name)
  run('Interface_303_Actual',[sys.executable,str(APP/'QA'/'Test_Interface_303.py'),'--actual'],APP,1800)
  local303=BASE/'Interface_303_Actual_Result.json'
  if local303.exists():shutil.copy2(local303,OUT/local303.name)
  local=BASE/'Interface_301_Local_Result.json'
  if local.exists():shutil.copy2(local,OUT/local.name)
 for mode in ('new','lafa'):run('Browser_'+mode,[sys.executable,str(Path(__file__).resolve()),'--worker',mode]+(['--smoke'] if A.smoke else []),BASE,1200 if A.smoke else 2400)
 manifest['completed']=datetime.datetime.now(datetime.timezone.utc).isoformat();manifest['release_ready']=False;manifest['visual_checks_all_pass']=not manifest['missing_originals'] and all(r['status']=='PASS' for r in manifest['runs'] if r['name'].startswith('Browser_')) and sum(r['name'].startswith('Browser_') for r in manifest['runs'])==2;manifest['software_checks_all_pass']=not A.visual_only and not manifest['missing_originals'] and all(r['status']=='PASS' for r in manifest['runs']);checkpoint()
 result=BASE/'DeepPet_325_Summary_QA_RESULT.zip'
 with zipfile.ZipFile(result,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
  for f in OUT.rglob('*'):
   if f.is_file():z.write(f,f.relative_to(OUT))
 print('\nResult ZIP:',result,flush=True);return 0 if (manifest['visual_checks_all_pass'] if A.visual_only else manifest['software_checks_all_pass']) else 1
if __name__=='__main__':sys.exit(worker(A.worker) if A.worker else master())
