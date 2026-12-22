/* Candidate additions: actual birth date, optional dimensions, non-clinical care reminders.
 * LAFA's illustrative appointments remain a distinct, read-only scenario. Never save them as actual medication or veterinary records. */
(function(root){'use strict';
 const U=root.DeepPetUnifiedDeep,L=(tw,zh,en,ko)=>({zht:tw,zh,en,ko})[state.lang]||en;
 const today=()=>iso(localDate());
 const birthdayWindow=(birth,date)=>{if(!U.validBirthDate(birth)||birth>date||!U.validBirthDate(date))return null;let year=+date.slice(0,4),next=U.anniversary(birth,year);if(next<date)next=U.anniversary(birth,++year);const days=Math.round((Date.parse(next)-Date.parse(date))/86400000);return {date:next,days,age:year-Number(birth.slice(0,4))};};
 function birthday(){if(state.emptyPreview||selectedBlank())return null;const d=currentDog(),b=birthdayWindow(d.birthDate,today());if(!b||b.days>7)return null;
  return {...b,name:d.name,title:b.days===0?L('今天是寵物生日！','今天是宠物生日！','Happy birthday!','오늘은 반려동물의 생일이에요!'):L('寵物生日快到了','宠物生日快到了','Birthday coming up','반려동물 생일이 다가와요'),detail:b.days===0?L(`${d.name} 今天滿 ${b.age} 歲。`,`${d.name} 今天满 ${b.age} 岁。`,`${d.name} turns ${b.age} today.`,`${d.name}의 ${b.age}번째 생일이에요.`):L(`${d.name} 距離 ${b.age} 歲生日還有 ${b.days} 天。`,`${d.name} 距离 ${b.age} 岁生日还有 ${b.days} 天。`,`${d.name} turns ${b.age} in ${b.days} day(s).`,`${d.name}의 ${b.age}번째 생일까지 ${b.days}일 남았어요.`)};
 }
 const seenMemory=new Set(),pending=new Set();
 function popup(){if(state.tab!=='home'||state.detail||state.modal||document.querySelector('#dp-intro-root')||document.querySelector('.dp-gallery-loading'))return;const b=birthday();if(!b)return;
  const key=`dp224:birthday:${dpPetId(state.dog)}:${b.date}:${b.days===0?'day':'week'}`;if(seenMemory.has(key)||pending.has(key))return;
  try{if(localStorage.getItem(key))return;}catch{}
  pending.add(key);setTimeout(()=>{pending.delete(key);if(state.tab!=='home'||state.detail||state.modal||document.querySelector('#dp-intro-root'))return;const now=birthday();if(!now||`dp224:birthday:${dpPetId(state.dog)}:${now.date}:${now.days===0?'day':'week'}`!==key)return;toast(now.title+' · '+now.detail);seenMemory.add(key);try{localStorage.setItem(key,'1');}catch{}},800);
 }
 // Actual appointments retain their own existing workflow. These illustrative
 // schedule items only appear for LAFA while a generated-waveform day is selected.
 // They are not real prescriptions, completed vaccinations or exam results.
 function scenario(){if(state.emptyPreview||state.dog!==0||!root.DeepPetMiloAdaptiveScores?.usesFixture(today()))return [];
  const base='2026-11-27',day=today();if(day<base)return [];
  const rec=[
   {id:'care-review',offset:0,page:'med',icon:'med',title:L('用藥安排確認','用药安排确认','Review medication schedule','복약 일정 확인'),time:'19:00'},
   {id:'next-med',offset:1,page:'med',icon:'med',title:L('下次用藥時間確認','下次用药时间确认','Confirm next medication time','다음 복약 시간 확인'),time:'19:00'},
   {id:'vax',offset:3,page:'vaccines',icon:'vaccine',title:L('下次疫苗接種安排','下次疫苗接种安排','Upcoming vaccination visit','다음 예방접종 일정'),time:'10:30'},
   {id:'exam',offset:7,page:'reports',icon:'report',title:L('下次定期體檢安排','下次定期体检安排','Upcoming routine checkup','다음 정기검진 일정'),time:'14:00'},
   {id:'exam-followup',offset:12,page:'reports',icon:'report',title:L('體檢結果回顧安排','体检结果回顾安排','Review checkup results','검진 결과 확인 일정'),time:'11:00'}];
  return rec.map(r=>{const date=U.dateAdd(base,r.offset);return {...r,date,type:'preview-care',priority:5,detail:dpFullDate(date)+' · '+r.time+' · '+L('待確認行程，非實際預約或醫囑','待确认行程，非实际预约或医嘱','Unconfirmed schedule, not a booking or prescription','확인되지 않은 일정이며 실제 예약 또는 처방이 아닙니다.'),source:'synthetic-care-scenario'};}).filter(r=>r.date>=day).sort((a,b)=>a.date.localeCompare(b.date));
 }
 const oldToday=dpTodayCareItems,oldUpcoming=dpUpcomingCareItems;
 // Advance planning tasks are not overdue medication or medical emergencies.
 dpTodayCareItems=function(){const now=today(),items=scenario();const review=items.filter(x=>x.date===now||(['vax','exam'].includes(x.id)&&x.date>now&&x.date<=U.dateAdd(now,7))).map(x=>x.date===now?x:{...x,appointmentDate:x.date,date:now,title:x.id==='vax'?L('確認近期疫苗安排','确认近期疫苗安排','Review upcoming vaccination','예방접종 예정 확인'):L('確認近期體檢安排','确认近期体检安排','Review upcoming checkup','정기검진 예정 확인')});const base=oldToday();return [...base,...review.filter(x=>!(x.page==='med'&&base.some(y=>y.type==='med')))].sort((a,b)=>a.priority-b.priority);};
 dpUpcomingCareItems=function(){const b=birthday(),items=[...oldUpcoming(),...scenario().filter(x=>x.date>today())];if(b&&b.days>0)items.push({id:'birthday-'+b.date,date:b.date,time:'',page:'birthday',icon:'heart',type:'birthday',title:b.title,detail:b.detail});return items.sort((a,b)=>a.date.localeCompare(b.date)||String(a.time||'').localeCompare(String(b.time||''))).slice(0,40);};
 // View read-only reminder details, no accidental confirmation of an illustrative prescription.
 const todayAttrs=dpTodayActionClickAttrs;dpTodayActionClickAttrs=function(item){if(item.type==='preview-care')return `data-action="dp224-preview-care" data-id="${esc(item.id)}"`;return todayAttrs(item);};
 const markup=dpUpcomingCareMarkup;dpUpcomingCareMarkup=function(items){return items.map(x=>x.type==='preview-care'||x.type==='birthday'?`<button type="button" class="care-action dp-upcoming-action" data-action="${x.type==='birthday'?'dp224-birthday':'dp224-preview-care'}" data-id="${esc(x.id)}"><span class="care-action-icon">${vicon(x.icon,18)}</span><span class="grow"><b>${esc(x.title)}</b><small>${esc(x.detail)}</small></span>${vicon('chev',17)}</button>`:markup([x])).join('')||markup([]);};
 // Read-only task details use the same return handler as the other Home sheets.
 // Keep only an ID and the initiating context. Never copy a schedule into records.
 let reminder;
 function taskRow(){
  if(!reminder||reminder.pet!==dpPetId(state.dog)||reminder.epoch!==state.dpPetEpoch||
    state.emptyPreview||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.())return null;
  return reminder.kind==='birthday'?birthday():scenario().find(r=>r.id===reminder.id);
 }
 root.dp46Reminder=()=>{
  const r=taskRow();
  if(!r)return null;
  const labels={
   'care-review':'投薬予定の確認','next-med':'次回の投薬予定','vax':'次回の予防接種',
   'exam':'次回の定期健診','exam-followup':'健診結果の確認'
  };
  const personal=reminder.kind==='birthday';
  const title=state.lang!=='ja'?r.title:personal?'誕生日のお知らせ':labels[r.id]||r.title;
  const desc=personal?(state.lang==='ja'?r.age+'歳のお誕生日です。':r.detail):
   dp42Words('這是待確認的行程，尚未預約，也不是醫囑。','这是待确认的行程，尚未预约，也不是医嘱。','This proposed time is unconfirmed. It does not indicate a booking or a prescription.','未確定の予定です。予約や獣医師の指示ではありません。','미확정 일정입니다. 실제 예약이나 처방이 아닙니다.');
  const text=esc(dpFullDate(r.date)+(r.time?' · '+r.time:''));
  return {title:esc(title),body:'<section class="dp46-task-info"><strong>'+esc(currentDog()?.name||'')+'</strong><p>'+text+'</p><small>'+esc(desc)+'</small></section>'};
 };
 const action=onAction;onAction=function(el){
  const a=el?.dataset?.action;
  if(a!=='dp224-birthday'&&a!=='dp224-preview-care')return action.apply(this,arguments);
  reminder={kind:a==='dp224-birthday'?'birthday':'care',pet:dpPetId(state.dog),epoch:state.dpPetEpoch,id:el.dataset.id};
  if(taskRow())openModal('dp46-reminder');
 };
 // R46. A background repaint must not replace an active profile form. Tie
 // the draft to its current DOM node, pet identity, selection epoch and route.
 // No unsaved values are copied, cached or shared with another session.
 const forms=new WeakMap();
 function profileRoute(){
  if(!['pet-add','edit-pet'].includes(state.modal)||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.()||
      (state.tab==='me'&&['dp903-profile','dp903-garden','chat'].includes(state.detail))||
      (state.modal==='edit-pet'&&!dp227CanEditProfile()))return null;
  return JSON.stringify([state.modal,state.tab,state.detail||'',state.lang,!!state.emptyPreview,state.dog,
   state.dpPetEpoch||0,state.emptyPreview?null:dpPetId(state.dog)]);
 }
 const modal=renderModal;renderModal=function(...args){
  const route=profileRoute(),prior=route&&document.querySelector('#overlay-root [data-dp45-profile]');
  if(prior&&forms.get(prior)===route){
   root.DeepPetLive46?.refresh?.();
   return;
  }
  const r=modal.apply(this,args);
  if(!['pet-add','edit-pet'].includes(state.modal))return r;
  const active=document.querySelector('#overlay-root [data-dp45-profile]');
  if(active&&route&&route===profileRoute())forms.set(active,route);
  const pre=state.modal==='pet-add'?'addPet':'pet',dob=document.getElementById(pre+'BirthDate'),age=document.getElementById(pre==='addPet'?'addPetAge':'petAgeInput');if(!dob||!age)return r;let estimate=dob.value?'':age.value;const sync=()=>{const a=U.ageOnDate(dob.value,today());if(Number.isFinite(a)){if(!age.readOnly)estimate=age.value;age.readOnly=true;age.value=String(Math.round(a*10)/10);}else if(age.readOnly){age.readOnly=false;age.value=estimate;}};dob.addEventListener('change',sync);dob.addEventListener('input',sync);if(dob.value)sync();return r;};
 const renderBefore=render;render=function(...args){const r=renderBefore.apply(this,args);try{popup();}catch(e){console.warn('Birthday reminder',e);}return r;};
 root.DeepPetProfileCare224=Object.freeze({birthdayWindow,birthday,scenario});
})(window);
