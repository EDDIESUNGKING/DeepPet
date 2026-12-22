/* DeepPet R45 • ephemeral questions. No journal, backup, analytics or report data fields. */
(() => {
  'use strict';
  const text={
    zht:['看診想問的 3 件事','最多記 3 題，問完就打勾。只留在本次使用，關閉或重新載入後清空，不會附在 PDF。','想問獸醫什麼？','加入','已問','刪除','問題已加入','問題已刪除','這個問題已在清單中。','請先寫下問題。'],
    zh:['看诊想问的 3 件事','最多记 3 题，问完就打勾。只留在本次使用，关闭或重新加载后清空，不会附在 PDF。','想问兽医什么？','加入','已问','删除','问题已加入','问题已删除','这个问题已在清单中。','请先写下问题。'],
    en:['3 questions for the vet','Add up to 3 questions. Check each one off as you go. Closing or reloading clears this list. It stays out of the PDF.','What would you like to ask?','Add','Asked','Delete','Question added','Question deleted','Already on your list.','Write your question first.'],
    ja:['獣医師に聞きたい3つのこと','質問は3件まで。聞いたらチェックしてください。アプリを閉じるか再読み込みすると消えます。PDFには含まれません。','何を聞きたいですか？','追加','質問済み','削除','質問を追加しました','質問を削除しました','すでにリストにあります。','質問を入力してください。'],
    ko:['진료 때 물어볼 세 가지','질문을 최대 3개까지 적고 물어본 뒤 체크하세요. 앱을 닫거나 새로고침하면 지워지며 PDF에는 포함되지 않아요.','수의사에게 무엇을 물어볼까요?','추가','질문 완료','삭제','질문을 추가했어요','질문을 삭제했어요','이미 목록에 있어요.','질문을 입력해 주세요.']
  };
  const css=document.querySelector('link[rel=stylesheet][href*="visit-44.css"]')?.href ||
    new URL('assets/css/visit-44.css',document.baseURI).href;
  let sessions=new WeakMap(), mounted=null;
  const clean=v=>v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();

  const words={
    zht:['根據本期紀錄，點選加入','飼主核對的體檢報告','已核對體重','項圈事件','心率','呼吸頻率','{x} 超出報告的參考區間，這次該如何解讀？','兩次體檢的體重不同，在家該如何追蹤？','這次{x}變化，還需要記下哪些當時的情況？','紀錄已更新，請重新選擇。'],
    zh:['根据本期记录，点选加入','主人核对的体检报告','已核对体重','项圈事件','心率','呼吸频率','{x} 超出报告的参考区间，这次该如何解读？','两次体检的体重不同，在家该如何追踪？','这次{x}变化，还需要记下哪些当时的情况？','记录已更新，请重新选择。'],
    en:['Tap to add from this period','Owner-reviewed lab report','Reviewed exam weight','Collar event','heart rate','breathing rate','How should we interpret {x} outside the range on this report?','The two exam weights differ. How should I track weight at home?','What else should I record about this change in {x}?','Records changed. Please choose again.'],
    ja:['この期間の記録からタップして追加','飼い主が確認した検査報告書','確認済みの健診時体重','首輪の記録','心拍数','呼吸数','報告書の基準範囲外の{x}は、どう見ればよいですか？','健診時の体重に差があります。自宅ではどう記録すればよいですか？','この{x}の変化について、ほかにどんな状況を記録すればよいですか？','記録が変わりました。もう一度お選びください。'],
    ko:['이번 기간 기록에서 선택해 추가','보호자가 확인한 검사 보고서','확인한 검진 체중','목걸이 기록','심박수','호흡수','보고서의 참고 범위를 벗어난 {x} 결과를 어떻게 이해하면 될까요?','두 검진에서 체중이 다른데 집에서는 어떻게 기록하면 될까요?','이때의 {x} 변화에 대해 어떤 상황을 더 기록하면 좋을까요?','기록이 변경됐어요. 다시 선택해 주세요.']
  };
  const isDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  const synthetic=r=>!r||['sample','synthetic','fixture','demo','isDemo','isSynthetic','isFixture','demoTemplate','deleted','removed','isDeleted','pending','unverified'].some(k=>!!r[k])||
    /demo|preset|fixture|sample|synthetic|template|showcase|preview/i.test([r.reportId,r.id,r.source,r.referenceSource,r.dataProvenance].join(' '));
  const numeric=v=>(typeof v==='number'&&Number.isFinite(v))||(typeof v==='string'&&/^-?\d+(?:\.\d+)?$/.test(v)&&Number.isFinite(+v));
  // No model or diagnostic thresholds here. Use only the source report's own
  // interval and the app's existing event/quality checks, never gallery scores.
  function collect(ctx,weightsOnly=false){
    const result=[],w=words[ctx.lang]||words.en,idx=state.dog,petId=String(idx);
    const pet={...currentDog(),petId},today=iso(new Date()),anchor=iso(localDate()),days=ctx.days;
    const earliest=weightsOnly?-Infinity:Math.max(Date.parse(anchor),Date.parse(today))-(days-1)*86400000;
    const valid=d=>isDate(d)&&d<=today&&(weightsOnly||d<=anchor)&&Date.parse(d)>=earliest&&(!pet.birthDate||isDate(pet.birthDate)&&d>=pet.birthDate);
    const owned=r=>!synthetic(r)&&r.petId!=null&&[r.petId,r.ownerPetId,r.profile?.petId,r.profile?.id].every(x=>x==null||String(x)===petId)&&
      [r.petUid,r.ownerPetUid,r.profile?.petUid].every(x=>x==null||x===ctx.uid)&&
      [r.species,r.referenceSpecies,r.profile?.species].every(x=>x==null||x===pet.species);
    if(!['dog','cat'].includes(pet.species)||!isDate(today)||!isDate(anchor))return [];
    function add(kind,question,source,identity){
      if(!result.some(r=>r.kind===kind)&&question.length<=120)
        result.push({kind,q:question,source,ref:JSON.stringify([kind,...identity])});
    }
    // Read the canonical reconciled sensor days. Do not select a discarded
    // duplicate, a generated overlay or an informational waveform maximum.
    try{
      const gate=window.DeepPetScoreIntegrity,feed=window.DeepPetSignalScoring;
      if(!weightsOnly&&dpUsesRealMeasurements(idx)&&Array.isArray(state.dpVerifiedDaysByPet?.[petId])&&gate&&feed){
        const events=[];
        for(const d of feed.getFeatures(idx)){
          if(!valid(d?.date)||!owned(d)||d.petUid!==ctx.uid||!d.deviceId||!gate.realEvidenceValid(d)||!Array.isArray(d.verifiedEvents))continue;
          for(const e of d.verifiedEvents){
            if(!owned(e)||e.petUid!==ctx.uid||e.deviceId&&e.deviceId!==d.deviceId||e.signalVerified!==true||
               !Number.isInteger(e.minute)||!Number.isFinite(e.value)||e.value<=0||!gate.verifiedEvent(e,d.date,d))continue;
            if(d.date===today&&e.minute>new Date().getHours()*60+new Date().getMinutes())continue;
            events.push(e);
          }
        }
        for(const e of events.sort((a,b)=>b.date.localeCompare(a.date)||b.minute-a.minute)){
          const name=w[e.kind==='heart'?4:5],time=String(Math.floor(e.minute/60)).padStart(2,'0')+':'+String(e.minute%60).padStart(2,'0');
          add(e.kind,w[8].replace('{x}',name),[w[3],e.date+' '+time,name+' '+e.value+' /min'].join(' · '),[e.date,e.minute,e.value]);
        }
      }
    }catch{ /* an unavailable sensor feed must not suppress reviewed reports */ }
    try{
      const saved=state.userReportEntries?.[petId];
      if(Array.isArray(saved)&&saved.length&&window.DeepPetLabEvidence?.reference){
        const byId=new Map(),weights=new Map(),tests=new Map(),counts=new Map();
        for(const r of saved)if(r?.reportId)counts.set(r.reportId,1+(counts.get(r.reportId)||0));
        const visible=window.dp914ReportRecords(idx);
        for(const r of visible){
          if(!r||!valid(r.date)||!/^user-\d+-\d+$/.test(r.reportId))continue;
          if(!byId.has(r.reportId))byId.set(r.reportId,[]);
          byId.get(r.reportId).push(r);
        }
        for(const [id,group] of byId){
          // The local editor persists owner-reviewed imports per pet slot.
          // Resolve that slot via dp914ReportRecords; reject any contradictory
          // stable ID, partial group, template or unreviewed row.
          const d=group[0].date;
          if(group.length!==counts.get(id)||
            group.some(r=>r.date!==d||!owned(r)||r.referenceSpecies!==pet.species||
              !['file','photo','camera'].includes(r.source)||!r.attachmentId||r.ocrReviewed!==true||
              r.verified===false||r.reviewed===false||r.reportedDates?.collection?.date&&r.reportedDates.collection.date!==d))continue;
          // A human may have chosen to keep a report despite an OCR name
          // mismatch. Do not silently turn that override into a suggestion.
          const original=group.map(r=>r.ocrText).filter(Boolean).join('\n');
          if(original){
            if(original.length>180000||typeof dpExamImportIdentity!=='function'||typeof dpExamNameMismatch!=='function')continue;
            const ids=dpExamImportIdentity(original);
            if(ids.names.length>1||ids.species.some(sp=>sp!==pet.species)||dpExamNameMismatch(ids,pet))continue;
          }
          if(['ageAtExamYears','weightAtExamKg'].some(k=>new Set(group.map(r=>r[k]).filter(x=>x!=null)).size>1))continue;
          const kg=group[0].weightAtExamKg;
          if(Number.isFinite(kg)&&kg>=.1&&kg<=200&&group.every(r=>r.weightAtExamKg===kg)){
            if(!weights.has(d))weights.set(d,new Set());
            weights.get(d).add(kg);
          }
          if(weightsOnly)continue;
          for(const r of group){
            const name=String(r.name||'').trim();
            if(!/^[a-zA-Z][a-zA-Z0-9 +/_().%-]{0,29}$/.test(name))continue;
            const k=name.toUpperCase(),prev=tests.get(k);
            if(!prev||prev.date<d)tests.set(k,{date:d,rows:[r]});
            else if(prev.date===d)prev.rows.push(r);
          }
        }
        if(weightsOnly)return [...weights.keys()].sort().filter(d=>weights.get(d).size===1)
          .slice(-12).map(date=>({date,kg:weights.get(date).values().next().value}));
        for(const {date,rows} of [...tests.values()].sort((a,b)=>b.date.localeCompare(a.date))){
          if(rows.length!==1)continue;
          const r=rows[0],name=r.name.trim();
          if(r.reportedOnly||r.reportedReferenceComparator||![r.value,r.referenceLow,r.referenceHigh].every(numeric)||Number(r.value)<0||
            typeof r.unit!=='string'||r.unit!==r.referenceUnit||!r.unit.trim()||r.unit.length>20||clean(r.unit)!==r.unit)continue;
          const checked=window.DeepPetLabEvidence.reference(r,pet,date);
          if(checked.ok!==true||checked.basis!=='laboratory'||!(checked.low<checked.high)||
             !(checked.value<checked.low||checked.value>checked.high))continue;
          const detail=name+' '+r.value+' '+r.unit+' ('+r.referenceLow+'–'+r.referenceHigh+')';
          add('lab',w[6].replace('{x}',name),[w[1],date,detail].join(' · '),[r.reportId,date,detail]);
          break;
        }
        const dated=[...weights.keys()].sort().slice(-2);
        if(dated.length===2&&dated.every(d=>weights.get(d).size===1)){
          const [a,b]=dated.map(d=>[...weights.get(d)][0]);
          if(a!==b)add('weight',w[7],w[2]+' · '+dated[0]+' '+a+' kg → '+dated[1]+' '+b+' kg',[...dated,a,b]);
        }
      }
    }catch{ /* keep manual entry if a report cannot be verified */ }
    // Give each evidence family one slot before adding a second sensor event.
    if(result.length>3)result.push(...result.splice(1,1));
    return result.slice(0,3);
  }
  function choices(ctx){
    try{return collect(ctx)}catch{return []}
  }
  // Return detached date/weight pairs only. The private page must already be
  // bound to this owner pet, including during a switch or a public preview.
  window.DeepPetReviewedWeights45=function(){
    try{
      if(state.tab!=='health'||state.detail!=='dp70-watch'||state.dp70WatchCode!=='weight'||
         state.emptyPreview||state.dpExternalPublic||!dp335CanWrite()||!dp273IsOwner(state.dog)||
         window.DeepPetPrivacy375?.restricted?.()!==false||window.DeepPetPrivacy375?.browseFixture?.()!==false)return [];
      const main=document.querySelector('#app .app-main[data-dp-pet-uid]'),pet=allPets()[state.dog],uid=main?.dataset.dpPetUid;
      if(!main||!uid||!pet||main.dataset.dpPetIndex!==String(state.dog))return [];
      if(state.dog===0?uid!=='DP-210001':!/^DP-[0-9A-F]{16}$/.test(uid)||uid!==pet.publicId||state.petExtras.filter(p=>p?.publicId===uid).length!==1)return [];
      return collect({uid},true);
    }catch{return []}
  };
  function read(){
    // Only the original on-device owner view. A readable gallery pet has no write access.
    try {
      if (typeof state==='undefined'||state.tab!=='health'||state.detail!=='vet-report'||state.dpExternalPublic||
          state.emptyPreview||!Number.isInteger(state.dog)||!dp273IsOwner(state.dog)||
          window.DeepPetPrivacy375?.restricted?.()!==false||window.DeepPetPrivacy375?.browseFixture?.()!==false) return null;
      const main=document.querySelector('#app .app-main[data-dp-pet-uid]'), page=main?.querySelector('.dp-vet-page');
      const anchor=page?.querySelector(':scope > .vet-period');
      const pet=allPets()[state.dog],uid=main?.dataset.dpPetUid;
      if (!anchor||!pet||typeof pet!=='object'||!uid||main.dataset.dpPetIndex!==String(state.dog)||
          (state.dog===0?uid!=='DP-210001':uid!==pet.publicId))return null;
      return {anchor,pet,uid,lang:state.lang,owner:state,days:[1,7,30].includes(Number(state.vetDays))?Number(state.vetDays):7};
    } catch {return null;}
  }
  const same=(a,b)=>!!a&&!!b&&a.owner===b.owner&&a.pet===b.pet&&a.uid===b.uid&&a.anchor===b.anchor&&a.lang===b.lang&&a.days===b.days;
  function model(ctx){
    let pets=sessions.get(ctx.owner);
    if(!pets)sessions.set(ctx.owner,pets=new WeakMap());
    let list=pets.get(ctx.pet);
    if(!list||list.uid!==ctx.uid)pets.set(ctx.pet,list={uid:ctx.uid,items:[],draft:'',open:false});
    return list;
  }
  function retire(){
    if(!mounted)return;
    mounted.root.replaceChildren();
    mounted.host.remove();
    mounted=null;
  }
  function attach(ctx){
    const l=text[ctx.lang]||text.en,m=model(ctx),host=document.createElement('div');
    host.id='dp-visit-44';
    // Shadow scope keeps typed text away from legacy page translation passes and export DOM.
    const root=host.attachShadow({mode:'open'});
    mounted={ctx,root,host};
    function valid(){
      if(host.isConnected&&mounted?.host===host&&same(ctx,read()))return true;
      if(mounted?.host===host)retire();
      return false;
    }
    function put(parent,tag,str,cls){
      const e=document.createElement(tag);
      if(cls)e.className=cls;
      if(str!==undefined)e.textContent=str;
      if(tag==='button')e.type='button';
      parent.append(e);
      return e;
    }
    const link=put(root,'link');link.rel='stylesheet';link.href=css;
    const block=put(root,'details'),head=put(block,'summary');
    block.open=m.open;block.addEventListener('toggle',()=>{if(valid())m.open=block.open});
    put(head,'strong',l[0]);const counter=put(head,'span','','count');
    const body=put(block,'div',undefined,'body');
    put(body,'p',l[1]);
    const rows=put(body,'ul'),composer=put(body,'div',undefined,'compose');
    const field=put(composer,'textarea');
    field.rows=2;field.maxLength=120;field.autocomplete='off';field.spellcheck=false;
    field.placeholder=l[2];field.setAttribute('aria-label',l[2]);field.value=m.draft;
    const add=put(composer,'button',l[3],'add'),examples=put(body,'div',undefined,'examples');
    const status=put(body,'div','','status');status.setAttribute('role','status');
    const w=words[ctx.lang]||words.en;
    let candidates=choices(ctx);
    // Preserve deliberately chosen questions across period changes, while a
    // removed or superseded record must not resurface on the next visit.
    const confirmed=m.items.some(i=>i.ref)&&ctx.days!==30?choices({...ctx,days:30}):candidates;
    m.items=m.items.filter(item=>!item.ref||confirmed.some(c=>c.ref===item.ref)||candidates.some(c=>c.ref===item.ref));
    const refresh=()=>{
      examples.replaceChildren();
      const available=candidates.filter(c=>!m.items.some(r=>r.ref===c.ref||r.q===c.q)).slice(0,3-m.items.length);
      if(!available.length)return;
      put(examples,'b',w[0]);
      for(const item of available){
        const b=put(examples,'button');b.dataset.evidence=item.kind;
        put(b,'span',item.q);put(b,'small',item.source);
        b.addEventListener('click',()=>{
          if(!valid())return;
          candidates=choices(ctx);
          const current=candidates.find(r=>r.ref===item.ref);
          if(!current){refresh();update();status.textContent=w[9];return}
          insert(current.q,current);
        });
      }
    };
    const update=()=>{
      counter.textContent=m.items.length?l[4]+' '+m.items.filter(v=>v.asked).length+'/'+m.items.length:'＋';
      composer.hidden=m.items.length>=3;
      const draft=clean(field.value);
      examples.hidden=composer.hidden||!!draft||!examples.childElementCount;
    };
    function paint(){
      rows.replaceChildren();
      for(const item of m.items){
        const row=put(rows,'li'),label=put(row,'label'),box=put(label,'input');
        box.type='checkbox';box.checked=item.asked;
        const active=item.ref&&confirmed.find(c=>c.ref===item.ref);
        const title=put(label,'span',active?.q||item.q);title.dir='auto';
        if(item.source)put(title,'small',active?.source||item.source);
        box.addEventListener('change',()=>{if(valid()){item.asked=box.checked;update();status.textContent=''}});
        const del=put(row,'button',l[5],'del');del.setAttribute('aria-label',l[5]+' · '+item.q);
        del.addEventListener('click',()=>{
          if(!valid())return;
          const ix=m.items.indexOf(item);if(ix<0)return;
          m.items.splice(ix,1);paint();status.textContent=l[7];
          (rows.children[ix]?.querySelector('button')||head).focus({preventScroll:true});
        });
      }
      refresh();update();
    }
    function insert(raw,candidate){
      if(!valid()||m.items.length>=3)return;
      const q=Array.from(clean(raw)).slice(0,120).join('');
      if(!q){status.textContent=l[9];field.focus();return}
      if(m.items.some(x=>x.q===q)){status.textContent=l[8];return}
      m.items.push({q,asked:false,ref:candidate?.ref,source:candidate?.source});m.draft='';field.value='';field.blur();paint();
      status.textContent=l[6];head.focus({preventScroll:true});
    }
    field.addEventListener('input',()=>{if(valid()){m.draft=field.value.slice(0,120);status.textContent='';update()}});
    add.addEventListener('click',()=>insert(field.value));
    paint();ctx.anchor.after(host);
  }
  function check(){
    const ctx=read();
    if(mounted?.host.isConnected&&same(ctx,mounted.ctx))return;
    retire();
    if(ctx)attach(ctx);
  }
  function start(){
    const app=document.getElementById('app');if(!app)return;
    const changes=new MutationObserver(()=>{if(mounted||(typeof state!=='undefined'&&state.detail==='vet-report'))check()});
    const watch=()=>{changes.observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['data-dp-pet-uid','data-dp-pet-index']});check()};
    watch();
    window.addEventListener('pagehide',()=>{changes.disconnect();retire();sessions=new WeakMap()});
    window.addEventListener('pageshow',watch);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
