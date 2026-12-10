from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import threading,json,sys,time,collections,re,os,uuid,datetime,hashlib
ROOT=Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
lang=sys.argv[1];scope=sys.argv[2] if len(sys.argv)>2 else 'sample';mode=os.environ.get('DEEPPET_QA_MODE','local-http');run_id=str(uuid.uuid4());started=datetime.datetime.now(datetime.timezone.utc).isoformat()
out=ROOT/'QA'/('language_'+lang+'_'+scope+('_'+sys.argv[3]+'_'+sys.argv[4] if len(sys.argv)>4 else '')+'.json')
rows=[];errors=[];complete=False
version=(ROOT/'VERSION.txt').read_text().strip()
h=hashlib.sha256()
for f in sorted(ROOT.rglob('*')):
 if f.is_file() and (f.relative_to(ROOT).parts[0] in ['assets','data'] or f.name in ['index.html','VERSION.txt']):h.update(str(f.relative_to(ROOT)).encode());h.update(hashlib.sha256(f.read_bytes()).digest())
project_hash=h.hexdigest()
def save():out.write_text(json.dumps({'language':lang,'scope':scope,'mode':mode,'run_id':run_id,'started_utc':started,'version':version,'project_sha256':project_hash,'complete':complete,'results':rows,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},accept_downloads=True);page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 def ready():
  page.wait_for_function("document.querySelector('#main-scroll') && !document.querySelector('.dp-gallery-loading,.dp258-pending,#main-scroll .dp-lazy-detail-status,#main-scroll .dp-summary-updating') && !(window.DeepPetLazyData?.stats()?.dayJobs)",timeout=18000)
 def get(label,fn,full=False):
  try:
   fn();ready()
   v=page.evaluate("""()=>{let e=document.querySelector('#main-scroll'), t=e.innerText;return {text:t, overflow:document.documentElement.scrollWidth>innerWidth+1,loading:/Loading detailed data|正在載入詳細資料|正在加载详细数据|상세 데이터 로딩 중|Some detail data could not load/.test(t),invalid:/\\b(?:NaN|undefined|Infinity)\\b/.test(t),pet:state.dog,lang:state.lang,range:state.range,kind:state.deepType,detail:state.detail,reason:[...e.querySelectorAll('.dp215-reason,.dp283-age-reasons,.dp284-followup,.dp283-lab-summary')].map(x=>x.innerText),controls:[...e.querySelectorAll('button,[role=button]')].filter(x=>x.getClientRects().length).map(x=>(x.innerText||x.textContent||'').trim()||x.getAttribute('aria-label')||'').filter(Boolean).slice(0,50)}}""")
   assert v['text'].strip() and not v['overflow'] and not v['loading'] and not v['invalid'] and v['lang']==lang
   if label.startswith('pet '):
    _,pi,_,kd=label.split();ki,da=map(int,kd.split('/'));assert v['pet']==int(pi) and v['kind']==ki and v['range']==da, 'Wrong context'
   if not full:v['text']=v['text'][:400]
   rows.append({'name':label,'status':'PASS','detail':v})
  except Exception as e:rows.append({'name':label,'status':'FAIL','detail':str(e)})
  save()
  if len(rows)%10==0:print(lang,len(rows),flush=True)
 try:
  if mode=='isolated':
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
   if page.evaluate('!!window.__dpBootFailed'):raise RuntimeError('Boot failed')
   if page.locator('#dp-intro-root').count():
    page.locator('[data-intro-dot="4"]').click(force=True);page.locator('.dp-intro-start-zone').click(force=True)
   page.evaluate("()=>{state.emptyPreview=false;dpActivatePet(0);state.tab='home';state.detail=null;render(true)}")
  page.evaluate("(l)=>{state.lang=l;render(true)}",lang)
  ready()
  def view(t,d=None):page.evaluate('([t,d])=>navTo(t,d)',[t,d])
  def select(i):
   view('home');ready();page.evaluate('(i)=>document.querySelector(`[data-action="select-pet"][data-index="${i}"]`).click()',i);ready()
   assert page.evaluate('state.dog')==i
  def deep(k,d):page.evaluate('([k,d])=>{state.deepType=k;state.range=d;navTo("deep")}',[k,d])
  if scope=='sample':
   for t,d in [('home',None),('health',None),('health','food'),('health','med'),('health','vaccines'),('health','deworming'),('health','recovery-care'),('health','summary'),('health','reports'),('health','vet-report'),('me',None),('me','age-detail')]:get(t+':'+str(d),lambda t=t,d=d:view(t,d),True)
   for k in range(3):
    for d in (1,7,30):get(f'deep {k}/{d}',lambda k=k,d=d:deep(k,d),True)
  elif scope=='forms':
   def record_form(kind,detail,action,selector,expected):
    view('health',detail);ready()
    page.locator(f'[data-action="{action}"]').first.click(timeout=5000)
    page.wait_for_selector(selector,timeout=8000)
    box=page.locator(selector).first
    data=box.evaluate('''(e)=>({text:e.innerText, visible:[...e.querySelectorAll('input,select,textarea')].filter(x=>x.type!=='hidden'&&x.type!=='file'&&x.getClientRects().length&&!x.closest('details:not([open])')).map(x=>({id:x.id||x.name,type:x.type,value:x.value,required:x.required})), hiddenOptional:[...e.querySelectorAll('details:not([open])')].map(x=>x.querySelector('summary')?.innerText), buttons:[...e.querySelectorAll('button')].map(x=>x.innerText)})''')
    ids=[x['id'] for x in data['visible']]
    assert all(x in ids for x in expected),(kind,ids)
    page.evaluate('()=>closeModal()');ready()
    return data
   def case(name,fn):
    try:rows.append({'name':name,'status':'PASS','detail':fn()})
    except Exception as e:rows.append({'name':name,'status':'FAIL','detail':str(e)})
    save()
   case('Food essential fields and optional time',lambda:record_form('meal','food','add-meal','#overlay-root .modal-sheet',['importFoodBrand','importFoodGrams','importFoodEnergy','importFoodEnergyUnit']))
   case('Medication essential fields and optional extra times',lambda:record_form('med','med','med-add','#overlay-root .modal-sheet',['importMedName','importMedQty','importMedUnit','importMedStart','importMedDays','importTime']))
   case('Vaccination essential fields',lambda:record_form('vax','vaccines','vax-add','#overlay-root .modal-sheet',['importVaxName','importDate','importVaxStatus']))
   def wormform():
    view('health','deworming');ready();d=page.locator('.dp276-worm');assert not d.evaluate('e=>e.open')
    d.locator(':scope>summary').click(timeout=5000);f=page.locator('#dp-worm-form')
    data=f.evaluate('''(e)=>({text:e.innerText,visible:[...e.querySelectorAll('input,select,textarea')].filter(x=>x.type!=='file'&&x.getClientRects().length&&!x.closest('details:not([open])')).map(x=>({name:x.name,required:x.required,value:x.value})),hiddenOptional:[...e.querySelectorAll('details:not([open]) summary')].map(x=>x.innerText)})''')
    assert all(x in [z['name'] for z in data['visible']] for x in ['brand','date','nextDate','weightKg','dose'])
    return data
   case('Deworming form opens on request',wormform)
   def examform():
    view('health','reports');ready();page.locator('[data-dp921="choose-source"]').first.click(timeout=5000);page.wait_for_selector('#dp921-clinic')
    box=page.locator('#dp921-editor')
    data=box.evaluate('''(e)=>({text:e.innerText,hiddenOptional:[...e.querySelectorAll('details:not([open]) summary')].map(x=>x.innerText),visible:[...e.querySelectorAll('input,select,textarea')].filter(x=>x.type!=='file'&&x.getClientRects().length&&!x.closest('details:not([open])')).map(x=>({id:x.id||x.dataset.field,type:x.type,required:x.required}))})''')
    ids=[x['id'] for x in data['visible']]
    assert 'dp921-date' in ids and 'dp921-clinic' in ids and 'dp921-age-at-exam' not in ids and 'dp921-weight-at-exam' not in ids, str(data)
    return data
   case('Exam optional age and weight collapsed',examform)
  elif scope=='workflow':
   def require(v,msg):
    if not v:raise AssertionError(msg)
    return v
   def wait_ready():ready()
   old_view=view
   def view(t,d=None):old_view(t,d);ready()
   progress_baselines={}
   def progress(key):return page.evaluate('(k)=>DeepPetCare286.calculate(DeepPetCare286.snapshot()).coverage.rows.find(x=>x.key===k).done',key)
   adds={'meal add through UI':'food','medication add through UI':'med','vaccination add through UI':'vax','deworming add through UI':'worm'}
   deletes={'meal edit recalculate and delete':'food','medication complete edit and delete':'med','vaccination edit and delete':'vax','deworming edit and delete':'worm'}
   def check(name,fn,repeat=False):
    try:
     if name in adds:progress_baselines[adds[name]]=progress(adds[name])
     detail=fn()
     if name in adds:require(progress(adds[name]),'Saved record did not update care coverage')
     if name in deletes:require(progress(deletes[name])==progress_baselines.get(deletes[name]),'Deleted record did not restore prior care coverage')
     rows.append({'name':name,'status':'PASS','detail':detail})
    except Exception as e:
     rows.append({'name':name,'status':'FAIL','detail':str(e)})
     try:page.screenshot(path=str(ROOT/'QA'/f'{lang}_{len(rows)}_FAIL.png'),timeout=3000)
     except:pass
    save()
    print(lang,name,rows[-1]['status'],flush=True)
   def click_action(action,scope='#app'):
    loc=page.locator(f'{scope} [data-action="{action}"]').first;loc.evaluate('(e)=>e.scrollIntoView({block:"center",inline:"nearest"})');page.wait_for_timeout(200);loc.click(timeout=5000)
   def field(id,value):page.locator('#'+id).fill(str(value),timeout=5000)
   def meal():
    select(0);view('health','food');click_action('add-meal');field('importFoodBrand','QA Food A 380');field('importFoodGrams','100');field('importFoodEnergy','380');page.locator('#importFoodEnergyUnit').select_option('100g');click_action('save-import','#overlay-root');wait_ready();date=page.evaluate('iso(localDate())');r=page.evaluate('(d)=>state.mealItems[dpFoodKey(d)].find(x=>x.parts?.some(p=>p.brand==="QA Food A 380"))',date);require(r and r['kcal']==380,'Meal not saved or incorrect calories');return r
   check('meal add through UI',meal,repeat=True)
   def food_reuse():
    view('health','food');page.locator('[data-dp286-repeat]').first.click(timeout=5000);page.wait_for_function('document.getElementById("importFoodBrand")?.value==="QA Food A 380"',timeout=5000);require(page.locator('#importFoodGrams').input_value()=='','Actual quantity must remain blank');require(page.locator('#importFoodEnergy').input_value()=='380','Energy density not reused');page.evaluate('closeModal()');return {'prefill':True,'gramsBlank':True}
   check('recent food template without saving consumption',food_reuse)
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
    select(0);prior=progress('exam');view('health','reports');page.locator('[data-dp921="choose-source"]').first.click(timeout=5000);page.wait_for_selector('#dp921-clinic');field('dp921-clinic','QA exam clinic');row=page.locator('#dp921-editor [data-dp921-row]').first
    for k,v in [('name','WBC'),('value','7.5'),('unit','10^9/L'),('referenceUnit','10^9/L'),('referenceLow','5'),('referenceHigh','15')]:row.locator(f'[data-field="{k}"]').fill(v,timeout=5000)
    page.locator('#dp921-editor [data-dp921="save"]').click(timeout=5000);page.wait_for_function('DeepPetExam921.getGroups().some(g=>g.clinic==="QA exam clinic")',timeout=8000);g=page.evaluate('DeepPetExam921.getGroups().find(g=>g.clinic==="QA exam clinic")');require(g and len(g['rows'])==1,'Exam not saved');require(progress('exam'),'Exam progress did not update');id=g['key'];view('health','reports');page.locator(f'[data-dp921="open-report"][data-id="{id}"]').click(timeout=5000);wait_ready();page.locator('[data-dp921="edit-report"]').first.click(timeout=5000);row=page.locator('#dp921-editor [data-dp921-row]').first;parent=row.locator('xpath=ancestor::details[1]');
    if parent.count() and not parent.evaluate('(e)=>e.open'):parent.locator(':scope > summary').click(timeout=5000)
    row.locator('[data-field="value"]').fill('25');page.locator('#dp921-editor [data-dp921="save"]').click(timeout=5000);page.wait_for_function('DeepPetExam921.getGroups().some(g=>g.clinic==="QA exam clinic" && +g.rows[0].value===25)',timeout=8000);view('health','reports');page.locator(f'[data-dp921="open-report"][data-id="{id}"]').click(timeout=5000);page.locator('[data-dp921="delete-report"]').first.click(timeout=5000);page.wait_for_function('!DeepPetExam921.getGroups().some(g=>g.clinic==="QA exam clinic")',timeout=8000);require(progress('exam')==prior,'Exam progress after delete incorrect');return {'created':True,'edited':True,'deleted':True}
   check('exam create edit and delete through UI',exam_crud,repeat=True)
   def progress_card():
    select(0);view('health');ready();require(page.locator('.dp286-care-card,.dp286-source,.dp289-guide,.dp290-guide').count()==0,'Retired header module still rendered');require(page.evaluate('DeepPetCare286.calculate(DeepPetCare286.snapshot()).coverage.total===6'),'Underlying record coverage changed');return {'headerRemoved':True,'calculationRetained':True}
   check('clean Health dashboard and retained underlying progress calculation',progress_card)
   def deep_no_form():
    select(0);deep(2,30);ready();require(page.locator('.dp286-plan,.dp286-source,.dp289-guide,.dp290-guide,.dp288-baseline,.dp289-personal').count()==0,'Retired Deep module still rendered');require(page.evaluate('state.range===30&&state.deepType===2'),'Deep view changed');return {'headerRemoved':True,'range':30}
   check('clean Deep dashboard and retained trend selection',deep_no_form)
   def follow(kind):
    select(0);deep(kind,30);ready();key=['cardio','sleep','activityRecovery'][kind]
    g=page.locator(f'[data-dp215-metric="{key}"] .dp284-followup').first
    require(g.count()==1,'Follow-up not shown')
    b=g.locator('[data-dp284-track="1"]').first
    if b.count():
     date=b.get_attribute('data-date');reason=page.locator(f'[data-dp215-metric="{key}"] .dp215-reason').first.inner_text()
     if kind==2:require(date in reason,'Reason and tracking disagree on date')
     b.click(timeout=5000);ready();require(page.evaluate('deepChosenDate()')==date and page.evaluate('state.range')==1,'Wrong selected date')
    else:
     g.locator('[data-dp284-track="7"]').click(timeout=5000);ready();require(page.evaluate('state.range')==7,'Wrong selected range')
    require(page.evaluate('state.deepType')==kind and page.evaluate('state.dog')==0,'Wrong pet or category')
    return {'range':page.evaluate('state.range'),'date':page.evaluate('deepChosenDate()')}
   for k in range(3):check(f'Follow-up direct route {k}',lambda k=k:follow(k))
   def shop():
    view('me','store')
    for cls in ['.dp1057-shop-conditions','.dp1057-plan-math']:
     q=page.locator(cls+' > summary');require(q.count()==1,'Missing disclosure')
     require(q.evaluate("s=>getComputedStyle(s,'::after').content==='none'&&getComputedStyle(s,'::before').content==='none'&&getComputedStyle(s).listStyleType==='none'&&s.querySelectorAll('span').length===1"),'Duplicate arrow')
     q.click(timeout=5000);require(q.evaluate('s=>s.parentElement.open'),'Not expanded');q.click(timeout=5000);require(not q.evaluate('s=>s.parentElement.open'),'Not collapsed')
    return page.locator('.dp283-free-shipping').inner_text()
   check('Store actual toggle and shipping',shop)
   for days in [1,7,30]:
    def vet(d=days):
     page.evaluate('(d)=>{state.vetDays=d;navTo("health","vet-report");render(true)}',d);ready()
     n=page.locator('.dp283-day-chart' if d==1 else '.vet-line-chart').count();require(n>=6,'Missing charts')
     return {'period':d,'charts':n}
    check(f'Vet report {days} days',vet)
  else:
   for i in range(int(sys.argv[3]) if len(sys.argv)>3 else 0,int(sys.argv[4]) if len(sys.argv)>4 else 31):
    select(i)
    for k in range(3):
     for d in (1,7,30):get(f'pet {i} deep {k}/{d}',lambda k=k,d=d:deep(k,d))
 except Exception as e:rows.append({'name':'runner','status':'BLOCKED','detail':str(e)});save()
 b.close()
complete=not any(x['status']=='BLOCKED' for x in rows);save()
server.shutdown()
print(lang,collections.Counter(x['status'] for x in rows),flush=True)

sys.exit(1 if errors or not complete or any(x['status']!='PASS' for x in rows) else 0)
