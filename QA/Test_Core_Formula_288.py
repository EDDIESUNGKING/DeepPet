"""Synthetic inputs through the existing canonical model. Engineering regression only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
R=Path(__file__).resolve().parent.parent; results=[]; errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=b.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_script_tag(path=str(R/'assets/js/unified-deep.js'))
 page.evaluate('''()=>{const U=DeepPetUnifiedDeep,d='2026-12-10',p={species:'dog',breed:'Pug',age:4,weight:8};const dates=Array.from({length:14},(_,i)=>U.dateAdd(d,-14+i));const map=new Map();function sample(day,hr,rr){return U.fromRows(day,Array.from({length:360},(_,i)=>{const j=i%120+Math.floor(i/120)*240;return {ts:day+'T'+String(Math.floor(j/60)).padStart(2,'0')+':'+String(j%60).padStart(2,'0')+':00',hr,rr,motion:10,seconds:60,source:'historical',quality:true,contactGood:true}}))};for(const day of dates)map.set(day,sample(day,76,22));const ref=U.reference(p,d,x=>map.get(x)||[],dates);function event(hr,rr,motion=0,n=20,invalid=false,gap=false){let a=Array.from({length:n},(_,i)=>{const k=i+(gap&&i>=5?10:0);return {ts:d+'T08:00:'+String(k).padStart(2,'0'),hr,rr,motion,seconds:1,source:'sdk',rateWindowSeconds:1,quality:!invalid,contactGood:true}});return U.waveformAlerts(d,U.fromRows(d,a),ref)}window.fixture={U,d,p,dates,map,ref,sample,event}}''')
 def check(name,js):
  try: assert page.evaluate(js) is True;results.append({'name':name,'status':'PASS'})
  except Exception as e:results.append({'name':name,'status':'FAIL','detail':str(e)})
  print(results[-1],flush=True)
 check('short-nosed breed recognized',"()=>fixture.U.group(fixture.p).breed.respiratoryAttention===true")
 check('0 and 13 days use group reference',"()=>{const {U,d,p,dates,map}=fixture;return [[],dates.slice(0,13)].every(ds=>{const r=U.reference(p,d,k=>map.get(k)||[],ds);return !r.ready&&r.personalHeartWeight===0&&r.personalBreathWeight===0})}")
 check('14 eligible days adapt both channels without widening safety range',"()=>{const {U,p,ref}=fixture,g=U.group(p);return ref.ready&&ref.validPriorDays===14&&ref.personalHeartWeight===.6&&ref.personalBreathWeight===.6&&ref.hr>g.hr&&ref.rr>g.rr&&ref.hrHigh===g.hrHigh&&ref.rrHigh===g.rrHigh}")
 check('chronically high breathing excluded from calibration',"()=>{const {U,d,p,dates,sample}=fixture;const m=new Map(dates.map(x=>[x,sample(x,76,50)]));const r=U.reference(p,d,k=>m.get(k)||[],dates);return r.personalBreathWeight===0&&r.rr===U.group(p).rr}")
 check('normal rates do not create emergency event',"()=>fixture.event(76,22).length===0")
 check('simultaneous high heart and breath both detected',"()=>{const a=fixture.event(270,95);return a.some(x=>x.kind==='heart'&&x.type==='high')&&a.some(x=>x.kind==='breath'&&x.type==='high')}")
 check('low extreme remains detectable',"()=>{const a=fixture.event(27,5);return a.some(x=>x.kind==='heart'&&x.type==='low')&&a.some(x=>x.kind==='breath'&&x.type==='low')}")
 check('poor contact / invalid evidence does not alert',"()=>fixture.event(270,95,0,20,true).length===0")
 check('extreme screen active even in movement',"()=>fixture.event(270,95,70).some(x=>x.source==='activity-independent-extreme-review')")
 b.close()
(R/'QA'/'Core_Formula_288_Result.json').write_text(json.dumps({'version':(R/'VERSION.txt').read_text().strip(),'scope':'synthetic rates in unchanged canonical scoring and event engine; not clinical validation','results':results,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(1 if errors or any(x['status']!='PASS' for x in results) else 0)
