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
food:L('以今日已保存的所有飲食紀錄計算：日期、重量、熱量各占三分之一。不是熱量達標率。','以今日已保存的所有饮食记录计算：日期、重量、热量各占三分之一。不是热量达标率。','All meals saved today: date, weight and calories count equally. Not calorie-target attainment.','오늘 저장된 모든 식사 기록의 날짜, 무게, 열량을 동일하게 평가합니다. 열량 목표 달성률이 아닙니다.','本日の全食事記録のうち、日付・重量・カロリーを均等に評価します。摂取目標の達成率ではありません。'),
med:L('所有未刪除的用藥紀錄：藥名、劑量與單位、開始日期、療程與用藥時間各占25%。30天內確認目前無用藥且無有效用藥計畫為100%；不是實際服藥率。','所有未删除的用药记录：药名、剂量与单位、开始日期、疗程与用药时间各占25%。30天内确认目前无用药且无有效用药计划为100%；不是实际服药率。','For all saved non-deleted medication records, name, dose and unit, start date, and course plus dose time each count 25%. A no-medication confirmation within 30 days and no active medication plan gives 100%. Not adherence.','약명, 용량과 단위, 시작일, 기간과 투약 시간이 각각 25%입니다. 30일 이내 투약 없음 확인 및 진행 중인 투약 계획이 없으면 100%이며 복약 이행률이 아닙니다.','削除していないすべての投薬記録で、薬名、用量と単位、開始日、期間と時刻が各25%。有効な計画がなく30日以内に投薬なしと確認した場合は100%。服薬の実施率ではありません。'),
vaccines:L('已接種紀錄的疫苗名稱及實際接種日期各占50%。未接種安排不算完成；不代表免疫保護程度。','已接种记录的疫苗名称及实际接种日期各占50%。未接种安排不算完成；不代表免疫保护程度。','For administered vaccines, name and actual date each count 50%. Scheduled doses do not count. Not immunity.','접종 완료 기록의 백신명과 실제 접종일이 각각 50%입니다. 예정 접종은 제외하며 면역 수준이 아닙니다.','接種済みのワクチン名と接種日は各50%。予定は含めず、免疫の程度を示すものではありません。'),
deworming:L('所有已保存的驅蟲紀錄：產品、實際日期及有效下次日期各占三分之一；日期不明請勿猜填。','所有已保存的驱虫记录：产品、实际日期及有效下次日期各占三分之一；日期不明请勿猜填。','All saved deworming records: product, actual date and valid next date count equally. Do not guess unknown dates.','저장된 모든 구충 기록의 제품, 실제 날짜, 유효한 다음 날짜를 동일하게 평가합니다. 모르는 날짜는 추정하지 마세요.','すべての駆虫記録で、製品・実施日・有効な次回日を均等に評価します。不明な日付は推測しないでください。'),
'recovery-care':L('有進行中的恢復計畫時，今日已保存觀察為100%，尚未記錄為0%；沒有計畫不必填寫；內建寵物已有恢復歷史時顯示100%。','有进行中的恢复计划时，今日已保存观察为100%，尚未记录为0%；没有计划不必填写；内置宠物已有恢复历史时显示100%。','With an active plan, a saved observation today gives 100%; otherwise 0%. No plan means no entry is required; built-in pets with recovery history show 100%.','진행 중인 회복 계획이 있으면 오늘 관찰 기록 저장 시 100%, 미기록 시 0%입니다. 계획이 없으면 기록할 필요가 없습니다. 기본 반려동물의 기존 회복 이력은 100%로 표시합니다.','回復計画中は本日の観察記録があれば100%、なければ0%。計画がなければ入力不要です。回復履歴のあるサンプルのペットでは100%と表示します。')});
function meter(key,n){return `<span class="dp294-meter-title"><b title="${H(criteria()[key])}">${H(L('完成度','完成度','Progress','완료율','記録の進捗'))} ${n}%</b></span><span class="dp294-track" role="progressbar" aria-label="${H(L('紀錄完成度（非健康評分）','记录完成度（非健康评分）','Record progress (not a health score)','기록 완료율 (건강 점수 아님)','記録の進捗（健康スコアではありません）'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}"><i style="width:${n}%"></i></span>`;}
function upsert(host,cls,html,position='beforeend'){if(!host)return;let e=host.querySelector(':scope > .'+cls);if(!e){e=document.createElement(cls==='dp294-meter'?'span':cls==='dp294-steps'?'button':'div');e.className=cls;if(cls==='dp294-steps'){e.type='button';e.dataset.dp326Steps='1';e.setAttribute('aria-haspopup','dialog');}host.insertAdjacentElement(position,e);}if(e.dataset.markup!==html){e.innerHTML=html;e.dataset.markup=html;}return e;}
// Integration seam only: accept a real device's validated cumulative local-day count.
// No protocol/step inference. Adapter is not yet available. No score dependence.
function ingestSteps(r){return root.DeepPetStepsView326?.accept(r)===true;}
function stepValue(){return root.DeepPetStepsView326?.snapshot()?.total??null;}
function stepHTML(n,demo=false){return `<span class="dp294-step-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="9" y="27" width="7" height="13" rx="3.5" fill="#33b6ad"/><rect x="20.5" y="19" width="7" height="21" rx="3.5" fill="#5a8ef0"/><rect x="32" y="9" width="7" height="31" rx="3.5" fill="#7963db"/><path d="M10 21l11-8 7 1 10-9" stroke="#295caa" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="dp294-step-copy"><b>${L('今日步數','今日步数','Today’s steps','오늘 걸음 수')}</b><small>${demo?L('預載紀錄（非實測）','预载记录（非实测）','Preloaded (not measured)','사전 로드 (실측 아님)'):n===null?L('尚無項圈步數資料','暂无项圈步数数据','No collar step data','목걸이 걸음 자료 없음'):L('查看步數紀錄','查看步数记录','View step history','걸음 기록 보기')}</small></span><strong>${n===null?'—':n.toLocaleString(state.lang==='ko'?'ko':state.lang==='en'?'en':'zh')}</strong><span class="dp326-chevron" aria-hidden="true">›</span>`;}
let running=false;function sync(){if(running||root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return;running=true;try{const main=document.querySelector('#app #main-scroll');if(!main)return;
 main.querySelectorAll('[data-action="garden-detail"]').forEach(e=>{e.hidden=true;e.setAttribute('aria-hidden','true');});
 // No-medication confirmation remains accessible after the aggregate dashboard was retired.
 if(state.tab==='health'&&state.detail==='med'&&!selectedBlank()){
 const api=root.DeepPetCare286;if(api){const status=api.calculate(api.snapshot());const page=main.querySelector('.app-pad')||main;
 if(status.canConfirmNoMed){const msg=status.explicitNoMed?L('撤銷目前無用藥確認','撤销目前无用药确认','Undo no-medication confirmation','현재 투약 없음 확인 취소'):L('確認目前無用藥','确认目前无用药','Confirm no current medication','현재 투약 없음 확인');upsert(page,'dp298-no-med',`<button type="button" class="dp286-soft" data-dp286-med="${status.explicitNoMed?'undo':'confirm'}">${H(msg)}</button>`,'beforeend');}else page.querySelector('.dp298-no-med')?.remove();}
 }
 if(state.tab==='health'&&state.detail&&criteria()[state.detail]&&!selectedBlank()){const page=main.querySelector('.app-pad')||main;const details=page.querySelector(':scope > .dp305-record-rule')||document.createElement('details');details.className='dp305-record-rule';const html=`<summary>${H(L('完成度如何計算？','完成度如何计算？','How is progress calculated?','완료율 계산 방법'))}</summary><p>${H(criteria()[state.detail])} ${H(L('僅代表紀錄完整程度，不是健康評分。','仅代表记录完整程度，不是健康评分。','This is record completeness, not a health score.','기록의 완전성을 나타내며 건강 점수가 아닙니다.'))}</p>`;if(details.dataset.markup!==html){details.innerHTML=html;details.dataset.markup=html;}if(!details.isConnected){const foot=page.querySelector(':scope > .footer-space');if(foot)foot.before(details);else page.append(details);}}
 if(state.detail)return;
 if(state.tab==='home'){const lane=main.querySelector('.dp-health-lane .dp-lane-copy strong');if(lane&&/^(生理狀態評分|生理状态评分|生理狀態|生理状态|Physiological status score|Body condition score|Body Condition|Body Status|Body status score|身體狀態評分|身体状态评分|몸 상태 점수|생리 상태 점수)$/.test(lane.textContent.trim())){const v=L('生理狀態','生理状态','Physiological status','생리 상태');if(lane.textContent!==v)lane.textContent=v;}}
 if(state.tab!=='deep'||Number(state.deepType)!==2||Number(state.range)!==1||(typeof deepChosenDate==='function'&&deepChosenDate()!==current()))main.querySelectorAll('.dp294-steps').forEach(e=>{if(state.tab!=='home')e.remove()});
 if(state.tab==='health'){const page=main.querySelector('.dp1075-health-page');if(!page)return;const api=root.DeepPetCare286;let vals={food:0,med:0,vaccines:0,deworming:0,'recovery-care':0},o=null;if(!selectedBlank()&&api){o=api.snapshot();const showroom=root.DeepPetPresentationMode299?.eligible?.()===true; if(showroom){o={...o,showroom:true,vax:typeof allVaxForDog==='function'?allVaxForDog():o.vax,worms:typeof root.dpWormEffectiveReminders==='function'?[...o.worms,...root.dpWormEffectiveReminders()]:o.worms}; const hist=state.carePlanHistoryByPet?.[String(state.dog)]||[];if(!o.recoveryActive&&hist.some(h=>h.sample===true||/^dp-showcase-recovery-/.test(h.id||'')))o={...o,showroomRecoveryHistory:true};}vals=completeness({...o,explicitNoMed:api.calculate(o).explicitNoMed});}
 const care=page.querySelector('.dp1063-care-list')||page; const managementRows=key=>Array.from(care.querySelectorAll(`[data-action="health-detail"][data-page="${key}"]`)).filter(el=>!el.closest('.dp-upcoming-action,.care-action')); const allowed=new Set(Object.keys(vals).map(key=>managementRows(key)[0]).filter(Boolean)); page.querySelectorAll('.dp294-meter').forEach(e=>{const host=e.closest('[data-action="health-detail"]');if(!allowed.has(host))e.remove();});
 for(const [key,value] of Object.entries(vals)){const host=managementRows(key)[0];if(host){const inner=host.querySelector('.grow,.dp1072-food-copy')||host;host.classList.add('dp301-care-row');let html=meter(key,value);if(key==='recovery-care'&&!o?.recoveryActive&&!o?.showroomRecoveryHistory)html+=`<small class="dp300-optional">${L('尚無進行中的恢復計畫，無需為完成度而新增。','暂无进行中的恢复计划，无需为完成度而新增。','No active recovery plan; no entry required.','진행 중인 회복 계획 없음 · 기록 불필요')}</small>`;upsert(inner,'dp294-meter',html);}}
 const card=page.querySelector('.dp941-prevention');if(card){let note=card.querySelector('.dp1041-prevention-intro');if(!note){note=document.createElement('p');note.className='dp1041-prevention-intro';card.querySelector('.dp941-prevention-heading')?.after(note);}const pet=selectedBlank()?null:currentDog();const height=Number(pet?.heightCm);const hasHeight=Number.isFinite(height)&&height>0;const dog=pet?.species==='dog';let noteText=L('DeepPet 依品種、年齡、體重和健康紀錄提供建議。','DeepPet 根据品种、年龄、体重和健康记录提供建议。','DeepPet uses breed, age, weight and health records to suggest what to watch.','DeepPet은 품종, 나이, 체중과 건강 기록을 바탕으로 안내해요.','DeepPet は品種、年齢、体重と健康記録に基づき提案します。');if(hasHeight)noteText+=' '+(dog?L('肩高','肩高','Shoulder height','어깨높이','体高'):L('身高','身高','Height','키','体高'))+' '+height+' cm';if(note.textContent!==noteText)note.textContent=noteText;}

 }
 if(state.tab==='home')syncSteps();
 }catch(e){root.DeepPetExperience294Error=String(e);if(!root.__dp294Error){root.__dp294Error=true;console.error('DeepPet experience 294',e);}}finally{running=false;}}
function syncSteps(){if(root.__dpBooting||root.__dp299Switching||state.dpExternalPublic||state.tab!=='home'||state.detail)return;const page=document.querySelector('#app #main-scroll .home-page-v30');if(!page)return;const n=stepValue(),demo=n===null&&root.DeepPetStepsView326?.previewAllowed?.()===true;const el=upsert(page,'dp294-steps',stepHTML(demo?4826:n,demo));const gps=page.querySelector('#dp-owner-gps-card');if(gps&&gps.previousElementSibling!==el)gps.before(el);}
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
