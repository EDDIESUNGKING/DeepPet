/* DeepPet V10.140 — owner-facing explanations, risk ordering, and two-metric alert actions.
 * Presentation and navigation only: no physiology scores, device streams, persisted
 * records, date histories or risk thresholds are modified. */
(function(root){'use strict';
 const L=(tw,zh,en,ja,ko)=>({zht:tw,zh,en,ja,ko})[state.lang]||tw;
 const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const looksLikeUrgentScore=x=>x?.type==='deep'&&Number.isFinite(x.score)&&x.score>=0&&x.score<=100;
 function priority(item){
  const id=String(item.id||'');
  const clinical=looksLikeUrgentScore(item)&&!['deep-recovery-2m','quiet-breath-watch'].includes(id);
  if(clinical&&item.score<20)return 0;
  if(clinical&&Number(item.continuityDays)>=2&&item.score<80)return 1;
  if(item.type==='report'&&item.priority===1)return 2;
  if(clinical&&item.score<60)return 3;
  if(clinical&&item.score<80)return 4;
  if(item.type==='report')return 5;
  if(item.type==='vax'||item.type==='deworm')return 6;
  if(item.type==='med')return 7;
  if(clinical)return 8;
  if(item.type==='deep')return 9; // unscored trend/observation: not a 0/100 emergency
  if(item.type==='recovery')return 10;
  if(item.type==='chat')return 11;
  return 12;
 }
 const oldSort=typeof dpAllTodayAttentionItems==='function'?dpAllTodayAttentionItems:null;
 if(oldSort){
  dpAllTodayAttentionItems=function(){
   // Existing registries, including owner-scoped due dates, are authoritative.
   // Do not create emergency events from a low *daily* score.
   const list=oldSort();
   return list.map((item,index)=>({item,index})).sort((a,b)=>
    priority(a.item)-priority(b.item)||
    (looksLikeUrgentScore(a.item)&&looksLikeUrgentScore(b.item)?a.item.score-b.item.score:0)||
    Number(b.item.continuityDays||0)-Number(a.item.continuityDays||0)||
    String(a.item.scheduledTime||'99:99').localeCompare(String(b.item.scheduledTime||'99:99'))||
    a.index-b.index).map(x=>x.item);
  };
 }
 // Short explanations use the selected language without translating app data.
 const glossary={
  "zht": {
    "title": "什麼是心率變異度（HRV）？",
    "hrv": "就算每分鐘都跳 60 下，兩次心跳之間也不一定剛好隔一秒。HRV 看的是這些間隔相差多少。",
    "rmssd": "看相鄰幾次心跳的間隔差多少。",
    "sdnn": "看整段紀錄中，心跳間隔的長短有多不一樣。",
    "energy": [
      "精力情況怎麼看？",
      "看牠今天動得多不多、活動是否集中在短時間，也會參考睡眠和心肺表現。可以留意牠散步時會不會比平常更早想休息。"
    ],
    "recovery": [
      "恢復情況怎麼看？",
      "活動停下來後，心跳和呼吸多久能回到平常休息時的水平？這裡看的是活動後的恢復速度。"
    ]
  },
  "zh": {
    "title": "什么是心率变异性（HRV）？",
    "hrv": "就算每分钟都跳 60 下，两次心跳之间也不一定刚好隔一秒。HRV 看的是这些间隔相差多少。",
    "rmssd": "看相邻几次心跳的间隔差多少。",
    "sdnn": "看整段记录中，心跳间隔的长短有多不一样。",
    "energy": [
      "精力情况怎么看？",
      "看它今天动得多不多、活动是否集中在短时间，也会参考睡眠和心肺表现。可以留意它散步时会不会比平常更早想休息。"
    ],
    "recovery": [
      "恢复情况怎么看？",
      "活动停下来后，心跳和呼吸多久能回到平常休息时的水平？这里看的是活动后的恢复速度。"
    ]
  },
  "en": {
    "title": "What is heart rate variability (HRV)?",
    "hrv": "Even at 60 beats per minute, beats can be slightly more or less than a second apart. HRV tells you how much those gaps vary.",
    "rmssd": "How much the gap between beats changes from one beat to the next.",
    "sdnn": "How much the gaps vary across the whole recording.",
    "energy": [
      "What affects energy?",
      "The score looks at how active your pet is, how activity is spread through the day, sleep, heart rate and breathing. Does your pet tire sooner on a walk?"
    ],
    "recovery": [
      "What does recovery mean?",
      "How quickly do heart rate and breathing return to your pet’s usual resting levels after activity? That’s what recovery measures."
    ]
  },
  "ja": {
    "title": "心拍変動（HRV）とは？",
    "hrv": "1分間に60回の心拍でも、毎回ちょうど1秒おきとは限りません。HRVはその間隔にどれくらい差があるかを示します。",
    "rmssd": "隣り合う心拍の間隔が、次の拍でどれくらい変わるかを見ます。",
    "sdnn": "記録全体で心拍間隔にどれくらい差があるかを見ます。",
    "energy": [
      "活力はどう見る？",
      "活動量やその時間帯、睡眠、心拍、呼吸を見ます。散歩中にいつもより早く休みたがることはありませんか？"
    ],
    "recovery": [
      "回復とは？",
      "運動をやめてから、心拍数と呼吸がいつもの安静時の状態に戻るまでの速さを見ます。"
    ]
  },
  "ko": {
    "title": "심박변이도(HRV)란 무엇인가요?",
    "hrv": "1분에 60번 뛰어도 매번 정확히 1초 간격으로 뛰지는 않아요. HRV는 이 간격이 얼마나 달라지는지 보여 줘요.",
    "rmssd": "바로 다음 박동까지의 간격이 앞선 간격과 얼마나 다른지 봐요.",
    "sdnn": "전체 기록에서 심장 박동 간격이 얼마나 달라졌는지 봐요.",
    "energy": [
      "활력은 어떻게 알 수 있나요?",
      "하루 활동량과 활동 시간대, 수면, 심박, 호흡을 살펴봐요. 산책할 때 평소보다 일찍 쉬고 싶어 하는지도 봐 주세요."
    ],
    "recovery": [
      "회복이란 무엇인가요?",
      "활동을 멈춘 뒤 심박수와 호흡이 평소 쉴 때 수준으로 얼마나 빨리 돌아오는지 봐요."
    ]
  }
};
 function explainHRV(){
  if(state.tab==='deep'&&!state.detail)document.querySelectorAll('#app .dp-owner-deep .dp129-hrv-details').forEach(n=>n.remove());
 }
 function tips(){
  if(state.tab!=='deep'||state.detail||Number(state.deepType)===1)return;
  const page=document.querySelector('#app .dp-owner-deep');if(!page)return;
  const x=glossary[state.lang]||glossary.en;
  const keys=Number(state.deepType)===0?['hrv']:['energy','recovery'];
  if(Number(state.range)>1)return;
  for(const key of keys){
   const host=page.querySelector('.dp215-guidance[data-dp215-metric="'+key+'"]');
   if(!host||host.querySelector('[data-meaning48="'+key+'"]'))continue;
   const info=document.createElement('details');
   info.dataset.meaning48=key;info.dataset.userText='true';
   info.dataset.tone=Number(state.deepType)===0?'heart':'energy';
   const head=document.createElement('summary');head.textContent=key==='hrv'?x.title:x[key][0];
   info.append(head);
   const body=document.createElement('div');body.className='dp48-hints';
   if(key==='hrv')info.className='dp140-hrv-glossary';
   for(const k of key==='hrv'?['hrv','rmssd','sdnn']:[key]){
    const line=document.createElement('div');
    if(key==='hrv'){const name=document.createElement('b');name.textContent=k.toUpperCase();line.append(name);}
    const meaning=document.createElement('span');meaning.textContent=key==='hrv'?x[k]:x[k][1];
    line.append(meaning);body.append(line);
   }
   info.append(body);
   const reason=host.querySelector(':scope>.dp215-reason');
   if(!reason)host.append(info);else reason.after(info);
  }
 }
 function alignRelatedButton(){
  if(state.tab!=='deep'||state.detail)return;
  document.querySelectorAll('#app .dp-owner-deep .dp131-linked-button').forEach(btn=>{
   btn.classList.add('dp140-related-left');
   if([7,30].includes(Number(state.range))){btn.classList.add('dp141-period-bold');btn.style.setProperty('font-weight','750','important');}
  });
 }
 const actions={
  zht:{heart:'查看心跳',breath:'查看呼吸'},zh:{heart:'查看心率',breath:'查看呼吸'},
  en:{heart:'View heart rate',breath:'View breathing'},ja:{heart:'心拍を見る',breath:'呼吸を見る'},ko:{heart:'심박 보기',breath:'호흡 보기'}
 };
 function dualAlertButtons(){
  if(state.tab!=='home'||state.detail)return;
  const rootApp=document.querySelector('#app');if(!rootApp)return;
  const lab=actions[state.lang]||actions.zht;
  rootApp.querySelectorAll('button.dp1059-alert-item[data-action="dp1059-alert-open"][data-peer="breath"],button.dp1059-alert-item[data-action="dp1059-alert-open"][data-peer="heart"]').forEach(old=>{
   const k=old.dataset.kind,peer=old.dataset.peer;
   if(!['heart','breath'].includes(k)||!['heart','breath'].includes(peer)||k===peer)return;
   const panel=document.createElement('article');panel.className=old.className+' dp140-dual-alert';
   panel.setAttribute('role','group');panel.setAttribute('aria-label',old.getAttribute('aria-label')||'');
   // Copy the existing title, verified local time and arrow-free visual summary.
   const symbol=old.querySelector('.dp1059-alert-symbol')?.cloneNode(true);
   const summary=old.querySelector('.dp1059-alert-copy')?.cloneNode(true);
   const head=document.createElement('div');head.className='dp140-dual-head';
   if(symbol)head.append(symbol);if(summary)head.append(summary);panel.append(head);
   const controls=document.createElement('div');controls.className='dp140-dual-controls';
   for(const metric of ['heart','breath']){
    const button=document.createElement('button');button.type='button';button.className='dp140-alert-choice';
    button.dataset.action='dp1059-alert-open';
    for(const name of ['date','minute','second','eventType'])if(old.dataset[name]!==undefined)button.dataset[name]=old.dataset[name];
    const isPrimary=metric===k;
    if(!isPrimary&&old.dataset.peerEventType)button.dataset.eventType=old.dataset.peerEventType;
    button.dataset.peerEventType=(isPrimary&&old.dataset.peerEventType)||old.dataset.eventType;
    button.dataset.kind=metric;
    button.dataset.value=old.dataset[isPrimary?'value':'peerValue'];
    button.dataset.peer=isPrimary?peer:k;
    button.dataset.peerValue=old.dataset[isPrimary?'peerValue':'value'];
    button.textContent=lab[metric];
    button.setAttribute('aria-label',`${lab[metric]} · ${old.dataset.date||''} ${old.dataset.minute||''}`);
    controls.append(button);
   }
   panel.append(controls);old.replaceWith(panel);
  });
 }
 function cleanDigest(){
  if(state.tab!=='home')return;
  const translations={zht:['已到期・待確認','依健康風險、持續低分、到期事項排序'],zh:['已到期・待确认','按健康风险、持续低分、到期事项排序'],en:['Due · to confirm','Sorted by health concerns, repeated lows, due tasks'],ja:['期限到来・要確認','健康リスク・低得点の継続・期限順'],ko:['기한 도래 · 확인 필요','건강 위험·지속 저점·기한순']};
  const words=translations[state.lang]||translations.zht;
  document.querySelectorAll('#app .dp1029-today-digest span').forEach(el=>{
   if(/逾期待確認|逾期待确认|Overdue to confirm|기한 초과 확인|期限切れ・要確認/.test(el.textContent)){
    el.textContent=el.textContent.replace(/逾期待確認|逾期待确认|Overdue to confirm|기한 초과 확인|期限切れ・要確認/,words[0]);
   } else if(/依今日分數|按今日分数|Ordered by today|今日の点数|오늘 점수/.test(el.textContent))el.textContent=words[1];
  });
 }
 const oldRender=render;
 render=function(...args){const result=oldRender.apply(this,args);explainHRV();alignRelatedButton();dualAlertButtons();cleanDigest();return result;};
 root.DeepPetUX1140=Object.freeze({version:'10.140',priority,glossary,tips});
})(window);
