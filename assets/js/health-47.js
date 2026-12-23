/* R47. Shared daily health score. Engineering model for the existing wellness
   preview, not a clinical cutoff. Never writes into the unified input records,
   sleep subscores, previous wellness model or the longitudinal age engine. */
(function(root){
'use strict';
const api=root.DP47||(root.DP47={});
const keys=['cardio','sleep','activityRecovery','calm','stable'];
const weights=Object.freeze({cardio:32,sleep:27,activityRecovery:21,calm:11,stable:9});
const finiteScore=n=>Number.isFinite(n)&&n>=0&&n<=100;
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const range=(v,max=100)=>Math.min(max,Math.max(0,v));
const project=vector=>Object.fromEntries(keys.map((k,j)=>[k,vector?.[j]??null]));
function blank(date,reason,parts=project()){
 return {date,score:null,parts,weights,reason,inputs:null,base:null};
}
function combine(parts,date){
 if(!keys.every(k=>finiteScore(parts[k])))return blank(date,'insufficient',parts);
 // Direct linear overlap in the R46 cardio (16% beat stability) and
 // activity/recovery (25% calm) composites is removed before fusion.
 // This is a bounded adjustment, not a claim that the underlying signals
 // are independent. Existing nonlinear penalties remain in those composites.
 const {cardio,sleep,activityRecovery,calm,stable}=parts;
 const heart21=range(25*cardio-4*stable,21*100);
 const recovery3=range(4*activityRecovery-calm,3*100);
 const inputs={cardio:heart21/21,sleep,activityRecovery:recovery3/3,calm,stable};
 // Integer arithmetic for integer input scores. The 21 denominator is
 // shared by both adjusted components. Retain precision until final rounding.
 const numerator=weights.cardio*heart21+weights.activityRecovery*7*recovery3+
                 21*(weights.sleep*sleep+weights.calm*calm+weights.stable*stable);
 const base=numerator/2100;
 // Guard on the five *displayed* scores. Using the residuals for the minimum
 // would allow a better calm or stability result to reduce the final score.
 const weakest=Math.min(...keys.map(k=>parts[k]));
 const limit=weakest<20?59:weakest<40?79:weakest<60?89:100;
 const guarded=(20*numerator-7*Math.max(0,numerator-2100*weakest))/42000;
 return {date,parts,weights,inputs,base,weakest,limit,score:range(Math.round(guarded),limit),reason:null};
}
function selected(){return typeof state==='undefined'?-1:state.dog;}
function demo(i){
 return root.DeepPetShowroomMode===true&&root.DeepPetPresentationMode299?.eligible?.(i)===true&&
        root.DeepPetWalkthrough274?.isBuiltIn?.(i)===true&&
        ![state.petOverrides?.[i],dogs[i]].some(p=>p?.dpFreshPet||p?.freeCare||p?.dpFixtureInvalidated||p?.dpOwnerReal);
}
function asOf(i){
 if(typeof state==='undefined'||typeof iso!=='function')return null;
 if(i===state.dog)return iso(localDate());
 return demo(i)?root.DeepPetWalkthrough274.asOf:iso(new Date());
}
function readable(i){
 if(typeof state==='undefined'||state.emptyPreview||state.dpExternalPublic||!Number.isInteger(i)||i<0||i>=allPets().length)return false;
 return (root.DeepPetPrivacy375?.canShowRing?.(i)??(typeof dp273IsOwner==='function'&&dp273IsOwner(i)))===true;
}
function evaluate(rows,i,date){
 if(rows.length!==1)return blank(date,rows.length?'ambiguous':'no-data');
 const U=root.DeepPetUnifiedDeep,record=rows[0],m=record.unified||record;
 if(!U||m.date!==date||U.periodOwner(record)!==String(i))return blank(date,'identity');
 const source=U.sourceKind(record);
 if(source!=='real'&&(source!=='synthetic'||!demo(i)))return blank(date,'source');
 if(record.integrity?.realEvidenceValid===false||record.requiresReingest===true)return blank(date,'invalid');
 if(m!==record&&record.scores&&Object.keys(record.scores).some(k=>!Object.is(record.scores[k],m.scores?.[k])))return blank(date,'conflict');
 const complete=m.evidence?.complete;
 const parts=project(keys.map(k=>finiteScore(m.scores?.[k])&&complete?.[k]===true?m.scores[k]:null));
 return combine(parts,date);
}
function byDate(i,asof){
 const dates=new Map();
 for(const r of root.DeepPetSignalScoring?.getDaily?.(i)||[]){
  if(!dateOK(r?.date)||r.date>asof)continue;
  if(!dates.has(r.date))dates.set(r.date,[]);
  dates.get(r.date).push(r);
 }
 return dates;
}
function healthHistory(i=selected()){
 if(!readable(i))return [];
 const dates=byDate(i,asOf(i));
 return [...dates.keys()].sort().map(date=>evaluate(dates.get(date),i,date));
}
// The legacy one-number archive contains physiological scores only. These
// five inputs are the public 2026-11-28 bundled sample vectors, extracted from
// assets/ready/<date>/<index>.js after DeepPetUnifiedDeep.enforceLinked,
// plus the LAFA owner sample from DeepPetSignalScoring.getDaily(0).
// They are used only before a gallery pet is opened, for that exact built-in
// profile and date. Never substitute demo data for a measured profile.
const galleryDate='2026-11-28';
const gallery={"0":[78,91,46,81,90],"1":[88,98,48,88,82],"2":[75,75,34,75,84],"3":[32,41,17,37,78],"4":[85,91,41,85,83],"5":[86,98,48,84,95],"6":[85,90,42,82,93],"7":[38,47,21,43,84],"8":[25,22,14,27,86],"9":[86,99,48,84,92],"10":[44,42,22,48,77],"11":[88,100,50,87,91],"12":[80,62,33,71,83],"13":[82,83,40,82,84],"14":[30,49,19,35,88],"15":[89,98,52,88,89],"16":[60,59,29,62,74],"17":[88,57,42,74,83],"18":[88,98,40,87,92],"19":[89,85,41,87,89],"20":[88,91,51,88,92],"21":[63,87,36,66,75],"22":[48,63,28,53,72],"23":[89,75,46,86,91],"24":[90,93,45,90,87],"25":[88,97,43,86,92],"26":[87,100,51,85,97],"27":[37,56,22,44,83],"28":[86,96,48,85,91],"29":[86,92,41,85,92],"30":[89,99,50,87,96]};
const latest=new Map();
function revision(i){
 const bridge=root.DeepPetSignalBridge;
 const rev=bridge?.getRevision?.(i)??bridge?.revisionByPet?.[i]??bridge?.revision??0;
 const overrides=dpScoreProfileOverrides(i);
 if(i===0){for(const [k,v] of Object.entries({age:6,weight:55,dpFixtureInvalidated:false,dpFreshPet:false,dpOwnerReal:false,freeCare:false}))if(overrides[k]===v)delete overrides[k];}
 const snapshots=state.dpDemoDailySnapshots?.[i]||{};
 const days=state.baselineDaysByPet?.[i];
 return {key:JSON.stringify([dpPetId(i),rev,overrides,snapshots,days]),unchanged:days==null&&!Object.keys(overrides).length&&!Object.keys(snapshots).length};
}
function unselectedFixture(i,date){
 const rev=revision(i),cached=latest.get(i);
 if(cached&&cached.key===rev.key&&cached.date===date)return combine({...cached.parts},date);
 const vector=gallery[i];
 if(!rev.unchanged||!vector||date!==galleryDate||dpPetId(i)!=='DP-'+String(210001+i))return blank(date,'unloaded');
 return combine(project(vector),date);
}
function health(i=selected(),date=asOf(i)){
 if(!readable(i))return blank(date,'restricted');
 const cutoff=asOf(i);
 if(!dateOK(date)||date>cutoff)return blank(date,'date');
 if(i!==state.dog&&demo(i)&&date===cutoff)return unselectedFixture(i,date);
 const rows=(root.DeepPetSignalScoring?.getDaily?.(i)||[]).filter(r=>r?.date===date);
 const result=evaluate(rows,i,date);
 if(i===state.dog&&date===cutoff&&rows.length&&demo(i)){
  latest.set(i,{key:revision(i).key,date,parts:{...result.parts}});
 }
 return result;
}
function ringEntry(i,date){
 const r=health(i,date);return {date:r.date,score:r.score};
}
function ringsRefresh(){
 if(typeof state==='undefined'||root.__dpBooting||root.__dp299Switching)return;
 root.DeepPetPresentation298?.syncRings?.();
}
Object.assign(api,{health,healthHistory,ringEntry,ringsRefresh});
})(window);
