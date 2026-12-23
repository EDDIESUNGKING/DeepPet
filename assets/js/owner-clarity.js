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
    "title": "心跳間隔有什麼變化？",
    "hrv": "每兩下心跳之間隔多久，會有些微變化。HRV 看的是這些變化有多大。安靜休息時，心跳也會隨呼吸稍微加快、放慢。",
    "rmssd": "看前後兩次心跳間隔差多少。數字越大，兩次間隔的差別越明顯。",
    "sdnn": "看整段紀錄裡，心跳間隔的長短相差多少。數字越大，這段時間的變化越大。",
    "stable": [
      "和 HRV 有什麼不同？",
      "HRV 看變化有多大，這裡看變化是否平順。間隔慢慢變長、再慢慢變短，節奏仍可平穩。若常突然變長或變短，分數就會降低。單靠這個分數無法判斷心律不整。"
    ],
    "energy": [
      "精力情況怎麼看？",
      "看牠今天動得多不多、活動是否集中在短時間，也會參考睡眠和心肺表現。可以留意牠散步時會不會比平常更早想休息。"
    ],
    "recovery": [
      "恢復情況怎麼看？",
      "看牠停止活動後，心跳和呼吸是否慢慢回到休息時的水平。和「休息時的表現」不同，這裡看的是從活動轉為休息的過程。"
    ],
    "calm": [
      "休息時看哪些紀錄？",
      "趴著沒動時，牠也可能醒著。安靜休息時間包含這些時段。可以和前幾天比較，看看牠安靜下來後，心跳和呼吸是否和平常一樣。"
    ]
  },
  "zh": {
    "title": "心跳间隔有什么变化？",
    "hrv": "每两下心跳之间隔多久，会有细微变化。HRV 看的是这些变化有多大。安静休息时，心跳也会随呼吸稍微加快、放慢。",
    "rmssd": "看前后两次心跳间隔差多少。数字越大，两次间隔的差别越明显。",
    "sdnn": "看整段记录里，心跳间隔的长短相差多少。数字越大，这段时间的变化越大。",
    "stable": [
      "和 HRV 有什么不同？",
      "HRV 看变化有多大，这里看变化是否平顺。间隔慢慢变长、再慢慢变短，节奏仍可平稳。如果经常突然变长或变短，分数就会降低。单靠这个分数无法判断心律失常。"
    ],
    "energy": [
      "精力情况怎么看？",
      "看它今天动得多不多、活动是否集中在短时间，也会参考睡眠和心肺表现。可以留意它散步时会不会比平常更早想休息。"
    ],
    "recovery": [
      "恢复情况怎么看？",
      "看它停止活动后，心跳和呼吸是否慢慢回到休息时的水平。和「休息时的表现」不同，这里看的是从活动转为休息的过程。"
    ],
    "calm": [
      "休息时看哪些记录？",
      "趴着没动时，它也可能醒着。安静休息时间包含这些时段。可以和前几天比较，看看它安静下来后，心跳和呼吸是否和平常一样。"
    ]
  },
  "en": {
    "title": "What changes between heartbeats?",
    "hrv": "The time between heartbeats varies. HRV shows how much it varies. Even at rest, a dog’s heart can speed up a little on each breath in and slow on each breath out.",
    "rmssd": "How different are two gaps in a row? A higher number means bigger changes from one gap to the next.",
    "sdnn": "How much do the gaps vary over the whole recording? A higher number means more variation across that period.",
    "stable": [
      "How is this different from HRV?",
      "HRV measures the size of the changes. This score looks at how smooth they are. Gaps can gradually grow and shrink while the rhythm stays steady. Frequent abrupt changes lower the score. It cannot diagnose a heart rhythm disorder."
    ],
    "energy": [
      "What affects energy?",
      "The score looks at how active your pet is, how activity is spread through the day, sleep, heart rate and breathing. Does your pet tire sooner on a walk?"
    ],
    "recovery": [
      "What does recovery mean?",
      "After activity stops, do heart rate and breathing settle back toward resting levels? Recovery looks at that transition. Resting patterns shows how settled your pet is at rest."
    ],
    "calm": [
      "What does resting calm show?",
      "Quiet rest can include time lying still while awake. Look back at the last few days to see whether heart rate and breathing settle as usual."
    ]
  },
  "ja": {
    "title": "拍と拍の間隔はどう変わる？",
    "hrv": "心臓が打つ間隔は少しずつ変わります。HRVはその変化の大きさです。犬は休んでいても、呼吸に合わせて心拍が少し速くなったり遅くなったりします。",
    "rmssd": "隣り合う拍の間隔の差を見ます。数値が大きいほど、次の拍までの間隔が大きく変わっています。",
    "sdnn": "記録全体での拍の間隔のばらつきです。数値が大きいほど、長い間隔と短い間隔の差が目立ちます。",
    "stable": [
      "HRVとは何が違う？",
      "HRVは変化の大きさ、ここでは変化のなめらかさを見ます。間隔が徐々に伸び縮みしてもリズムは安定します。急な変化が多いほど点数が下がります。この値だけで不整脈は判断できません。"
    ],
    "energy": [
      "活力はどう見る？",
      "活動量やその時間帯、睡眠、心拍、呼吸を見ます。散歩中にいつもより早く休みたがることはありませんか？"
    ],
    "recovery": [
      "回復とは？",
      "運動をやめてから心拍と呼吸が安静時に近づく様子です。「休息時の様子」は落ち着いているときの状態を見ます。"
    ],
    "calm": [
      "休んでいるときに何を見る？",
      "安静に過ごした時間には、起きたまま横になっている時間も含まれます。ここ数日と比べ、休んでいるときの心拍と呼吸がいつもどおりか見てみましょう。"
    ]
  },
  "ko": {
    "title": "심장 박동 사이의 간격은 어떻게 달라지나요?",
    "hrv": "심장이 뛰는 간격은 조금씩 달라져요. HRV는 그 변화의 크기를 보여 줘요. 반려견은 쉴 때도 숨을 들이쉬고 내쉴 때 심박수가 조금씩 달라질 수 있어요.",
    "rmssd": "연속된 두 박동 간격의 차이를 봐요. 수치가 클수록 바로 앞 간격과의 차이가 커요.",
    "sdnn": "기록 전체에서 심장이 뛰는 간격이 얼마나 다양했는지 봐요. 수치가 클수록 간격의 차이가 커요.",
    "stable": [
      "HRV와 어떻게 다른가요?",
      "HRV는 변화의 크기를, 여기서는 얼마나 부드럽게 변하는지 봐요. 간격이 서서히 변해도 리듬은 안정적일 수 있어요. 갑작스러운 변화가 잦으면 점수가 내려가요. 이 점수만으로 부정맥을 판단할 수 없어요."
    ],
    "energy": [
      "활력은 어떻게 알 수 있나요?",
      "하루 활동량과 활동 시간대, 수면, 심박, 호흡을 살펴봐요. 산책할 때 평소보다 일찍 쉬고 싶어 하는지도 봐 주세요."
    ],
    "recovery": [
      "회복이란 무엇인가요?",
      "활동을 멈춘 뒤 심박과 호흡이 쉬는 수준으로 돌아가는 과정을 봐요. 휴식 중 상태는 편하게 쉴 때의 모습을 봐요."
    ],
    "calm": [
      "쉴 때는 무엇을 보나요?",
      "조용히 쉬는 시간에는 깨어서 가만히 누워 있는 시간도 포함돼요. 최근 며칠과 비교해 쉬는 동안 심박과 호흡이 평소처럼 가라앉는지 살펴보세요."
    ]
  }
};
 function explainHRV(){
  if(state.tab==='deep'&&!state.detail)document.querySelectorAll('#app .dp-owner-deep .dp129-hrv-details').forEach(n=>n.remove());
 }
 // Values come from the active pet's validated reading for this calendar day.
 // The daily rates describe typical values, not a simultaneous spot check.
 function restFacts(host,body){
  const day=host.dataset.date;
  if(!day||state.emptyPreview||state.dpExternalPublic||Number(state.range)!==1)return;
  const read=root.DP47?.health?.(state.dog,day,true);
  if(!Number.isFinite(read?.measures?.quiet)||!read.observations)return;
  const o=read.observations;
  const label=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;};
  const fmt=v=>String(Math.round(v*10)/10);
  const panel=document.createElement('dl');
  panel.className='dp54-calm-facts';panel.dataset.userText='true';
  for(const [v,title,unit] of [
   [o.bpm,L('當天常見心率','当天常见心率','Typical heart rate','この日の心拍数の目安','이날의 대표 심박수'),L('次/分','次/分','bpm','回/分','회/분')],
   [o.rate,L('當天常見呼吸頻率','当天常见呼吸频率','Typical breathing rate','この日の呼吸数の目安','이날의 대표 호흡수'),L('次/分','次/分','breaths/min','回/分','회/분')]
  ]){
   if(!Number.isFinite(v))continue;
   const item=document.createElement('div'),value=label('dd',fmt(v)+' ');
   value.append(label('small',unit));item.append(label('dt',title),value);panel.append(item);
  }
  if(panel.childElementCount)body.prepend(panel);
  const copy=host.closest('[data-dp51-energy="calm"]')?.querySelector('.dp901-card-copy');
  const quality=read.measures.quiet;
  copy?.querySelector('.dp-observation-note')?.remove();
  const nums=document.createElement('div');
  for(const [key,v] of [['RMSSD',o.rmssd],['SDNN',o.sdnn]]){
   if(!Number.isFinite(v))continue;
   const span=label('span',key+' '+fmt(v)+' ms');
   span.className='dp54-hrv-reading';nums.append(span);
  }
  if(nums.childElementCount){
   const item=document.createElement('div');
   item.append(label('b',L('心跳間隔的變化（HRV）','心跳间隔的变化（HRV）','Variation between heartbeats (HRV)','心拍の間隔の変化（HRV）','심박 간격의 변화(HRV)')));
   item.append(nums);body.append(item);
  }

  // Quiet time is a duration. The score comes from the same record as the sheet.
  const section=document.createElement('details');
  section.dataset.meaning48='quiet';section.dataset.tone='energy';section.dataset.userText='true';
  const name=root.DP47.title('quiet');
  const head=document.createElement('summary');
  const left=label('span',name),right=label('span','');
  left.className='dp55-quiet-label';right.className='dp55-quiet-score';
  const time=Number.isFinite(o.quiet)?root.DP47.quietCaption(o.quiet):'';
  if(time)left.append(label('small',time));
  right.innerHTML=root.DP47.meter(quality);
  right.append(label('small',root.DP47.grade(quality)));
  right.style.setProperty('--dp55-grade',root.DP47.color(quality));
  head.append(left,right);
  const note=document.createElement('div');note.className='dp48-hints';
  note.append(label('span',L(
   '安靜躺著但還醒著，也算休息。除了休息多久，這個分數也會看牠休息時的心跳和呼吸是否接近平常。',
   '安静趴着但还醒着，也算休息。除了休息多久，这个分数也会看它休息时的心跳和呼吸是否接近平时。',
   'Lying still while awake counts as rest. The score reflects both time at rest and how close your pet’s heart and breathing rates were to their usual levels while resting.',
   '起きたまま静かに横になっている時間も休息に含みます。休息時間に加え、休んでいる間の心拍数と呼吸数が普段に近いかどうかも示すスコアです。',
   '깨어 있어도 가만히 누워 있으면 휴식 시간에 포함돼요. 이 점수에는 휴식 시간과 쉬는 동안의 심박수와 호흡수가 평소와 얼마나 비슷했는지가 함께 반영돼요.'
  )));
  section.append(head,note);
  return section;
 }


 function tips(){
  if(state.tab!=='deep'||state.detail||Number(state.deepType)===1)return;
  const page=document.querySelector('#app .dp-owner-deep');if(!page)return;
  const x=glossary[state.lang]||glossary.en;
  const keys=Number(state.deepType)===0?['hrv','stable']:['energy','recovery','calm'];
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
   const quiet=key==='calm'?restFacts(host,body):null;
   info.append(body);
   const reason=host.querySelector(':scope>.dp215-reason');
   if(!reason)host.append(info);else reason.after(info);
   if(quiet)info.before(quiet);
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
