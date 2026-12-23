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
 zht:{
  title:'HRV、RMSSD 和 SDNN 代表什麼？',
  hrv:'心跳會隨呼吸自然地快一點、慢一點。HRV 可以幫你看牠休息時放鬆和恢復的情況。在牠平常的安靜範圍內，偏高通常表示比較放鬆。',
  rmssd:'看牠這一小段時間放鬆得如何。同樣在安靜休息時，數值在牠平常範圍內偏高，通常表示身體比較能放鬆下來。',
  sdnn:'看整段紀錄裡，心跳快慢的變化有多大。數值較高代表變化較大，例如牠從玩耍轉為休息時，這個數字也可能升高。',
  stable:['心搏節奏穩定度是什麼？','看牠安靜時的心跳是否和平常一樣有規律。分數偏低時，代表這段時間的節奏變化比較明顯。可以回想牠當時是否剛活動過或受到驚嚇。'],
  energy:['精力情況是什麼？','看牠平常活動時有沒有精神。例如散步時還會不會像往常一樣四處探索，還是很快就想停下來休息。'],
  recovery:['恢復情況是什麼？','看牠停下來後，心跳和呼吸能不能慢慢回到平常休息的狀態。分數偏低時，牠可能需要更久才能緩過來。'],
  calm:['放鬆平穩度是什麼？','看牠休息時心跳和呼吸能不能安穩下來。即使牠趴著沒動，若心跳或呼吸仍忽快忽慢，身體可能還沒完全放鬆。']
 },
 zh:{
  title:'HRV、RMSSD 和 SDNN 代表什么？',
  hrv:'心跳会随着呼吸自然地快一点、慢一点。HRV 可以帮你看它休息时放松和恢复的情况。在它平时的安静范围内，偏高通常表示比较放松。',
  rmssd:'看它这一小段时间放松得怎么样。同样在安静休息时，数值在它平时范围内偏高，通常表示身体比较能放松下来。',
  sdnn:'看整段记录里，心跳快慢的变化有多大。数值较高代表变化较大，例如它从玩耍转为休息时，这个数字也可能升高。',
  stable:['心搏节奏稳定度是什么？','看它安静时的心跳是否和平时一样有规律。分数偏低时，代表这段时间的节奏变化比较明显。可以回想它当时是否刚活动过或受到惊吓。'],
  energy:['精力情况是什么？','看它平时活动时有没有精神。比如散步时还会不会像往常一样四处探索，还是很快就想停下来休息。'],
  recovery:['恢复情况是什么？','看它停下来后，心跳和呼吸能不能慢慢回到平时休息的状态。分数偏低时，它可能需要更久才能缓过来。'],
  calm:['放松平稳度是什么？','看它休息时心跳和呼吸能不能安稳下来。即使它趴着没动，如果心跳或呼吸仍忽快忽慢，身体可能还没完全放松。']
 },
 en:{
  title:'What do HRV, RMSSD and SDNN mean?',
  hrv:'The heart naturally speeds up and slows down with each breath. HRV offers a clue to relaxation and recovery. At rest, a value toward the high end of your pet’s usual range often means they feel more relaxed.',
  rmssd:'How relaxed is your pet during a short rest? Under similar quiet conditions, a value toward the higher end of their usual range often suggests deeper relaxation.',
  sdnn:'How much did the heartbeat vary over the whole recording? A higher number means more variation. Even going from play to rest can raise it.',
  stable:['What does beat regularity mean?','Is your pet’s heartbeat as regular as usual at rest? A lower score means the rhythm varied more. Think about whether your pet had just been active or startled.'],
  energy:['What does energy mean?','Does your pet show their usual spark when active? For example, do they explore as usual on a walk or want to stop for a break sooner?'],
  recovery:['What does recovery mean?','How easily do your pet’s heartbeat and breathing settle back to their usual resting pace after activity? A lower score may mean they need a longer break.'],
  calm:['What does calm and steadiness mean?','Do your pet’s heartbeat and breathing settle during rest? Your pet may lie still while their heart or breathing keeps changing pace. They may still be winding down.']
 },
 ja:{
  title:'HRV・RMSSD・SDNNで何がわかる？',
  hrv:'心拍は呼吸に合わせて自然に速くなったり遅くなったりします。HRVは休息中のリラックスや回復の目安です。安静時のいつもの範囲で高めなら、よりリラックスしていることが多いです。',
  rmssd:'短い休息の間にどれくらいリラックスできたかを見る目安です。同じように静かに休んでいるとき、いつもの範囲で高めなら、体の緊張がほぐれていることが多いです。',
  sdnn:'記録全体で心拍の速さがどれくらい変わったかを示します。高いほど変化が大きく、遊びから休息に移るだけでも上がることがあります。',
  stable:['心拍リズムの安定度とは？','休んでいるときの鼓動がいつもと同じように規則的かを見ます。低いときはリズムの変化が大きめです。直前に動いたり驚いたりしなかったか思い返してみましょう。'],
  energy:['活力とは？','いつものように元気に動けているかを見ます。散歩中に周りを探検したがるか、早めに立ち止まって休みたがるかが一例です。'],
  recovery:['回復とは？','運動をやめた後、心拍と呼吸が普段の安静時のペースに戻っていく様子を見ます。低いときは、落ち着くまでに少し長く休む必要があるかもしれません。'],
  calm:['リラックスと安定度とは？','休息中に心拍や呼吸が落ち着いているかを見ます。横になっていても心拍や呼吸の速さがよく変わるなら、まだ緊張が残っているかもしれません。']
 },
 ko:{
  title:'HRV, RMSSD, SDNN은 무엇을 뜻하나요?',
  hrv:'심장은 숨을 쉴 때마다 자연스럽게 조금 빨라졌다 느려져요. HRV는 쉬는 동안 얼마나 편안하게 회복하는지 보여 주는 단서예요. 가만히 쉴 때 평소 범위에서 높은 편이면 대체로 더 편안한 상태예요.',
  rmssd:'잠깐 쉬는 동안 몸이 얼마나 편안해졌는지 살펴봐요. 비슷하게 조용한 환경에서 평소 범위 중 높은 편이면 대체로 긴장이 더 풀린 상태예요.',
  sdnn:'기록 전체에서 심장 박동 속도가 얼마나 달라졌는지 보여 줘요. 높을수록 변화가 크고, 놀다가 쉬기만 해도 수치가 올라갈 수 있어요.',
  stable:['심박 리듬 안정도란 무엇인가요?','쉬고 있을 때 심장이 평소처럼 규칙적으로 뛰는지 살펴봐요. 점수가 낮으면 리듬의 변화가 큰 편이에요. 직전에 뛰어놀거나 놀란 일이 있었는지 떠올려 보세요.'],
  energy:['활력은 무엇을 뜻하나요?','평소처럼 기운차게 움직이는지 살펴봐요. 예를 들어 산책할 때 평소처럼 여기저기 둘러보는지, 일찍 멈춰 쉬려고 하는지 볼 수 있어요.'],
  recovery:['회복은 무엇을 뜻하나요?','활동을 멈춘 뒤 심장 박동과 호흡이 평소 쉴 때의 속도로 돌아오는지 살펴봐요. 점수가 낮으면 진정될 때까지 더 오래 쉬어야 할 수 있어요.'],
  calm:['이완과 안정도란 무엇인가요?','쉬는 동안 심장 박동과 호흡이 차분해지는지 살펴봐요. 가만히 누워 있어도 박동이나 호흡이 빨라졌다 느려지기를 반복하면 긴장이 아직 남아 있을 수 있어요.']
 }
 };
 function explainHRV(){
  if(state.tab==='deep'&&!state.detail)document.querySelectorAll('#app .dp-owner-deep .dp129-hrv-details').forEach(n=>n.remove());
 }
 function tips(){
  if(state.tab!=='deep'||state.detail||Number(state.deepType)===1)return;
  const page=document.querySelector('#app .dp-owner-deep');if(!page)return;
  const x=glossary[state.lang]||glossary.en;
  const keys=Number(state.deepType)===0?['hrv','stable']:['energy','recovery','calm'];
  const period=Number(state.range)>1;
  for(const key of keys){
   const host=period?page.querySelector('.dp215-guidance.dp222-summary-body'):page.querySelector('.dp215-guidance[data-dp215-metric="'+key+'"]');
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
   if(period||!reason)host.append(info);else reason.after(info);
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
