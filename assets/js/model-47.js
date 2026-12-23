/* R47 — one calendar-day Health Score in Me, with a separate rolling AI age.
 * The age model and its historical evidence are never overwritten. */
(function(root){
'use strict';
const api=root.DP47||(root.DP47={});
const L=(tw,cn,en,ja,ko)=>({zht:tw,zh:cn,en,ja,ko})[state.lang]||en;
const text=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v;};
const attr=(e,k,v)=>{if(e&&e.getAttribute(k)!==v)e.setAttribute(k,v);};
const finite=Number.isFinite;
const label=()=>L('健康評分','健康评分','Health Score','健康スコア','건강 점수');
const unknown=()=>L('資料不足','数据不足','Not enough data','データ不足','데이터 부족');
const ageLabel=()=>L('AI 推算健康年齡','AI 推算健康年龄','AI health age','AI推定健康年齢','AI 추정 건강 나이');
const dayLabel=()=>L('當日','当日','Daily','当日','당일');
const periodLabel=()=>L('近 30 天','近 30 天','Last 30 days','直近30日','최근 30일');
const ageSource=()=>L(
 '依實際年齡和近 30 天的有效紀錄推估。近期變化與連續偏低的紀錄都會影響推算結果。',
 '根据实际年龄和近 30 天的有效记录推算。近期变化和连续偏低的记录都会影响推算结果。',
 'Estimated from actual age and valid records over the last 30 days. Recent changes and repeated low readings affect this estimate.',
 '実年齢と直近30日の有効な記録から推定します。最近の変化や低い値の連続も反映します。',
 '실제 나이와 최근 30일의 유효한 기록으로 추정합니다. 최근 변화와 연속해서 낮게 나온 수치도 반영합니다.');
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
function scope(e,v){
 if(!e)return;
 let small=e.querySelector(':scope > small[data-dp47-scope]');
 if(!small){
  small=document.createElement('small');small.dataset.dp47Scope='1';
  small.style.cssText='display:block;margin:3px 0 2px;font-size:11px;font-weight:500;line-height:1.45';
  e.querySelector(':scope > small')?.after(small);
 }
 text(small,v);
}
function dailyScore(el,r){
 const n=finite(r.score)?r.score:null;
 const name=api.title?.('health')||label(),caption=api.grade?.(n)||unknown();
 text(el.querySelector('.dp48-score-name')||el.querySelector(':scope > small'),name);
 const stamp=el.querySelector('time');
 if(stamp){
  const date=/^\d{4}-\d\d-\d\d$/.test(r.date||'')?r.date:null;
  text(stamp,date||dayLabel());
  if(date)attr(stamp,'datetime',date);else stamp.removeAttribute('datetime');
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
 text(age.querySelector('h4'),L('健康年齡推算依據','健康年龄推算依据','How health age is estimated','健康年齢の推定方法','건강 나이 추정 기준'));
 text(age.querySelector('h4 + p'),ageSource());
 // A late legacy explanation builds an unrelated 30-day score. Keep a
 // brief age-specific caveat and the actual observation count in its place.
 const note=age.querySelector('.dp283-age-reasons');
 if(note&&note.dataset.dp47Lang!==state.lang){
   const m=root.DeepPetAudit925?.model?.();
   const caution=L('健康年齡僅供觀察趨勢，無法預測壽命。','健康年龄仅供观察趋势，无法预测寿命。','Health age is a trend estimate and cannot predict lifespan.','健康年齢は傾向の目安で、寿命を予測するものではありません。','건강 나이는 추세를 참고하는 값으로 수명을 예측할 수 없습니다.');
   const days=finite(m?.days)?String(m.days)+'/30':'';
   const observed=L('有效紀錄','有效记录','Days recorded','有効な日数','유효 일수');
   const p=document.createElement('p');p.textContent=(days?observed+' '+days+' · ':'')+caution;
   note.dataset.dp47Lang=state.lang;
   note.replaceChildren(p);
 }
 text(panels[0]?.querySelector('h3'),L('近 30 天健康評分趨勢','近 30 天健康评分趋势','Health Score over 30 days','直近30日の健康スコア','최근 30일 건강 점수 추세'));
 text(panels[0]?.querySelector('p'),L('每一點都是當天的健康評分。','每一点都是当天的健康评分。','Each point shows that day’s Health Score.','各点はその日の健康スコアです。','각 점은 해당 날짜의 건강 점수입니다.'));
 text(panels[1]?.querySelector('h3'),L('AI 健康年齡趨勢','AI 健康年龄趋势','AI health age trend','AI健康年齢の推移','AI 건강 나이 추세'));
 text(panels[1]?.querySelector('p'),L('每一點反映截至該日的近 30 天趨勢。','每一点反映截至该日的近 30 天趋势。','Each estimate uses the 30 days ending on that date.','各点はその日までの30日間の記録による推定です。','각 점은 해당 날짜까지 30일간의 기록으로 추정한 값입니다.'));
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
 if(area)dailyScore(area,api.health());
 const age=main.querySelector('.dp928-age-metric');
 if(age){
   attr(age,'data-time-scope','30-calendar-days');
   text(age.querySelector(':scope > small'),ageLabel());scope(age,periodLabel());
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
