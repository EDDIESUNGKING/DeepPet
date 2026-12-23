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
 let sameDay=false,extent=false;
 if(typeof state!=='undefined'&&state.tab==='deep'&&!state.detail&&[0,2].includes(Number(state.deepType))){
  if(opts.main)return;
  const c=v?.coverage;
  if(state.range===1&&c?.start&&c.end&&!v.fallback&&c.start.slice(0,10)===selected()&&c.end.slice(0,10)===selected()){
   sameDay=true;
   extent=c.start.slice(11,16)==='00:00'&&c.end.slice(11,16)==='23:59';
   if(extent&&c.observedMin>=1439&&(c.segments?.length||1)===1)return;
  }
 }
 const p=document.createElement('p');p.className='dp-observation-note'+(opts.main?' dp-observation-main':'');
 let title=opts.periodLocked?L(`本期間尚無分數（${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays} 日）`,`No scores: ${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays} days`,`ロック中：${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays}日`,`잠금: ${opts.periodLocked.qualifiedDays}/${opts.periodLocked.requiredDays}일`):
  L('記錄時間 ','Recording period: ','記録時間：','기록 시간: ')+coverageText(v,!opts.main);
 if(sameDay&&!opts.periodLocked){
  const c=v.coverage;
  title=title.replaceAll(date(selected())+' ','');
  if((extent||c.segments?.length>3)&&finite(c.observedMin)&&c.observedMin>0){
   const mins=Math.max(1,Math.round(c.observedMin));
   if(mins>=1439)return;
   title=L(`有紀錄的時段合計 ${mins} 分鐘`,`${mins} minutes recorded`,`記録は合計${mins}分です`,`총 ${mins}분 기록`);
  }
 }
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
 const keys=['energy','recovery','calm'];$$('.dp901-metric-card',main).slice(0,3).forEach((card,i)=>{
  const x=calc.period(d,n,keys[i]);paintCol($('.dp901-score-col',card),x,'#4387dc');if(x.coverage?.observedMin>0&&x.coverage.observedMin<1440)note($('.dp901-card-copy',card)||card,x,{periodLocked:n>1&&x.level==='locked'?x:null});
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

const old=render;
render=function(reset=false){old(reset);try{decorate();}catch(err){console.error('DeepPet short-window provenance',err);}};
function decorate(){if(state.tab!=='deep'||state.detail)return;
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
 if(n>1&&[0,2].includes(Number(state.deepType)))return;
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
