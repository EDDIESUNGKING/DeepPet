"""Focused browser checks; not a full application acceptance test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
R=Path(__file__).resolve().parent.parent
results=[]
def check(name, fn):
 try:
  assert fn(); results.append({'name':name,'status':'PASS'})
 except Exception as e:results.append({'name':name,'status':'FAIL','detail':str(e)})
 print(results[-1],flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844})
 page.set_content('<div id="app"><main id="main-scroll" style="height:300px;overflow:auto"><div style="height:1600px">Content</div></main><div id="terms"><span id="ui"></span><span data-user-text id="owner"></span><button id="action"></button></div></div>')
 page.add_script_tag(content="window.__dpBooting=true;var state={lang:'zht'};")
 page.add_script_tag(path=str(R/'assets/js/locale-270.js'))
 check('Traditional and simplified phrases, including legacy spelling',lambda:page.evaluate(r'''()=>{const old1='\u7167\u8b77',old2='\u7167\u62a4';for(const [lang,word] of [['zht','照顧'],['zh','照顾']]){state.lang=lang;for(const s of [old1,old2]){if(DeepPetLocale270.clean('今日'+s)!=='今日'+word)return false;if(DeepPetLocale270.clean(s+'計畫')!==word+'計畫')return false;}}return true}'''))
 check('English Risk preserved',lambda:page.evaluate("()=>{state.lang='en';return DeepPetLocale270.status('high risk',3)==='Risk'}"))
 check('UI text and accessible labels updated without rewriting owner text',lambda:page.evaluate(r'''()=>{state.lang='zht';const x='\u7167\u8b77';document.querySelector('#ui').textContent=x+'計畫';document.querySelector('#owner').textContent=x+'紀錄';document.querySelector('#action').setAttribute('aria-label',x+'計畫');DeepPetLocale270.run();return document.querySelector('#ui').textContent==='照顧計畫'&&document.querySelector('#action').getAttribute('aria-label')==='照顧計畫'&&document.querySelector('#owner').textContent===x+'紀錄'}'''))
 page.add_style_tag(path=str(R/'assets/css/care-completion-286.css'))
 page.evaluate("()=>{document.querySelector('#main-scroll').scrollTop=250}")
 page.wait_for_timeout(100)
 page.evaluate("()=>{const e=document.createElement('div');e.style.height='75px';e.textContent='Source notice';document.querySelector('#main-scroll').prepend(e)}")
 page.wait_for_timeout(100)
 check('Scroll anchoring disabled: inserting 75px source notice preserves offset',lambda:page.evaluate("()=>document.querySelector('#main-scroll').scrollTop===250&&getComputedStyle(document.querySelector('#main-scroll')).overflowAnchor==='none'"))
 b.close()
(R/'QA'/'Terminology_287_Result.json').write_text(json.dumps({'scope':'isolated browser fixtures, not full app','version':(R/'VERSION.txt').read_text().strip(),'results':results},ensure_ascii=False,indent=2),encoding='utf-8')
sys.exit(0 if all(x['status']=='PASS' for x in results) else 1)
