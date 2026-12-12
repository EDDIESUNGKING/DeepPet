"""V10.301 UI/record regression. --fixture tests the actual patch modules on isolated DOM; default tests installed app."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import argparse,json,threading,sys
R=Path(__file__).resolve().parent.parent
p=argparse.ArgumentParser();p.add_argument('--fixture',action='store_true');a=p.parse_args();rows=[];errors=[]
def check(n,ok,actual=None):
 rows.append(dict(name=n,status='PASS' if ok else 'FAIL',actual=actual));print(n,rows[-1]['status'],actual if not ok else '',flush=True)
with sync_playwright() as pw:
 b=None
 for opts in ([{'channel':'chrome'},{'channel':'msedge'},{}] if sys.platform=='win32' else [{'executable_path':'/usr/bin/chromium'},{}]):
  try:b=pw.chromium.launch(headless=True,args=['--no-sandbox'],**opts);break
  except Exception:pass
 if not b:raise RuntimeError('Chromium unavailable')
 page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  if a.fixture:
   page.set_content('<div id="app"><main class="app-main" id="main-scroll"></main></div>')
   page.evaluate('''()=>{window.state={lang:'zht',tab:'deep',detail:null,dog:0,range:1,deepType:0,dp90WaveKind:'heart',dp90WaveDate:'2026-11-28',dp932WaveMinute:315};window.selectedBlank=()=>false;window.iso=()=> '2026-11-28';window.localDate=()=>new Date(2026,10,28);window.render=()=>{};window.currentDog=()=>({name:'LAFA'});window.DeepPetPresentationMode299={eligible:()=>true};window.DeepPetSignalScoring={getDaily:()=>[]};window.DeepPetHealthRouting239={currentEvents:date=>['heart','breath'].flatMap(kind=>[315,973].map(minute=>({date,kind,minute,type:'high',value:kind==='heart'?145:49})))};window.paint=(type)=>{document.querySelector('#main-scroll').innerHTML=type==='detail'?'<div class="dp932-wave-page"><p class="dp932-wave-subtitle">ASH · 2026-11-28</p><section class="dp1068-detail-score"><h2>Risk</h2><span class="dp1068-detail-risk">Risk duplicate</span></section><section class="dp932-wave-section"><header><b>Wave</b></header></section><section class="dp932-wave-section"><header><b>Trend</b></header></section></div>':'<div class="dp-owner-deep dp222-layout"><p class="dp-range-quality">coverage</p><p class="dp1054-period-kicker">資料有限</p><section class="dp222-child"><div class="dp222-child-head dp223-head"><div class="dp222-copy dp223-copy"><span class="dp222-icon">♡</span><h3>HRV</h3><small class="dp222-caption">caption</small><small data-dp-hrv-duration>last 10 min</small><details class="dp140-hrv-glossary">RMSSD SDNN</details></div><div class="dp222-rail"><div class="dp-status-score" style="width:76px;height:76px">90</div><div>Healthy</div></div></div><div class="dp215-guidance"><p class="dp215-reason">reason</p></div><section class="dp275-urgent">duplicate alert</section></section></div>';};}''')
   for f in ['deep-layout-222.css','consumer-223.css','interface-301.css']:page.add_style_tag(path=str(R/'assets/css'/f))
   page.add_script_tag(path=str(R/'assets/js/refine-275.js'));page.add_script_tag(path=str(R/'assets/js/interface-301.js'))
   for lang in ['zht','zh','en','ko']:
    for period in [1,7,30]:
     page.evaluate('''([l,r])=>{state.lang=l;state.range=r;state.detail=null;paint('overview');DeepPetRefine275.run();DeepPetInterface301.sync()}''',[lang,period]);check(f'{lang} {period} overview no alerts/coverage/duration',page.evaluate('''()=>!document.querySelector('.dp275-urgent,.dp-range-quality,.dp1054-period-kicker,[data-dp-hrv-duration]')'''))
    for kind in ['heart','breath']:
     page.evaluate('''([l,k])=>{state.lang=l;state.detail='dp90-waveform';state.dp90WaveKind=k;paint('detail');DeepPetRefine275.run();DeepPetInterface301.sync()}''',[lang,kind]);check(f'{lang} {kind} alert section between waveforms',page.evaluate('''()=>{const w=document.querySelectorAll('.dp932-wave-section'),u=document.querySelector('.dp301-wave-urgent');return w[0].nextElementSibling===u&&u.nextElementSibling===w[1]&&u.querySelectorAll('button').length===2&&Array.from(u.querySelectorAll('button')).every(e=>e.dataset.kind===state.dp90WaveKind)&&!document.querySelector('.dp932-wave-subtitle,.dp1068-detail-risk')}'''))
   page.evaluate('''()=>{state.tab='home';state.detail=null;document.querySelector('#main-scroll').innerHTML='<strong>身體狀態評分</strong><strong>身體節奏評分</strong>';state.lang='zht';DeepPetInterface301.sync()}''');check('two localized Home labels',page.locator('#main-scroll strong').all_text_contents()==['生理狀態','身體節奏'])
  else:
   server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(R)));threading.Thread(target=server.serve_forever,daemon=True).start();page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=60000)
   if page.locator('#dp-intro-root').count():
    for i in range(1,5):page.locator(f'[data-intro-dot="{i}"]').click(force=True);page.wait_for_function('(i)=>window.__DeepPetOnboarding?.index===i',arg=i)
    page.locator('.dp-intro-start-zone').click(force=True)
   page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=600000)
   check('app boot',not page.evaluate('!!window.__dpBootFailed'))
   page.wait_for_function('!document.querySelector("#dp-intro-root")',timeout=30000)
   page.evaluate('''()=>{if(state.dog!==0||state.emptyPreview)dpActivatePet(0);navTo('home')}''')
   page.wait_for_function('!window.DeepPetLafaBackground258?.status()?.pending && !document.querySelector(".dp258-pending")',timeout=600000)
   vals=page.evaluate('''()=>{const all=DeepPetSignalScoring.getDaily(0),ks=['heart','breath','hrv','stable','cardio','sleep','energy','recovery','calm','activityRecovery','physiol','rhythm'];const end=iso(localDate()),dates=Array.from({length:30},(_,i)=>DeepPetUnifiedDeep.dateAdd(end,i-29));return dates.map(date=>{const r=all.find(x=>x.date===date);return {date,missing:ks.filter(k=>!Number.isFinite(r?.scores?.[k])),source:r?.source||null}})}''');check('LAFA thirty days, twelve scores per day',len(vals)==30 and all(not x['missing'] for x in vals),vals)
   page.evaluate('''()=>navTo('health')''');page.wait_for_timeout(350)
   m=page.evaluate('''()=>Array.from(document.querySelectorAll('.dp294-meter')).map(e=>({key:e.closest('[data-page]')?.dataset.page,visible:!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',value:e.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')}))''');check('Health five visible meters',sorted(x['key'] or '' for x in m)==sorted(['food','med','vaccines','deworming','recovery-care']) and all(x['visible'] for x in m),m)
   for lang in ['zht','zh','en','ko']:
    for typ in [0,1,2]:
     for days in [1,7,30]:
      page.evaluate('''([l,t,d])=>{state.lang=l;state.tab='deep';state.detail=null;state.deepType=t;state.range=d;render(true)}''',[lang,typ,days]);page.wait_for_timeout(120)
      check(f'{lang} deep {typ}/{days} clean',not page.locator('#main-scroll .dp275-urgent,#main-scroll .dp-range-quality,#main-scroll .dp1054-period-kicker').count())
   page.evaluate('''()=>{state.lang='zht';state.tab='home';state.detail=null;render(true)}''');page.wait_for_timeout(200)
   check('Home steps exists',page.locator('.dp294-steps').count()==1)
   check('LAFA Home alert exists',page.locator('.dp1059-alert-item').count()>0)
   if page.locator('[data-action="dp1059-alert-open"]').count():
    page.locator('[data-action="dp1059-alert-open"]').first.click();page.wait_for_function('state.tab==="deep"&&state.detail==="dp90-waveform"',timeout=15000);page.wait_for_timeout(350)
    check('actual event detail placement',page.evaluate('''()=>{const w=document.querySelectorAll('.dp932-wave-section,.dp904-wave-card'),u=document.querySelector('.dp301-wave-urgent');return !!u&&w.length>=2&&w[0].nextElementSibling===u}'''))
    check('event detail has matching item',page.locator('.dp301-wave-urgent button').count()>0)
   page.evaluate('''()=>{state.tab='me';state.detail=null;render(true)}''');page.wait_for_timeout(250);check('LAFA wellness visible without duplicate daily scores',page.locator('.dp928-model-card').count()>0 and page.locator('.dp301-me-daily').count()==0)
 except Exception as e:check('execution completed',False,str(e))
 check('page errors',not errors,errors);b.close()
res={'version':(R/'VERSION.txt').read_text().strip(),'scope':'isolated DOM and existing UI modules' if a.fixture else 'actual installed app','rows':rows,'passed':sum(x['status']=='PASS' for x in rows),'failed':sum(x['status']=='FAIL' for x in rows)}
out=R/'QA'/('Interface_301_Isolated_Result.json' if a.fixture else 'Interface_301_Local_Result.json');out.write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf-8');print(out);sys.exit(bool(res['failed']))
