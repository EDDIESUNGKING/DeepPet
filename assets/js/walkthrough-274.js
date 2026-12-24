/* Investor walkthrough: separate, fixed synthetic history. Never authenticate a radio or ingest into real records. */
(function(root){'use strict';
const asOf='2026-11-28',source='synthetic-waveform-lafa';
const add=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const ownerDates=Array.from({length:30},(_,i)=>add(asOf,i-29));
const templates=root.DeepPetWalkthroughOwnerData274,keys=Object.keys(templates),cache=new Map();let rowsCache;
const isBuiltIn=(i=state.dog)=>!state.emptyPreview&&Number.isInteger(Number(i))&&Number(i)>=0&&Number(i)<dogs.length&&!state.dpExternalPublic&&
 ![dogs[Number(i)],state.petOverrides?.[Number(i)]].some(v=>v?.dpOwnerReal||v?.dpFixtureInvalidated||v?.dpFreshPet||v?.freeCare);
function shiftDates(x,delta){if(typeof x==='string')return x.replace(/\b20\d\d-\d\d-\d\d(?!\d)/g,s=>add(s,delta));if(Array.isArray(x))return x.map(v=>shiftDates(v,delta));if(x&&typeof x==='object'){const y={};for(const [k,v] of Object.entries(x))y[k]=shiftDates(v,delta);return y;}return x;}
function ownerDay(d){const i=ownerDates.indexOf(d);if(i<0)return null;if(cache.has(d))return cache.get(d);const key=keys[i%keys.length],e=templates[key],delta=Math.round((Date.parse(d+'T12:00:00Z')-Date.parse(key+'T12:00:00Z'))/86400000);const m=shiftDates(JSON.parse(e.model),delta);for(const row of m.rest.timeline)for(const k of ['validOffsets','secondOffsets'])if(Number.isInteger(row[k]))row[k]=e.offsets[row[k]].slice();m.dataProvenance=source;const ref={model:m,ref:m.ref,audit:m.linkAudit,timeline:m.rest.timeline,night:m.rest.night,day:m.rest.day,events:m.details.recovery.events,primary:m.details.recovery.primary};for(const [k,v] of Object.entries(m.details))ref['detail:'+k]=v;const a=shiftDates(JSON.parse(e.adapter),delta);function resolve(x){if(!x||typeof x!=='object')return x;if(x.__dp258Ref)return ref[x.__dp258Ref];if(Array.isArray(x))return x.map(resolve);for(const k in x)x[k]=resolve(x[k]);return x;}const v=resolve(a);v.unified=m;v.baseline=m.ref;v.linkAudit=m.linkAudit;cache.set(d,v);return v;}
function ownerRows(){if(rowsCache)return rowsCache;rowsCache=ownerDates.map(date=>{const m=ownerDay(date).unified;return {date,heart:m.vitals.hrMedian,breath:m.vitals.rrMedian,rmssd:m.hrv.rmssd,sdnn:m.hrv.sdnn,nvgr:m.hrv.nvgr,activity:m.motionMinutes,sleep:m.rest.restHours,sleepInterruptions:m.rest.all.interruptions,recovery:m.details.recovery.drop,food:1220,weight:55,dpSignalInterrupted:false};});return rowsCache;}
root.DeepPetWalkthrough274=Object.freeze({asOf,ownerDates,ownerDay,ownerRows,isBuiltIn});
// Walkthrough data is frozen as of the common archive date. New profiles retain real calendar and empty records.
// Mark only the bundled LAFA profile as a walkthrough persona; leave New Pet and real sessions untouched.

const real=dpUsesRealMeasurements;
dpUsesRealMeasurements=function(i=state.dog){
 const selected=Number(i)===Number(state.dog);
 const ids=[state.devicesByPet?.[String(i)]?.connectedId,selected&&state.connectedId];
 if(ids.some(id=>id&&!/^DP-VIRTUAL-/.test(id)))return true;
 return isBuiltIn(i)?false:real(i);
};
const L=(a,b,c,d)=>({zht:a,zh:b,en:c,ko:d})[state.lang]||c;
// Keep a synthetic 4G pairing in the walkthrough state only. The radio authentication map is never populated.
const demoDevice='DP-VIRTUAL-4G-000';
function ownerDevice(){if(!isBuiltIn(0)||Number(state.dog)!==0)return;state.devicesByPet??={};
 const saved=state.devicesByPet[0];
 if(saved?.dp298OptOut===true||saved?.connectedId||state.connectedId)return;
 state.devicesByPet[0]={connected:true,deviceType:'4g',connectedName:'DeepPet 4G + GPS',connectedId:demoDevice,gpsEnabled:true,geofenceEnabled:true,dpPresentationOnly:true};Object.assign(state,{connected:true,deviceType:'4g',connectedName:'DeepPet 4G + GPS',connectedId:demoDevice,gpsEnabled:true,geofenceEnabled:true,gpsDeviceOwner:0});state.geoFencesByPet??={};state.geoFencesByPet[0]??=DEFAULT_GEO_FENCE.map(x=>[...x]);state.geoPositionsByPet??={};state.geoPositionsByPet[0]??={point:[179,124],time:Date.parse(asOf+'T09:30:00'),sample:'inside',source:'walkthrough'};}
const remember=dpRememberDevice,loadDevice=dpLoadDevice;
dpRememberDevice=function(){if(state.connectedId===demoDevice){dpLiveConnectedIds.delete(String(state.dog));return;}return remember.apply(this,arguments);};
dpLoadDevice=function(i){loadDevice.apply(this,arguments);if(Number(i)===0&&!state.emptyPreview)ownerDevice();};
if(Number(state.dog)===0&&!state.emptyPreview)ownerDevice();

// Remove only known redundant caption nodes. Never delete general-purpose detail controls or user records.
const baseCache=new Map();
function ownerBaseline(d){if(baseCache.has(d))return baseCache.get(d);const U=root.DeepPetUnifiedDeep,profile=dogs[0],get=date=>ownerDay(date)?.unified.rest.timeline||[];const out=U.reference(profile,d,get,ownerDates,null);baseCache.set(d,out);return out;}
root.DeepPetWalkthroughBaseline274=ownerBaseline;
const captions='[data-dp-investor-disclosure],[data-lafa-source],.hm-source,.dp1017-explain,.dp223-provenance,.dp235-missing-recovery,.dp1139-readings-warning,.dp928-model-foot>span,.dp909-source-info,.dp267-motion-note';
const pattern=/^(?:including|includes|estimate from|built-in records?|illustrative data?|non-measured data|illustrative data|presentation waveforms|record window|not measured|not an actual exam|pet portrait|not a live measurement|non-measured trend|synthetic waveform estimate|last 30 days: 0 measured|內建紀錄|内建记录|示意數據|示意数据|非裝置量測|非设备测量|示意數據|示意数据|期間含展示|예시 데이터|내장 기록)(?:\b|\s|[·：:。；；]|$)/i;
function clean(){document.body.classList.toggle('dp274-in-walkthrough',isBuiltIn());if(!isBuiltIn())return;for(const e of document.querySelectorAll(captions))e.hidden=true;for(const e of document.querySelectorAll('#app small,#app p,#app .dp-observation-note,#overlay-root small,#overlay-root p')){if(e.children.length||e.closest('[data-user-text],.pet-name,.hero-name,.chat-bubble,.dp70-note-entry,.hm-metric'))continue;const s=e.textContent.trim();if(s.length<180&&pattern.test(s)&&!e.hidden)e.hidden=true;}for(const e of document.querySelectorAll('#app details,#overlay-root details')){const s=e.querySelector(':scope>summary')?.textContent||'';if(/how .*score.*calculated|評分依據|评分依据|점수 산출 근거/i.test(s))e.hidden=true;}}
// R8: shared presentation renderer owns ring and battery UI. No second writer.
function badges(){root.DeepPetPresentation298?.syncRings?.();}
function battery(){root.DeepPetPresentation298?.syncBattery?.();}
let queued=false;function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{clean();badges();battery();}catch(e){console.warn('Walkthrough view',e);}});}
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,characterData:true});queue();
// No extra blocking entry screen. This archive remains a separate product walkthrough.
})(window);
