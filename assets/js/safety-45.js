/* R46. Owner-only allergy entry shared by private notes and the vet view. Kept outside printable records. */
(()=>{
 'use strict';
 const key='dp45AllergyByUid';
 const locales={
  zht:['用藥與過敏核對','今日有效的用藥計畫','以下僅列飼主確認的計畫，不代表已服用。','沒有可核對的計畫，實際用藥情況待確認。','過敏紀錄','尚未確認','沒有已知過敏','有過敏紀錄','過敏原與曾發生的反應','儲存','更新','清除','取消','確認清除','請填寫過敏紀錄。','已儲存','已清除','未能儲存，請重新開啟後核對。','由飼主填寫，僅存於本機，不附在 PDF。','填寫','更新於'],
  zh:['用药与过敏核对','今日有效的用药计划','以下仅列主人确认的计划，不代表已服用。','没有可核对的计划，实际用药情况待确认。','过敏记录','尚未确认','没有已知过敏','有过敏记录','过敏原与曾发生的反应','保存','更新','清除','取消','确认清除','请填写过敏记录。','已保存','已清除','未能保存，请重新打开后核对。','由主人填写，仅存于本机，不附在 PDF。','填写','更新于'],
  en:['Medications & allergies','Active plans today','These owner-confirmed plans do not show whether a dose was given.','No confirmed active plan found. Please check current medication use.','Allergies','Not confirmed','No known allergies','Allergies reported','Allergen and past reaction','Save','Edit','Clear','Cancel','Confirm removal','Enter the allergy details.','Saved','Cleared','Could not save. Reopen the app and check your entry.','Owner entry. Stored on this device only and excluded from the PDF.','Add','Updated'],
  ja:['投薬・アレルギーの確認','本日有効な投薬予定','飼い主が確認した予定です。投薬済みとは限りません。','確認できる予定がありません。実際の投薬状況は別途ご確認ください。','アレルギー記録','未確認','既知のアレルギーなし','アレルギーあり','アレルゲンと過去の反応','保存','編集','消去','キャンセル','消去する','アレルギーの詳細を入力してください。','保存しました','消去しました','保存できませんでした。アプリを開き直して確認してください。','飼い主が入力した内容はこの端末にのみ保存され、PDF には含まれません。','入力','更新日'],
  ko:['투약 및 알레르기 확인','오늘 유효한 투약 계획','보호자가 확인한 계획입니다. 실제로 투약했는지는 알 수 없습니다.','확인된 계획이 없습니다. 실제 투약 여부는 별도로 확인해 주세요.','알레르기 기록','미확인','알려진 알레르기 없음','알레르기 있음','알레르기 유발 물질 및 과거 반응','저장','수정','삭제','취소','삭제 확인','알레르기 내용을 입력하세요.','저장했어요','삭제했어요','저장하지 못했어요. 앱을 다시 열고 확인해 주세요.','보호자가 입력한 내용은 이 기기에만 저장되며 PDF에는 포함되지 않아요.','입력','수정일']
 };
 const css=document.querySelector('link[rel=stylesheet][href*="safety-45.css"]')?.href||new URL('assets/css/safety-45.css',document.baseURI).href;
 const clean=s=>s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
 const day=()=>iso(new Date());
 const modes=['unknown','none','reported'];
 let current=null;
 function context(){
  try{
   if(typeof state==='undefined'||state.tab!=='health'||!['vet-report','notes'].includes(state.detail)||state.emptyPreview||
      state.dpExternalPublic||!dp335CanWrite()||!dp273IsOwner(state.dog)||
      window.DeepPetPrivacy375?.restricted?.()!==false||window.DeepPetPrivacy375?.browseFixture?.()!==false)return null;
   const main=document.querySelector('#app .app-main[data-dp-pet-uid]');
   const notes=state.detail==='notes';
   const anchor=notes
     ? main?.querySelector('.care-record-page > .row .app-title')?.parentElement
     : main?.querySelector('.dp-vet-page > .vet-period');
   if(notes&&!main?.querySelector('.care-record-page #noteDate'))return null;
   const idx=state.dog,pet=allPets()[idx],uid=main?.dataset.dpPetUid;
   if(!Number.isInteger(idx)||!anchor||!pet||!uid||main.dataset.dpPetIndex!==String(idx))return null;
   if(idx===0?uid!=='DP-210001':!/^DP-[0-9A-F]{16}$/.test(uid)||pet.publicId!==uid||state.petExtras.filter(p=>p?.publicId===uid).length!==1)return null;
   const rawName=state.petOverrides?.[idx]?.name??pet.name;
   const name=typeof rawName==='string'?clean(rawName).slice(0,48):'';
   return {owner:state,anchor,pet,uid,idx,notes,name,lang:state.lang};
  }catch{return null}
 }
 const same=(a,b)=>!!a&&!!b&&a.owner===b.owner&&a.anchor===b.anchor&&a.pet===b.pet&&a.uid===b.uid&&a.idx===b.idx&&a.notes===b.notes&&a.name===b.name&&a.lang===b.lang;
 function read(c){
  const r=c.owner[key]?.[c.uid];
  if(!r||r.uid!==c.uid||r.source!=='owner'||!modes.includes(r.mode)||!dpCareDate(r.date,true)||r.date>day()||
     typeof r.note!=='string'||r.note.length>180||clean(r.note)!==r.note||
     (r.mode==='reported')!==!!r.note)return null;
  return r;
 }
 function plans(c){
  const list=c.owner.medsByDog?.[String(c.idx)],today=day(),names=new Set();
  if(!Array.isArray(list))return [];
  for(const m of list){
   if(!m||m.planOwnerConfirmed!==true||m.planPetUid!==c.uid||m.deleted||m.isDeleted||m.paused||m.stopped||m.discontinued||
     m.active===false||m.sample||m.demo||m.demoTemplate||m.simulated||m.fixture||m.synthetic||m.preset||m.ocrText||m.ocrReviewed||
     !['','manual','owner'].includes(m.source??'')||!['pending','taken','skipped','active'].includes(m.status)||
     typeof m.id!=='string'||!m.id||/demo|sample|fixture|showcase|preset/i.test(m.id)||typeof m.name!=='string'||!clean(m.name)||m.name.length>80||
     [m.petUid,m.ownerPetUid,m.profile?.petUid].some(id=>id!=null&&id!==c.uid)||
     [m.petId,m.ownerPetId,m.profile?.petId,m.profile?.id].some(id=>id!=null&&String(id)!==String(c.idx)))continue;
   try{
    if(!dpMedHasExplicitSchedule(m)||m.startDate>today)continue;
    const until=dpCivilDateAdd(m.startDate,Number(m.days)-1);
    if(!until||until<today||m.endDate!=null&&(!dpCareDate(m.endDate,true)||m.endDate<today))continue;
    names.add(clean(m.name));
   }catch{ /* malformed plans provide no evidence */ }
  }
  return [...names];
 }
 function unmount(){
  if(!current)return;
  clearTimeout(current.timer);current.root.replaceChildren();current.host.remove();current=null;
 }
 function mount(c){
  const t=locales[c.lang]||locales.en;
  const host=document.createElement('div');host.id='dp-safety-45';
  const root=host.attachShadow({mode:'open'});current={c,host,root};
  function valid(){return host.isConnected&&current?.host===host&&same(c,context())}
  function node(parent,tag,label,cls){
   const n=document.createElement(tag);
   if(label!==undefined)n.textContent=label;
   if(cls)n.className=cls;
   parent.append(n);return n;
  }
  const link=node(root,'link');link.rel='stylesheet';link.href=css;
  // One record, one editor, no free-text inference from ordinary notes.
  const wrap=node(root,c.notes?'section':'details',undefined,'safety');
  const summary=c.notes?null:node(wrap,'summary');
  const box=node(wrap,'section',undefined,'body');
  const detail=node(box,'section',undefined,'record');
  const status=node(box,'p',undefined,'msg');status.setAttribute('role','status');
  const medication=c.notes?null:node(box,'section',undefined,'plans');
  let explanation,list;
  if(medication){
   node(medication,'h3',t[1]);
   explanation=node(medication,'p');list=node(medication,'ul');
  }
  function refreshHeader(){
   const r=read(c),reported=r?.mode==='reported';
   wrap.classList.toggle('flagged',reported);
   if(!summary)return;
   summary.replaceChildren();
   const text=node(summary,'span',undefined,'headline');
   node(text,'span',t[0]+(reported&&c.name?' · '+c.name:''));
   if(reported)node(text,'span',r.note,'priority').dir='auto';
  }
  function showPlans(){
   if(!valid()||c.notes||!wrap.open)return;
   clearTimeout(current.timer);
   const next=new Date();next.setHours(24,0,0,0);
   current.timer=setTimeout(showPlans,Math.max(1000,next.getTime()-Date.now()+50));
   list.replaceChildren();const names=plans(c);
   explanation.textContent=names.length?t[2]:t[3];
   for(const name of names)node(list,'li',name);
  }
  function action(bar,label,cls,on){
   const b=node(bar,'button',label,cls);b.type='button';b.addEventListener('click',()=>{if(valid())on()});return b;
  }
  function commit(next){
   if(!valid())return;
   let ok=false;
   try{
    ok=dpRootCommit([key],()=>{
     const store=state[key];
     if(store!=null&&(typeof store!=='object'||Array.isArray(store)))throw Error('Invalid local workspace');
     const records={...(store||{})};
     if(next)records[c.uid]=next;else delete records[c.uid];
     if(Object.keys(records).length)state[key]=records;else delete state[key];
    });
   }catch{}
   if(!ok){status.textContent=t[17];return}
   refreshHeader();draw();status.textContent=next?t[15]:t[16];
  }
  function draw(edit=false,confirm=false){
   const r=read(c);status.textContent='';detail.replaceChildren();
   const header=node(detail,'div',undefined,'heading');
   const title=node(header,'div');
   node(title,'h3',t[4]+(c.name?' · '+c.name:''));
   if(!edit){
    node(title,'strong',t[5+modes.indexOf(r?.mode||'unknown')],r?.mode==='reported'?'sr-only':'');
    if(!confirm)action(header,r?t[10]:t[19],'edit',()=>draw(true));
    if(r?.mode==='reported')node(detail,'div',r.note,'note').dir='auto';
    if(!c.notes)node(detail,'p',t[18]);
    if(confirm){
     const bar=node(detail,'div',undefined,'actions');
     action(bar,t[12],'cancel',()=>draw());
     action(bar,t[13],'confirm',()=>commit(null));
    }else if(c.owner[key]?.[c.uid]!=null){
     const meta=node(detail,'div',undefined,'meta');
     if(r)node(meta,'small',t[20]+' '+r.date);
     action(meta,t[11],'clear',()=>draw(false,true));
    }
   }else{
    const pick=node(detail,'select');pick.setAttribute('aria-label',t[4]);
    modes.forEach((mode,i)=>node(pick,'option',t[i+5]).value=mode);
    pick.value=r?.mode||'unknown';
    const note=node(detail,'textarea');note.value=r?.note||'';note.placeholder=t[8];note.setAttribute('aria-label',t[8]);note.rows=3;note.maxLength=180;note.autocomplete='off';note.spellcheck=false;
    const sync=()=>{note.hidden=pick.value!=='reported';status.textContent=''};
    pick.addEventListener('change',sync);sync();
    node(detail,'p',t[18]);
    const bar=node(detail,'div',undefined,'actions');
    action(bar,t[12],'cancel',()=>draw());
    action(bar,t[9],'save',()=>{
     const mode=pick.value,value=mode==='reported'?clean(note.value):'';
     if(!modes.includes(mode)||mode==='reported'&&(!value||value.length>180)){status.textContent=t[14];note.focus();return}
     commit({uid:c.uid,mode,note:value,source:'owner',date:day()});
    });
   }
  }
  refreshHeader();
  if(c.notes){
   c.anchor.after(host);draw();
  }else{
   wrap.addEventListener('toggle',()=>{
    if(!valid())return;
    refreshHeader();
    if(wrap.open){showPlans();draw()}else{clearTimeout(current.timer);detail.replaceChildren();list.replaceChildren();status.textContent=''}
   });
   c.anchor.before(host);
  }
 }
 function reconcile(){
  const c=context();
  if(current?.host.isConnected&&same(c,current.c))return;
  unmount();if(c)mount(c);
 }
 function start(){
  const app=document.getElementById('app');if(!app)return;
  const observer=new MutationObserver(()=>{if(current||typeof state!=='undefined'&&['vet-report','notes'].includes(state.detail))reconcile()});
  const watch=()=>{observer.observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-dp-pet-uid','data-dp-pet-index']});reconcile()};
  watch();window.addEventListener('pagehide',()=>{observer.disconnect();unmount()});window.addEventListener('pageshow',watch);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
