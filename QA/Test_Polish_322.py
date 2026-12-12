"""V10.322 isolated native-template and browser SVG regression. Not a full app test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,re
R=Path(__file__).resolve().parents[1]; rows=[]; errors=[]
def check(name,ok,actual=None):
 rows.append(dict(name=name,status='PASS' if ok else 'FAIL',actual=actual));print(rows[-1]['status'],name,flush=True)
s=(R/'assets/js/verified.js').read_text(); food=s[s.index('function foodDetail(){'):s.index('\nfunction recordMedDecision(')]; baseline=s[s.index('function dpOwnerBaselineMe(){'):s.index('\nfunction homeView(){',s.index('function dpOwnerBaselineMe(){'))]
sumsource=(R/'assets/js/today-summary-236.js').read_text(); summarize=sumsource[sumsource.index(' function summarize('):sumsource.index('\n // Existing per-metric reasons')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,headless=True,args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content('<div id="app"><main id="main-scroll" class="app-main"></main></div>');pg.add_style_tag(path=str(R/'assets/css/interface-303.css'))
 pg.add_script_tag(content='''window.state={lang:'zht',dog:0,tab:'deep',range:1,detail:null,deepType:0};window.render=()=>{};window.label3=(a,b,c)=>state.lang==='ko'?c:state.lang==='en'?b:a;window.targetFood=()=>window.goal;window.dpEnsureShowcaseMeals=()=>{};window.dpFoodTotals=()=>({kcal:600,grams:150,meals:[{}]});window.iso=()=> '2026-11-28';window.localDate=()=>new Date(2026,10,28);window.currentDog=()=>({weight:55,age:6});window.petSizeLocalized=()=> 'Large';window.card=(a,b)=>`<section><h3>${a}</h3>${b}</section>`;window.button=()=>'';window.vicon=()=>'';window.dpFoodListHTML=()=>'';window.dpFoodBars=()=>'';window.dogs=[{}];window.baselineProfile=()=>window.baselineData;''')
 pg.add_script_tag(content=food+'\n'+baseline);pg.add_script_tag(path=str(R/'assets/js/interface-303.js'))
 pg.add_script_tag(content='''window.L=(a,b,c,d)=>({zht:a,zh:b,en:c,ko:d})[state.lang];window.finite=Number.isFinite;window.names={heart:['心率','心率','Heart rate','심박수'],breath:['呼吸','呼吸','Breathing','호흡'],hrv:['HRV','HRV','HRV','HRV'],stable:['心搏節奏','心搏节奏','Heartbeat rhythm','심박 리듬'],cardio:['心肺','心肺','Cardio','심폐']};const name=k=>L(...names[k]);window.domains={cardio:['heart','breath','hrv','stable']};window.findings=()=>({m:window.model,source:'synthetic',out:window.findingList||[]});window.DeepPetGuidance216={scope:()=>({stat:{score:window.model.scores.cardio}}),tier:v=>v<60?'high':v<80?'medium':'low',describe:()=>({advice:['URGENT_ADVICE']})};window.root=window;'''+summarize)
 for lang in ['zht','zh','en','ko']:
  pg.evaluate('l=>state.lang=l',lang)
  # Native food template at invalid and valid goal states; the test uses the original function body with controlled dependencies.
  for val in [None,0,2120]:
   actual=pg.evaluate('''v=>{window.goal=v;document.querySelector('#main-scroll').innerHTML=foodDetail();const root=document.querySelector('.dp-food-overview');return {target:root.querySelector('.food-hero b').textContent,remaining:root.querySelector('.row.spread:last-of-type span:last-child b')?.textContent||'',bad: /null|NaN|undefined/.test(root.innerText),hasNoTarget:root.dataset.dp322NoTarget,progress:getComputedStyle(root.querySelector('.food-progress')).display};}''',val)
   check(f'{lang} food target {val}',actual['target']==('2120' if val else '—') and not actual['bad'] and actual['hasNoTarget']==('false' if val else 'true') and ((actual['remaining']=='1520 kcal' and actual['progress']!='none') if val else (actual['remaining']=='— kcal' and actual['progress']=='none')),actual)
  for days in [0,13,14]:
   text=pg.evaluate('''d=>{window.baselineData={days:d,ready:d>=14};const e=document.createElement('div');e.innerHTML=dpOwnerBaselineMe();return e.textContent;}''',days)
   check(f'{lang} baseline {days} honest count', (f'{days}/14' in text if days<14 else '14' in text) and (days==14 or '14/14' not in text),text)
  result=pg.evaluate('''()=>{window.model={scores:{heart:94,breath:72,hrv:79,stable:90,cardio:78},evidence:{complete:{heart:true,breath:true,hrv:true,stable:true,cardio:true}}};window.findingList=[];const moderate=summarize([], 'cardio','2026-11-28');model.scores.breath=42;const urgent=summarize([], 'cardio','2026-11-28');return {moderate,urgent};}''')
  check(f'{lang} moderate combined',len(result['moderate']['lines'])==1 and all(str(n) in result['moderate']['lines'][0] for n in [72,79]) and result['moderate']['risk']=='medium',result['moderate'])
  check(f'{lang} urgent evidence and advice retained',result['urgent']['risk']=='high' and any('42/100' in line for line in result['urgent']['lines']) and 'URGENT_ADVICE' in result['urgent']['lines'],result['urgent'])
  for w in [320,390,430]:
   pg.set_viewport_size({'width':w,'height':844});actual=pg.evaluate('''()=>{state.range=1;document.querySelector('#main-scroll').innerHTML='<div class="dp-owner-deep"><div class="dp284-track-actions"><button data-dp284-track="7" data-date="2026-11-28">7 days</button><button data-dp284-track="30" data-date="2026-11-28">30 days</button></div></div>';const a=document.querySelector('[data-dp284-track="7"]');a.dataset.dp303Trend=JSON.stringify([{date:'2026-11-22',score:0},{date:'2026-11-23',score:100},{date:'2026-11-25',score:50},{date:'2026-11-28',score:80},{date:'2026-11-28',score:80},{date:'2026-11-29',score:99},{date:'2026-11-27',score:999}]);DeepPetInterface303.sync();const sv=[...document.querySelectorAll('.dp303-trend-art')];const valid=sv[0],empty=sv[1],path=valid.querySelector('.dp322-series').getAttribute('d');const result={path,dots:valid.querySelectorAll('circle').length,empty:empty.dataset.series,emptyText:empty.textContent,emptyDots:empty.querySelectorAll('circle,.dp322-series').length,width:valid.getBoundingClientRect().width,height:valid.getBoundingClientRect().height,scroll:document.documentElement.scrollWidth,viewport:innerWidth};state.range=7;DeepPetInterface303.sync();result.periodButtons=document.querySelectorAll('.dp303-trend-card').length;return result;}''')
   check(f'{lang} {w}px valid trend fixed scale and gaps',actual['dots']==4 and '42.00' in actual['path'] and '6.00' in actual['path'] and actual['path'].count('M')==3,actual)
   check(f'{lang} {w}px absent data calendar affordance',actual['empty']=='none' and actual['emptyText']=='30' and actual['emptyDots']==0 and actual['periodButtons']==0,actual)
   check(f'{lang} {w}px responsive larger graph',actual['width']>=80 and actual['height']==44 and actual['scroll']<=actual['viewport'],actual)
 pg.evaluate("""()=>{state.tab='me';document.querySelector('#main-scroll').innerHTML='<button class="dp928-model-card" data-action="dp925-wellness-open"><span class="dp928-model-arrow">›</span><div class="dp928-model-foot">View details</div></button><div class="dp928-model-card dp928-in-detail"><div class="dp928-model-foot">Data status</div></div>';document.body.classList.add('dp313-internal');}""")
 check('internal model single entry, details retained',pg.locator('button.dp928-model-card').is_visible() and not pg.locator('button .dp928-model-foot').is_visible() and pg.locator('.dp928-in-detail .dp928-model-foot').is_visible())
 pg.evaluate("document.body.classList.remove('dp313-internal')")
 check('owner model status not hidden by new rule',pg.locator('button .dp928-model-foot').is_visible())
 b.close()
check('No browser errors',not errors,errors)
result={'version':'10.322','scope':'isolated actual template functions and browser trend DOM; not complete application','rows':rows,'passed':sum(x['status']=='PASS' for x in rows),'failed':sum(x['status']=='FAIL' for x in rows)};(R/'QA'/'Polish_322_Result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(bool(result['failed']))
