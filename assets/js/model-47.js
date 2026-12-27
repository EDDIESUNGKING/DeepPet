/* R47 — one calendar-day Health Status in Me, with a separate rolling AI age.
 * The age model and its historical evidence are never overwritten. */
(function(root){
'use strict';
const api=root.DP47||(root.DP47={});
const L=(tw,cn,en,ja,ko)=>({zht:tw,zh:cn,en,ja,ko})[state.lang]||en;
const text=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v;};
const attr=(e,k,v)=>{if(e&&e.getAttribute(k)!==v)e.setAttribute(k,v);};
const finite=Number.isFinite;
const label=()=>L('健康狀態','健康状态','Health Status','健康状態','건강 상태');
const unknown=()=>L('資料不足','数据不足','Not enough data','データ不足','데이터 부족');
const ageLabel=()=>L('AI 推算健康年齡','AI 推算健康年龄','AI Health Age','AI推定健康年齢','AI 추정 건강 나이');
const dayLabel=()=>L('當日','当日','Daily','当日','당일');
// Change calendar labels only. The sensor records and observation dates stay intact.
const isoDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'));
function modelDay(date,source){
 if(!isoDay(date))return '';
 if(source==='real')return date;
 const shown=root.DP54Date?.display?.(date);
 return isoDay(shown)?shown:date;
}
api.modelDay=modelDay;
function spanDates(date){
 if(!isoDay(date))return null;
 const day=new Date(date+'T12:00:00Z');
 day.setUTCDate(day.getUTCDate()-29);
 return [day.toISOString().slice(0,10),date];
}
function dateLabel(date,shortYear=false){
 const [y,m,d]=date.split('-'),month=Number(m),day=Number(d);
 const cjk=(shortYear?'':y+'年')+month+'月'+day+'日';
 const kr=(shortYear?'':y+'년 ')+month+'월 '+day+'일';
 return L(cjk,cjk,shortYear?date.slice(5):date,cjk,kr);
}
// Write the same date on the first frame and on all subsequent refreshes.
api.modelStamp=function(r,detail){
 const date=modelDay(r?.date,r?.source);
 return date?'<time data-dp47-scope="1" data-dp54-mapped datetime="'+date+'" data-dp54-date="'+r.date+'">'+(detail?dateLabel(date):date)+'</time>':'<time data-dp47-scope="1"></time>';
};
const ageSource=()=>L("以實際年齡為起點，參考近期的心跳、呼吸、睡眠、活動與恢復情況。比實際年齡高，表示這段時間有些分數偏低。比實際年齡低，表示整體分數較好。","以实际年龄为起点，参考近期的心跳、呼吸、睡眠、活动与恢复情况。比实际年龄高，表示这段时间有些分数偏低。比实际年龄低，表示整体分数较好。","We start with your pet’s actual age and look at recent heartbeats, breathing, sleep, activity and recovery. An older estimate reflects lower recent scores. A younger estimate reflects higher scores overall.","実年齢と最近の心拍、呼吸、睡眠、活動、運動後の回復をもとにした目安です。実年齢より高いときは最近のスコアに低い項目があり、低いときは全体のスコアが良好です。","실제 나이와 최근 심장 박동, 호흡, 수면, 활동, 활동 후 회복을 참고해요. 실제 나이보다 높으면 최근 점수가 낮은 항목이 있고, 낮으면 전반적인 점수가 높은 편이에요.");
// The daily aggregate has no capture timestamp. Show its calendar date
// and actual recording duration, never a fabricated update time.
function duration(result){
 if(!finite(result.score)||state.emptyPreview||state.dpExternalPublic)return '';
 const rows=(root.DeepPetSignalScoring?.getDaily?.(state.dog)||[]).filter(x=>x?.date===result.date);
 if(rows.length!==1||root.DeepPetUnifiedDeep?.periodOwner(rows[0])!==String(state.dog))return '';
 const data=rows[0].unified||rows[0],mins=data.observedMinutes;
 if(data.date!==result.date||!finite(mins)||mins<1||mins>1440)return '';
 const n=Math.round(mins),h=Math.floor(n/60),m=n%60;
 const hm=(hu,mu)=>[(h?h+hu:''),(m?m+mu:'')].filter(Boolean).join(' ');
 return L('已記錄 '+hm(' 小時',' 分鐘'),'已记录 '+hm(' 小时',' 分钟'),hm(' h',' min')+' recorded','記録時間 '+hm('時間','分'),hm('시간','분')+' 기록');
}
function period(e,date,source){
 const stamp=e.querySelector('.dp50-age-period');if(!stamp)return;
 const span=spanDates(date);
 if(!span){
  text(stamp,'');for(const a of ['data-dp54-from','data-dp54-to','aria-label'])stamp.removeAttribute(a);
  return;
 }
 const [a,b]=span.map(x=>modelDay(x,source)), sameYear=a.slice(0,4)===b.slice(0,4);
 const full=dateLabel(a)+L('至','至',' – ','〜',' ~ ')+dateLabel(b,sameYear);
 const compact=a+' – '+(sameYear?b.slice(5):b);
 attr(stamp,'data-dp54-from',span[0]);attr(stamp,'data-dp54-to',span[1]);
 attr(stamp,'aria-label',full);attr(stamp,'data-dp54-mapped','');
 text(stamp,e.matches('button')?compact:full);
}
function dailyScore(el,r){
 const n=finite(r.score)?r.score:null;
 const name=api.title?.('health')||label(),caption=api.grade?.(n)||unknown();
 text(el.querySelector('.dp48-score-name')||el.querySelector(':scope > small'),name);
 const stamp=el.querySelector('time');
 if(stamp){
  const date=modelDay(r.date,r.source);
  attr(stamp,'data-dp54-mapped','');
  text(stamp,date?(el.closest('.dp928-wellness-page')?dateLabel(date):date):dayLabel());
  if(date){attr(stamp,'datetime',date);attr(stamp,'data-dp54-date',r.date);}
  else{stamp.removeAttribute('datetime');stamp.removeAttribute('data-dp54-date');}
 }
 text(el.querySelector('.dp48-observed'),duration(r));
 attr(el,'data-time-scope','calendar-day');attr(el,'data-score-ready',String(n!==null));
 const ring=el.querySelector('.dp928-ring');
 if(!ring)return;
 attr(ring,'aria-label',name+' · '+(n===null?caption:n+'/100'));
 const meter=ring.querySelector('.dp-dotted-meter');
 if(!meter||meter.dataset.score!==String(n??'')||meter.querySelector('strong')?.textContent!==String(n??'N/A')){
   ring.classList.add('dp931-scorelike');
   ring.innerHTML=dpDotScore(n,'health');
 }
 let grade=el.querySelector('.dp932-model-status');
 if(!grade){grade=document.createElement('span');grade.className='dp932-model-status';el.append(grade);}
 attr(grade,'data-user-text','true');
 text(grade,caption);
 const color=scoreScheme(n).color;
 attr(grade,'data-dp46-grade',scoreScheme(n).tone);
 if(grade.style.getPropertyValue('--dp46-grade')!==color)grade.style.setProperty('--dp46-grade',color);
}
function details(page){
 const score=page.querySelector('.dp215-model-score'),age=page.querySelector('.dp215-model-age');
 if(!score||!age)return;
 const panels=page.querySelectorAll('.dp928-detail-panel');
 // Keep the tappable score first and give the trend its own space.
 if(panels[0] && (panels[0].compareDocumentPosition(score)&Node.DOCUMENT_POSITION_FOLLOWING))panels[0].before(score);
 const sources=score.querySelector('h4')?.parentElement;
 if(sources&&sources!==score)sources.remove();
 score.querySelector('.dp928-model-foot')?.remove();
 const hasEstimate=/\d/.test(age.querySelector('.dp928-age-shimmer strong')?.textContent||'');
 const missingAge=!hasEstimate&&!Number.isFinite(currentDog()?.age);
 const waitTitle=missingAge?L('請先填寫年齡','请先填写年龄','Add your pet’s age','実年齢を入力してください','실제 나이를 입력해 주세요'):
   L('什麼時候看得到？','什么时候看得到？','When will I see a result?','いつ表示される？','언제 볼 수 있나요?');
 const waitText=missingAge?
   L('到「編輯資料」填寫寵物的實際年齡。項圈收集到足夠的紀錄後，就會自動顯示推算結果。','到「编辑资料」填写宠物的实际年龄。项圈收集到足够的记录后，就会自动显示推算结果。','Enter your pet’s age in Edit profile. The estimate will appear once the collar has enough readings.','プロフィール編集で実年齢を入力してください。首輪の記録が十分に集まると、自動で表示されます。','프로필 수정에서 실제 나이를 입력해 주세요. 목걸이 기록이 충분히 쌓이면 자동으로 표시돼요.'):
   L('配對項圈後，讓牠照常佩戴。近 30 天有至少 15 天的紀錄，其中近 7 天至少有 3 天，就能自動推算。','配对项圈后，让它照常佩戴。近 30 天有至少 15 天的记录，其中近 7 天至少有 3 天，就能自动推算。','Pair the collar and let your pet wear it as usual. The estimate needs at least 15 days of readings in the last 30 days, including 3 in the past week.','首輪をペアリングし、普段どおりに着けてください。直近7日間のうち3日以上を含め、直近30日間に15日以上の記録が集まると自動で表示されます。','목걸이를 연결하고 평소처럼 착용해 주세요. 최근 7일 중 3일 이상을 포함해 지난 30일 중 15일 이상의 기록이 쌓이면 자동으로 표시돼요.');
 text(age.querySelector('h4'),!hasEstimate?waitTitle:L("這個歲數怎麼看？","这个岁数怎么看？","What does this age mean?","この年齢の見方","이 나이는 무슨 뜻인가요?"));
 text(age.querySelector('h4 + p'),hasEstimate?ageSource():waitText);
 // A late legacy explanation builds an unrelated 30-day score. Keep a
 // brief age-specific caveat and the actual observation count in its place.
 const note=age.querySelector('.dp283-age-reasons');
 if(note)note.hidden=!hasEstimate;
 if(note&&hasEstimate&&note.dataset.dp47Lang!==state.lang){
   const m=root.DeepPetAudit925?.model?.();
   const caution=L('這個數字用來看近期變化，不能判斷老化速度或預測壽命。','这个数字用来看近期变化，不能判断衰老速度或预测寿命。','This helps you follow changes over time. It can’t tell you how fast your pet is aging or how long they’ll live.','最近の変化を見る目安です。老化の速さや寿命は分かりません。','최근 변화를 보는 참고값이에요. 노화 속도나 수명은 알 수 없어요.');
   const d=m?.days;
   const observed=finite(d)&&d>0?L(`這次參考了 ${d} 天的紀錄。`,`这次参考了 ${d} 天的记录。`,`Based on ${d} ${d===1?"day":"days"} of records. `,`${d}日分の記録を使いました。`,`${d}일간의 기록을 참고했어요. `):'';
   const p=document.createElement('p');p.textContent=observed+caution;
   note.dataset.dp47Lang=state.lang;
   note.replaceChildren(p);
 }
 text(panels[0]?.querySelector('h3'),L('健康狀態趨勢','健康状态趋势','Health status trend','健康状態の推移','건강 상태 추세'));
 text(panels[0]?.querySelector('p'),L('每個點代表當天的分數。','每个点代表当天的分数。','Each point shows the score for one day.','各点はその日の点数を表します。','점 하나가 하루의 점수를 나타내요.'));
 text(panels[1]?.querySelector('h3'),L('AI 健康年齡趨勢','AI 健康年龄趋势','AI health age trend','AI健康年齢の推移','AI 건강 나이 추세'));
 text(panels[1]?.querySelector('p'),L(
  '這張圖用最新的健康年齡，把每天的健康分數換成歲數。當天分數越高，圖上的歲數越低。','这张图用最新的健康年龄，把每天的健康分数换成岁数。当天分数越高，图上的岁数越低。',
  'This chart shows daily health scores as ages, using the latest estimate as a guide. Higher scores appear as younger ages.',
  '最新の推定年齢を目安に、毎日の健康スコアを年齢で表しています。点数が高い日ほどグラフ上の年齢は低くなります。',
  '최근 추정 나이를 기준으로 매일의 건강 점수를 나이로 바꿔 보여 줘요. 점수가 높을수록 그래프 속 나이는 낮아져요.'));
 text(panels[2]?.querySelector('h3'),L('相關紀錄','相关记录','Related records','関連する記録','관련 기록'));
 panels[2]?.querySelector('p')?.remove();
}
// Only the built-in gallery pets that are already visible to this viewer.
// Never elevate a fixture to an owner, or construct the owner dashboard
// (device, profile, sharing, account) for a gallery pet.
api.fixtureModel=function(){
 if(typeof state==='undefined'||state.dpExternalPublic||state.emptyPreview||!root.DeepPetShowroomMode)return false;
 return !dp273IsOwner(state.dog)&&root.DeepPetPrivacy375?.browseFixture?.()===true&&
   root.DeepPetWalkthrough274?.isBuiltIn?.(state.dog)===true&&!dpUsesRealMeasurements(state.dog);
};
api.fixturePage=function(){
 if(!api.fixtureModel())return '';
 const d=currentDog(),name=esc(d.name||''),img=esc(dp58FaceAsset(state.dog,d));
 const owner=L('返回我的檔案','返回我的档案','Open my profile','自分のプロフィールへ','내 프로필로 이동');
 const view=L('僅供查看','仅供查看','View only','閲覧のみ','읽기 전용');
 return '<div class="app-pad dp47-model-preview">'+bigHeader(t('me')).replace('view-header','view-header dp379r8-me-header')+
   '<section class="card" style="display:flex;align-items:center;gap:14px;padding:16px">'+
   '<img src="'+img+'" alt="" width="64" height="64" style="object-fit:cover;border-radius:50%">'+
   '<div style="min-width:0"><b class="pet-name">'+name+'</b><div class="pet-caption">'+esc(breedText(d))+' · '+view+'</div></div></section>'+
   root.DeepPetAudit925.modelCard()+
   '<button type="button" data-dp47-owner-profile class="card" style="display:flex;justify-content:space-between;width:100%;padding:16px;color:#344fad;font-weight:700">'+owner+'<span aria-hidden="true">›</span></button><div class="footer-space"></div></div>';
};
root.addEventListener('click',e=>{
 const link=e.target.closest?.('[data-dp47-owner-profile]');
 if(!link?.isConnected||state.tab!=='me'||state.detail||!api.fixtureModel())return;
 e.preventDefault();e.stopImmediatePropagation();
 if(dpActivatePet(dp273Owner()))navTo('me');
},true);
api.modelRefresh=function(){
 if(typeof state==='undefined'||state.tab!=='me'||typeof api.health!=='function')return;
 const main=document.querySelector('#app #main-scroll');if(!main)return;
 const demo=main.querySelector('.dp47-model-preview');
 if(demo)demo.querySelector('.dp289-weather')?.remove();
 const area=main.querySelector('.dp928-wellness-metric');
 const daily=area?api.health():null;
 if(area)dailyScore(area,daily);
 const age=main.querySelector('.dp928-age-metric');
 if(age){
   attr(age,'data-time-scope','30-calendar-days');
   text(age.querySelector('.dp50-age-name')||age.querySelector(':scope > small'),ageLabel());period(age,daily?.date,daily?.source);
   const diff=age.querySelector('.dp928-age-comparison');
   if(diff&&/^(N\/A|±\s*(?:N\/A|—))$/.test(diff.textContent.trim()))diff.remove();
 }
 // Blank profiles use a separate template with no actual sensor readings.
 for(const el of main.querySelectorAll('.dp931-model-title small,.dp935-model-empty .dp928-model-head small,.dp931-empty-wellness-detail>h3'))el.remove();
 for(const el of main.querySelectorAll('.dp931-model-pair > div:first-child > small'))text(el,label());
 const page=main.querySelector('.dp928-wellness-page');
 if(page)details(page);
};
})(window);
