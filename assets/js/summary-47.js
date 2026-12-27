/* DeepPet R47. One health score for the selected pet and calendar date.
   Keep observations, derived scores, long-term age and step fit separate. */
(function(root){
'use strict';
const api=root.DP47=root.DP47||{};
const lang=()=>typeof state==='object'?state.lang:'zht';
const L=(tw,cn,en,ja,ko)=>({zht:tw,zh:cn,en,ja,ko})[lang()]||en;
const valid=n=>Number.isFinite(n)&&n>=0&&n<=100;
const slot=n=>{if(!valid(n))return 4;const v=Math.round(n);return v>=90?0:v>=80?1:v>=60?2:3;};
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
 hrv:'HRV'
})[k];
const html=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dots=Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;return '<circle cx="'+(50+46.5*Math.sin(a)).toFixed(2)+'" cy="'+(50-46.5*Math.cos(a)).toFixed(2)+'" r="2.33"/>';});
const rings=new Map();
function meter(value){
 const n=valid(value)?Math.round(value):null;
 if(rings.has(n))return rings.get(n);
 const q=Math.round((n||0)*.48),paint=color(n);
 const s='<span class="r47-meter" data-value="'+(n??'')+'" style="--r47-ink:'+paint+'"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g fill="'+paint+'">'+dots.slice(0,q).join('')+'</g><g fill="'+(n==null?'#dde3ec':paint)+'" fill-opacity="'+(n==null?'1':'.19')+'">'+dots.slice(q).join('')+'</g></svg><span class="r47-center"><strong>'+(n??'N/A')+'</strong>'+(n===null?'':'<small>/100</small>')+'</span></span>';
 rings.set(n,s);return s
}
const empty=()=>({score:null,date:state.emptyPreview&&!state.dpExternalPublic?iso(localDate()):null,parts:{},measures:{}});
function today(withReadings=false){
 if(state.dpExternalPublic||state.emptyPreview||typeof api.health!=='function')return empty();
 const m=api.health(undefined,undefined,withReadings);
 return m&&m.parts?m:empty()
}
function stepInfo(){
 if(state.dpExternalPublic||state.emptyPreview||typeof api.steps!=='function')return {};
 return api.steps()||{}
}
function tile(k,n,action,label=''){
 const text=label||grade(n);
 return '<button type="button" class="r47-tile" data-r47="'+k+'" '+action+' style="--r47-ink:'+color(n)+'"><span class="r47-name">'+title(k)+'</span>'+meter(n)+'<span class="r47-status">'+html(text)+'</span></button>';
}
const shortSteps=n=>n.toLocaleString(({zht:'zh-TW',zh:'zh-CN',ja:'ja-JP',en:'en-US',ko:'ko-KR'})[lang()]||'en-US')+L(' 步',' 步',n===1?' step':' steps',' 歩','걸음');
const keyFor=(m,s)=>[state.dog,!!state.emptyPreview,lang(),m.date,m.score,m.parts.sleep,s.count,s.score].join('|');
function tiles(m,s){
 const count=Number.isSafeInteger(s.count)&&s.count>=0;
 const steps=count?shortSteps(s.count):L('尚無紀錄','暂无记录','No data','記録なし','기록 없음');
 return tile('health',m.score,'data-action="show-summary" aria-haspopup="dialog"')+
  tile('sleep',m.parts.sleep,'data-action="summary-category" data-index="1"')+
  tile('steps',s.score,'data-dp326-steps="1" aria-haspopup="dialog"',steps)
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
const route=(k,i)=>'data-action="summary-category" data-index="'+i+'" data-dp51-target="'+k+'"';
function readingText(k,o){
 const fmt=n=>String(Math.round(n*10)/10);
 const unit=L(' 次/分',' 次/分',k==='heart'?' bpm':' breaths/min',' 回/分','회/분');
 const typical=L('當天常見值約 ','当天常见值约 ','Typical today · ','この日の目安は約 ','이날 약 ');
 switch(k){
 case 'heart':return o.bpm!=null?typical+fmt(o.bpm)+unit:'';
 case 'breath':return o.rate!=null?typical+fmt(o.rate)+unit:'';
 case 'hrv':return [o.rmssd!=null?'RMSSD '+fmt(o.rmssd)+' ms':'',o.sdnn!=null?'SDNN '+fmt(o.sdnn)+' ms':''].filter(Boolean).join(' · ');
 }
 return '';
}
function sheetState(sheet){
 const c=sheet?.querySelector('.r47-content');
 if(!c)return null;
 return {open:!!c.querySelector('.r47-how:not([hidden])'),
  key:c.contains(document.activeElement)?document.activeElement.dataset.r47:null,
  y:sheet.scrollTop,day:c.dataset.day53,pet:c.dataset.pet53};
}
function restoreSheet(sheet,saved){
 const c=sheet?.querySelector('.r47-content');
 if(!c||!saved||saved.pet!==c.dataset.pet53||saved.day!==c.dataset.day53)return;
 setWhy(c,saved.open);
 const row=Array.from(c.querySelectorAll('button[data-r47]')).find(b=>b.dataset.r47===saved.key);
 if(row&&!row.disabled)row.focus({preventScroll:true});
 sheet.scrollTop=saved.y;
 // The final card spacing is applied during the layout pass. If the first
 // assignment was clamped, restore it once without undoing a user's scroll.
 const first=sheet.scrollTop;
 if(first!==saved.y)requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(sheet.isConnected&&sheet.scrollTop===first&&c.isConnected&&c.closest('.modal-sheet')===sheet)
   sheet.scrollTo({top:saved.y,behavior:'instant'});
 }));
}

function setWhy(c,open){
 const note=c.querySelector('.r47-how'),trigger=c.querySelector('[data-r47="total"]');
 if(!note||!trigger)return;
 note.hidden=!open;
 trigger.setAttribute('aria-expanded',String(open));
}
function summaryHTML(){
 const m=today(),values=m.measures||{},shown=api.modelDay(m.date,m.source);
 const main=api.primaryKeys;
 const action=api.sections;
 const why=L('哪些因素影響健康狀態？','哪些因素影响健康状态？','What affects this score?','健康状態は何で決まる？','건강 상태는 어떻게 정해지나요?');
 const intro=L(
 '健康狀態由下方六項分數加權計算。<br>點選任一項，查看當天的詳細紀錄。',
 '健康状态由下方六项分数加权计算。<br>点击任一项，查看当天的详细记录。',
 'The six scores below carry different weights in your pet’s health score. Tap any one to see the day’s details.',
 '健康状態は、下の6項目のスコアにそれぞれ重みをつけて算出します。各項目をタップすると、その日の詳しい記録を確認できます。',
 '아래 여섯 항목의 점수에 각각 다른 비중을 두어 건강 상태를 계산해요. 항목을 누르면 그날의 자세한 기록을 볼 수 있어요.');
 const stage=m.personalized?L(
 '今天的比重還會依牠過去 14 個有效日的紀錄調整。能和過去比較的項目，會參考牠平常的表現。',
 '今天的比重还会依它过去 14 个有效日的记录调整。能和过去比较的项目，会参考它平常的表现。',
 'Today’s weights use 14 prior days of reliable readings. Where the records are comparable, the score takes your pet’s usual patterns into account.',
 'これまでの有効な14日分の記録から、各項目の重みを調整します。条件がそろう項目は、この子の普段の様子と比べます。',
 '이전 14일의 유효한 기록에 따라 비중을 조정해요. 같은 조건에서 측정한 기록이 충분하면 평소 모습과 비교해요.'):
 L('目前採用基礎比重。累積 14 天清楚的心跳和呼吸紀錄後，從隔天起自動調整。','目前采用基础比重。累积 14 天清晰的心跳和呼吸记录后，从次日起自动调整。','For now, standard weights apply. They adjust automatically the day after 14 days of reliable heart and breathing records are available.','今は基本の重みを使います。心拍と呼吸の有効な記録が14日分そろった翌日から自動で調整します。','지금은 기본 비중을 사용해요. 심박과 호흡 기록이 14일분 모인 다음 날부터 비중을 자동으로 조정해요.');
 const desc=stage+' '+L(
 '心跳和呼吸對總分的影響最大。單項分數偏低時，總分會有上限，以免其他高分掩蓋需要留意的變化。',
 '心跳和呼吸对总分的影响最大。单项分数偏低时，总分会有上限，以免其他高分掩盖需要留意的变化。',
 'Heart rate and breathing carry the most weight. Low scores can limit the total so a drop in one area is easier to notice.',
 '心拍と呼吸を特に重視します。気になる変化を見逃さないよう、低い点数の項目があると総合点に上限が設けられます。',
 '심박수와 호흡의 비중이 가장 커요. 한 항목의 점수가 낮을 때는 다른 높은 점수에 중요한 변화가 가려지지 않도록 총점에 상한을 둬요.');
 const missing=(m.missing||[]).map(k=>title(k)).join(L('、','、',', ','、',', '));
 const waiting=missing&&!valid(m.score)?((m.missing||[]).length===main.length?L(
  '六項紀錄齊全後，這裡就會顯示總分。','六项记录齐全后，这里就会显示总分。',
  'The total will appear once all six scores are available.',
  '6項目のスコアがそろうと、総合点が表示されます。',
  '여섯 항목의 점수가 모두 모이면 총점이 표시돼요.'):L(
  missing+'的紀錄還不夠，暫時沒有總分。',
  missing+'的记录还不够，暂时没有总分。',
  'More data needed for '+missing+' before a total is available.',
  missing+'の記録が不足しているため、総合点はまだ表示できません。',
  missing+' 기록이 부족해 아직 총점을 표시할 수 없어요.')):'';

 return '<div class="summary-detail-v44"><div class="r47-content" data-pet53="'+html(state.dog)+'" data-day53="'+html(m.date)+'" data-l48="'+lang()+'">'+
 '<div class="r47-total" style="--r47-ink:'+color(m.score)+'"><button type="button" class="dp55-total" data-r47="total" aria-label="'+html(title('health')+' '+(valid(m.score)?m.score+' / 100':grade(null))+' · '+why)+'" aria-controls="dp55-why" aria-expanded="false">'+meter(m.score)+'</button>'+
 '<div class="r48-description"><b class="r47-status">'+grade(m.score)+'</b><time'+(shown?' datetime="'+html(shown)+'"':'')+'>'+html(shown)+'</time>'+'</div></div>'+
 '<p class="r58-explainer">'+intro+'</p>'+
 (waiting?'<p class="r58-waiting">'+html(waiting)+'</p>':'')+
 '<div class="r47-how" id="dp55-why" hidden><strong>'+why+'</strong><p>'+desc+'</p></div>'+
 '<h3 class="r48-primary">'+L('主要指標','主要指标','Key indicators','主な指標','주요 지표')+'</h3>'+
 '<div class="r47-grid r47-sub" data-l47="'+lang()+'">'+main.map(k=>tile(k,values[k],route(k,action[k]))).join('')+'</div>'+
 '</div></div>';
}

function openHealth(){
 if(state.dpExternalPublic||state.modal||root.DeepPetPrivacy375?.restricted?.())return;
 if((state.tab==='home'&&!state.detail)||(state.tab==='me'&&(!state.detail||state.detail==='age-detail'||state.detail==='dp931-wellness-empty')))openModal('show-summary')
}
Object.assign(api,{meter,color,grade,title,grid,syncHome,summaryHTML,openHealth,readingText,sheetState,restoreSheet});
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
