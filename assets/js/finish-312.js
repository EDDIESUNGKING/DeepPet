/* V10.312: concise owner-facing text. No changes to score, event or care logic. */
(function(root){'use strict';
const L=(a,b,c,d)=>({zht:a,zh:b,en:c,ko:d})[state.lang]||c;
const q=(r,s)=>r?.querySelector(s),qa=(r,s)=>Array.from(r?.querySelectorAll(s)||[]);
const protectedSelector='script,style,input,textarea,select,[contenteditable=true],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble,.dp-im-row,.dp70-note-entry';
const pairs=[
[['這段期間還沒有可靠的測量資料，暫時無法評分。','这段期间还没有可靠的测量资料，暂时无法评分。','No reliable measurements for this period; a score is not yet available.','이 기간에 신뢰할 수 있는 측정 자료가 없어 아직 점수를 산출할 수 없습니다.'],['有效資料不足，暫無評分。','有效数据不足，暂无评分。','Not enough data to score.','점수 산출 자료 부족.']],
[['整體分數參考下方有資料的項目；你可以逐項查看原因。','整体分数参考下方有资料的项目；你可以逐项查看原因。'],['整體評分依有效指標計算。','整体评分依有效指标计算。','Scored from valid metrics.','유효 지표로 평가.']],
[['尚無這隻寵物的有效監測記錄；配對項圈並累積有效量測後，將在相同位置顯示分析。','尚无这只宠物的有效监测记录；配对项圈并累积有效测量后，将在相同位置显示分析。'],['配對項圈後即可累積健康紀錄。','配对项圈后即可积累健康记录。','Pair a collar to start collecting health records.','목걸이를 연결해 건강 기록을 수집하세요.']],
[['整體表現良好，維持日常作息即可。','整体表现良好，维持日常作息即可。','Overall performance is good. Maintain the usual routine.','전반적으로 양호합니다. 평소 생활을 유지하세요.'],['表現良好，維持日常作息。','表现良好，维持日常作息。','Good. Maintain the usual routine.','양호합니다. 평소 생활을 유지하세요.']]
];
function concise(main){if(state.tab!=='deep')return;const groups=qa(main,'.dp236-today-summary .dp-deep-alert-lines p,.dp215-guidance .dp215-reason > p,.dp215-guidance .dp215-reason > ul > li,.dp903-metric-left > p,.dp901-card-copy > p,.dp217-title > p,.dp1054-sleep-copy > p');for(const e of groups){if(e.childElementCount||e.closest(protectedSelector))continue;const t=e.textContent.trim();let next=t;for(const [from,to] of pairs){if(from.includes(t)){next=L(...to);break;}}next=next.replace(/(?:[；;]\s*)?(?:請查看本頁的?原因與建議|请查看本页的?原因与建议|See (?:the )?(?:reasons and advice|reasons and recommendations) (?:on this page|below)|이 페이지의 원인과 권장 사항을 확인하세요)[.。]?$/i,'').replace(/[；;]$/,'。').trim();if(next&&next!==t)e.textContent=next;}
// Fold scoring methodology (not reasons, urgent events or care advice). Preserve the original nodes.
for(const sec of qa(main,'.dp215-method')){if(q(sec,'details.dp312-method'))continue;const h=q(sec,'h4');if(!h||sec.children.length<2)continue;const d=document.createElement('details');d.className='dp312-method';const summary=document.createElement('summary');summary.textContent=h.textContent;d.append(summary);h.remove();while(sec.firstChild)d.append(sec.firstChild);sec.append(d);}
}
// Internal partner build only: hide repeated source labels, not medical warnings,
// valid data/coverage states, user records, or genuine device status.
const internal=()=>root.DeepPetInternalPartner313===true&&root.DeepPetShowroomMode===true&&!state.emptyPreview&&!state.dpExternalPublic&&root.DeepPetPresentationMode299?.eligible?.()===true;
const sourceOnly=/^(?:非[實实][測测](?:[紀纪记][錄录]|[資资]料|[數数][據据]|[檢检][驗验])?|非[實实][際际][體体][檢检]|非[實实][際际][檢检][驗验]|非(?:即[時时]|[實实][時时])(?:警[報报]|量[測测]|活動|活动)|(?:預載|预载)(?:事件|步數紀錄|步数记录|波形|資料|数据)(?:\s*[·・]\s*非(?:即[時时]|[實实][時时])警[報报])?|(?:預設|预设)位置|(?:含)?(?:非[實实][測测]|展示|示例|範例|范例|示範|示范|測試|测试|實驗|实验)(?:[資资]料|[數数][據据]|[紀纪记][錄录])|離線體驗\s*·\s*非實測|离线体验\s*·\s*非实测|offline experience\s*·\s*not measured|not measured|non[- ]measured (?:record|records|data|health data)|includes non[- ]measured data|not an actual exam|not a live (?:alert|measurement)|preset (?:waveform|location|event|events|step record|step records|data)|preloaded (?:step records?|events?|data)(?:\s*·\s*not a live alert)?|(?:demo|sample|test|showcase|experimental) (?:data|records?|only)|실측 아님|실측이 아닌 (?:기록|데이터|데이터 포함|건강 데이터)|실제 검진 아님|실시간 알림 아님|기본 (?:파형|위치|데이터)|오프라인 체험\s*·\s*실측 아님|예시 데이터|데모 데이터|示意[數数][據据]|illustrative data|非[實实][測测]數[據据]|非[實实][測测]数据|非[項项]圈[實实][測测][數数][據据]|not a live collar measurement|非[實实][際际][體体][檢检]|(?:資料|数据|數據)僅供(?:展示|參考)|(?:展示|演示|範例|范例|示例|測試|测试|實驗|实验)|showcase|demo only|sample only|예시|데모)[.。]?$/i;
const replacements=[
 [['活動紀錄 · 非實測','活动记录 · 非实测','Activity record · not measured','활동 기록 · 실측 아님','預載步數紀錄','预载步数记录','Preloaded step record','Preset step record'],['每日活動紀錄','每日活动记录','Daily activity','일일 활동 기록']],
 [['非實測紀錄 · 回放','非实测记录 · 回放','Non-measured record · playback','실측이 아닌 기록 · 재생'],['歷史回放','历史回放','History playback','기록 재생']],
 [['非實測｜不作診斷','非实测｜不作诊断','NOT MEASURED · NOT FOR DIAGNOSIS','실측 아님 · 진단용 아님'],['健康觀察｜非醫療診斷','健康观察｜非医疗诊断','HEALTH OBSERVATIONS · NOT A DIAGNOSIS','건강 관찰 · 진단용 아님']],
 [['非實測紀錄無明顯異常，無法判斷目前健康狀態。','非实测记录无明显异常，无法判断当前健康状态。','No marked changes in the non-measured record. Current health is unknown.','기록상 뚜렷한 이상 없음. 현재 건강 상태는 미확인.'],['紀錄未見明顯異常；目前健康狀態未確認。','记录未见明显异常；目前健康状态未确认。','No marked changes in the record; current health is unknown.','기록상 뚜렷한 이상 없음. 현재 건강 상태는 미확인.']],
 [['非實測數據，不作診斷。','非实测数据，不作诊断。','Non-measured values; alerts are not clinically validated.','실측값이 아니며 진단용이 아닙니다.'],['數值不作疾病診斷。','数值不作疾病诊断。','Not for diagnosis.','진단용이 아닙니다.']],
 [['波形非實測；標記不代表已診斷異常。','波形非实测；标记不代表已诊断异常。'],['變化標記不代表疾病診斷。','变化标记不代表疾病诊断。','Change markers are not a diagnosis.','변화 표시는 진단이 아닙니다.']],
 [['非實測紀錄，不代表實際健康狀況。','非实测记录，不代表实际健康状况。','Not based on actual measurements; does not represent actual health status.','실측이 아닌 기록으로 실제 건강 상태를 나타내지 않습니다.'],['目前健康狀態未確認。','目前健康状态未确认。','Current health is unknown.','현재 건강 상태는 미확인.']],
 [['8秒波形，非即時量測。','8秒波形，非实时测量。','8-second waveform, not a live measurement.','8초 파형 · 실시간 측정 아님'],['8秒波形回放','8秒波形回放','8-second waveform playback','8초 파형 재생']]
];
function provenance(app,main){
 const mode=internal();document.body.classList.toggle('dp313-internal',mode);const nav=q(app,'.bottom-nav');nav?.classList.remove('dp312-source-nav');q(app,'.dp312-source-status')?.remove();
 if(!mode){for(const el of qa(document,'.dp313-source-only'))el.classList.remove('dp313-source-only');return;}
 for(const host of [main,document.getElementById('overlay-root'),document.getElementById('dp-story-panel')]){
  if(!host)continue;
  for(const el of qa(host,'p,small,span,div,em')){
   if(el.childElementCount)continue;
   const t=el.textContent.trim();if(!t)continue;
   let next=t;for(const [from,to] of replacements){if(from.includes(t)){next=L(...to);break;}}
   // Exact warning suffix on archived event, retain its date and actual values.
   if(el.matches('.dp288-event .dp288-muted'))next=next.replace(/\s*·\s*(?:Demo or unconfirmed-source event, not a live medical alert\.|展示／來源未確認的事件，不是即時醫療警報。|演示／来源未确认的事件，不是实时医疗警报。|데모 또는 출처 미확인 이벤트로 실시간 의료 경보가 아닙니다\.|[^·]*(?:非(?:即[時时]|[實实][時时])警[報报]|非[實实][測测]事件|실시간.*아님)[^·]*)$/i,'');
   const hide=!el.hasAttribute('data-dp43-day')&&sourceOnly.test(next),marked=el.classList.contains('dp313-source-only');
   if(next===t&&hide===marked)continue;
   if(el.closest(protectedSelector)||el.closest('button,a,[role=button]'))continue;
   if(next!==t)el.textContent=next;
   if(hide!==marked)el.classList.toggle('dp313-source-only',hide);
  }
 }
}
let busy=false;function sync(){if(busy||root.__dpBooting||root.__dp299Switching||typeof state==='undefined')return;const app=document.getElementById('app'),main=q(app,'#main-scroll')||q(app,'.app-main');if(!main)return;busy=true;try{provenance(app,main);concise(main);}finally{busy=false;}}
let renderDepth317=0;root.DeepPetFinish312=Object.freeze({sync,concise,provenance,internal});if(typeof render==='function'){const old=render;render=function(...args){renderDepth317++;try{const r=old.apply(this,args);sync();return r;}finally{renderDepth317--;}};}if(typeof renderModal==='function'){const old=renderModal;renderModal=function(...args){const r=old.apply(this,args);if(renderDepth317===0)sync();return r;};}
let scheduled=false;const observer=new MutationObserver(records=>{if(scheduled||!records.some(r=>r.type==='characterData'||r.addedNodes.length))return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync();});});for(const host of [document.getElementById('app'),document.getElementById('overlay-root'),document.getElementById('dp-story-panel')])if(host)observer.observe(host,{childList:true,subtree:true,characterData:true});
})(window);
