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
 function release(){if(!ready||!fullHome()||!root.__dpPendingIntroStart||diag.completeAt!==null||root.__dpBootFailed)return false;const a=app();intro()?.remove();document.body.classList.remove('dp-intro-active');a.removeAttribute('inert');root.__dpPendingIntroStart=false;root.__dpIntroPreparing=false;root.__dpBooting=false;diag.completeAt=performance.now();diag.clickToReadyMs=diag.completeAt-diag.requestedAt;diag.firstContentPending=false;clearTimeout(timeout);observer?.disconnect();root.DeepPetLafaPersistent256?.schedulePacked?.();
  if(root.DeepPetShowroomMode===true&&!state.dpExternalPublic)setTimeout(()=>{Promise.resolve(root.DeepPetGalleryPreparation?.prepareReady303?.()).catch(e=>{diag.prefetchError=String(e);});},8000);return true;}
 function request(){if(diag.completeAt!==null)return;if(root.__dpBootFailed){location.reload();return;}root.__dpPendingIntroStart=true;if(diag.requestedAt===null)diag.requestedAt=performance.now();if(!release())showStatus(false);}
 root.__dpRequestStart314=request;document.addEventListener('dp-intro-start-request',request);if(root.__dpPendingIntroStart)request();
 function showStatus(failed){const i=intro();if(!i)return;let box=i.querySelector('.dp329-status');if(!box){box=document.createElement('div');box.className='dp329-status';(i.querySelector('.dp-intro-stage')||i).append(box);}box.replaceChildren();box.setAttribute('role',failed?'alert':'status');box.textContent=failed?L(['啟動尚未完成，請重試。','启动尚未完成，请重试。','Startup incomplete. Please retry.','시작하지 못했습니다. 다시 시도하세요.']):L(['正在準備首頁…','正在准备首页…','Preparing Home…','홈 화면 준비 중…']);if(failed){const b=document.createElement('button');b.type='button';b.textContent=L(['重試','重试','Retry','다시 시도']);b.addEventListener('click',()=>location.reload());box.append(b);const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent=L(['錯誤資訊','错误信息','Error details','오류 정보']);d.append(summary);const e=document.createElement('span');e.textContent=diag.error;d.append(e);box.append(d);}}
 function failure(e){if(diag.completeAt!==null||root.__dpBootFailed)return;root.__dpBootFailed=true;root.__dpBooting=false;diag.error=String(e);clearTimeout(timeout);observer?.disconnect();console.error('DeepPet startup',e);intro()?.querySelector('.dp310-starting')?.remove();showStatus(true);}
 function check(){if(root.__dpBootFailed||diag.completeAt!==null)return;const err=root.DeepPetLafaBackground258?.status?.()?.error||root.DeepPetGalleryPreparation?.status?.()?.error;if(err){failure(err);return;}if(!fullHome()){ready=false;return;}if(ready){release();return;}if(checking)return;checking=true;requestAnimationFrame(()=>{requestAnimationFrame(()=>{checking=false;if(!fullHome()||root.__dpBootFailed)return;ready=true;intro()?.querySelector('.dp329-status')?.remove();diag.homeReadyAt=performance.now();if(intro())intro().dataset.dp314Ready='1';release();});});}
 function load(node,attempt=0){return new Promise((resolve,reject)=>{const started=performance.now(),s=document.createElement('script');let settled=false;const original=node.dataset.src;const done=(kind)=>{if(settled)return;settled=true;clearTimeout(timer);s.onload=null;s.onerror=null;if(kind){s.remove();diag.stageTimings.push({src:original,attempt,elapsed:performance.now()-started,error:kind});if(kind==='network'&&online&&attempt<2){setTimeout(()=>load(node,attempt+1).then(resolve,reject),500*(attempt+1));return;}reject(Error((kind==='timeout'?'Resource timeout: ':'Cannot load: ')+original));return;}diag.executed.push(original);diag.stageTimings.push({src:original,attempt,elapsed:performance.now()-started});resolve();};const timer=setTimeout(()=>done('timeout'),online?90000:20000);s.async=false;s.dataset.dp329Stage='1';s.src=attempt?original+(original.includes('?')?'&':'?')+'dp_retry='+attempt+'_'+Date.now():original;s.onload=()=>done();s.onerror=()=>done('network');document.head.appendChild(s);});}
 function primeStages(nodes){if(!online)return;const known=new Set([...document.querySelectorAll('link[rel=preload][as=script]')].map(n=>n.href));for(const node of nodes){if(!node.dataset.src)continue;const url=new URL(node.dataset.src,document.baseURI).href;if(known.has(url))continue;const link=document.createElement('link');link.rel='preload';link.as='script';link.href=url;link.fetchPriority='low';document.head.append(link);known.add(url);}}
 async function group(nodes){if(!online){await Promise.all(nodes.map(n=>load(n)));return;}/* Preloaded in parallel; execute one by one to retain failure isolation and dependency order. */for(const n of nodes)await load(n);}
 async function start(){
  if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  if(requiredErrors().length)throw Error('Required resources: '+requiredErrors().join(', '));
  const cache=Promise.resolve().then(()=>root.DeepPetLafaPersistent256.open()).then(()=>{diag.cacheReadyAt=performance.now();});cache.catch(()=>{});
  const nodes=[...document.querySelectorAll('script[type="application/x-deeppet-stage"]')];primeStages(nodes);let batch=[];
  for(const node of nodes){if(node.dataset.src){batch.push(node);if(batch.length===5){await group(batch);batch=[];await pause();}continue;}if(batch.length){await group(batch);batch=[];}const s=document.createElement('script');s.textContent=node.textContent;document.head.appendChild(s);diag.executed.push('inline');await pause();}
  if(batch.length)await group(batch);diag.modulesReadyAt=performance.now();await cache;
  if(requiredErrors().length)throw Error('Required resources: '+requiredErrors().join(', '));
  diag.seedStartedAt=performance.now();if(root.DeepPetStartupCache314?.prepare){try{diag.seed=await root.DeepPetStartupCache314.prepare();}catch(e){diag.seed={error:String(e)};}}diag.seedReadyAt=performance.now();
  root.DeepPetLafaBackground258.install();state.tab='home';state.detail=null;state.modal='';root.__dpBooting=false;
  const a=app();if(!a)throw Error('Home container missing');if(intro())a.setAttribute('inert','');
  observer=new MutationObserver(check);observer.observe(a,{childList:true,subtree:true,characterData:true});
  // Actual rendering, including all existing post-render adapters, happens before Start.
  timeout=setTimeout(()=>{if(!ready){const err=root.DeepPetLafaBackground258?.status()?.error||root.DeepPetGalleryPreparation?.status()?.error;failure(err||'Home preparation timed out');}},250000);diag.renderStartedAt=performance.now();render(true);diag.renderReturnedAt=performance.now();diag.renderMs=diag.renderReturnedAt-diag.renderStartedAt;check();
 }
 start().catch(failure);
})(window);
