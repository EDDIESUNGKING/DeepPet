/* V10.321: reuse exact reads only within one synchronous, fully prepared
 * built-in LAFA report. No persisted HTML, no changes to owner/SDK reports,
 * period selection, scoring, print/export, or the blank route. */
(function(root){'use strict';
 if(typeof vetFullPage!=='function'||typeof observationDays!=='function'||typeof dp301LafaWalkthrough!=='function')return;
 const previous=vetFullPage;let depth=0,last=null;
 function eligible(){try{return root.DeepPetInternalPartner313===true&&state.tab==='health'&&state.detail==='vet-report'&&state.dog===0&&!state.emptyPreview&&!state.dpExternalPublic&&dp301LafaWalkthrough(0)===true&&!dpUsesRealMeasurements(0);}catch{return false;}}
 const now=()=>root.performance?.now?.()??Date.now();
 vetFullPage=function(...args){
  if(depth||!eligible())return previous.apply(this,args);
  const started=now(),originalDays=observationDays;
  // Do not freeze a partially prepared dataset. The existing renderer retains
  // its original loading/qualification path if any of the 30 days is missing.
  if(originalDays()!==30)return previous.apply(this,args);
  const stats={},restores=[],pet=state.dog,lang=state.lang,period=state.vetDays;
  const same=()=>state.dog===pet&&state.lang===lang&&state.vetDays===period&&!state.emptyPreview&&!state.dpExternalPublic&&state.tab==='health'&&state.detail==='vet-report';
  function reuse(name,get,set,keyFor,canReuse=()=>true){
   const original=get();if(typeof original!=='function')return;
   const memo=new Map(),counts=stats[name]={calls:0,misses:0,hits:0,ms:0};
   const wrapped=function(...a){counts.calls++;const key=keyFor(a);if(key===null||!same())return original.apply(this,a);if(memo.has(key)){counts.hits++;return memo.get(key);}counts.misses++;const t=now();try{const value=original.apply(this,a);if(canReuse(value))memo.set(key,value);return value;}finally{counts.ms+=now()-t;}};
   set(wrapped);restores.push(()=>set(original));
  }
  depth++;
  try{
   observationDays=function(...a){return a.length===0&&same()?30:originalDays.apply(this,a);};restores.push(()=>{observationDays=originalDays;});
   if(typeof qualityForDay==='function')reuse('quality',()=>qualityForDay,v=>{qualityForDay=v;},a=>a.length<=2&&Number.isInteger(a[0])&&(a[1]===undefined||a[1]===0)?a[0]:null,v=>v?.valid===true);
   if(typeof dp24RestForDay==='function')reuse('rest',()=>dp24RestForDay,v=>{dp24RestForDay=v;},a=>a.length===1&&Number.isInteger(a[0])?a[0]:null,v=>v!=null);
   if(typeof rhythmData==='function')reuse('rhythm',()=>rhythmData,v=>{rhythmData=v;},a=>a.length===0?'report':null,v=>Array.isArray(v?.values)&&v.values.length===30);
   return previous.apply(this,args);
  }finally{for(let i=restores.length-1;i>=0;i--)restores[i]();depth--;last={pet,lang,period,elapsedMs:now()-started,reads:stats};}
 };
 root.DeepPetVetPerformance321=Object.freeze({last:()=>last});
})(window);
