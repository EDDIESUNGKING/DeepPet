/* V10.206: immutable dated archive projection. Does not synthesize observations
 * when the wall clock advances. Calendar slots, not past scores, roll forward. */
(function(root){'use strict';
 const fields=['rows','signature','models','days','scores','quality','alerts','hrvs','aggregates'];
 const archiveDate='2026-11-25';
 const add=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
 const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&add(d,0)===d;
 const emptyRow=date=>({date,food:null,weight:null,heart:null,breath:null,activity:null,rmssd:null,sdnn:null,nvgr:null,sleep:null,recovery:null,bio:null,sleepInterruptions:null,dpSignalInterrupted:true});
 const scoreKeys=['heart','breath','hrv','stable','cardio','sleep','energy','recovery','calm','activityRecovery','physiol','rhythm'];
 const validScore=v=>v===null||Number.isFinite(v)&&v>=0&&v<=100;
function waveDigest(d){
 const text=JSON.stringify([d.heart,d.breath,d.activity]);const bytes=new TextEncoder().encode(text),n=bytes.length;
 const b=new Uint8Array(Math.ceil((n+9)/64)*64);b.set(bytes);b[n]=128;const dv=new DataView(b.buffer);dv.setUint32(b.length-4,n*8);
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Uint32Array(64),R=(x,k)=>(x>>>k)|(x<<(32-k));
 for(let p=0;p<b.length;p+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(p+i*4);for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10));}let [a,c,d,e,f,g,h,i]=H;for(let k=0;k<64;k++){const t=(i+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[k]+w[k])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;i=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0;}[a,c,d,e,f,g,h,i].forEach((x,j)=>H[j]=(H[j]+x)>>>0);}
 return H.map(x=>x.toString(16).padStart(8,'0')).join('');
}
 // Reject incomplete evidence and malformed inputs before recomputing derivatives.
 // The score engine is unchanged; this gate checks cached summaries, not raw-signal authenticity.
 function validFormula(m){try{const U=root.DeepPetUnifiedDeep;if(!U||m?.linkAudit?.directionalVersion!=='10.232'||m.linkAudit?.homeVersion!=='10.232-audit-r62')return false;
  const before=m.scores,c=m.evidence?.complete,details=m.details,steps=m.linkAudit.steps;
  if(!before||!c||!details||!Array.isArray(steps)||!scoreKeys.every(k=>Object.hasOwn(before,k)&&validScore(before[k])&&typeof c[k]==='boolean'&&(!c[k]||Number.isFinite(before[k]))))return false;
  if(!scoreKeys.filter(k=>!['heart','breath'].includes(k)).every(k=>c[k]||before[k]===null))return false;
  const unique=k=>steps.filter(t=>t?.metric===k).length===1;
  if(!['energy','calm','activityRecovery','physiol','rhythm'].every(unique))return false;
  for(const k of ['heart','breath'])if(!details[k]?.deviation||before[k]!==details[k].deviation.score)return false;
  if(before.recovery!==(details.recovery?.score??null))return false;
  if(c.recovery){const r=details.recovery.primary;if(!r||r.score!==before.recovery||!Array.isArray(r.points)||!r.points.length||!['aligned-second-rate-windows','minute-waveform-endpoints'].includes(r.evidence))return false;}
  if(c.hrv){if(!m.hrvAccepted||!m.hrvVerified||!U.hrvEvidence(m.hrv,m.date).accepted||details.calm?.hrv!==before.hrv)return false;
   // Use the actual production HRV formula when the engine module is loaded.
   const H=root.DeepPetUnifiedHrvMath;if(H){const h=m.hrv,group=H.score(h.rmssd,h.sdnn,1,null,h.bpm??h.nvgr,m.ref),personal=m.ref?.hrvPersonal;if(!Number.isFinite(group)||!personal||!Number.isFinite(personal.weight))return false;const expected=Math.round(Math.max(0,Math.min(100,group*(1-personal.weight*Math.max(0,(personal.drop??0)-.15)))));if(expected!==before.hrv)return false;}
  }
  if(c.stable&&(!c.hrv||!Number.isFinite(m.hrv?.regularity)||Math.round(m.hrv.regularity)!==before.stable))return false;
  const calc=(v,w)=>{if(!v.every(Number.isFinite))return null;const avg=v.reduce((n,x,i)=>n+x*w[i],0)/100;return Math.round(avg-.35*Math.max(0,avg-Math.min(...v)));};
  if(c.calm){const d=details.calm;if(!d||d.heart!==before.heart||d.breath!==before.breath||d.hrv!==before.hrv||calc([before.hrv,before.heart,before.breath,d.quiet],[35,30,20,15])!==before.calm)return false;}
  if(c.energy){const d=details.energy, motion=steps.find(t=>t.metric==='energy')?.inputs?.motion;if(!c.cardio||!c.sleep||!d||![d.intensity,d.rest,d.distributionPenalty,motion].every(Number.isFinite))return false;const expected=Math.round(Math.round((70*d.intensity+30*d.rest)/100)*(1-d.distributionPenalty));if(expected!==motion)return false;}
  if(c.activityRecovery&&(!c.energy||!c.calm||!c.recovery))return false;
  if(c.sleep){const r=m.rest,raw=r?.unrestrictedScore??r?.score;if(!Number.isFinite(raw)||!['all','night','day'].every(k=>r?.[k]?.qualified===true))return false;for(const k of ['all','night','day']){const x=r[k];if(calc([x.durationScore,x.fractionScore,x.continuityScore],[60,30,10])!==x.score)return false;}const weighted=.60*r.all.score+.40*(.60*r.night.score+.40*r.day.score);const excessive=Math.exp(-12*Math.max(0,r.all.restFraction-Math.min(.92,(m.ref.night+m.ref.day)/24+.15))**2);if(Math.round(weighted*excessive)!==raw)return false;}
  const check=JSON.parse(JSON.stringify({scores:before,evidence:m.evidence,rest:m.rest,details,weights:m.weights,linkAudit:m.linkAudit}));U.enforceLinked(check);
  if(!['sleep','energy','activityRecovery','physiol','rhythm'].every(k=>check.scores[k]===before[k]))return false;
  if(c.cardio){const parts=['heart','breath','hrv','stable'];if(!parts.every(k=>c[k]===true&&Number.isFinite(before[k])))return false;let expected=calc(parts.map(k=>before[k]),[32,32,20,16]);const risk=m.evidence.jointRisk;if(!risk||!Number.isFinite(risk.seconds)||!Number.isFinite(risk.dose)||risk.seconds<0||risk.dose<0||risk.dose>risk.seconds||risk.seconds>86400)return false;if(risk.seconds>0)expected=Math.round(expected*(1-.12*(1-Math.exp(-risk.dose/180))));if(expected!==before.cardio)return false;}
  return true;
 }catch{return false;}}
 function validDated(a,pet,asOf){
  if(!dateOK(asOf)||a?.scoreVersion!=='10.232-r62'||a?.pet!==pet||a.asOf!==asOf||!fields.every(k=>Array.isArray(a[k])&&a[k].length===30)||!Array.isArray(a.ref?.priorDates)||!Array.isArray(a.progress?.priorDates))return false;
  return a.rows.every((r,i)=>{const date=add(asOf,i-29),m=a.models[i],s=a.scores[i],d=a.days[i],q=a.quality[i],alerts=a.alerts[i];
   if(r?.date!==date||a.signature[i]?.[0]!==date||typeof q?.valid!=='boolean'||!Array.isArray(alerts))return false;
   // An incomplete or corrupted snapshot must never generate a mixed day's health score.
   if(m===null||s===null||d===null)return m===null&&s===null&&d===null&&!q.valid&&alerts.length===0;
   if(![m,s,d].every(x=>x?.date===date&&x.petId===String(pet))||!q.valid||!m.ref||!m.rest||!m.details||!m.linkAudit||!s.scores||!m.scores)return false;
   const h=a.hrvs[i];if(['rmssd','sdnn','nvgr','regularity','start','end','qualified'].some(k=>(m.hrv?.[k]??null)!==(h?.[k]??null)))return false;
   return [m,s,d].every(x=>root.DeepPetUnifiedDeep?.sourceKind(x)==='synthetic')&&/^[a-f0-9]{64}$/.test(a.aggregates[i]?.waveHash||'')&&validFormula(m)&&scoreKeys.every(k=>Object.hasOwn(s.scores,k)&&Object.hasOwn(m.scores,k)&&validScore(s.scores[k])&&s.scores[k]===m.scores[k]);
  });
 }
 // Enforce agreement between a dated summary and its detailed waveform, not
 // only bounds and identity. Preserve null slots and compare unrounded aggregates.
 const waveKeys=['heart','breath','activity'];
 const validMetric=(v,k)=>v===null||typeof v==='number'&&Number.isFinite(v)&&(k==='activity'?v>=0:v>0)&&v<=({heart:350,breath:120,activity:120})[k];
 const mean=a=>{let n=0,sum=0;for(const v of a)if(Number.isFinite(v)){n++;sum+=v;}return n?sum/n:null;};
 const sameMetric=(a,b)=>a===null||b===null?a===b:Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=0.001;
 function matchesWave(d,a,i){
  if(!a||!Number.isInteger(i)||i<0||i>=30||!a.models?.[i]||d?.pet!==a.pet||d.date!==a.rows?.[i]?.date)return false;
  const g=a.aggregates?.[i];if(!g?.daily||!g?.hourly||!waveKeys.every(k=>Array.isArray(d[k])&&d[k].length===1440&&d[k].every(x=>validMetric(x,k)))||waveDigest(d)!==g.waveHash)return false;
  for(const k of waveKeys){const v=d[k],h=g.hourly[k];if(!Array.isArray(v)||v.length!==1440||!v.every(x=>validMetric(x,k))||!Array.isArray(h)||h.length!==24||!sameMetric(mean(v),g.daily[k]))return false;
   for(let j=0;j<24;j++)if(!sameMetric(mean(v.slice(j*60,j*60+60)),h[j]))return false;
  }
  if(g.activeMinutes!==d.activity.filter(v=>Number.isFinite(v)&&v>=35).length)return false;
  const h=a.hrvs?.[i],w=d.hrv;if(!!h!==!!w)return false;
  if(h)for(const k of ['rmssd','sdnn','nvgr','regularity','start','end'])if(k==='start'||k==='end'?h[k]!==w[k]:!sameMetric(h[k]??null,w[k]??null))return false;
  return true;
 }
 function validArchive(a,pet){return validDated(a,pet,archiveDate);}
 function missingQuality(limits){return {durationMin:null,contactPct:null,motionPct:null,nnIntervals:null,usableFraction:null,limits,reasons:['no_record'],valid:false,points:null,quiet:false,contact:'unknown',observedDayMinutes:0};}
 // No new inputs: the last 14 eligible prior days are unchanged until the
 // 45-day cutoff removes one. Then personalization weight is exactly zero.
 function referenceAt(a,date,groupRef){const old=a.progress;
  if(!old||!Array.isArray(old.priorDates))throw Error('Missing archived baseline');
  const prior=old.priorDates.filter(d=>d<date&&d>=add(date,-45));
  if(prior.length===old.priorDates.length)return old;
  const cal=(old.personalCalibrationDays||[]).filter(x=>prior.includes(x.date));
  return {...groupRef,initialAnchor:old.initialAnchor,priorDates:prior,validPriorDays:prior.length,ready:false,personalCalibrationDays:cal,personalHeartEligibleDays:cal.filter(x=>x.heart?.eligible&&x.heartMedian>=groupRef.hrLow&&x.heartMedian<=groupRef.hrHigh).length,personalBreathEligibleDays:cal.filter(x=>x.breath?.eligible&&x.breathMedian>=groupRef.rrLow&&x.breathMedian<=groupRef.rrHigh).length};
 }
 function projectAvailable(a,pet,asOf,groupRef){if(!validDated(a,pet,a?.asOf)||!dateOK(asOf)||asOf<a.asOf||a.asOf<archiveDate)throw Error('Invalid dated archive');if(asOf===a.asOf)return a;
  const byDate=new Map(a.rows.map((r,i)=>[r.date,i])),out={...a,asOf,archiveAsOf:a.asOf,ref:referenceAt(a,asOf,groupRef),progress:referenceAt(a,add(asOf,1),groupRef)};
  for(const k of fields)out[k]=[];
  const limits=a.quality.find(q=>q?.limits)?.limits;
  for(let j=0;j<30;j++){const date=add(asOf,j-29),i=byDate.get(date);if(i!==undefined){for(const k of fields)out[k].push(a[k][i]);continue;}
   out.rows.push(emptyRow(date));out.signature.push([date,null,null,null,null,null,false]);out.quality.push(missingQuality(limits));out.alerts.push([]);for(const k of ['models','days','scores','hrvs','aggregates'])out[k].push(null);
  }
  return out;
 }
 function project(a,pet,asOf,groupRef){if(!validArchive(a,pet))throw Error('Invalid dated archive');return projectAvailable(a,pet,asOf,groupRef);}
 // Investor-only replay of a complete, internally consistent source day.
 // The original dated archive remains immutable; new dates are stable on reload.
 function rollPreview(a,pet,asOf,groupRef){
  // Historical archive can be read exactly; new days must come from the wave worker.
  return project(a,pet,asOf,groupRef);
 }

 const api=Object.freeze({archiveDate,add,waveDigest,validFormula,validArchive,validDated,matchesWave,project,projectAvailable,referenceAt,rollPreview});root.DeepPetDatedSummary=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
