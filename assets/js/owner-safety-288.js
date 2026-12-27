/* V10.288: owner-facing guidance. Does not alter physiological scoring or alert thresholds. */
(function(root){'use strict';
const F=Number.isFinite, esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words={
zht:{start:'開始照顧自己的寵物',startText:'建立寵物檔案，連接項圈或先免費記錄健康資料。',create:'建立我的寵物',baseline:'個體健康基準',group:'目前採用群體參考',learning:'正在累積有效量測',ready:'個體基準已開始套用',pending:'已累積14個有效日，下一個有效量測日開始套用校正',limited:'已滿14個有效日，但部分資料仍不足以校正',explain:'依犬貓種類、品種資料、年齡及體型建立初始參考；有效資料累積後，再依個體狀態調整。',safety:'個體基準不會取消極端數值警戒，也不能排除疾病。',days:'有效日',heart:'心率',breath:'呼吸頻率',emergency:'如果現在出現呼吸困難或昏厥，請立即送往急診獸醫。',red:'呼吸費力、牙齦或舌頭發藍／灰白、倒下或無法站立，都需要立即就醫。不要等待下一次量測。',action:'停止活動，保持安靜及涼爽，盡快聯絡急診獸醫並安全送醫；不要自行給藥。',observe:'如果沒有上述症狀，確認寵物是否剛活動或興奮；在安靜狀態查看變化。持續偏離平常或精神不佳，請聯絡獸醫。',short:'短吻犬（如巴哥、法鬥）較容易有氣道問題。平時呼吸聲較大不等於安全。',historical:'此為已記錄事件，不代表目前仍在發生；請先確認寵物現在的狀態。',sample:'展示／來源未確認的事件，不是即時醫療警報。',rate:'頻率變化不等於已確認呼吸困難或心臟疾病。',low:'偏低',high:'偏高',setup:'先完成基本資料',visit:'前往健康管理'},
zh:{start:'开始照顾自己的宠物',startText:'建立宠物档案，连接项圈或先免费记录健康资料。',create:'建立我的宠物',baseline:'个体健康基准',group:'目前采用群体参考',learning:'正在累积有效测量',ready:'个体基准已开始应用',pending:'已累积14个有效日，下一个有效测量日开始应用校正',limited:'已满14个有效日，但部分数据仍不足以校正',explain:'根据犬猫种类、品种资料、年龄及体型建立初始参考；有效数据累积后，再按个体状态调整。',safety:'个体基准不会取消极端数值警戒，也不能排除疾病。',days:'有效日',heart:'心率',breath:'呼吸频率',emergency:'如果现在出现呼吸困难或昏厥，请立即送往急诊兽医。',red:'呼吸费力、牙龈或舌头发蓝／灰白、倒下或无法站立，都需要立即就医。不要等待下一次测量。',action:'停止活动，保持安静及凉爽，尽快联系急诊兽医并安全送医；不要自行给药。',observe:'如果没有上述症状，确认宠物是否刚活动或兴奋；在安静状态查看变化。持续偏离平常或精神不佳，请联系兽医。',short:'短吻犬（如巴哥、法斗）较容易有气道问题。平时呼吸声较大不等于安全。',historical:'这是已记录事件，不代表目前仍在发生；请先确认宠物现在的状态。',sample:'演示／来源未确认的事件，不是实时医疗警报。',rate:'频率变化不等于已确认呼吸困难或心脏疾病。',low:'偏低',high:'偏高',setup:'先完善基本资料',visit:'前往健康管理'},
en:{start:'Start caring for your own pet',startText:'Create a pet profile, pair a collar, or start free health records.',create:'Add my pet',baseline:'Personal health baseline',group:'Using group reference',learning:'Collecting valid readings',ready:'Personal reference in use',pending:'14 valid days collected; calibration can apply from the next eligible measurement day',limited:'14 valid days reached; some channels still need eligible data',explain:'Initial references use species, breed information, age and size; eligible readings then personalize the reference.',safety:'Personalization does not remove extreme-value safety checks or rule out disease.',days:'valid days',heart:'Heart rate',breath:'Breathing rate',emergency:'If breathing is difficult or your pet collapses now, seek emergency veterinary care immediately.',red:'Labored breathing, blue or gray/pale gums or tongue, collapse or inability to stand require immediate care. Do not wait for another reading.',action:'Stop activity, keep your pet calm and cool, contact an emergency vet and travel safely. Do not give unprescribed medication.',observe:'If there are no such signs, check whether your pet was recently active or excited. Review readings at rest. Contact your vet if changes persist or your pet seems unwell.',short:'Short-nosed dogs such as pugs and French bulldogs are more prone to airway problems. Habitual noisy breathing does not mean it is safe.',historical:'This is a recorded event, not proof it is still happening. Check your pet’s current condition.',sample:'Demo or unconfirmed-source event, not a live medical alert.',rate:'A rate change alone does not confirm breathing distress or heart disease.',low:'Low',high:'High',setup:'Complete your pet profile first',visit:'Open health management'},
ko:{start:'내 반려동물 돌봄 시작',startText:'반려동물 프로필을 만들고 목걸이를 연결하거나 무료 건강 기록부터 시작하세요.',create:'내 반려동물 추가',baseline:'개별 건강 기준',group:'집단 참고값 적용 중',learning:'유효 측정 수집 중',ready:'개별 기준 적용 중',pending:'유효 14일 수집, 다음 유효 측정일부터 보정 적용 가능',limited:'유효 14일 달성, 일부 항목은 보정 자료 부족',explain:'종류, 품종 정보, 나이, 체격으로 초기 참고값을 설정한 후 적합한 측정값으로 조정합니다.',safety:'개별 기준은 극단값 경고를 해제하거나 질병을 배제하지 않습니다.',days:'유효 일수',heart:'심박수',breath:'호흡수',emergency:'지금 호흡 곤란이나 실신이 있으면 즉시 응급 동물병원으로 가세요.',red:'힘든 호흡, 파랗거나 회색·창백한 잇몸 또는 혀, 쓰러짐이나 기립 불능은 즉시 진료가 필요합니다. 다음 측정을 기다리지 마세요.',action:'활동을 멈추고 안정되고 시원한 환경을 유지하며 응급 동물병원에 연락해 안전하게 이동하세요. 임의로 약을 투여하지 마세요.',observe:'이러한 증상이 없다면 최근 운동이나 흥분 여부를 확인하고 안정 시 측정값을 비교하세요. 변화가 지속되거나 상태가 나쁘면 수의사에게 문의하세요.',short:'퍼그와 프렌치 불도그 같은 단두종은 기도 문제가 더 흔합니다. 평소 호흡 소음이 있다고 안전한 것은 아닙니다.',historical:'기록된 이벤트이며 현재도 지속됨을 뜻하지 않습니다. 지금 상태를 확인하세요.',sample:'데모 또는 출처 미확인 이벤트로 실시간 의료 경보가 아닙니다.',rate:'심박수나 호흡수 변화만으로 호흡 곤란 또는 심장 질환을 확정할 수 없습니다.',low:'낮음',high:'높음',setup:'반려동물 프로필 먼저 작성',visit:'건강 관리 열기'}};
function baselineStatus(b){const r=b?.canonicalReference||{},n=Number.isInteger(b?.days)?Math.max(0,Math.min(14,b.days)):0;return {n,phase:n===0?'group':n<14?'learning':!b.todayPersonalizationReady?'pending':(r.personalHeartWeight>0&&r.personalBreathWeight>0)?'ready':'limited',heartWeight:r.personalHeartWeight||0,breathWeight:r.personalBreathWeight||0};}
function eventModel(f,source,short){if(!f||!['heart','breath'].includes(f.kind)||!['high','low'].includes(f.type)||!Number.isInteger(f.minute)||f.minute<0||f.minute>=1440||(f.second!=null&&(!Number.isInteger(f.second)||f.second<0||f.second>=60))||!/^\d{4}-\d{2}-\d{2}$/.test(f.date||''))return null;const readings=[f.kind,f.peer].filter(k=>['heart','breath'].includes(k)&&F(f.values?.[k])&&f.values[k]>0).map(k=>({kind:k,value:f.values[k],unit:k==='heart'?'bpm':'/min'}));return {date:f.date,time:`${String(Math.floor(f.minute/60)).padStart(2,'0')}:${String(f.minute%60).padStart(2,'0')}${Number.isInteger(f.second)?':'+String(f.second).padStart(2,'0'):''}`,readings,direction:f.type,source:source==='real'?'real':'unconfirmed',short:short===true};}
root.DeepPetOwnerSafety288=Object.freeze({version:'10.288',words,baselineStatus,eventModel});
if(typeof document==='undefined'||typeof state==='undefined'||typeof render!=='function')return;
function put(host,cls,html,where='afterbegin'){let e=host.querySelector(':scope > .'+cls);if(!e){e=document.createElement('section');e.className=cls+' dp288-card';host.insertAdjacentElement(where,e);}if(e.dataset.markup!==html){e.innerHTML=html;e.dataset.markup=html;}}
function sourceAt(date){try{const a=(root.DeepPetSignalScoring?.getDaily?.(state.dog)||[]).filter(x=>x.date===date);return a.length===1?root.DeepPetUnifiedDeep?.sourceKind(a[0]):null;}catch{return null;}}
// R51. Open a day on its latest confirmed event. A chart extremum alone
// never produces an alert. Explicit selection always wins over this default.
const T=(tw,cn,en,ja,ko)=>({zht:tw,zh:cn,en,ja,ko})[state.lang]||en;
const stamp=n=>String(n).padStart(2,'0');
const pretty=n=>(Math.round(n*10)/10).toFixed(1).replace(/\.0$/,'');
const rate=k=>k==='heart'?T('心率','心率','Heart rate','心拍数','심박수'):T('呼吸頻率','呼吸频率','Breathing rate','呼吸数','호흡수');
const unit=k=>k==='heart'?T('次/分','次/分','bpm','回/分','회/분'):T('次/分','次/分','breaths/min','回/分','회/분');
const positive=v=>F(v)&&v>0;
const midnight=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?Date.parse(d+'T00:00:00Z'):NaN;
const sameView=()=>!state.dpExternalPublic&&!state.emptyPreview&&state.tab==='deep'&&
 state.detail==='dp90-waveform'&&['heart','breath'].includes(state.dp90WaveKind)&&
 (state.dp905WaveMode==='day'||![7,30].includes(Number(state.dp905WaveRange||state.range)))&&
 F(midnight(state.dp90WaveDate))&&state.dp90WaveDate<=iso(localDate())&&!selectedBlank();
function dayEvents(day){
 const api=root.DeepPetRefine275;
 if(!api)return [];
 return api.flatten(api.events(day)).filter(e=>e&&e.date===day&&
  ['heart','breath'].includes(e.kind)&&['high','low'].includes(e.type)&&positive(e.value)&&
  Number.isInteger(e.minute)&&e.minute>=0&&e.minute<1440&&
  (e.second==null||Number.isInteger(e.second)&&e.second>=0&&e.second<60))
  .sort((a,b)=>b.minute-a.minute||(b.second??0)-(a.second??0));
}
function selectEvent(){
 if(!sameView()||state.dp1059AlertFocus||state.dp932WaveMinute!=null||state.modal)return;
 const kind=state.dp90WaveKind,day=state.dp90WaveDate,rows=dayEvents(day),
  picked=rows.find(e=>e.kind===kind);
 if(!picked)return;
 const other=rows.find(e=>e.kind!==kind&&
  (e.type===picked.type||(picked.source==='rapid'&&e.source==='rapid'&&e.localSecond===picked.localSecond))&&
  e.minute===picked.minute&&
  (e.second??null)===(picked.second??null));
 const values={[kind]:picked.value};if(other)values[other.kind]=other.value;
 state.dp1059AlertFocus={pet:state.dog,date:day,minute:picked.minute,second:picked.second??null,
   kind,peer:other?.kind||null,values,type:picked.type,peerType:other?.type||null};
 state.dp932WaveMinute=picked.minute;
}
const average=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function sourceFor(row){
 const api=root.DeepPetUnifiedDeep;
 if(!row||row.unified?.date&&row.unified.date!==row.date)return null;
 const owner=api?.periodOwner?.(row);
 if(owner!==String(state.dog)&&(!owner||owner==='conflict'||typeof dpCurrentPetId!=='function'||owner!==String(dpCurrentPetId())))return null;
 const source=api?.sourceKind?.(row);
 if(!['real','synthetic'].includes(source))return null;
 if(state.dog===0&&root.DeepPetMiloAdaptiveScores){
  if((source==='synthetic')!==root.DeepPetMiloAdaptiveScores.usesFixture(row.date))return null;
 }else if((source==='real')!==!!dpUsesRealMeasurements(state.dog))return null;
 if(source==='real'&&state.dog!==0&&(row.source!=='20hz-waveform'||row.integrity?.realEvidenceValid!==true))return null;
 return source;
}
// For a resting alert, compare to other quiet minutes in the same time band.
// A day contributes once, even if it has many more samples. Snapshots with
// only hourly means use the corresponding clock hour and are labelled as such.
function dayMean(row,k,hour,mode,source){
 if(!row||!F(row.scores?.[k]??row.unified?.scores?.[k]))return null;
 let signals;
 if(source==='synthetic'){
  if(state.dog===0){
   signals=root.DeepPetMiloAdaptiveScores?.viewFor?.(row.unified,row.date);
   if(!signals)return null;
  }else{
   const snap=root.DeepPetLazyData?.aggregate?.(state.dog,row.date);
   if(!snap||mode==='quiet'||mode==='active')return null;
   const x=hour==null?snap.daily?.[k]:snap.hourly?.[k]?.[hour];
   return positive(x)?x:null;
  }
 }else{
  signals=dpSignals(row.date,[k,'activity']);
 }
 const a=signals?.[k],moves=signals?.activity;
 if(!a||a.length!==1440)return null;
 const vals=[];
 for(let i=0;i<1440;i++){
  const h=Math.floor(i/60),v=a[i];
  if(!positive(v)||hour!=null&&h!==hour)continue;
  if(mode==='quiet'||mode==='active'){
   const motion=moves?.[i];if(!F(motion)||motion<0||motion>100||(motion<=25)!==(mode==='quiet'))continue;
  }
  vals.push(v);
 }
 return vals.length>=(hour==null?30:10)?average(vals):null;
}
// A detector threshold, group reference or median is never called an average.
function compareDay(day,k,event){
 const rows=root.DeepPetSignalScoring?.getDaily?.(state.dog)||[],days=new Map();
 for(const r of rows)if(r?.date&&r.date<=day)days.set(r.date,days.has(r.date)?null:r);
 const row=days.get(day),source=sourceFor(row);
 if(!source)return {};
 if(event?.source==='rapid'&&source!=='real')return {};
 // Same eligible dates as this pet's score. Display the arithmetic mean
 // of comparable hours only, distinct from the robust scoring center.
 const prior=(row.unified||row).ref?.priorDates,valid=Array.isArray(prior)?new Set(prior):null;
 const earlier=[...days.values()].filter(r=>r&&(!valid||valid.has(r.date))&&r.date<day&&midnight(r.date)>=midnight(day)-45*86400000&&sourceFor(r)===source)
  .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,14);
 const hour=event?Math.floor(event.minute/60):null;
 const mode=!event?'day':event.source==='activity-context-review'?'active':
  ['waveform-severe-review','waveform-context-review','resting-respiratory-review'].includes(event.source)||
   ['night-rest','day-rest'].includes(event.context)?'quiet':'hour';
 const actual=dayMean(row,k,null,'day',source);
 // Gallery snapshots have aggregate hourly values but no historical minute stream.
 const scope=event&&source==='synthetic'&&state.dog!==0?'hour':mode;
 const priors=earlier.map(x=>dayMean(x,k,hour,scope,source)).filter(positive);
 return {actual,mean:priors.length>=3?average(priors):null,count:priors.length,scope,hour};
}
function heading(k,event){
 const name=rate(k);
 if(!event)return esc(name+T(' · 當日平均',' · 当日平均',' · Daily average',' · 当日の平均',' · 당일 평균'));
 const high=event.type==='high',persistent=event.durationClass==='sustained';
 const sudden=event.durationClass==='sudden'&&k==='breath';
 const phrase=persistent?
  (high?T('持續偏高','持续偏高',' stayed high','が高い状態が継続',' 지속 상승'):T('持續偏低','持续偏低',' stayed low','が低い状態が継続',' 지속 저하')):
  sudden?
   (high?T('突然升高','突然升高',' rose suddenly','が急上昇',' 급상승'):T('突然下降','突然下降',' fell suddenly','が急低下',' 급하강')):
   (high?T('過高','过高',' is high','が高い',' 높음'):T('過低','过低',' is low','が低い',' 낮음'));
 return esc(T('異常事件：','异常事件：','Alert: ','異常記録：','이상 기록: '))+
  '<span class="dp54-abnormal">'+esc(name+phrase)+'</span>';
}
function eventTime(day,m){
 const d=root.DP54Date?.display?.(day)??day;
 const stamp=m?d+'T'+m.time:d;
 const label=m?T('發生時間','发生时间','Event time','発生時刻','발생 시각'):'';
 return '<time class="dp51-when" data-dp54-date="'+esc(day)+'" datetime="'+esc(stamp)+'" data-user-text="true">'+
  (m?esc(label)+' · ':'')+esc(stamp.replace('T',' '))+'</time>';
}
function pairedReading(k,m){
 const peer=m?.readings?.find(x=>x.kind!==k);
 if(!peer)return '';
 const label=T('同時的','同时的','At the same time · ','同時刻の','같은 시각 ')+rate(peer.kind);
 return '<button type="button" data-action="dp1059-alert-peer" class="dp51-peer"><span>'+esc(label)+'</span>'+
  '<strong>'+esc(pretty(peer.value)+' '+unit(peer.kind))+'</strong><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 4 4 4-4 4"/></svg></button>';
}
function careSteps(l,m){
 const item=(key,label,body,extra='')=>'<div class="dp54-step dp54-'+key+'"><h4>'+esc(label)+'</h4><p>'+esc(body)+'</p>'+(extra?'<p>'+esc(extra)+'</p>':'')+'</div>';
 return item('danger',T('需要立即就醫的情況','需要立即就医的情况','When to seek emergency care','すぐに受診が必要な症状','즉시 진료가 필요한 증상'),l.red,l.action)+
  item('watch',T('未出現上述症狀時','未出现上述症状时','If these signs are absent','これらの症状がない場合','위 증상이 없다면'),l.observe,m.short?l.short:'')+
  '<p class="dp288-muted">'+esc(l.rate)+'</p>';
}
function contextText(c){
 const n=c.count,clock=stamp(c.hour)+':00–'+stamp(c.hour)+':59';
 const base=c.scope==='quiet'?T('休息時','休息时','At rest','安静時','휴식 중'):
  c.scope==='active'?T('活動時','活动时','During activity','活動時','활동 중'):'';
 const span=c.scope==='day'?'':(' · '+clock);
 return T('先前 '+n+' 天紀錄','此前 '+n+' 天记录',n+' prior days','過去'+n+'日分','이전 '+n+'일')+span+(base?' · '+base:'');
}
function comparison(k,day,event){
 let c={};try{c=compareDay(day,k,event);}catch{}
 const value=event?.value??c.actual;
 const actual=T('這次'+rate(k),'这次'+rate(k),'Event reading','今回の'+rate(k),'이번 '+rate(k));
 const usual=T('平常平均','平常平均','Usual average','普段の平均','평소 평균');
 const reading=x=>positive(x)?pretty(x)+' '+unit(k):'—';
 const block=(label,v)=>'<div><span>'+esc(label)+'</span><strong>'+(positive(v)?pretty(v)+' <span class="dp51-unit">'+esc(unit(k))+'</span>':'—')+'</strong></div>';
 let s='<div class="dp51-values">'+block(event?actual:T('當日平均','当日平均','Daily average','当日平均','당일 평균'),value)+block(usual,c.mean)+'</div>';
 if(!positive(c.mean)||!positive(value)){
  const daily=event&&positive(c.actual)?T('當日平均 ','当日平均 ','Daily average ','当日平均 ','당일 평균 ')+reading(c.actual)+' · ':'';
  const missing=positive(value)?T('平常紀錄還不夠，暫時無法比較。','平常记录还不够，暂时无法比较。','Not enough past readings to compare.','比較できる記録がまだ足りません。','이전 기록이 부족해 비교할 수 없어요.'):
   T('當日紀錄還不夠，暫時無法比較。','当日记录还不够，暂时无法比较。','Not enough readings on this day to compare.','この日の記録がまだ足りません。','당일 기록이 부족해 비교할 수 없어요.');
  return s+'<p class="dp51-note">'+esc(daily+missing)+'</p>';
 }
 const base=Math.round(c.mean*10),delta=Math.round(value*10)-base;
 if(!base)return s;
 const trend=delta>0?T('比平常高','比平常高','Above usual','普段より高い','평소보다 높음'):
   delta<0?T('比平常低','比平常低','Below usual','普段より低い','평소보다 낮음'):
   T('和平常一樣','和平常一样','Same as usual','普段と同じ','평소와 같음');
 const number=pretty(Math.abs(delta)/10)+' '+unit(k),pct=' ('+pretty(Math.abs(delta)*100/base)+'%)';
 const change=!delta?trend:T(trend+' '+number,trend+' '+number,
  number+(delta>0?' above usual':' below usual'),
  '普段より '+number+(delta>0?' 高い':' 低い'),
  '평소보다 '+number+(delta>0?' 높음':' 낮음'))+pct;
 return s+'<div class="dp51-change">'+esc(change)+'</div><small class="dp51-note">'+esc(contextText(c))+'</small>';
}
// R61. Use the same confirmed, pet-scoped events as the detail banner.
// A chart maximum or an alert for the other vital is never enough.
function explainDailyScore(page,day,k,rows){
 if(!rows.some(e=>e.kind===k))return;
 const box=page.querySelector('.dp1068-detail-score');
 const guide=box?.querySelector('.dp215-guidance');
 if(!guide||guide.dataset.dp215Metric!==k||guide.dataset.range!=='1'||guide.dataset.date!==day||
    !guide.dataset.score||!F(Number(guide.dataset.score)))return;
 const healthy=guide.dataset.risk==='healthy';
 if(healthy){
  // A high day score may coexist with an acute episode. Remove routine
  // reassurance, keeping the numeric score, grade color and event guidance.
  const title=box.querySelector('.dp1068-detail-score-head h2');
  if(title)title.textContent=T('全天評分','全天评分','Daily score','1日のスコア','하루 점수');
  guide.querySelectorAll(':scope > .dp215-reason,:scope > .dp215-advice').forEach(n=>n.remove());
 }
 guide.querySelector(':scope > .dp215-risk-label')?.remove();
 if(guide.querySelector('.dp61-day-event'))return;
 const note=document.createElement('p');
 note.className='dp61-day-event';
 note.textContent=T(
  '分數反映全天狀況，部分時段曾觸發應急提醒。',
  '分数反映全天状况，部分时段曾触发应急提醒。',
  'The score covers the whole day. Changes at specific times triggered alerts.',
  'スコアは1日全体の評価です。この日は一部の時間帯にアラートが出ました。',
  '점수는 하루 전체의 상태를 나타내요. 이날은 일부 시간대에 긴급 알림이 있었어요.');
 guide.prepend(note);
}
function sync(){
 const page=document.querySelector('#app #main-scroll .app-pad');
 if(!page||page.querySelector('.dp-gallery-loading,.dp258-pending')||state.dpExternalPublic)return;
 const l=words[state.lang]||words.en;
 page.querySelectorAll('.dp288-start,.dp288-baseline').forEach(e=>e.remove());
 const clear=()=>{page.querySelectorAll('.dp288-event,.dp46-advice').forEach(el=>el.remove());page.classList.remove('dp46-alert-view');};
 if(!sameView()||page.classList.contains('dp21-period-detail')){clear();return;}
 const day=state.dp90WaveDate,k=state.dp90WaveKind,f=state.dp1059AlertFocus;
 const active=f?.pet===state.dog&&f.date===day&&f.kind===k&&f.minute===state.dp932WaveMinute;
 const rows=dayEvents(day),selected=active?rows.find(e=>e.kind===k&&e.minute===f.minute&&(e.second??null)===(f.second??null)&&e.type===f.type):null;
 const m=active&&positive(f.values?.[k])?eventModel(f,sourceAt(day),root.DeepPetUnifiedDeep?.breedProfile(currentDog())?.respiratoryAttention):null;
 const event=m?{...selected,type:f.type,minute:f.minute,value:f.values[k],kind:k}:null;
 const host=m&&page.querySelector('.dp1065-evidence-card')||page;
 for(const old of page.querySelectorAll('.dp288-event,.dp46-advice'))if(old.parentElement!==host)old.remove();
 put(host,'dp288-event','<h3 class="dp51-title">'+heading(k,event)+'</h3>'+eventTime(day,m)+
  comparison(k,day,event)+pairedReading(k,m)+(m?'<p class="dp288-emergency">'+esc(l.emergency)+'</p>':''));
 const card=host.querySelector(':scope > .dp288-event');
 card.classList.toggle('dp51-neutral',!m);
 const head=page.querySelector(':scope > .dp-independent-head');
 if(head&&head!==page.firstElementChild)page.prepend(head);
 if(host===page&&head&&head.nextElementSibling!==card)head.after(card);
 if(m){
  put(host,'dp46-advice',careSteps(l,m),'beforeend');
  const steps=host.querySelector(':scope > .dp46-advice');
  if(steps&&host===page&&card.nextElementSibling!==steps)card.after(steps);
 }else page.querySelectorAll('.dp46-advice').forEach(el=>el.remove());
 page.classList.toggle('dp46-alert-view',!!m);
 explainDailyScore(page,day,k,rows);
}
const previous=render;
render=function(...a){
 try{selectEvent();}catch(e){console.warn('Event lookup unavailable',e);}
 const v=previous.apply(this,a);
 try{sync();}catch(e){console.error('DeepPet event card',e);}return v;
};

root.addEventListener('click',e=>{const b=e.target.closest?.('[data-dp288="create"]');if(!b||state.dpExternalPublic)return;e.preventDefault();e.stopImmediatePropagation();openModal('pet-add');},true);
try{sync();}catch(e){console.error('DeepPet 288 guidance',e);}
})(typeof window==='undefined'?globalThis:window);
