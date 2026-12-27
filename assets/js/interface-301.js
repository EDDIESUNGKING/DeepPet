/* V10.301 scoped visual and navigation fixes. No physiological score math. */
(function(root){'use strict';
const L=(tw,cn,en,ko,ja)=>({zht:tw,zh:cn,en,ko,ja})[state.lang]||en;
const set=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v;};
const showroom=()=>root.DeepPetPresentationMode299?.eligible?.()===true&&!state.emptyPreview&&!state.dpExternalPublic;
const visited=new Set();
function seed(){if(Number(state.dog)!==0||typeof dp301LafaWalkthrough!=='function'||!dp301LafaWalkthrough(0)||!showroom()||!['health','home','me'].includes(state.tab))return;const k=String(state.dog)+'|'+iso(localDate());if(visited.has(k))return;try{if(typeof dpEnsureShowcaseMeals==='function')dpEnsureShowcaseMeals();if(typeof dpEnsureShowcaseCareRecords==='function')dpEnsureShowcaseCareRecords();visited.add(k);}catch(e){console.warn('LAFA preset records',e);}}
function labels(main){for(const e of main.querySelectorAll('b,strong,h2,h3,.dp928-metric-grid small,.dp-lane-copy small')){if(e.childElementCount||e.closest('.hero-name,.pet-name,[data-user-text],.dp921-report-copy'))continue;const t=e.textContent.trim();if(/^(?:生理狀態評分|生理状态评分|身體狀態評分|身体状态评分|身體狀態|身体状态|Body Condition|Body Status|Body condition score|Body status score|Physiological status score|몸 상태 점수|몸 상태|생리 상태 점수)$/i.test(t))set(e,L('生理狀態','生理状态','Physiological status','생리 상태','生理状態'));else if(/^(?:身體節奏評分|身体节奏评分|身體節奏|身体节奏|Body rhythm score|Body rhythm|신체 리듬 점수|몸 리듬 점수|몸의 리듬 점수)$/i.test(t))set(e,L('身體節奏','身体节奏','Body rhythm','신체 리듬','体のリズム'));}}
function tidyEnergy64(main){
 if(!['dp936-energy-detail','dp905-energy-day'].includes(state.detail)||Number(state.range)!==1)return;
 const card=main.querySelector('.dp1068-detail-score');
 if(!card)return;
 const grade=card.querySelector('.dp1068-detail-score-head h2')?.textContent.trim();
 if(grade)for(const extra of card.querySelectorAll(':scope>.dp1068-detail-risk,:scope>.dp215-guidance>.dp215-risk-label')){
  if(extra.textContent.trim()===grade)extra.remove();
 }
 set(card.querySelector('.dp1068-detail-label'),L('精力情況','精力情况','Energy','활력','活力'));
 if(state.detail!=='dp905-energy-day')return;
 const area=main.querySelector('.dp905-overview');
 if(!area)return;
 const strength=L('活動強度','活动强度','Activity level','활동 강도','活動の強さ');
 const heading=area.querySelector('h2'),day=state.dp905ChosenDate||state.dp936EnergyDate;
 if(heading&&day){
  if(!heading.hasAttribute('data-dp54-mapped'))heading.setAttribute('data-dp54-mapped','');
  set(heading,root.DP54Date.display(day)+' · '+strength);
 }
 const labels=area.querySelectorAll('.dp905-day-stats span'),fields=main.querySelectorAll('.dp905-zoom .dp905-key-values small');
 const typical=L('當天常見值','当天常见值','Typical level','이날 일반적인 수준','この日の目安');
 const prefix=(el,t)=>{const node=el?.firstChild;if(node?.nodeType===3&&node.nodeValue!==t+' ')node.nodeValue=t+' ';};
 prefix(labels[0],typical);prefix(labels[1],L('標記時段','标记时段','Marked times','표시한 구간','印の数'));
 set(fields[1],strength);set(fields[2],typical);
 set(area.querySelector(':scope>p'),L('數字越高，表示當時動得越多。空白處沒有紀錄。','数字越高，表示当时动得越多。空白处没有记录。','Higher values mean more movement at that time. Gaps mean no readings.','숫자가 클수록 그때 더 많이 움직였어요. 빈 곳은 기록이 없어요.','数値が高いほど、その時にたくさん動いていました。空白は記録がない時間です。'));
 set(area.querySelector('.dp909-percent-guide p'),L('精力分數還會參考睡眠、心跳和呼吸。','精力分数还会参考睡眠、心跳和呼吸。','The daily energy score also considers sleep, heart rate and breathing.','활력 점수는 수면, 심박수, 호흡도 함께 봐요.','活力スコアには睡眠、心拍、呼吸も関係します。'));
}
function tidy(main){if(state.tab!=='deep')return;
 tidyEnergy64(main);
 if(!state.detail){for(const el of main.querySelectorAll('.dp105-score-stamp,.dp1013-deep-evidence,.dp1013-score-evidence,.dp1013-score-evidence span,.dp905-sleep-head p'))if(!el.childElementCount&&/^(?:資料有限|數據有限|数据有限|Limited data|데이터 부족)[.。]?$/.test(el.textContent.trim()))el.remove();main.querySelectorAll('.dp275-urgent,.dp-range-quality,.dp1054-period-kicker').forEach(e=>e.remove());for(const e of main.querySelectorAll('.dp235-sleep-context,.dp-owner-deep > small,.dp-owner-sleep > small'))if(/資料有限|数据有限|數據有限|데이터 부족|limited data|低於\s*60|低于\s*60|below 60/i.test(e.textContent))e.remove();}
 if(state.detail==='dp90-waveform'){main.querySelectorAll('.dp932-wave-subtitle,.dp1068-detail-score>.dp1068-detail-risk').forEach(e=>e.remove());const waves=main.querySelectorAll('.dp932-wave-section,.dp904-wave-card');if(waves.length>=2){if(waves.length>2)set(waves[0].querySelector('header b'),root.DeepPetWaveView61.title(state.dp90WaveKind));set(waves[waves.length-2].querySelector('header b'),L('全天波形與變化時段','全天波形与变化时段','Full-day waveform & intervals','하루 전체 파형 및 변화 구간','一日の波形と変化した時間帯'));}}
 main.querySelectorAll('[data-dp-hrv-duration]').forEach(e=>e.remove());
 for(const card of main.querySelectorAll('.dp222-child,.dp903-metric-card')){const reason=card.querySelector('.dp215-reason')||card.querySelector('.dp215-guidance'),g=card.querySelector('.dp129-hrv-details,.dp140-hrv-glossary');if(reason&&g&&g!==reason&&!g.contains(reason)){const target=reason.closest('section')?.closest('.dp215-guidance')===reason.closest('.dp215-guidance')&&reason.closest('section')!==card?reason.closest('section'):reason;if(target&&!g.contains(target)&&target.nextElementSibling!==g)target.after(g);}}
}
let running=false;function sync(){if(running||root.__dpBooting||root.__dp299Switching)return;running=true;try{const main=document.querySelector('#app #main-scroll');if(!main)return;root.DeepPetExperience294?.sync?.();if(['home','me','health'].includes(state.tab))labels(main);if(state.tab==='home'&&showroom()&&Number(state.dog)===0){const item=main.querySelector('.dp1059-alert-item');const card=item?.closest('section,.card');if(card&&!card.querySelector('.dp301-preset-note')){const note=document.createElement('small');note.className='dp301-preset-note';note.textContent=L('非即時警報','非实时警报','Not a live alert','실시간 알림 아님','リアルタイムの通知ではありません');card.prepend(note);}}tidy(main);main.querySelectorAll('.dp301-me-daily').forEach(e=>e.remove());}finally{running=false;}}
root.DeepPetInterface301=Object.freeze({sync,seed,tidy,labels});if(typeof render!=='function')return;const previous=render;render=function(...args){if(!root.__dpBooting&&!root.__dp299Switching)seed();const r=previous.apply(this,args);sync();return r;};let queued=false;new MutationObserver(records=>{if(queued||!records.some(r=>r.type==='childList'&&r.target.closest?.('#app')))return;queued=true;requestAnimationFrame(()=>{queued=false;sync();});}).observe(document.body,{subtree:true,childList:true});sync();
})(window);
