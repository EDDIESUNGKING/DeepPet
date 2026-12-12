const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path'),{performance}=require('perf_hooks');
const R=path.join(__dirname,'..'),src=fs.readFileSync(path.join(R,'assets/js/verified.js'),'utf8'),m=fs.readFileSync(path.join(R,'assets/js/milo-adaptive-scores.js'),'utf8');
const results=[];function test(name,f){try{const evidence=f();results.push({name,status:'PASS',evidence})}catch(e){results.push({name,status:'FAIL',error:String(e)})}}
const extract=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
const state={emptyPreview:true,tab:'health',detail:'vet-empty',lang:'zht',dog:0};const ctx={state};vm.createContext(ctx);
vm.runInContext(extract(src,'const TR_MAP={','function petAvatar(')+'\n'+extract(src,'function dp319EmptyVetRoute(){','function healthDetail(){'),ctx);
// Execute the exact base rendering function with unrelated layout and services isolated.
const app={innerHTML:''},main={scrollTop:0};Object.assign(ctx,{window:{__dpGalleryAsyncReady:true},document:{documentElement:{}},$:s=>s==='#app'?app:main,setupPetStrip(){},renderModal(){},mountLiveWaves(){},dpQueueUISave(){},bottomNav:()=>'<nav>nav</nav>',selectedBlank:()=>state.emptyPreview,blankHealthView:()=>'<h1>vet-empty</h1>',vetFullPage:()=>'<div class="vet-report-root">existing nonblank report</div>',dpRememberDevice(){},dpSavePrivacy(){},dpSavePetWorkspace(){},dp58FreshPet:()=>false,isFreePet:()=>false,healthView:()=>'<h1>Health</h1>'});
vm.runInContext('let dp904RenderCache,plotRegistry;'+extract(src,'function render(reset=false){','function shareInviteCode('),ctx);
const run=s=>vm.runInContext(s,ctx);
for(const [lang,title] of [['zht','獸醫就診摘要'],['zh','兽医就诊摘要'],['en','Veterinary visit summary'],['ko','수의사 진료 요약']]){
 state.lang=lang;for(const detail of ['vet-empty','vet-report'])test(lang+' '+detail+' dispatch bypasses obsolete view',()=>{state.detail=detail;run('render(true)');assert(app.innerHTML.includes(title));assert.match(app.innerHTML,/data-measurement-state="empty"/);assert.match(app.innerHTML,/data-action="health-back"/);assert.match(app.innerHTML,/data-action="pet-add"/);assert.doesNotMatch(app.innerHTML,/<h1>vet-empty|vet-report-root|export-vet/);});
}
test('real/nonblank vet route unchanged',()=>{state.emptyPreview=false;state.detail='vet-report';state.lang='en';run('render(true)');assert.match(app.innerHTML,/existing nonblank report/);state.emptyPreview=true;});
test('other tabs and external public excluded',()=>{state.tab='deep';assert.equal(run('dp319EmptyVetRoute()'),false);state.tab='health';state.dpExternalPublic=true;assert.equal(run('dp319EmptyVetRoute()'),false);state.dpExternalPublic=false;});
// All UTF-16 units, emoji, null, markup and dynamic dictionaries match the old converter.
let all='';for(let i=0;i<65536;i++)all+=String.fromCharCode(i);ctx.all=all;
for(const [fn,map] of [['toTraditional','TR_MAP'],['toSimplified','SIMPLIFY_MAP']]){
 test(fn+' map has no ASCII substitutions',()=>assert.equal(run(`Object.keys(${map}).filter(x=>x.length===1&&x.charCodeAt(0)<=127).length`),0));
 test(fn+' all 65536 UTF-16 units identical',()=>assert.equal(run(`${fn}(all)===all.split('').map(ch=>${map}[ch]||ch).join('')`),true));
 test(fn+' markup, emoji and null identical',()=>assert.equal(run(`[null,undefined,123,'<div class="card">健康管理 123 😺 简体 繁體</div>'].every(s=>${fn}(s)===String(s??'').split('').map(ch=>${map}[ch]||ch).join(''))`),true));
}
// Actual memo reader from production code. Misses, other pets and real devices cannot reuse fixed-frame reads.
let calls=0;const a={unified:{scores:{physiol:80}}},b={unified:{scores:{physiol:90}}};const model={root:{DeepPetInternalPartner313:true},state:{emptyPreview:false,dog:0,devicesByPet:{}},showroomLafa:()=>true,dpFrameBundles:new Map(),unifiedDayCache:new Map([['d',{key:'k',value:a}]]),dayCacheKey:()=>{calls++;return 'k'}};vm.createContext(model);
const peek=extract(m,'peekDay:d=>','},usesFixture,viewFor')+'}';vm.runInContext(extract(m,'const fixedRenderReads318=new WeakMap();','function dayScores(d){')+';const api={'+peek+'};',model);const read=()=>vm.runInContext('api.peekDay("d")',model);
test('same fixed frame reuses validated score',()=>{calls=0;assert.equal(read(),a);assert.equal(read(),a);assert.equal(calls,1)});
test('new frame validates updated score',()=>{model.dpFrameBundles=new Map();model.unifiedDayCache.set('d',{key:'k',value:b});calls=0;assert.equal(read(),b);assert.equal(calls,1)});
for(const [n,on,off] of [['blank',()=>model.state.emptyPreview=true,()=>model.state.emptyPreview=false],['other pet',()=>model.state.dog=1,()=>model.state.dog=0],['physical device',()=>model.state.connectedId='REAL',()=>model.state.connectedId=''],['not internal',()=>model.root.DeepPetInternalPartner313=false,()=>model.root.DeepPetInternalPartner313=true],['external public',()=>model.state.dpExternalPublic=true,()=>model.state.dpExternalPublic=false],['no frame',()=>model.dpFrameBundles=null,()=>model.dpFrameBundles=new Map()]])test(n+' validates every read',()=>{on();try{calls=0;assert.equal(read(),b);assert.equal(read(),b);assert.equal(calls,2)}finally{off()}});
test('cache miss returns null not invented score',()=>{model.dpFrameBundles=new Map();model.unifiedDayCache.clear();assert.equal(read(),null)});
ctx.bench='<div class="card" style="display:flex"><svg viewBox="0 0 100 100"><path d="M0 0 L100 100"/></svg><p>健康管理 今日状态 78</p></div>'.repeat(2000);
const timings={};for(const [fn,map] of [['toTraditional','TR_MAP'],['toSimplified','SIMPLIFY_MAP']]){const old=run(`()=>bench.split('').map(ch=>${map}[ch]||ch).join('')`),fast=run(`()=>${fn}(bench)`);assert.equal(old(),fast());const oldTimes=[],newTimes=[];for(let i=0;i<8;i++){let t=performance.now();old();oldTimes.push(performance.now()-t);t=performance.now();fast();newTimes.push(performance.now()-t);}const med=x=>x.sort((a,b)=>a-b)[Math.floor(x.length/2)];timings[fn]={sample_utf16:ctx.bench.length,old_median_ms:med(oldTimes),new_median_ms:med(newTimes)};}
const out={scope:'exact source functions with isolated DOM/data stubs; synthetic markup benchmark, not full app timing',results,timings};fs.writeFileSync(path.join(__dirname,'Route_Translation_319_Result.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
