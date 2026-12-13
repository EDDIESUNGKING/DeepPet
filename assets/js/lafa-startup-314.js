/* Build-time results of the unchanged LAFA worker. Restricted to the default, explicitly enabled internal fixture. */
(function(root){'use strict';
 const cosmetic=new Set(['name','nameEn','photo','dpPhotoConfirmed','chestCm','neckCm','agePrecision']);
 function fingerprint(p){return JSON.stringify(Object.entries(p||{}).filter(([k,v])=>!cosmetic.has(k)&&!(['dpFreshPet','freeCare'].includes(k)&&v===false)).sort(([a],[b])=>a.localeCompare(b)));}
 function eligible(){try{return root.DeepPetInternalPartner313===true&&root.DeepPetShowroomMode===true&&Number(state.dog)===0&&!state.emptyPreview&&!state.dpExternalPublic&&typeof dp301LafaWalkthrough==='function'&&dp301LafaWalkthrough(0)&&root.DeepPetPresentationMode299?.eligible?.(0)===true;}catch{return false;}}
 function load(){if(root.DeepPetStartupData315)return Promise.resolve(root.DeepPetStartupData315);return new Promise((resolve,reject)=>{const s=document.createElement('script');let done=false;const end=(e)=>{if(done)return;done=true;clearTimeout(timer);s.remove();if(e)reject(Error(e));else resolve(root.DeepPetStartupData315);};const timer=setTimeout(()=>end('Offline cache asset timed out'),(/^https?:$/.test(location.protocol)?120000:20000));s.async=true;s.fetchPriority='high';s.src='assets/js/lafa-startup-data-315.js?v=10.315';s.onload=()=>end();s.onerror=()=>end('Offline cache asset unavailable');document.head.append(s);});}
 async function decode(b64){const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());}
 function restore(x){const v=x.value,m=v.unified,r=m.rest;v.baseline=m.ref;v.linkAudit=m.linkAudit;for(const k of ['heart','breath','cardio','stable','energy','recovery','calm','activityRecovery'])if(m.details[k]&&v[k]?.details)v[k].details=m.details[k];if(v.sleep?.details)v.sleep.details={night:r.night,day:r.day,timeline:r.timeline};if(v.recovery){v.recovery.events=m.details.recovery.events;v.recovery.primary=m.details.recovery.primary;}return x;}
 async function prepare(){if(!eligible()||typeof DecompressionStream!=='function')return {accepted:0,reason:'ineligible'};const C=root.DeepPetMiloAdaptiveScores;if(!C||root.DeepPetUnifiedDeep?.version!=='10.232-audit')return {accepted:0,reason:'engine'};const initial=C.backgroundPlan();if(!initial.jobs.length)return {accepted:0,reason:'existing-cache'};
  const data=await load();try{if(!data||data.format!=='packed-315'||data.engine!=='10.232-audit'||data.end!=='2026-11-28'||data.rows?.length!==30||fingerprint(data.profile)!==fingerprint(initial.profile)||!initial.jobs.every(j=>data.rows.some(x=>x[0]===j.date)))return {accepted:0,reason:'input-mismatch'};
  if(initial.anchor!==null&&initial.anchor!==data.anchor)return {accepted:0,reason:'different-baseline'};
  const wanted=new Map(initial.jobs.map(j=>[j.date,j.prior]));let accepted=0,reason=null,decodeMs=0,acceptMs=0;
  // The job set is fixed during the replay. acceptBackground already checks the
  // current revision, prior dates, profile and source on EACH accepted row.
  for(const [date,blob] of data.rows){if(!wanted.has(date))continue;if(!eligible()){reason='profile-changed';break;}let t=performance.now();const x=await decode(blob);if(x.date!==date||JSON.stringify(wanted.get(date))!==JSON.stringify(x.prior)){reason='date-or-prior-mismatch';break;}x.value=root.DeepPetLafaPersistent256.unpackStartup(x.packed,date);decodeMs+=performance.now()-t;if(!x.value){reason='invalid-packed-cache';break;}delete x.packed;
   let anchor=null;try{anchor=root.localStorage.getItem('dp-initial-anchor-v1:synthetic:0');}catch{}if(anchor===data.anchor&&data.anchor!==null){if(x.anchorAfter!==null&&x.anchorAfter!==data.anchor){reason='anchor-conflict';break;}x.anchorBefore=anchor;x.anchorAfter=anchor;}
   t=performance.now();if(!C.acceptBackground(x,initial.revision)){reason=C.backgroundRejectReason?.()||'cache-rejected';break;}acceptMs+=performance.now()-t;accepted++;
  }
  return {accepted,remaining:C.backgroundPlan().jobs.length,reason,decodeMs,acceptMs};
  }finally{delete root.DeepPetStartupData315;}}
 root.DeepPetStartupCache314=Object.freeze({prepare,fingerprint,restore});
})(window);
