(function(root){'use strict';
const F=Number.isFinite, L=(tw,cn,en,ko)=>({zht:tw,zh:cn,en,ko})[state.lang]||en, fmt=(v,n=1)=>F(v)?Number(v.toFixed(n)).toString():'—';
const names={cardio:['心肺','心肺','Heart & breathing','심폐'],heart:['心率','心率','Heart rate','심박수'],breath:['呼吸','呼吸','Breathing','호흡'],hrv:['HRV','HRV','HRV','HRV'],stable:['心搏節奏穩定度','心搏节奏稳定度','Beat regularity','박동 규칙성'],sleep:['睡眠休息','睡眠休息','Sleep & rest','수면·휴식'],energy:['精力','精力','Energy','활력'],recovery:['恢復情況','恢复情况','Recovery','회복'],calm:['放鬆平穩度','放松平稳度','Rest & steadiness','안정도'],activityRecovery:['精力與恢復','精力与恢复','Energy & recovery','활력·회복'],motion:['活動','活动','Movement','활동'],rest:['安靜休息','安静休息','Quiet rest','휴식']};
const name=k=>names[k]?L(...names[k]):k;
const model=r=>r?.unified||r||{}, score=(r,k)=>r?.scores?.[k]??model(r).scores?.[k];
function pair(v,b,unit){return F(v)&&F(b)?`${fmt(v)} ${unit} / ${fmt(b)} ${unit}`:null;}
function recovery(r){const m=model(r),e=m.details?.recovery?.primary;if(!e||!F(e.drop)||!F(e.from)||!F(e.to)||!F(e.baseH))return [L('缺少可比的恢復片段，不能確定低分的具體量測原因。','缺少可比的恢复片段，不能确定低分的具体测量原因。','No comparable recovery episode is available to identify a specific measurement cause.','비교 가능한 회복 구간이 없어 구체적인 원인을 판단할 수 없습니다.')];
 const out=[];const mode=e.mode==='post-activity';const drop=fmt(e.drop,2),from=fmt(e.from,2),to=fmt(e.to,2),base=fmt(e.baseH,2),gap=fmt(e.to-e.baseH,2);const expected=fmt(Math.max(0,e.from-e.baseH),2);
 out.push(L(`${mode?'活動後':'安靜平復時'}心率由 ${from} 變為 ${to} bpm，${e.drop<0?`反而上升 ${fmt(-e.drop,2)}`:`回落 ${drop}`} bpm。該次休息參考為 ${base} bpm；若回到參考值，需回落約 ${expected} bpm。${e.to>e.baseH?`兩分鐘後仍高 ${gap} bpm，回落了不代表已充分恢復。`:'兩分鐘末已達或低於參考，仍須看回落過程是否平穩。'}`,`${mode?'活动后':'安静平复时'}心率由 ${from} 变为 ${to} bpm，${e.drop<0?`反而上升 ${fmt(-e.drop,2)}`:`回落 ${drop}`} bpm。该次休息参考为 ${base} bpm；若回到参考值，需回落约 ${expected} bpm。${e.to>e.baseH?`两分钟后仍高 ${gap} bpm，回落了不代表已充分恢复。`:'两分钟末已达或低于参考，仍须看回落过程是否平稳。'}`,`${mode?'After activity':'During quiet settling'}, heart rate ${e.drop<0?`rose ${fmt(-e.drop,2)}`:`fell ${drop}`} bpm (${from} → ${to}). Rest reference: ${base} bpm; returning to it would require a fall of about ${expected} bpm. ${e.to>e.baseH?`At two minutes it was still ${gap} bpm above reference, so a fall alone is not full recovery.`:'The endpoint reached or fell below reference; the recovery trajectory also matters.'}`,`${mode?'활동 후':'안정 중'} 심박수 ${from} → ${to} bpm (${e.drop<0?fmt(-e.drop,2)+' 증가':drop+' 감소'}), 해당 구간의 휴식 기준 ${base} bpm. 기준까지 약 ${expected} bpm 감소가 필요합니다. ${e.to>e.baseH?`2분 후에도 기준보다 ${gap} bpm 높으므로 감소했다는 사실만으로 충분히 회복했다고 볼 수 없습니다.`:'2분 후 기준에 도달했거나 그보다 낮지만 회복 과정의 안정성도 중요합니다.'}`));
 if(F(e.toRR)&&F(e.baseR)&&F(e.breathScore))out.push(L(`呼吸兩分鐘後為 ${fmt(e.toRR,2)} 次/分，休息參考 ${fmt(e.baseR,2)} 次/分（呼吸恢復 ${e.breathScore} 分）；心率恢復 ${fmt(e.heartScore,0)} 分。兩者與回落過程共同影響恢復評分。`,`呼吸两分钟后为 ${fmt(e.toRR,2)} 次/分，休息参考 ${fmt(e.baseR,2)} 次/分（呼吸恢复 ${e.breathScore} 分）；心率恢复 ${fmt(e.heartScore,0)} 分。两者与回落过程共同影响恢复评分。`,`Breathing at two minutes: ${fmt(e.toRR,2)}/min vs rest reference ${fmt(e.baseR,2)}/min (breathing recovery ${e.breathScore}/100; heart recovery ${fmt(e.heartScore,0)}/100). Both and the recovery trajectory affect the score.`,`2분 후 호흡수 ${fmt(e.toRR,2)}회/분, 휴식 기준 ${fmt(e.baseR,2)}회/분 (호흡 회복 ${e.breathScore}점, 심박 회복 ${fmt(e.heartScore,0)}점). 두 지표와 회복 과정이 함께 점수에 반영됩니다.`));
 if(F(e.from)&&F(e.to)&&e.points?.some((x,i,a)=>i>0&&F(x.hr)&&F(a[i-1].hr)&&x.hr>a[i-1].hr+1))out.push(L('回落途中有反彈，恢復不夠平穩。參考值是本次適用的休息參考，不是所有犬貓的固定正常值。','回落途中有反弹，恢复不够平稳。参考值是本次适用的休息参考，不是所有犬猫的固定正常值。','Heart rate rebounded during the recovery. The rest reference is specific to this episode, not a universal normal value.','회복 중 심박이 다시 상승했습니다. 이 휴식 기준은 모든 반려동물의 정상값이 아닙니다.'));return out;
}
// Short observation for Deep Analysis. The full observation remains available
// in the dedicated activity record without duplicating score calculations.
function recoverySummary(r){
 const e=model(r).details?.recovery?.primary;
 const L=(zht,zh,en,ja,ko)=>({zht,zh,en,ja,ko})[state.lang]||en;
 if(!e||![e.from,e.to,e.baseH].every(F))return [L('還沒有足夠的紀錄，看不出牠休息後恢復得怎麼樣。','还没有足够的记录，看不出它休息后恢复得怎么样。','More records are needed to see how your pet settles after activity.','休み始めてからの回復を見るには、まだ記録が足りません。','쉬는 동안 얼마나 회복했는지 확인하려면 기록이 더 필요해요.')];
 const h=fmt(e.to),b=fmt(e.baseH);
 const high=e.to>e.baseH&&h!==b;
 const out=[L('休息兩分鐘後，牠的心跳是每分鐘 '+h+' 下，'+(high?'仍高於休息時的參考值（每分鐘 '+b+' 下）。':'休息時的參考值是每分鐘 '+b+' 下。'),
 '休息两分钟后，它的心跳是每分钟 '+h+' 下，'+(high?'仍高于休息时的参考值（每分钟 '+b+' 下）。':'休息时的参考值是每分钟 '+b+' 下。'),
 'After two minutes of rest, heart rate was '+h+' bpm'+(high?', still above the resting reference of '+b+' bpm.':'. The resting reference is '+b+' bpm.'),
 '休み始めて2分後の心拍数は毎分'+h+'回で、安静時の目安は毎分'+b+'回です。',
 '2분 쉬고 난 뒤 심박수는 분당 '+h+'회였고, 쉴 때의 기준은 분당 '+b+'회예요.')];
 if(F(e.toRR)&&F(e.baseR)&&F(e.breathScore)){
  const x=fmt(e.toRR),y=fmt(e.baseR);
  out.push(L('這時每分鐘呼吸 '+x+' 次，休息時的參考值是 '+y+' 次。','这时每分钟呼吸 '+x+' 次，休息时的参考值是 '+y+' 次。','Breathing was '+x+' breaths per minute, compared with a resting reference of '+y+'.','そのときの呼吸数は毎分'+x+'回で、安静時の目安は毎分'+y+'回です。','이때 호흡은 분당 '+x+'회였고, 쉴 때의 기준은 분당 '+y+'회예요.'));
 }
 return out;
}
function plain49(zht,zh,en,ja,ko){return ({zht,zh,en,ja,ko})[state.lang]||en;}
function leaf(r,k){const m=model(r),d=m.details||{},s=m.scores||r.scores||{},rt=m.rest?.all||{};
 if(k==='recovery')return recoverySummary(r);
 if(k==='heart'||k==='breath'){
  const q=d[k]||{},h=k==='heart',v=h?q.medianBpm:q.medianPerMin,b=h?q.referenceBpm:q.referencePerMin;
  const out=[],x=fmt(v),y=fmt(b);
  if(F(v)&&F(b))out.push(plain49(
   `這段時間，${h?'心跳':'呼吸'}通常是每分鐘 ${x} 次，參考值是 ${y} 次。`,
   `这段时间，${h?'心跳':'呼吸'}通常是每分钟 ${x} 次，参考值是 ${y} 次。`,
   `Your pet’s typical rate was ${x} ${h?'beats':'breaths'} per minute. The reference is ${y}.`,
   `この間の${h?'心拍数':'呼吸数'}はおよそ毎分${x}回で、目安は${y}回です。`,
   `이때 ${h?'심박수':'호흡수'}는 보통 분당 ${x}회였고, 기준은 ${y}회예요.`));
  const sec=q.deviation?.secondsOutside;
  if(F(sec)&&sec>0){
   const a=sec<60?Math.ceil(sec):fmt(sec/60);
   out.push(plain49(
    `約有 ${a} ${sec<60?'秒':'分鐘'}超出參考範圍。`,`约有 ${a} ${sec<60?'秒':'分钟'}超出参考范围。`,
    `Readings were outside the reference range for about ${a} ${sec<60?'sec':'min'}.`,
    `目安の範囲を外れた時間は約${a}${sec<60?'秒':'分'}です。`,`약 ${a}${sec<60?'초':'분'} 동안 기준 범위를 벗어났어요.`));
  }
  return out;
 }
 if(k==='hrv'){
  const h=m.hrv||{},pr=m.ref?.hrvPersonal;
  const rec='RMSSD '+fmt(h.rmssd)+' ms · SDNN '+fmt(h.sdnn)+' ms';
  const drop=pr?.weight>0&&F(pr.drop)?fmt(Math.max(0,pr.drop)*100,1):null;
  const context=drop!==null&&pr.drop<=0?{
   zht:'這次的紀錄沒有比牠平常休息時低。',zh:'这次的记录没有比它平时休息时低。',
   en:'Neither reading fell below your pet’s usual resting value.',
   ja:'どちらも普段の安静時の値を下回っていません。',ko:'두 수치 모두 평소 쉴 때보다 낮지 않아요.'
  }:drop===null?{
   zht:'還在收集休息時的紀錄，暫時無法和平常比較。',
   zh:'还在收集休息时的记录，暂时无法和平时比较。',
   en:'More resting records are needed to compare with your pet’s usual readings.',
   ja:'普段の値と比べるために、休息中の記録を集めています。',
   ko:'평소와 비교할 수 있도록 쉬는 동안의 기록을 모으고 있어요.'
  }:Number(drop)===0?{
   zht:'和平常休息時相比，這兩項都沒有明顯下降。',
   zh:'和平时休息时相比，这两项都没有明显下降。',
   en:'Neither reading fell noticeably below your pet’s usual resting level.',
   ja:'いつもの休息時と比べて、どちらの値も目立った低下はありません。',
   ko:'평소 쉴 때와 비교해 두 수치 모두 눈에 띄게 낮아지지 않았어요.'
  }:{
   zht:'和牠平常休息時相比，這兩項最多下降了約 '+drop+'%。',
   zh:'和它平时休息时相比，这两项最多下降了约 '+drop+'%。',
   en:'The larger drop from your pet’s usual resting values was about '+drop+'%.',
   ja:'いつもの休息時に比べて、低下幅の大きいほうは約'+drop+'%下がりました。',
   ko:'평소 쉴 때와 비교해 두 값 중 더 많이 낮아진 쪽은 약 '+drop+'% 떨어졌어요.'
  };
  return [rec+' · '+(context[state.lang]||context.en)];
 }
 if(k==='stable')return F(m.hrv?.regularity)?[plain49(
  '這段時間的心跳節奏有些變化。是否有心臟疾病，仍需獸醫檢查。','这段时间的心跳节奏有些变化。是否有心脏疾病，仍需兽医检查。',
  'The rhythm varied during this period. A vet can check whether there is a heart problem.',
  'この時間帯に心拍リズムの変化がありました。心臓の病気かどうかは獣医師の診察が必要です。',
  '이 시간대에 심장 박동의 리듬이 달라졌어요. 심장 질환 여부는 수의사의 진찰이 필요해요.')]:[];
 if(k==='sleep')return window.DeepPetSleep49.reasons(rt);
 if(k==='rest'&&F(d.calm?.quiet))return [plain49(`休息時的平穩度為 ${d.calm.quiet} 分。`,`休息时的平稳度为 ${d.calm.quiet} 分。`,`Calmness at rest scored ${d.calm.quiet}/100.`,`休息時の落ち着きは${d.calm.quiet}点でした。`,`쉴 때의 안정도는 ${d.calm.quiet}점이에요.`)];
 if(k==='motion'&&F(d.energy?.activeFraction)){
  const x=fmt(d.energy.activeFraction*100,0);
  return [plain49(`有紀錄的時間裡，牠約有 ${x}% 的時間在活動。`,`有记录的时间里，它约有 ${x}% 的时间在活动。`,`Your pet was active for about ${x}% of the recorded time.`,`記録時間の約${x}%は活動していました。`,`기록된 시간의 약 ${x}% 동안 활동했어요.`)];
 }
 return [];
}
const children={cardio:['heart','breath','hrv','stable'],activityRecovery:['energy','recovery','calm'],energy:['motion','cardio','sleep'],calm:['hrv','heart','breath','rest']};
function explain(r,k,n,days,rows){if(!r||!F(n))return null;let out=[];
 if(+days===1&&k==='energy'){
  const activity=leaf(r,'motion');
  return activity.length?activity:[plain49(
   '看看牠願不願意起身走動，活動時有沒有精神。','看看它愿不愿意起身走动，活动时有没有精神。',
   'Notice whether your pet wants to get up and move around.',
   '自分から立ち上がって動こうとするか、元気があるかを見てみましょう。',
   '스스로 일어나 움직이려는지, 활동할 때 기운이 있는지 살펴보세요.')];
 }
 if(+days===1&&k==='calm'){
  const weak=['heart','breath','hrv','rest'].filter(x=>F(score(r,x))&&score(r,x)<80).sort((a,b)=>score(r,a)-score(r,b));
  if(weak.length){
   const findings=leaf(r,weak[0]);
   if(findings.length)return findings.slice(0,1);
  }
  return [plain49('看看牠安靜下來後，心跳和呼吸是否平穩。','看看它安静下来后，心跳和呼吸是否平稳。',
   'See how steady your pet’s heart rate and breathing are at rest.',
   '休んでいるときの心拍と呼吸が穏やかかを見てみましょう。',
   '쉬는 동안 심박과 호흡이 안정적인지 살펴보세요.')];
 }
 if(days>1&&rows.some(x=>F(score(x,k))&&score(x,k)<80)){const low=rows.filter(x=>F(score(x,k))&&score(x,k)<80).length;out.push(plain49(
  `有分數的 ${rows.length} 天中，${low} 天低於 80 分。以下是分數最低那天的情況（${r.date}，${score(r,k)} 分）。`,
  `有分数的 ${rows.length} 天中，${low} 天低于 80 分。以下是分数最低那天的情况（${r.date}，${score(r,k)} 分）。`,
  `Scores were below 80 on ${low} of ${rows.length} days with a score. Here’s what happened on the lowest day, ${r.date} (${score(r,k)}/100).`,
  `スコアが出た${rows.length}日間のうち${low}日が80点未満でした。以下は最も低かった日（${r.date}、${score(r,k)}点）の様子です。`,
  `점수가 나온 ${rows.length}일 중 ${low}일이 80점 미만이었어요. 가장 낮았던 ${r.date}(${score(r,k)}점)의 기록을 살펴보세요.`));}
 if(n>=80&&!(days>1&&rows.some(x=>F(score(x,k))&&score(x,k)<80))){const weak=(children[k]||[]).filter(x=>F(score(r,x))&&score(r,x)<80).sort((a,b)=>score(r,a)-score(r,b));if(weak.length){const v=weak[0],q=fmt(score(r,v),0),prefix=days>1?`${r.date} · `:'';out.push(prefix+L(`整體表現尚可，但${name(v)}只有 ${q} 分，值得優先追蹤。`,`整体表现尚可，但${name(v)}只有 ${q} 分，值得优先追踪。`,`Overall score is relatively good, but ${name(v)} is ${q}/100 and merits closer monitoring.`,`전체 점수는 양호하나 ${name(v)} ${q}점은 우선 추적이 필요합니다.`));}else out.push(n>=90?L('整體表現良好，維持日常作息即可。','整体表现良好，维持日常作息即可。','Overall performance is good. Maintain the usual routine.','전반적으로 양호합니다. 평소 생활을 유지하세요.'):L('整體接近健康範圍，留意後續變化。','整体接近健康范围，留意后续变化。','Near the healthy range. Monitor changes.','건강 범위에 가깝습니다. 변화를 살펴보세요.'));return out;}
 const m=model(r),ks=children[k];if(ks){const inputs=m.linkAudit?.steps?.find(x=>x.metric===k)?.inputs||m.scores||r.scores;const sorted=ks.filter(x=>F(inputs[x])).sort((a,b)=>inputs[a]-inputs[b]);if(sorted.length){out.push(L(`主要影響：${sorted.map(x=>`${name(x)} ${fmt(inputs[x],0)}分`).join('、')}。其中${name(sorted[0])}最低。`,`主要影响：${sorted.map(x=>`${name(x)} ${fmt(inputs[x],0)}分`).join('、')}。其中${name(sorted[0])}最低。`,`Main inputs: ${sorted.map(x=>`${name(x)} ${fmt(inputs[x],0)}/100`).join(', ')}. ${name(sorted[0])} is the weakest.`,`주요 항목: ${sorted.map(x=>`${name(x)} ${fmt(inputs[x],0)}점`).join(', ')}. ${name(sorted[0])}이 가장 낮습니다.`));for(const c of sorted.filter(x=>inputs[x]<80).slice(0,2)){const sub=children[c];if(sub){const subInputs=m.linkAudit?.steps?.find(x=>x.metric===c)?.inputs||m.scores||{};const weak=sub.filter(x=>F(subInputs[x])).sort((a,b)=>subInputs[a]-subInputs[b])[0];if(weak){out.push(`${name(c)} · ${name(weak)} ${fmt(subInputs[weak],0)}/100`);out.push(...leaf(r,weak).slice(0,2));}}else out.push(...leaf(r,c));}}}else out.push(...leaf(r,k));

 if(!out.length)return null;return out;
}
root.DeepPetReasons283={explain,recovery};
// Daily report: use the same dated observation series, never fabricate a line from a daily mean.
const oldCard=vetMetricCard;
function chart(series,m,{minutes=false,points=false}={}){const valid=series.filter(x=>F(x.v));if(!valid.length)return `<div class="vet-chart-empty">${L('尚無有效時段資料','暂无有效时段数据','No valid timed observations','유효 시간대 자료 없음')}</div>`;const w=520,h=150,l=42,right=10,t=12,b=28,min=Math.min(...valid.map(x=>x.v)),max=Math.max(...valid.map(x=>x.v)),pad=Math.max((max-min)*.12,Math.abs(max)*.04,.2),lo=m.key==='recovery'?min-pad:Math.max(0,min-pad),hi=max+pad,x=i=>l+(w-l-right)*i/1440,y=v=>t+(h-t-b)*(hi-v)/(hi-lo||1);let path='',prev=null;for(const z of series){if(!F(z.v)){prev=null;continue;}path+=(prev===null||points?'M':'L')+x(z.i).toFixed(1)+' '+y(z.v).toFixed(1)+' ';prev=z;}const dots=valid.map(z=>`<circle cx="${x(z.i).toFixed(1)}" cy="${y(z.v).toFixed(1)}" r="${points||valid.length===1?4:1.5}" fill="${m.color}"><title>${String(Math.floor(z.i/60)).padStart(2,'0')}:${String(Math.floor(z.i%60)).padStart(2,'0')} · ${fmt(z.v,2)} ${m.unit}</title></circle>`).join('');return `<svg class="vet-line-chart dp283-day-chart" data-points="${valid.length}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(m.title)}">${[0,1,2].map(i=>{let v=lo+(hi-lo)*i/2;return `<line x1="${l}" y1="${y(v)}" x2="${w-right}" y2="${y(v)}" stroke="#e7e9f1"/><text x="${l-5}" y="${y(v)+4}" text-anchor="end" font-size="10" fill="#667085">${fmt(v,1)}</text>`}).join('')}<path d="${path}" stroke="${m.color}" stroke-width="2" fill="none"/>${dots}${[0,360,720,1080,1440].map(i=>`<text x="${x(i)}" y="${h-7}" font-size="10" text-anchor="${i===0?'start':i===1440?'end':'middle'}" fill="#667085">${String(i/60).padStart(2,'0')}:00</text>`).join('')}</svg>`;}
function dailySeries(d,m){const r=d.dp245?.all?.find(z=>z.date===d.latest&&String(z.petId)===String(state.dog)),a=model(r),k=m.key;if(!r||!d.valid.length)return {rows:[]};if(['rmssd','sdnn'].includes(k)){const h=a.hrv||{},v=d.valid[0]?.[k],ts=h.end||h.start;const min=typeof ts==='string'&&ts.startsWith(d.latest)?Number(ts.slice(11,13))*60+Number(ts.slice(14,16)):null;return {rows:F(v)&&F(min)?[{i:min,v}]:[],points:true,note:L('僅顯示有時間戳的有效 HRV 片段，不補造全天曲線。','仅显示有时间戳的有效 HRV 片段，不补造全天曲线。','Only timestamped valid HRV windows are plotted; no invented all-day trend.','시간이 확인된 유효 HRV 구간만 표시합니다.')};}
 if(k==='recovery'){const events=a.details?.recovery?.events||[a.details?.recovery?.primary].filter(Boolean);return {rows:events.filter(e=>F(e.minute)&&F(e.drop)&&e.mode==='post-activity').map(e=>({i:e.minute,v:e.drop})),points:true,note:L('每點為一次有效活動後兩分鐘心率回落，不代表已回到休息參考。','每点为一次有效活动后两分钟心率回落，不代表已回到休息参考。','Each point is a two-minute fall after an eligible activity episode; not proof of full recovery.','각 점은 유효 활동 후 2분 심박 감소입니다.')};}
 let ar=[];const tl=a.rest?.timeline||[];if(k==='sleep'){const arr=Array(1440).fill(null);for(const z of tl)if(Number.isInteger(z.minute)&&z.minute>=0&&z.minute<1440)arr[z.minute]=z.resting?(F(z.restSeconds)?z.restSeconds/60:1):0;ar=arr;}
 else{const key={heart:'hr',breath:'rr',activity:'motion'}[k];const arr=Array(1440).fill(null);for(const z of tl)if(Number.isInteger(z.minute)&&F(z[key])&&(k==='activity'||z[key]>0))arr[z.minute]=z[key];ar=arr.some(F)?arr:(!d.real?minuteDemoSeries(k,d.latest):[]);}
 const bins=[];for(let i=0;i<1440;i+=60){const vs=ar.slice(i,i+60).filter(F);bins.push({i:i+30,v:vs.length>=30?(k==='sleep'?vs.reduce((x,y)=>x+y,0):vs.reduce((x,y)=>x+y,0)/vs.length):null});}return {rows:bins,note:k==='sleep'?L('圖為當日每小時有效安靜休息分鐘數；右上為夜間休息時長，兩者期間不同。','图为当日每小时有效安静休息分钟数；右上为夜间休息时长，两者期间不同。','Chart: observed quiet-rest minutes per hour today. Header: overnight hours, a different window.','그래프는 당일 시간별 휴식 분, 상단은 야간 휴식 시간입니다.'):L('每小時有效觀察平均，缺測不連線。','每小时有效观察平均，缺测不连线。','Hourly valid-observation mean; gaps are not connected.','시간별 유효 관측 평균, 누락은 연결하지 않습니다.')};}
vetMetricCard=function(d,m){if(d.days!==1||!d.sensor)return oldCard(d,m);const box=document.createElement('div');box.innerHTML=oldCard(d,m);const {rows,points,note}=dailySeries(d,m);const old=box.querySelector('.vet-chart-empty,.vet-line-chart');if(old){const tmp=document.createElement('div');tmp.innerHTML=chart(rows,kMetric(m),{points});old.replaceWith(tmp.firstElementChild);}const summary=box.querySelector('.vet-chart-summary');if(summary)summary.textContent=note||L('有效時段不足時不繪製趨勢。','有效时段不足时不绘制趋势。','No trend is drawn without valid timed observations.','유효 시간 자료가 없으면 추세를 그리지 않습니다.');return box.innerHTML;};function kMetric(m){return m.key==='sleep'?{...m,unit:'min'}:m;}
// Real recovery field is populated only from qualified, dated episode evidence; synthetic source remains separate.
const oldData=vetReportData;vetReportData=function(...args){const d=oldData.apply(this,args);if(d.dp245&&d.real){for(const row of d.rows){const x=d.dp245.all.find(z=>z.date===row.date&&String(z.petId)===String(state.dog)),m=model(x),e=m.details?.recovery?.primary;if(m.evidence?.complete?.recovery===true&&e?.mode==='post-activity'&&F(e.drop))row.recovery=e.drop;}}return d;};
function age(){if(state.tab!=='me'||state.detail!=='age-detail')return;const page=document.querySelector('#app .dp928-wellness-page');if(!page)return;page.querySelectorAll('.dp1015-evidence-card').forEach(x=>x.remove());const host=page.querySelector('.dp215-model-age,.dp928-age-metric');if(!host)return;const a=root.DeepPetAudit925?.model?.(state.dog);if(!F(a?.ageYears)||!F(a?.score)||!F(a?.actualAge))return;const old=host.querySelector('.dp283-age-reasons');if(old)return;const all=root.DeepPetSignalScoring.getDaily(state.dog)||[],eligible=all.filter(r=>a.history?.some(h=>h.date===r.date)&&F(score(r,'physiol')));const avg=k=>{const v=eligible.map(r=>score(r,k)).filter(F);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null;};const vals=['cardio','sleep','activityRecovery'].map(k=>[k,avg(k)]).filter(x=>F(x[1])).sort((x,y)=>x[1]-y[1]);const delta=a.ageYears-a.actualAge;const div=document.createElement('section');div.className='dp283-age-reasons';const h=document.createElement('h4');h.textContent=L('為什麼推算年齡會變化？','为什么推算年龄会变化？','Why did estimated age change?','추정 나이가 달라진 이유');div.append(h);const add=x=>{const p=document.createElement('p');p.textContent=x;div.append(p);};add(L(`近30天整體健康 ${a.score} 分，模型參考分為85。${delta>0?'低於參考，因此推算年齡增加':delta<0?'高於參考，因此推算年齡減少':'接近參考，因此推算年齡基本不變'} ${fmt(Math.abs(delta))} 歲。`,`近30天整体健康 ${a.score} 分，模型参考分为85。${delta>0?'低于参考，因此推算年龄增加':delta<0?'高于参考，因此推算年龄减少':'接近参考，因此推算年龄基本不变'} ${fmt(Math.abs(delta))} 岁。`,`30-day wellness: ${a.score}/100, against the model reference of 85. Estimated age is ${delta>0?'older':delta<0?'younger':'unchanged'} by ${fmt(Math.abs(delta))} years.`,`30일 건강 점수 ${a.score}점, 모델 기준 85점. 추정 나이 차이 ${fmt(delta)}세.`));if(vals.length){add(L(`同期主要指標平均：${vals.map(([k,v])=>`${name(k)} ${fmt(v)}分`).join('、')}。`, `同期主要指标平均：${vals.map(([k,v])=>`${name(k)} ${fmt(v)}分`).join('、')}。`,`Period domain means: ${vals.map(([k,v])=>`${name(k)} ${fmt(v)}/100`).join(', ')}.`,`기간별 평균: ${vals.map(([k,v])=>`${name(k)} ${fmt(v)}점`).join(', ')}.`));const key=delta>=0?vals[0][0]:vals.at(-1)[0];const pick=eligible.slice().sort((x,y)=>delta>=0?score(x,key)-score(y,key):score(y,key)-score(x,key))[0];if(pick&&delta>0&&vals[0][1]<85){const ch=children[key]||[],weak=ch.filter(k=>F(score(pick,k))).sort((x,y)=>score(pick,x)-score(pick,y))[0];if(weak)add(L(`較弱的是${name(key)}；例如 ${pick.date} 的${name(weak)}只有 ${score(pick,weak)} 分。`,`较弱的是${name(key)}；例如 ${pick.date} 的${name(weak)}只有 ${score(pick,weak)} 分。`,`Weakest domain: ${name(key)}; for example, ${name(weak)} was ${score(pick,weak)}/100 on ${pick.date}.`,`가장 낮은 항목 ${name(key)}: ${pick.date} ${name(weak)} ${score(pick,weak)}점.`));}else if(delta<0)add(L(`較好的${name(key)}表現有助於維持較高健康分數。`,`较好的${name(key)}表现有助于维持较高健康分数。`,`Stronger ${name(key)} supports the higher wellness score.`,`높은 ${name(key)} 점수가 건강 점수를 뒷받침합니다.`));}if(F(a.longMean)&&F(a.recentMean)){add(L(`有效紀錄 ${a.days}/30 天；近30天平均 ${fmt(a.longMean)} 分，近7天平均 ${fmt(a.recentMean)} 分${F(a.recentWorst)?`，近7天最低 ${fmt(a.recentWorst)} 分`:''}。${Number(fmt(a.recentMean))<Number(fmt(a.longMean))?'近期表現較弱，使推算結果受到影響。':'近期平均與30天平均接近或較高。'}`,`有效记录 ${a.days}/30 天；近30天平均 ${fmt(a.longMean)} 分，近7天平均 ${fmt(a.recentMean)} 分${F(a.recentWorst)?`，近7天最低 ${fmt(a.recentWorst)} 分`:''}。${Number(fmt(a.recentMean))<Number(fmt(a.longMean))?'近期表现较弱，使推算结果受到影响。':'近期平均与30天平均接近或较高。'}`,`${a.days}/30 valid days; 30-day mean ${fmt(a.longMean)}, recent 7-day mean ${fmt(a.recentMean)}${F(a.recentWorst)?`, recent minimum ${fmt(a.recentWorst)}`:''}. ${Number(fmt(a.recentMean))<Number(fmt(a.longMean))?'Weaker recent results affect the estimate.':'The recent mean is similar to or above the 30-day mean.'}`,`유효 기록 ${a.days}/30일, 30일 평균 ${fmt(a.longMean)}점, 최근 7일 평균 ${fmt(a.recentMean)}점${F(a.recentWorst)?`, 최근 최저 ${fmt(a.recentWorst)}점`:''}. ${Number(fmt(a.recentMean))<Number(fmt(a.longMean))?'최근 평균이 더 낮아 추정 결과에 영향을 줍니다.':'최근 평균은 30일 평균과 비슷하거나 높습니다.'}`));if(a.lowDays>0)add(L(`期間有 ${a.lowDays} 天低於60分${a.lowStreak>1?`，最近連續 ${a.lowStreak} 天低分`:''}；反覆低分會進一步降低健康趨勢評分。`,`期间有 ${a.lowDays} 天低于60分${a.lowStreak>1?`，最近连续 ${a.lowStreak} 天低分`:''}；反复低分会进一步降低健康趋势评分。`,`${a.lowDays} days below 60${a.lowStreak>1?`, including a recent ${a.lowStreak}-day streak`:''}; repeated low scores reduce the longitudinal wellness score.`,`60점 미만 ${a.lowDays}일${a.lowStreak>1?`, 최근 ${a.lowStreak}일 연속 낮은 점수`:''}; 반복적으로 낮은 점수는 건강 추세 점수를 낮춥니다.`));}if(F(a.reportWeight)&&a.reportWeight===0)add(L('本次體檢未直接參與年齡推算。','本次体检未直接参与年龄推算。','Laboratory results did not directly contribute to this estimate.','이번 검사 결과는 나이 추정에 직접 반영되지 않았습니다.'));add(L('這是健康趨勢估計，不是實際生物年齡或壽命預測。','这是健康趋势估计，不是实际生物年龄或寿命预测。','A wellness trend estimate, not actual biological age or lifespan.','건강 추세 추정이며 실제 생물학적 나이나 수명이 아닙니다.'));host.append(div);}
// Prevent native+CSS and explicit+CSS chevrons on other disclosure widgets as well.
function arrows(){for(const s of document.querySelectorAll('#app details>summary,#overlay-root details>summary')){if(s.closest('.dp1052-lab-detail,.dp1057-shop-conditions,.dp1057-plan-math'))continue;const explicit=[...s.children].some(x=>/^[›‹⌄⌃▾▸⌵▼▲▶◀]$/.test(x.textContent.trim()));const after=getComputedStyle(s,'::after').content,before=getComputedStyle(s,'::before').content;const has=x=>x&&x!=='none'&&x!=='normal'&&x!=='""';if(explicit){s.classList.add('dp283-one-arrow','dp283-explicit');}else if(has(after)||has(before)){s.classList.add('dp283-one-arrow');}}}
function careRecovery(){if(state.tab!=='health'||state.detail!=='recovery-care')return;const host=document.querySelector('#app .care-action-modal');if(!host||host.querySelector('.dp283-recovery-evidence'))return;const rows=(root.DeepPetSignalScoring?.getDaily?.(state.dog)||[]),end=iso(localDate()),period=root.DeepPetUnifiedDeep.period(rows,30,'recovery',end),row=period.qualifiedRecords?.at(-1),n=score(row,'recovery'),m=model(row);const target=host.querySelector('.focus-stat,.care-warning');if(!target)return;const box=document.createElement('div');box.className='dp283-recovery-evidence';const b=document.createElement('b');b.textContent=({"zht":"最近一次恢復紀錄","zh":"最近一次恢复记录","en":"Latest recovery record","ja":"直近の回復記録","ko":"최근 회복 기록"}[state.lang]||"Latest recovery record");box.append(b);const lines=F(n)&&m.details?.recovery?.primary?[`${state.lang==='ja'?'回復':name('recovery')} ${n}/100 · ${row.date}`,...recoverySummary(row)]:[({"zht":"恢復紀錄還不夠。可以先記下牠的精神、食慾和休息情形。","zh":"恢复记录还不够。可以先记下它的精神、食欲和休息情况。","en":"There are too few records to compare yet. Start by noting energy, appetite and rest.","ja":"まだ比較できる記録が足りません。元気や食欲、休み方から記録してみましょう。","ko":"비교할 기록이 아직 부족해요. 활력과 식욕, 쉬는 모습을 먼저 기록해 보세요."}[state.lang]||"There are too few records to compare yet. Start by noting energy, appetite and rest.")];for(const line of lines){const p=document.createElement('p');p.textContent=line;box.append(p);}target.replaceWith(box);}
function run(){try{age();careRecovery();arrows();}catch(e){console.warn('DeepPet presentation 283',e);}}const prior=render;render=function(...args){const r=prior.apply(this,args);run();return r;};let queued=false;new MutationObserver(records=>{if(queued||!records.some(r=>r.type==='childList'))return;queued=true;requestAnimationFrame(()=>{queued=false;run();});}).observe(document.body,{childList:true,subtree:true});run();
})(window);
