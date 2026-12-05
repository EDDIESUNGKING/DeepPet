/* V10.257: complete storage hydration before any LAFA scoring consumer runs. */
(function(root){'use strict';
 const diag=root.DeepPetBootStage257={started:performance.now(),cacheReadyAt:null,completeAt:null,executed:[],stageTimings:[],error:null};
 function group(nodes){return Promise.all(nodes.map(node=>new Promise((resolve,reject)=>{const started=performance.now(),s=document.createElement('script');s.async=false;s.src=node.dataset.src;s.onload=()=>{diag.executed.push(node.dataset.src);diag.stageTimings.push({src:node.dataset.src,elapsed:performance.now()-started});resolve();};s.onerror=()=>reject(Error('Cannot load '+node.dataset.src));document.head.appendChild(s);})));}
 async function start(){
  const nodes=[...document.querySelectorAll('script[type="application/x-deeppet-stage"]')];
  await root.DeepPetLafaPersistent256.open();diag.cacheReadyAt=performance.now();
  let batch=[];for(const node of nodes){if(node.dataset.src){batch.push(node);continue;}if(batch.length){await group(batch);batch=[];}const s=document.createElement('script');s.textContent=node.textContent;document.head.appendChild(s);diag.executed.push('inline');}if(batch.length)await group(batch);
  root.DeepPetLafaBackground258.install();root.__dpBooting=false;render(true);diag.completeAt=performance.now();if(root.__dpPendingIntroStart){root.__dpPendingIntroStart=false;root.__DeepPetOnboarding?.finish();}
 }
 start().catch(e=>{root.__dpBootFailed=true;diag.error=String(e);console.error('DeepPet startup',e);const el=document.getElementById('dp-safe-start-message');if(el)el.textContent=root.__dpBootCopy?.[2]||'Unable to load. Retry.';});
})(window);
