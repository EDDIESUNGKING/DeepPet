/* R62. Six qualified readings, one dated score for each pet.
   Product weights and display ceilings are not validated medical thresholds.
   This reducer never creates, removes or grades an emergency event. */
(function(root){
'use strict';
const api=root.DP47||(root.DP47={});
const version='DP62-six-adaptive-v1';
// Direct weights on the six displayed scores. Energy draws on correlated
// observations, including HRV. Do not add any legacy group or unscored proxy.
const startingWeights=Object.freeze({heart:25,breath:25,sleep:15,energy:10,hrv:10,recovery:15});
const keys=Object.freeze(Object.keys(startingWeights));
const sections=Object.freeze({heart:0,breath:0,sleep:1,energy:2,hrv:0,recovery:2});
const primaryKeys=keys;
const fields=Object.freeze([...primaryKeys,'calm','stable']);
const finiteScore=n=>Number.isFinite(n)&&n>=0&&n<=100;
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const select=(names,m)=>Object.fromEntries(names.map(k=>[k,finiteScore(m?.[k])?m[k]:null]));
function blank(date,reason){
 return {version,date,score:null,base:null,limit:null,weights:startingWeights,personalized:false,parts:select(keys),measures:select(fields),
  contributions:null,source:null,reason,missing:[...keys]};
}
// Only same-day qualified scores may enter here. Never subtract a part
// of a rounded composite, rescale for missing readings or count steps twice.
// R62. Engineering policy for wellness, pending prospective validation.
// A date may use only its own qualified, previous 14 days. The engine
// estimates each reference separately. Never make a low result weigh less
// by using today's value or today's missing fields to select the weights.
function policy(ref,date){
 const base={weights:startingWeights,personalized:false};
 const dates=ref?.priorDates, support=ref?.personalSupport;
 if(!ref?.ready||ref.validPriorDays!==14||!Array.isArray(dates)||dates.length!==14||
    new Set(dates).size!==14||dates.some(d=>!dateOK(d)||d>=date||Date.parse(date)-Date.parse(d)>45*86400000)||
    !keys.every(k=>Number.isFinite(support?.[k])&&support[k]>=0&&support[k]<=1)||
    !(support.heart>0&&support.breath>0))return base;
 // Limit the effect of data availability on each raw coefficient to 12%.
 // For vital signs, give up to 4% more when the stable center differs
 // from the size / age prior. Retain the existing short-muzzle review
 // flag as a small increase in breathing priority, never a higher limit.
 const shift=(center,group)=>Number.isFinite(center)&&Number.isFinite(group)&&group>0?
    Math.min(1,Math.abs(center/group-1)):0;
 const adjustment={heart:.04*shift(ref.hr,ref.groupHr),
   breath:.04*shift(ref.rr,ref.groupRr)+(ref.breed?.respiratoryAttention===true?.04:0)};
 const raw=keys.map(k=>startingWeights[k]*(1+(.12+(adjustment[k]||0))*support[k]));
 const sum=raw.reduce((a,b)=>a+b,0);
 // Apportion 10,000 basis points exactly. Ties follow displayed order.
 const exact=raw.map(x=>x*10000/sum),units=exact.map(Math.floor);
 const rank=keys.map((_,i)=>i).sort((a,b)=>(exact[b]-units[b])-(exact[a]-units[a])||a-b);
 const left=10000-units.reduce((a,b)=>a+b,0);
 for(let i=0;i<left;i++)units[rank[i]]++;
 return {weights:Object.freeze(Object.fromEntries(keys.map((k,i)=>[k,units[i]/100]))),personalized:true};
}
function combine(values,date,source,ref){
 const {weights,personalized}=policy(ref,date);
 const measures=select(fields,values),parts=select(keys,measures);
 const missing=keys.filter(k=>parts[k]===null);
 if(missing.length)return {...blank(date,'insufficient'),weights,personalized,parts,measures,source,missing};
 const terms=keys.map(k=>parts[k]*Math.round(weights[k]*100));
 const contributions=Object.fromEntries(keys.map((k,i)=>[k,terms[i]/10000]));
 const base=terms.reduce((n,v)=>n+v,0)/10000;
 // One ceiling, no second lowest-item subtraction. A red heart or breathing
 // result stays red. Other low primary scores must not yield an all-clear.
 const vital=Math.min(parts.heart,parts.breath);
 const other=Math.min(parts.sleep,parts.energy,parts.hrv,parts.recovery);
 const limit=vital<60?59:vital<80?79:other<60?89:100;
 const rounded=Math.round(base);
 return {version,date,score:Math.min(limit,rounded),base,limit,capped:rounded>limit,weights,personalized,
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
  quiet:ok('calm')&&Number.isFinite(fraction)&&fraction>=0&&fraction<=1&&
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
 const result=combine(values,date,source,m.ref);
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
const gallery={"0":{"scores":{"heart":94,"breath":72,"sleep":91,"energy":87,"hrv":79,"recovery":18,"stable":90,"calm":81},"ref":{"ready":true,"priorDates":["2026-11-14","2026-11-15","2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.925728808973257,"breath":0.947267456399528,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":64.09819793701172,"rr":16.135279655456543,"groupHr":63.06960131635978,"groupRr":15.836842105263157,"breed":{"respiratoryAttention":false}}},"1":{"scores":{"heart":99,"breath":98,"sleep":98,"energy":85,"hrv":80,"recovery":20,"stable":82,"calm":88},"ref":{"ready":true,"priorDates":["2026-11-14","2026-11-15","2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9293151832985643,"breath":0.9595591512262364,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":68.8362979888916,"rr":19.606290817260742,"groupHr":61.76603023961158,"groupRr":16.031181568425133,"breed":{"respiratoryAttention":false}}},"2":{"scores":{"heart":79,"breath":73,"sleep":77,"energy":77,"hrv":78,"recovery":5,"stable":84,"calm":75},"ref":{"ready":true,"priorDates":["2026-11-04","2026-11-05","2026-11-07","2026-11-08","2026-11-09","2026-11-10","2026-11-11","2026-11-12","2026-11-14","2026-11-15","2026-11-16","2026-11-17","2026-11-18","2026-11-20"],"validPriorDays":14,"personalSupport":{"heart":0.9031086692253952,"breath":0.8850650417341126,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":78.4617691040039,"rr":22.440476417541504,"groupHr":64.67329373805444,"groupRr":17.165884530073203,"breed":{"respiratoryAttention":false}}},"3":{"scores":{"heart":51,"breath":9,"sleep":41,"energy":42,"hrv":90,"recovery":0,"stable":78,"calm":37},"ref":{"ready":false,"priorDates":["2026-10-30","2026-11-01","2026-11-02","2026-11-03","2026-11-04","2026-11-05","2026-11-06","2026-11-07","2026-11-09","2026-11-10","2026-11-11","2026-11-12"],"validPriorDays":12,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":66.52217116846322,"rr":17.2,"groupHr":66.52217116846322,"groupRr":17.2,"breed":{"respiratoryAttention":true}}},"4":{"scores":{"heart":94,"breath":94,"sleep":91,"energy":88,"hrv":78,"recovery":8,"stable":83,"calm":85},"ref":{"ready":true,"priorDates":["2026-11-13","2026-11-14","2026-11-15","2026-11-16","2026-11-17","2026-11-18","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9344358157139578,"breath":0.9419330372170241,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":75.92746276855469,"rr":22.573036193847656,"groupHr":62.862166536657014,"groupRr":15.796485623003194,"breed":{"respiratoryAttention":false}}},"5":{"scores":{"heart":100,"breath":100,"sleep":98,"energy":92,"hrv":72,"recovery":18,"stable":95,"calm":84},"ref":{"ready":true,"priorDates":["2026-11-13","2026-11-14","2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9319797295021665,"breath":0.9656936599101298,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":130.12355041503906,"rr":23.712053298950195,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":false}}},"6":{"scores":{"heart":99,"breath":97,"sleep":90,"energy":90,"hrv":71,"recovery":9,"stable":93,"calm":82},"ref":{"ready":true,"priorDates":["2026-11-12","2026-11-14","2026-11-15","2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9389859175447232,"breath":0.9470774353255736,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":132.1551971435547,"rr":24.62369155883789,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":false}}},"7":{"scores":{"heart":72,"breath":13,"sleep":47,"energy":51,"hrv":88,"recovery":2,"stable":84,"calm":43},"ref":{"ready":false,"priorDates":["2026-11-06","2026-11-07","2026-11-08","2026-11-10","2026-11-11","2026-11-12","2026-11-13"],"validPriorDays":7,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":132,"rr":22,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":false}}},"8":{"scores":{"heart":20,"breath":6,"sleep":22,"energy":36,"hrv":90,"recovery":0,"stable":86,"calm":27},"ref":{"ready":false,"priorDates":["2026-11-11"],"validPriorDays":1,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":132,"rr":22,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":false}}},"9":{"scores":{"heart":100,"breath":100,"sleep":99,"energy":90,"hrv":73,"recovery":19,"stable":92,"calm":84},"ref":{"ready":true,"priorDates":["2026-11-11","2026-11-13","2026-11-14","2026-11-15","2026-11-17","2026-11-18","2026-11-19","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9305514509832277,"breath":0.9653778142463737,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":125.59311294555664,"rr":22.640975952148438,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":true}}},"10":{"scores":{"heart":69,"breath":22,"sleep":42,"energy":53,"hrv":92,"recovery":0,"stable":77,"calm":48},"ref":{"ready":false,"priorDates":["2026-11-09","2026-11-11","2026-11-12","2026-11-13","2026-11-14","2026-11-16","2026-11-17"],"validPriorDays":7,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":66.86056602342373,"rr":16.046122364517533,"groupHr":66.86056602342373,"groupRr":16.046122364517533,"breed":{"respiratoryAttention":false}}},"11":{"scores":{"heart":99,"breath":100,"sleep":100,"energy":92,"hrv":78,"recovery":21,"stable":91,"calm":87},"ref":{"ready":true,"priorDates":["2026-11-13","2026-11-15","2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.91928146770552,"breath":0.9563651429676325,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":61.1384334564209,"rr":15.640250205993652,"groupHr":61.97688118504913,"groupRr":16.199230741173423,"breed":{"respiratoryAttention":false}}},"12":{"scores":{"heart":86,"breath":85,"sleep":61,"energy":72,"hrv":79,"recovery":5,"stable":83,"calm":70},"ref":{"ready":false,"priorDates":["2026-11-12","2026-11-14","2026-11-15","2026-11-16","2026-11-18","2026-11-19","2026-11-22","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":11,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":67.73001554864462,"rr":17.251912527268967,"groupHr":67.73001554864462,"groupRr":17.251912527268967,"breed":{"respiratoryAttention":false}}},"13":{"scores":{"heart":88,"breath":87,"sleep":83,"energy":87,"hrv":77,"recovery":7,"stable":84,"calm":82},"ref":{"ready":false,"priorDates":["2026-11-15","2026-11-17","2026-11-19","2026-11-21","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":9,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":61.84437537040368,"rr":16.151727903510277,"groupHr":61.84437537040368,"groupRr":16.151727903510277,"breed":{"respiratoryAttention":false}}},"14":{"scores":{"heart":40,"breath":10,"sleep":49,"energy":48,"hrv":85,"recovery":1,"stable":88,"calm":35},"ref":{"ready":false,"priorDates":["2026-11-03","2026-11-04","2026-11-09","2026-11-10","2026-11-11"],"validPriorDays":5,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":134.14285714285714,"rr":22,"groupHr":134.14285714285714,"groupRr":22,"breed":{"respiratoryAttention":false}}},"15":{"scores":{"heart":99,"breath":99,"sleep":97,"energy":93,"hrv":79,"recovery":23,"stable":89,"calm":88},"ref":{"ready":true,"priorDates":["2026-11-08","2026-11-09","2026-11-10","2026-11-14","2026-11-15","2026-11-16","2026-11-17","2026-11-19","2026-11-21","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9252859294399898,"breath":0.9620431717875704,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":69.72820663452148,"rr":18.61158800125122,"groupHr":61.80662225342048,"groupRr":15.703645612547689,"breed":{"respiratoryAttention":false}}},"16":{"scores":{"heart":68,"breath":47,"sleep":58,"energy":66,"hrv":93,"recovery":2,"stable":74,"calm":62},"ref":{"ready":false,"priorDates":["2026-11-02","2026-11-03","2026-11-04","2026-11-05","2026-11-07","2026-11-08","2026-11-09","2026-11-14","2026-11-15","2026-11-16","2026-11-18"],"validPriorDays":11,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":65.35905241999062,"rr":16.189999302846925,"groupHr":65.35905241999062,"groupRr":16.189999302846925,"breed":{"respiratoryAttention":false}}},"17":{"scores":{"heart":97,"breath":97,"sleep":56,"energy":69,"hrv":79,"recovery":21,"stable":83,"calm":72},"ref":{"ready":true,"priorDates":["2026-11-08","2026-11-12","2026-11-13","2026-11-14","2026-11-15","2026-11-17","2026-11-19","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9324280043314952,"breath":0.9661915308167928,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":83.02832984924316,"rr":22.633140563964844,"groupHr":64.18148369902397,"groupRr":16.989572475332963,"breed":{"respiratoryAttention":false}}},"18":{"scores":{"heart":98,"breath":98,"sleep":98,"energy":80,"hrv":79,"recovery":8,"stable":92,"calm":87},"ref":{"ready":true,"priorDates":["2026-11-11","2026-11-12","2026-11-13","2026-11-14","2026-11-16","2026-11-18","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9271522553478688,"breath":0.9638972036463488,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":70.68013000488281,"rr":19.439719200134277,"groupHr":61.57074509027821,"groupRr":16.053632474179114,"breed":{"respiratoryAttention":false}}},"19":{"scores":{"heart":97,"breath":97,"sleep":84,"energy":89,"hrv":80,"recovery":6,"stable":89,"calm":87},"ref":{"ready":true,"priorDates":["2026-11-06","2026-11-10","2026-11-11","2026-11-12","2026-11-13","2026-11-15","2026-11-19","2026-11-20","2026-11-21","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9288845858699234,"breath":0.9649357985564387,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":73.77700996398926,"rr":19.963722229003906,"groupHr":67,"groupRr":16.1,"breed":{"respiratoryAttention":false}}},"20":{"scores":{"heart":92,"breath":96,"sleep":91,"energy":92,"hrv":82,"recovery":22,"stable":92,"calm":88},"ref":{"ready":true,"priorDates":["2026-11-09","2026-11-11","2026-11-12","2026-11-14","2026-11-16","2026-11-18","2026-11-19","2026-11-20","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.8353449999406154,"breath":0.8351675009604519,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":64.45652725219726,"rr":19.17871837615967,"groupHr":65.94902354943079,"groupRr":15.971906209292227,"breed":{"respiratoryAttention":false}}},"21":{"scores":{"heart":35,"breath":97,"sleep":87,"energy":77,"hrv":93,"recovery":9,"stable":75,"calm":62},"ref":{"ready":true,"priorDates":["2026-11-02","2026-11-03","2026-11-04","2026-11-08","2026-11-09","2026-11-10","2026-11-11","2026-11-13","2026-11-15","2026-11-17","2026-11-18","2026-11-19","2026-11-21","2026-11-22"],"validPriorDays":14,"personalSupport":{"heart":0.8837321057629665,"breath":0.963502898590671,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":72.89566993713379,"rr":19.667865753173828,"groupHr":64.27299077161938,"groupRr":16.060619032074925,"breed":{"respiratoryAttention":false}}},"22":{"scores":{"heart":90,"breath":16,"sleep":62,"energy":62,"hrv":94,"recovery":2,"stable":72,"calm":52},"ref":{"ready":false,"priorDates":["2026-11-01","2026-11-02","2026-11-03","2026-11-07","2026-11-08","2026-11-09","2026-11-10","2026-11-12","2026-11-14","2026-11-16"],"validPriorDays":10,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":66.16012513159787,"rr":17.19615429352659,"groupHr":66.16012513159787,"groupRr":17.19615429352659,"breed":{"respiratoryAttention":false}}},"23":{"scores":{"heart":98,"breath":97,"sleep":74,"energy":81,"hrv":79,"recovery":18,"stable":91,"calm":86},"ref":{"ready":true,"priorDates":["2026-11-09","2026-11-11","2026-11-13","2026-11-15","2026-11-16","2026-11-17","2026-11-19","2026-11-20","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9304559186406988,"breath":0.9650590500576073,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":74.79698181152344,"rr":20.573354244232178,"groupHr":61.692247692353234,"groupRr":16.097190701397015,"breed":{"respiratoryAttention":false}}},"24":{"scores":{"heart":98,"breath":96,"sleep":93,"energy":93,"hrv":83,"recovery":10,"stable":87,"calm":89},"ref":{"ready":true,"priorDates":["2026-11-10","2026-11-12","2026-11-14","2026-11-15","2026-11-16","2026-11-18","2026-11-19","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9320896522039274,"breath":0.9676101974951394,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":68.62193870544434,"rr":21.33462381362915,"groupHr":67,"groupRr":16.1,"breed":{"respiratoryAttention":false}}},"25":{"scores":{"heart":96,"breath":98,"sleep":97,"energy":88,"hrv":77,"recovery":11,"stable":92,"calm":86},"ref":{"ready":true,"priorDates":["2026-11-09","2026-11-11","2026-11-13","2026-11-14","2026-11-15","2026-11-17","2026-11-18","2026-11-20","2026-11-21","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9310893480518436,"breath":0.9645147229408502,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":76.87453842163086,"rr":19.53277015686035,"groupHr":61.86483536482451,"groupRr":16.07201311633826,"breed":{"respiratoryAttention":false}}},"26":{"scores":{"heart":100,"breath":99,"sleep":99,"energy":92,"hrv":74,"recovery":23,"stable":97,"calm":85},"ref":{"ready":true,"priorDates":["2026-11-10","2026-11-12","2026-11-13","2026-11-14","2026-11-16","2026-11-17","2026-11-19","2026-11-20","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9331312722951426,"breath":0.9711182505582063,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":127.86130905151367,"rr":24.57904052734375,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":false}}},"27":{"scores":{"heart":68,"breath":12,"sleep":56,"energy":54,"hrv":91,"recovery":2,"stable":83,"calm":44},"ref":{"ready":false,"priorDates":["2026-11-02","2026-11-03","2026-11-04","2026-11-05","2026-11-07","2026-11-09","2026-11-11","2026-11-12","2026-11-13"],"validPriorDays":9,"personalSupport":{"heart":0,"breath":0,"sleep":0,"energy":0,"hrv":0,"recovery":0},"hr":132.85714285714286,"rr":22,"groupHr":132.85714285714286,"groupRr":22,"breed":{"respiratoryAttention":false}}},"28":{"scores":{"heart":100,"breath":98,"sleep":96,"energy":92,"hrv":74,"recovery":17,"stable":91,"calm":85},"ref":{"ready":true,"priorDates":["2026-11-11","2026-11-12","2026-11-14","2026-11-15","2026-11-17","2026-11-18","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9387054404333022,"breath":0.9737718216354732,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":139.24019241333008,"rr":27.52146053314209,"groupHr":132,"groupRr":22,"breed":{"respiratoryAttention":false}}},"29":{"scores":{"heart":98,"breath":95,"sleep":92,"energy":91,"hrv":75,"recovery":6,"stable":92,"calm":84},"ref":{"ready":true,"priorDates":["2026-11-09","2026-11-10","2026-11-11","2026-11-13","2026-11-14","2026-11-16","2026-11-17","2026-11-19","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9410092072689865,"breath":0.9275966009321811,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":145.84280395507812,"rr":27.018942832946777,"groupHr":134.14285714285714,"groupRr":22,"breed":{"respiratoryAttention":true}}},"30":{"scores":{"heart":99,"breath":99,"sleep":98,"energy":92,"hrv":77,"recovery":20,"stable":96,"calm":86},"ref":{"ready":true,"priorDates":["2026-11-12","2026-11-13","2026-11-15","2026-11-16","2026-11-18","2026-11-19","2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27"],"validPriorDays":14,"personalSupport":{"heart":0.9268459392856682,"breath":0.9634886081715704,"sleep":1,"energy":1,"hrv":0,"recovery":0},"hr":75.96446228027344,"rr":18.516820907592773,"groupHr":65.10765795986013,"groupRr":17.2,"breed":{"respiratoryAttention":false}}}};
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
 if(cached&&cached.key===rev.key&&cached.date===date)return combine(cached.measures,date,'synthetic',cached.ref);
 const prepared=root.DeepPetLazyData?.cachedModel62?.(i,date);
 if(prepared&&prepared.date===date&&prepared.ref?.personalSupport&&prepared.integrity?.realEvidenceValid!==false){
  const values=Object.fromEntries(fields.map(k=>[k,prepared.evidence?.complete?.[k]===true?prepared.scores?.[k]:null]));
  return combine(values,date,'synthetic',prepared.ref);
 }
 const vector=gallery[i];
 if(!rev.unchanged||!vector||date!==galleryDate||dpPetId(i)!=='DP-'+String(210001+i))return blank(date,'unloaded');
 return combine(vector.scores,date,'synthetic',vector.ref);
}
function health(i=selected(),date=asOf(i),withReadings=false){
 if(!readable(i))return blank(date,'restricted');
 const cutoff=asOf(i);
 if(!dateOK(date)||date>cutoff)return blank(date,'date');
 if(i!==state.dog&&demo(i)&&date===cutoff)return unselectedFixture(i,date);
 const rows=(root.DeepPetSignalScoring?.getDaily?.(i)||[]).filter(r=>r?.date===date);
 const result=evaluate(rows,i,date,withReadings);
 if(i===state.dog&&date===cutoff&&rows.length&&demo(i)){
  if(result.source==='synthetic')latest.set(i,{key:revision(i).key,date,measures:{...result.measures},ref:rows[0].unified?.ref??rows[0].ref});
  else latest.delete(i);
 }
 return result;
}
function ringEntry(i,date,forDisplay=false){
 const r=health(i,date);
 // Presentation dates are local to the pet. Keep the record key for lookups.
 const built=r.source==='synthetic'&&r.date===root.DeepPetWalkthrough274?.asOf&&demo(i);
 return {date:forDisplay&&built?iso(new Date()):r.date,score:r.score};
}
function ringsRefresh(){
 if(typeof state==='undefined'||root.__dpBooting||root.__dp299Switching)return;
 root.DeepPetPresentation298?.syncRings?.();
}
Object.assign(api,{dailyVersion:version,primaryKeys,sections,weightedKeys:keys,health,healthHistory,ringEntry,ringsRefresh});
})(window);
