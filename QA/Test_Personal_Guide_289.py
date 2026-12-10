from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
R=Path(__file__).resolve().parent.parent;rows=[];errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<div id="app"><main id="main-scroll"><div class="app-pad"></div></main></div>')
 page.add_style_tag(path=str(R/'assets/css/personal-guide-289.css'))
 page.add_script_tag(content='''var state={dog:31,tab:'me',lang:'zht',detail:null,petExtras:[{}]};var real=true,blank=false,bline={days:1},profile={species:'dog',age:8,weight:55},breed={adultMassPrior:36},life={stage:'senior'};function render(){}function selectedBlank(){return blank}function dpUsesRealMeasurements(){return real}function baselineProfile(){return bline}function currentDog(){return profile}function dpPetId(i){return 'pet'+i}function navTo(tab,detail){state.tab=tab;state.detail=detail;render()}window.DeepPetUnifiedDeep={breedProfile:()=>breed,lifeStage:()=>life};window.confirm=()=>true;Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok){ok({coords:{latitude:1.23456,longitude:103.87654}})}}});window.fetch=async(url)=>{window.lastWeatherUrl=String(url);return {ok:true,json:async()=>({current:{temperature_2m:31,relative_humidity_2m:75,time:new Date(Date.now()-60000).toISOString().slice(0,16)}})}};''')
 page.add_script_tag(path=str(R/'assets/js/owner-safety-288.js'));page.add_script_tag(path=str(R/'assets/js/personal-guide-289.js'))
 def check(name,js):
  try: assert page.evaluate(js) is True;rows.append({'name':name,'status':'PASS'})
  except Exception as e:rows.append({'name':name,'status':'FAIL','detail':str(e)})
  print(rows[-1],flush=True)
 check('Me main no extra model or guide',"()=>!document.querySelector('.dp289-guide,.dp289-model')")
 check('render keeps Me clear',"()=>{render();return !document.querySelector('.dp289-guide,.dp289-model')}")
 check('existing model detail retains progress',"()=>{navTo('me','baseline-page');return document.querySelector('.dp289-model').textContent.includes('1/14')}")
 check('milestones 0 4 8 14',"()=>{const a=DeepPetPersonalGuide289;return [0,4,8,14].map(days=>a.progress({days},true).message).join(',')==='zero,mid,late,pending'}")
 check('ready needs actual calibrated channels',"()=>DeepPetPersonalGuide289.progress({days:14,todayPersonalizationReady:true,canonicalReference:{personalHeartWeight:.5,personalBreathWeight:.5}},true).message==='ready'")
 check('demo no real progress',"()=>{real=false;render();return document.querySelector('.dp289-model').textContent.includes('0/14')&&document.querySelector('.dp289-model').textContent.includes(DeepPetPersonalGuide289.words.zht.demo)}")
 check('second pet has no persistent guide',"()=>{real=true;state.dog=32;state.detail=null;render();return !document.querySelector('.dp289-guide,.dp289-model')}")
 for lang in ['zht','zh','en','ko']:
  check(lang+' no persistent guide on four tabs',f"()=>{{state.lang='{lang}';state.dog+=1;for(const tab of ['home','deep','health','me']){{state.tab=tab;render();if(document.querySelector('.dp289-guide,.dp289-personal')||document.documentElement.scrollWidth>innerWidth+1)return false;}}return true}}")
 check('weather missing/stale no heat',"()=>{const c=DeepPetPersonalGuide289.context;return !c(profile,breed,life,null).heat&&!c(profile,breed,life,{temp:33,humidity:90,at:Date.now()-3600001}).heat}")
 check('hot humid / cool day and vulnerability',"()=>{const c=DeepPetPersonalGuide289.context;return c(profile,breed,life,{temp:28,humidity:85,at:Date.now()}).heat&&c(profile,breed,life,{temp:32,humidity:50,at:Date.now()}).vulnerable&&!c(profile,breed,life,{temp:20,humidity:70,at:Date.now()}).heat}")
 check('short nose differentiated',"()=>DeepPetPersonalGuide289.context({species:'dog',weight:7},{respiratoryAttention:true},{},null).short")
 check('no unsupported exercise warning, no cross pet or stale input',"()=>{const c=DeepPetPersonalGuide289.context,p={...profile,id:'x'},a={verified:true,petId:'x',at:Date.now(),longerThanUsual:true};return c(p,breed,life,null,Date.now(),a).walk&&!c(p,breed,life,null,Date.now(),{...a,petId:'y'}).walk&&!c(p,breed,life,null,Date.now(),{...a,verified:false}).walk&&!c(p,breed,life,null,Date.now(),{...a,at:Date.now()-300001}).walk}")
 check('weather consent fetch rounded coordinates, heat card and dismissal',"async()=>{state.tab='me';render();document.querySelector('[data-dp289=weather]').click();await new Promise(r=>setTimeout(r,60));if(!lastWeatherUrl.includes('latitude=1.23')||!lastWeatherUrl.includes('longitude=103.88'))return false;state.tab='home';render();const e=document.querySelector('.dp289-heat');if(!e)return false;e.querySelector('button').click();render();return !document.querySelector('.dp289-heat')}")
 check('weather failure never generates heat',"async()=>{state.dog++;state.tab='me';render();window.fetch=async()=>{throw Error('offline')};document.querySelector('[data-dp289=weather]').click();await new Promise(r=>setTimeout(r,60));if(!document.querySelector('.dp289-weather').textContent.includes(DeepPetPersonalGuide289.words[state.lang].weatherFail))return false;state.tab='home';render();return !document.querySelector('.dp289-heat')}")
 b.close()
(R/'QA'/'Personal_Guide_289_Result.json').write_text(json.dumps({'version':(R/'VERSION.txt').read_text().strip(),'scope':'isolated Chromium with mocked app, location and weather; exercise policy is not connected to live collar','results':rows,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(1 if errors or any(x['status']!='PASS' for x in rows) else 0)
