/* V10.258: isolated deterministic demo computation; no actual measurements. */
const window=globalThis,root=globalThis;const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
window.DeepPetUnifiedHrvMath=Object.freeze({
 metrics(times,options={}){if(!Array.isArray(times)||times.length<40)return null;
  if(!times.every(Number.isFinite)||times.some((x,i)=>i&&x<=times[i-1]))return null;
  const intervals=times.slice(1).map((x,i)=>x-times[i]);
  const ok=intervals.map((v,i)=>v>=220&&v<=2200&&(!options.mask||options.mask[i]===true));
  const nn=intervals.filter((_,i)=>ok[i]);
  if(nn.length<39||(!options.fragmentedEstimate&&nn.length/intervals.length<(options.estimate===true?.25:.90)))return null;
  const mean=nn.reduce((a,b)=>a+b,0)/nn.length;
  const sdnn=Math.sqrt(nn.reduce((a,b)=>a+(b-mean)**2,0)/(nn.length-1));
  const diff=intervals.slice(1).flatMap((x,i)=>ok[i]&&ok[i+1]?[x-intervals[i]]:[]);
  if(diff.length<38)return null;
  const rmssd=Math.sqrt(diff.reduce((a,b)=>a+b*b,0)/diff.length);
  const coverage=nn.reduce((a,b)=>a+b,0)/(times.at(-1)-times[0]);
  // Rhythm index is the mean bounded local timing consistency,
  // not an exponential double penalty or a binary saturation threshold.
  // Smooth rate changes cancel in the local second difference; no assumptions
  // that high HRV itself is pathological. 20 Hz timing resolution is explicit.
  const residual=intervals.slice(1,-1).flatMap((v,i)=>{if(!(ok[i]&&ok[i+1]&&ok[i+2]))return [];const local=(intervals[i]+v+intervals[i+2])/3,delta=Math.abs(v-(intervals[i]+intervals[i+2])/2);return [{delta,local,abrupt:delta>Math.max(75,.16*local)}];});
  const irregular=residual.filter(v=>v.abrupt).length/Math.max(1,residual.length);
  const rhythmLoss=residual.length?residual.reduce((sum,x)=>sum+Math.min(1,x.delta/(3*Math.max(75,.16*x.local))),0)/residual.length:null;
  const rawRegularity=rhythmLoss===null?null:Math.round(100*(1-rhythmLoss));
  // A respiration correction is admitted only with synchronous, validated phase
  // evidence. Fit on alternating respiratory cycles and independently test on
  // the other cycles. Preserve actual RMSSD/SDNN and unadjusted rhythm index.
  const rsa=this.respiratoryCoupling(times,ok,options.respiratoryPeaksMs);
  const regularity=rsa?.supported&&Number.isFinite(rawRegularity)?Math.max(rawRegularity,rsa.residualRegularity):rawRegularity;
  return {rmssd,sdnn,beatCount:nn.length,pairCount:diff.length,coverage,intervalFraction:nn.length/intervals.length,regularity,rawRegularity,respiratoryCoupling:rsa,rhythmTriplets:residual.length,irregularFraction:irregular,rhythmLoss,bpm:60000/mean};
 },
 respiratoryCoupling(times,ok,resp){
  if(!Array.isArray(resp)||resp.length<20||resp.some((v,i)=>!Number.isFinite(v)||(i&&v<=resp[i-1])))return null;
  const rows=[],intervals=times.slice(1).map((x,i)=>x-times[i]);let j=0;
  for(let i=0;i<intervals.length;i++){const t=(times[i]+times[i+1])/2;while(j+1<resp.length&&resp[j+1]<=t)j++;if(!ok[i]||j+1>=resp.length||t<resp[j])continue;const period=resp[j+1]-resp[j];if(period<500||period>12000)continue;const phase=2*Math.PI*(t-resp[j])/period;rows.push({i,j,s:Math.sin(phase),c:Math.cos(phase),v:intervals[i]});}
  if(rows.length<100||rows.length<.75*ok.filter(Boolean).length||new Set(rows.map(x=>x.j)).size<20)return null;
  function fit(a){const m=a.reduce((z,x)=>z+x.v,0)/a.length,sm=a.reduce((z,x)=>z+x.s,0)/a.length,cm=a.reduce((z,x)=>z+x.c,0)/a.length;let ss=0,cc=0,sc=0,sv=0,cv=0;for(const x of a){const u=x.s-sm,w=x.c-cm,v=x.v-m;ss+=u*u;cc+=w*w;sc+=u*w;sv+=u*v;cv+=w*v;}const den=ss*cc-sc*sc;if(den<1e-6)return null;const b=(sv*cc-cv*sc)/den,c=(cv*ss-sv*sc)/den;return {b,c,a:m-b*sm-c*cm,mean:m};}
  const even=rows.filter(x=>x.j%2===0),odd=rows.filter(x=>x.j%2===1);if(Math.min(even.length,odd.length)<40)return null;
  const f=fit(even),g=fit(odd);if(!f||!g)return null;const gain=(a,m)=>{let raw=0,err=0;for(const x of a){raw+=(x.v-m.mean)**2;err+=(x.v-m.a-m.b*x.s-m.c*x.c)**2;}return raw>0?1-err/raw:0;};
  const g1=gain(odd,f),g2=gain(even,g),mag=Math.hypot(f.b,f.c),mag2=Math.hypot(g.b,g.c),cos=(f.b*g.b+f.c*g.c)/Math.max(1,mag*mag2);const supported=g1>=.35&&g2>=.35&&cos>=.85&&mag/f.mean<=.45&&mag2/g.mean<=.45;
  if(!supported)return {supported:false,gain:Math.min(g1,g2),phaseAgreement:cos};
  const h=fit(rows),by=new Map(rows.map(x=>[x.i,x.v-h.b*x.s-h.c*x.c]));let loss=0,n=0;for(let i=1;i<intervals.length-1;i++){if(!by.has(i-1)||!by.has(i)||!by.has(i+1))continue;const l=by.get(i-1),v=by.get(i),r=by.get(i+1),local=(intervals[i-1]+intervals[i]+intervals[i+1])/3;loss+=Math.min(1,Math.abs(v-(l+r)/2)/(3*Math.max(75,.16*local)));n++;}
  if(n<50)return null;return {supported:true,gain:Math.min(g1,g2),phaseAgreement:cos,residualRegularity:Math.round(100*(1-loss/n)),cycles:new Set(rows.map(x=>x.j)).size};
 },
 components(rmssd,sdnn,bpm,reference=null){if(![rmssd,sdnn,bpm].every(Number.isFinite)||rmssd<0||sdnn<0||bpm<60000/2200||bpm>60000/220||rmssd>1980||sdnn>1010||rmssd>2.1*sdnn+1)return null;
  const nn=60000/bpm;
  // Engineering reference envelope, NOT a veterinary normal range.
  // Rate-normalised variability rises with moderate variation, but extreme variation is not automatically better.
  // Smooth upper taper starts at broad ratios; no rhythm or signal-quality double penalty.
  const index=(ratio,scale,upper)=>100*(1-Math.exp(-ratio/scale))*Math.exp(-.5*(Math.max(0,Math.log(ratio/upper))/Math.log(2))**2);
  const r=rmssd/nn,d=sdnn/nn,f=Number.isFinite(reference?.hrvScale)?Math.max(.90,Math.min(1,reference.hrvScale)):1;return {rmssdRatio:r,sdnnRatio:d,ageScale:f,rmssdIndex:index(r,.055*f,.25),sdnnIndex:index(d,.073*f,.20)};
 },
 score(rmssd,sdnn,confidence=1,regularity=null,bpm,reference=null){const x=this.components(rmssd,sdnn,bpm,reference);return x?Math.round(Math.min(100,.6*x.rmssdIndex+.4*x.sdnnIndex)):null;},
 policy:'Newest usable endpoint, 60/30/10/5, then backtrack; masked NN gaps excluded; measurement quality never scales health score.'
});
// Dedicated synthetic LAFA worker only; never consumes owner telemetry.
window.DeepPetPresentationMode299=Object.freeze({eligible:p=>p===undefined||Number(p)===0});
importScripts('hrv-window-policy.js','raw-wave-engine.js','unified-deep-score-349.js?v=379r62ui-4a9a6075e543','lafa-wave-23.js');
const finite=Number.isFinite,score=n=>finite(n)?Math.round(Math.max(0,Math.min(100,n))):null,sampleGood=r=>finite(r.hr)&&r.hr>0&&finite(r.rr)&&r.rr>0;
const dp143HRVCache=new WeakMap(),dpCaptureInputs=new WeakMap();let eligible=new Set();function dp143Capture(pet,date){return pet===0&&eligible.has(date)?DeepPetLafaWave23.capture(date):null;}
function dp143HrvFromCapture(d,date){if(!d)return null;const H=window.DeepPetUnifiedHrvMath;if(!H)return null;if(dp143HRVCache.has(d))return dp143HRVCache.get(d);
 const chosen=d.hrvWindow; // Preserve the same interval-quality mask used in raw waveform measurement.
 if(!chosen){dp143HRVCache.set(d,null);return null;}
 const {m,selected,n}=chosen,grade=H.score(m.rmssd,m.sdnn,1,m.regularity,m.bpm),fmt=t=>date+'T'+new Date(t).toISOString().slice(11,19);
 const result={rmssd:m.rmssd,sdnn:m.sdnn,nvgr:m.bpm,coverage:m.coverage,intervalFraction:m.intervalFraction,regularity:m.regularity,rawRegularity:m.rawRegularity,respiratoryCoupling:m.respiratoryCoupling,confidence:1,qualified:true,minutes:n,windowMinutes:n,durationSec:n*60,beatCount:m.beatCount,beatTimesMs:selected,intervalMask:chosen.mask,validMinutes:chosen.validMinutes,excludedMinutes:chosen.excludedMinutes,segmented:chosen.segmented,source:'decoded-20hz-sparse-samples',provenance:'decoded-20hz-samples',score:grade,longTrendWindowMinutes:n,longTrendRmssd:m.rmssd,longTrendSdnn:m.sdnn,longTrendBeatCount:m.beatCount,historicalDate:date,start:fmt(selected[0]),end:fmt(selected.at(-1)),clockEndVerified:false};dp143HRVCache.set(d,result);return result;}

function dpScoreCaptureDay(pet,date,dates,profile){
 const U=window.DeepPetUnifiedDeep,inputs=new Map(),get=d=>{if(!inputs.has(d)){const c=dp143Capture(pet,d);if(c&&!dpCaptureInputs.has(c))dpCaptureInputs.set(c,U.fromSeries(d,c));inputs.set(d,c?dpCaptureInputs.get(c):U.fromSeries(d,{}));}return inputs.get(d);};
 const getHrv=d=>dp143HrvFromCapture(dp143Capture(pet,d),d);
 const model=U.scoreDay({date,profile,get,priorDates:dates,hrv:getHrv(date),getHrv,anchorKey:"synthetic:"+pet});model.petId=String(pet);return model;
}
window.DeepPetRawGallery143={hrvFromCapture:dp143HrvFromCapture,scoreDay:dpScoreCaptureDay};
function observed(rowsInput){
 const r=rowsInput.filter(x=>finite(x.hr)&&x.hr>0&&finite(x.rr)&&x.rr>0).slice().sort((a,b)=>a.ts.localeCompare(b.ts));
 if(!r.length)return null;
 // B0 one-second packets and A2 historical
 // readings cover a two-minute interval. Their capture times sometimes
 // overlap. Calculate time UNION rather than sum overlapping durations.
 const intervals=r.flatMap(x=>{const t=Date.parse(x.ts+'+08:00'),end=Date.parse(x.ts.slice(0,10)+'T00:00:00+08:00')+86400000;if(!finite(t)||!finite(end)||!finite(x.seconds)||x.seconds<=0)return [];if(Array.isArray(x.secondOffsets)){const startSecond=new Date(t).getUTCSeconds(),offsets=[...new Set(x.secondOffsets)];if(offsets.length!==Math.floor(x.seconds)||offsets.some(k=>!Number.isInteger(k)||k<startSecond||k>=60))return [];return offsets.map(k=>({a:t+(k-startSecond)*1000,b:Math.min(end,t+(k-startSecond+1)*1000)}));}return [{a:t,b:Math.min(end,t+Math.max(0,Math.min(120,x.seconds))*1000)}];})
  .filter(x=>Number.isFinite(x.a)&&Number.isFinite(x.b)&&x.b>x.a).sort((x,y)=>x.a-y.a);
 const merged=[];
 for(const v of intervals){const p=merged.at(-1);if(p&&v.a<=p.b){p.b=Math.max(p.b,v.b);}else merged.push({...v});}
 const total=merged.reduce((sum,x)=>sum+(x.b-x.a),0)/60000;
 const fmt=t=>new Date(t+8*3600000).toISOString().slice(0,19);
 return {start:merged.length?fmt(merged[0].a):null,end:merged.length?fmt(merged.at(-1).b):null,
  segments:merged.map(x=>({start:fmt(x.a),end:fmt(x.b),observedMin:(x.b-x.a)/60000})),
  sampleCount:r.length,observedMin:total,source:[...new Set(r.map(x=>x.source))],overlapDeduplicated:true};
}
// Only within a single immutable fixture day: never share statistics between jobs.
let dayCoverage=null;
function cachedObserved(records){if(!dayCoverage)return observed(records);if(!dayCoverage.has(records))dayCoverage.set(records,observed(records));return dayCoverage.get(records);}
function pack(value,records,method,level='initial',extra={}){return {score:score(value),coverage:cachedObserved(records),method,level,...extra};}
function fixtureView259(date,rows,capture,model){
 const heart=rows.map(r=>r.hr),breath=rows.map(r=>r.rr),activity=rows.map(r=>r.motion),pairs=[];
 for(let i=1;i<1440;i++)if(Number.isFinite(activity[i])&&Number.isFinite(activity[i-1])&&activity[i]>=0&&activity[i-1]>=0&&activity[i]<24&&activity[i-1]<24&&Number.isFinite(heart[i])&&Number.isFinite(heart[i-1])&&heart[i]>0&&heart[i-1]>0)pairs.push(Math.abs(heart[i]-heart[i-1]));
 return {version:259,date,heart,breath,activity,motion:capture.activity.filter(v=>v>=45).length/1440,quiet:pairs.length>=35?pairs.reduce((s,v)=>s+v,0)/pairs.length:null,alerts:root.DeepPetUnifiedDeep.waveformAlerts(date,rows,model.ref).sort((a,b)=>a.minute-b.minute||(a.second??0)-(b.second??0))};
}
function buildDayValue(d,synthetic,get,model,selectedHrv,q,inferred,estimate){
 model.petId="0";model.dataProvenance=synthetic?root.DeepPetLafaWave23.source:"owner-A2-B0-SDK";
 const a=get(d),valid=a.filter(sampleGood),motion=valid.filter(x=>finite(x.motion)&&x.motion>=0&&x.motion<119&&x.motionSeconds>0).map(x=>({...x,seconds:x.motionSeconds,...(Array.isArray(x.validOffsets)?{secondOffsets:x.validOffsets}:{})})),quiet=motion.filter(x=>x.motion<=25),r=model.rest;
 const v={date:d,dataProvenance:model.dataProvenance,unified:model,baseline:model.ref,linkAudit:model.linkAudit,vitals:{...model.vitals,coverageMin:model.observedMinutes,latestWindowMin:cachedObserved(quiet)?.observedMin||0},evidence:cachedObserved(valid),night:cachedObserved(r.timeline),activity:cachedObserved(motion)};
 for(const key of ['heart','breath','cardio','stable','sleep','energy','recovery','calm','activityRecovery','hrv']){
  const records=['heart','breath','cardio','calm'].includes(key)?quiet:['energy','activityRecovery','recovery'].includes(key)?motion:[];
  v[key]=pack(model.scores[key],records,'V10.199 shared three-channel model','shared-observation',{details:model.details[key]||{},notFull:key==='sleep'?r.partial:!model.weights[key]?.complete});
  if(model.weights[key])Object.assign(v[key],model.weights[key],{score:model.scores[key],notFull:!model.weights[key].complete});if(model.evidence?.complete&&key in model.evidence.complete)v[key].notFull=!model.evidence.complete[key];
 }
 v.sleep={...v.sleep,level:'rest-estimate-24h',nightHours:r.night.hours,dayHours:r.day.hours,quietHours24:r.restHours,nightScore:r.night.score,dayScore:r.day.score,partialNight:r.partial,nightInterruptions:r.all.interruptions,details:{night:r.night,day:r.day,timeline:r.timeline},coverage:cachedObserved(r.timeline)};
 const selected=selectedHrv,coverage=selected?{start:selected.start,end:selected.end,observedMin:selected.validMinutes??selected.minutes,nominalMin:selected.minutes,segmented:!!selected.segmented,segments:selected.segmented?[]:[{start:selected.start,end:selected.end,observedMin:selected.minutes}]}:null;
 v.hrv={...(synthetic?{mode:'historical',lastRecordedAt:selected?.end,nvgr:selected?.nvgr,source:root.DeepPetLafaWave23.source}:selected===q&&q?{measurementDate:d,mode:'historical',lastRecordedAt:q.end,source:q.source,nvgr:q.nvgr,regularity:q.regularity}:v.hrv),score:model.scores.hrv,researchIndex:model.candidateHrvScore??(!synthetic&&inferred?.qualified!==true&&finite(estimate?.researchScore)?estimate.researchScore:null),level:synthetic?'synthetic-waveform-derived':selected===q&&q?'hrv-engineering-index':inferred?'bcg-prototype-estimate':'no-data',unverified:!model.hrvVerified,estimateIncluded:model.estimatedHrv,minutes:model.hrv?.minutes,rmssd:model.hrv?.rmssd??null,sdnn:model.hrv?.sdnn??null,coverage};
 const ev=model.details.recovery.events;v.recovery={...v.recovery,events:ev,primary:model.details.recovery.primary,medianDropBpm:model.details.recovery.drop,maxDropBpm:ev.length?Math.max(...ev.map(e=>e.drop)):null,recoveryDown:ev.filter(e=>e.drop>0).length,exerciseConfirmed:false,rawCandidateIndex:model.scores.recovery};
 v.stable={...v.stable,trueBeatBased:finite(model.scores.stable),estimateIncluded:model.estimatedHrv,coverage:model.hrvAccepted?coverage:null};
 if(synthetic)v.fixtureView=fixtureView259(d,a,root.DeepPetLafaWave23.capture(d),model);
 return v;
}

onmessage=e=>{try{const plan=e.data;if(!Array.isArray(plan.jobs)||plan.jobs.length>45||!Array.isArray(plan.eligible))throw Error('Invalid job');eligible=new Set(plan.eligible);store.clear();const key='dp-initial-anchor-v62:synthetic:0';if(typeof plan.anchor==='string')store.set(key,plan.anchor);for(const {date,prior} of plan.jobs){if(!eligible.has(date)||prior.some(d=>d>=date||!eligible.has(d)))throw Error('Invalid fixture date');const anchorBefore=store.get(key)??null;const model=dpScoreCaptureDay(0,date,prior,plan.profile),anchorAfter=store.get(key)??null;const get=d=>DeepPetUnifiedDeep.fromSeries(d,dp143Capture(0,d)||{});let value;dayCoverage=new Map();try{value=buildDayValue(date,true,get,model,DeepPetLafaWave23.hrv(date),null,null,null);}finally{dayCoverage=null;}postMessage({type:'day',date,prior,anchorBefore,anchorAfter,value});}postMessage({type:'done'});}catch(e){postMessage({type:'error',message:String(e?.stack||e)});}};
