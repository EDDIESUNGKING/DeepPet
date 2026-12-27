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
 // A day score and the raw readings are different things. Show the latter
 // only for the selected, qualified day and label them beside their meaning.
 const glossary={
  zht:{
   hrvCare:["先讓牠休息，確認項圈戴好，看看呼吸和精神。如果分數持續很低，牠也不舒服，請立即聯絡獸醫。", "讓牠安靜休息，再看分數。分數持續下降，或心跳、呼吸也有異常，請諮詢獸醫。", "讓牠充分休息，看看安靜時的分數是否逐漸回穩。", "確認項圈戴好，看看牠休息時呼吸是否順暢、精神是否和平常一樣。"],
   energyCare:["先停下來，看看牠是否特別累、反應變慢或不想吃。如果明顯虛弱或有其他嚴重不適，請立即聯絡獸醫。", "先減少活動，看看牠願不願意走動、吃東西，再看看睡眠、心跳和呼吸紀錄。", "讓牠多休息，留意精神和食慾，別勉強牠運動。", "留意牠是不是比平常更早想休息。別為了提高分數勉強牠運動。"],
   recoveryCare:["先停止運動，讓牠休息，看看心跳和呼吸。如果持續明顯異常，請立即聯絡獸醫。不用為了重測再運動。", "減少運動量，多休息一會兒。若活動後經常沒辦法平復，請安排獸醫檢查。", "讓牠在活動之間充分休息，比較幾次相似活動後的恢復情況。", "先讓牠休息，看看心跳和呼吸能否慢慢回穩。不用為了重測再運動。"],
   high:'分數高',low:'分數低',
   hrv:['HRV 分數怎麼看？','即使每分鐘都跳 60 下，下一下也可能早一點或晚一點。HRV 看的是休息時，這些間隔的長短差多少。','心跳間隔有自然的起伏，幅度適中。','間隔變化可能太小、太大，或比牠平常休息時少很多。','還沒記到足夠清楚、連續的休息時心跳，暫時無法評分。'],
   energy:['精力分數怎麼看？','看牠一天裡什麼時候活動、休息多久，也參考睡眠、心跳和呼吸。','活動與休息搭配得好，其他紀錄也大致平穩。','可能動得太少、太多或太集中，也可能跟睡不好、心跳或呼吸的變化有關。','這一天的活動、休息或心跳呼吸紀錄還不完整，暫時無法評分。'],
   recovery:['恢復分數怎麼看？','看牠停止活動後的兩分鐘，心跳和呼吸能不能慢慢回到休息時的水平。','心跳和呼吸較快回穩，接近休息時的水平。','可能降得較慢、降得過多，或剛降下來又升高。','活動後的紀錄還不夠清楚，暫時無法評分。照常活動就好，不用特地讓牠運動。'],
   quiet:'這段紀錄是牠安靜時心跳加快後的變化，沒有記到先前的活動。',
   rmssd:'從一拍到下一拍，間隔改變了多少。',sdnn:'整段休息期間，心跳間隔的長短差多少。',
   units:'這兩個數字的單位是毫秒（ms）。數字越大，間隔的起伏越大。分數看的是起伏是否合適。'
  },
  zh:{
   hrvCare:["先让它休息，确认项圈戴好，看看呼吸和精神。如果分数持续很低，它也不舒服，请立即联系兽医。", "让它安静休息，再看分数。分数持续下降，或心跳、呼吸也有异常，请咨询兽医。", "让它充分休息，看看安静时的分数是否逐渐恢复。", "确认项圈戴好，看看它休息时呼吸是否顺畅、精神是否和平时一样。"],
   energyCare:["先停下来，看看它是否特别累、反应变慢或不想吃。如果明显虚弱或有其他严重不适，请立即联系兽医。", "先减少活动，看看它愿不愿意走动、吃东西，再看看睡眠、心跳和呼吸记录。", "让它多休息，留意精神和食欲，别勉强它运动。", "留意它是不是比平时更早想休息。别为了提高分数勉强它运动。"],
   recoveryCare:["先停止运动，让它休息，看看心跳和呼吸。如果持续明显异常，请立即联系兽医。不用为了重测再运动。", "减少运动量，多休息一会儿。如果运动后经常无法平静下来，请安排兽医检查。", "让它在活动之间充分休息，比较几次相似活动后的恢复情况。", "先让它休息，看看心跳和呼吸能否慢慢恢复平稳。不用为了重测再运动。"],
   high:'分数高',low:'分数低',
   hrv:['HRV 分数怎么看？','即使每分钟都跳 60 下，下一下也可能早一点或晚一点。HRV 看的是休息时，这些间隔的长短差多少。','心跳间隔有自然的起伏，幅度适中。','间隔变化可能太小、太大，或比它平时休息时少很多。','还没记录到足够清晰、连续的休息时的心跳，暂时无法评分。'],
   energy:['精力分数怎么看？','看它一天里什么时候活动、休息多久，也参考睡眠、心跳和呼吸。','活动和休息安排得当，其他记录也大致平稳。','可能动得太少、太多或太集中，也可能跟没睡好、心跳或呼吸的变化有关。','这一天的活动、休息或心跳呼吸记录还不完整，暂时无法评分。'],
   recovery:['恢复分数怎么看？','看它停止活动后的两分钟，心跳和呼吸能不能慢慢回到休息时的水平。','心跳和呼吸较快恢复平稳，接近休息时的水平。','可能降得比较慢、降得过多，或刚降下来又升高。','活动后的记录还不够清楚，暂时无法评分。照常活动就好，不用特意让它运动。'],
   quiet:'这段记录是它安静时心跳加快后的变化，没有记录到之前的活动。',
   rmssd:'从一拍到下一拍，间隔改变了多少。',sdnn:'整段休息期间，心跳间隔的长短差多少。',
   units:'这两个数字的单位是毫秒（ms）。数字越大，间隔的起伏越大。分数看的是起伏是否合适。'
  },
  en:{
   hrvCare:["Let your pet rest. Check collar fit, breathing and alertness. If scores stay very low and your pet seems unwell, contact a vet immediately.", "Let your pet settle and check again at rest. Ask a vet if the score keeps falling or heart rate or breathing also looks unusual.", "Allow time to rest. See whether scores settle during similar quiet periods.", "Check collar fit. At rest, is your pet breathing comfortably and as alert as usual?"],
   energyCare:["Stop activity now. Check for unusual tiredness, slow responses or appetite changes. Contact a vet immediately for marked weakness or other severe symptoms.", "Ease up on activity. Check appetite and interest in moving, then review sleep, heart rate and breathing.", "Allow more rest. Watch for changes in alertness and appetite. Avoid forced exercise.", "Does your pet want to rest sooner than usual? Don’t push for more exercise to raise the score."],
   recoveryCare:["Stop exercise now. Check heart rate and breathing at rest. Contact a vet immediately if either stays far from usual. Don’t exercise to retest.", "Keep exercise gentle and allow more rest. Arrange a vet check if your pet repeatedly has trouble settling.", "Allow rest between activities and compare recovery after similar outings.", "Let your pet rest and watch how heart rate and breathing settle. Don’t exercise to retest."],
   high:'Higher score',low:'Lower score',
   hrv:['What does the HRV score mean?','Even at 60 beats a minute, the next beat can come a little early or late. HRV tells you how much the time between beats varies at rest.','The gaps between beats vary within the expected range.','The gaps may vary too little, too much, or much less than usual at rest.','There are too few clear, continuous heartbeats at rest to give a score yet.'],
   energy:['What does the energy score mean?','This looks at how your pet moves and rests throughout the day, along with sleep, heart rate and breathing.','Activity and rest are well balanced, and the other readings look generally steady.','Activity may be too light, too heavy or all at once. Poor sleep or changes in heart rate or breathing can also play a part.','This day is missing some activity, rest, heart rate or breathing records. There’s no score yet.'],
   recovery:['What does the recovery score mean?','This looks at how heart rate and breathing settle in the two minutes after activity stops.','Both return close to resting levels fairly quickly and stay steady.','They may take longer to settle, fall too far or rise again after slowing down.','We don’t have a full rest period after activity yet. Stick to your pet’s routine. No extra exercise is needed.'],
   quiet:'This recording follows a rise in heart rate during rest. No preceding activity was recorded.',
   rmssd:'How much the gap changes from one beat to the next.',sdnn:'How much the gaps vary across the whole resting period.',
   units:'These readings are in milliseconds (ms). Bigger numbers mean more variation. The score tells you how well that variation fits the expected range.'
  },
  ja:{
   hrvCare:["まず休ませて、首輪の装着や呼吸、元気の有無を確認してください。低いスコアが続き、具合も悪そうなら、すぐに獣医師に連絡してください。", "静かに休んだときの様子を見てください。点数が下がり続けたり、心拍や呼吸にも異常があれば獣医師に相談してください。", "ゆっくり休ませ、安静時の点数の変化を見ましょう。", "首輪のつけ方を確認し、休んでいるときの呼吸や元気が普段どおりか見ましょう。"],
   energyCare:["運動をやめて、疲れ方や反応、食欲を確認してください。ひどく弱っているなど重い症状があるときは、すぐに獣医師に連絡してください。", "運動を控え、食欲や動きたがるかどうかを確かめ、睡眠や心拍、呼吸の記録を見ましょう。", "無理に運動させず、ゆっくり休ませて元気や食欲を確認しましょう。", "いつもより早く休みたがっていませんか。点数を上げるために無理に運動させないでください。"],
   recoveryCare:["運動をやめ、休んでいるときの心拍と呼吸を確認してください。大きな異常が続く場合はすぐに獣医師に連絡してください。再測定のための運動は不要です。", "運動を軽めにして、長めに休ませてください。落ち着くまでに時間がかかることが続く場合は獣医師に相談してください。", "運動の合間に十分に休ませ、同じような運動の後の様子と比べましょう。", "休ませて、心拍と呼吸が落ち着くか見ましょう。測り直すために運動させる必要はありません。"],
   high:'スコアが高いとき',low:'スコアが低いとき',
   hrv:['HRVのスコアの見方','心拍が毎分60回でも、次の一拍は少し早くなったり遅くなったりします。HRVは休んでいるときの心拍の間隔のばらつきです。','心拍の間隔に自然なゆらぎがあり、変化の幅が適度です。','間隔の変化が小さすぎる、大きすぎる、または普段の安静時よりかなり小さい可能性があります。','休んでいるときの心拍が続けて十分に記録できていないため、まだ評価できません。'],
   energy:['活力のスコアの見方','一日の活動量や動いた時間帯、休息のほか、睡眠や心拍、呼吸の様子も見ます。','活動と休息のバランスがよく、ほかの記録もおおむね安定しています。','活動量が少ない、多い、短時間に集中したなどのほか、睡眠不足や心拍・呼吸の変化も影響します。','この日は活動や休息、心拍、呼吸の記録が十分にそろっていません。'],
   recovery:['回復のスコアの見方','運動をやめてから2分間で、心拍と呼吸が休んでいるときの状態に戻っていく様子を見ます。','心拍と呼吸が早めに安静時の状態に近づき、落ち着いています。','落ち着くまでに時間がかかったり、下がりすぎたり、一度下がってまた上がったりした可能性があります。','運動後の休息の記録が足りません。いつもどおり過ごし、無理に運動させる必要はありません。'],
   quiet:'休息中に心拍数が上がった後の記録です。直前の運動は記録されていません。',
   rmssd:'一拍ごとに心拍の間隔がどれくらい変わったかを示します。',sdnn:'休息中の記録全体で、心拍の間隔にどれくらい差があったかを示します。',
   units:'単位はミリ秒（ms）です。値が大きいほど間隔の変化が大きく、スコアはその幅が適度かを示します。'
  },
  ko:{
   hrvCare:["먼저 쉬게 하고 목걸이 착용 상태와 호흡, 기운을 살펴보세요. 점수가 계속 매우 낮고 아파 보이면 즉시 수의사에게 연락하세요.", "조용히 쉬게 한 뒤 확인하세요. 점수가 계속 떨어지거나 심박수나 호흡도 이상하면 수의사와 상담하세요.", "충분히 쉬게 하고 비슷한 휴식 시간의 점수가 어떻게 변하는지 살펴보세요.", "목걸이가 잘 맞는지 확인하세요. 쉴 때 편하게 숨 쉬고 평소처럼 기운이 있나요?"],
   energyCare:["운동을 멈추고 유난히 피곤해하거나 반응이 느리거나 식욕이 달라졌는지 보세요. 심하게 기운이 없거나 다른 심각한 증상이 있으면 즉시 수의사에게 연락하세요.", "활동을 줄이고 식욕과 움직이려는 의욕을 살핀 뒤 수면, 심박수, 호흡 기록을 확인하세요.", "운동을 강요하지 말고 충분히 쉬게 하면서 기운과 식욕을 살펴보세요.", "평소보다 빨리 쉬고 싶어 하나요? 점수를 올리려고 억지로 운동시키지 마세요."],
   recoveryCare:["지금 운동을 멈추고 쉴 때 심박수와 호흡을 확인하세요. 심한 이상이 계속되면 즉시 수의사에게 연락하세요. 다시 재려고 운동시키지 마세요.", "운동 강도를 낮추고 더 오래 쉬게 하세요. 쉽게 진정되지 않는 일이 반복되면 수의사와 상담하세요.", "활동 사이에 충분히 쉬게 하고 비슷한 운동 후의 회복과 비교해 보세요.", "쉬는 동안 심박수와 호흡이 차분해지는지 확인하세요. 다시 재려고 운동시키지 마세요."],
   high:'점수가 높을 때',low:'점수가 낮을 때',
   hrv:['HRV 점수는 무슨 뜻인가요?','심장이 분당 60번 뛰어도 다음 박동은 조금 빠르거나 늦게 올 수 있어요. HRV는 쉴 때 박동 사이의 간격이 얼마나 달라지는지 보여 줘요.','박동 간격이 자연스럽게 달라지고 변화 폭이 적당해요.','변화 폭이 너무 작거나 크거나, 평소 쉴 때보다 많이 줄었을 수 있어요.','쉴 때 심장 박동이 충분히 선명하게 이어서 기록되지 않아 아직 점수를 낼 수 없어요.'],
   energy:['활력 점수는 무슨 뜻인가요?','하루 중 언제 얼마나 움직이고 쉬었는지, 잠은 어땠는지, 심박수와 호흡은 어땠는지 함께 봐요.','활동과 휴식이 균형을 이루고 다른 기록도 대체로 안정적이에요.','활동이 너무 적거나 많거나 짧은 시간에 몰렸을 수 있어요. 수면 부족이나 심박수와 호흡의 변화도 영향을 줘요.','이날은 활동, 휴식, 심박수 또는 호흡 기록이 부족해 아직 점수를 낼 수 없어요.'],
   recovery:['회복 점수는 무슨 뜻인가요?','활동을 멈춘 뒤 2분 동안 심박수와 호흡이 쉴 때 수준으로 돌아오는지 살펴봐요.','심박수와 호흡이 비교적 빨리 쉴 때 수준에 가까워지고 안정돼요.','천천히 떨어지거나 너무 많이 떨어지거나, 낮아졌다가 다시 올라갔을 수 있어요.','활동 후 쉬는 과정이 충분히 기록되지 않았어요. 일부러 운동량을 늘릴 필요는 없어요.'],
   quiet:'쉬는 중에 심박수가 높아진 뒤의 기록이에요. 직전 활동은 기록되지 않았어요.',
   rmssd:'한 박동에서 다음 박동으로 넘어갈 때 간격이 얼마나 변하는지 보여 줘요.',sdnn:'쉬는 동안 전체 기록에서 박동 간격의 차이가 얼마나 큰지 보여 줘요.',
   units:'단위는 밀리초(ms)예요. 숫자가 클수록 간격의 변화가 커요. 점수는 그 변화 폭이 적당한지 보여 줘요.'
  }
 };
 function explainHRV(){
  if(state.tab==='deep'&&!state.detail)document.querySelectorAll('#app .dp-owner-deep .dp129-hrv-details').forEach(n=>n.remove());
 }
 function addMeaning(host,data){
  const key=data.key;
  if(!['hrv','energy','recovery'].includes(key)||Number(data.days)!==1||state.tab!=='deep'||
     (state.detail&&!(state.detail==='dp936-energy-detail'&&key==='energy'))||
     state.emptyPreview||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.())return;
  const x=glossary[state.lang]||glossary.en;
  const [title,what,high,low,waiting]=x[key];
  const score=data.score, ok=Number.isFinite(score)&&score>=0&&score<=100;
  const row=ok&&data.rows?.length===1&&data.rows[0]?.date===data.end?data.rows[0]:null;
  const m=row?.unified||row;
  const quiet=key==='recovery'&&m?.details?.recovery?.primary?.mode==='quiet-elevation';
  const info=document.createElement('details');
  info.dataset.meaning48=key;info.dataset.userText='true';
  info.dataset.tone=key==='hrv'?'heart':'energy';
  const head=document.createElement('summary');head.textContent=title;info.append(head);
  const body=document.createElement('div');body.className='dp48-hints';
  function line(label,text,kind){
   const div=document.createElement('div');div.dataset.note64=kind;
   if(label){const b=document.createElement('b');b.textContent=label;div.append(b);}
   const meaning=document.createElement('span');meaning.textContent=text;div.append(meaning);body.append(div);
  }
  line('',what,'what');line(x.high,high,'high');line(x.low,low,'low');
  if(key==='hrv'&&m?.evidence?.complete?.hrv===true&&m.scores?.hrv===score){
   const h=m.hrv;
   if([h?.rmssd,h?.sdnn].every(n=>Number.isFinite(n)&&n>=0)){
    for(const k of ['rmssd','sdnn'])line(k.toUpperCase()+'   '+Number(h[k].toFixed(1))+' ms',x[k],k);
    line('',x.units,'unit');
   }
  }
  info.append(body);
  if(!ok||quiet){
   const label=document.createElement('p');label.className='dp64-wait';label.dataset.userText='true';
   label.textContent=quiet?x.quiet:waiting;host.append(label);
  }
  // Keep safety guidance visible, including when this disclosure opens.
  host.append(info);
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
 root.DeepPetUX1140=Object.freeze({version:'10.140-r64',priority,glossary,addMeaning});
})(window);
