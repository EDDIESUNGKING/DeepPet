/* V10.314: render actual Home behind the five original introduction slides.
   The normal Get Start event only reveals an already prepared live DOM. */
(function(root){'use strict';
 const diag=root.DeepPetBootStage257={started:performance.now(),requestedAt:null,cacheReadyAt:null,completeAt:null,executed:[],stageTimings:[],modulesReadyAt:null,homeReadyAt:null,firstContentPending:null,clickToReadyMs:null,seed:null,seedStartedAt:null,seedReadyAt:null,renderStartedAt:null,renderReturnedAt:null,renderMs:null,error:null};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 const L=values=>values[({zht:0,zh:1,en:2,ko:3})[root.__dpBootLang]??2];
 const pendingSelector='.dp-gallery-loading,.dp258-pending,.dp303-transition-status,.dp-lazy-detail-status,.dp-summary-updating,#dp-safe-start,.dp-boot-error';
 let observer=null,checking=false,ready=false,timeout=null;
 const online=/^https?:$/.test(location.protocol);
 const requiredErrors=()=>[...new Set(root.__dpBootResourceErrors||[])];
 const app=()=>document.getElementById('app');
 const intro=()=>document.getElementById('dp-intro-root');
 function fullHome(){const a=app();return !!(a?.querySelector('.app-main')&&!a.querySelector(pendingSelector)&&typeof state!=='undefined'&&state.tab==='home'&&(state.dpExternalPublic||a.querySelector('.bottom-nav,nav')));}
 function editedPendingHome(){const a=app();return !!(typeof state!=='undefined'&&state.dog===0&&!state.emptyPreview&&!state.dpExternalPublic&&state.petOverrides?.[0]?.dpUserProfileSaved===true&&a?.querySelector('.dp258-pending')&&a.querySelector('.bottom-nav,nav'));}
 function release(){const deferred=editedPendingHome();if((!deferred&&(!ready||!fullHome()))||!root.__dpPendingIntroStart||diag.completeAt!==null||root.__dpBootFailed)return false;diag.deferredHealthAnalysis=deferred;const a=app();intro()?.remove();document.body.classList.remove('dp-intro-active');a.removeAttribute('inert');root.__dpPendingIntroStart=false;root.__dpIntroPreparing=false;root.__dpBooting=false;diag.completeAt=performance.now();diag.clickToReadyMs=diag.completeAt-diag.requestedAt;diag.firstContentPending=deferred;clearTimeout(timeout);observer?.disconnect();root.DeepPetLafaPersistent256?.schedulePacked?.();
  if(root.DeepPetShowroomMode===true&&!state.dpExternalPublic)dp355ScheduleGallery();return true;}
 function dp355ScheduleGallery(){
  let last=performance.now(),started=false;
  const busy=()=>{const active=document.activeElement;return document.visibilityState==='hidden'||!!state.modal||!!active?.matches?.('input,textarea,select,[contenteditable=true]')||!!root.DeepPetLafaBackground258?.status?.()?.pending||performance.now()-last<2000;};
  const touch=()=>{last=performance.now();};
  const events=['pointerdown','keydown','input','touchstart'];
  for(const e of events)document.addEventListener(e,touch,true);
  const attempt=()=>{if(started)return;if(busy()){diag.galleryDeferred=(diag.galleryDeferred||0)+1;setTimeout(attempt,1000);return;}
   const run=()=>{if(started)return;if(busy()){setTimeout(attempt,1000);return;}started=true;for(const e of events)document.removeEventListener(e,touch,true);diag.galleryIdleStartedAt=performance.now();Promise.resolve().then(()=>root.DeepPetGalleryPreparation?.prepareReady303?.()).catch(e=>{diag.prefetchError=String(e);});};
   if(typeof requestIdleCallback==='function')requestIdleCallback(run);else setTimeout(run,0);
  };setTimeout(attempt,8000);
 }
 function request(){if(diag.completeAt!==null)return;if(root.__dpBootFailed){location.reload();return;}root.__dpPendingIntroStart=true;if(diag.requestedAt===null)diag.requestedAt=performance.now();if(!release())showStatus(false);}
 root.__dpRequestStart314=request;document.addEventListener('dp-intro-start-request',request);if(root.__dpPendingIntroStart)request();
 function showStatus(failed){const i=intro();if(!i)return;let box=i.querySelector('.dp329-status');if(!box){box=document.createElement('div');box.className='dp329-status';(i.querySelector('.dp-intro-stage')||i).append(box);}box.replaceChildren();box.setAttribute('role',failed?'alert':'status');box.textContent=failed?L(['啟動尚未完成，請重試。','启动尚未完成，请重试。','Startup incomplete. Please retry.','시작하지 못했습니다. 다시 시도하세요.']):L(['正在準備首頁…','正在准备首页…','Preparing Home…','홈 화면 준비 중…']);if(failed){const b=document.createElement('button');b.type='button';b.textContent=L(['重試','重试','Retry','다시 시도']);b.addEventListener('click',()=>location.reload());box.append(b);const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent=L(['錯誤資訊','错误信息','Error details','오류 정보']);d.append(summary);const e=document.createElement('span');e.textContent=diag.error;d.append(e);box.append(d);}}
 function failure(e){if(diag.completeAt!==null||root.__dpBootFailed)return;root.__dpBootFailed=true;root.__dpBooting=false;diag.error=String(e);clearTimeout(timeout);observer?.disconnect();console.error('DeepPet startup',e);intro()?.querySelector('.dp310-starting')?.remove();showStatus(true);}
 function check(){if(root.__dpBootFailed||diag.completeAt!==null)return;if(editedPendingHome()){intro()?.querySelector('.dp329-status')?.remove();release();return;}const err=root.DeepPetLafaBackground258?.status?.()?.error||root.DeepPetGalleryPreparation?.status?.()?.error;if(err){failure(err);return;}if(!fullHome()){ready=false;return;}if(ready){release();return;}if(checking)return;checking=true;requestAnimationFrame(()=>{requestAnimationFrame(()=>{checking=false;if(!fullHome()||root.__dpBootFailed)return;ready=true;intro()?.querySelector('.dp329-status')?.remove();diag.homeReadyAt=performance.now();if(intro())intro().dataset.dp314Ready='1';release();});});}
 function load(node,attempt=0){return new Promise((resolve,reject)=>{const started=performance.now(),s=document.createElement('script');let settled=false;const original=node.dataset.src;const done=(kind)=>{if(settled)return;settled=true;clearTimeout(timer);s.onload=null;s.onerror=null;if(kind){s.remove();diag.stageTimings.push({src:original,attempt,elapsed:performance.now()-started,error:kind});if(kind==='network'&&online&&attempt<2){setTimeout(()=>load(node,attempt+1).then(resolve,reject),500*(attempt+1));return;}reject(Error((kind==='timeout'?'Resource timeout: ':'Cannot load: ')+original));return;}diag.executed.push(original);diag.stageTimings.push({src:original,attempt,elapsed:performance.now()-started});resolve();};const timer=setTimeout(()=>done('timeout'),online?90000:20000);s.async=false;s.dataset.dp329Stage='1';s.src=attempt?original+(original.includes('?')?'&':'?')+'dp_retry='+attempt+'_'+Date.now():original;s.onload=()=>done();s.onerror=()=>done('network');document.head.appendChild(s);});}
 function primeStages(nodes){if(!online)return;const known=new Set([...document.querySelectorAll('link[rel=preload][as=script]')].map(n=>n.href));for(const node of nodes){if(!node.dataset.src||(packedSources&&Object.hasOwn(packedSources,node.dataset.src)))continue;const url=new URL(node.dataset.src,document.baseURI).href;if(known.has(url))continue;const link=document.createElement('link');link.rel='preload';link.as='script';link.href=url;link.fetchPriority='low';document.head.append(link);known.add(url);}}
 let packedSources=null, lastPackedYield=performance.now();
 async function runPacked(node){
  const original=node.dataset.src, started=performance.now(), script=document.createElement('script');
  let problem=null; const capture=e=>{if(e instanceof ErrorEvent)problem=e.error||Error(e.message||original);};
  script.dataset.dp329Stage='1'; script.dataset.dp333Source=original;
  script.textContent=packedSources[original]+'\n//# sourceURL='+new URL(original,document.baseURI).href;
  root.addEventListener('error',capture,true);
  try{document.head.appendChild(script);}finally{root.removeEventListener('error',capture,true);}
  if(problem)throw problem; // Never execute a stage twice after a script error.
  diag.executed.push(original);diag.stageTimings.push({src:original,attempt:0,elapsed:performance.now()-started,packed:true});
  if(performance.now()-lastPackedYield>=12){await pause();lastPackedYield=performance.now();}
 }
 async function group(nodes){if(!online){await Promise.all(nodes.map(n=>load(n)));return;}
  for(const n of nodes){if(packedSources&&Object.hasOwn(packedSources,n.dataset.src))await runPacked(n);else await load(n);}}

 async function start(){
  if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  if(requiredErrors().length)throw Error('Required resources: '+requiredErrors().join(', '));
  const cache=Promise.resolve().then(()=>root.DeepPetLafaPersistent256.open()).then(()=>{diag.cacheReadyAt=performance.now();});cache.catch(()=>{});
  if(online&&root.__dp333Pack){const packed=await root.__dp333Pack;if(packed?.format==='dp-stage-333'&&packed.sources&&typeof packed.sources==='object'&&Object.values(packed.sources).every(v=>typeof v==='string')){packedSources=packed.sources;}diag.pack=packedSources?{mode:'packed',count:Object.keys(packedSources).length}:{mode:'original-fallback'};}
  const nodes=[...document.querySelectorAll('script[type="application/x-deeppet-stage"]')];let batch=[];
  for(let i=0;i<nodes.length;i++){const node=nodes[i];if(node.dataset.src){batch.push(node);if(batch.length===5){primeStages(nodes.slice(i-4,i+6));await group(batch);batch=[];await pause();}continue;}if(batch.length){primeStages([...batch,...nodes.slice(i+1,i+6)]);await group(batch);batch=[];}const s=document.createElement('script');s.textContent=node.textContent;document.head.appendChild(s);diag.executed.push('inline');await pause();}
  if(batch.length){primeStages(batch);await group(batch);}diag.modulesReadyAt=performance.now();await cache;
  if(requiredErrors().length)throw Error('Required resources: '+requiredErrors().join(', '));
  diag.seedStartedAt=performance.now();if(root.DeepPetStartupCache314?.prepare){try{diag.seed=await root.DeepPetStartupCache314.prepare();}catch(e){diag.seed={error:String(e)};}}diag.seedReadyAt=performance.now();diag.seedFallback=!!(diag.seed?.error||diag.seed?.remaining>0);
  dp338InstallFinalGuards();root.DeepPetLafaBackground258.install();state.tab='home';state.detail=null;state.modal='';root.__dpBooting=false;
  const a=app();if(!a)throw Error('Home container missing');if(intro())a.setAttribute('inert','');
  observer=new MutationObserver(check);observer.observe(a,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','hidden']});
  // Actual rendering, including all existing post-render adapters, happens before Start.
  timeout=setTimeout(()=>{if(!ready&&!editedPendingHome()){const err=root.DeepPetLafaBackground258?.status()?.error||root.DeepPetGalleryPreparation?.status()?.error;failure(err||'Home preparation timed out');}},250000);diag.renderStartedAt=performance.now();render(true);diag.renderReturnedAt=performance.now();diag.renderMs=diag.renderReturnedAt-diag.renderStartedAt;check();
 }
 start().catch(failure);
})(window);
