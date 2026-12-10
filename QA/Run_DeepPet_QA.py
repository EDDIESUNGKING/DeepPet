"""Run in a separate browser profile; never opens or changes your everyday browser data."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import argparse,json,threading,time,traceback,re,sys,hashlib,uuid,datetime,zipfile,collections
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser();parser.add_argument('--quick',action='store_true',help='Only LAFA and representative pets');parser.add_argument('--gallery-only',action='store_true',help='Check all pet Home and report lists, skip per-pet period matrix');parser.add_argument('--isolated',action='store_true',help='For restricted test environments; uses in-memory origin and local archive reads');parser.add_argument("--focus",action="store_true",help="Targeted daily detail regression");parser.add_argument("--fresh",action="store_true");parser.add_argument("--operations-only",action="store_true");args=parser.parse_args()
results=[];errors=[];console=[];run_id=str(uuid.uuid4());started=datetime.datetime.now(datetime.timezone.utc).isoformat();complete=False
qa=ROOT/'QA';outpath=qa/'DeepPet_QA_RESULT.json';shots=qa/'qa285_screenshots';shots.mkdir(exist_ok=True)
h=hashlib.sha256()
for f in sorted(ROOT.rglob('*')):
 if f.is_file() and (f.relative_to(ROOT).parts[0] in ['assets','data'] or f.name in ['index.html','VERSION.txt']):h.update(str(f.relative_to(ROOT)).encode());h.update(hashlib.sha256(f.read_bytes()).digest())
project_hash=h.hexdigest();mode='isolated' if args.isolated else 'local-http';scope={'quick':args.quick,'gallery_only':args.gallery_only,'focus':args.focus,'operations_only':args.operations_only}
resume={}
if not args.fresh and outpath.exists():
 try:
  old=json.loads(outpath.read_text(encoding='utf-8'))
  if old.get('project_sha256')==project_hash and old.get('mode')==mode and old.get('scope')==scope and not old.get('complete'):resume={r['name']:r for r in old['results'] if r['status']=='PASS'}
 except Exception:pass
total=43+(0 if args.operations_only else 6 if args.quick else 31)+(0 if args.operations_only else 30 if args.focus and not args.quick else 5 if args.focus else 0)+(31*17 if not (args.quick or args.gallery_only or args.focus or args.operations_only) else 0)+1+5+4+1+22+16
def report():return {'version':(ROOT/'VERSION.txt').read_text().strip(),'mode':mode,'scope':scope,'run_id':run_id,'started_utc':started,'updated_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'project_sha256':project_hash,'complete':complete,'planned':total,'counts':dict(collections.Counter(r['status'] for r in results)),'results':results,'pageErrors':errors,'consoleErrors':console[:80]}
def checkpoint():
 tmp=outpath.with_suffix('.tmp');tmp.write_text(json.dumps(report(),ensure_ascii=False,indent=2),encoding='utf-8');tmp.replace(outpath)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start()
def check(name,fn,repeat=False):
 start=time.monotonic()
 if name in resume and not repeat:
  results.append({**resume[name],'resumed':True});status='PASS (resumed)'
 else:
  try:detail=fn();status='PASS';results.append(dict(name=name,status=status,elapsed=round(time.monotonic()-start,3),detail=detail,run_id=run_id))
  except Exception as e:
   status='FAIL';results.append(dict(name=name,status=status,elapsed=round(time.monotonic()-start,3),detail=str(e)[:1000],run_id=run_id))
   try:page.screenshot(path=str(shots/(run_id[:8]+'_'+str(len(results))+'_FAIL.png')),timeout=3000)
   except Exception:pass
 counts=collections.Counter(r['status'] for r in results);print(f'[{len(results)}/{total}] {status} {name} | PASS={counts["PASS"]} FAIL={counts["FAIL"]} BLOCKED={counts["BLOCKED"]}',flush=True);checkpoint()
def blocked(name,reason):
 results.append(dict(name=name,status='BLOCKED',detail=reason,run_id=run_id));checkpoint();print('BLOCKED',name,reason,flush=True)
def require(v,msg):
 if not v:raise AssertionError(msg)
 return v
checkpoint()
try:
 with sync_playwright() as p:
  exe='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None
  browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True);page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.on('console',lambda m:console.append(m.text[:400]) if m.type=='error' else None)
  if args.isolated:
   from bs4 import BeautifulSoup
   html=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser');scripts=[];styles=[]
   for el in html.find_all('script'):
    src=el.get('src') or el.get('data-src');code=el.string or ''
    if not (src and 'boot-stage' in src):scripts.append((src,code))
    el.extract()
   for el in html.find_all('link'):
    if el.attrs and el.get('rel')==['stylesheet']:styles.append(el['href'].split('?')[0])
    el.extract()
   page.set_content(str(html));page.evaluate('''()=>{for(const k of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,k,{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size}}});}}''')
   def read_asset(source,url):
    path=(ROOT/str(url).split('?')[0]).resolve()
    if ROOT not in path.parents or not path.is_file():return None
    return path.read_text(encoding='utf-8')
   page.expose_binding('__qaReadLocal',read_asset)
   page.evaluate('''()=>{const original=window.fetch;window.fetch=async function(path,opt){if(typeof path==='string'&&/^assets\\/(ready|lazy)\\//.test(path)){const data=await __qaReadLocal(path);return new Response(data,{status:data===null?404:200});}return original.apply(this,arguments);};}''')
   page.add_style_tag(content='\n'.join((ROOT/f).read_text() for f in styles if (ROOT/f).is_file()))
   for src,code in scripts:page.add_script_tag(content=(ROOT/src.split('?')[0]).read_text() if src else code)
   page.evaluate('''()=>{window.__dpBooting=false;window.__DeepPetOnboarding?.go(4);window.__DeepPetOnboarding?.finish();state.lang='en';state.dog=0;state.emptyPreview=false;state.tab='home';state.detail=null;render(true);}''')
  else:
   page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=30000)
   page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=60000)
   require(not page.evaluate('!!window.__dpBootFailed'),'Boot failed')
   if page.locator('#dp-intro-root').count():
    page.locator('[data-intro-dot="4"]').click(force=True);page.locator('.dp-intro-start-zone').click(force=True)
   page.evaluate("()=>{state.lang='en';state.emptyPreview=false;dpActivatePet(0);state.tab='home';state.detail=null;render(true)}")
  def wait_ready():
   page.wait_for_function("document.querySelector('#main-scroll') && !document.querySelector('.dp-gallery-loading,.dp258-pending')",timeout=25000);page.wait_for_timeout(150)
   page.wait_for_function("!document.querySelector('#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating') && !(window.DeepPetLazyData?.stats()?.dayJobs)",timeout=18000)
   require(not page.locator('#main-scroll').get_by_text(re.compile(r'Loading detailed data|正在載入詳細資料|正在加载详细数据|상세 데이터 로딩 중|Some detail data could not load')).count(),'Detail load incomplete')
  def view(tab,detail=None):
   page.evaluate('([t,d])=>navTo(t,d)',[tab,detail]);wait_ready();return require(page.locator('#main-scroll').inner_text().strip(),'Empty main page')[:140]
  def select(i):
   page.evaluate('()=>navTo("home")');wait_ready();page.evaluate('(i)=>document.querySelector(`[data-action="select-pet"][data-index="${i}"]`).click()',i);wait_ready();require(page.evaluate('state.dog')==i,'Wrong pet selected')
  wait_ready();check('boot and version',lambda:require(page.evaluate('window.DeepPetBuildVersion')==(ROOT/'VERSION.txt').read_text().strip(),'Version incorrect'))
  for text,want in [('3,800 kcal/kg',380),('380 kcal per 100g',380),('15900 kJ/kg',380.02),('每公斤：3800 千卡',380),('380 kcal/100g 3800 kcal/kg',380),('380 kcal/100g 450 kcal/100g',None),('200 kcal/cup',None),('0 kcal/kg',None),('3800.5 kcal / kg',380.05)]:
   check('food parser '+text,lambda t=text,w=want:require(page.evaluate('(t)=>dpFoodLabelEnergy(t)',t)==w,'Wrong kcal density'))
  for raw,w in [('ALT 45 U/L 10-100',1),('ALT 45 U/L',0),('ALT 45 U/L 100-10',0),('ALT 45 U/L 10-100\nALT 99 U/L 10-100',0),('WBC 7.5 10^9/L [5-15]\nCREA 1.1 mg/dL 0.5–1.5',2)]:
   check('lab parser '+raw.replace('\n',' / '),lambda raw=raw,w=w:require(len(page.evaluate('(s)=>dp280ExamTextRows(s)',raw))==w,'Unexpected parsed row count'))
  check('manual kJ unit conversion',lambda:require(page.evaluate('()=>Math.abs(dpFoodDensity(15900,"kjkg")-380.01912)<.01 && Math.abs(dpFoodDensity(1590,"kj100g")-380.01912)<.01'),'Wrong manual kJ conversion'))
  def presentation_terms():
   return require(page.evaluate("""()=>{const prev=state.lang;try{for(const lang of ['zht','zh','en','ko']){state.lang=lang;const expected={zht:['健康','輕風險','中風險','高風險'],zh:['健康','轻风险','中风险','高风险'],en:['Healthy','Mild','Moderate','Risk'],ko:['건강','낮은 위험','중간 위험','높은 위험']}[lang];if(expected.some((v,i)=>DeepPetLocale270.status(v,i)!==v))return false;for(const alias of ['重風險','重风险','高風險','高风险'])if(DeepPetLocale270.status(alias)!==expected[3])return false;}state.lang='zht';if(DeepPetLocale270.clean('今日\\u7167\\u8b77')!=='今日照顧')return false;state.lang='zh';return DeepPetLocale270.clean('今日\\u7167\\u62a4')==='今日照顾';}finally{state.lang=prev;render(true);}}"""),'Terminology mismatch')
  check('four-language canonical presentation labels',presentation_terms)
  check('canonical score palette',lambda:require(page.evaluate("()=>[95,85,68,40].map(n=>scoreScheme(n).color).join(',')")=='#24a56c,#2f6fe4,#d58b2d,#d9534f','Palette mismatch'))
  check('four score tiers unchanged',lambda:require(page.evaluate('''()=>[0,59,60,79,80,89,90,100].map(n=>scoreScheme(n).tone).join(',')''')=='risk,risk,watch,watch,good,good,excellent,excellent','Score band changed'))
  check('public profile field whitelist',lambda:require(page.evaluate('''()=>Object.keys(dpPublicPetData(dpPetDirectory()[0])).sort().join(',')''')=='age,breed,id,name,species,version,weight','Private fields in public profile'))
  for detail in [None,'food','med','vaccines','deworming','recovery-care','summary','reports','vet-report']:
   check('LAFA health '+str(detail),lambda d=detail:view('health',d))
  for kind in range(3):
   for days in [1,7,30]:
    def deep(k=kind,d=days):
     page.evaluate('([k,d])=>{state.deepType=k;state.range=d;navTo("deep")}',[k,d]);wait_ready();require(page.evaluate('state.deepType')==k and page.evaluate('state.range')==d,'Wrong analysis context');return page.locator('#main-scroll').inner_text()[:100]
    check(f'LAFA Deep {kind}/{days}',deep)
  def care_modal(action,kind,fields):
   view('health',{'meal':'food','med':'med','vax':'vaccines'}[kind]);page.evaluate('(act)=>document.querySelector(`[data-action="${act}"]`).click()',action);page.wait_for_function(f"state.modal==='record-editor' && state.importKind==='{kind}'",timeout=8000);require(all(page.locator('#'+f).count() for f in fields),'Required field missing');page.evaluate('()=>closeModal()');return fields
  check('medication form fields',lambda:care_modal('med-add','med',['importMedName','importMedQty','importMedUnit','importMedStart','importMedDays','importTime']))
  check('vaccination form fields',lambda:care_modal('vax-add','vax',['importVaxName','importDate','importVaxStatus']))
  check('deworm product/date/weight form',lambda: (view('health','deworming'), require(page.evaluate("()=>['brand','kind','date','nextDate','weightKg','dose'].every(n=>!!document.querySelector('#dp-worm-form [name='+n+']'))&&!!document.querySelector('.dp280-worm-photo')"),'Deworm form incomplete'))[-1])
  check('LAFA Me',lambda:view('me'))
  def hm():
   view('me');page.evaluate('()=>document.querySelector(`[data-action="heart-moment"]`).click()');page.wait_for_selector('.hm-number',timeout=10000);v=page.evaluate('''()=>({text:document.querySelector('.hm-number').textContent,svg:!!document.querySelector('.hm-number svg'),icons:[...document.querySelectorAll('.hm-label svg')].map(e=>getComputedStyle(e).color),status:getComputedStyle(document.querySelector('.hm-status svg')).color,labels:[...document.querySelectorAll('.hm-label span,.hm-value strong,.hm-value small')].map(e=>getComputedStyle(e).color),arrowY:(()=>{let r=document.querySelector('.hm-back-glyph').getBoundingClientRect();return r.y+r.height/2})(),titleY:(()=>{let r=document.querySelector('.hm-head strong').getBoundingClientRect();return r.y+r.height/2})()})''');require(not v['svg'] and v['text'].isdigit() and all(c=='rgb(255, 255, 255)' for c in v['icons']) and v['status']=='rgb(255, 255, 255)' and all(c=='rgb(255, 255, 255)' for c in v['labels']) and abs(v['arrowY']-v['titleY'])<=3,'Heart Moment typography/color mismatch');page.locator('.hm-back').click(timeout=5000);return v
  check('Heart Moment white icons and labels, aligned solid score',hm)
  # All built-in profiles: actual Home click, 3 report cards, nine Deep contexts. Never mutate source files.
  ids=[] if args.operations_only else [0,1,2,3,5,30] if args.quick else list(range(31))
  for i in ids:
   def pet(i=i):
    select(i);name=page.evaluate('currentDog().name');require(page.locator('#main-scroll').inner_text().find(name)>=0,'Pet name missing');view('health','reports');rows=page.locator('[data-dp921="open-report"]');count=page.locator('.dp921-report-entry').count();require(count>=3,'Missing report cards');return {'name':name,'reportCards':count}
   check(f'pet {i} Home and exam list',pet,repeat=True)
   if not args.quick and not args.gallery_only and not args.focus:
    for detail in [None,"food","med","vaccines","deworming","recovery-care","summary","vet-report"]:
     check(f"pet {i} Health {detail}",lambda d=detail:view("health",d))
    for k in range(3):
     for d in [1,7,30]:
      def pd(k=k,d=d):
       page.evaluate('([k,d])=>{state.deepType=k;state.range=d;navTo("deep")}',[k,d]);wait_ready();require(page.evaluate('state.deepType')==k and page.evaluate('state.range')==d,'Wrong context');return page.locator('#main-scroll').inner_text()[:80]
      check(f'pet {i} Deep {k}/{d}',pd)
   if args.focus and i>0:
    def daily(i=i):
     select(i);page.evaluate('()=>{state.deepType=2;state.range=1;navTo("deep")}');wait_ready()
     stats=page.evaluate('window.DeepPetLazyData.stats()');date=page.evaluate('state.deepSelectedDate||iso(localDate())');require(stats['dayErrors']==0 and stats['dayJobs']==0 and date in stats['dates'],'No verified daily waveform in cache: '+str(stats))
     values=page.evaluate('(d)=>({heart:minuteDemoSeries("heart",d).filter(Number.isFinite).length,activity:minuteDemoSeries("activityIntensity",d).filter(Number.isFinite).length})',date)
     require(values['activity']>0 or values['heart']>0,'No valid minute data');return {'date':date,'values':values,'stats':stats}
    check(f'pet {i} completed daily energy waveform',daily,repeat=True)
  def leo_alert():
   select(3);page.wait_for_function("!!document.querySelector('[data-action=\"dp1059-alert-open\"][data-kind=\"heart\"]')",timeout=8000)
   info=page.evaluate('''()=>{const b=document.querySelector('[data-action="dp1059-alert-open"][data-kind="heart"]');const data={...b.dataset};b.click();return data;}''');wait_ready();page.wait_for_timeout(500);dest=page.evaluate('()=>({pet:state.dog,detail:state.detail,date:state.dp90WaveDate,kind:state.dp90WaveKind,minute:state.dp932WaveMinute})');require(dest['pet']==3 and dest['detail']=='dp90-waveform' and dest['date']==info['date'] and dest['kind']=='heart' and isinstance(dest['minute'],int),'Alert opened wrong pet/date/channel');return {'clicked':info,'destination':dest}
  check('Leo urgent heart alert direct navigation',leo_alert)
  def alert_variant(pet,date,kind,direction):
   select(pet);page.evaluate('([d])=>{state.deepType=0;state.range=1;state.deepSelectedDate=d;state.dp1007DayManuallyChosen=true;navTo("deep")}',[date]);wait_ready();selector=f'.dp275-event[data-date="{date}"][data-kind="{kind}"][data-event-type="{direction}"]';b=page.locator(selector).first;require(b.count()>0,'No matching archived alert button');data=b.evaluate('(e)=>({...e.dataset})');event=page.evaluate('d=>DeepPetRefine275.flatten(DeepPetRefine275.events(d.date)).find(e=>e.kind===d.kind&&e.type===d.eventType&&e.minute===+d.minute&&e.second===+d.second)',data);require(event and isinstance(event.get('startSecond'),int),'Evidence interval unavailable');b.click(timeout=5000);wait_ready();page.wait_for_timeout(350);dest=page.evaluate('()=>({pet:state.dog,detail:state.detail,date:state.dp90WaveDate,kind:state.dp90WaveKind,minute:state.dp932WaveMinute})');require(dest['pet']==pet and dest['detail']=='dp90-waveform' and dest['date']==date and dest['kind']==kind,'Wrong alert destination');expected=page.evaluate('e=>DeepPetRefine275.peak(dpSignals(e.date,[e.kind])[e.kind],e)',event);require(expected and expected['minute']==dest['minute'],f'Incorrect interval marker {dest} expected {expected}');return {'event':event,'destination':dest,'expected':expected}
  for pet,date,kind,direction in [(3,'2026-11-28','heart','high'),(3,'2026-11-28','breath','high'),(8,'2026-11-23','heart','low'),(8,'2026-11-23','breath','low')]:
   check(f'archived alert {kind} {direction}: route and interval extreme',lambda p=pet,d=date,k=kind,t=direction:alert_variant(p,d,k,t),repeat=True)

  def click_action(action,scope='#app'):
   loc=page.locator(f'{scope} [data-action="{action}"]').first;loc.evaluate('(e)=>e.scrollIntoView({block:"center",inline:"nearest"})');page.wait_for_timeout(200);loc.click(timeout=5000)
  def field(id,value):page.locator('#'+id).fill(str(value),timeout=5000)
  def meal():
   select(0);view('health','food');click_action('add-meal');field('importFoodBrand','QA Food A 380');field('importFoodGrams','100');field('importFoodEnergy','380');page.locator('#importFoodEnergyUnit').select_option('100g');click_action('save-import','#overlay-root');wait_ready();date=page.evaluate('iso(localDate())');r=page.evaluate('(d)=>state.mealItems[dpFoodKey(d)].find(x=>x.parts?.some(p=>p.brand==="QA Food A 380"))',date);require(r and r['kcal']==380,'Meal not saved or incorrect calories');return r
  check('meal add through UI',meal,repeat=True)
  def meal_edit_delete():
   view('health','food');date=page.evaluate('iso(localDate())');idx=page.evaluate('(d)=>state.mealItems[dpFoodKey(d)].findIndex(x=>x.parts?.some(p=>p.brand==="QA Food A 380"))',date);require(idx>=0,'No saved QA meal to edit');page.locator(f'[data-action="meal-edit"][data-date="{date}"][data-index="{idx}"]').first.click(timeout=5000);page.locator('.dp-meal-grams').first.fill('50');click_action('meal-edit-save','#overlay-root');wait_ready();r=page.evaluate('(d)=>state.mealItems[dpFoodKey(d)].find(x=>x.parts?.some(p=>p.brand==="QA Food A 380"))',date);require(r and r['kcal']==190,'Edit did not recalculate calories');idx=page.evaluate('(d)=>state.mealItems[dpFoodKey(d)].findIndex(x=>x.parts?.some(p=>p.brand==="QA Food A 380"))',date);page.locator(f'[data-action="meal-delete"][data-date="{date}"][data-index="{idx}"]').first.click(timeout=5000);wait_ready();require(not page.evaluate('(d)=>state.mealItems[dpFoodKey(d)].some(x=>x.parts?.some(p=>p.brand==="QA Food A 380"))',date),'Meal delete failed');return {'before':380,'after':190,'deleted':True}
  check('meal edit recalculate and delete',meal_edit_delete,repeat=True)
  def med():
   select(0);view('health','med');click_action('med-add');field('importMedName','QA prescribed test');field('importMedQty','1');page.locator('#importMedUnit').select_option('mL');field('importMedDays','3');field('importTime','08:00');click_action('save-import','#overlay-root');wait_ready();r=page.evaluate('medsForDog().find(x=>x.name==="QA prescribed test")');require(r and r['qty']==1 and r['unit']=='mL','Medication plan not saved');return r
  check('medication add through UI',med,repeat=True)
  def med_complete_delete():
   view('health','med');r=page.evaluate('medsForDog().find(x=>x.name==="QA prescribed test")');require(r,'Missing saved QA medicine');id=r['id'];button=page.locator(f'[data-action="dose-mark"][data-id="{id}"][data-status="taken"]').first;button.click(timeout=5000);click_action('dose-confirm-save','#overlay-root');wait_ready();require(page.evaluate('(id)=>dpMedDue().find(x=>x.id===id)?.status',id)=='taken','Dose completion not stored');b=page.locator(f'[data-action="med-edit"][data-id="{id}"]').first;parent=b.locator('xpath=ancestor::details[1]');
   if parent.count() and not parent.evaluate('(e)=>e.open'):parent.locator(':scope > summary').click(timeout=5000)
   b.click(timeout=5000);field('medEditName','QA prescribed test edited');click_action('med-edit-save','#overlay-root');wait_ready();require(page.evaluate('(id)=>medsForDog().find(x=>x.id===id)?.name',id)=='QA prescribed test edited','Medication edit failed');b=page.locator(f'[data-action="med-edit"][data-id="{id}"]').first;parent=b.locator('xpath=ancestor::details[1]');
   if parent.count() and not parent.evaluate('(e)=>e.open'):parent.locator(':scope > summary').click(timeout=5000)
   b.click(timeout=5000);page.locator('#overlay-root [data-action="med-delete-ask"]').first.click(timeout=5000);click_action('med-delete-confirm','#overlay-root');wait_ready();require(not page.evaluate('(id)=>dpMedicationSchedules().some(x=>x.id===id)',id),'Medication delete failed');return {'completed':True,'edited':True,'deleted':True}
  check('medication complete edit and delete',med_complete_delete,repeat=True)
  def vax():
   select(0);view('health','vaccines');click_action('vax-add');field('importVaxName','QA vaccine record');page.locator('#importVaxStatus').select_option('done');click_action('save-import','#overlay-root');wait_ready();r=page.evaluate('vaxForDog().find(x=>x.name==="QA vaccine record")');require(r and r['status']=='done','Vaccination record not saved');return r
  check('vaccination add through UI',vax,repeat=True)
  def vax_edit_delete():
   view('health','vaccines');r=page.evaluate('vaxForDog().find(x=>x.name==="QA vaccine record")');require(r,'Missing saved QA vaccine');id=r['id'];b=page.locator(f'[data-action="vax-edit"][data-key="{id}"]').first;parent=b.locator('xpath=ancestor::details[1]');
   if parent.count() and not parent.evaluate('(e)=>e.open'):parent.locator(':scope > summary').click(timeout=5000)
   b.click(timeout=5000);field('vaxEditName','QA vaccine edited');click_action('vax-edit-save','#overlay-root');wait_ready();require(page.evaluate('(id)=>vaxForDog().find(x=>x.id===id)?.name',id)=='QA vaccine edited','Vaccine edit failed');b=page.locator(f'[data-action="vax-delete"][data-key="{id}"]').first;parent=b.locator('xpath=ancestor::details[1]');
   if parent.count() and not parent.evaluate('(e)=>e.open'):parent.locator(':scope > summary').click(timeout=5000)
   b.click(timeout=5000);click_action('vax-delete-confirm','#overlay-root');wait_ready();require(not page.evaluate('(id)=>vaxForDog().some(x=>x.id===id)',id),'Vaccine delete failed');return {'edited':True,'deleted':True}
  check('vaccination edit and delete',vax_edit_delete,repeat=True)
  def worm():
   select(0);view('health','deworming');page.locator('.dp276-worm > summary').click(timeout=5000);f=page.locator('#dp-worm-form');f.locator('[name=brand]').fill('QA worm record');f.locator('[name=weightKg]').fill('55');f.locator('[name=dose]').fill('test entry');d=page.evaluate('iso(dateAdd(localDate(),7))');f.locator('[name=nextDate]').fill(d);f.locator('button[type=submit]').click(timeout=5000);wait_ready();r=page.evaluate('dpWormRows().find(x=>x.brand==="QA worm record")');require(r and r['nextDate']==d,'Deworm record not saved');return r
  check('deworming add through UI',worm,repeat=True)
  def worm_edit_delete():
   view('health','deworming');r=page.evaluate('dpWormRows().find(x=>x.brand==="QA worm record")');require(r,'Missing saved QA worm record');id=r['id'];page.locator(f'[data-action="deworm-edit"][data-id="{id}"]').click(timeout=5000);f=page.locator('#dp-worm-form');f.locator('[name=brand]').fill('QA worm edited');f.locator('button[type=submit]').click(timeout=5000);wait_ready();require(page.evaluate('(id)=>dpWormRows().find(x=>x.id===id)?.brand',id)=='QA worm edited','Deworm edit failed');page.locator(f'[data-action="deworm-delete"][data-id="{id}"]').click(timeout=5000);wait_ready();require(not page.evaluate('(id)=>dpWormRows().some(x=>x.id===id)',id),'Deworm delete failed');return {'edited':True,'deleted':True}
  check('deworming edit and delete',worm_edit_delete,repeat=True)
  def exam_crud():
   select(0);view('health','reports');page.locator('[data-dp921="choose-source"]').first.click(timeout=5000);page.wait_for_selector('#dp921-clinic');field('dp921-clinic','QA exam clinic');row=page.locator('#dp921-editor [data-dp921-row]').first
   for k,v in [('name','WBC'),('value','7.5'),('unit','10^9/L'),('referenceUnit','10^9/L'),('referenceLow','5'),('referenceHigh','15')]:row.locator(f'[data-field="{k}"]').fill(v,timeout=5000)
   page.locator('#dp921-editor [data-dp921="save"]').click(timeout=5000);page.wait_for_function('DeepPetExam921.getGroups().some(g=>g.clinic==="QA exam clinic")',timeout=8000);g=page.evaluate('DeepPetExam921.getGroups().find(g=>g.clinic==="QA exam clinic")');require(g and len(g['rows'])==1,'Exam not saved');id=g['key'];view('health','reports');page.locator(f'[data-dp921="open-report"][data-id="{id}"]').click(timeout=5000);wait_ready();page.locator('[data-dp921="edit-report"]').first.click(timeout=5000);row=page.locator('#dp921-editor [data-dp921-row]').first;parent=row.locator('xpath=ancestor::details[1]');
   if parent.count() and not parent.evaluate('(e)=>e.open'):parent.locator(':scope > summary').click(timeout=5000)
   row.locator('[data-field="value"]').fill('25');page.locator('#dp921-editor [data-dp921="save"]').click(timeout=5000);page.wait_for_function('DeepPetExam921.getGroups().some(g=>g.clinic==="QA exam clinic" && +g.rows[0].value===25)',timeout=8000);view('health','reports');page.locator(f'[data-dp921="open-report"][data-id="{id}"]').click(timeout=5000);page.locator('[data-dp921="delete-report"]').first.click(timeout=5000);page.wait_for_function('!DeepPetExam921.getGroups().some(g=>g.clinic==="QA exam clinic")',timeout=8000);return {'created':True,'edited':True,'deleted':True}
  check('exam create edit and delete through UI',exam_crud,repeat=True)
  def home_scroll():
   select(0);page.locator('#main-scroll').evaluate('(e)=>e.scrollTop=Math.min(250,e.scrollHeight-e.clientHeight)');n=page.locator('#main-scroll').evaluate('(e)=>e.scrollTop');require(n>0,'Home not scrollable');page.evaluate('()=>document.querySelector(`[data-action="select-pet"][data-index="1"]`).click()');wait_ready();page.evaluate('()=>document.querySelector(`[data-action="select-pet"][data-index="0"]`).click()');wait_ready();got=page.locator('#main-scroll').evaluate('(e)=>e.scrollTop');require(abs(got-n)<=3,f'Home scroll {n} -> {got}');return {'before':n,'after':got}
  check('pet Home scroll restoration',home_scroll,repeat=True)
  page.evaluate("()=>{state.lang='en';render(true)}");select(0)
  def shop():
   view('me','store');t=page.locator('.dp283-free-shipping');require(t.count()==1,'shipping missing or repeated');require(t.inner_text()=='Free worldwide shipping','shipping translation');
   for cls in ['.dp1057-shop-conditions','.dp1057-plan-math']:
    q=page.locator(cls+' > summary');require(q.count()==1,'missing disclosure');require(q.evaluate("s=>getComputedStyle(s,'::after').content==='none'&&getComputedStyle(s,'::before').content==='none'&&getComputedStyle(s).listStyleType==='none'&&s.querySelectorAll('span').length===1"),'duplicate arrow');q.click();require(q.evaluate('s=>s.parentNode.open'),'not expanded');q.click();require(not q.evaluate('s=>s.parentNode.open'),'not collapsed')
   return 'shipping and both disclosures'
  check('store shipping and single chevrons',shop)
  def recovery():
   page.evaluate('()=>{state.deepType=2;state.range=1;navTo("deep");render(true)}');wait_ready();t=page.locator('[data-dp215-metric="activityRecovery"] .dp215-reason').inner_text();print('REC',t,flush=True);require('17/100' in t and '85.72' in t and '64.56' in t and '21.16' in t,'wrong or incomplete recovery reason');require('22.35' in t,'actual HR fall missing');return t
  check('LAFA recovery cause at top',recovery)
  def care283():
   view('health','recovery-care');t=page.locator('.dp283-recovery-evidence').inner_text();require('85.72' in t and '64.56' in t,'missing recovery care evidence');return t
  check('recovery care example',care283,repeat=True)
  for days in [1,7,30]:
   def vet(days=days):
    page.evaluate('(d)=>{state.vetDays=d;navTo("health","vet-report");render(true)}',days);wait_ready();
    if days==1:
     require(page.locator('.dp283-day-chart').count()==7,'expected 7 timed charts');print('CHARTS',page.locator('.dp283-day-chart').evaluate_all('a=>a.map(x=>+x.dataset.points)'),flush=True)
    else:require(page.locator('.vet-line-chart').count()>=6,'period charts missing')
    q=page.locator('.dp1052-lab-detail>summary').first;require(q.evaluate("s=>getComputedStyle(s,'::after').content==='none'&&getComputedStyle(s,'::before').content.includes('›')&&getComputedStyle(s).listStyleType==='none'"),'lab chevron duplicate');q.click();require(q.evaluate('s=>s.parentNode.open'),'lab detail click');q.click();require(not q.evaluate('s=>s.parentNode.open'),'lab collapse');return {'charts':page.locator('.vet-line-chart').count(),'lab':page.locator('.dp1052-lab-detail').count()}
   check('vet '+str(days)+' days',vet)
  def age():
   view('me','age-detail');t=page.locator('.dp283-age-reasons').inner_text();require('1.2' in t and 'Recovery' in t and '85' in t,'age drivers missing');require(page.locator('.dp1015-evidence-card').count()==0,'redundant analysis source');require(page.get_by_text('Analysis sources',exact=True).count()>0,'analysis source routing removed');return t
  check('age explanation and preserved navigation',age)
  def lab():
   select(3);view('health','dp921-list');t=page.locator('.dp921-report-entry').first.inner_text();print('LEOLAB',t,flush=True);q=page.locator('.dp921-report-entry').first;q.click();wait_ready();txt=page.locator('#main-scroll').inner_text();require('ALT' in txt and 'reference' in txt.lower(),'lab reasons absent');require(page.locator('.dp283-lab-summary').count()==1,'low exam reason summary missing');require(page.evaluate("()=>Array.from({length:31},(_,i)=>dp914ReportRecords(i)).flat().every(x=>!(x.source==='sample'&&x.value<0))"),'negative fixture');return t+' '+txt[:650]
  check('Leo severe exam example and nonnegative fixtures',lab)
  for lang in ['zht','zh','en','ko']:
   def langcheck(lang=lang):
    page.evaluate('(l)=>{state.lang=l;navTo("home");render(true)}',lang);wait_ready();select(0);page.evaluate('()=>{state.deepType=2;state.range=1;navTo("deep");render(true)}');wait_ready();t=page.locator('[data-dp215-metric="activityRecovery"] .dp215-reason').inner_text();require('85.72' in t and '64.56' in t,'translated cause missing');require(page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'horizontal overflow');return t[:220]
   check('recovery reason '+lang,langcheck)
  def tracking(kind):
   select(0);page.evaluate('(k)=>{state.lang="en";state.deepType=k;state.range=1;state.deepSelectedDate=iso(localDate());state.dp1007DayManuallyChosen=false;navTo("deep");render(true)}',kind);wait_ready();key=['cardio','sleep','activityRecovery'][kind];g=page.locator(f'[data-dp215-metric="{key}"] .dp284-followup').first;require(g.count()==1,'Missing follow-up section');d=page.evaluate('deepChosenDate()');g.locator('[data-dp284-track="7"]').click(timeout=5000);wait_ready();require(page.evaluate('()=>state.range===7 && state.dog===0 && state.deepType==='+str(kind)),'Wrong 7-day destination');require(page.evaluate('deepChosenDate()')==d,'Range changed selected date');g=page.locator(f'[data-dp215-metric="{key}"] .dp284-followup').first;require(g.count()==1,'Missing period tracking');b=g.locator('[data-dp284-track="1"]').first
   if b.count():
    date=b.get_attribute('data-date');b.click(timeout=5000);wait_ready();require(page.evaluate('deepChosenDate()')==date and page.evaluate('state.range')==1,'Wrong dated route')
   else:
    g.locator('[data-dp284-track="30"]').click(timeout=5000);wait_ready();require(page.evaluate('state.range')==30,'Wrong 30-day destination')
   return {'category':key,'selectedDate':page.evaluate('deepChosenDate()'),'range':page.evaluate('state.range')}
  for k in range(3):check('Owner follow-up actual navigation domain '+str(k),lambda k=k:tracking(k),repeat=True)
  def age_followup():
   select(0);view('me','age-detail');t=page.locator('.dp283-age-reasons').inner_text();m=page.evaluate('DeepPetAudit925.model(state.dog)');require('valid days' in t and 'recent 7-day mean' in t,'Longitudinal evidence missing');require(str(m['days'])+'/30' in t,'Valid day count mismatch');return t
  check('Health age actual longitudinal contributors',age_followup,repeat=True)
  blocked('real 4G device / background push','Requires paired production collar, backend notification API and mobile runtime')
  blocked('server-side family isolation / cross-device sync','Requires authenticated backend and two accounts/devices')
  blocked('real photographed label OCR','Requires OCR network/models and representative real labeled photos; parser tests are separate')
  def heart_export():
   select(0);view('me');click_action("heart-moment");page.wait_for_selector('.hm-number');
   if args.isolated:
    import base64
    src=page.locator('#dp54-photo').get_attribute('src') or "assets/lafa_sit_v10270.png";path=ROOT/src.split('?')[0];require(path.is_file(),'Bundled photo missing: '+src);ext=path.suffix.lower().lstrip('.');mime='image/jpeg' if ext in ['jpg','jpeg'] else 'image/'+ext;page.locator('#dp54-photo').evaluate('(e,s)=>{e.src=s}',f'data:{mime};base64,'+base64.b64encode(path.read_bytes()).decode())
   page.wait_for_function('document.querySelector("#dp54-photo")?.naturalWidth>0');page.screenshot(path=str(shots/(run_id[:8]+'_heart.png')),timeout=5000);page.locator('.hm-more').click(timeout=5000)
   with page.expect_download(timeout=12000) as item:page.locator('[data-hm="save"]').click(timeout=5000)
   path=shots/(run_id[:8]+'_heart_export.png');item.value.save_as(str(path));require(path.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n','Invalid PNG');page.locator('.hm-back').click(timeout=5000);return {'bytes':path.stat().st_size,'fixture':args.isolated}
  check('Heart Moment actual PNG download',heart_export,repeat=True)
  def heart_locale(lang,width):
   if page.locator("#dp-story-panel.open .hm-back").count():page.locator("#dp-story-panel.open .hm-back").click(timeout=5000)
   select(0);page.set_viewport_size({'width':width,'height':844});page.evaluate('(l)=>{state.lang=l;render(true)}',lang);view('me');click_action('heart-moment');page.wait_for_selector('.hm-number');v=page.evaluate('''()=>({labels:[...document.querySelectorAll('.hm-label span')].map(e=>getComputedStyle(e).color),overflow:document.querySelector('.hm-overlay').scrollWidth>document.querySelector('.hm-overlay').clientWidth,arrow:(()=>{let r=document.querySelector('.hm-back-glyph').getBoundingClientRect();return r.y+r.height/2})(),title:(()=>{let r=document.querySelector('.hm-head strong').getBoundingClientRect();return r.y+r.height/2})()})''');require(all(x=='rgb(255, 255, 255)' for x in v['labels']) and not v['overflow'] and abs(v['arrow']-v['title'])<=3,'Heart Moment layout mismatch');page.screenshot(path=str(shots/(run_id[:8]+f'_heart_{lang}_{width}.png')),timeout=5000);page.locator('.hm-back').click(timeout=5000);return v
  for lang in ['zht','zh','en','ko']:
   for width in [320,390,430]:check(f'Heart Moment {lang} {width}px',lambda l=lang,w=width:heart_locale(l,w),repeat=True)
  blocked('remaining full workflow combinations, all charts and portrait isolation','Not fully covered by this suite: do not infer from page-load or parser results')
  check('no uncaught JavaScript exceptions' ,lambda:require(not errors,str(errors[:5])))
  complete=True;browser.close()
except Exception as e:
 results.append(dict(name='startup or runner',status='FAIL',detail=str(e)));traceback.print_exc()
finally:
 server.shutdown();checkpoint();bundle=qa/'DeepPet_QA_RESULT.zip'
 with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED) as z:
  z.write(outpath,outpath.name)
  for f in shots.glob(run_id[:8]+'*.png'):z.write(f,'screenshots/'+f.name)
 print('RESULT',report()['counts'],'complete',complete,'\n',bundle.resolve(),flush=True)
sys.exit(1 if not complete or any(x['status']=='FAIL' for x in results) else 0)
