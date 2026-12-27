/* DeepPet V10.295: presentation only, no physiological score changes. */
(function(root){'use strict';
const L=(a,b,c,d,ja)=>({zht:a,zh:b,en:c,ko:d,ja})[state.lang]||c;
const H=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=Number.isFinite, date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&F(Date.parse(x+'T12:00:00Z'))&&new Date(x+'T12:00:00Z').toISOString().slice(0,10)===x;
const text=x=>typeof x==='string'&&!!x.trim(),num=x=>x!==null&&x!==undefined&&x!==''&&F(Number(x)),pos=x=>num(x)&&Number(x)>0;
const own=x=>x&&x.sample!==true&&x.demoTemplate!==true&&!/(sample|showcase|synthetic|demo|fixture)/i.test(String(x.source||''))&&!/^(demo-|sample-|showcase-|dp-v\d+-demo)/i.test(String(x.id||''));
const rows=(x,showroom=false)=>Array.isArray(x)?x.filter(r=>r&&(showroom||own(r))):[];
function completeness(o){const past=x=>date(x)&&x<=o.day;const pct=checks=>Math.round(100*checks.filter(Boolean).length/checks.length);const best=(rs,fields)=>{const checks=rs.flatMap(fields);return checks.length?pct(checks):0;};
 return {food:best(rows(o.meals,o.showroom).filter(x=>x.date===o.day&&past(x.date)),x=>[past(x.date),pos(x.grams),num(x.kcal)&&Number(x.kcal)>=0]),med:o.explicitNoMed?100:best(rows(o.meds,o.showroom).filter(x=>!x.deleted),x=>[text(x.name),pos(x.qty)&&text(x.unit),date(x.startDate),pos(x.days)&&(Array.isArray(x.times)?x.times.some(text):text(x.time))]),vaccines:best(rows(o.vax,o.showroom).filter(x=>x.status==='done'&&(!date(x.doneDate||x.date)||past(x.doneDate||x.date))),x=>[text(x.name),past(x.doneDate||x.date)]),deworming:best(rows(o.worms,o.showroom).filter(x=>!date(x.date)||past(x.date)),x=>[text(x.brand),past(x.date),date(x.nextDate)&&x.nextDate>=x.date]),'recovery-care':o.recoveryActive?(o.recoveryToday?100:0):o.showroom&&o.showroomRecoveryHistory?100:0};}
function current(){return iso(localDate());}
const benefit=()=>({food:L('了解攝取量與飲食目標','了解摄入量与饮食目标','Compare intake with nutrition targets','섭취량과 영양 목표 비교'),med:L('保留處方紀錄與用藥提醒','保留处方记录与用药提醒','Keep prescriptions and dose reminders','처방 기록 및 투약 알림'),vaccines:L('掌握接種紀錄及後續安排','掌握接种记录及后续安排','Keep vaccination history','접종 기록 및 일정 확인'),deworming:L('掌握上次日期與下次安排','掌握上次日期与下次安排','Keep treatment dates and reminders','구충 날짜 및 알림'),'recovery-care':L('有需要時記錄恢復情況','有需要时记录恢复情况','Log recovery when needed','필요할 때 회복 상태 기록')});
const criteria=()=>({
food:L('記下今天每一餐的日期、吃了多少和熱量。進度不代表已吃夠。','记下今天每一餐的日期、吃了多少和热量。进度不代表已吃够。','Log the date, amount eaten and calories for each meal today. Progress does not tell you whether your pet has eaten enough.','오늘 먹은 각 끼니의 날짜, 섭취량, 열량을 기록하세요. 진행률은 충분히 먹었는지를 알려주지 않아요.','今日の各食事の日付、食べた量、カロリーを記録しましょう。進捗だけでは十分に食べたかは分かりません。'),
med:L('記下藥名、劑量和單位、開始日期、療程和用藥時間。若目前沒有用藥，可每 30 天確認一次。','记下药名、剂量和单位、开始日期、疗程和用药时间。若目前没有用药，可每 30 天确认一次。','Record the medicine, dose and unit, start date, duration and dose times. If your pet takes no medicine, confirm this every 30 days.','약 이름, 용량과 단위, 시작일, 기간과 투약 시간을 기록하세요. 먹는 약이 없다면 30일마다 확인할 수 있어요.','薬の名前、用量と単位、開始日、期間、投薬時刻を記録します。投薬していない場合は30日ごとに確認できます。'),
vaccines:L('記下疫苗名稱和實際接種日期。預約日期不算接種日期。','记下疫苗名称和实际接种日期。预约日期不算接种日期。','Enter the vaccine name and the date it was given. An appointment alone does not count.','백신 이름과 실제 접종일을 기록하세요. 예약일은 접종일에 포함되지 않아요.','ワクチン名と実際に接種した日を記録します。予約日は接種日に含みません。'),
deworming:L('記下產品、驅蟲日期和下次日期。不確定的日期先留空。','记下产品、驱虫日期和下次日期。不确定的日期先留空。','Record the product, treatment date and next due date. Leave unknown dates blank.','제품명과 구충일, 다음 구충일을 기록하세요. 모르는 날짜는 비워 두세요.','製品名と駆虫した日、次回の予定日を記録します。分からない日付は空欄にしてください。'),
'recovery-care':L('有恢復計畫時，記下今天的觀察。沒有計畫就不用填。','有恢复计划时，记下今天的观察。没有计划就不用填。','During a recovery plan, note what you observed today. Skip this if there is no plan.','회복 계획이 진행 중일 때만 오늘 관찰한 내용을 기록하세요.','回復計画があるときだけ、今日の様子を記録してください。')});
function meter(key,n){return `<span class="dp294-meter-title"><b title="${H(criteria()[key])}">${H(L('紀錄完整度','记录完整度','Log progress','기록 완료율','記録の進捗'))} ${n}%</b></span><span class="dp294-track" role="progressbar" aria-label="${H(L('紀錄完成度（非健康評分）','记录完成度（非健康评分）','Record progress (not a health score)','기록 완료율 (건강 점수 아님)','記録の進捗（健康スコアではありません）'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}"><i style="width:${n}%"></i></span>`;}
function upsert(host,cls,html,position='beforeend'){if(!host)return;let e=host.querySelector(':scope > .'+cls);if(!e){e=document.createElement(cls==='dp294-meter'?'span':cls==='dp294-steps'?'button':'div');e.className=cls;if(cls==='dp294-steps'){e.type='button';e.dataset.dp326Steps='1';e.setAttribute('aria-haspopup','dialog');}host.insertAdjacentElement(position,e);}if(e.dataset.markup!==html){e.innerHTML=html;e.dataset.markup=html;}return e;}
// Integration seam only: accept a real device's validated cumulative local-day count.
// No protocol/step inference. Adapter is not yet available. No score dependence.
function ingestSteps(r){return root.DeepPetStepsView326?.accept(r)===true;}
function stepValue(){return root.DeepPetStepsView326?.snapshot()?.total??null;}
function stepHTML(n,demo=false){return `<span class="dp294-step-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="9" y="27" width="7" height="13" rx="3.5" fill="#33b6ad"/><rect x="20.5" y="19" width="7" height="21" rx="3.5" fill="#5a8ef0"/><rect x="32" y="9" width="7" height="31" rx="3.5" fill="#7963db"/><path d="M10 21l11-8 7 1 10-9" stroke="#295caa" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="dp294-step-copy"><b>${L('今日步數','今日步数','Today’s steps','오늘 걸음 수')}</b><small>${demo?L('示意數據（非實測）','示意数据（非实测）','Preloaded (not measured)','사전 로드 (실측 아님)'):n===null?L('尚無項圈步數資料','暂无项圈步数数据','No collar step data','목걸이 걸음 자료 없음'):L('查看步數紀錄','查看步数记录','View step history','걸음 기록 보기')}</small></span><strong>${n===null?'—':n.toLocaleString(state.lang==='ko'?'ko':state.lang==='en'?'en':'zh')}</strong><span class="dp326-chevron" aria-hidden="true">›</span>`;}
let running=false;function sync(){if(running||root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return;running=true;try{const main=document.querySelector('#app #main-scroll');if(!main)return;
 main.querySelectorAll('[data-action="garden-detail"]').forEach(e=>{e.hidden=true;e.setAttribute('aria-hidden','true');});
 // No-medication confirmation remains accessible after the aggregate dashboard was retired.
 if(state.tab==='health'&&state.detail==='med'&&!selectedBlank()){
 const api=root.DeepPetCare286;if(api){const status=api.calculate(api.snapshot());const page=main.querySelector('.app-pad')||main;
 if(status.canConfirmNoMed&&!page.querySelector('.dp286-hint [data-dp286-med]')){const msg=status.explicitNoMed?L('撤銷目前無用藥確認','撤销目前无用药确认','Undo no-medication confirmation','현재 투약 없음 확인 취소'):L('確認目前無用藥','确认目前无用药','Confirm no current medication','현재 투약 없음 확인');upsert(page,'dp298-no-med',`<button type="button" class="dp286-soft" data-dp286-med="${status.explicitNoMed?'undo':'confirm'}">${H(msg)}</button>`,'beforeend');}else page.querySelector('.dp298-no-med')?.remove();}
 }
 if(state.tab==='health'&&state.detail&&criteria()[state.detail]&&!selectedBlank()){const page=main.querySelector('.app-pad')||main;const details=page.querySelector(':scope > .dp305-record-rule')||document.createElement('details');details.className='dp305-record-rule';const html=`<summary>${H(L('需要記錄哪些內容？','需要记录哪些内容？','What should I record?','어떤 내용을 기록하나요?','何を記録すればいい？'))}</summary><p>${H(criteria()[state.detail])} ${H(L('僅代表紀錄完整程度，不是健康評分。','仅代表记录完整程度，不是健康评分。','This is record completeness, not a health score.','기록의 완전성을 나타내며 건강 점수가 아닙니다.','進捗は記録の状況を示しています。健康スコアではありません。'))}</p>`;if(details.dataset.markup!==html){details.innerHTML=html;details.dataset.markup=html;}if(!details.isConnected){const foot=page.querySelector(':scope > .footer-space');if(foot)foot.before(details);else page.append(details);}}
 if(state.detail)return;
 if(state.tab==='home'){const lane=main.querySelector('.dp-health-lane .dp-lane-copy strong');if(lane&&/^(生理狀態評分|生理状态评分|生理狀態|生理状态|Physiological status score|Body condition score|Body Condition|Body Status|Body status score|身體狀態評分|身体状态评分|몸 상태 점수|생리 상태 점수)$/.test(lane.textContent.trim())){const v=L('生理狀態','生理状态','Physiological status','생리 상태');if(lane.textContent!==v)lane.textContent=v;}}
 if(state.tab!=='deep'||Number(state.deepType)!==2||Number(state.range)!==1||(typeof deepChosenDate==='function'&&deepChosenDate()!==current()))main.querySelectorAll('.dp294-steps').forEach(e=>{if(state.tab!=='home')e.remove()});
 if(state.tab==='health'){const page=main.querySelector('.dp1075-health-page');if(!page)return;const api=root.DeepPetCare286;let vals={food:0,med:0,vaccines:0,deworming:0,'recovery-care':0},o=null;if(!selectedBlank()&&api){o=api.snapshot();const showroom=root.DeepPetPresentationMode299?.eligible?.()===true; if(showroom){o={...o,showroom:true,vax:typeof allVaxForDog==='function'?allVaxForDog():o.vax,worms:typeof root.dpWormEffectiveReminders==='function'?[...o.worms,...root.dpWormEffectiveReminders()]:o.worms}; const hist=state.carePlanHistoryByPet?.[String(state.dog)]||[];if(!o.recoveryActive&&hist.some(h=>h.sample===true||/^dp-showcase-recovery-/.test(h.id||'')))o={...o,showroomRecoveryHistory:true};}vals=completeness({...o,explicitNoMed:api.calculate(o).explicitNoMed});}
 const care=page.querySelector('.dp1063-care-list')||page; const managementRows=key=>Array.from(care.querySelectorAll(`[data-action="health-detail"][data-page="${key}"]`)).filter(el=>!el.closest('.dp-upcoming-action,.care-action')); const allowed=new Set(Object.keys(vals).map(key=>managementRows(key)[0]).filter(Boolean)); page.querySelectorAll('.dp294-meter').forEach(e=>{const host=e.closest('[data-action="health-detail"]');if(!allowed.has(host))e.remove();});
 for(const [key,value] of Object.entries(vals)){const host=managementRows(key)[0];if(host){const inner=host.querySelector('.grow,.dp1072-food-copy')||host;host.classList.add('dp301-care-row');let html=meter(key,value);if(key==='recovery-care'&&!o?.recoveryActive&&!o?.showroomRecoveryHistory)html+=`<small class="dp300-optional">${L('目前沒有觀察計畫，不用填寫。','目前没有观察计划，不用填写。','No active recovery plan. No entry needed.','회복 관찰 계획이 없으면 입력하지 않아도 돼요.','回復の記録を始めていない場合、入力は不要です。')}</small>`;upsert(inner,'dp294-meter',html);}}
 const card=page.querySelector('.dp941-prevention');if(card){let note=card.querySelector('.dp1041-prevention-intro');if(!note){note=document.createElement('p');note.className='dp1041-prevention-intro';card.querySelector('.dp941-prevention-heading')?.after(note);}const pet=selectedBlank()?null:currentDog();const height=Number(pet?.heightCm);const hasHeight=Number.isFinite(height)&&height>0;const dog=pet?.species==='dog';let noteText=L('DeepPet 依品種、年齡、體重和健康紀錄提供建議。','DeepPet 根据品种、年龄、体重和健康记录提供建议。','DeepPet uses breed, age, weight and health records to suggest what to watch.','DeepPet은 품종, 나이, 체중과 건강 기록을 바탕으로 안내해요.','DeepPet は品種、年齢、体重と健康記録に基づき提案します。');if(hasHeight)noteText+=' '+(dog?L('肩高','肩高','Shoulder height','어깨높이','体高'):L('身高','身高','Height','키','体高'))+' '+height+' cm';if(note.textContent!==noteText)note.textContent=noteText;}

 }
 if(state.tab==='home')syncSteps();
 }catch(e){root.DeepPetExperience294Error=String(e);if(!root.__dp294Error){root.__dp294Error=true;console.error('DeepPet experience 294',e);}}finally{running=false;}}
function syncSteps(){if(!root.__dpBooting&&!root.__dp299Switching&&state.tab==="home"&&!state.detail&&!state.dpExternalPublic)root.DP47?.syncHome?.();}
root.DeepPetExperience294=Object.freeze({completeness,meter,stepHTML,ingestSteps,sync,syncSteps});
if(typeof document==='undefined'||typeof render!=='function')return;
const prev=render;render=function(...a){const r=prev.apply(this,a);sync();root.DeepPetStepsView326?.reconcile();return r;};
// Only intercept existing health-metric interactions for a never-paired, unmeasured new profile.
// Navigation, date selection, historical readings and offline previously paired users remain available.
function needsPurchase(){
 const fresh=selectedBlank()||(typeof dp58FreshPet==='function'&&dp58FreshPet())||(typeof isFreePet==='function'&&isFreePet());
 if(!fresh)return false;
 const pairing=state.devicesByPet?.[String(state.dog)];
 if(!selectedBlank()&&(pairing?.connectedId||pairing?.deviceId||pairing?.connected===true||state.connected===true||root.DeepPetLiveRadioSession?.bound?.(state.dog,state.connectedId)))return false;
 if(!selectedBlank()&&(root.DeepPetLazyData?.bundle?.(state.dog)?.scores||[]).some(r=>r&&(root.DeepPetUnifiedDeep?.sourceKind?.(r)==='real'||r.source==='20hz-waveform'||r.source==='real')))return false;
 return true;
}
function purchaseDialog(){
 if(document.getElementById('dp295-buy-dialog'))return;
 const d=document.createElement('dialog');d.id='dp295-buy-dialog';d.setAttribute('aria-label',L('連接項圈','连接项圈','Connect a collar','목걸이 연결'));
 d.innerHTML=`<h2>${L('連接 DeepPet 項圈','连接 DeepPet 项圈','Connect your DeepPet collar','DeepPet 목걸이 연결')}</h2><p>${L('購買並連接項圈後，即可在此查看有效健康量測及分析。','购买并连接项圈后，即可在此查看有效健康测量及分析。','Pair a purchased collar to view valid health readings and analysis here.','구매한 목걸이를 연결하면 유효한 건강 측정값과 분석을 볼 수 있습니다.')}</p><button type="button" class="dp295-buy-store">${L('查看項圈','查看项圈','View collars','목걸이 보기')}</button><button type="button" class="dp295-buy-close">${L('稍後','稍后','Later','나중에')}</button>`;
 document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.querySelector('.dp295-buy-close').addEventListener('click',()=>d.close());d.querySelector('.dp295-buy-store').addEventListener('click',()=>{d.close();navTo('me','store');});d.showModal();
}
// Capture origin before legacy document capture handlers run. Never reuse a prior pet's list origin.
root.addEventListener('click',e=>{const b=e.target?.closest?.('[data-action]');if(!b||state.tab!=='health')return;const a=b.dataset.action;if(a==='dp70-watch-open'){state.dp909FromWatchAll=state.detail==='dp905-watch-all';return;}if(state.detail==='dp70-watch'&&['dp70-watch-back','dp909-watch-all-back'].includes(a)){const fromList=state.dp909FromWatchAll===true;state.dp909FromWatchAll=false;e.preventDefault();e.stopImmediatePropagation();navTo('health',fromList?'dp905-watch-all':null);}},true);
root.addEventListener('click',e=>{
 if(state.dpExternalPublic||state.detail||!needsPurchase())return;
 const target=e.target;if(!target?.closest?.('#app #main-scroll'))return;
 const action=target.closest('[data-action]')?.dataset.action||'';
 // The shared Health Status sheet can be inspected before pairing.
 if(action==='show-summary'&&target.closest('button[data-r47="health"]'))return;
 const home=state.tab==='home'&&['show-summary','rhythm-detail'].includes(action);
 // A no-data panel may not have a data-action. Match its specific metric or score,
 // not the containing period card (which also contains date navigation and alerts).
 const explicit=['deep-detail','deep-drill','dp90-wave-open','dp905-date-open','dp905-energy-day-link'];
 const independent=target.closest('button,a,input,select,textarea,[role="button"],[data-action]');
 const bareMetric=!independent&&!!target.closest('.dp943-empty-metrics .dp-vital-panel,.dp943-empty-main-score,.dp903-metric-card,.dp901-metric-card,.dp294-steps');
 const excluded=target.closest('.tabs,.segment,.deep-day-picker,.dp936-urgent,.dp943-empty-calendar,[role="dialog"]');
 const deep=state.tab==='deep'&&!excluded&&(explicit.includes(action)||bareMetric);
 if(!home&&!deep)return;
 e.preventDefault();e.stopImmediatePropagation();purchaseDialog();
},true);sync();
})(typeof window==='undefined'?globalThis:window);
