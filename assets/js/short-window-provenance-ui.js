/* DeepPet V10.139: annotate scores in the EXISTING card structures only.
   Existing navigation, Home, Health, other pets' datasets and core UI builders untouched. */
(function(root){'use strict';
const calc=root.DeepPetMiloAdaptiveScores;if(!calc||typeof render!=='function')return;
const $=(sel,scope=document)=>scope?.querySelector(sel), $$=(sel,scope=document)=>[...(scope?.querySelectorAll(sel)||[])];
const isMilo=()=>state.dog===0&&!state.emptyPreview&&!(typeof selectedBlank==='function'&&selectedBlank());
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const lang=()=>state.lang||'zh';
const L=(zh,en,ja,ko)=>lang()==='en'?en:lang()==='ja'?ja:lang()==='ko'?ko:lang()==='zh'&&typeof toSimplified==='function'?toSimplified(zh):zh;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const date=s=>String(s||'').replaceAll('-','/');
const shortTime=s=>s?date(s.slice(0,10))+' '+s.slice(11,16):'—';
// Keep YYYY/MM/DD once for a same-day interval. For a cross-midnight
// interval in the same year, keep the year once but retain both day labels.
const timeSpan=(a,b)=>{if(!a||!b)return '—';
 const ad=a.slice(0,10),bd=b.slice(0,10),at=a.slice(11,16),bt=b.slice(11,16);
 if(ad===bd)return shortTime(a)+(at===bt?'':'–'+bt);
 return shortTime(a)+'–'+(ad.slice(0,4)===bd.slice(0,4)?date(bd.slice(5))+' '+bt:shortTime(b));
};
const selected=()=>/^\d{4}-\d{2}-\d{2}$/.test(state.deepSelectedDate||'')?state.deepSelectedDate:calc.dates.at(-1);
function coverageText(v,compact=false){
 const c=v?.coverage;
 if(!c?.start||!c?.end)return L('還沒有完整的記錄時間','Recording times unavailable','確認できる測定時間がありません','확인된 측정 시간이 없습니다');
 const seg=c.segments||[],more=seg.length>1;
 // Do not imply uninterrupted wearing across missing intervals.
 const multi=seg.length>=2&&seg.length<=3;
 const sameDay=multi&&seg.every(x=>x.start.slice(0,10)===seg[0].start.slice(0,10)&&x.end.slice(0,10)===seg[0].start.slice(0,10));
 const s=sameDay?date(seg[0].start.slice(0,10))+' '+seg.map(x=>{
  const a=x.start.slice(11,16),b=x.end.slice(11,16);return a===b?a:a+'–'+b;
 }).join('、'):multi?seg.map(x=>timeSpan(x.start,x.end)).join('；'):timeSpan(c.start,c.end);
 const days=v.fallback&&!compact?L('沿用最近一次紀錄 · ','Latest record · ','直近の有効記録 · ','최근 유효 기록 · '):'';
 const suffix=!compact&&finite(c.observedMin)?L(`；共記錄約 ${Math.round(c.observedMin)} 分鐘${more?'（含中斷）':''}`,`; ${Math.round(c.observedMin)} observed min${more?' (with gaps)':''}`,`；有効約${Math.round(c.observedMin)}分`, `; 유효 관측 약 ${Math.round(c.observedMin)}분`):'';
 return days+s+suffix;
}
function qualityText(v){
 if(v?.level==='missing-reference')return L('已記錄，還需要適合牠的參考資料才能評分。','Readings saved. A suitable reference is needed for a score.','記録はありますが、評価に使える目安がまだありません。','기록은 있지만 점수를 매기려면 알맞은 기준이 필요해요.');
 if(!finite(v?.score))return L('還需要更多清楚的紀錄才能評分。','More clear readings are needed for a score.','評価にはもう少し鮮明な記録が必要です。','점수를 매기려면 더 선명한 기록이 필요해요.');
 if(Number.isInteger(v.scoredDays))return L(`${v.requiredDays} 天中有 ${v.scoredDays} 天有分數。其中 ${v.partialEvidenceDays} 天只有部分紀錄或估計值。`,`Scores for ${v.scoredDays} of ${v.requiredDays} days. ${v.partialEvidenceDays} days include estimates or partial records.`,`${v.requiredDays}日中${v.scoredDays}日分のスコアがあります。うち${v.partialEvidenceDays}日分は推定や一部の記録を含みます。`,`${v.requiredDays}일 중 ${v.scoredDays}일에 점수가 있어요. 이 중 ${v.partialEvidenceDays}일은 일부 기록 또는 추정값을 포함해요.`);
 if(v.level==='group-reference')return L('還在了解牠的日常，先和體型相近的成犬比較。','While learning your pet’s routine, we compare with adult dogs of similar size.','普段の様子を学習する間は、体格の近い成犬と比べます。','평소 상태를 파악할 때까지 체격이 비슷한 성견과 비교해요.');
 if(v.level==='blended-reference')return L('已把牠平常的狀態納入比較。','The comparison includes your pet’s usual readings.','普段の様子も比較に使っています。','평소 기록도 함께 비교해요.');
 if(v.level==='rest-estimate')return L('估計休息了多久，無法區分睡眠深淺。','Estimates rest time without distinguishing sleep stages.','休息時間の目安で、眠りの深さはわかりません。','쉬는 시간을 추정하며 잠의 깊이는 구분할 수 없어요.');
 if(v.proxyComposite||['proxy','motion-proxy','event-proxy'].includes(v.level))return L('估計值，只用來看變化。','An estimate for following changes over time.','変化を見るための推定値です。','변화를 살펴보기 위한 추정값이에요.');
 if(v.level==='partial'||v.notFull)return L('只反映有紀錄的時段。','Only covers periods with records.','記録できた時間だけの結果です。','기록된 시간만 반영해요.');
 return L('分數供日常觀察，無法用來診斷疾病。','Use the score to follow changes. It cannot diagnose illness.','日々の変化を見る目安で、病気の診断には使えません。','일상의 변화를 살피는 점수로 질병을 진단할 수는 없어요.');
}
function note(node,v,opts={}){
 if(!node)return;
 const before=node.querySelector(':scope > .dp-observation-note');if(before)before.remove();
 if(opts.main&&typeof state!=='undefined'&&state.tab==='deep'&&!state.detail&&Number(state.deepType)===2)return;
 const p=document.createElement('p');p.className='dp-observation-note'+(opts.main?' dp-observation-main':'');
 const title=opts.periodLocked?L(`本期間尚無分數（${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays} 日）`,`No scores: ${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays} days`,`ロック中：${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays}日`,`잠금: ${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays}일`):
  L('記錄時間 ','Recording period: ','記録時間：','기록 시간: ')+coverageText(v,!opts.main);
 p.innerHTML=`<span class="dp-observation-clock" aria-hidden="true">◷</span><span>${esc(title)}${opts.main?`<small> · ${esc(opts.periodLocked?L('目前沒有可計算的期間分數','No scored dates in this period','全ての有効日が必要です','해당 기간 모든 유효일이 필요합니다'):qualityText(v))}</small>`:''}</span>`;
 node.appendChild(p);
}
function paintCol(el,v,color){if(!el||!v)return;
 if(!finite(v.score)){el.classList.add('none');el.innerHTML='<span class="dp903-no-score">N/A</span>';return;}
 el.classList.remove('none');el.classList.add('dp-observation-scored');
 let circle=typeof dpDeepDottedScore==='function'?dpDeepDottedScore(v.score,color):`<strong>${v.score}</strong>`;
 el.innerHTML=circle+`<span class="dp-observation-grade">${L('分數','Score','点数','점수')}</span>`;
}
function sleepPaint(rootEl,value){if(!value)return;
 if(!finite(value.score)){const el=$('.dp-owner-status-heading .stat-bubble',rootEl);if(el){el.outerHTML=dpDeepDottedScore(null,'#52a97d').replace('<b>—</b><small>/100</small>','<b>N/A</b><small></small>');}const verdict=$('.dp-owner-status-heading .dp-heart-overall-verdict',rootEl);if(verdict)verdict.textContent=L('資料不足','Insufficient Data','データ不足','데이터 부족');}
 if(!value?.coverage?.start)return;
 let bubble=$('.dp-owner-status-heading .stat-bubble',rootEl);
 if(bubble&&finite(value.score)&&typeof dpDeepDottedScore==='function'){bubble.outerHTML=dpDeepDottedScore(value.score,'#52a97d');}
 $$('.dp66-status-alert.dp66-risk-na,.dp1098-no-sleep-alert',rootEl).forEach(x=>x.remove());
 const status=$('.dp-owner-status-heading .dp-heart-overall-verdict',rootEl);if(status)status.textContent=finite(value.score)?L('全天睡眠休息','24-hour rest','一日の休息','24시간 휴식'):L('休息資料不足','Insufficient rest data','休息データ不足','휴식 데이터 부족');
 const S=window.DeepPetSleep49;
 const all=value.measuredDate?calc.dayScores(value.measuredDate)?.unified?.rest?.all:null;
 const mins=all?.observedSeconds>0&&finite(all.restSeconds)?Math.round(all.restSeconds/60):finite(value.quietHours24)?Math.round(value.quietHours24*60):null;
 const total=$('.dp49-total b',rootEl);if(total)total.textContent=S.duration(mins);
 const lead=$('.dp1052-sleep-reason',rootEl);if(lead)lead.textContent=S.words('看看牠休息了多久，休息得安不安穩。','看看它休息了多久，休息得安不安稳。','How long and how soundly your pet rested.','休んだ時間と、落ち着いて過ごせたかが分かります。','얼마나 오래 편안히 쉬었는지 살펴보세요.');
 // Preserve the native chart and its accessible strip. syncTimeline updates both.

}
function cardio(rootEl,n,d){const main=$('.dp903-overview',rootEl);if(!main)return;
 const v=calc.period(d,n,'cardio');paintCol($('.dp903-overview-head .dp903-score-col',main),v,'#cf6684');note($('.dp903-overview-copy',main),v,{main:true,periodLocked:n>1&&v.level==='locked'?v:null});
 if(n===1){
  const info=$('.dp903-overview-copy',main);
  for(const p of info?$$('.dp1139-readings-warning,.dp-owner-deep-coverage-warning',info):[])p.textContent=L('此分數只反映有紀錄的時段。','This score only covers recorded periods.','記録できた時間だけのスコアです。','기록된 시간에 대한 점수예요.');
  const explain=$('.dp903-overview-copy>p:not(.dp-observation-note)',main);
  if(explain)explain.textContent=calc.baselineStage(d).ready?
   L('和牠平常的心跳及呼吸比較。','Compared with your pet’s usual heart and breathing rates.','普段の心拍や呼吸と比べます。','평소 심박과 호흡을 기준으로 살펴봐요.'):
   L('先使用一般參考值，記錄滿 14 天後會自動加入牠平常的狀態。','A general reference is used until 14 days of records are available.','14日分の記録が集まるまでは一般的な目安を使います。','14일간 기록을 모을 때까지 일반 기준을 사용해요.');
 }
 for(const key of ['heart','breath','hrv','stable']){
  const card=$(`[data-dp903-metric="${key}"]`,main);if(!card)continue;
  const val=calc.period(d,n,key);paintCol($('.dp903-score-col',card),val,'#cf6684');
  // The earlier raw-SDK header may summarize measured dates even when the score
  // selects sample data, or when the period has insufficient qualified dates.
  // The period guidance and detail view retain the traceable physical readings.
  if(n>1&&['heart','breath'].includes(key))for(const el of $$('.milo-verified-value',card))el.remove();
  note($('.dp903-metric-left',card),val,{periodLocked:n>1&&val.level==='locked'?val:null});
  const text=$('.dp903-metric-left>p:not(.dp-observation-note)',card);
  if(!text)continue;
  if(key==='hrv'){
   const research=n===1&&root.DeepPetMiloHrvResearch?.byDate?.[d];
   if(research){
    text.textContent=L('心跳可能沒有全部記錄到。這些估計值還沒經過心電圖核對，只用來看變化。','Some beats may be missing. These estimates have not been checked against an ECG. Use them for trends only.','記録できていない拍動があるかもしれません。心電図で確認していないため、変化を見る目安です。','일부 심장 박동이 기록되지 않았을 수 있어요. 심전도와 비교해 확인하지 않아 변화만 참고하세요.');
    const left=$('.dp903-metric-left',card),heading=$('h3',left);
    if(heading){let reading=$('.milo-verified-value[data-lafa-hrv-research]',left);
      if(!reading){reading=document.createElement('span');reading.className='milo-verified-value';reading.setAttribute('data-lafa-hrv-research','');heading.insertAdjacentElement('afterend',reading);}
      reading.textContent=`RMSSD ≈ ${research.rmssdMs} ms · SDNN ≈ ${research.sdnnIndexMs} ms`;
    }
    // Reuse the original card (no visual-framework changes). Display the
    // existing numerical RESEARCH index with its actual non-contiguous
    // sample duration. Formal HRV health score remains null by design.
    const scoreCol=$('.dp903-score-col',card),valueCell=$('.dp903-no-score',scoreCol);
    if(valueCell){scoreCol.classList.remove('none');valueCell.textContent=L('暫無評分','Not yet scored','未評価','점수 없음');}
    const provenance=$('.dp913-provenance-note',card);
    if(provenance)provenance.textContent=L(`估計值，已記錄 ${research.minutes} 分鐘`,`Estimated from ${research.minutes} min of records`,`${research.minutes}分間の記録から推定`,`${research.minutes}분 기록으로 추정`);
   } else text.textContent=val.freshness==='stale'?L(`上次記錄時間 ${val.lastRecordedAt?.slice(11,16)||'—'}。目前沒有新讀數。`,`Last reading at ${val.lastRecordedAt?.slice(11,16)||'—'}. No new readings yet.`,'新しい記録はまだありません。','아직 새 기록이 없어요.'):
   val.freshness==='long-window-only'?L('只能看出大致變化，目前無法判斷 HRV。','Only a broad trend is available. Current HRV is unknown.','全体の変化のみで、現在のHRVはわかりません。','전반적인 변화만 보여 현재 HRV는 알 수 없어요.'):
   finite(val.rmssd)&&finite(val.sdnn)?`RMSSD ${Math.round(val.rmssd)} ms · SDNN ${Math.round(val.sdnn)} ms · ${val.lastRecordedAt?.slice(11,16)||'—'}`:
    L('目前沒有足夠的心跳紀錄可查看 HRV。','More heartbeat readings are needed for HRV.','HRVを表示するには心拍の記録が足りません。','HRV를 확인하려면 심장 박동 기록이 더 필요해요.');
  }
  else if(key==='stable')text.textContent=val.coverage?.observedMin>0?
   L('只能看出心跳快慢的變化，還無法確認節奏是否規律。','We can see changes in heart rate, but cannot confirm how regular the beats are.','心拍数の変化はわかりますが、リズムが規則的かは確認できません。','심박수 변화는 확인되지만 리듬이 규칙적인지는 알 수 없어요.'):
   L('這一天還沒有足夠的心跳紀錄。','There are too few heartbeat readings for this day.','この日の心拍の記録が足りません。','이날의 심박 기록이 부족해요.');
  else if(finite(val.score)){const v2=calc.dayScores(val.measuredDate).vitals;
   const measured=key==='heart'?v2.hrMedian:v2.rrMedian;
   const formatted=finite(measured)?String(Math.round(measured*10)/10):'—';
   const headline=$('.milo-verified-value',card);
   if(headline)headline.textContent=formatted+(key==='heart'?' bpm':L(' 次／分',' /min',' 回／分',' 회/분'));
   text.textContent=key==='heart'?L(`這段時間心跳通常為每分鐘 ${formatted} 下。`,`Typical heart rate was ${formatted} bpm.`,`心拍はおよそ毎分${formatted}回でした。`,`심박수는 보통 분당 ${formatted}회였어요.`):
    L(`這段時間通常每分鐘呼吸 ${formatted} 次。`,`Breathing was typically ${formatted} breaths per minute.`,`呼吸はおよそ毎分${formatted}回でした。`,`호흡수는 보통 분당 ${formatted}회였어요.`);
  }
 }
}
function sleep(rootEl,n,d){const main=$('.dp-owner-sleep,.dp905-sleep-summary,.dp-owner-status-card',rootEl);if(!main)return;
 const v=calc.period(d,n,'sleep');if(n===1)sleepPaint(main,v);
 else {paintCol($('.dp903-score-col,.dp901-score-col',main),v,'#52a97d');}
 const title=$('.dp-owner-status-heading,.dp905-sleep-head,.dp-sleep-period-score-head,.dp905-sleep-summary-head',main)||main;
 const dest=title.closest('.dp-owner-status-inner')?title.querySelector('div:first-child')||title:title;
 note(dest,v,{main:true,periodLocked:n>1&&v.level==='locked'?v:null});
 for(const detail of $$('.dp-owner-sleep-facts>div',main))note(detail,v,{periodLocked:n>1&&v.level==='locked'?v:null});
}
function energy(rootEl,n,d){const main=$('.dp901-health-score',rootEl);if(!main)return;
 const v=calc.period(d,n,'activityRecovery');paintCol($('.dp901-overall-head .dp901-score-col',main),v,'#4387dc');
 note($('.dp901-overall-copy',main),v,{main:true,periodLocked:n>1&&v.level==='locked'?v:null});
 if(n===1){const msg=$('.dp901-overall-desc',main);if(msg){
  msg.textContent=L('看看牠活動時的精神、活動後恢復得如何，以及休息時能不能放鬆。','See how active your pet is, how well they recover and how easily they relax.','活動中の元気さや運動後の回復、休んでいるときの落ち着きを見ます。','활동할 때의 활력과 운동 뒤 회복, 쉴 때의 편안함을 살펴봐요.');
 }}
 const keys=['energy','recovery','calm'];$$('.dp901-metric-card',main).slice(0,3).forEach((card,i)=>{
  const x=calc.period(d,n,keys[i]);paintCol($('.dp901-score-col',card),x,'#4387dc');note($('.dp901-card-copy',card)||card,x,{periodLocked:n>1&&x.level==='locked'?x:null});
  const p=$('.dp901-metric-desc',card);if(!p)return;
  const k=keys[i];
  if(k==='recovery'){
   const e=x.primary;
   p.textContent=finite(x.score)&&e?L(`活動後心跳從每分鐘 ${e.from} 下變為 ${e.to} 下（兩分鐘後）。`,`Heart rate changed from ${e.from} to ${e.to} bpm after two minutes of rest.`,`運動後の心拍数は2分間で毎分${e.from}回から${e.to}回になりました。`,`운동 후 2분 동안 심박수가 분당 ${e.from}회에서 ${e.to}회로 바뀌었어요.`):
    L('還需要更多活動後休息時的紀錄，才能看出恢復情況。','More records of rest after activity are needed to assess recovery.','回復を見るには運動後の休息の記録が足りません。','회복을 살펴보려면 운동 뒤 휴식 기록이 더 필요해요.');
   const oldLabel=$('.dp911-recovery-label',card);
   if(oldLabel)oldLabel.textContent=e?.start&&e?.end?e.start.slice(11,16)+'–'+e.end.slice(11,16):'';
  }else if(k==='energy')p.textContent=finite(x.score)?
   L('看牠活動時有沒有精神，也會參考睡眠、心跳和呼吸。','Energy reflects activity, sleep, heart rate and breathing.','活動中の元気さを睡眠、心拍、呼吸とあわせて見ます。','활동할 때의 활력을 수면, 심박수, 호흡과 함께 살펴봐요.'):
   L('還需要更多紀錄，才能了解牠的精力。','More records are needed to assess energy.','活力を見るには記録が足りません。','활력을 확인하려면 기록이 더 필요해요.');
  else p.textContent=L('看牠休息時心跳和呼吸是否平穩。','See how steady heart rate and breathing are at rest.','休息中の心拍と呼吸が穏やかかを見ます。','쉴 때 심박과 호흡이 안정적인지 확인해요.');

 });
}
function otherPetsProvenance(rootEl,n,d){
 // Existing gallery scores remain entirely unchanged. These date-indexed
 // fixture records do NOT contain a verified wall-clock sampling time.
 const r=n===1?`${date(d)}`:`${date(new Date(Date.parse(d+'T12:00:00Z')-(n-1)*86400000).toISOString().slice(0,10))} – ${date(d)}`;
 const text=L(`資料日期：${r}；來源尚無精確測量時分。`,`Record dates: ${r}; exact observation times not provided.`,`記録日：${r}（時分は未記録）`,`기록 날짜: ${r}; 정확한 시각은 미기록`);
 const targetList=$$('.dp903-overview-copy,.dp903-metric-left,.dp901-overall-copy,.dp901-card-copy,.dp-owner-status-heading,.dp-owner-sleep-facts > div,.dp905-sleep-head,.dp905-calendar-panel',rootEl);
 for(const t of targetList){const p=document.createElement('p');p.className='dp-observation-note';p.textContent=text;t.append(p);}
}

function historicalDetail(){
 return; // native fixed detail template handled by lafa-canonical-detail.js
 if(!isMilo()||state.detail!=='dp90-waveform')return;
 const day=String(state.dp90WaveDate||selected()),kind=state.dp90WaveKind==='breath'?'breath':'heart';
 if(day==='2026-11-22'){
   const shell=$('.app-main .dp90-wave-page');if(!shell)return;
   const kind=state.dp90WaveKind==='breath'?'breath':'heart';
   const current=calc.lastRelevant(day,kind);
   const stats=$$('.milo-verified-summary > div',shell);
   if(stats[0]&&finite(current.score)){const val=$('strong',stats[0]);if(val)val.textContent=L(`短時觀測分 ${current.score}/100`,`Observed score ${current.score}/100`,`観測 ${current.score}/100`,`관측 ${current.score}/100`);}
   // The detailed value must use the same observation window as its card and score.
   if(stats[1]){const vitals=calc.dayScores(day).vitals;
    const val=kind==='heart'?vitals.hrMedian:vitals.rrMedian;
    const text=$('strong',stats[1]),label=$('small',stats[1]);
    if(finite(val)&&text)text.textContent=String(Math.round(val*10)/10)+(kind==='heart'?' bpm':L(' 次／分',' /min',' 回／分',' 회/분'));
    if(label)label.textContent=L('本段中位數','Window median','本区間中央値','현재 구간 중앙값');
   }
   if(stats[2]&&current.coverage){const val=$('strong',stats[2]);if(val)val.textContent=coverageText(current);}
   const conclusion=$('.milo-verified-conclusion>p',shell);
   if(conclusion&&finite(current.score))conclusion.textContent+=L(' 本頁觀測分依上述最近合格時段計算，不能當作完整全天評分。',' Score uses the latest qualified window, not a full-day assessment.','短時間の観測点です。','최근 유효 구간을 사용한 점수입니다.');
   return;
 } // retain native 20Hz detailed plots
 const rootPage=$('.app-main .dp90-wave-page');if(!rootPage)return;
 const raw=(root.DeepPetMiloHistory545?.samples||[]).filter(x=>x[0].slice(0,10)===day);
 const valid=raw.filter(x=>x[1]>0&&x[2]>0);if(!valid.length)return;
 const key=kind==='heart'?1:2,unit=kind==='heart'?'bpm':L('次／分','/min','回／分','회/분');
 const sort=v=>v.slice().sort((a,b)=>a-b),vals=sort(valid.map(x=>x[key]));
 const med=vals.length%2?vals[vals.length>>1]:(vals[(vals.length>>1)-1]+vals[vals.length>>1])/2;
 const min=vals[0],max=vals.at(-1),v=calc.dayScores(day)[kind];
 const relevant=v.coverage?.start&&v.coverage?.end?valid.filter(x=>x[0]>=v.coverage.start&&x[0]<=v.coverage.end):valid;
 const recentVals=relevant.map(x=>x[key]).sort((a,b)=>a-b),recentMedian=recentVals.length%2?recentVals[recentVals.length>>1]:(recentVals[(recentVals.length>>1)-1]+recentVals[recentVals.length>>1])/2;
 const recentMin=recentVals[0],recentMax=recentVals.at(-1);
 const c=calc.observed(valid.map(x=>({ts:x[0].slice(0,16),hr:x[1],rr:x[2],source:'historical',seconds:120})));
 const t=coverageText({coverage:v.coverage||c}),wholeTime=coverageText({coverage:c});
 const status=finite(v.score)?L(`短時觀測分 ${v.score}/100`,`Observed ${v.score}/100`,`観測 ${v.score}/100`,`관측 ${v.score}/100`):L('測量資料有限','Limited observation','観測情報が限定的','관측 자료 제한');
 const W=350,H=165,left=40,top=14,bottom=31,plotW=W-left-9,plotH=H-top-bottom;
 const first=Date.parse(valid[0][0]+':00'),last=Date.parse(valid.at(-1)[0]+':00');
 const scaleX=t=>left+(Date.parse(t+':00')-first)/Math.max(1,last-first)*plotW;
 const scaleY=x=>top+(1-(x-min+3)/Math.max(1,max-min+6))*plotH;
 let d='',prev=null;
 for(const row of valid){const x=scaleX(row[0].slice(0,16)),y=scaleY(row[key]);
  const dt=prev?Date.parse(row[0]+':00')-Date.parse(prev[0]+':00'):0;
  d+=(prev&&dt<=180000?'L':'M')+x.toFixed(2)+','+y.toFixed(2)+' ';prev=row;}
 // Candidate relative changes are observations, not validated emergency alarms.
 const events=[];for(let i=1;i<valid.length;i++){const prev=valid[i-1],cur=valid[i];
  if(Date.parse(cur[0]+':00')-Date.parse(prev[0]+':00')!==120000)continue;
  const delta=cur[key]-prev[key],limit=kind==='heart'?12:4;
  if(Math.abs(delta)>=limit)events.push({time:cur[0].slice(11,16),delta});
 }
 const title=kind==='heart'?L('心跳狀況','Heart rate','心拍','심박'):L('呼吸狀況','Breathing','呼吸','호흡');
 const chart=`<svg viewBox="0 0 ${W} ${H}" class="dp904-trend-svg" role="img" aria-label="${esc(title+' '+t)}"><line x1="${left}" y1="${H-bottom}" x2="${W-6}" y2="${H-bottom}" stroke="#cbd7e0"/><text x="${left-3}" y="${top+8}" text-anchor="end" font-size="10" fill="#66768b">${max}</text><text x="${left-3}" y="${H-bottom}" text-anchor="end" font-size="10" fill="#66768b">${min}</text><path d="${d}" stroke="${kind==='heart'?'#bb5477':'#487fb8'}" fill="none" stroke-width="2"/><text x="${left}" y="${H-8}" font-size="10" fill="#66768b">${valid[0][0].slice(11,16)}</text><text x="${W-7}" text-anchor="end" y="${H-8}" font-size="10" fill="#66768b">${valid.at(-1)[0].slice(11,16)}</text></svg>`;
 rootPage.querySelectorAll('section.card').forEach(x=>x.remove());
 rootPage.insertAdjacentHTML('beforeend',`<section class="card dp904-wave-card"><div class="dp904-wave-title"><span class="dp904-step">01</span><h3>${esc(title)}</h3></div><div class="milo-verified-summary"><div><small>${L('狀況','Status','状態','상태')}</small><strong>${esc(status)}</strong></div><div><small>${L('本段中位數','Median','中央値','중앙값')}</small><strong>${recentMedian} ${unit}（${recentMin}–${recentMax}）</strong></div><div><small>${L('量測時段','Measurement window','観測期間','측정 구간')}</small><strong>${esc(t)}</strong></div></div><div class="milo-verified-conclusion"><b>${L('結論','Conclusion','結論','결론')}</b><p>${L('已從歷史量測直接計算短時分數與趨勢；這是每2分鐘一次的紀錄，並非連續20Hz原始波形，也不是疾病診斷。','Computed from two-minute historical samples, not a continuous 20 Hz raw waveform or clinical diagnosis.','2分間隔の履歴から算出。20Hz原波形ではありません。','2분 간격 기록에서 계산했으며 연속 20Hz 원시 파형은 아닙니다.')}</p></div></section><section class="card dp904-wave-card"><div class="dp904-wave-title"><span class="dp904-step">02</span><h3>${L('兩分鐘紀錄趨勢','Two-minute recorded trend','2分間隔の記録','2분 간격 추세')}</h3></div>${chart}<p class="dp904-small-note">${L('全段趨勢：','Full trend: ','全体の記録：','전체 기록: ')}${esc(wholeTime)}</p></section><section class="card dp904-wave-card"><div class="dp904-wave-title"><span class="dp904-step">03</span><h3>${L('值得回看的時間點','Changes worth reviewing','確認する変化','확인할 변화')}</h3></div>${events.length?events.slice(0,10).map(x=>`<div class="dp904-event-choice"><b>${esc(x.time)}</b><span>${x.delta>0?'+':''}${x.delta} ${unit}</span></div>`).join(''):L('未找到超出本段相對變化門檻的相鄰時間點。','No adjacent samples met the review threshold.','明確な変化はありません。','뚜렷한 변화 없음')}<p class="dp904-small-note">${L('僅作波動回看，不是醫療或一級提醒。','Relative review markers only, not clinical alerts.','診断や緊急通知ではありません。','진단 또는 응급 알림이 아닙니다.')}</p></section>`);
}

const old=render;
render=function(reset=false){old(reset);try{decorate();}catch(err){console.error('DeepPet short-window provenance',err);}};
function decorate(){if(state.tab!=='deep')return;if(state.detail){historicalDetail();return;}
 const rootEl=$('.app-main .dp-owner-deep');if(!rootEl)return;
 // Fix an existing V10.139 text-only calendar defect: 10/30 was rendered as 1N/A.
 // Use the button's actual date attribute. Do not alter any score, data or layout.
 for(const dayButton of $$('[data-action="dp905-date-open"][data-date]',rootEl)){
  const label=$(':scope > small',dayButton),d=dayButton.getAttribute('data-date');
  if(label&&label.textContent.includes('N/A')&&/^\d{4}-\d{2}-\d{2}$/.test(d))
   label.textContent=date(d.slice(5));
 }
 const n=[1,7,30].includes(Number(state.range))?Number(state.range):1;
 const d=isMilo()?selected():typeof deepChosenDate==='function'?deepChosenDate():null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return;
 // No extra cards, dates or annotations are added to any other pet.
 if(!isMilo())return;
 if(n>1){const lock=calc.period(d,n,'cardio');const quality=$('.dp-range-quality',rootEl);
  if(quality&&lock.level==='locked')quality.textContent=L(`本期間 ${lock.qualifiedDays}/${n} 日有分數；目前資料不足。`,`Scored days ${lock.qualifiedDays}/${n}; insufficient data.`,`有効日 ${lock.qualifiedDays}/${n} · 期間点は全日後`,`유효일 ${lock.qualifiedDays}/${n} · 모두 채워야 기간 점수 해제`);
 }
 if(state.deepType===0)cardio(rootEl,n,d);
 else if(state.deepType===1)sleep(rootEl,n,d);
 else energy(rootEl,n,d);
}
try{if(!window.__dpBooting)decorate();}catch(e){console.error('DeepPet short-window initial',e);}
// Refresh an open Milo Deep page hourly without requiring a full-day recording.
// SDK ingestion also refreshes immediately, inside ingestMeasurements().
if(typeof root.setInterval==='function')root.setInterval(()=>{
 try{if(typeof state!=='undefined'&&state.tab==='deep'&&isMilo()&&document.visibilityState==='visible')render(false);}
 catch(err){console.error('DeepPet hourly observation refresh',err);}
},60*60*1000);
root.DeepPetShortWindowProvenance=Object.freeze({version:'v10.139-small-timestamps',usesExistingLayout:true,periodUnlock:[7,30]});
})(window);
