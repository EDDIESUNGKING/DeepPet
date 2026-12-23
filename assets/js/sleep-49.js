/* DeepPet R49. Presentation only. The chart, accessible labels and time strip
 * use the same existing half-hour observations. Scores and duration still use
 * the original underlying data. A missing observation has no vertical level. */
(function (root) {
  'use strict';
  const words = (zht,zh,en,ja,ko) => ({zht,zh,en,ja,ko})[state.lang] || en;
  function path(values,left,span,upper,lower) {
    const x=i=>Number((left+span*i/values.length).toFixed(4));
    let d='', connected=false;
    for (let i=0;i<values.length;) {
      const v=values[i];
      if (v!==0 && v!==1) {connected=false;i++;continue;}
      const level=v===1?upper:lower;
      d+=connected?'V'+level:'M'+x(i)+' '+level;
      do { i++; } while(i<values.length && values[i]===v);
      d+='H'+x(i);
      connected=true;
    }
    return d;
  }
  const name=v=>v==='sleep'||v===1 ? words('休息','休息','Rest','休息','휴식') :
    v==='awake'||v===0 ? words('清醒','清醒','Awake','起きている','깨어 있음') :
    words('無紀錄','无记录','No record','記録なし','기록 없음');
  const title=()=>words('休息與清醒','休息与清醒','Rest and awake time','休んでいた時間と起きていた時間','쉰 시간과 깨어 있던 시간');
  const help=()=>words('點選或滑動時間軸，查看每半小時的狀態。','点选或滑动时间轴，查看每半小时的状态。','Tap or drag to check each half hour.','タップかスライドで30分ごとの様子を確認できます。','누르거나 밀어서 30분 단위로 확인하세요.');
  const note=()=>words('安靜躺著也可能算在休息時間內。','安静躺着也可能算在休息时间内。','Rest can include time spent lying quietly while awake.','起きていても、静かに横になっている時間は休息に含まれることがあります。','깨어 있어도 조용히 누워 있으면 휴식에 포함될 수 있어요.');
  const night=()=>words('夜間心跳與呼吸','夜间心跳与呼吸','Heart rate and breathing at night','夜間の心拍と呼吸','밤사이 심박수와 호흡');
  const empty=()=>words('這天還沒有休息紀錄。','这天还没有休息记录。','No rest recorded for this day yet.','この日の休息の記録はまだありません。','이날의 휴식 기록이 아직 없어요.');
  const slot=(i,v)=>dpTime(i*30)+'–'+dpTime((i+1)*30)+' · '+name(v);
  function duration(minutes) {
    if (!Number.isFinite(minutes) || minutes<0) return '—';
    const h=Math.floor(minutes/60),m=minutes%60;
    const a=h?words(h+' 小時',h+' 小时',h+' h',h+'時間',h+'시간'):'';
    const b=m||!h?words(m+' 分鐘',m+' 分钟',m+' min',m+'分',m+'분'):'';
    return [a,b].filter(Boolean).join(state.lang==='ja'?'':' ');
  }
  function facts(minutes,slots) {
    const label=words('全天休息時間','全天休息时间','Total rest','一日の休息時間','하루 휴식 시간');
    const missing=slots.includes('missing');
    return `<div class="dp-owner-sleep-facts dp49-total"><div><span>${label}</span><b>${duration(minutes)}</b></div></div>
      <p class="dp-owner-sleep-difference">${note()}</p>
      <div class="dp-owner-sleep-legend dp49-legend"><strong>${title()}</strong><span><i class="sleep"></i>${name(1)}</span><span><i class="awake"></i>${name(0)}</span><span class="dp49-gap" ${missing?'':'hidden'}><i class="missing"></i>${name(null)}</span></div>`;
  }
  function reasons(rt) {
    const entries=['durationScore','qualityScore','continuityScore'].filter(k=>Number.isFinite(rt?.[k])).sort((a,b)=>rt[a]-rt[b]);
    if(!entries.length)return [];
    const k=entries[0];
    if(rt[k]>=80)return [];
    if(k==='durationScore')return [words('休息時間偏長或偏短，都會影響睡眠分數。可以看看今天和平常的作息有什麼不同。','休息时间偏长或偏短，都会影响睡眠分数。可以看看今天和平常的作息有什么不同。','Too much or too little rest can affect the sleep score. Compare today’s routine with a typical day.','休息が長すぎても短すぎても睡眠スコアに影響します。いつもの過ごし方と比べてみましょう。','너무 오래 쉬거나 적게 쉬면 수면 점수에 영향을 줘요. 평소 생활과 비교해 보세요.')];
    if(k==='continuityScore')return [words('休息分成好幾段。可以留意牠休息時是否常被打擾。','休息分成好几段。可以留意它休息时是否常被打扰。','Rest was broken up. Check whether anything disturbed your pet.','休息が何度か途切れています。休んでいるときに気になる音などがないか見てみましょう。','휴식이 여러 번 끊겼어요. 쉴 때 방해가 되는 것이 있는지 살펴보세요.')];
    return [words('這天休息得不太安穩。可以留意牠醒來後的精神。','这天休息得不太安稳。可以留意它醒来后的精神。','Rest was unsettled. Notice how alert your pet seems after waking.','落ち着いて休めなかったようです。起きた後の様子を見てみましょう。','편히 쉬지 못한 것 같아요. 깨어난 뒤 활력을 살펴보세요.')];
  }
  root.DeepPetSleep49=Object.freeze({path,words,name,title,help,note,night,empty,slot,duration,facts,reasons});
})(window);
