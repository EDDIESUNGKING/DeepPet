/* R47 | Step-pattern fit, kept independent from the daily health score.
 * A product demonstration, not a veterinary prescription or a clinical risk
 * index. The literature models activity minutes, not an ideal number of
 * steps for each dog. Device calibration, the 6k scale, size exponents,
 * blend and score curve below are provisional engineering choices.
 * Context on age and breed size: doi:10.3389/fvets.2025.1572794
 * Size-dependent counting error: PMID 15989183. */
(function(root){
'use strict';
const app=root.DP47=root.DP47||{};
const F=Number.isFinite, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const words={
 within:['範圍內','范围内','In range','目安内','범위 내'],
 low:['低於參考','低于参考','Below range','目安未満','범위 미만'],
 high:['高於參考','高于参考','Above range','目安超過','범위 초과'],
 missing:['暫無紀錄','暂无记录','No data','記録なし','기록 없음'],
 partial:['累計中','累计中','In progress','集計中','집계 중'],
 incomplete:['紀錄不全','记录不全','Incomplete','記録不足','기록 부족'],
 unavailable:['無法評分','无法评分','Unavailable','算出不可','산출 불가'],
 profile:['資料不足','资料不足','Add details','情報不足','정보 부족'],
 history:['累積中','积累中','Learning','記録中','수집 중'],
 growth:['成長中','成长中','Growing','成長期','성장기'],
 hold:['暫不評分','暂不评分','Paused','算出保留','평가 보류'],
 years:[' 歲',' 岁',' yr',' 歳','세'],
 reference:['每日步數參考','每日步数参考','Daily step guide','1日の歩数の目安','하루 걸음 수 참고 범위'],
 personal:['平日步數範圍','平日步数范围','Usual daily range','普段の歩数の範囲','평소 걸음 수 범위'],
 center:['參考中心','参考中心','Midpoint','範囲の中心','범위 중심값'],
 unit:[' 步',' 步',' steps',' 歩','걸음'],
 score:['步數評分','步数评分','Step score','歩数スコア','걸음 수 점수'],
 explain:['依品種體型、年齡和體重估算。','按品种体型、年龄和体重估算。','Estimated from breed size, age and weight.','犬種ごとの体格、年齢、体重から推定します。','견종별 체격, 나이와 몸무게로 추정해요.'],
 blend:['依品種體型、年齡和體重估算，再以近期完整紀錄調整。','按品种体型、年龄和体重估算，再用近期完整记录调整。','Estimated from breed size, age and weight, then adjusted using recent full days.','犬種ごとの体格、年齢、体重から推定し、最近の終日記録で調整します。','견종별 체격, 나이와 몸무게로 추정한 뒤 최근 하루 전체 기록으로 조정해요.'],
 own:['依牠最近的完整步數紀錄估算。','按它最近的完整步数记录估算。','Based on this pet’s recent full days.','この子の最近の終日記録から推定します。','이 반려동물의 최근 하루 전체 기록으로 추정해요.'],
 how:['越接近範圍中間，分數越高。步數偏少或偏多都會降分。','越接近范围中间，分数越高。步数偏少或偏多都会降分。','Scores peak at the middle of the range and fall for both fewer and more steps.','範囲の中央に近いほど高得点です。歩数が少なくても多くても下がります。','범위의 중앙에 가까울수록 점수가 높고, 적거나 많을수록 낮아져요.'],
 limit:['這是初步估算，尚未經臨床驗證。請勿為了分數額外增加運動量。','这是初步估算，尚未经过临床验证。请勿为了分数额外增加运动量。','This estimate has not been clinically validated. Avoid adding exercise just to raise the score.','臨床検証前の目安です。点数のために運動を増やさないでください。','임상 검증 전인 참고치예요. 점수를 높이기 위해 운동량을 늘리지 마세요.'],
 noData:['這一天還沒有步數紀錄。','这一天还没有步数记录。','No steps recorded for this date.','この日の歩数記録はまだありません。','이 날짜에 걸음 수 기록이 없어요.'],
 accumulating:['目前只顯示累計步數。全天佩戴紀錄確認後才會評分。','目前只显示累计步数。全天佩戴记录确认后才会评分。','Showing steps so far. Scoring waits for a verified full day of wear.','現在の累計歩数です。終日の装着を確認してから採点します。','지금까지의 걸음 수예요. 하루 종일 착용한 기록이 확인되면 점수가 표시돼요.'],
 incompleteDay:['無法確認全天佩戴，這一天不評分。','无法确认全天佩戴，这一天不评分。','A full day of wear could not be verified. This day has no score.','終日の装着を確認できないため、この日は採点しません。','하루 종일 착용했는지 확인할 수 없어 점수가 없어요.'],
 noProfile:['請先填寫寵物的品種、年齡和體重。','请先填写宠物的品种、年龄和体重。','Check the breed, age and weight in the profile.','品種、年齢、体重をプロフィールでご確認ください。','프로필의 품종, 나이, 몸무게를 확인해 주세요.'],
 building:['此寵物以自己的紀錄為基準。近 28 天需有 14 個完整日，其中近 7 天至少 3 日。','此宠物以自己的记录为基准。近 28 天需有 14 个完整日，其中近 7 天至少 3 日。','This pet needs a personal baseline. It takes 14 full days in the previous 28, including 3 in the last 7.','この子自身の記録を使います。過去28日間に14日分、そのうち直近7日間に3日分の終日記録が必要です。','이 반려동물의 기록이 기준이에요. 지난 28일 중 14일, 그중 최근 7일 중 3일의 하루 전체 기록이 필요해요.'],
 young:['成長期暫不使用成犬或成貓的步數評分。','成长期暂不使用成犬或成猫的步数评分。','Adult step scoring is paused during growth.','成長期には成犬・成猫向けの歩数評価は行いません。','성장기에는 성견·성묘 기준을 적용하지 않아요.'],
 paused:['目前的情況不適用一般步數評分。','目前的情况不适用一般步数评分。','The standard step score does not apply right now.','現在は通常の歩数スコアの対象外です。','지금은 일반 걸음 수 점수를 적용하지 않아요.']
};
const language=()=>typeof state==='undefined'?'en':state.lang;
const word=k=>words[k]?.[({zht:0,zh:1,en:2,ja:3,ko:4})[language()]??2]||'';
const fmt=n=>n.toLocaleString(({zht:'zh-TW',zh:'zh-CN',ja:'ja-JP',ko:'ko-KR'})[language()]||'en-US');
const fmtAge=n=>String(Math.round(n*10)/10);
const number=x=>typeof x==='string'&&/^\d+(?:\.\d+)?$/.test(x.trim())?Number(x):x;
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const median=xs=>{const a=xs.slice().sort((a,b)=>a-b),m=a.length>>1;return a.length?(a.length%2?a[m]:(a[m-1]+a[m])/2):null;};
function shapeMass(shape,p){
 if(!shape?.id||shape.mode!=='adult'||shape.sizeRule==='gap')return null;
 // Without a sex entry, use the midpoint of both published adult-size
 // references solely as an estimate of frame size. Never classify weight.
 const refs=shape.weight.ref?[shape.weight.ref]:shape.weight.choices;
 const masses=refs.map(x=>x.range).filter(pair=>pair?.length===2&&pair.every(x=>F(x)&&x>0)).map(([a,b])=>(a+b)/2);
 if(masses.length)return median(masses);
 const prior=root.DeepPetUnifiedDeep?.breedProfile?.(p)?.adultMassPrior;
 return F(prior)&&prior>0?prior:null;
}
function reference(p,history){
 const age=number(p.age??p.ageYears),kg=number(p.weight??p.weightKg);
 if(p.beforeBirth||!['dog','cat'].includes(p.species))return {reason:'unavailable'};
 if(p.pregnant||p.isPregnant||p.lactating||p.isLactating||p.exerciseRestricted||p.activityRestricted||p.postSurgery)return {reason:'hold'};
 if(!F(age)||age<0||age>35)return {reason:'profile'};
 if(age<(p.species==='dog'?2:1))return {reason:'growth'};
 if(!F(kg)||kg<.1||kg>200)return {reason:'profile'};
 const shape=p.species==='dog'?root.DeepPetShape45?.evaluate?.({...p,age,weight:kg}):null;
 const mass=shapeMass(shape,p);
 const u=root.DeepPetUnifiedDeep;
 let base=null;
 if(mass&&u?.group){
  const neutral=u.group({species:'dog',age:6,weight:20}).activityTarget;
  const activity=u.group({...p,age,weight:kg,adultWeightKg:mass}).activityTarget;
  const size=clamp((20/mass)**.08,.89,1.11),weight=clamp((20/kg)**.055,.90,1.11);
  if(F(activity)&&activity>0&&neutral>0)base=6000*(activity/neutral)*size*weight;
 }
 const own=history.days>=14&&history.recent>=3?history.center:null;
 let target,mode;
 if(F(own)&&own>0){
  if(base){target=.8*own+.2*clamp(base,.75*own,1.25*own);mode='blend';}
  else {target=own;mode='own';}
 }else if(base){target=base;mode='explain';}
 else return {reason:'history'};
 target=target>=1000?Math.round(target/50)*50:Math.max(1,Math.round(target));
 const radius=Math.floor(target/5);
 return {target,low:target-radius,high:target+radius,age,kg,mode,historyDays:history.days};
}
function score(n,ref){
 const distance=Math.abs(n-ref.target)/ref.target;
 const points=distance<=.20?100-50*distance:90-112.5*(distance-.20);
 return {score:clamp(Math.floor(points+1e-8),0,100),direction:n<ref.low?'low':n>ref.high?'high':'within'};
}
function recent(d,view,S){
 const a=[];let recent=0;
 for(let i=1;i<=28;i++){
  const r=view.snapshot(S.shift(d,-i));
  if(!r?.complete||!valid(r.total))continue;
  a.push(r.total);if(i<=7)recent++;
 }
 return {days:a.length,recent,center:median(a)};
}
function stepPresetDate(){
 const V=root.DeepPetStepsView326,S=root.DeepPetSteps326;
 if(!V||!S||typeof state==='undefined'||state.dpExternalPublic||state.emptyPreview)return null;
 if(!V.previewAllowed?.()){
  // For other virtual demo pets the score date follows the displayed
  // fixture date, but this never manufactures a step count or a ledger row.
  if(!root.DeepPetPresentationMode299?.eligible?.()||!/^DP-VIRTUAL-/.test(state.connectedId||'')||V.snapshot().latest!==null)return null;
 }
 const displayed=typeof iso==='function'&&typeof localDate==='function'?iso(localDate()):null;
 return S.validDay(displayed)?displayed:null;
}
function steps(ctx){
 const V=root.DeepPetStepsView326,S=root.DeepPetSteps326;
 const empty={count:null,score:null,target:null,low:null,high:null,date:null,reason:'unavailable',direction:null,label:word('unavailable')};
 if(!V||!S||typeof state==='undefined'||state.dpExternalPublic||state.emptyPreview||root.DeepPetPrivacy375?.restricted?.()||typeof allPets!=='function'||typeof selectedBlank==='function'&&selectedBlank())return empty;
 const index=state.dog,pet=allPets()[index];if(!pet)return empty;
 const preset=ctx?ctx.presetDay:stepPresetDate(),day=ctx?.date??preset??V.current();
 if(!S.validDay(day)||day>(preset||V.current()))return empty;
 const demo=!!preset&&day===preset&&V.previewAllowed()&&day===stepPresetDate();
 const record=preset?null:V.snapshot(day);
 const count=demo?4826:valid(record?.total)?record.total:null;
 if(ctx&&ctx.count!==count)return empty;
 const profile={...pet,...state.petOverrides?.[index]};
 const p=root.DeepPetUnifiedDeep?.profileAtDate?.(profile,day)||profile;
 const history=(!preset&&state.connectedId)?recent(day,V,S):{days:0,recent:0,center:null};
 const ref=reference(p,history);
 let reason=ref.reason||'ready';
 if(count===null)reason='missing';
 else if(!demo&&!record?.complete)reason=day===V.current()?'partial':'incomplete';
 const result=reason==='ready'?score(count,ref):{};
 let breed=typeof p.breed==='string'?p.breed:p.breed?.[language()]||p.breed?.en||'';
 if(language()==='ja'&&typeof document!=='undefined'&&root.DeepPetLocale270?.clean){
  const node=document.createElement('span');node.className='dp367-breed';
  breed=root.DeepPetLocale270.clean(breed,'text',node);
 }
 return {...empty,...ref,...result,date:day,breed,count,demo,reason,referenceReason:ref.reason,label:word(result.direction||reason)};
}
function ring(n,ink){
 let dots='';
 for(let i=0;i<48;i++){const a=Math.PI*i/24;dots+='<circle cx="'+(50+46*Math.sin(a)).toFixed(2)+'" cy="'+(50-46*Math.cos(a)).toFixed(2)+'" r="2.25" fill="'+(i<Math.round(48*n/100)?ink:'#dfe4ec')+'"/>';}
 return '<span class="dp47-fit-ring" role="img" aria-label="'+word('score')+' '+n+'/100"><svg viewBox="0 0 100 100" aria-hidden="true">'+dots+'</svg><b>'+n+'</b><small>/100</small></span>';
}
function stepsHTML(ctx){
 const r=steps(ctx);
 if(r.reason==='unavailable')return '';
 const ink=F(r.score)?app.color(r.score):'#536582';
 const badge=F(r.score)?'<div class="dp47-fit" style="color:'+ink+'">'+ring(r.score,ink)+'<span>'+esc(r.label)+'</span></div>':'';
 const explanation={partial:'accumulating',missing:'noData',incomplete:'incompleteDay',history:'building',growth:'young',profile:'noProfile',hold:'paused'};
 const hint=word(explanation[r.reason]);
 const source=word(explanation[r.referenceReason]);
 const personal=r.mode==='own';
 const fields=personal?'':[r.breed,fmtAge(r.age)+word('years'),fmtAge(r.kg)+' kg'].filter(Boolean).map(esc).join(' · ');
 const guide=r.target?'<div class="dp47-reference"><span>'+word(personal?'personal':'reference')+'</span><b>'+fmt(r.low)+'–'+fmt(r.high)+word('unit')+'</b></div>'+
 (fields?'<div class="dp47-profile">'+fields+'</div>':'')+
 '<p class="dp47-center">'+word('center')+' · '+fmt(r.target)+word('unit')+'</p><p>'+word(r.mode)+(['en','ko'].includes(language())?' ':'')+word('how')+'</p><small>'+word('limit')+'</small>':'';
 return badge+'<div class="dp47-steps-copy" data-dp47-state="'+r.reason+'">'+(hint?'<p class="dp47-hint">'+hint+'</p>':'')+(source&&source!==hint?'<p>'+source+'</p>':'')+guide+'</div>';
}
Object.assign(app,{stepPresetDate,steps,stepsHTML});
})(typeof window==='undefined'?globalThis:window);
