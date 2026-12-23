/* V10.223: consumer layout and concise source notice. No changes to daily scores. */
(function(){'use strict';const q=(e,s)=>e?.querySelector(s),a=(e,s)=>Array.from(e?.querySelectorAll(s)||[]);
const locale=(zh,zht,en,ko)=>({zh,zht,en,ko})[state.lang]||en;
function run(){const app=q(document,'#app'),main=q(app,'.app-main');if(!main)return;
 app.classList.toggle('dp223-en',state.lang==='en');
 // Eliminate repetitive upper-right chips; retain a plain, accurate data-source statement within health views, not a marketing badge.
 const day=state.tab==='deep'&&state.dog===0&&!state.emptyPreview&&(state.detail==='dp90-waveform'?state.dp90WaveDate:state.detail==='dp905-sleep-day'?state.dp905ChosenDate:state.detail==='dp905-energy-day'?(state.dp905ChosenDate||state.dp936EnergyDate):!state.detail&&Number(state.range||1)===1?deepChosenDate():null);
 const fixtureDay=typeof day==='string'&&window.DeepPetMiloAdaptiveScores?.usesFixture(day)===true;
 for(const n of a(app,'[data-dp-investor-disclosure],[data-lafa-source],.dp217-source-chip,.dp223-provenance'))n.remove();
 if(fixtureDay){
  const label=locale('系统生成记录','系統生成紀錄','Generated records','생성 기록');
  const sub=q(main,'.dp932-wave-subtitle');
  if(sub)sub.textContent=day+' · '+label;
  else{const host=q(main,'.dp-owner-deep')||q(main,'.app-pad')||main;const notice=document.createElement('p');notice.className='dp-observation-note';notice.dataset.lafaSource='synthetic-waveform';notice.textContent=day+' · '+label;notice.style.cssText='margin:6px 12px 8px;font-size:11px;line-height:1.5;color:#67758a;';host.prepend(notice);}
  for(const note of a(main,'.dp-observation-note:not([data-lafa-source])')){const w=document.createTreeWalker(note,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){t.nodeValue=t.nodeValue.replace(/量測依據：|测量依据：|量测依据：|Measured: |측정 시각: /g,locale('记录时段：','紀錄時段：','Record window: ','생성 기록 시간: ')).replace(/依量測資料計算；非獸醫診斷|依量测资料计算；非兽医诊断|Short-window observation score, not a veterinary diagnosis|단시간 참고 추정값, 수의학 진단 아님/g,locale('示意数据，不代表实际健康状况。','示意數據，不代表實際健康狀況。','Not based on actual measurements.','실측 기록이 아니며 실제 건강 상태를 나타내지 않습니다.'));}}
 }
 if(!fixtureDay&&!state.emptyPreview&&state.dog!==31&&!(typeof dpUsesRealMeasurements==='function'&&dpUsesRealMeasurements(state.dog))&&(['home','deep','health'].includes(state.tab)||state.detail==='age-detail'||(state.tab==='me'&&!!q(main,'.dp928-model-card')))){
  const note=document.createElement('p');note.className='dp223-provenance';note.textContent=locale('来源：系统生成或历史记录。','來源：系統生成或歷史紀錄。','Source: generated or historical records.','출처: 생성 또는 과거 기록.');
  const stock=state.dog>=1&&state.dog<=30&&!(typeof dpUsesRealMeasurements==='function'&&dpUsesRealMeasurements(state.dog))&&!currentDog()?.dpFixtureInvalidated;if(stock)note.textContent=locale('来源：系统生成及历史记录。','來源：系統生成及歷史紀錄。','Source: generated and historical records.','출처: 생성 및 과거 기록.');const summary=state.tab==='home'&&!state.detail?q(main,'.summary-card'):state.detail==='age-detail'?q(main,'.dp215-model-age'):state.tab==='me'&&!state.detail?q(main,'.dp928-model-card'):null;if(summary)summary.after(note);else{const host=q(main,'.dp-owner-deep')||q(main,'.app-pad')||main;const footer=q(host,':scope > .footer-space');if(footer)footer.before(note);else host.append(note);}
 }
 for(const n of a(app,'#dp174-journal,.dp204-source-button'))n.remove();
 if(state.detail==='age-detail'){const health=q(main,'.dp215-model-score'),age=q(main,'.dp215-model-age');const hp=q(health,'h4 + p'),ap=q(age,'h4 + p');if(hp)hp.textContent=dp42Words('點選健康狀態，查看心跳、呼吸、睡眠、精力、HRV 和恢復。','点选健康状态，查看心跳、呼吸、睡眠、精力、HRV 和恢复。','Tap Health Status to see heart rate, breathing, sleep, energy, HRV and recovery.','健康状態をタップすると、心拍、呼吸、睡眠、活力、HRV、回復を確認できます。','건강 상태를 누르면 심박수, 호흡, 수면, 활력, HRV, 회복을 확인할 수 있어요.');if(ap)ap.textContent=locale('实际年龄与近期整体健康评分。年龄为健康状态估计，不代表实际生物年龄或寿命。','實際年齡與近期整體健康評分。年齡為健康狀態估計，不代表實際生物年齡或壽命。','Chronological age and recent wellness results. This estimate does not measure biological age or predict lifespan.','실제 나이와 최근 종합 건강 점수. 추정치이며 실제 생물학적 나이나 수명을 예측하지 않습니다.');}
 // Explain a missing composite only when its required recovery component is unavailable.
 const oldMissing=q(main,'.dp235-missing-recovery');if(oldMissing)oldMissing.remove();
 if(state.tab==='home'&&!state.detail&&!state.emptyPreview&&state.dog!==31){
  const day=window.DP47?.health?.(),v=day?.measures;
  if(v&&day.score==null&&v.recovery==null&&['heart','breath','sleep','energy'].every(k=>Number.isFinite(v[k]))){
   const n=document.createElement('p');n.className='dp223-provenance dp235-missing-recovery';
   n.textContent=dp42Words('今天還缺少活動後的恢復記錄，暫時無法計算健康狀態。','今天还缺少活动后的恢复记录，暂时无法计算健康状态。','Today’s health status needs a record of recovery after activity.','今日は活動後の回復記録がないため、健康状態を算出できません。','오늘 활동 후 회복 기록이 없어 건강 상태를 계산할 수 없습니다.');
   q(main,'.summary-card')?.after(n);
  }
 }
 if(state.lang==='en'&&state.tab==='home'&&!state.detail){for(const [i,lane] of a(main,'.dp-lane-copy').entries()){const label=q(lane,'strong');if(label&&i<2)label.textContent=i===0?'Body Condition':'Body Rhythm';const sub=q(lane,'small');if(sub&&i===1)sub.textContent='Calm · Beat stability';}}
 if(state.tab==='deep'&&!state.detail){for(const head of a(main,'.dp222-child-head')){const icon=q(head,'.dp222-icon'),copy=q(head,'.dp222-copy');if(!icon||!copy||!q(copy,'h3')||!q(copy,'.dp222-caption'))continue;head.classList.add('dp223-head');copy.classList.add('dp223-copy');if(icon.parentElement!==copy)copy.prepend(icon);}}
 // Customer-facing wording: use human-readable descriptions, preserving provenance.
 const roots=[app,q(document,'#overlay-root'),q(document,'#dp-story-panel')];
 for(const base of roots){if(!base)continue;const w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement?.closest('script,style,textarea,input,[contenteditable=true],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble,.dp-im-row,.dp70-note-entry')||window.DeepPetPresentationPreservesOwnerTextV1089?.(n.nodeValue))continue;const v=n.nodeValue;let x=v.replace(/\bInteractive demo\b/gi,'Product overview').replace(/\bConnected \(demo\)/gi,'Device Connection').replace(/\bSynthetic sample data, not collar readings\./gi,'Generated waveforms, not collar readings.').replace(/\bIncludes sample data\b/gi,'Generated records').replace(/\bDemo data\b/gi,'Generated records').replace(/\bDemo\b/gi,'Preview').replace(/含[示範示范例]{2}資[料訊]/g,'合成紀錄').replace(/含示例数据/g,'合成记录').replace(/示例資料|示範資料|展示資料|模擬資料/g,'合成資料').replace(/示例数据|示范数据|展示数据|模拟数据/g,'合成数据').replace(/예시 데이터 포함/g,'생성 기록').replace(/데모 데이터|예시 데이터/g,'생성 기록');if(x!==v)n.nodeValue=x;}}
 const ver=window.DeepPetReleaseVersion;if(ver){for(const e of a(app,'.app-build-version')){const label='DeepPet Version '+ver;if(e.textContent!==label)e.textContent=label;}window.DeepPetBuildVersion=ver;}
}
const prior=render;render=function(...args){const r=prior.apply(this,args);try{run();}catch(e){console.error('V10.223 consumer layout',e);}return r;};if(!window.__dpBooting)render(false);
})();
