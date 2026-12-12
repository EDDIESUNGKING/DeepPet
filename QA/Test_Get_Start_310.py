"""Actual no-force onboarding hit testing; --fixture isolates startup from missing historical app assets."""
import argparse,json,time,threading,sys,re
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
P=argparse.ArgumentParser();P.add_argument('--fixture',action='store_true');a=P.parse_args();R=Path(__file__).resolve().parent.parent
rows=[]
def check(name,ok,actual=None):
 rows.append(dict(name=name,status='PASS' if ok else 'FAIL',actual=actual));print(name,rows[-1]['status'],actual,flush=True)
html=(R/'index.html').read_text(); boot=(R/'assets/js/boot-stage-257.js').read_text(); src=(R/'assets/js/verified.js').read_text(); intro=src.split(';/* assets/onboarding/onboarding.js */',1)[1].split(';/* assets/js/ux_v931.js */',1)[0];intro_html=html.split('<body>',1)[1].split('<div class="desktop-backdrop">',1)[0];intro_html=re.sub(r'(?<=src=")[^\"]+\.png','data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27941%27 height=%271672%27/%3E',intro_html); css=(R/'assets/css/base.css').read_text(); hotcss=html.split('<style id="dp310-intro-fix">',1)[1].split('</style>',1)[0];early=html.split('<head><script>',1)[1].split('</script>',1)[0]
with sync_playwright() as p:
 opts={'executable_path':'/usr/bin/chromium'} if Path('/usr/bin/chromium').exists() else {}
 browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**opts)
 if a.fixture:
  for width,height,touch in [(320,700,False),(390,844,True),(430,932,True),(768,900,False)]:
   pg=browser.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch);pg.set_content(intro_html+'<div id="app"></div>');pg.add_style_tag(content=css+'\n'+hotcss);pg.add_script_tag(content=early);pg.add_script_tag(content='window.state={lang:"en",tab:"deep",detail:"old",modal:"old"};window.__dpBootLang="en";window.DeepPetLafaPersistent256={open:()=>new Promise(r=>setTimeout(r,450))};window.DeepPetLafaBackground258={install:()=>{},prepareShowroom:()=>new Promise(()=>{})};window.DeepPetGalleryPreparation={prepareReady303:()=>new Promise(()=>{})};window.render=()=>document.querySelector("#app").innerHTML=\'<main class="app-main" id="main-scroll">Actual shell</main><nav>Navigation</nav>\';');pg.add_script_tag(content=intro);pg.add_script_tag(content=boot)
   for i in range(1,5):
    btn=pg.locator(f'[data-intro-dot="{i}"]');btn.tap() if touch else btn.click();pg.wait_for_function(f'window.__DeepPetOnboarding.index==={i}')
   zone=pg.locator('.dp-intro-start-zone');check(f'{width}: real target visible',zone.is_visible());rect=zone.bounding_box();x=rect['x']+rect['width']*.5;y=rect['y']+rect['height']*.8;check(f'{width}: real pointer hits Start',pg.evaluate('([x,y])=>!!document.elementFromPoint(x,y)?.closest(".dp-intro-start-zone")',[x,y]));started=time.monotonic();pg.touchscreen.tap(x,y) if touch else pg.mouse.click(x,y);pg.locator('.dp310-starting').wait_for(state='visible',timeout=2000);check(f'{width}: immediate feedback',True);pg.wait_for_function('window.DeepPetBootStage257.completeAt && !document.querySelector("#dp-intro-root")',timeout=5000);check(f'{width}: home entered without archive preparation',pg.locator('#app .app-main').is_visible() and pg.evaluate('state.tab==="home"&&!document.querySelector("#app").hasAttribute("inert")'),round(time.monotonic()-started,3));pg.close()
  # Failure is actionable, never a silently disabled transparent button.
  pg=browser.new_page();pg.set_content(intro_html+'<div id="app"></div>');pg.add_style_tag(content=css+'\n'+hotcss);pg.add_script_tag(content=early);pg.add_script_tag(content='window.state={lang:"en"};window.DeepPetLafaPersistent256={open:()=>Promise.reject(Error("resource failure"))};');pg.add_script_tag(content=intro);pg.add_script_tag(content=boot);pg.locator('[data-intro-dot="4"]').click();pg.locator('.dp-intro-start-zone').click();pg.locator('.dp310-starting button').wait_for();check('startup failure shows visible reload',pg.locator('.dp310-starting button').is_visible() and pg.evaluate('window.__dpBootFailed===true'));pg.close()
 else:
  # Real cold browser, nested deployment path, no force click, no stored browser data.
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(R.parent)));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/{R.name}/index.html';pg=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('response',lambda r:errors.append(f'HTTP {r.status}: {r.url}') if r.status>=400 else None);pg.goto(url,wait_until='domcontentloaded',timeout=60000)
  for i in range(1,5):pg.locator(f'[data-intro-dot="{i}"]').tap();pg.wait_for_function(f'window.__DeepPetOnboarding.index==={i}',timeout=12000)
  started=time.monotonic();pg.locator('.dp-intro-start-zone').tap();pg.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=60000);ok=pg.evaluate('!!window.DeepPetBootStage257?.completeAt&&!document.querySelector("#dp-intro-root")&&!!document.querySelector("#app .app-main")');check('real cold nested-path Start',ok,{'seconds':round(time.monotonic()-started,3),'errors':errors,'boot':pg.evaluate('window.DeepPetBootStage257')});pg.close();server.shutdown()
 browser.close()
out=R/'QA'/'Get_Start_310_Result.json';out.write_text(json.dumps({'scope':'isolated actual startup code and CSS' if a.fixture else 'full cold nested-path browser','rows':rows},ensure_ascii=False,indent=2));sys.exit(any(x['status']!='PASS' for x in rows))
