"""Targeted visual palette and date isolation checks on the actual changed assets."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,sys
R=Path(__file__).resolve().parent.parent; results=[]
def check(name,ok,actual=None):
 results.append({'name':name,'status':'PASS' if ok else 'FAIL','actual':actual});print(name,results[-1]['status'],flush=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=browser.new_page(viewport={'width':320,'height':844});page.set_content('<div id="app"><main class="app-main"><div class="dp905-calendar-grid">'+''.join(f'<button class="dp905-cal-day dp908-solid-day {k}"><small>12/11</small><strong>88</strong><span>✓</span></button>' for k in ['none','normal','light','medium','high'])+'</div></main></div>')
 for f in ['base.css','interface-301.css']:page.add_style_tag(path=str(R/'assets/css'/f))
 vals=page.evaluate('''()=>{const rgb=x=>x.match(/\\d+/g).slice(0,3).map(Number);const lum=c=>c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);return [...document.querySelectorAll('.dp908-solid-day')].map(e=>{const bg=lum(rgb(getComputedStyle(e).backgroundColor));return {class:e.className,ratio:Math.min(...[...e.children].map(c=>{const fg=lum(rgb(getComputedStyle(c).color));return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)}))}})}''')
 for r in vals:check('calendar foreground contrast '+r['class'],r['ratio']>=4.5,r['ratio'])
 src=(R/'assets/js/verified.js').read_text();match=re.search(r'function localDate\(\)\{.*?return new Date\(d.getFullYear\(\),d.getMonth\(\),d.getDate\(\)\);\}',src);assert match
 page.evaluate('''()=>{window.state={emptyPreview:false,dpExternalPublic:false};window.DeepPetShowroomMode=true;window.DeepPetWalkthrough274={isBuiltIn:()=>true};window.DeepPetPresentationMode299={eligible:()=>true};}''');page.add_script_tag(content=match.group(0));check('preset date only in explicit showroom',page.evaluate('localDate().getFullYear()===2026&&localDate().getMonth()===10&&localDate().getDate()===28'))
 for mode,setup in [('new user','state.emptyPreview=true'),('external profile','state.emptyPreview=false;state.dpExternalPublic=true'),('real device','state.dpExternalPublic=false;DeepPetPresentationMode299.eligible=()=>false'),('normal mode','DeepPetShowroomMode=false;DeepPetPresentationMode299.eligible=()=>true')]:
  page.evaluate(setup);check(mode+' uses actual local date',page.evaluate('localDate().toDateString()===new Date().toDateString()'))
 browser.close()
res={'version':'10.302','scope':'actual CSS and isolated date function; not full app','results':results};(R/'QA/Visual_302_Result.json').write_text(json.dumps(res,ensure_ascii=False,indent=2));sys.exit(any(x['status']!='PASS' for x in results))
