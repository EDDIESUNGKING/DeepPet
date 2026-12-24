/* V10.326: device-neutral cumulative step timeline. No goals, no score changes. */
(function(root){'use strict';
const DAY=86400000,HOUR=3600000,OFFSET=28800000,F=Number.isFinite;
const validDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&F(Date.parse(d+'T00:00:00+08:00'))&&new Date(Date.parse(d+'T00:00:00+08:00')+OFFSET).toISOString().slice(0,10)===d;
const start=d=>Date.parse(d+'T00:00:00+08:00');const dayAt=t=>new Date(t+OFFSET).toISOString().slice(0,10);const shift=(d,n)=>dayAt(start(d)+n*DAY);
function createLedger(){const streams=new Map();
 function put(r){
  if(!r||!validDay(r.day)||!Number.isSafeInteger(r.timestampMs)||!Number.isSafeInteger(r.steps)||r.steps<0||typeof r.key!=='string'||!r.key)return false;
  const off=r.timestampMs-start(r.day);
  if(off<0||off>DAY||(off===DAY&&r.dayFinal!==true))return false;
  let days=streams.get(r.key);
  if(!days){days=new Map();streams.set(r.key,days);}
  let d=days.get(r.day);
  if(!d){
   d={last:null,lastGood:null,ends:new Map(),invalid:false,mode:null,wearVerified:false};
   days.set(r.day,d);
   for(const old of [...days.keys()].sort().slice(0,Math.max(0,days.size-45)))days.delete(old);
  }
  const cumulative=r.counterMode==='day-cumulative'&&r.offsetMinutes===480;
  const qualified=cumulative&&r.quality===true&&r.contactGood===true;
  // Never compare a per-packet increment, another day's counter or a
  // poor-quality value with a verified cumulative total. A valid packet can
  // supersede an unusable packet at the same instant, but not a valid one.
  if(d.last&&(r.timestampMs<d.last.timestampMs||
    (r.timestampMs===d.last.timestampMs&&(d.last.qualified||!qualified))))return false;
  if(qualified&&d.lastGood!==null&&r.steps<d.lastGood){d.invalid=true;return false;}
  d.last={timestampMs:r.timestampMs,qualified};
  if(r.quality===false||r.contactGood===false)d.mode=false;
  if(!cumulative)return true;
  if(d.mode===null)d.mode=qualified;
  else if(!qualified)d.mode=false;
  if(!qualified)return true;
  d.lastGood=r.steps;
  if(off%HOUR===0){
   if(off===0&&r.steps!==0)d.invalid=true;
   d.ends.set(off/HOUR,r.steps);
  }
  if(off===DAY)d.wearVerified=r.wearCoverageVerified===true&&r.wearSeconds===86400;
  return true;
 }
 function get(key,day){
  const d=streams.get(key)?.get(day);
  const bins=Array(24).fill(null);
  if(!d?.last)return {total:null,bins,latest:null,cutoff:null,complete:false};
  // Retain the timestamp even when there is no usable count. An invalid
  // measurement must never cause a switch back to demonstration steps.
  const usable=d.last.qualified&&!d.invalid;
  const timed=usable&&d.mode;
  if(timed)for(let i=0;i<24;i++){
   if(d.ends.has(i)&&d.ends.has(i+1)&&d.ends.get(i+1)>=d.ends.get(i))bins[i]=d.ends.get(i+1)-d.ends.get(i);
  }
  const cutoff=timed?[...d.ends.keys()].filter(x=>x>0).sort((a,b)=>b-a)[0]??null:null;
  return {total:usable?d.lastGood:null,bins,latest:d.last.timestampMs,cutoff,
    complete:cutoff===24&&d.ends.get(0)===0&&d.wearVerified};
 }
 function compare(key,day){const d=get(key,day);if(d.cutoff===null)return null;const map=streams.get(key),a=map.get(day),b=map.get(shift(day,-1));const h=d.cutoff;if(!b||!b.mode||!b.last?.qualified||b.invalid||!b.ends.has(h)||!a.ends.has(0)||!b.ends.has(0))return null;const v=a.ends.get(h),p=b.ends.get(h);return {hour:h,delta:v-p,percent:p>0?Math.round((v-p)*100/p):null};}
 function recent(key,day){const map=streams.get(key);if(!map)return null;const past=[...map.keys()].filter(x=>x<day).sort().reverse();const last3=[1,2,3].map(n=>get(key,shift(day,-n)));if(last3.some(x=>!x.complete))return null;const earlier=past.filter(x=>x<shift(day,-3)).slice(0,14).map(x=>get(key,x));if(earlier.length!==14||earlier.some(x=>!x.complete))return null;const counts=earlier.map(x=>x.total).sort((a,b)=>a-b),median=(counts[6]+counts[7])/2;if(median<=0)return null;const avg=last3.reduce((n,x)=>n+x.total,0)/3;return {delta:Math.round((avg-median)*100/median),allLower:last3.every(x=>x.total<median)};}
 return {put,get,compare,recent};}
// Optional adapter helper: an independently validated one-second step increment can veto a quiet flag.
// Never establishes sleep or creates a motion index. Not connected to the scoring engine until factory mapping is verified.
function restEvidence(r){if(!r||r.mappingVerified!==true||r.quality!==true||r.contactGood!==true||!Number.isSafeInteger(r.timestampMs)||r.timestampMs%1000!==0||typeof r.moving!=='boolean'||!Number.isSafeInteger(r.stepIncrement)||r.stepIncrement<0)return 'unknown';return r.moving||r.stepIncrement>0?'moving':'quiet';}
const ledger=createLedger();root.DeepPetSteps326=Object.freeze({createLedger,ledger,dayAt,shift,validDay,restEvidence});
if(typeof document==='undefined'||typeof state==='undefined')return;
const ja={'步數紀錄':'歩数の記録','返回':'戻る','前一天':'前日','後一天':'翌日','當日累計步數':'当日の合計歩数','截至':'時点','較昨日':'前日比','每小時步數':'時間ごとの歩数','每小時步數曲線':'時間ごとの歩数グラフ','尚無有效分時步數紀錄':'有効な時間別歩数がありません','僅顯示已核對的完整時段；缺少的時段不連線。':'確認済みの時間帯のみを表示し、欠測区間は結びません。','最近3天步數較寵物平日基準低':'直近3日間は通常より歩数が少なめです','留意日常活動變化。':'日々の活動の変化にご注意ください。'};
 const L=(a,b,c,d)=>({zht:a,zh:b,en:c,ko:d,ja:ja[a]})[state.lang]||c;const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function key(){if(selectedBlank()||state.dpExternalPublic||!state.connectedId)return null;return JSON.stringify([Number(state.dog),typeof dpPetId==='function'?dpPetId(state.dog):String(state.dog),state.connectedId]);}
let dialog=null,origin=null,shownDay=null,shownKey=null,timer=null;const current=()=>dayAt(Date.now());
const fmt=n=>Number.isSafeInteger(n)?n.toLocaleString(state.lang==='ko'?'ko':state.lang==='en'?'en':'zh'):'—';
function snapshot(day=current()){const k=key();return k?ledger.get(k,day):{total:null,bins:Array(24).fill(null),latest:null,cutoff:null,complete:false};}
// A single preloaded, non-measured day for the internal LAFA presentation only.
const previewBins=Object.freeze([0, 0, 0, 0, 0, 30, 160, 760, 530, 220, 110, 70, 125, 100, 95, 135, 220, 560, 790, 550, 190, 120, 50, 11]);
function previewAllowed(day=current()){if(root.DeepPetInternalPartner313!==true||selectedBlank()||state.dpExternalPublic||Number(state.dog)!==0||root.DeepPetPresentationMode299?.eligible?.()!==true||day!==current())return false;if(state.connectedId&&!/^DP-(?:VIRTUAL-|BT(?:-|$)|4G(?:-|$))/i.test(state.connectedId))return false;if(root.DeepPetLiveRadioSession?.bound?.(0,state.connectedId)===true||root.DeepPetLiveRadioSession?.matches?.(0,state.connectedId)===true)return false;const s=snapshot(day);return s.latest===null&&s.total===null;}
function chart(bins){const known=bins.filter(Number.isFinite);if(!known.length)return '';const max=Math.max(1,...known),scale=Math.max(1,Math.ceil(max/4)),top=scale*4,x=i=>41+i*10.8,y=v=>118-v/top*100;let d='',last=false;for(let i=0;i<24;i++){const v=bins[i];if(!F(v)){last=false;continue;}d+=(last?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)+' ';last=true;}return `<svg viewBox="0 0 316 147" class="dp326-chart" role="img" aria-label="${E(L('每小時步數曲線','每小时步数曲线','Hourly steps chart','시간별 걸음 수'))}">${[0,1,2,3,4].map(i=>`<path d="M36 ${y(i*scale)}H303" stroke="#e6e8f0"/><text x="30" y="${y(i*scale)+4}" text-anchor="end">${i*scale}</text>`).join('')}<path d="${d}" fill="none" stroke="#6856ce" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>${bins.map((v,i)=>F(v)?`<circle cx="${x(i)}" cy="${y(v)}" r="2.7" fill="#6856ce"><title>${String(i).padStart(2,'0')}:00 – ${String(i+1).padStart(2,'0')}:00 · ${fmt(v)}</title></circle>`:'').join('')}${[0,6,12,18,23].map(i=>`<text x="${x(i)}" y="139" text-anchor="middle">${String(i).padStart(2,'0')}:00</text>`).join('')}</svg>`;}
// The untimed preset belongs to the same display day as the Home card.
 // Never re-date a recorded step, or use a showcase day as a ledger key.
 let presetDay=null,token=0,pending=false;
 const limit=()=>presetDay||current();
 function close(popped=false){
  if(!dialog)return;
  const owned=!!token&&history.state?.dp46Steps===token;
  token=0;presetDay=null;
  if(dialog?.open)dialog.close();dialog?.remove();dialog=null;origin?.focus?.({preventScroll:true});origin=null;shownDay=null;shownKey=null;
  if(owned&&popped!==true){
   pending=true;
   const done=()=>{pending=false;root.removeEventListener('popstate',done,true);};
   root.addEventListener('popstate',done,true);
   try{history.back();}catch{done();}
   setTimeout(done,650);
  }
 }
function renderDialog(){if(!dialog?.open)return;if(state.tab!=='home'||state.detail||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.()||shownKey!==key()){close();return;}const demo=presetDay!==null&&shownDay===presetDay&&previewAllowed();
 const s=presetDay?{total:null,bins:Array(24).fill(null)}:snapshot(shownDay),k=presetDay?null:key();const prior=k?ledger.compare(k,shownDay):null,recent=k&&shownDay===current()?ledger.recent(k,shownDay):null;const total=s.total??(demo?4826:null);const sign=n=>n>0?'+'+fmt(n):fmt(n);const plot=chart(demo?previewBins:s.bins);const hour=prior?String(prior.hour).padStart(2,'0')+':00':'';const body=dialog.querySelector('.dp326-body');
  const scorePanel=root.DP47?.stepsHTML?.({date:shownDay,presetDay,demo,count:total})||'';
  body.innerHTML=`<div class="dp326-date"><button type="button" data-dp326-date="-1" aria-label="${L('前一天','前一天','Previous day','전날')}">‹</button><b>${E(presetDay?root.DP54Date.display(shownDay):shownDay)}</b><button type="button" data-dp326-date="1" ${shownDay>=limit()?'disabled':''} aria-label="${L('後一天','后一天','Next day','다음 날')}">›</button></div><div class="dp326-total ${scorePanel?'dp47-has-step':''}"><div class="dp47-step-number"><small>${L('當日累計步數','当日累计步数','Daily steps','하루 걸음 수')}</small><strong>${fmt(total)}</strong>${prior?`<p>${E(L('截至','截至','Through','기준'))} ${hour} · ${E(L('較昨日','较昨日','vs yesterday','어제 대비'))} ${sign(prior.delta)}${prior.percent!==null?' ('+(prior.percent>0?'+':'')+prior.percent+'%)':''}</p>`:''}</div>${scorePanel}</div><section class="dp326-plot"><h3>${L('每小時步數','每小时步数','Hourly steps','시간별 걸음 수')}</h3>${plot||`<p class="dp326-empty">${L('尚無有效分時步數紀錄','暂无有效分时步数记录','No hourly step records yet','유효한 시간별 걸음 기록이 없습니다')}</p>`}${plot?`<small>${demo?(state.lang==='ja'?'1日の歩数の例です。':L('這是一天的步數範例。','这是一天的步数示例。','Example of one day’s steps.','하루 걸음 수 예시입니다.')):L('僅顯示已核對的完整時段；缺少的時段不連線。','仅显示已核对的完整时段；缺少的时段不连线。','Verified complete hours only; gaps are not joined.','확인된 전체 시간만 표시하며 누락 구간은 연결하지 않습니다.')}</small>`:''}</section>${recent&&recent.allLower&&recent.delta<=-30?`<p class="dp326-note">${L('最近3天步數較寵物平日基準低','最近3天步数较宠物平日基准低','Steps have been below your pet’s usual level for 3 days','최근 3일 걸음 수가 반려동물의 평소 기준보다 적습니다')} ${Math.abs(recent.delta)}% · ${L('留意日常活動變化。','留意日常活动变化。','Observe changes in daily activity.','일상 활동의 변화를 살펴보세요.')}</p>`:''}`;}
function open(el){if(pending||dialog||state.tab!=='home'||state.detail||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.())return;origin=el;
  const day=root.DP47?.stepPresetDate?.()??(previewAllowed()&&typeof localDate==='function'&&typeof iso==='function'?iso(localDate()):null);
  presetDay=day&&validDay(day)?day:null;
  shownDay=limit();shownKey=key();dialog=document.createElement('dialog');dialog.id='dp326-steps-dialog';dialog.setAttribute('aria-label',L('步數紀錄','步数记录','Step history','걸음 기록'));dialog.innerHTML=`<header><button type="button" data-dp326-close aria-label="${L('返回','返回','Back','뒤로')}">‹</button><h2>${L('步數紀錄','步数记录','Step history','걸음 기록')}</h2><span></span></header><div class="dp326-body"></div>`;document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.hasAttribute('data-dp326-close'))close();else if(b?.dataset.dp326Date){shownDay=shift(shownDay,Number(b.dataset.dp326Date));renderDialog();dialog.scrollTop=0;}else if(e.target===dialog)close();});dialog.showModal();renderDialog();
  const visit=root.DeepPetNavigation46?.stamp?.();
  if(visit&&history.pushState){
   try{token=Date.now();history.pushState({...visit,dp46Steps:token},'');}
   catch{token=0;}
  }
 }
function update(){if(timer!==null)return;timer=setTimeout(()=>{timer=null;root.DeepPetExperience294?.syncSteps?.();renderDialog();root.dispatchEvent(new Event("dp47-steps"));},1000);}
function accept(r){if(!r||r.source!=='real'||r.mappingVerified!==true||!Number.isInteger(r.petIndex)||!root.DeepPetLiveRadioSession?.bound?.(r.petIndex,r.deviceId)||!validDay(r.day)||!Number.isSafeInteger(r.timestampMs)||r.timestampMs>Date.now()+1000)return false;const k=JSON.stringify([r.petIndex,typeof dpPetId==='function'?dpPetId(r.petIndex):String(r.petIndex),r.deviceId]);
 const ok=ledger.put({...r,key:k});
 // A newer packet with a lower counter invalidates the previous total even
 // though put rejects the packet. Clear that total in both open views.
 if(ok)update();
 else{
  const d=ledger.get(k,r.day);
  if(d.latest!==null&&d.total===null)update();
 }
 return ok;
}
function reconcile(){if(dialog&&(state.tab!=='home'||state.detail||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.()||shownKey!==key()))close();}
// Optional notes use the existing owner journal and its existing persistence transaction.
const doseKey=r=>JSON.stringify([r.id,r.date,r.time||'',r.timestamp]);
const actualDoses=()=>{if(selectedBlank()||state.dpExternalPublic||root.DeepPetPresentationMode299?.eligible?.()===true||typeof dp273IsOwner!=='function'||!dp273IsOwner(Number(state.dog)))return [];const plans=typeof dpMedicationSchedules==='function'?dpMedicationSchedules():[];return (state.medHistoryByPet?.[String(state.dog)]||[]).filter(r=>r.status==='taken'&&typeof r.id==='string'&&typeof r.timestamp==='string'&&Number.isFinite(Date.parse(r.timestamp))&&r.sample!==true&&!/^(demo-|sample-|showcase-|dp-showcase-)/i.test(r.id)&&!plans.some(m=>m.id===r.id&&m.sample===true)).sort((a,b)=>String(b.timestamp).localeCompare(String(a.timestamp))).slice(0,8);};
function medMarkup(){const doses=actualDoses();const title=L('用藥前後觀察','用药前后观察','Medication observations','투약 전후 관찰');const note=L('記下食慾、活動或安靜時的心肺變化，供日後比較；不代表藥物療效。','记下食欲、活动或安静时的心肺变化，供日后比较；不代表药物疗效。','Note appetite, activity or resting heart and breathing changes for comparison, not evidence of drug effect.','식욕, 활동 또는 안정 시 심박·호흡 변화를 기록하세요. 약효를 판단하는 것은 아닙니다.');return `<details class="dp326-med-note"><summary>${E(title)}</summary><p>${E(note)}</p>${doses.length?`<label class="dp326-med-label">${L('已確認的用藥紀錄','已确认的用药记录','Confirmed dose','확인된 투약 기록')}<select data-dp326-dose class="form-control">${doses.map(r=>`<option value="${E(doseKey(r))}">${E(r.name)} · ${E(r.date)} ${E(r.time||'')}</option>`).join('')}</select></label><textarea class="form-control" data-dp326-observation rows="2" maxlength="400" placeholder="${E(L('輸入觀察（選填）','输入观察（选填）','Add an optional observation','관찰 내용 (선택)'))}"></textarea><button type="button" class="cta secondary" data-dp326-save="${E(String(state.dog))}">${L('儲存觀察','保存观察','Save note','기록 저장')}</button>`:''}</details>`;}
function saveNote(button){if(state.tab!=='health'||state.detail!=='med'||String(state.dog)!==button.dataset.dp326Save||state.dpExternalPublic)return;const host=button.closest('.dp326-med-note'),text=host?.querySelector('[data-dp326-observation]')?.value.trim(),dose=host?.querySelector('[data-dp326-dose]')?.value,r=actualDoses().find(x=>doseKey(x)===dose);if(!r||!text||text.length>400||typeof dpCareCommit!=='function'||typeof notesForDog!=='function')return;const key=String(state.dog),date=iso(localDate()),time=new Date().toTimeString().slice(0,5),cat=L('用藥觀察','用药观察','Medication observation','투약 관찰');const ok=dpCareCommit([['notesByDog',key]],()=>{notesForDog().push({id:'med-observation-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),date,time,cat,catCode:5,text:`${r.name} · ${r.date} ${r.time||''} · ${text}`,medObservation:true,doseRecord:{id:r.id,date:r.date,time:r.time||'',confirmedAt:r.timestamp}});});if(ok){host.querySelector('[data-dp326-observation]').value='';if(typeof toast==='function')toast(L('已儲存至其他健康紀錄','已保存至其他健康记录','Saved to care notes','건강 기록에 저장됨'));}else if(typeof toast==='function')toast(L('儲存失敗，請重試','保存失败，请重试','Could not save. Try again.','저장 실패. 다시 시도하세요.'));}
root.DeepPetStepsView326=Object.freeze({accept,snapshot,open,close,update,chart,renderDialog,current,reconcile,medMarkup,previewAllowed});
root.addEventListener('click',e=>{const save=e.target.closest?.('#app [data-dp326-save]');if(save){e.preventDefault();e.stopImmediatePropagation();saveNote(save);return;}const el=e.target.closest?.('#app .dp294-steps[data-dp326-steps]');if(!el)return;e.preventDefault();e.stopImmediatePropagation();open(el);},true);
})(typeof window==='undefined'?globalThis:window);
