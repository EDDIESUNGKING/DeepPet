/* Investor walkthrough: separate, fixed synthetic history. Never authenticate a radio or ingest into real records. */
(function(root){'use strict';
const asOf='2026-11-28',source='synthetic-waveform-lafa';
const add=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const ownerDates=Array.from({length:30},(_,i)=>add(asOf,i-29));
const isBuiltIn=(i=state.dog)=>!state.emptyPreview&&Number.isInteger(Number(i))&&Number(i)>=0&&Number(i)<dogs.length&&!state.dpExternalPublic&&
 ![dogs[Number(i)],state.petOverrides?.[Number(i)]].some(v=>v?.dpOwnerReal||v?.dpFixtureInvalidated||v?.dpFreshPet||v?.freeCare);
// Read each day from the current profile's canonical fixture model. Never
// cycle a few dated snapshots or expose an old profile while a refresh runs.
function ownerDay(d){
 const c=root.DeepPetMiloAdaptiveScores;
 if(!isBuiltIn(0)||!ownerDates.includes(d)||!c?.usesFixture(d))return null;
 return c.peekDay(d)??null;
}
function ownerRows(){return ownerDates.map(date=>{
 const m=ownerDay(date)?.unified;
 return {date,heart:m?.vitals?.hrMedian??null,breath:m?.vitals?.rrMedian??null,rmssd:m?.hrv?.rmssd??null,sdnn:m?.hrv?.sdnn??null,nvgr:m?.hrv?.nvgr??null,activity:m?.motionMinutes??null,sleep:m?.rest?.restHours??null,sleepInterruptions:m?.rest?.all?.interruptions??null,recovery:m?.details?.recovery?.drop??null,food:1220,weight:state.petOverrides?.[0]?.weight??dogs[0].weight,dpSignalInterrupted:!m};
});}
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
root.DeepPetWalkthroughBaseline274=d=>ownerDay(d)?.unified?.ref??null;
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
