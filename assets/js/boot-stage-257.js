/* V10.314: render actual Home behind the five original introduction slides.
   The normal Get Start event only reveals an already prepared live DOM. */
(function(root){'use strict';
 const diag=root.DeepPetBootStage257={started:performance.now(),requestedAt:null,cacheReadyAt:null,completeAt:null,executed:[],stageTimings:[],modulesReadyAt:null,homeReadyAt:null,firstContentPending:null,clickToReadyMs:null,seed:null,seedStartedAt:null,seedReadyAt:null,renderStartedAt:null,renderReturnedAt:null,renderMs:null,error:null};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 const L=values=>values[({zht:0,zh:1,en:2,ko:3})[root.__dpBootLang]??2];
 const pendingSelector='.dp-gallery-loading,.dp258-pending,.dp303-transition-status,.dp-lazy-detail-status,.dp-summary-updating,#dp-safe-start,.dp-boot-error';
 let observer=null,checking=false,ready=false,timeout=null;
 const app=()=>document.getElementById('app');
 const intro=()=>document.getElementById('dp-intro-root');
 function fullHome(){const a=app();return !!(a?.querySelector('.app-main')&&!a.querySelector(pendingSelector)&&typeof state!=='undefined'&&state.tab==='home'&&(state.dpExternalPublic||a.querySelector('.bottom-nav,nav')));}
 function release(){if(!ready||!fullHome()||!root.__dpPendingIntroStart||diag.completeAt!==null||root.__dpBootFailed)return false;const a=app();intro()?.remove();document.body.classList.remove('dp-intro-active');a.removeAttribute('inert');root.__dpPendingIntroStart=false;root.__dpIntroPreparing=false;root.__dpBooting=false;diag.completeAt=performance.now();diag.clickToReadyMs=diag.completeAt-diag.requestedAt;diag.firstContentPending=false;clearTimeout(timeout);observer?.disconnect();root.DeepPetLafaPersistent256?.schedulePacked?.();
  if(root.DeepPetShowroomMode===true&&!state.dpExternalPublic)setTimeout(()=>{Promise.resolve(root.DeepPetGalleryPreparation?.prepareReady303?.()).catch(e=>{diag.prefetchError=String(e);});},8000);return true;}
 function request(){if(root.__dpBootFailed||diag.completeAt!==null)return;root.__dpPendingIntroStart=true;if(diag.requestedAt===null)diag.requestedAt=performance.now();release();}
 root.__dpRequestStart314=request;document.addEventListener('dp-intro-start-request',request);if(root.__dpPendingIntroStart)request();
 function failure(e){if(diag.completeAt!==null||root.__dpBootFailed)return;root.__dpBootFailed=true;root.__dpBooting=false;diag.error=String(e);clearTimeout(timeout);observer?.disconnect();console.error('DeepPet startup',e);const i=intro();if(!i)return;const old=i.querySelector('.dp310-starting');old?.remove();const box=document.createElement('div');box.className='dp310-starting';box.setAttribute('role','alert');box.textContent=L(['部分資源未能載入，請重新載入。','部分资源未能加载，请重新加载。','Some resources could not load. Please reload.','일부 리소스를 불러오지 못했습니다. 다시 불러오세요.']);const b=document.createElement('button');b.type='button';b.textContent=L(['重新載入','重新加载','Reload','다시 불러오기']);b.addEventListener('click',()=>location.reload());box.append(b);(i.querySelector('.dp-intro-stage')||i).append(box);}
 function check(){if(root.__dpBootFailed||diag.completeAt!==null)return;const err=root.DeepPetLafaBackground258?.status?.()?.error||root.DeepPetGalleryPreparation?.status?.()?.error;if(err){failure(err);return;}if(!fullHome()){ready=false;return;}if(ready){release();return;}if(checking)return;checking=true;requestAnimationFrame(()=>{requestAnimationFrame(()=>{checking=false;if(!fullHome()||root.__dpBootFailed)return;ready=true;diag.homeReadyAt=performance.now();if(intro())intro().dataset.dp314Ready='1';release();});});}
 function group(nodes){return Promise.all(nodes.map(node=>new Promise((resolve,reject)=>{const started=performance.now(),s=document.createElement('script');let settled=false;const done=(error)=>{if(settled)return;settled=true;clearTimeout(timer);if(error){s.remove();reject(Error(error));return;}diag.executed.push(node.dataset.src);diag.stageTimings.push({src:node.dataset.src,elapsed:performance.now()-started});resolve();};const timer=setTimeout(()=>done('Resource timeout: '+node.dataset.src),20000);s.async=false;s.src=node.dataset.src;s.onload=()=>done();s.onerror=()=>done('Cannot load '+node.dataset.src);document.head.appendChild(s);})) );}
 async function start(){
  if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  const cache=Promise.resolve().then(()=>root.DeepPetLafaPersistent256.open()).then(()=>{diag.cacheReadyAt=performance.now();});cache.catch(()=>{});
  const nodes=[...document.querySelectorAll('script[type="application/x-deeppet-stage"]')];let batch=[];
  for(const node of nodes){if(node.dataset.src){batch.push(node);if(batch.length===5){await group(batch);batch=[];await pause();}continue;}if(batch.length){await group(batch);batch=[];}const s=document.createElement('script');s.textContent=node.textContent;document.head.appendChild(s);diag.executed.push('inline');await pause();}
  if(batch.length)await group(batch);diag.modulesReadyAt=performance.now();await cache;
  if(root.__dpBootResourceErrors?.length)throw Error('Required resources: '+root.__dpBootResourceErrors.join(', '));
  diag.seedStartedAt=performance.now();if(root.DeepPetStartupCache314?.prepare){try{diag.seed=await root.DeepPetStartupCache314.prepare();}catch(e){diag.seed={error:String(e)};}}diag.seedReadyAt=performance.now();
  root.DeepPetLafaBackground258.install();state.tab='home';state.detail=null;state.modal='';root.__dpBooting=false;
  const a=app();if(!a)throw Error('Home container missing');if(intro())a.setAttribute('inert','');
  observer=new MutationObserver(check);observer.observe(a,{childList:true,subtree:true,characterData:true});
  // Actual rendering, including all existing post-render adapters, happens before Start.
  timeout=setTimeout(()=>{if(!ready){const err=root.DeepPetLafaBackground258?.status()?.error||root.DeepPetGalleryPreparation?.status()?.error;failure(err||'Home preparation timed out');}},250000);diag.renderStartedAt=performance.now();render(true);diag.renderReturnedAt=performance.now();diag.renderMs=diag.renderReturnedAt-diag.renderStartedAt;check();
 }
 start().catch(failure);
})(window);
