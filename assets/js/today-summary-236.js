/* V10.237: significance-filtered summaries and contextual comparisons.
 * Read-only. Never mix animals, source modes or historical dates; no score changes.
 * Quiet-rest estimates are NOT verified sleep. Thresholds are engineering gates, not diagnoses. */
(function(root){'use strict';
 const keys=['cardio','sleep','activityRecovery'];
 const L=(tw,zh,en,ko)=>({zht:tw,zh,en,ko})[state.lang]||en;
 const finite=v=>typeof v==='number'&&Number.isFinite(v), mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
 const fmt=v=>String(Math.round(v*10)/10), pct=(v,b)=>Math.round(100*(v/b-1));
 const names={heart:['心率','心率','Heart rate','심박수'],breath:['呼吸','呼吸','Breathing','호흡'],hrv:['HRV','HRV','HRV','HRV'],sleep:['睡眠','睡眠','Sleep','수면'],energy:['精力','精力','Energy','활력'],recovery:['活動後恢復','活动后恢复','Post-activity recovery','활동 후 회복'],cardio:['心跳與呼吸','心跳与呼吸','Heart & Breathing','심폐 상태'],activityRecovery:['精力與恢復','精力与恢复','Energy and recovery','활력·회복']};
 const name=k=>state.lang==='ja'?({heart:'心拍',breath:'呼吸',hrv:'HRV',sleep:'睡眠',energy:'活力',recovery:'運動後の回復',cardio:'心拍と呼吸',activityRecovery:'活力と回復'}[k]||L(...names[k])):L(...names[k]);
 const domains={cardio:['heart','breath','hrv'],sleep:['sleep'],activityRecovery:['energy','recovery']};
 const model=r=>r?.unified||r;
 // Summaries must not restore observations that daily and period scoring
 // rejected. Check the envelope too, before flattening it into a day model.
 const unusable=x=>x?.integrity?.realEvidenceValid===false||x?.requiresReingest===true;
 const consistent=r=>!unusable(r)&&!unusable(r.unified)&&
  (!r.unified||!r.scores||Object.keys(r.scores).every(k=>Object.is(r.scores[k],r.unified.scores?.[k])));
 function population(all,today){
  const U=root.DeepPetUnifiedDeep,by=new Map(),first=U.dateAdd(today,-45);
  for(const r of all||[]){
   if(!r?.date||r.date>today||r.date<first||!U.validBirthDate(r.date))continue;
   const a=by.get(r.date)||[];a.push(r);by.set(r.date,a);
  }
  const now=by.get(today)||[];
  if(now.length!==1||!consistent(now[0]))return {m:null,history:[],source:null};
  const r=now[0],m=model(r),source=U.sourceKind(r),owner=U.periodOwner(r);
  if(!m||!['real','synthetic'].includes(source)||!owner||owner==='conflict'||m.date!==today)return {m:null,history:[],source:null};
  const tagged=x=>({...model(x),petId:owner,dataProvenance:source==='real'?'sdk-waveform-unified':'sdk-demo-fixture'});
  const history=[...by.entries()].filter(([d,a])=>d<today&&a.length===1&&consistent(a[0])&&
    U.sourceKind(a[0])===source&&U.periodOwner(a[0])===owner&&model(a[0])?.date===d&&
    model(a[0])?.deviceId===m.deviceId&&model(a[0])?.mappingId===m.mappingId)
   .sort((a,b)=>b[0].localeCompare(a[0])).map(x=>tagged(x[1][0]));
  return {m:tagged(r),history,source};
 }
 // Archived rest bins include all valid observations, not just quiet seconds.
 // Demand >=90% coverage AND >=95% quiet share AND low motion to minimize contamination.
 const validBin=b=>b?.valid===true&&b.night===true&&b.rest===true&&Number.isInteger(b.i)&&b.i>=0&&b.i<48&&finite(b.seconds)&&b.seconds>=1620&&b.seconds<=1800&&finite(b.quietSeconds)&&b.quietSeconds<=b.seconds&&b.quietSeconds>=.95*b.seconds&&finite(b.motion)&&b.motion<=25&&finite(b.breath)&&b.breath>0&&b.breath<=120&&finite(b.heart)&&b.heart>=25&&b.heart<=350;
 function quietComparison(m,history){const bins=root.DeepPetContext238?[...root.DeepPetContext238.validBins(m).values()]:(m.rest?.bins||[]).filter(validBin), matches=[];for(const b of bins){const past=history.map(h=>(root.DeepPetContext238?root.DeepPetContext238.validBins(h).get(b.i):(h.rest?.bins||[]).find(x=>x.i===b.i&&validBin(x)))).filter(Boolean).slice(0,14);if(past.length<7)continue;const base=mean(past.map(x=>x.breath));matches.push({i:b.i,v:b.breath,base,days:past.length});}const high=matches.filter(x=>x.v>=1.30*x.base&&x.v-x.base>=5); // Two consecutive 30-min bins, no midnight bridge.
 const run=high.filter(x=>high.some(y=>Math.abs(x.i-y.i)===1));if(run.length<2)return null;const v=mean(run.map(x=>x.v)),b=mean(run.map(x=>x.base));return {v,b,percent:pct(v,b),bins:run.length,days:Math.min(...run.map(x=>x.days))};}
 const validEvent=(e,date)=>e?.mode==='post-activity'&&e.evidence==='aligned-second-rate-windows'&&e.estimated===false&&e.start?.slice(0,10)===date&&e.end?.slice(0,10)===date&&Date.parse(e.end)-Date.parse(e.start)===120000&&finite(e.intensity)&&e.intensity>=45&&e.intensity<=100&&finite(e.from)&&e.from>=25&&e.from<=350&&finite(e.to)&&e.to>=25&&e.to<=350&&finite(e.drop)&&Math.abs(e.drop-(e.from-e.to))<.1;
 function recoveryComparison(m,history){const events=(root.DeepPetContext238?root.DeepPetContext238.validEvents(m):(m.details?.recovery?.events||[]).filter(e=>validEvent(e,m.date)));const matches=[];for(const e of events){const past=history.map(h=>{const ev=(root.DeepPetContext238?root.DeepPetContext238.validEvents(h):(h.details?.recovery?.events||[]).filter(x=>validEvent(x,h.date))).filter(x=>Math.abs(x.intensity-e.intensity)<=10);return ev.length?{from:mean(ev.map(x=>x.from)),drop:mean(ev.map(x=>x.drop))}:null;}).filter(Boolean).slice(0,14);if(past.length<7)continue;const b=mean(past.map(x=>x.from)),drop=mean(past.map(x=>x.drop));if(drop>=10&&e.from>=b*1.20&&e.from-b>=15&&e.drop<=drop*.65&&drop-e.drop>=10)matches.push({from:e.from,drop:e.drop,b,baseDrop:drop,days:past.length});}if(matches.length<2)return null;return {from:mean(matches.map(x=>x.from)),drop:mean(matches.map(x=>x.drop)),b:mean(matches.map(x=>x.b)),baseDrop:mean(matches.map(x=>x.baseDrop)),count:matches.length,days:Math.min(...matches.map(x=>x.days))};}
 function restComparison(m,history){if(m.rest?.all?.qualified!==true||m.rest?.night?.qualified!==true)return null;const a=m.rest.all, past=history.map(h=>h.rest?.all).filter(x=>x?.qualified===true&&finite(x.hours)&&x.hours>0&&finite(x.interruptions)&&Math.abs(x.observedHours-a.observedHours)<=1).slice(0,14);if(past.length<7||!finite(a.hours)||!finite(a.interruptions))return null;const h=mean(past.map(x=>x.hours)),i=mean(past.map(x=>x.interruptions));return a.hours<=h*.75&&h-a.hours>=2||a.interruptions>=Math.max(i*1.5,i+5)?{h,i,hours:a.hours,interruptions:a.interruptions,days:past.length}:null;}
 function findings(all,today){const {m,history,source}=population(all,today), out=[];if(!m)return {m,source,out,history};const q=quietComparison(m,history);if(q){const {v,b,percent,bins}=q;out.push({id:'quiet-breath',targets:['breath','sleep','cardio'],rank:2,text:L(`夜間安靜休息時，呼吸頻率較日常同時段平均值增加 ${percent}%（${fmt(b)} → ${fmt(v)} 次/分；${bins*30} 分鐘的高覆蓋時段）。`, `夜间安静休息时，呼吸频率较日常同时段平均值增加 ${percent}%（${fmt(b)} → ${fmt(v)} 次/分；${bins*30} 分钟的高覆盖时段）。`,`During quiet nighttime rest, breathing was ${percent}% above the usual same-time average (${fmt(b)} → ${fmt(v)} breaths/min; ${bins*30} min of high-coverage intervals).`,`야간 안정 휴식 시 호흡수가 평소 같은 시간대 평균보다 ${percent}% 높았습니다(${fmt(b)} → ${fmt(v)}회/분, 측정률이 높은 ${bins*30}분 구간).`),advice:L('請在真正入睡且未喘氣時複核呼吸；若持續偏高，聯絡獸醫。','请在真正入睡且未喘气时复核呼吸；若持续偏高，联系兽医。','Recheck breathing during actual sleep without panting; contact a vet if it remains elevated.','실제 수면 중 헐떡이지 않을 때 호흡을 다시 확인하고 계속 높으면 수의사에게 문의하세요.')});}
 const r=recoveryComparison(m,history);if(r){out.push({id:'matched-recovery',targets:['heart','recovery','cardio','activityRecovery'],rank:2,text:L(`相近活動強度下，活動結束時心率較日常平均值高 ${pct(r.from,r.b)}%（${fmt(r.b)} → ${fmt(r.from)} BPM），今日 ${r.count} 次有效事件。${root.DeepPetContext238.recoveryDropText(r.baseDrop,r.drop,"zht")}`,`相近活动强度下，活动结束时心率较日常平均值高 ${pct(r.from,r.b)}%（${fmt(r.b)} → ${fmt(r.from)} BPM），今日 ${r.count} 次有效事件。${root.DeepPetContext238.recoveryDropText(r.baseDrop,r.drop,"zh")}`,`After similar activity intensity, end-of-activity heart rate was ${pct(r.from,r.b)}% above usual (${fmt(r.b)} → ${fmt(r.from)} BPM), (${r.count} valid events today); ${root.DeepPetContext238.recoveryDropText(r.baseDrop,r.drop,"en")}`,`비슷한 활동 강도에서 종료 시 심박수가 평소보다 ${pct(r.from,r.b)}% 높았고(${fmt(r.b)} → ${fmt(r.from)} BPM), 오늘 유효 ${r.count}회. ${root.DeepPetContext238.recoveryDropText(r.baseDrop,r.drop,"ko")}`),advice:L('若反覆出現，請安排獸醫評估；不要為了重測而強迫運動。','若反复出现，请安排兽医评估；不要为了重测而强迫运动。','Arrange a veterinary review if this recurs; do not force exercise to retest.','반복되면 수의사 평가를 받고 재측정을 위해 운동을 강요하지 마세요.')});}
 const s=root.DeepPetHealth240?null:restComparison(m,history);if(s){const short=s.hours<=s.h*.75&&s.h-s.hours>=2;out.push({id:'rest-change',targets:['sleep'],rank:2,text:short?L(`今日推估休息時間較日常平均減少 ${fmt(s.h-s.hours)} 小時（${fmt(s.h)} → ${fmt(s.hours)} 小時）。`,`今日推估休息时间较日常平均减少 ${fmt(s.h-s.hours)} 小时（${fmt(s.h)} → ${fmt(s.hours)} 小时）。`,`Estimated rest time fell ${fmt(s.h-s.hours)} hours below usual (${fmt(s.h)} → ${fmt(s.hours)} h).`,`추정 휴식 시간이 평소 평균보다 ${fmt(s.h-s.hours)}시간 줄었습니다(${fmt(s.h)} → ${fmt(s.hours)}시간).`):window.DeepPetSleep49.words('今天休息得比平常零碎，可以看看牠有沒有被打擾。','今天休息得比平常零碎，可以看看它有没有被打扰。','Rest was more broken up than usual. Check for disturbances.','普段より休息が途切れがちです。気になる音などがないか確認しましょう。','평소보다 휴식이 자주 끊겼어요. 방해받은 일이 없었는지 살펴보세요.'),advice:null});}
 const extra=(root.DeepPetContext238?.find(m,history)||[]).map(f=>root.DeepPetContext238.localize(f,state.lang));
 const deeper=(root.DeepPetHealth240?.find(m,history)||[]).map(f=>root.DeepPetHealth240.localize(f,state.lang)).filter(Boolean);
 if(deeper.some(f=>f.id.startsWith("rest-"))){const i=out.findIndex(f=>f.id==="rest-change");if(i>=0)out.splice(i,1);}out.push(...deeper);
 if(extra.some(f=>f.id==='persistent-breath')){const i=out.findIndex(f=>f.id==='quiet-breath');if(i>=0)out.splice(i,1);}
 if(out.some(f=>f.id==='matched-recovery')){for(const f of extra.filter(f=>!['activity-heart','slow-heart-recovery'].includes(f.id)))out.push(f);}else out.push(...extra);
 if(source==='real'){const more=(root.DeepPetDepth245?.appFind(m,history)||[]).map(f=>root.DeepPetDepth245.localize(f,state.lang)).filter(Boolean);out.push(...more);}
 out.sort((a,b)=>b.rank-a.rank);return {m,source,out,history};}
 function personalBaseline14(m,history,key){const U=root.DeepPetUnifiedDeep;if(!m||!['energy','recovery'].includes(key))return null;const valid=h=>h?.evidence?.complete?.[key]===true&&finite(h?.scores?.[key])&&h.scores[key]>=0&&h.scores[key]<=100;const by=new Map();for(const h of history||[]){if(h.date>=m.date||h.date<U.dateAdd(m.date,-14)||h.petId!==m.petId||h.dataProvenance!==m.dataProvenance||h.deviceId!==m.deviceId||h.mappingId!==m.mappingId)continue;if(!by.has(h.date))by.set(h.date,[]);by.get(h.date).push(h);}const values=[...by.values()].filter(a=>a.length===1&&valid(a[0])).map(a=>a[0].scores[key]);return {days:values.length,current:valid(m)?m.scores[key]:null,baseline:values.length===14?mean(values):null};}
 function baselineLine(m,history,key){
  const b=personalBaseline14(m,history,key);if(!b)return '';
  const W=window.DeepPetSleep49.words;
  const label=state.lang==='ja'?(key==='energy'?'活力':'活動後の回復'):name(key);
  if(b.current===null)return W(`${label}：這天的紀錄還不夠。`,`${label}：这天的记录还不够。`,`${label}: More records are needed for this day.`,`${label}：この日の記録がまだ足りません。`,`${label}: 이날 기록이 아직 부족해요.`);
  if(b.baseline===null)return W(`${label}：自動記錄中（${b.days}/14 天），不需要手動設定。`,`${label}：自动记录中（${b.days}/14 天），不需要手动设置。`,`${label}: Learning your pet’s routine automatically (${b.days}/14 days). No setup needed.`,`${label}：普段の様子を自動で記録中（${b.days}/14日）。設定は不要です。`,`${label}: 평소 상태를 자동으로 기록하고 있어요(${b.days}/14일). 따로 설정할 필요가 없어요.`);
  const delta=Math.round((b.current-b.baseline)*10)/10,change=delta>0?'+'+fmt(delta):fmt(delta);
  return W(`${label}：這天 ${fmt(b.current)} 分，前 14 天平均 ${fmt(b.baseline)} 分（${change} 分）。`,`${label}：这天 ${fmt(b.current)} 分，前 14 天平均 ${fmt(b.baseline)} 分（${change} 分）。`,`${label}: ${fmt(b.current)} on this day, compared with ${fmt(b.baseline)} over the previous 14 days (${change}).`,`${label}：この日は${fmt(b.current)}点、過去14日間の平均は${fmt(b.baseline)}点（${change}点）です。`,`${label}: 이날 ${fmt(b.current)}점, 이전 14일 평균 ${fmt(b.baseline)}점(${change}점)이에요.`);
 }
 function summarize(all,key,today){const g=root.DeepPetGuidance216,{m,source,out,history}=findings(all,today),eligible=g.scope(all,key,1,today),score=eligible.stat.score,result={score,risk:g.tier(score),lines:[],source};const relevant=out.filter(x=>x.targets.includes(key));if(relevant.length&&result.risk!=='high')result.risk='medium';
 const children=domains[key]||[key],qualified=m?children.filter(k=>m.evidence?.complete?.[k]===true&&finite(m.scores?.[k])&&m.scores[k]>=0&&m.scores[k]<=100):[];
 const low=qualified.filter(k=>m.scores[k]<80).sort((a,b)=>m.scores[a]-m.scores[b]);
 if(key==='sleep'&&m&&finite(score)&&m.evidence?.complete?.[key]===true&&score>=0&&score<80&&!low.includes(key)&&(!low.length||score<Math.min(...low.map(k=>m.scores[k]))))low.push(key);
 low.sort((a,b)=>m.scores[a]-m.scores[b]);
 // High-risk findings always outrank comparisons; do not print generic normal values.
 if(low.some(k=>m.scores[k]<60))result.risk="high";else if(low.length&&result.risk!=="high")result.risk="medium";
 for(const k of low.filter(k=>m.scores[k]<60)){const n=m.scores[k],label=n<40?L('優先查看紀錄','优先查看记录','Review records promptly','기록 우선 확인'):L('建議查看詳情','建议查看详情','Review details','상세 확인 권장');result.lines.push(state.lang==='ja'?`${name(k)}は${n}点です。${n<40?'早めに記録を確認してください。':'詳細を確認しましょう。'}`:L(`${name(k)} ${n}/100，${label}。`,`${name(k)} ${n}/100，${label}。`,`${name(k)} ${n}/100 — ${label}.`,`${name(k)} ${n}/100 — ${label}.`));const d=g.describe(all,k,1,today);if(d.advice?.[0])result.lines.push(d.advice[0]);}
 for(const f of relevant){result.lines.push(f.text);if(f.advice)result.lines.push(f.advice);}
 const moderate=low.filter(k=>m.scores[k]>=60);if(moderate.length){const labels=moderate.map(k=>`${name(k)} ${m.scores[k]}`).join(L('、','、',', ', ', '));result.lines.push(state.lang==='ja'?`確認しましょう。${labels}点。`:L(`需關注：${labels} 分。`,`需关注：${labels} 分。`,`Review: ${labels} /100.`,`관찰 필요: ${labels}점.`));}
 if(!result.lines.length){if(!m||!finite(score)||m.evidence?.complete?.[key]!==true||qualified.length!==children.length||score<0||score>100)result.lines.push(window.DeepPetSleep49.words('紀錄還不夠，暫時無法評分。','记录还不够，暂时无法评分。','More records are needed for a score.','まだ記録が少ないため、スコアを表示できません。','점수를 표시하려면 기록이 더 필요해요.'));else if(score>=90&&children.every(k=>m.scores[k]>=90))result.lines.push(L('今天的有效紀錄表現良好，未發現明顯異常。','今天的有效记录表现良好，未发现明显异常。','Today’s valid records look good; no marked changes detected.','오늘 유효 기록은 양호하며 뚜렷한 이상 변화가 없습니다.'));else result.lines.push(L('今天未發現明顯異常。','今天未发现明显异常。','No marked changes detected today.','오늘 뚜렷한 이상 변화가 확인되지 않았습니다.'));}if(key==='activityRecovery'&&source==='real'&&m){const h=history;for(const k of ['energy','recovery']){const line=baselineLine(m,h,k);if(line)result.lines.push(line);}}return result;
 }
 // Existing per-metric reasons, not another UI module. Today-only, no period leakage.
 function appendContextReasons(reason,selected){if(!selected.length)return;let list=reason.querySelector(':scope > ul');if(!list){list=document.createElement('ul');const existing=reason.querySelector(':scope > p');if(existing){const li=document.createElement('li');li.textContent=existing.textContent;list.append(li);existing.replaceWith(list);}else reason.append(list);}for(const f of selected){const li=document.createElement('li');li.className='dp237-context-reason';li.textContent=f.text;list.append(li);}}
 function renderExistingReasons(){const app=document.querySelector('#app');if(!app)return;app.querySelectorAll('.dp237-context-reason').forEach(x=>x.remove());if(state.tab!=='deep'||state.emptyPreview||state.dog===31||root.DeepPetGalleryPreparation?.status())return;const today=iso(localDate());const guides=[...app.querySelectorAll('[data-dp215-metric][data-range="1"]')].filter(x=>x.dataset.date===today);if(!guides.length)return;const {out}=findings(root.DeepPetSignalScoring?.getDaily(state.dog)||[],today);for(const guide of guides){const k=guide.dataset.dp215Metric;if(!['heart','breath','sleep','recovery','energy','hrv','cardio','activityRecovery'].includes(k))continue;const reason=guide.querySelector('.dp215-reason');if(!reason)continue;appendContextReasons(reason,out.filter(x=>x.targets.includes(k)));}}

 // R56. Reuse the detail page's event source, independent of the daily score.
 // A low score alone never becomes an event, and a good score cannot hide one.
 const words=(zht,zh,en,ja,ko)=>({zht,zh,en,ja,ko})[state.lang]||en;
 const dayLoading=()=>words('正在讀取紀錄。','正在读取记录。','Loading records.','記録を読み込んでいます。','기록을 불러오고 있어요.');
 const noRecord=()=>words('這天的紀錄不足，還無法判斷。','这天的记录不足，还无法判断。','There are not enough readings to assess this day.','この日は記録が少なく、まだ判断できません。','이날은 기록이 부족해 아직 판단하기 어려워요.');
 const join=a=>a.join(words('、','、',', ','、',', '));
 const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 function eventLines(day,rows){
  const parsed=new Map(), lines=[], hits=new Set();
  let incomplete=false;
  for(const e of rows){
   if(e?.date!==day)continue;
   if(!['high','low'].includes(e.type)||!['heart','breath'].includes(e.kind)||!finite(e.value)||e.value<=0||!Number.isInteger(e.minute)||e.minute<0||e.minute>=1440||
     (e.second!=null&&(!Number.isInteger(e.second)||e.second<0||e.second>=60))){incomplete=true;continue;}
   const group=e.kind+'-'+e.type;
   if(!parsed.has(group))parsed.set(group,new Map());
   parsed.get(group).set(e.minute*60+(e.second??0),e);
   hits.add(e.kind);
  }
  for(const [kind,high] of [['heart',true],['heart',false],['breath',true],['breath',false]]){
   const g=parsed.get(kind+'-'+(high?'high':'low'));if(!g)continue;
   const h=kind==='heart', n=g.size;
   const e=[...g.values()].reduce((a,b)=>(high?b.value>a.value:b.value<a.value)?b:a);
   const value=fmt(e.value), time=clock(e.minute);
   const tw=h?'心率':'呼吸',en=h?'heart rate':'breathing rate',ja=h?'心拍数':'呼吸数',ko=h?'심박수':'호흡수';
   const direction=h?(high?'偏高':'偏低'):(high?'偏快':'偏慢');
   const line=`${tw}${direction} ${n} 次，${n===1?'':(high?'最高':'最低')}每分鐘 ${value} ${h?'下':'次'}（${time}）。`;
   lines.push(words(line,line.replace('鐘','钟'),
    `${n} ${high?'high':'low'} ${en} ${n===1?'alert':'alerts'}. ${n===1?'Recorded':high?'Highest':'Lowest'} ${value} ${h?'bpm':'breaths/min'} at ${time}.`,
    `${ja}が${high?'高い':'低い'}記録が${n}回ありました。${time}に毎分${value}回でした。`,
    `${ko}가 ${high?'높게':'낮게'} 나타난 기록이 ${n}회 있어요. ${time}에 분당 ${value}회였어요.`));
  }
  if(incomplete)lines.push(words('另有異常提醒，詳細讀數不完整。','另有异常提醒，详细读数不完整。','Some alerts lack full readings.','一部の通知には詳しい数値がありません。','일부 알림에 측정값이 빠져 있어요.'));
  return {lines,hits};
 }
 function recoveryLine(m){
  const e=m.details?.recovery?.primary;
  if(!validEvent(e,m.date))return '';
  const h=finite(e.baseH)&&e.baseH>0&&+fmt(e.to)>+fmt(e.baseH),
        r=finite(e.toRR)&&finite(e.baseR)&&e.baseR>0&&+fmt(e.toRR)>+fmt(e.baseR);
  if(!h&&!r)return '';
  const k=h&&r?words('心率和呼吸','心率和呼吸','heart and breathing rates','心拍数と呼吸数','심박수와 호흡수'):h?words('心率','心率','heart rate','心拍数','심박수'):words('呼吸','呼吸','breathing rate','呼吸数','호흡수');
  return words(`活動結束兩分鐘後，${k}仍高於休息時的參考值。`,
               `活动结束两分钟后，${k}仍高于休息时的参考值。`,
               `Two minutes after activity, the ${k} remained above the resting reference.`,
               `運動終了から2分後も、${k}が安静時の目安を上回った記録があります。`,
               `활동이 끝나고 2분 후에도 ${k}가 쉴 때의 기준보다 높았던 기록이 있어요.`);
 }
 function dailyText(key,day,measures,events,m,context){
  const isHeart=key==='cardio', valid=k=>finite(measures[k])&&measures[k]>=0&&measures[k]<=100;
  const {lines,hits}=eventLines(day,isHeart?events:[]);
  const event=lines.length>0;
  const labels={heart:name('heart'),breath:name('breath'),hrv:words('心跳間隔變化（HRV）','心跳间隔变化（HRV）','HRV','心拍変動（HRV）','심박 변이도(HRV)'),energy:name('energy'),recovery:words('恢復','恢复','Recovery','回復','회복')};
  const missing=domains[key].filter(k=>!valid(k));
  const flagged=domains[key].filter(k=>valid(k)&&measures[k]<90);
  const sorted=flagged.filter(k=>!hits.has(k)).sort((a,b)=>measures[a]-measures[b]);
  const risk=event||flagged.some(k=>measures[k]<60)?'high':flagged.some(k=>measures[k]<80)||context?'medium':flagged.length?'mild':missing.length?'unknown':'healthy';
  if(sorted.length){
   const facts=sorted.map(k=>{
    const label=labels[k],mild=measures[k]>=80,low=measures[k]<60;
    if(k==='recovery'&&low&&m&&recoveryLine(m))
     return words('活動後恢復較慢','活动后恢复较慢','Recovery after activity was slow','運動後の回復に時間がかかりました','활동 후 회복이 느렸어요');
    return words(`${label}分數${mild?'略低':low?'明顯偏低':'偏低'}`,`${label}分数${mild?'略低':low?'明显偏低':'偏低'}`,
     `${label} score is ${mild?'slightly ':low?'very ':''}low`,`${label}のスコアが${mild?'やや':low?'かなり':''}低めです`,
     `${label} 점수가 ${mild?'조금 ':low?'매우 ':''}낮아요`);
   });
   const stop=words('。','。','.','。','.');
   lines.push(facts.join(words('。','。','. ','。','. '))+stop);
   if(sorted.includes('recovery')&&m){
    const reason=recoveryLine(m);if(reason)lines.push(reason);
   }
  }
  if(context&&!event&&!flagged.length&&missing.length<domains[key].length)lines.push(isHeart?
   words('部分時段的心跳或呼吸和平常不同，請查看下方紀錄。','部分时段的心跳或呼吸和平常不同，请查看下方记录。','Heart rate or breathing differed from usual at times. Check the readings below.','心拍や呼吸が普段と異なる時間がありました。下の記録を確認しましょう。','평소와 심박이나 호흡이 달랐던 시간이 있어요. 아래 기록을 확인해 주세요.'):
   words('活動或恢復情況和平常不同，請查看下方紀錄。','活动或恢复情况和平常不同，请查看下方记录。','Activity or recovery differed from usual. Check the readings below.','活動や回復が普段と異なりました。下の記録を確認しましょう。','활동이나 회복이 평소와 달랐어요. 아래 기록을 확인해 주세요.'));
  if(missing.length){
   const title=join(missing.map(k=>labels[k]));
   lines.push(missing.length===domains[key].length?noRecord():words(`${title}的紀錄還不夠。`,`${title}的记录还不够。`,`Not enough data for ${title}.`,`${title}の記録が足りません。`,`${title} 기록이 아직 부족해요.`));
  }
  if(!lines.length)lines.push(isHeart?
   words('這天的心跳和呼吸紀錄沒有明顯異常。','这天的心跳和呼吸记录没有明显异常。','No notable changes in heart rate or breathing were recorded.','心拍と呼吸の記録に目立った変化はありません。','심박과 호흡 기록에 눈에 띄는 변화가 없어요.'):
   words('這天的精力和活動後恢復沒有明顯異常。','这天的精力和活动后恢复没有明显异常。','No notable changes in energy or recovery after activity were recorded.','活力と運動後の回復に目立った変化はありません。','활력과 활동 후 회복에 눈에 띄는 변화가 없어요.'));
  return {lines,risk};
 }
 function ownerBrief(key,day){
  const no={risk:'unknown',lines:[noRecord()]};
  if(root.DeepPetGalleryPreparation?.status())return {...no,lines:[dayLoading()]};
  if(state.emptyPreview||state.dpExternalPublic||state.dog===31||root.DeepPetPrivacy375?.restricted?.()||
    (typeof selectedBlank==='function'&&selectedBlank())||(typeof isFreePet==='function'&&isFreePet()))return no;
  const scored=root.DP47?.health?.(state.dog,day);
  if(!scored||!['real','synthetic'].includes(scored.source)&&scored.reason!=='no-data')return no;
  const all=root.DeepPetSignalScoring.getDaily(state.dog);
  let events=[];
  if(key==='cardio'){
   const raw=root.DeepPetHealthRouting239.currentEvents(day,all);
   events=root.DeepPetRefine275.flatten(raw);
  }
  const {out,m}=findings(all,day);
  return dailyText(key,day,scored.measures,events,m,out.some(x=>x.targets?.includes(key)));
 }
 function renderOwnerBrief(key,day,today,picker){
  let d;
  try{d=ownerBrief(key,day);}
  catch(err){console.error('Daily summary unavailable',err);d={risk:'unknown',lines:[noRecord()]};}
  const box=document.createElement('section');
  box.className='dp236-today-summary';box.dataset.dp56Summary=key;box.dataset.userText='true';box.dataset.date=day;box.dataset.metric=key;box.dataset.risk=d.risk;
  const title=day===today?words('今日總結','今日总结','Today’s summary','今日のまとめ','오늘 요약'):words('當日總結','当日总结','Day summary','この日のまとめ','이날 요약');
  const header=document.createElement('div');header.className='dp-deep-alert-heading';const b=document.createElement('b');b.textContent=title;header.append(b);box.append(header);box.setAttribute('aria-label',title);
  const lines=document.createElement('div');lines.className='dp-deep-alert-lines';
  for(const line of d.lines){const p=document.createElement('p');p.textContent=line;lines.append(p);}
  box.append(lines);picker.after(box);
 }
 function renderSummary(){
  const page=document.querySelector('#app .dp-owner-deep');if(!page)return;
  page.querySelectorAll('.dp236-today-summary').forEach(x=>x.remove());
  const today=iso(localDate()),key=keys[Number(state.deepType)];
  if(state.tab!=='deep'||state.detail||Number(state.range)!==1||!key)return;
  const picker=page.querySelector('.deep-day-picker');if(!picker)return;
  const day=deepChosenDate();
  if(!day||day>today)return;
  if(key!=='sleep')return renderOwnerBrief(key,day,today,picker);
  if(day!==today)return;
  const pending=root.DeepPetGalleryPreparation?.status();
  let d;
  if(pending)d={score:null,risk:'unknown',lines:[L('正在載入今日紀錄。','正在加载今日记录。','Loading today’s records.','오늘 기록을 불러오는 중입니다.')]};
  else if(state.emptyPreview||state.dog===31||typeof selectedBlank==='function'&&selectedBlank()||typeof isFreePet==='function'&&isFreePet())d=summarize([],key,today);
  else d=summarize(root.DeepPetSignalScoring?.getDaily(state.dog)||[],key,today);

  const box=document.createElement('section');box.className='dp-deep-alert-reasons dp236-today-summary';box.dataset.date=today;box.dataset.metric=key;box.dataset.risk=d.risk;box.dataset.score=finite(d.score)?String(d.score):'';
  const header=document.createElement('div');header.className='dp-deep-alert-heading';const title=document.createElement('b');title.textContent=words('今日總結','今日总结','Today’s summary','今日のまとめ','오늘 요약');header.append(title);box.setAttribute('aria-label',title.textContent);
  box.append(header);
  const lines=document.createElement('div');lines.className='dp-deep-alert-lines';for(const text of [...new Set(d.lines.filter(Boolean))]){const p=document.createElement('p');p.textContent=['今天的有效紀錄表現良好，未發現明顯異常。','今天的有效记录表现良好，未发现明显异常。','Today’s valid records look good; no marked changes detected.','오늘 유효 기록은 양호하며 뚜렷한 이상 변화가 없습니다.','今天未發現明顯異常。','今天未发现明显异常。','No marked changes detected today.','오늘 뚜렷한 이상 변화가 확인되지 않았습니다.'].includes(text)?
    (d.score>=90?words('今天的睡眠紀錄沒有明顯異常。','今天的睡眠记录没有明显异常。','No notable changes were recorded in sleep today.','今日の睡眠記録に目立った変化はありません。','오늘 수면 기록에 뚜렷한 변화가 없어요.'):
     words('今天的睡眠分數略低。','今天的睡眠分数略低。','Today’s sleep score is slightly low.','今日の睡眠スコアはやや低めです。','오늘 수면 점수가 조금 낮아요.')):text;lines.append(p);}box.append(lines);
  // Encourage the next useful action, without converting a score into a diagnosis.
  if(!pending&&d.source==='real'&&finite(d.score)){
   const guidance={zht:{good:'持續記錄日常狀態，讓個體趨勢更清楚。',review:'查看下方相關指標，持續記錄變化；如有不適請諮詢獸醫。'},zh:{good:'持续记录日常状态，让个体趋势更清楚。',review:'查看下方相关指标，持续记录变化；如有不适请咨询兽医。'},en:{good:'Keep recording daily routines to build a clearer personal trend.',review:'Review the related readings below. Track changes and consult your vet if your pet seems unwell.'},ko:{good:'일상 상태를 꾸준히 기록해 반려동물의 변화를 살펴보세요.',review:'아래 관련 지표를 확인하고 변화를 기록하세요. 이상 증상이 있으면 수의사와 상담하세요.'},ja:{good:'日々の状態を記録し、いつもの傾向を把握しましょう。',review:'下の関連指標を確認し、変化を記録しましょう。体調が悪い場合は獣医師に相談してください。'}};
   const copy=state.lang==='ja'?{good:'日々の記録を続けると、普段の傾向がわかります。',review:'下の記録を確認し、体調が気になる場合は獣医師に相談してください。'}:guidance[state.lang]||guidance.en;const severe=d.risk==='high';const message=!severe?(d.score>=90&&d.risk==='healthy'?copy.good:copy.review):null;
   if(message&&!d.lines.includes(message)){const p=document.createElement('p');p.className='dp31-next-action';p.textContent=message;lines.append(p);}
  }
  if(d.source==='synthetic'){const note=document.createElement('small');note.className='dp236-source';note.textContent=L('示意數據','示意数据','Illustrative data','예시 데이터');box.append(note);}
  picker.after(box);
 }
 const previous=render;render=function(...args){const r=previous.apply(this,args);try{renderSummary();renderExistingReasons();}catch(e){console.error('DeepPet today summary',e);}return r;};
 root.DeepPetTodaySummary237=Object.freeze({summarize,findings,renderSummary,renderExistingReasons,appendContextReasons,personalBaseline14});
})(window);
