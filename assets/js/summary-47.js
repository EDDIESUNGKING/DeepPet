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
 health:L('健康評分','健康评分','Health Score','健康スコア','건강 점수'),
 sleep:L('睡眠狀態','睡眠状态','Sleep','睡眠状態','수면 상태'),
 steps:L('步數','步数','Steps','歩数','걸음 수'),
 cardio:L('心肺狀態','心肺状态','Heart & breathing','心肺状態','심폐 상태'),
 activityRecovery:L('精力與恢復','精力与恢复','Energy & recovery','活力と回復','활력과 회복'),
 calm:L('放鬆平穩度','放松平稳度','Calm & steadiness','リラックスと安定度','이완과 안정도'),
 stable:L('心搏節奏穩定度','心搏节奏稳定度','Beat regularity','心拍リズムの安定度','심박 리듬 안정도')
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
function today(){
 if(state.dpExternalPublic||state.emptyPreview||typeof api.health!=='function')return empty();
 const m=api.health();
 return m&&m.parts?m:empty()
}
function stepInfo(){
 if(state.dpExternalPublic||state.emptyPreview||typeof api.steps!=='function')return {};
 return api.steps()||{}
}
function tile(k,n,action,detail=false,meta='',label=''){
 const text=label||grade(n);
 return '<button type="button" class="r47-tile" data-r47="'+k+'" '+action+' style="--r47-ink:'+color(n)+'"><span class="r47-name">'+title(k)+'</span>'+meter(n)+'<span class="r47-status">'+html(text)+'</span>'+meta+'</button>';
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
function advanced(m,k){
 const hint=k==='calm'
  ? L('休息時心跳和呼吸平穩嗎？','休息时心跳和呼吸平稳吗？','Are heart rate and breathing steady at rest?','休んでいるとき、心拍と呼吸は穏やかですか？','쉴 때 심박과 호흡이 안정적인가요?')
  : L('心跳的節奏和平常一樣規律嗎？','心跳的节奏和平常一样规律吗？','Is the heartbeat as regular as usual?','心拍のリズムは普段どおりですか？','심장 박동이 평소처럼 규칙적인가요?');
 return tile(k,m.parts[k],'data-action="dp90-rhythm-nav" data-key="'+k+'"',true,'<span class="r48-question">'+html(hint)+'</span>')
}
function explanation(){
 const desc=L('先看心肺、睡眠、精力與恢復，再看休息時能不能放鬆、心跳是否規律。有一項特別低，也會拉低總分。步數另外評分。','先看心肺、睡眠、精力与恢复，再看休息时能不能放松、心跳是否规律。有一项特别低，也会拉低总分。步数另外评分。','The score mainly reflects heart and breathing, sleep, and energy and recovery. It also takes into account how relaxed your pet is at rest and how regularly their heart beats. A particularly low result can pull down the total. Steps have a separate score.','心肺、睡眠、活力と回復を中心に、休息時の落ち着きや心拍の規則性も見ます。特に低い項目は総合スコアに影響します。歩数は別に評価します。','심폐, 수면, 활력과 회복을 중심으로 쉬는 동안 얼마나 편안한지, 심장이 규칙적으로 뛰는지도 살펴봐요. 유난히 낮은 항목은 전체 점수에 영향을 줘요. 걸음 수는 따로 평가해요.');
 return '<details class="r47-how"><summary>'+L('哪些因素影響健康評分？','哪些因素影响健康评分？','What affects the health score?','健康スコアに影響する要素','건강 점수에 영향을 주는 요인')+'</summary><p>'+desc+'</p></details>'
}
function summaryHTML(){
 const m=today(),ks=['cardio','sleep','activityRecovery','calm','stable'];
 const weak=ks.filter(k=>valid(m.parts[k])).sort((a,b)=>m.parts[a]-m.parts[b])[0];
 const focus=valid(m.score)?(m.parts[weak]<80?L('優先關注','优先关注','Check first','優先して確認','먼저 확인')+' · '+title(weak)+' '+m.parts[weak]:''):L('五項紀錄齊全後，就會顯示健康評分。','五项记录齐全后，就会显示健康评分。','A score will appear once all five measures are available.','5 項目がそろうと健康スコアを表示します。','다섯 항목이 모두 기록되면 건강 점수가 표시돼요.');
 return '<div class="summary-detail-v44"><div class="r47-content" data-l48="'+lang()+'">'+
 '<div class="r47-total" style="--r47-ink:'+color(m.score)+'">'+meter(m.score)+
 '<div class="r48-description"><b class="r47-status">'+grade(m.score)+'</b><time>'+html(m.date||'')+'</time>'+(focus?'<p class="r47-focus">'+html(focus)+'</p>':'')+'</div></div>'+
 '<h3 class="r48-primary">'+L('主要指標','主要指标','Key indicators','主な指標','주요 지표')+'</h3>'+
 '<div class="r47-grid r47-sub" data-l47="'+lang()+'">'+ks.slice(0,3).map((k,i)=>tile(k,m.parts[k],'data-action="summary-category" data-index="'+i+'"',true)).join('')+'</div>'+
 '<h3>'+L('進一步了解','进一步了解','A closer look','詳しく見る','자세히 보기')+'</h3>'+
 '<div class="r47-grid r47-more" data-l47="'+lang()+'">'+advanced(m,'calm')+advanced(m,'stable')+'</div>'+explanation()+'</div></div>';
}
function openHealth(){
 if(state.dpExternalPublic||state.modal||root.DeepPetPrivacy375?.restricted?.())return;
 if((state.tab==='home'&&!state.detail)||(state.tab==='me'&&(!state.detail||state.detail==='age-detail')))openModal('show-summary')
}
Object.assign(api,{meter,color,grade,title,grid,syncHome,summaryHTML,openHealth});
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
 const b=e.target.closest?.('button[data-r47=steps]');
 if(!b||state.tab!=='home'||state.detail||state.dpExternalPublic)return;
 e.preventDefault();e.stopImmediatePropagation();root.DeepPetStepsView326?.open(b)
},true);
})(window);
