"""Actual Chromium isolated UI + policy checks; no real collar or full app assertions."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
R=Path(__file__).resolve().parent.parent; rows=[];errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<div id="app"><main id="main-scroll"><div class="app-pad"></div></main></div>')
 page.add_style_tag(path=str(R/'assets/css/owner-safety-288.css'))
 page.add_script_tag(content='''var state={dog:0,tab:'home',lang:'zht',detail:null,petExtras:[]};var real=false,blank=false,bline={days:0},breed=false;function render(){}function selectedBlank(){return blank}function dpUsesRealMeasurements(){return real}function baselineProfile(){return bline}function currentDog(){return {}}function openModal(n){state.modal=n}window.DeepPetSignalScoring={getDaily:()=>[{date:'2026-12-10',source:'owner-A2-B0-SDK'}]};window.DeepPetUnifiedDeep={sourceKind:x=>x.source==='owner-A2-B0-SDK'?'real':'synthetic',breedProfile:()=>({respiratoryAttention:breed})};''')
 page.add_script_tag(path=str(R/'assets/js/owner-safety-288.js'))
 def check(name,js):
  try: assert page.evaluate(js) is True;rows.append({'name':name,'status':'PASS'})
  except Exception as e:rows.append({'name':name,'status':'FAIL','detail':str(e)})
  print(rows[-1],flush=True)
 check('Home starter card retired',"()=>!document.querySelector('.dp288-start')")
 check('existing owner Home remains clean',"()=>{state.petExtras=[{}];state.dog=31;real=true;render();return !document.querySelector('.dp288-start')}")
 check('baseline 0/14 group, no extra Deep card',"()=>{state.tab='deep';state.deepType=0;render();return !document.querySelector('.dp288-baseline')&&DeepPetOwnerSafety288.baselineStatus({days:0}).phase==='group'}")
 check('baseline 7/14 learning',"()=>DeepPetOwnerSafety288.baselineStatus({days:7}).phase==='learning'")
 check('14th day does not retrospectively personalize current day',"()=>DeepPetOwnerSafety288.baselineStatus({days:14,todayPersonalizationReady:false}).phase==='pending'")
 check('14 days without usable channels is limited, not ready',"()=>DeepPetOwnerSafety288.baselineStatus({days:14,todayPersonalizationReady:true,canonicalReference:{personalHeartWeight:.6,personalBreathWeight:0}}).phase==='limited'")
 check('ready after both channels qualify',"()=>DeepPetOwnerSafety288.baselineStatus({days:14,todayPersonalizationReady:true,canonicalReference:{personalHeartWeight:.6,personalBreathWeight:.6}}).phase==='ready'")
 check('event opens matching date and both measured values, symptom emergency action',"()=>{state.detail='dp90-waveform';state.dp90WaveKind='breath';state.dp90WaveDate='2026-12-10';state.dp932WaveMinute=500;breed=true;state.dp1059AlertFocus={pet:31,date:'2026-12-10',minute:500,second:8,kind:'breath',peer:'heart',type:'high',values:{breath:46,heart:160}};render();const e=document.querySelector('.dp288-event');return !!e&&e.textContent.includes('46.0 /min')&&e.textContent.includes('160.0 bpm')&&e.textContent.includes('08:20:08')&&e.textContent.includes(DeepPetOwnerSafety288.words.zht.emergency)&&e.textContent.includes(DeepPetOwnerSafety288.words.zht.short)&&!e.querySelector('input,textarea')}")
 check('historical real event not live',"()=>document.querySelector('.dp288-event').textContent.includes(DeepPetOwnerSafety288.words.zht.historical)")
 check('synthetic event explicitly not live',"()=>{DeepPetSignalScoring.getDaily=()=>[{date:'2026-12-10',source:'synthetic'}];render();return document.querySelector('.dp288-event').textContent.includes(DeepPetOwnerSafety288.words.zht.sample)}")
 for lang in ['zht','zh','en','ko']:
  check(lang+' event language and no horizontal overflow',f"()=>{{state.lang='{lang}';render();const e=document.querySelector('.dp288-event');return e.textContent.includes(DeepPetOwnerSafety288.words[state.lang].emergency)&&document.documentElement.scrollWidth<=innerWidth+1}}")
 check('cross-pet event never inherited',"()=>{state.dog=32;render();return !document.querySelector('.dp288-event')}")
 check('healthy or general deep view never shows event warning',"()=>{state.detail=null;render();return !document.querySelector('.dp288-event')}")
 check('missing readings stay absent and invalid event rejected',"()=>{const A=DeepPetOwnerSafety288;let x=A.eventModel({kind:'heart',type:'low',date:'2026-12-10',minute:1,values:{heart:null}},null,false);return x.readings.length===0&&A.eventModel({kind:'heart',type:'low',date:'bad',minute:1},'real',false)===null}")
 b.close()
(R/'QA'/'Owner_Safety_288_Result.json').write_text(json.dumps({'version':(R/'VERSION.txt').read_text().strip(),'scope':'isolated Chromium mocked app routing and data; no live alert validation','results':rows,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(1 if errors or any(x['status']!='PASS' for x in rows) else 0)
