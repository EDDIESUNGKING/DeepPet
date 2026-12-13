"""Targeted real browser regression for 328. Separate fresh browser; no real owner data."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import json, time, sys, os, subprocess, threading, traceback, zipfile, shutil
BASE=Path(__file__).resolve().parent; APP=BASE.parent; OUT=BASE/'QA_328_RESULTS';OUT.mkdir(exist_ok=True)
for f in OUT.iterdir():
 if f.is_dir():shutil.rmtree(f)
 else:f.unlink()
result={'version':(APP/'VERSION.txt').read_text().strip(),'scope':'targeted 328 preloaded step chart and empty step history regression; hardware transport excluded','checks':[],'browser_errors':[],'failed_requests':[],'complete':False}
def save():(OUT/'summary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
def row(name,ok,**extra):result['checks'].append({'name':name,'status':'PASS' if ok else 'FAIL',**extra});save();print(result['checks'][-1],flush=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(APP)));threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 from playwright.sync_api import sync_playwright
 with sync_playwright() as p:
  browser=None
  for opts in ([{'channel':'chrome'},{'channel':'msedge'},{}] if os.name=='nt' else [{'executable_path':'/usr/bin/chromium'},{}]):
   try:browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**opts);break
   except Exception:pass
  if not browser:raise RuntimeError('Chromium unavailable')
  context=browser.new_context(viewport={'width':390,'height':844},locale='zh-TW',device_scale_factor=1);page=context.new_page();page.set_default_timeout(15000)
  page.on('pageerror',lambda e:result['browser_errors'].append(str(e)));page.on('requestfailed',lambda r:result['failed_requests'].append({'url':r.url,'reason':r.failure}))
  page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=60000)
  if page.locator('#dp-intro-root').count():
   for i in range(1,5):
    page.locator(f'[data-intro-dot="{i}"]').click();page.wait_for_function('(i)=>window.__DeepPetOnboarding?.index===i',arg=i)
   page.locator('.dp-intro-start-zone').click()
  page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=120000)
  if page.evaluate('!!window.__dpBootFailed'):raise RuntimeError('App boot failed')
  page.wait_for_function('!document.querySelector("#dp-intro-root") && !!document.querySelector("#main-scroll")',timeout=30000)
  def ready():page.wait_for_function('!!document.querySelector("#main-scroll")&&!document.querySelector("#main-scroll .dp-gallery-loading,#main-scroll .dp258-pending,#main-scroll .dp-lazy-detail-status")',timeout=120000)
  ready();row('actual startup version',page.evaluate('window.DeepPetBuildVersion')=='10.328',build=page.evaluate('window.DeepPetBuildVersion'))
  def nav(t):page.locator(f'.bottom-nav [data-action="nav"][data-page="{t}"]').first.click();ready()
  def select(blank):
   nav('home') if page.evaluate('state.tab!=="home"||!!state.detail') else None
   sel='#main-scroll .pet-top-strip [data-action="select-blank"]' if blank else '#main-scroll .pet-top-strip [data-action="select-pet"][data-index="0"]'
   page.locator(sel).first.click();page.wait_for_function('(b)=>b?state.emptyPreview===true&&!state.connected:!state.emptyPreview&&Number(state.dog)===0',arg=blank);ready()
  select(True)
  for lang in ['zht','zh','en','ko']:
   page.evaluate('l=>{state.lang=l;render()}',lang);ready();page.set_viewport_size({'width':320 if lang=='en' else 390,'height':844})
   step=page.locator('#main-scroll button.dp294-steps[data-dp326-steps]');step.scroll_into_view_if_needed();t=time.perf_counter();step.click();page.locator('#dp326-steps-dialog[open]').wait_for();ms=round((time.perf_counter()-t)*1000)
   v=page.evaluate('''()=>{let d=document.querySelector('#dp326-steps-dialog');return {total:d.querySelector('.dp326-total strong')?.textContent,chart:!!d.querySelector('.dp326-chart'),overflow:d.scrollWidth>d.clientWidth+1,blank:state.emptyPreview,modal:!!state.modal,connected:!!state.connected}}''');page.screenshot(path=str(OUT/f'new-{lang}-steps.png'))
   row(f'new {lang} step entry',ms<=1000 and v['blank'] and not v['modal'] and not v['connected'] and not v['overflow'] and v['total']=='—' and not v['chart'],elapsed_ms=ms,actual=v)
   day=page.locator('.dp326-date b').inner_text();page.locator('[data-dp326-date="-1"]').click();prior=page.locator('.dp326-date b').inner_text();page.locator('[data-dp326-date="1"]').click();restored=page.locator('.dp326-date b').inner_text();row(f'new {lang} dates',day!=prior and day==restored and page.locator('.dp326-total strong').inner_text()=='—' and page.locator('.dp326-chart').count()==0)
   if lang=='ko':page.keyboard.press('Escape')
   else:page.locator('[data-dp326-close]').click()
   row(f'new {lang} return',page.locator('#dp326-steps-dialog').count()==0 and page.evaluate('state.tab==="home"&&!state.detail&&state.emptyPreview===true&&!state.modal'))
  select(False)
  for lang,label in [('zht','預載單日步數（非實測）'),('zh','预载单日步数（非实测）'),('en','Preloaded daily steps (not measured)'),('ko','사전 로드 걸음 수 (실측 아님)')]:
   page.evaluate('l=>{state.lang=l;render()}',lang);ready();page.set_viewport_size({'width':320 if lang=='en' else 390,'height':844});step=page.locator('#main-scroll button.dp294-steps[data-dp326-steps]');step.scroll_into_view_if_needed();t=time.perf_counter();step.click();page.locator('#dp326-steps-dialog[open]').wait_for();ms=round((time.perf_counter()-t)*1000);total=page.locator('.dp326-total strong').inner_text();v=page.evaluate("""()=>{const d=document.querySelector('#dp326-steps-dialog');return {chart:d.querySelectorAll('.dp326-chart circle').length,sum:[...d.querySelectorAll('.dp326-chart circle title')].reduce((a,x)=>a+Number(x.textContent.split(' · ').pop().replaceAll(',','')),0),label:d.querySelector('.dp326-total small').textContent,overflow:d.scrollWidth>d.clientWidth+1}}""");page.screenshot(path=str(OUT/f'lafa-{lang}-curve.png'));row(f'LAFA {lang} visible 24-hour curve',ms<=1000 and total=='4,826' and v['chart']==24 and v['sum']==4826 and v['label']==label and not v['overflow'],elapsed_ms=ms,total=total,actual=v)
   day=page.locator('.dp326-date b').inner_text();page.locator('[data-dp326-date="-1"]').click();row(f'LAFA {lang} previous day not invented',page.locator('.dp326-chart').count()==0 and page.locator('.dp326-total strong').inner_text()=='—');page.locator('[data-dp326-date="1"]').click();row(f'LAFA {lang} restore curve',page.locator('.dp326-date b').inner_text()==day and page.locator('.dp326-chart circle').count()==24);page.locator('[data-dp326-close]').click();row(f'LAFA {lang} return home',page.locator('#dp326-steps-dialog').count()==0 and page.evaluate('state.tab==="home"&&!state.detail'))
  browser.close();result['complete']=True
except Exception as e:
 row('real app run',False,error=str(e)[:1600]);traceback.print_exc()
 try:
  page.screenshot(path=str(OUT/'failure.png'));result['failure_state']=page.evaluate("()=>({tab:state.tab,detail:state.detail,emptyPreview:state.emptyPreview,modal:state.modal,connected:state.connected,dialog:!!document.querySelector('#dp326-steps-dialog[open]'),step:document.querySelector('#main-scroll button.dp294-steps')?.outerHTML?.slice(0,1000)})")
 except Exception:pass
finally:
 server.shutdown();save()
 result['all_pass']=result['complete'] and not result['browser_errors'] and not result['failed_requests'] and all(x['status']=='PASS' for x in result['checks']);save()
 with zipfile.ZipFile(BASE/'DeepPet_328_QA_RESULT.zip','w',zipfile.ZIP_DEFLATED) as z:
  for f in OUT.rglob('*'):
   if f.is_file():z.write(f,f.relative_to(OUT))
 print('Result:',BASE/'DeepPet_328_QA_RESULT.zip',flush=True)
sys.exit(0 if result['all_pass'] else 1)
