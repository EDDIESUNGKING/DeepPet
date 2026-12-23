/* A dated source label, not a health-score override. Preserve existing layout. */
(function(root){'use strict';const prior=render;
render=function(){const ret=prior.apply(this,arguments);try{
 if(state.dog!==0||state.tab!=='deep'||state.emptyPreview)return ret;
 const main=document.querySelector('.app-main');if(!main)return ret;
 const date=state.detail==='dp90-waveform'?state.dp90WaveDate:state.detail==='dp905-sleep-day'?state.dp905ChosenDate:state.detail==='dp905-energy-day'?(state.dp905ChosenDate||state.dp936EnergyDate):deepChosenDate();
 const day=date,n=Number(state.range)||1,period=n>1&&!state.detail;
 // Historical raw-vs-summary evidence is rendered synchronously by the final
 // wrapper, so observers cannot silently replace the end-of-day explanation.
 if(!state.detail&&state.deepType===0&&n===1){const e=root.DeepPetMiloWaveQC?.lastConnectedHRV?.[date];if(e){
 const card=main.querySelector('[data-dp903-metric="hrv"]');const host=card?.querySelector('.dp903-metric-left')||card||main;
 let note=host.querySelector('[data-dp145-hrv-evidence]');if(!note){note=document.createElement('p');note.dataset.dp145HrvEvidence='';note.className='dp145-hrv-evidence';host.append(note);}note.style.cssText='font-size:11px;line-height:1.45;color:#67758a;margin:5px 0;overflow-wrap:anywhere;';
 const raw=String(e.lastRawPacketAt).slice(11,19),last=String(e.lastObservedAt).slice(11,16),vm=Number(e.validMinutes||0).toFixed(2),ex=Number(e.excludedMinutes||0).toFixed(2),cov=(100*(e.signalConfidence||0)).toFixed(1);
 note.textContent=window.DeepPetSleep49.words(`心跳記錄到 ${raw}。訊號不清楚時，估計可能有誤差。`,`心跳记录到 ${raw}。信号不清楚时，估计可能有误差。`,`Heartbeat data through ${raw}. A weak signal can affect this estimate.`,`心拍の記録は${raw}までです。信号が弱いと推定値に誤差が出ることがあります。`,`심장 박동은 ${raw}까지 기록됐어요. 신호가 약하면 추정치에 오차가 생길 수 있어요.`);
 }}

 // Legacy period sleep template uses its own rolling endpoint; enforce the selected date ledger.
 if(!state.detail&&state.deepType===1&&/^\d{4}-\d{2}-\d{2}$/.test(date||'')){
  const head=main.querySelector(period?'.dp905-sleep-summary .dp905-sleep-head':'.dp-owner-sleep .dp-owner-status-heading');
  if(head){const v=root.DeepPetMiloAdaptiveScores.period(date,n,'sleep').score;const target=head.querySelector('.dp-status-score,.stat-bubble,.dp90-unavailable')||head.lastElementChild;
   if(target&&target!==head.firstElementChild)target.outerHTML=dpDeepDottedScore(v,'#52a97d').replace('<b>—</b><small>/100</small>','<b>N/A</b><small></small>');}
 }

 const calc=root.DeepPetMiloAdaptiveScores,containsFixture=period?calc.dates.some(d=>d<=date&&d>=root.DeepPetUnifiedDeep.dateAdd(date,1-n)&&calc.usesFixture(d)):calc.usesFixture(day);
 if(!containsFixture)return ret;
 const lang=state.lang,localized=(z,zh,en,ja,ko)=>({zh,zht:z,en,ja,ko}[lang]||en);
 const label=period?localized('期間含展示波形；各日按其來源顯示。','期间含展示波形；各日按其来源显示。','Includes presentation data, not new measurements.','期間には合成波形が含まれます。','기간에는 합성 파형이 포함됩니다.'):
 localized(day+' · 產品展示波形，非即時量測。',day+' · 产品展示波形，非实时测量。',day+' · Presentation waveforms, not new measurements.',day+' · 合成3信号波形（実測ではありません）。',day+' · 합성 3채널 파형 (실측 아님).');
 const note=document.createElement('p');note.dataset.lafaSource='synthetic-waveform';note.className='dp-observation-note';note.style.cssText='margin:6px 12px 8px;font-size:11px;line-height:1.5;color:#67758a;';note.textContent=label;
 const host=main.querySelector('.dp-owner-deep')||main.firstElementChild||main;host.prepend(note);
 if(period)return ret;
 // Avoid describing the generated day as device-captured data.
 const walk=document.createTreeWalker(host,NodeFilter.SHOW_TEXT);let t;while(t=walk.nextNode()){
  if(t.parentElement?.closest('[data-lafa-source],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble')||root.DeepPetPresentationPreservesOwnerTextV1089?.(t.nodeValue))continue;
  const next=t.nodeValue.replace(/實測/g,'估計').replace(/实测/g,'估计').replace(/\bMeasured\b/g,'Estimated').replace(/\bmeasured\b/g,'estimated').replace(/\bActual measurement\b/gi,'Estimated value').replace(/実測/g,'推定').replace(/실측/g,'추정');if(next!==t.nodeValue)t.nodeValue=next;
 }
 if(!state.detail&&state.deepType===0){const m=root.DeepPetMiloAdaptiveScores.dayScores(day).unified,h=m.hrv;
  const hrv=host.querySelector('[data-dp903-metric="hrv"] .dp903-metric-left > p');if(hrv&&h){const fmt=v=>Number.isFinite(v)?v.toFixed(1):"—";hrv.textContent=`RMSSD ${fmt(h.rmssd)} ms · SDNN ${fmt(h.sdnn)} ms · NNVGR ${fmt(h.nvgr)} bpm · ${Number.isFinite(h.minutes)?h.minutes:"—"} min`;}
  const stable=host.querySelector('[data-dp903-metric="stable"] .dp903-metric-left > p');if(stable)stable.textContent=localized('依同一心搏波形逐搏間隔計算。','依同一心搏波形逐搏间隔计算。','Calculated from the same waveform-derived beat intervals.','同じ波形の拍動間隔から計算。','같은 파형의 박동 간격으로 계산.');}
 }catch(e){console.error('dated source label',e);}return ret;};
})(window);
