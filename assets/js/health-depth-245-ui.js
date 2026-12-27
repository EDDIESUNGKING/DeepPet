/* Only existing report text, no new cards or stylesheet. */
(function(root){'use strict';const U=root.DeepPetUnifiedDeep,D=root.DeepPetDepth245,L=(a)=>a[({zht:0,zh:1,en:2,ko:3})[state.lang]??2],F=Number.isFinite;
// Both measured and demonstration records use the canonical 20:00–08:00 rest period.
const nightHours=m=>{const n=m?.rest?.night;return n?.qualified===true&&F(n.hours)&&n.hours>=0&&n.hours<=12?n.hours:null;};

// R64. The report states baseline progress as of its final source date.
// Reuse the owner page's status. Never infer a baseline from the report length.
function reportBaseline(d){
 const p=state.dog,meta=d.dp245,stat=meta?.stat,mode=stat?.sourceMode;
 if(!d.sensor||!d.valid?.length||!meta||meta.pet!==p||stat?.ownerConflict||
    state.emptyPreview||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.()||
    !root.DeepPetPrivacy375?.canShowRing?.(p)||!Number.isInteger(p)||p<0||
    ![1,7,30].includes(d.days)||d.latest!==iso(localDate())||stat?.asOf!==d.latest||
    !U.validBirthDate(d.latest)||d.latest>iso(new Date())||d.start!==U.dateAdd(d.latest,1-d.days)||
    stat.excludedSourceConflictDates?.length||stat.excludedInvalidDates?.includes(d.latest)||
    mode!==(dpUsesRealMeasurements(p)?'real':'synthetic')||d.real!==(mode==='real')||
    !d.valid.every(x=>meta.dates.includes(x.date)&&x.date>=d.start&&x.date<=d.latest))return null;
 const b=dp59BaselineView();
 if(!b||!!b.sample59!==(p===0&&mode==='synthetic')||!Number.isInteger(b.days))return null;
 if(!b.ready||b.days<14)return false;
 const days=b.window?.map(x=>x.date)||[],earliest=U.dateAdd(d.latest,-45);
 return days.length===14&&new Set(days).size===14&&days.every(day=>U.validBirthDate(day)&&day>=earliest&&day<=d.latest&&(!b.sample59||day<d.latest))?true:null;
}
function reportIdentity(host,d){
 const mode=d.dp245?.stat?.sourceMode,example=mode==='synthetic';
 const put=(sel,t)=>{const el=host.querySelector(sel);if(el)el.textContent=t;};
 const text=dp42Words;
 const labels=text(['個體基準','已建立','建立中','資料不足','未啟用'],['个体基准','已建立','建立中','资料不足','未启用'],['Personal baseline','Established','In progress','Not enough data','Unavailable'],['個別の基準','確立済み','作成中','記録不足','未使用'],['개별 기준','설정 완료','수집 중','기록 부족','사용 안 함']);
 put('.vet-patient-card>div:last-child small',labels[0]);
 put('.vet-patient-card>div:last-child b',labels[!d.sensor?4:d.baseline===true?1:d.baseline===false?2:3]);
 const period=example?text('範例期間','示例时段','Example dates','サンプル期間','예시 기간'):text('紀錄期間','记录时段','Record dates','記録期間','기록 기간');
 put('.vet-report-title>div:first-child>span',period+' · '+d.start+(d.start===d.latest?'':' — '+d.latest));
 if(example){
  put('.vet-report-tag',text('非實測 · 不作診斷','非实测 · 不作诊断','Not measured · Not for diagnosis','実測値ではありません・診断用不可','실측 아님 · 진단용 아님'));
  put('.vet-report-signoff span',text('範例紀錄，僅供參考','示例记录，仅供参考','Illustration only','サンプル記録','참고용 기록'));
 }
 if(state.lang==='ja'){
  put('.vet-report-title p','ペットの健康観察レポート');
  put('.vet-report-title h2','獣医師向けの受診記録');
  const species=host.querySelector('.vet-patient-card>div:nth-child(2) b'),age=host.querySelector('.vet-patient-card>div:nth-child(3) b');
  if(species)species.textContent=species.textContent.replace(/^Dog · /,'犬 · ').replace(/^Cat · /,'猫 · ');
  if(age)age.textContent=age.textContent.replace(' yr · ','歳 · ');
  const issued=host.querySelector('.vet-report-issued');
  if(issued?.firstChild?.nodeType===3)issued.firstChild.nodeValue='作成日';
  host.querySelectorAll('.vet-patient-card>div>small').forEach((n,i)=>{if(i<3)n.textContent=['名前','種類・品種','年齢・体重'][i];});
 }
}
const oldData=vetReportData;
vetReportData=function(...args){const d=oldData.apply(this,args);d.baseline=null;d.generated=iso(new Date());if(!d.sensor||!U.validBirthDate(d.latest))return d;const all=root.DeepPetSignalScoring?.getDaily(state.dog)||[],n=d.days,stat=U.period(all,n,'physiol',d.latest),start=U.dateAdd(d.latest,1-n),by=new Map();for(const row of all){if(row?.date<start||row?.date>d.latest||U.periodOwner(row)!==String(state.dog)||U.sourceKind(row)!==stat.sourceMode||stat.excludedInvalidDates.includes(row.date)||stat.excludedSourceConflictDates.includes(row.date)||stat.ownerConflict)continue;const a=by.get(row.date)||[];a.push(row);by.set(row.date,a);}const original=new Map((d.usable||[]).map(x=>[x.record?.date,x]));const records=[],usable=[];for(let i=0;i<n;i++){const date=U.dateAdd(start,i),a=by.get(date)||[],prev=original.get(date),m=a.length===1?(a[0].unified||a[0]):null;let record={date,idx:prev?.record?.idx},valid=false;if(m&&stat.sourceMode==='real'){const e=m.evidence?.complete||{};record={...record,heart:e.heart===true?m.details?.heart?.medianBpm:null,breath:e.breath===true?m.details?.breath?.medianPerMin:null,rmssd:e.hrv===true&&m.hrvVerified===true?m.hrv?.rmssd:null,sdnn:e.hrv===true&&m.hrvVerified===true?m.hrv?.sdnn:null,sleep:nightHours(m),activity:null,recovery:null};valid=['heart','breath','rmssd','sdnn','sleep'].some(k=>F(record[k]));}else if(m&&stat.sourceMode==='synthetic'&&prev?.valid){record={...prev.record,sleep:nightHours(m)};valid=['heart','breath','rmssd','sdnn','sleep','activity','recovery'].some(k=>F(record[k]));}records.push(record);usable.push({record,valid});}const report={...d,start,rows:records,usable,valid:usable.filter(x=>x.valid).map(x=>x.record),real:stat.sourceMode==='real'||(!stat.sourceMode&&d.real),dp245:{all,stat,pet:state.dog,dates:[...by].filter(([,a])=>a.length===1).map(([date])=>date).sort()}};report.baseline=reportBaseline(report);return report;};
const oldMetrics=vetMetricDefinitions;
vetMetricDefinitions=function(...args){return oldMetrics.apply(this,args).map(m=>m.key==='sleep'?{...m,title:L(['夜間安靜休息趨勢','夜间安静休息趋势','Overnight quiet rest','야간 안정 휴식 추세'])}:m);};
const oldContent=vetReportContent;
vetReportContent=function(d){const html=oldContent.call(this,d);if(!d.dp245||d.dp245.pet!==state.dog)return html;const host=document.createElement('div');host.innerHTML=html;reportIdentity(host,d);const p=host.querySelector('.vet-trend-section .vet-method-note');if(!p)return html;const {all,stat,dates}=d.dp245;const mode=stat.sourceMode;
 p.textContent=state.lang==='ja'?`実測日数 ${stat.sourceDays.real} 日、サンプル ${stat.sourceDays.synthetic} 日。${mode==='real'?'実測記録のみを使用しました。':mode==='synthetic'?'この期間の数値はサンプルです。':'利用できる記録がありません。'}記録のない日の値は補っていません。`:L([`本期間實測 ${stat.sourceDays.real} 天、非實測 ${stat.sourceDays.synthetic} 天。${mode==='real'?'只使用實測資料。':mode==='synthetic'?'以下為示意數據。':'目前沒有可用紀錄。'} 缺測日期不補值。`,`本期间实测 ${stat.sourceDays.real} 天、非实测 ${stat.sourceDays.synthetic} 天。${mode==='real'?'只使用实测数据。':mode==='synthetic'?'以下为示意数据。':'目前没有可用记录。'} 缺测日期不补值。`,`This period: ${stat.sourceDays.real} measured days and ${stat.sourceDays.synthetic} non-measured days. ${mode==='real'?'Only measured data are used.':mode==='synthetic'?'These records are not measured.':'No usable records.'} Missing days are not filled.`,`이 기간 실측 ${stat.sourceDays.real}일, 실측 아닌 기록 ${stat.sourceDays.synthetic}일. ${mode==='real'?'실측 자료만 사용합니다.':mode==='synthetic'?'예시 데이터입니다.':'사용 가능한 기록이 없습니다.'} 누락일은 채우지 않습니다.`]);
 // Existing report paragraph also carries dated observations. No new report section.
 const lines=[];for(const date of dates){const f=root.DeepPetTodaySummary237?.findings(all,date);if(f?.source!==mode)continue;for(const x of f.out||[]){const text=x.text.replace(/^今天|^今日|^Today,?\s*|^오늘\s*/,'');lines.push(`${date} · ${text}`);}
 if(mode!=='real')continue;const rows=D.appRows(state.dog,date,all),ref=f.m?.ref;if(!rows.length||!ref)continue;for(const e of U.waveformAlerts(date,rows,ref)){const r=root.DeepPetHealth240.followupFromRuns(rows,e,ref),kind=e.kind==='heart'?L(['心率','心率','Heart rate','심박수']):L(['呼吸','呼吸','Breathing rate','호흡수']),direction=e.type==='high'?L(['偏高','偏高','high','높음']):L(['偏低','偏低','low','낮음']),time=String(e.minute/60|0).padStart(2,'0')+':'+String(e.minute%60).padStart(2,'0');lines.push(`${date} ${time} · ${kind} ${direction} ${e.value} ${e.kind==='heart'?'BPM':L(['次/分','次/分','breaths/min','회/분'])} · ${L(['確認前持續','确认前持续','Observed before confirmation','확인 전 지속'])} ${e.secondsConfirmed} ${L(['秒','秒','sec','초'])}。 ${D.followupText(r,state.lang)}`);}}
 if(mode==='real'){p.append(document.createElement('br'),document.createTextNode(state.lang==='ja'?'心拍数と呼吸数は安静時の記録です。活動量や回復時間を確認できない場合は空欄です。':L(['心率和呼吸採用安靜時段的數值；沒有可靠的活動量或恢復時間就留空。','心率和呼吸采用安静时段的数值；没有可靠的活动量或恢复时间就留空。','Heart and breathing rates use quiet periods. Activity and recovery time are left blank when not verified.','심박수와 호흡수는 안정 시 기록을 사용합니다. 활동량과 회복 시간은 확인되지 않으면 표시하지 않습니다.'])));}
 if(lines.length){p.append(document.createElement('br'),document.createTextNode(L(['重要健康觀察：','重要健康观察：','Important health observations:','주요 건강 관찰:'])));for(const text of lines){p.append(document.createElement('br'),document.createTextNode(text));}}
 if(mode==='real'||(!mode&&d.real)){const footer=host.querySelector('.vet-report-footer>p');if(footer)footer.textContent=state.lang==='ja'?'健康観察の記録です。診断については獣医師にご相談ください。':L(['此報告為健康觀察紀錄，不是疾病診斷。如有實測數值，仍需獸醫判讀。','此报告为健康观察记录，不是疾病诊断。如有实测数值，仍需兽医判读。','This report records health observations, not diagnoses. Any available measured readings need veterinary interpretation.','건강 관찰 기록이며 진단이 아닙니다. 실측값이 있는 경우 수의사의 판단이 필요합니다.']);const sign=host.querySelector('.vet-report-signoff span');if(sign)sign.textContent=state.lang==='ja'?'健康観察':L(['健康觀察','健康观察','Health observations','건강 관찰']);}
 const footer=host.querySelector('.vet-report-footer>p');if(footer)footer.append(document.createTextNode(state.lang==='ja'?' 検査・投薬・お世話の記録はサンプルや手入力の可能性があります。受診前に内容をご確認ください。':' '+L(['體檢、用藥及照顧紀錄另有資料來源，可能是示例或自行填寫，未經本報告核實。就診前請確認為這隻寵物的真實紀錄。','体检、用药及照顾记录另有数据来源，可能是示例或自行填写，未经本报告核实。就诊前请确认为这只宠物的真实记录。','Exam, medication and care entries have separate sources and may be examples or self-entered. They are not verified by this report. Check that they are real records for this pet before a vet visit.','검진, 투약 및 돌봄 기록은 별도 출처이며 예시 또는 직접 입력한 내용일 수 있습니다. 이 보고서에서 검증하지 않았으므로 진료 전에 이 반려동물의 실제 기록인지 확인하세요.'])));
 return host.innerHTML;};
})(window);
