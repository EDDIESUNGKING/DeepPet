/* UI-only: preserve scores, thresholds, tones, positions, and data provenance. */
(function(root){'use strict';
 const selectors=['.dp903-grade','.dp901-score-tag','.dp1040-status','.dp1071-exam-status','.dp1068-exam-risk','.dp920-risk','.dp66-inline-risk > b','#dp-health-label','.dp-heart-overall-verdict','.dp903-score-tag','.dp901-grade','.dp-score-status','.dp932-model-status','.dp932-age-status','.dp905-milo-risk'];
 const en={'excellent':'Healthy','optimal':'Healthy','good':'Mild','low risk':'Mild','mild risk':'Mild','low concern':'Mild','moderate risk':'Moderate','moderate concern':'Moderate','high risk':'Risk','high concern':'Risk','high':'Risk'};
 const zh={'低風險':'輕風險','高風險':'重風險','低风险':'轻风险','高风险':'重风险'};
 function update(){
  for(const el of document.querySelectorAll(selectors.join(','))){
   if(el.childElementCount)continue;
   const old=el.textContent.trim();
   let next=state.lang==='en'?en[old.toLowerCase()]:state.lang==='zht'||state.lang==='zh'?zh[old]:null;
   const tier=['healthy','mild','moderate','high'].find(t=>el.classList.contains('dp1040-tier-'+t));
   if(state.lang==='en'&&tier)next={healthy:'Healthy',mild:'Mild',moderate:'Moderate',high:'Risk'}[tier];
   if(state.lang==='en'&&el.matches('.dp905-milo-risk')&&old==='High')next='Risk';
   // Legacy ambiguous labels Good/Excellent/Optimal/High may be unrelated to score.
   // Do not infer their tier; use the exact original numeric score label where available.
   if(!next||(!tier&&!el.matches('.dp905-milo-risk')&&['good','excellent','optimal','high'].includes(old.toLowerCase())))continue;
   if(old!==next)el.textContent=next;
  }
  const version=root.DeepPetReleaseVersion;if(version){root.DeepPetBuildVersion=version;document.querySelectorAll('#app .app-build-version').forEach(el=>{const label='DeepPet Version '+version;if(el.textContent!==label)el.textContent=label;});}
 }
 if(typeof render==='function'){const old=render;render=function(...args){const r=old.apply(this,args);update();return r;};}
 const panel=document.getElementById('dp-story-panel');if(panel){new MutationObserver(update).observe(panel,{subtree:true,childList:true});}
 root.DeepPetProfessional268=Object.freeze({update,version:'10.268'});update();
})(window);
