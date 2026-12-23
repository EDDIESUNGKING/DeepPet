/* DeepPet R47. One health score for the selected pet and calendar date.
   Keep observations, derived scores, long-term age and step fit separate. */
(function(root){
'use strict';
const api=root.DP47=root.DP47||{};
const lang=()=>typeof state==='object'?state.lang:'zht';
const L=(tw,cn,en,ja,ko)=>({zht:tw,zh:cn,en,ja,ko})[lang()]||en;
const valid=n=>Number.isFinite(n)&&n>=0&&n<=100;
const slot=n=>!valid(n)?4:n>=90?0:n>=80?1:n>=60?2:3;
const color=n=>['#24a56c','#2f6fe4','#e68714','#ff0000','#78869b'][slot(n)];
const grade=n=>L(['健康','輕風險','中風險','高風險','資料不足'],['健康','轻风险','中风险','高风险','数据不足'],['Healthy','Mild','Moderate','High','No score'],['良好','軽度リスク','中リスク','高リスク','データ不足'],['건강','낮은 위험','중간 위험','높은 위험','자료 부족'])[slot(n)];
const title=k=>({
 health:L('健康狀態','健康状态','Health Status','健康状態','건강 상태'),
 sleep:L('睡眠情況','睡眠情况','Sleep','睡眠状態','수면 상태'),
 steps:L('步數','步数','Steps','歩数','걸음 수'),
 heart:L('心跳情況','心跳情况','Heart rate','心拍','심박수'),
 breath:L('呼吸情況','呼吸情况','Breathing','呼吸','호흡'),
 energy:L('精力情況','精力情况','Energy','活力','활력'),
 recovery:L('恢復情況','恢复情况','Recovery','回復','회복'),
 calm:L('休息時的表現','休息时的表现','Resting patterns','休息時の様子','휴식 중 상태'),
 beats:L('心跳變化與節奏','心跳变化与节奏','Heart rate & rhythm','心拍の変化とリズム','심박 변화와 리듬'),
 stable:L('心跳規律度','心跳规律度','Beat regularity','心拍の規則性','심박 규칙성'),
 quiet:L('安靜休息品質','安静休息质量','Quiet rest quality','安静時の休息の質','휴식의 질'),
 hrv:'HRV'
})[k];
const html=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dots=Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;return '<circle cx="'+(50+46.5*Math.sin(a)).toFixed(2)+'" cy="'+(50-46.5*Math.cos(a)).toFixed(2)+'" r="2.33"/>';});
const rings=new Map();
function meter(value){
 const n=valid(value)?Math.round(value):null;
 if(rings.has(n))return rings.get(n);
 const q=Math.round((n||0)*.48),paint=color(n);
 const s='<span class="r47-meter" data-value="'+(n??'')+'" style="--r47-ink:'+paint+'"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g fill="'+paint+'">'+dots.slice(0,q).join('')+'</g><g fill="'+(n==null?'#dde3ec':paint)+'" fill-opacity="'+(n==null?'1':'.19')+'">'+dots.slice(q).join('')+'</g></svg><span class="r47-center"><strong>'+(n??'—')+'</strong><small>/100</small></span></span>';
 rings.set(n,s);return s
}
const empty=()=>({score:null,date:null,parts:{}});
function today(withReadings=false){
 if(state.dpExternalPublic||state.emptyPreview||typeof api.health!=='function')return empty();
 const m=api.health(undefined,undefined,withReadings);
 return m&&m.parts?m:empty()
}
function stepInfo(){
 if(state.dpExternalPublic||state.emptyPreview||typeof api.steps!=='function')return {};
 return api.steps()||{}
}
function tile(k,n,action,detail=false,meta='',label=''){
 const text=label||grade(n);
 return '<button type="button" class="r47-tile" data-r47="'+k+'" '+action+' style="--r47-ink:'+color(n)+'"><span class="r47-name">'+title(k)+(k==='calm'||k==='beats'?chevron:'')+'</span>'+meter(n)+'<span class="r47-status">'+html(text)+'</span>'+meta+'</button>';
}
const shortSteps=n=>n.toLocaleString(({zht:'zh-TW',zh:'zh-CN',ja:'ja-JP',en:'en-US',ko:'ko-KR'})[lang()]||'en-US')+L(' 步',' 步',' steps',' 歩','걸음');
const fit=d=>d.label||fitDefault(d);
const fitDefault=d=>d.direction==='low'?L('低於參考','低于参考','Below range','目安未満','범위 미만'):d.direction==='high'?L('高於參考','高于参考','Above range','目安超過','범위 초과'):d.direction==='within'?L('範圍內','范围内','In range','目安内','범위 내'):d.reason==='partial'?L('記錄中','记录中','Recording','記録中','기록 중'):grade(null);
const keyFor=(m,s)=>[state.dog,!!state.emptyPreview,lang(),m.date,m.score,m.parts.sleep,s.count,s.score,s.direction,s.reason].join('|');
function tiles(m,s){
 const count=Number.isSafeInteger(s.count)&&s.count>=0;
 const tag=count?'<span class="r47-count">'+shortSteps(s.count)+'</span>':'';
 return tile('health',m.score,'data-action="show-summary" aria-haspopup="dialog"')+
  tile('sleep',m.parts.sleep,'data-action="summary-category" data-index="1"')+
  tile('steps',s.score,'data-dp326-steps="1" aria-haspopup="dialog"',false,tag,fit(s))
}
function grid(){
 const m=today(),s=stepInfo();
 return '<div class="r47-grid" data-l47="'+lang()+'" data-key47="'+html(keyFor(m,s))+'">'+tiles(m,s)+'</div>'
}
function syncHome(){
 const e=document.querySelector('#main-scroll .home-page-v30 .summary-card .r47-grid');if(!e)return;
 const m=today(),s=stepInfo(),key=keyFor(m,s);
 if(e.dataset.key47!==key){
  const a=e.contains(document.activeElement)&&document.activeElement.dataset.r47;
  e.dataset.l47=lang();e.innerHTML=tiles(m,s);e.dataset.key47=key;
  if(a)e.querySelector('[data-r47="'+a+'"]')?.focus({preventScroll:true})
 }
}
// Both disclosures live inside the original score dialog. Each actual
// destination has its own button, including the two routes into the HRV card.
const groups={calm:['quiet','heart','breath','hrv'],beats:['hrv','stable']};
const route=(k,i)=>'data-action="summary-category" data-index="'+i+'" data-dp51-target="'+k+'"';
const disclosure=(k,i)=>'id="dp53-'+k+'" data-action="dp53-expand" data-index="'+i+'" aria-controls="dp53-'+k+'-rows" aria-expanded="false"';
const chevron='<svg aria-hidden="true" class="dp53-arrow" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="m7.5 5 5 5-5 5"/></svg>';
const icons={
 heart:'M20 6c-2-2-5-2-8 1C9 4 6 4 4 6c-4 4 0 9 8 15 8-6 12-11 8-15ZM4 12h5l2-3 2 6 2-3h5',
 breath:'M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M4 16h10a3 3 0 1 1-3 3',
 hrv:'M2 12h4l3-8 4 16 3-10 2 2h4',
 stable:'M2 12h3l2-6 3 12 2-6h2l2-6 3 12 2-6h1',
 quiet:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14ZM17 3v6m-3-3h6'
};
function elapsedMinutes(n){
 if(!Number.isFinite(n)||n<0)return '';
 const t=Math.round(n),h=Math.floor(t/60),m=t%60;
 const hours=h?h+L(' 小時',' 小时',' h','時間','시간'):'';
 const mins=m||!h?m+L(' 分鐘',' 分钟',' min','分','분'):'';
 return [hours,mins].filter(Boolean).join(L(' ',' ',' ','',' '));
}
function quietCaption(n){
 const t=elapsedMinutes(n);
 return t?L('安靜休息 '+t,'安静休息 '+t,'Quiet rest · '+t,'安静時間 '+t,'휴식 '+t):'';
}
function readingText(k,o){
 const fmt=n=>String(Math.round(n*10)/10);
 const unit=L(' 次/分',' 次/分',k==='heart'?' bpm':' breaths/min',' 回/分','회/분');
 const typical=L('當天常見值約 ','当天常见值约 ','Typical today · ','この日の目安は約 ','이날 약 ');
 switch(k){
 case 'heart':return o.bpm!=null?typical+fmt(o.bpm)+unit:'';
 case 'breath':return o.rate!=null?typical+fmt(o.rate)+unit:'';
 case 'quiet':return quietCaption(o.quiet);
 case 'hrv':return [o.rmssd!=null?'RMSSD '+fmt(o.rmssd)+' ms':'',o.sdnn!=null?'SDNN '+fmt(o.sdnn)+' ms':''].filter(Boolean).join(' · ');
 case 'stable':{
  const t=elapsedMinutes(o.duration),n=o.intervalCount;
  if(!t)return '';
  if(!Number.isSafeInteger(n)||n<=0)return L('觀察了 '+t+' 的心跳','观察了 '+t+' 的心跳','Heartbeat recording · '+t,t+'の心拍記録',t+'의 심박 기록');
  return L(t+'內分析了 '+n+' 段心跳間隔',t+'内分析了 '+n+' 段心跳间隔',
   n+' intervals between beats over '+t,t+'の心拍間隔を'+n+'件分析',t+' 동안 심박 간격 '+n+'개 분석');
 }
 }
 return '';
}
function panel(group,m){
 const rows=groups[group].map(k=>{
  const n=m.measures?.[k],known=valid(n);
  const link=known?route(k,k==='quiet'?2:0):'disabled';
  const name=k==='hrv'?L('心跳間隔變化（HRV）','心跳间隔变化（HRV）','Heart rate variability (HRV)','心拍間隔の変化（HRV）','심박 간격 변화(HRV)'):title(k);
  const info=known?(readingText(k,m.observations||{})||L('查看紀錄','查看记录','View record','記録を見る','기록 보기')):'';
  const text=k==='hrv'?html(info).split(' · ').map(x=>'<span class="dp53-measure">'+x+'</span>').join(''):html(info);
  const score='<span class="dp55-score" style="--r47-ink:'+color(n)+'">'+meter(n)+'<span class="r47-status">'+grade(n)+'</span></span>';
  return '<button type="button" class="dp53-row" data-r47="'+group+'-'+k+'" '+link+'>'+
   '<svg aria-hidden="true" class="dp53-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'+
   '<span class="dp53-copy"><span class="dp53-metric">'+html(name)+'</span><span class="dp53-value">'+text+'</span></span>'+score+(known?chevron:'')+'</button>';
 }).join('');
 return '<div class="dp53-panel" role="group" aria-labelledby="dp53-'+group+'" id="dp53-'+group+'-rows" hidden>'+rows+'</div>';
}
function setGroup(content,key){
 if(!content)return;
 for(const k of Object.keys(groups)){
  const active=k===key;
  content.querySelector('#dp53-'+k)?.setAttribute('aria-expanded',String(active));
  const box=content.querySelector('#dp53-'+k+'-rows');
  if(box)box.hidden=!active;
 }
 content.dataset.expanded53=Object.hasOwn(groups,key)?key:'';
}
function toggleGroup(button){
 const c=button.closest('#overlay-root .r47-content'),key=button.dataset.r47;
 if(!c||!Object.hasOwn(groups,key))return;
 const sheet=c.closest('.modal-sheet'),opening=c.dataset.expanded53!==key;
 setGroup(c,opening?key:'');
 if(!sheet||!opening)return;
 // Keep the choice and the resulting rows in view. Do not move the page beneath.
 const list=c.querySelector('#dp53-'+key+'-rows'), bounds=sheet.getBoundingClientRect();
 const delta=list.getBoundingClientRect().bottom-bounds.bottom+18;
 const head=sheet.querySelector('.modal-head')?.offsetHeight||0;
 const room=c.querySelector('.r47-more').getBoundingClientRect().top-bounds.top-head-16;
 if(delta>0){
  const total=c.querySelector('.r47-total').getBoundingClientRect();
  const headEnd=bounds.top+head+15;
  const needed=total.top-delta<headEnd?Math.max(delta,total.bottom-headEnd+6):delta;
  sheet.scrollTop+=Math.min(needed,Math.max(room,delta-list.offsetHeight+64,0));
 }
}
function sheetState(sheet){
 const c=sheet?.querySelector('.r47-content');
 if(!c)return null;
 return {expanded:c.dataset.expanded53||'',open:!!c.querySelector('.r47-how:not([hidden])'),
  key:c.contains(document.activeElement)?document.activeElement.dataset.r47:null,
  y:sheet.scrollTop,day:c.dataset.day53,pet:c.dataset.pet53};
}
function restoreSheet(sheet,saved){
 const c=sheet?.querySelector('.r47-content');
 if(!c||!saved||saved.pet!==c.dataset.pet53||saved.day!==c.dataset.day53)return;
 setGroup(c,saved.expanded);
 setWhy(c,saved.open);
 const row=Array.from(c.querySelectorAll('button[data-r47]')).find(b=>b.dataset.r47===saved.key);
 const trigger=c.querySelector('.r47-more button[aria-expanded="true"]');
 (row&&!row.disabled?row:trigger)?.focus({preventScroll:true});
 sheet.scrollTop=saved.y;
}

function setWhy(c,open){
 const note=c.querySelector('.r47-how'),trigger=c.querySelector('[data-r47="total"]');
 if(!note||!trigger)return;
 note.hidden=!open;
 trigger.setAttribute('aria-expanded',String(open));
}
function summaryHTML(){
 const m=today(true),values=m.measures||{};
 const main=api.primaryKeys;
 const primaryFocus=main.filter(k=>valid(values[k])&&values[k]<80).sort((a,b)=>values[a]-values[b])[0];
 const extraFocus=['calm','hrv','stable'].filter(k=>valid(values[k])&&values[k]<80).sort((a,b)=>values[a]-values[b])[0];
 const first=primaryFocus||extraFocus;
 const note=first?L('優先關注','优先关注','Check first','まず確認','먼저 확인')+' · '+title(first)+' '+values[first]:
  valid(m.score)?'':L('紀錄足夠後會自動顯示分數。','记录足够后会自动显示分数。','The score appears when enough readings are available.','記録が集まると自動で表示します。','기록이 충분히 쌓이면 점수가 표시돼요.');
 const action={heart:0,breath:0,sleep:1,energy:2,recovery:2};
 const rests=L('心跳和呼吸平穩嗎？','心跳和呼吸平稳吗？','How steady was rest?','休息中の心拍と呼吸は？','쉴 때 심박과 호흡은 어땠나요?');
 const beats=L('心跳間隔有規律嗎？','心跳间隔有规律吗？','How regular were the beats?','心拍のリズムは？','심장 박동은 규칙적이었나요?');
 const hint=x=>'<span class="r48-question">'+html(x)+'</span>';
 const restCard=tile('calm',values.calm,disclosure('calm',2),true,hint(rests));
 const beatCard=tile('beats',values.beats,disclosure('beats',0),true,hint(beats));
 const why=L('哪些因素影響健康狀態？','哪些因素影响健康状态？','What affects this score?','健康状態は何で決まる？','건강 상태는 어떻게 정해지나요?');
 const desc=L(
 '一起看看心跳、呼吸、睡眠、精力和恢復。想知道牠休息時的情況，可以展開上方兩張卡片查看當天的紀錄。',
 '一起看看心跳、呼吸、睡眠、精力和恢复。想知道它休息时的情况，可以展开上方两张卡片查看当天的记录。',
 'Check heart rate, breathing, sleep, energy and recovery. Open either card above to see the day’s readings.',
 '心拍、呼吸、睡眠、活力、回復を見ます。上のカードを開くと、その日の記録を確認できます。',
 '심박, 호흡, 수면, 활력, 회복을 함께 살펴봐요. 위 카드를 열면 그날의 기록을 볼 수 있어요.');
 const missing=(m.missing||[]).map(k=>title(k)).join(L('、','、',', ','、',', '));
 const waiting=missing&&!valid(m.score)?L(
  '還缺少足夠的'+missing+'紀錄。五項都齊全後才會顯示總分。',
  '还缺少足够的'+missing+'记录。五项都齐全后才会显示总分。',
  'More data needed for '+missing+'. The total appears when all five readings are available.',
  missing+'の記録が不足しています。5項目がそろうと総合点が表示されます。',
  missing+' 기록이 부족해요. 다섯 항목이 모두 모이면 총점이 표시돼요.'):'';

 return '<div class="summary-detail-v44"><div class="r47-content" data-pet53="'+html(state.dog)+'" data-day53="'+html(m.date)+'" data-l48="'+lang()+'">'+
 '<div class="r47-total" style="--r47-ink:'+color(m.score)+'"><button type="button" class="dp55-total" data-r47="total" aria-label="'+html(title('health')+' '+(m.score??'—')+' / 100 · '+why)+'" aria-controls="dp55-why" aria-expanded="false">'+meter(m.score)+'</button>'+
 '<div class="r48-description"><b class="r47-status">'+grade(m.score)+'</b><time>'+html(root.DP54Date.display(m.date)||'')+'</time>'+(note?'<p class="r47-focus"'+(first?' style="color:'+color(values[first])+'"':'')+'>'+html(note)+'</p>':'')+'</div></div>'+
 '<div class="r47-how" id="dp55-why" hidden><strong>'+why+'</strong><p>'+desc+'</p>'+(waiting?'<p>'+html(waiting)+'</p>':'')+'</div>'+
 '<h3 class="r48-primary">'+L('主要指標','主要指标','Key indicators','主な指標','주요 지표')+'</h3>'+
 '<div class="r47-grid r47-sub" data-l47="'+lang()+'">'+main.map(k=>tile(k,values[k],route(k,action[k]),true)).join('')+'</div>'+
 '<h3>'+L('進一步了解','进一步了解','A closer look','詳しく見る','자세히 보기')+'</h3>'+
 '<div class="r47-grid r47-more" data-l47="'+lang()+'">'+restCard+beatCard+'</div>'+panel('calm',m)+panel('beats',m)+
 '</div></div>';
}

function openHealth(){
 if(state.dpExternalPublic||state.modal||root.DeepPetPrivacy375?.restricted?.())return;
 if((state.tab==='home'&&!state.detail)||(state.tab==='me'&&(!state.detail||state.detail==='age-detail'||state.detail==='dp931-wellness-empty')))openModal('show-summary')
}
Object.assign(api,{meter,color,grade,title,grid,syncHome,summaryHTML,openHealth,quietCaption,readingText,sheetState,restoreSheet,toggleGroup});
let scheduled=false;
function refresh(){
 scheduled=false;
 if(root.__dpBooting||typeof state!=='object'||!document.getElementById('app')||state.dpExternalPublic)return;
 if(state.tab==='home'&&!state.detail)syncHome();
 if(state.tab==='me'||state.detail==='age-detail'||document.querySelector('.dp928-model-card'))api.modelRefresh?.();
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(refresh)}
api.schedule=schedule;root.addEventListener('dp47-steps',schedule);
function watch(){
 const app=document.getElementById('app');if(!app)return;
 const observer=new MutationObserver(changes=>{
  if(typeof state!=='object'||(state.tab!=='home'&&state.tab!=='me'&&state.detail!=='age-detail'))return;
  if(changes.some(c=>c.target===app||c.target.id==='main-scroll'||(c.target.nodeType===1&&c.target.closest('.dp928-model-card,.dp928-model-detail,.dp928-detail-panel,.dp931-empty-me,.summary-card,.dp935-model-empty,.dp931-model-empty'))))schedule()
 });
 observer.observe(app,{childList:true,subtree:true});schedule()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
document.addEventListener('click',e=>{
 const top=e.target.closest?.('#overlay-root .r47-content button[data-r47=total]');
 if(top){e.preventDefault();e.stopImmediatePropagation();setWhy(top.closest('.r47-content'),top.getAttribute('aria-expanded')!=='true');return}
 const b=e.target.closest?.('button[data-r47=steps]');
 if(!b||state.tab!=='home'||state.detail||state.dpExternalPublic)return;
 e.preventDefault();e.stopImmediatePropagation();root.DeepPetStepsView326?.open(b)
},true);
})(window);
