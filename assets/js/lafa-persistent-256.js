/* V10.256: persistent, bounded cache of deterministic LAFA demonstration models only.
   No measured records are persisted here. All cache misses still use the unchanged engine. */
(function(root){'use strict';
const schema='301-showroom-dated-fixture-v1', dbName='deeppet-synthetic-model-'+schema, store='daily', maxDays=50;
const memory=new Map(), pending=new Set(), queued=new Map(), packedQueue=new Map(), metric={hits:0,misses:0,writes:0,writeFailures:0,loaded:0,storage:'pending',beforeReady:0,openMs:null,reason:{}};
let db=null, loading=null;
const fp=p=>JSON.stringify(Object.entries(p||{}).filter(([k])=>!['name','nameEn','photo','dpPhotoConfirmed','chestCm','neckCm','agePrecision'].includes(k)).sort(([a],[b])=>a.localeCompare(b)));
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
function today(){return typeof iso==='function'&&typeof localDate==='function'?iso(localDate()):new Date(Date.now()+8*3600000).toISOString().slice(0,10);}
function key(d,p,prior){try{const U=root.DeepPetUnifiedDeep,C=root.DeepPetMiloAdaptiveScores;if(!validDate(d)||d>today()||!Array.isArray(prior)||!prior.every(x=>validDate(x)&&x<d&&C?.usesFixture(x))||!C?.usesFixture(d)||!(root.DeepPetShowroomMode===true&&root.DeepPetPresentationMode299?.eligible?.(0)===true||root.DeepPetLafaPrecomputed?.matchesSource?.()===true)||root.DeepPetLafaWave23?.source!=='synthetic-waveform-lafa'||U?.version!=='10.232-audit-r62')return null;
 let anchor=root.localStorage.getItem('dp-initial-anchor-v62:synthetic:0');const a=U.storedAnchor('synthetic:0');
 // An anchor established on/after a historical day cannot affect that day;
 // The engine ignores any stored anchor dated on or after the requested day.
 if(!a||a.lastDate>=d)anchor=null;
 return JSON.stringify([schema,U.version,d,fp(p),prior,anchor]);}catch{return null;}}
function valid(e,d,k){return !!(e&&e.date===d&&e.key===k&&typeof e.model==='string'&&Array.isArray(e.offsets));}
function encode(m){const copy=JSON.parse(JSON.stringify(m)),offsets=[],index=new Map();for(const row of copy.rest.timeline)for(const k of ['validOffsets','secondOffsets'])if(Array.isArray(row[k])){const sig=row[k].join(',');if(!index.has(sig)){index.set(sig,offsets.length);offsets.push(row[k]);}row[k]=index.get(sig);}return {model:JSON.stringify(copy),offsets};}
function decode(e,d){const m=JSON.parse(e.model);if(m.date!==d||m.petId!=='0'||!m.scores||!m.ref||!Array.isArray(m.rest?.timeline))throw Error('model identity');for(const row of m.rest.timeline)for(const k of ['validOffsets','secondOffsets'])if(Number.isInteger(row[k])){if(!Array.isArray(e.offsets[row[k]]))throw Error('offset');row[k]=e.offsets[row[k]].slice();}return m;}
function trim(){const dates=[...memory.keys()].sort();for(const d of dates.slice(0,Math.max(0,dates.length-maxDays)))memory.delete(d);}
// Start disk loading before the scoring adapter and its UI dependencies run.
// The store is already bounded to 50 entries. Read it without relying on a
// calendar helper that may not yet be installed during early startup.
function open(){if(loading)return loading;loading=new Promise(resolve=>{let finished=false;const started=performance.now();const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);metric.openMs=performance.now()-started;resolve();};const timer=setTimeout(()=>{metric.storage='timeout';finish();},4000);try{const req=root.indexedDB.open(dbName,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(store))req.result.createObjectStore(store,{keyPath:'date'});};req.onerror=()=>{metric.storage='unavailable';finish();};req.onblocked=()=>{metric.storage='blocked';finish();};req.onsuccess=()=>{db=req.result;db.onversionchange=()=>{db.close();db=null;};try{const t=db.transaction(store,'readonly'),r=t.objectStore(store).getAll();r.onsuccess=()=>{for(const e of r.result||[])if(validDate(e.date)&&typeof e.key==='string'&&typeof e.model==='string'&&Array.isArray(e.offsets)){if(!memory.has(e.date))memory.set(e.date,e);metric.loaded++;}trim();metric.storage='ready';for(const e of queued.values())if(memory.get(e.date)===e)write(e);queued.clear();finish();};r.onerror=()=>{metric.storage='read-failed';finish();};}catch{metric.storage='read-failed';finish();}};}catch{metric.storage='unavailable';finish();}});return loading;}
function write(e){if(!db||metric.storage!=='ready'){if(['pending','timeout','blocked'].includes(metric.storage)){queued.set(e.date,e);while(queued.size>maxDays)queued.delete(queued.keys().next().value);}return;}let done;const promise=new Promise(r=>done=r);pending.add(promise);const finish=ok=>{if(!pending.delete(promise))return;if(ok)metric.writes++;else metric.writeFailures++;done();};try{const t=db.transaction(store,'readwrite'),s=t.objectStore(store);s.put(e);const keys=s.getAllKeys();keys.onsuccess=()=>{const all=keys.result.filter(x=>typeof x==='string').sort();for(const d of all.slice(0,Math.max(0,all.length-maxDays)))s.delete(d);};t.oncomplete=()=>finish(true);t.onabort=t.onerror=()=>finish(false);}catch{finish(false);}}
// Precomputed internal fixtures are reproducible. Keep them usable in memory
// immediately; persist the whole validated pack in a single idle transaction.
function flushPacked(){const items=[...packedQueue.values()].filter(e=>memory.get(e.date)===e);packedQueue.clear();if(!items.length)return Promise.resolve(0);if(!db||metric.storage!=='ready'){for(const e of items)write(e);return Promise.resolve(0);}return new Promise(resolve=>{let done;const track=new Promise(r=>done=r);pending.add(track);const finish=ok=>{if(!pending.delete(track))return;if(ok)metric.writes+=items.length;else metric.writeFailures+=items.length;done();resolve(ok?items.length:0);};try{const t=db.transaction(store,'readwrite'),s=t.objectStore(store);for(const e of items)s.put(e);const keys=s.getAllKeys();keys.onsuccess=()=>{const all=keys.result.filter(x=>typeof x==='string').sort();for(const d of all.slice(0,Math.max(0,all.length-maxDays)))s.delete(d);};t.oncomplete=()=>finish(true);t.onerror=t.onabort=()=>finish(false);}catch{finish(false);}});}
let packedTimer=null,lastPackedInput=performance.now();
function schedulePacked(){if(packedTimer!==null||!packedQueue.size)return;const run=()=>{packedTimer=null;if(!packedQueue.size)return;if(document.hidden||root.__dpBooting||root.__dpIntroPreparing||performance.now()-lastPackedInput<2500){packedTimer=setTimeout(run,1000);return;}flushPacked();};packedTimer=setTimeout(run,3500);}
if(typeof root.addEventListener==='function')for(const event of ['pointerdown','keydown','touchstart'])root.addEventListener(event,()=>{lastPackedInput=performance.now();},{capture:true,passive:true});
function noteMiss(reason){metric.misses++;metric.reason[reason]=(metric.reason[reason]||0)+1;}
function get(d,p,prior,compute){if(metric.storage==='pending'||metric.storage==='timeout'||metric.storage==='blocked')metric.beforeReady++;const k=key(d,p,prior);if(k){const e=memory.get(d);if(valid(e,d,k)){try{const m=decode(e,d);metric.hits++;return m;}catch{memory.delete(d);noteMiss('decode');}}else noteMiss(e?'input-changed':'date');}else noteMiss('ineligible');
 const m=compute();if(!k)return m;try{const after=key(d,p,prior);if(!after)return m;
 // If the unchanged engine established its first baseline during this calculation,
 // the result may be reused under the new key ONLY if its recorded baseline equals it.
 if(after!==k){const a=root.DeepPetUnifiedDeep.storedAnchor('synthetic:0');if(!a||a.lastDate>=d||JSON.stringify(a)!==JSON.stringify(m.ref?.initialAnchor))return m;}
 if(m?.date!==d||m?.petId!=='0'||!Array.isArray(m.rest?.timeline))return m;
 const e={date:d,key:after,...encode(m)};memory.set(d,e);trim();write(e);
 }catch{metric.writeFailures++;}return m;}
function adapterRefs(m){const refs={model:m,ref:m.ref,audit:m.linkAudit,timeline:m.rest.timeline,night:m.rest.night,day:m.rest.day};for(const [k,v] of Object.entries(m.details||{}))refs['detail:'+k]=v;refs.events=m.details?.recovery?.events;refs.primary=m.details?.recovery?.primary;return refs;}
function encodeAdapter(v){const refs=adapterRefs(v.unified),map=new Map(Object.entries(refs).filter(([k,x])=>x&&typeof x==='object').map(([k,x])=>[x,k]));return JSON.stringify(v,(k,x)=>map.has(x)?{__dp258Ref:map.get(x)}:x);}
function decodeAdapter(e,m){if(typeof e.adapter!=='string')return null;const refs=adapterRefs(m),v=JSON.parse(e.adapter);
 // Revive references after parsing: avoid the per-primitive JSON reviver overhead.
 const stack=[v];while(stack.length){const o=stack.pop();if(!o||typeof o!=='object')continue;for(const k of Object.keys(o)){const x=o[k];if(!x||typeof x!=='object')continue;if(typeof x.__dp258Ref==='string'&&Object.hasOwn(refs,x.__dp258Ref)&&Object.keys(x).length===1)o[k]=refs[x.__dp258Ref];else stack.push(x);}}if(v?.date!==m.date||v.unified!==m||v.baseline!==m.ref||v.dataProvenance!==root.DeepPetLafaWave23.source)return null;for(const k of ['heart','breath','cardio','stable','sleep','energy','recovery','calm','activityRecovery','hrv'])if(v[k]?.score!==m.scores[k])return null;return v;}
function hasValue(d,p,prior){const k=key(d,p,prior),e=memory.get(d);return !!(k&&valid(e,d,k)&&e.viewVersion===259&&typeof e.adapter==='string');}
function readValue(d,p,prior){const k=key(d,p,prior),e=memory.get(d);if(!k||!valid(e,d,k)||!hasValue(d,p,prior))return null;try{const v=decodeAdapter(e,decode(e,d));if(v&&validView(v.fixtureView,d)){metric.hits++;return v;}}catch{}return null;}
function validView(v,d){return v?.version===259&&v.date===d&&[v.heart,v.breath,v.activity].every(a=>Array.isArray(a)&&a.length===1440&&a.every(x=>x===null||Number.isFinite(x)))&&Number.isFinite(v.motion)&&v.motion>=0&&v.motion<=1&&(v.quiet===null||Number.isFinite(v.quiet))&&Array.isArray(v.alerts);}
function rememberValue(d,p,prior,v){try{const k=key(d,p,prior);if(!k||v?.date!==d||v.unified?.petId!=='0'||v.dataProvenance!==root.DeepPetLafaWave23.source)return false;const e={date:d,key:k,...encode(v.unified),adapter:encodeAdapter(v),viewVersion:validView(v.fixtureView,d)?259:0};if(!decodeAdapter(e,decode(e,d)))return false;memory.set(d,e);trim();write(e);return true;}catch{return false;}}
function has(d,p,prior){const k=key(d,p,prior),e=memory.get(d);return !!(k&&valid(e,d,k));}
function peek(d,p,prior){const k=key(d,p,prior),e=memory.get(d);if(!k||!valid(e,d,k))return null;try{return decode(e,d);}catch{return null;}}
let acceptanceError=null;
function rejectAcceptance(reason){acceptanceError=reason;return false;}
// The packed asset is accepted only in the existing default internal fixture path.
// Decode and validate it once, rather than encoding and decoding it again at startup.
const preparedValues=new WeakMap();
function unpackStartup(e,d){try{if(root.DeepPetInternalPartner313!==true||root.DeepPetShowroomMode!==true||typeof state==='undefined'||state.emptyPreview||state.dpExternalPublic||Number(state.dog)!==0||root.DeepPetPresentationMode299?.eligible?.(0)!==true||!e||e.date!==d||e.viewVersion!==259||!Array.isArray(e.offsets))return null;const v=decodeAdapter(e,decode(e,d));if(!v||!validView(v.fixtureView,d))return null;preparedValues.set(v,e);return v;}catch{return null;}}
function accept(d,p,prior,m,before,after,v){acceptanceError=null;try{const anchorKey='dp-initial-anchor-v62:synthetic:0';
 if(root.localStorage.getItem(anchorKey)!==before)return rejectAcceptance('anchor-before-mismatch');
 if(!key(d,p,prior))return rejectAcceptance('cache-input-ineligible');
 if(m?.date!==d||m.petId!=='0'||!Array.isArray(m.rest?.timeline))return rejectAcceptance('model-identity');
 // Validate all output before touching a stored personal reference.
 const packed=v&&preparedValues.get(v);if(packed)preparedValues.delete(v);
 const e=packed?{...packed}:{date:d,...encode(m),...(v?{adapter:encodeAdapter(v),viewVersion:validView(v.fixtureView,d)?259:0}:{})};
 if(v&&(!validView(v.fixtureView,d)||(!packed&&!decodeAdapter(e,decode(e,d)))))return rejectAcceptance('invalid-display-adapter');
 if(after!==before){const a=JSON.parse(after);if(!a||a.lastDate>=d||JSON.stringify(a)!==JSON.stringify(m.ref?.initialAnchor))return rejectAcceptance('anchor-result-invalid');if(!root.DeepPetUnifiedDeep.restoreAnchor('synthetic:0',a,p,d)||root.localStorage.getItem(anchorKey)!==after)return rejectAcceptance('anchor-restore-rejected');}
 const k=key(d,p,prior);if(!k)return rejectAcceptance('cache-key-after-anchor');e.key=k;memory.set(d,e);trim();if(packed){packedQueue.set(d,e);while(packedQueue.size>maxDays)packedQueue.delete(packedQueue.keys().next().value);}else write(e);return true;}catch(e){return rejectAcceptance('accept-exception:'+String(e).slice(0,120));}}

root.DeepPetLafaPersistent256=Object.freeze({open,get,has,hasValue,peek,accept,unpackStartup,acceptanceError:()=>acceptanceError,readValue,rememberValue,encodeAdapter,decodeAdapter,validView,schedulePacked,flushPacked,flush:async()=>{await flushPacked();await Promise.all([...pending]);},stats:()=>({...metric,reason:{...metric.reason},entries:memory.size,pending:pending.size,queued:queued.size,packedQueued:packedQueue.size})});
})(window);
