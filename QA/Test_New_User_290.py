"""Full app by default; --isolated uses a minimal mocked navigation shell, not a full-app test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import threading,sys,json
R=Path(__file__).resolve().parent.parent; Q=R/'QA'; isolated='--isolated' in sys.argv; rows=[];errors=[]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.set_default_timeout(8000);page.on('pageerror',lambda e:errors.append(str(e)))
 def check(name,fn):
  try: assert fn() is True;rows.append({'name':name,'status':'PASS'})
  except Exception as e: rows.append({'name':name,'status':'FAIL','detail':str(e)});page.screenshot(path=str(Q/f'new_user_290_{len(rows)}_FAIL.png'))
  print(rows[-1],flush=True)
 if isolated:
  page.set_content('<div id="app"><main id="main-scroll"><div class="app-pad"></div></main></div>')
  page.add_style_tag(path=str(R/'assets/css/new-user-guide-290.css'))
  page.add_script_tag(content='''var state={dog:0,tab:'home',lang:'zht',detail:null,emptyPreview:false};function selectedBlank(){return state.emptyPreview}function render(){document.querySelector('.app-pad').innerHTML='<div class="pet-top-strip-wrap"><button data-action="select-blank"><span>+</span><span>New User</span></button></div><div class="dp288-start">old</div><div class="dp286-care-card">old</div><div class="original-content">original</div>';}function navTo(t){state.tab=t;state.detail=null;if(t==='me')state.emptyPreview=false;render();}function openModal(x){state.modal=x;}document.addEventListener('click',e=>{if(e.target.closest('[data-action="select-blank"]')){state.emptyPreview=true;state.tab='home';render();}});render();''')
  # Run the actual legacy capture listener BEFORE the guide, as in the real app.
  source=(R/'assets/js/verified.js').read_text(encoding='utf-8')
  a=source.index("root.addEventListener('click',ev=>{const el=ev.target?.closest?.('button,[role=\"button\"],a');if(!el||!fresh())return;")
  end=source.index(' },true);',a)+len(' },true);')
  page.add_script_tag(content="const root=window,fresh=()=>selectedBlank(),profileValid=()=>false,inspectionBrowse=()=>false,isStore=()=>false,hasSignals=()=>false,hasDevice=()=>false,remindProfile=()=>openModal('pet-add');"+source[a:end])
  page.add_script_tag(path=str(R/'assets/js/new-user-guide-290.js'))
 else:
  page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=30000)
  page.wait_for_function('window.DeepPetBootStage257?.completeAt || window.__dpBootFailed',timeout=60000)
  assert not page.evaluate('!!window.__dpBootFailed'),'App boot failed'
  if page.locator('#dp-intro-root').count():
   page.locator('[data-intro-dot="4"]').click(force=True);page.locator('.dp-intro-start-zone').click(force=True)
  page.wait_for_function('!!window.DeepPetNewUser290')
 def select(lang):
  page.evaluate("l=>{if(state.modal){if(typeof closeModal==='function')closeModal();else state.modal='';}state.lang=l;state.emptyPreview=false;state.tab='home';state.detail=null;render(true)}",lang)
  page.locator('[data-action="select-blank"]').first.click();page.locator('.dp290-guide').wait_for()
 def tab(t):
  page.evaluate('t=>navTo(t)',t);page.locator('.dp290-guide').wait_for()
 def inspect(t,lang):
  return page.evaluate('''([t,l])=>{const e=document.querySelector('.dp290-guide'),w=DeepPetNewUser290.words[l];return selectedBlank()&&state.tab===t&&!!e&&e.textContent.includes(w[t][0])&&e.querySelector('[role=progressbar]').getAttribute('aria-valuenow')==='0'&&e.textContent.includes('0%')&&e.getBoundingClientRect().width<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1&&e.querySelector('[data-dp290=add]')!==null}''',[t,lang])
 for lang in ['zht','zh','en','ko']:
  def home(lang=lang):select(lang);return inspect('home',lang)
  check(lang+' New User Home',home)
  def deep(lang=lang):tab('deep');return inspect('deep',lang)
  check(lang+' New User Deep',deep)
  def health(lang=lang):page.locator('[data-dp290=health]').click();return inspect('health',lang) and page.locator('.dp290-records>div').count()==6 and page.evaluate('!state.modal')
  check(lang+' New User Health and six record categories',health)
  def go(lang=lang):page.locator('[data-dp290=deep]').click();return inspect('deep',lang) and page.evaluate('!state.modal')
  check(lang+' Health to Deep CTA',go)
 def dismiss():
  select('en');page.locator('[data-dp290=close]').click();page.evaluate('render()');return page.locator('[data-dp290=reopen]').count()==1
 check('Dismiss persists across render',dismiss)
 def reopen():page.locator('[data-dp290=reopen]').click();return page.locator('[data-dp290=add]').count()==1
 check('Reopen works',reopen)
 def add():page.locator('[data-dp290=add]').click();return page.evaluate("state.modal==='pet-add'")
 check('Create pet CTA opens real existing add flow',add)
 def owner():
  page.evaluate("()=>{state.modal='';navTo('me')}");return page.evaluate('!selectedBlank()') and page.locator('.dp290-guide').count()==0
 check('Me remains owner route',owner)
 def reselect():select('en');return inspect('home','en') and page.locator('[data-dp290=close]').count()==1
 check('Reselect New User shows guide again',reselect)
 def no_leak():page.evaluate("()=>{state.emptyPreview=false;state.tab='home';render()}");return page.locator('.dp290-guide').count()==0
 check('Existing pet does not show blank guide',no_leak)
 def me_template():return page.evaluate("()=>DeepPetNewUser290.model('en','me').includes('0 / 14')&&DeepPetNewUser290.model('en','me').includes('Personal health model')")
 check('Me empty-profile template exists (not owner route)',me_template)
 def safety_gate():
  select('en')
  # A button outside the guide must still trigger the legacy registration guard.
  page.evaluate("()=>{const b=document.createElement('button');b.type='button';b.id='dp291-gated-probe';b.dataset.action='dp291-test-record-write';b.textContent='Protected record action';document.querySelector('.app-pad').append(b)}")
  page.locator('#dp291-gated-probe').click();return page.evaluate("state.modal==='pet-add'")
 check('Unregistered record-writing remains gated',safety_gate)
 def cross_page():
  select('en');page.locator('[data-dp290=health]').click();page.wait_for_function("state.tab==='health'&&!state.modal");return inspect('health','en')
 check('Home to Health navigates without registration modal',cross_page)
 b.close()
server.shutdown()
(Q/('New_User_290_Isolated_Result.json' if isolated else 'New_User_290_Result.json')).write_text(json.dumps({'version':(R/'VERSION.txt').read_text().strip(),'scope':'isolated navigation shell with actual legacy capture guard' if isolated else 'full app actual New User selection and navigation','results':rows,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8');sys.exit(1 if errors or any(x['status']!='PASS' for x in rows) else 0)
