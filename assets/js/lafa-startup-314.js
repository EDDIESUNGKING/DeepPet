/* Build-time results of the unchanged LAFA worker. Restricted to the default, explicitly enabled internal fixture. */
(function(root){'use strict';
 const cosmetic=new Set(['name','nameEn','photo','dpPhotoConfirmed','chestCm','neckCm','agePrecision']);
 function fingerprint(p){return JSON.stringify(Object.entries(p||{}).filter(([k,v])=>!cosmetic.has(k)&&!(['dpFreshPet','freeCare'].includes(k)&&v===false)).sort(([a],[b])=>a.localeCompare(b)));}
 function eligible(){try{return root.DeepPetInternalPartner313===true&&root.DeepPetShowroomMode===true&&Number(state.dog)===0&&!state.emptyPreview&&!state.dpExternalPublic&&typeof dp301LafaWalkthrough==='function'&&dp301LafaWalkthrough(0)&&root.DeepPetPresentationMode299?.eligible?.(0)===true;}catch{return false;}}
 function load(){if(root.DeepPetStartupData314)return Promise.resolve(root.DeepPetStartupData314);return new Promise((resolve,reject)=>{const s=document.createElement('script');let done=false;const end=(e)=>{if(done)return;done=true;clearTimeout(timer);s.remove();if(e)reject(Error(e));else resolve(root.DeepPetStartupData314);};const timer=setTimeout(()=>end('Offline cache asset timed out'),20000);s.async=true;s.src='assets/js/lafa-startup-data-314.js?v=10.314';s.onload=()=>end();s.onerror=()=>end('Offline cache asset unavailable');document.head.append(s);});}
 async function decode(b64){const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());}
 function restore(x){const v=x.value,m=v.unified,r=m.rest;v.baseline=m.ref;v.linkAudit=m.linkAudit;for(const k of ['heart','breath','cardio','stable','energy','recovery','calm','activityRecovery'])if(m.details[k]&&v[k]?.details)v[k].details=m.details[k];if(v.sleep?.details)v.sleep.details={night:r.night,day:r.day,timeline:r.timeline};if(v.recovery){v.recovery.events=m.details.recovery.events;v.recovery.primary=m.details.recovery.primary;}return x;}
 async function prepare(){if(!eligible()||typeof DecompressionStream!=='function')return {accepted:0,reason:'ineligible'};const C=root.DeepPetMiloAdaptiveScores;if(!C||root.DeepPetUnifiedDeep?.version!=='10.232-audit')return {accepted:0,reason:'engine'};const initial=C.backgroundPlan();if(!initial.jobs.length)return {accepted:0,reason:'existing-cache'};
  const data=await load();try{if(!data||data.engine!=='10.232-audit'||data.end!=='2026-11-28'||data.rows?.length!==30||fingerprint(data.profile)!==fingerprint(initial.profile)||!initial.jobs.every(j=>data.rows.some(x=>x[0]===j.date)))return {accepted:0,reason:'input-mismatch'};
  if(initial.anchor!==null&&initial.anchor!==data.anchor)return {accepted:0,reason:'different-baseline'};
  const wanted=new Set(initial.jobs.map(j=>j.date));let accepted=0,reason=null;
  for(const [date,blob] of data.rows){if(!wanted.has(date))continue;if(!eligible()){reason='profile-changed';break;}const x=restore(await decode(blob));const plan=C.backgroundPlan();if(!plan.jobs.some(j=>j.date===date&&JSON.stringify(j.prior)===JSON.stringify(x.prior))){continue;}if(fingerprint(plan.profile)!==fingerprint(initial.profile)){reason='profile-changed';break;}
   // On a returning browser the exact same anchor may already exist. The engine
   // ignores an anchor dated on/after the historical day, so its replay is safe.
   if(plan.anchor===data.anchor&&data.anchor!==null){if(x.anchorAfter!==null&&x.anchorAfter!==data.anchor){reason='anchor-conflict';break;}x.anchorBefore=plan.anchor;x.anchorAfter=plan.anchor;}
   if(!C.acceptBackground(x,plan.revision)){reason=C.backgroundRejectReason?.()||'cache-rejected';break;}accepted++;await new Promise(r=>setTimeout(r,0));}
  return {accepted,remaining:C.backgroundPlan().jobs.length,reason};
  }finally{delete root.DeepPetStartupData314;}}
 root.DeepPetStartupCache314=Object.freeze({prepare,fingerprint,restore});
})(window);
