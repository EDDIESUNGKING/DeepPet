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
const grade=n=>L(['健康','輕風險','中風險','高風險','資料不足'],['健康','轻风险','中风险','高风险','数据不足'],['Healthy','Mild risk','Moderate risk','High risk','No score'],['良好','軽度リスク','中リスク','高リスク','データ不足'],['건강','낮은 위험','중간 위험','높은 위험','자료 부족'])[slot(n)];
const title=k=>({
 health:L('健康狀態','健康状态','Health Status','健康状態','건강 상태'),
 sleep:L('睡眠情況','睡眠情况','Sleep','睡眠状態','수면 상태'),
 steps:L('步數','步数','Steps','歩数','걸음 수'),
 heart:L('心跳情況','心跳情况','Heart rate','心拍','심박수'),
 breath:L('呼吸情況','呼吸情况','Breathing','呼吸','호흡'),
 energy:L('精力情況','精力情况','Energy','活力','활력'),
 recovery:L('恢復情況','恢复情况','Recovery','回復','회복'),
 hrv:L('心跳間隔變化 HRV','心跳间隔变化 HRV','Beat gaps · HRV','心拍変動 HRV','심박 변이도 HRV')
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
 '健康狀態來自下方六項分數。<br>點選一項，看看分數代表什麼。',
 '健康状态来自下方六项分数。<br>点击一项，看看分数代表什么。',
 'These six scores make up your pet’s health score. Tap one to see what it means.',
 '下の6項目をもとに健康状態を示します。各項目をタップすると詳しく確認できます。',
 '아래 여섯 가지 점수를 종합해 건강 상태를 보여 줘요. 각 항목을 눌러 의미를 확인하세요.');
 const stage=m.personalized?L(
 '已累積 14 天的可靠紀錄。條件相近時，會和牠平常的表現比較。',
 '已积累 14 天的可靠记录。条件相近时，会和它平时的表现比较。',
 'We have 14 days of reliable records. We compare with your pet’s usual pattern when conditions match.',
 '14日分の記録がそろいました。条件が近いときは普段の様子と比べます。',
 '14일분의 기록이 모였어요. 조건이 비슷할 때는 평소 모습과 비교해요.'):
 L('有足夠紀錄的日子累積滿 14 天後，會自動開始和牠平常的表現比較。','有足够记录的日子累计满 14 天后，会自动开始和它平时的表现比较。','After 14 days of reliable records, DeepPet starts learning what’s usual for your pet.','記録が14日分そろうと、普段の様子との比較が自動で始まります。','충분한 기록이 14일분 모이면 평소와 자동으로 비교하기 시작해요.');
 const desc=L(
 '分數高，代表當天整體表現較平穩。分數低，可以先看哪些項目和平常不同。一天的分數也可能看不出短時間的異常。',
 '分数高，代表当天整体表现较平稳。分数低，可以先看哪些项目和平时不同。一天的分数也可能看不出短时间的异常。',
 'A higher score suggests a steadier day overall. If it’s lower, check which readings changed. Brief events can still occur on a high-scoring day.',
 '高いほど一日を通しておおむね安定しています。低いときは普段と違う項目を確認しましょう。高得点の日にも一時的な変化は起こります。',
 '높을수록 하루 전반이 안정적이에요. 낮으면 평소와 달랐던 항목을 살펴보세요. 높아도 짧은 시간 동안 변화가 있을 수 있어요.')+' '+stage;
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
