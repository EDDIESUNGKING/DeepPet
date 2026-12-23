/* DeepPet R52. Shared daily wellness index for the five primary readings.
   Product weights and display ceilings are not validated medical thresholds.
   This reducer never creates, removes or grades an emergency event. */
(function(root){
'use strict';
const api=root.DP47||(root.DP47={});
const version='DP52-five-daily-v1';
const weights=Object.freeze({heart:25,breath:25,sleep:20,energy:10,recovery:20});
const keys=Object.freeze(Object.keys(weights));
const fields=Object.freeze([...keys,'calm','hrv','stable']);
const breakdown=Object.freeze([...fields,'quiet','beats']);
const finiteScore=n=>Number.isFinite(n)&&n>=0&&n<=100;
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const select=(names,m)=>Object.fromEntries(names.map(k=>[k,finiteScore(m?.[k])?m[k]:null]));
function blank(date,reason){
 return {version,date,score:null,base:null,limit:null,weights,parts:select(keys),measures:select(breakdown),
  contributions:null,source:null,reason,missing:[...keys]};
}
// Only same-day validated leaf scores may enter here. Never subtract a part
// of a rounded composite, rescale for missing readings or count steps twice.
function combine(values,date,source){
 const measures=select(breakdown,values),parts=select(keys,measures);
 // The two expansions are explanations only. Neither feeds back into the five-item score.
 // Equal starting weights, then move 35% of the gap towards the lower score,
 // matching the existing rest rule. Keep integer arithmetic until the last step.
 const {hrv,stable}=measures;
 measures.beats=hrv===null||stable===null?null:
  Math.round((13*(hrv+stable)+14*Math.min(hrv,stable))/40);
 if(['heart','breath','hrv','quiet'].some(k=>measures[k]===null))measures.calm=null;
 const missing=keys.filter(k=>parts[k]===null);
 if(missing.length)return {...blank(date,'insufficient'),parts,measures,source,missing};
 const terms=keys.map(k=>parts[k]*weights[k]);
 const contributions=Object.fromEntries(keys.map((k,i)=>[k,terms[i]/100]));
 const base=terms.reduce((n,v)=>n+v,0)/100;
 // One ceiling, no second lowest-item subtraction. A red heart or breathing
 // result stays red. Other low primary scores must not yield an all-clear.
 const vital=Math.min(parts.heart,parts.breath);
 const other=Math.min(parts.sleep,parts.energy,parts.recovery);
 const limit=vital<60?59:vital<80?79:other<60?89:100;
 const rounded=Math.round(base);
 return {version,date,score:Math.min(limit,rounded),base,limit,capped:rounded>limit,weights,
    contributions,parts,measures,source,missing,reason:null};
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
// Snapshot used by the expanded rows. Only project qualified readings after
// owner, calendar date, source and integrity checks. No score is derived here.
// Only count qualified intervals whose endpoints are present. An SDK
// aggregate can use beatCount for events rather than successive intervals.
function usableIntervals(h){
 const t=h.beatTimesMs,ok=h.intervalMask;
 if(!Array.isArray(t)||!Array.isArray(ok)||t.length!==ok.length+1)return null;
 let total=0;
 for(let i=0;i<ok.length;i++){
  const gap=t[i+1]-t[i];
  if(ok[i]===true&&Number.isFinite(t[i])&&Number.isFinite(t[i+1])&&gap>=220&&gap<=2200)total++;
 }
 return total>0&&total===h.beatCount?total:null
}
function observations(m,measures){
 const d=m.details||{}, h=m.hrv||{}, ok=k=>finiteScore(measures[k]);
 const positive=x=>Number.isFinite(x)&&x>0?x:null;
 const ms=x=>Number.isFinite(x)&&x>=0?x:null;
 const fraction=d.energy?.quietFraction,minutes=m.motionMinutes;
 return {
  bpm:ok('heart')?positive(d.heart?.medianBpm):null,
  rate:ok('breath')?positive(d.breath?.medianPerMin):null,
  rmssd:ok('hrv')?ms(h.rmssd):null,
  sdnn:ok('hrv')?ms(h.sdnn):null,
  intervalCount:ok('stable')?usableIntervals(h):null,
  duration:ok('stable')?positive(h.minutes):null,
  quiet:ok('quiet')&&Number.isFinite(fraction)&&fraction>=0&&fraction<=1&&
    positive(minutes)&&minutes<=1440.01?Math.round(fraction*minutes):null
 };
}
function evaluate(rows,i,date,withReadings=false){
 if(rows.length!==1)return blank(date,rows.length?'ambiguous':'no-data');
 const U=root.DeepPetUnifiedDeep,record=rows[0],m=record.unified||record;
 if(!U||m.date!==date||U.periodOwner(record)!==String(i))return blank(date,'identity');
 const source=U.sourceKind(record);
 if(source!=='real'&&(source!=='synthetic'||!demo(i)))return blank(date,'source');
 if(record.integrity?.realEvidenceValid===false||m.integrity?.realEvidenceValid===false||record.requiresReingest===true||m.requiresReingest===true)return blank(date,'invalid');
 if(m!==record&&record.scores&&Object.keys(record.scores).some(k=>!Object.is(record.scores[k],m.scores?.[k])))return blank(date,'conflict');
 const complete=m.evidence?.complete;
 const values=Object.fromEntries(fields.map(k=>[k,complete?.[k]===true?m.scores?.[k]:null]));
 // The quiet component is the quality term used by the original daily model.
 // Minutes are an observation only. Never infer a missing component from the total.
 const q=m.details?.calm;
 const sameRecord=q&&['heart','breath','hrv'].every(k=>q[k]==null||q[k]===m.scores?.[k]);
 values.quiet=finiteScore(values.calm)&&sameRecord&&finiteScore(q.quiet)?q.quiet:null;
 const result=combine(values,date,source);
 if(withReadings)result.observations=observations(m,result.measures);
 return result;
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
// Static exhibition records. These are validated individual measures, never
// precomputed health totals. A profile change invalidates its own preview.
const galleryDate='2026-11-28';
const gallery={"0":{"heart":94,"breath":72,"sleep":91,"energy":87,"recovery":18,"calm":81,"hrv":79,"stable":90},"1":{"heart":100,"breath":99,"sleep":98,"energy":85,"recovery":20,"calm":88,"hrv":80,"stable":82},"2":{"heart":76,"breath":73,"sleep":75,"energy":77,"recovery":3,"calm":75,"hrv":78,"stable":84},"3":{"heart":51,"breath":9,"sleep":41,"energy":42,"recovery":0,"calm":37,"hrv":90,"stable":78},"4":{"heart":95,"breath":92,"sleep":91,"energy":88,"recovery":8,"calm":85,"hrv":78,"stable":83},"5":{"heart":100,"breath":100,"sleep":98,"energy":92,"recovery":18,"calm":84,"hrv":72,"stable":95},"6":{"heart":99,"breath":98,"sleep":90,"energy":90,"recovery":9,"calm":82,"hrv":71,"stable":93},"7":{"heart":72,"breath":13,"sleep":47,"energy":51,"recovery":2,"calm":43,"hrv":88,"stable":84},"8":{"heart":20,"breath":6,"sleep":22,"energy":36,"recovery":0,"calm":27,"hrv":90,"stable":86},"9":{"heart":100,"breath":100,"sleep":99,"energy":90,"recovery":19,"calm":84,"hrv":73,"stable":92},"10":{"heart":69,"breath":22,"sleep":42,"energy":53,"recovery":0,"calm":48,"hrv":92,"stable":77},"11":{"heart":99,"breath":100,"sleep":100,"energy":92,"recovery":21,"calm":87,"hrv":78,"stable":91},"12":{"heart":91,"breath":75,"sleep":62,"energy":72,"recovery":4,"calm":71,"hrv":79,"stable":83},"13":{"heart":88,"breath":87,"sleep":83,"energy":87,"recovery":7,"calm":82,"hrv":77,"stable":84},"14":{"heart":40,"breath":10,"sleep":49,"energy":48,"recovery":1,"calm":35,"hrv":85,"stable":88},"15":{"heart":100,"breath":100,"sleep":98,"energy":94,"recovery":23,"calm":88,"hrv":79,"stable":89},"16":{"heart":66,"breath":47,"sleep":59,"energy":67,"recovery":3,"calm":62,"hrv":93,"stable":74},"17":{"heart":99,"breath":98,"sleep":57,"energy":70,"recovery":20,"calm":74,"hrv":79,"stable":83},"18":{"heart":98,"breath":99,"sleep":98,"energy":80,"recovery":8,"calm":87,"hrv":79,"stable":92},"19":{"heart":98,"breath":99,"sleep":85,"energy":90,"recovery":6,"calm":87,"hrv":80,"stable":89},"20":{"heart":93,"breath":96,"sleep":91,"energy":92,"recovery":22,"calm":88,"hrv":82,"stable":92},"21":{"heart":41,"breath":99,"sleep":87,"energy":79,"recovery":9,"calm":66,"hrv":93,"stable":75},"22":{"heart":95,"breath":16,"sleep":63,"energy":62,"recovery":5,"calm":53,"hrv":94,"stable":72},"23":{"heart":99,"breath":99,"sleep":75,"energy":82,"recovery":18,"calm":86,"hrv":79,"stable":91},"24":{"heart":98,"breath":98,"sleep":93,"energy":93,"recovery":10,"calm":90,"hrv":83,"stable":87},"25":{"heart":99,"breath":99,"sleep":97,"energy":88,"recovery":11,"calm":86,"hrv":77,"stable":92},"26":{"heart":100,"breath":100,"sleep":100,"energy":92,"recovery":23,"calm":85,"hrv":74,"stable":97},"27":{"heart":68,"breath":12,"sleep":56,"energy":54,"recovery":2,"calm":44,"hrv":91,"stable":83},"28":{"heart":100,"breath":99,"sleep":96,"energy":92,"recovery":17,"calm":85,"hrv":74,"stable":91},"29":{"heart":99,"breath":97,"sleep":92,"energy":91,"recovery":6,"calm":85,"hrv":75,"stable":92},"30":{"heart":100,"breath":100,"sleep":99,"energy":92,"recovery":20,"calm":87,"hrv":77,"stable":96}};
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
 if(cached&&cached.key===rev.key&&cached.date===date)return combine(cached.measures,date,'synthetic');
 const vector=gallery[i];
 if(!rev.unchanged||!vector||date!==galleryDate||dpPetId(i)!=='DP-'+String(210001+i))return blank(date,'unloaded');
 return combine(vector,date,'synthetic');
}
function health(i=selected(),date=asOf(i),withReadings=false){
 if(!readable(i))return blank(date,'restricted');
 const cutoff=asOf(i);
 if(!dateOK(date)||date>cutoff)return blank(date,'date');
 if(i!==state.dog&&demo(i)&&date===cutoff)return unselectedFixture(i,date);
 const rows=(root.DeepPetSignalScoring?.getDaily?.(i)||[]).filter(r=>r?.date===date);
 const result=evaluate(rows,i,date,withReadings);
 if(i===state.dog&&date===cutoff&&rows.length&&demo(i)){
  if(result.source==='synthetic')latest.set(i,{key:revision(i).key,date,measures:{...result.measures}});
  else latest.delete(i);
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
Object.assign(api,{dailyVersion:version,primaryKeys:keys,health,healthHistory,ringEntry,ringsRefresh});
})(window);
