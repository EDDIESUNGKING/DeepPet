from pathlib import Path
import ast, json, re, subprocess, sys
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent.parent
src=(R/'QA/Test_Actual_Performance_311.py').read_text()
mod=ast.parse(src);expr=next(ast.literal_eval(n.value) for n in mod.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='BLANK_READY' for t in n.targets))
rows=[]
def check(name,ok,actual=None):rows.append(dict(name=name,status='PASS' if ok else 'FAIL',actual=actual))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844});
 for cls in ['dp936-no-photo','dp935-empty-hero','blank-home-hero','']:
  page.set_content(f'<main id="main-scroll"><button data-action="select-blank" class="active">新用戶</button><section class="home-hero-poster {cls}" style="height:300px">空白檔案</section><div>N/A</div></main>')
  page.evaluate('window.state={tab:"home",emptyPreview:true,connected:false,gpsEnabled:false}');check('blank hero '+str(cls),page.evaluate(expr)==bool(cls))
 page.set_content('<main id="main-scroll"><button data-action="select-blank" class="active">新用戶</button><section class="home-hero-poster dp936-no-photo" style="height:300px">空白檔案</section><div>N/A</div></main>');page.evaluate('window.state={tab:"home",emptyPreview:true,connected:false,gpsEnabled:false}');
 for name,code,restore in [('not selected','state.emptyPreview=false','state.emptyPreview=true'),('wrong tab','state.tab="me"','state.tab="home"'),('device connected','state.connected=true','state.connected=false'),('GPS active','state.gpsEnabled=true','state.gpsEnabled=false'),('inactive pill','document.querySelector("button").classList.remove("active")','document.querySelector("button").classList.add("active")'),('hidden hero','document.querySelector("section").style.display="none"','document.querySelector("section").style.display="block"'),('stale pet photo','document.querySelector("section").innerHTML="<img class=dp298-hero-image>"','document.querySelector("section").innerHTML="空白檔案"'),('stale battery','document.querySelector("section").innerHTML="<span class=dp298-battery>87%</span>"','document.querySelector("section").innerHTML="空白檔案"')]:
  page.evaluate(code);check('reject '+name,not page.evaluate(expr));page.evaluate(restore)
 # Test exact modified wrapper text, not a copy of the implementation.
 for file,begin,end,fn in [('presentation-299.js','let renderDepth317=0;','// Never pass','sync'),('final-simple-277.js','let renderDepth317=0;','let queued=false','run'),('finish-312.js','let renderDepth317=0;','let scheduled=false','sync')]:
  s=(R/'assets/js'/file).read_text();w=s[s.index(begin):s.index(end,s.index(begin))]
  page.set_content('<div id="app"></div>');page.evaluate('''()=>{window.root=window;window.calls=0;window.modalCalls=0;window.throwRender=false;window.preset=()=>true;window.sync=window.run=()=>{calls++};window.concise=window.provenance=window.internal=()=>{};window.renderModal=()=>{modalCalls++;return 'modal'};window.render=()=>{renderModal();if(throwRender)throw Error('test');return 'render'}}''');page.add_script_tag(content='(()=>{'+w+'})()')
  res=page.evaluate('''()=>{let ret=render(),a=calls,m=modalCalls;let modal=renderModal(),b=calls;throwRender=true;try{render()}catch(e){}throwRender=false;let c=calls;renderModal();return {ret,a,m,modal,b,c,d:calls}}''')
  check(file+' outer render exactly one scan',res['a']==1 and res['m']==1 and res['ret']=='render',res)
  check(file+' standalone modal scan',res['b']==2 and res['modal']=='modal',res)
  check(file+' guard resets after exception',res['c']==2 and res['d']==3,res)
 b.close()
(R/'QA/Scope_317_Result.json').write_text(json.dumps({'scope':'isolated Chromium actual QA predicate and exact source wrappers; not complete app','rows':rows},ensure_ascii=False,indent=2))
print(sum(x['status']=='PASS' for x in rows),'/',len(rows));print([x for x in rows if x['status']!='PASS']);sys.exit(any(x['status']!='PASS' for x in rows))
