/* DeepPet V10.124 · owner-facing adaptive risk explanation engine.
 * Declarative 16 score bands + evidence-conditional scenario families.
 * No preset pet scores, diagnoses, unsupported symptoms or fabricated alerts.
 */
(function(root){'use strict';
 const finite=v=>typeof v==='number'&&Number.isFinite(v);
 const number=v=>finite(v)?(Math.round(v*10)/10).toFixed(1):'—';
 const bands=[
  [0,9,'E01',['極端高風險・最高監測警戒','EXTREME RISK · HIGHEST MONITORING ALERT','극단적 고위험 · 최고 감시 경고','極端な高リスク・最高度の監視警戒']],
  [10,19,'E02',['極端高風險・重大異常','EXTREME RISK · MAJOR DEVIATION','극단적 고위험 · 중대한 편차','極端な高リスク・重大な変化']],
  [20,29,'H01',['高風險・非常嚴重','HIGH RISK · VERY SEVERE CHANGE','고위험 · 매우 심한 변화','高リスク・非常に大きな変化']],
  [30,39,'H02',['高風險・顯著惡化','HIGH RISK · SUBSTANTIAL CHANGE','고위험 · 뚜렷한 변화','高リスク・著しい変化']],
  [40,49,'H03',['高風險・多項需優先核對','HIGH RISK · PRIORITY REVIEW','고위험 · 우선 확인','高リスク・優先的な確認']],
  [50,59,'H04',['高風險・不可忽略的偏離','HIGH RISK · IMPORTANT DEVIATION','고위험 · 무시할 수 없는 변화','高リスク・見過ごせない変化']],
  [60,64,'M01',['中風險・接近高風險界線','MODERATE RISK · NEAR HIGH-RISK BAND','중위험 · 고위험 경계에 근접','中リスク・高リスク帯に近い']],
  [65,69,'M02',['中風險・明顯偏離','MODERATE RISK · MARKED DIFFERENCE','중위험 · 뚜렷한 편차','中リスク・明確な差']],
  [70,74,'M03',['中風險・需要密切追蹤','MODERATE RISK · CLOSE FOLLOW-UP','중위험 · 면밀한 추적 필요','中リスク・注意深い追跡']],
  [75,79,'M04',['中風險・需要持續關注','MODERATE RISK · FOLLOW UP','중위험 · 지속 관찰','中リスク・経過観察']],
  [80,82,'L01',['低風險・接近中風險界線','LOW RISK · NEAR MODERATE BAND','저위험 · 중위험 경계에 근접','低リスク・中リスク帯に近い']],
  [83,85,'L02',['低風險・輕度偏離','LOW RISK · MILD DEVIATION','저위험 · 가벼운 편차','低リスク・軽い変化']],
  [86,89,'L03',['低風險・接近健康範圍','LOW RISK · NEAR HEALTHY BAND','저위험 · 건강 범위에 근접','低リスク・健康帯に近い']],
  [90,94,'N01',['健康・持續觀察','HEALTHY · CONTINUE ROUTINE CHECKS','건강 · 일상 관찰 지속','健康・通常の観察を継続']],
  [95,97,'N02',['健康・整體穩定','HEALTHY · GENERALLY STEADY','건강 · 전반적으로 안정','健康・おおむね安定']],
  [98,100,'N03',['健康・接近個體基準','HEALTHY · CLOSE TO REFERENCE','건강 · 기준에 근접','健康・基準に近い']]
 ].map(([lo,hi,id,labels])=>Object.freeze({lo,hi,id,labels}));
 // Real production inputs may be decimal scores. Normalizing before lookup
 // prevents gaps such as 9.5, but an invalid/out-of-range score is never rated.
 const whole=s=>finite(s)&&s>=0&&s<=100?Math.round(s):null;
 const risk=s=>{const n=whole(s);return n===null?-1:n<20?4:n<60?3:n<80?2:n<90?1:0;};
 const band=score=>{const n=whole(score);return n===null?null:bands.find(b=>n>=b.lo&&n<=b.hi)||null;};
 // Score-specific intervention intensity is distinct in all 16 bands.
 // The reading-specific reasons are selected separately from the rules below.
 const bandAdvice={
  E01:['【最高優先】極端偏離不可延後核對：現在先親眼看呼吸、意識、站立與精神，再逐項檢查有效讀數；若已有急症徵兆立即就醫。','HIGHEST PRIORITY: Inspect breathing, awareness and ability to stand now; verify valid readings. Emergency signs require emergency care.','최고 우선: 지금 호흡·의식·기립 상태와 유효 수치를 확인하고 응급 증상이 있으면 즉시 진료받으세요.','最優先：今の呼吸・意識・起立と有効な測定値を確認し、救急症状があれば直ちに受診してください。'],
  E02:['【極高度警戒】重大偏離應立刻再次核對安靜條件、配戴與多項讀數；如果異常仍在或精神變差，應儘快請獸醫評估。','EXTREME ALERT: Promptly recheck resting context, fit and multiple readings; promptly seek veterinary input if persistent or condition worsens.','극고위험: 안정 조건·착용·다수 측정값을 즉시 재확인하고 지속되면 신속히 진료받으세요.','極めて強い警戒：安静条件・装着・複数の記録を直ちに確認し、持続する場合は早期受診してください。'],
  H01:['【非常嚴重的監測偏離】請優先查明最差的測量項目及其變化幅度，暫停不必要的活動負荷，今天安排專業諮詢。','VERY SEVERE MONITORING DEVIATION: Review the largest measured changes first, avoid unnecessary exertion and arrange professional advice today.','매우 심한 감시 편차: 가장 큰 측정 변화부터 확인하고 무리한 활동을 피하며 오늘 상담하세요.','非常に大きな監視上の差：最大の変化を先に確認し、無理な運動を避けて当日相談してください。'],
  H02:['【顯著惡化警示】請把今天的實測與同條件基準並排查看，核對是否連續惡化；若反覆出現，盡快與獸醫討論。','SUBSTANTIAL CHANGE: Compare matched measurements side by side and check for repeated deterioration; contact a vet promptly if recurring.','현저한 변화: 같은 조건의 기준과 대조하고 반복 악화되면 빠르게 수의사에게 문의하세요.','著しい変化：同条件の基準と並べて比較し、反復して悪化する場合は早めに相談してください。'],
  H03:['【高優先檢查】多項記錄偏離時，先處理分數最低且有實際讀數支持的項目，再看是否同步影響休息與活動。','PRIORITY REVIEW: Start with the worst score supported by measured readings, then check coincident rest and activity changes.','우선 확인: 실제 수치로 뒷받침되는 가장 낮은 지표부터 보고 휴식·활동 변화를 함께 살피세요.','優先確認：実測に裏付けられた最低項目から確認し、休息と活動の変化も見てください。'],
  H04:['【不能忽略】已越過高風險界線；請確認是否測量條件改變，並安排近期追蹤，不能只用一句「略有偏差」帶過。','DO NOT DISMISS: This is below the high-risk boundary. Verify measurement context and arrange a near-term follow-up.','무시하지 마세요: 고위험 경계 아래이므로 측정 조건을 확인하고 조속히 재평가하세요.','見過ごさないでください：高リスクの境界を下回るため測定条件を確認し、早期に追跡してください。'],
  M01:['【接近高風險】請優先查看數值偏差最大的子項；若下次有效日繼續下降，應提高追蹤密度並諮詢獸醫。','NEAR HIGH RISK: Review the largest deviation; increase follow-up and seek advice if the next valid reading declines.','고위험에 근접: 가장 큰 편차를 확인하고 다음 유효 측정에서 더 악화되면 상담하세요.','高リスクに近い状態：最大の差を確認し、次の有効記録でも低下するなら相談してください。'],
  M02:['【中度但明顯】對照同一寵物的有效基準，特別留意是否有不只一項同步偏離，近期重新測量確認。','MARKED MODERATE CHANGE: Compare personal reference and check whether more than one measure changed together; recheck soon.','뚜렷한 중간 위험: 개별 기준과 비교하고 여러 지표 동시 변화를 확인한 뒤 조속히 재측정하세요.','明確な中程度の変化：個体基準と複数項目を照合し、近いうちに再測定してください。'],
  M03:['【持續追蹤】有足夠偏離值得留意；在相同休息／活動條件下看下一批數據，記錄是否進一步下降。','CONTINUED FOLLOW-UP: Repeat under comparable rest/activity context and record whether the next reading worsens.','지속 추적: 유사한 휴식·활동 조건에서 다음 측정을 비교하며 악화 여부를 기록하세요.','継続追跡：同じ休息・活動条件で次の記録と比べ、悪化の有無を記録してください。'],
  M04:['【早期提醒】目前屬中風險較輕的區段；留意重複偏離與日常精神活動，不必因單次分數推定疾病。','EARLY MODERATE NOTICE: Watch for repeat deviations and daily activity; one score alone does not establish illness.','중위험 초기 알림: 반복 편차와 일상 활력을 관찰하고 점수 하나로 질병을 단정하지 마세요.','中リスクの早期通知：反復と日常の元気を観察し、単一の点数で病気とは判断しません。'],
  L01:['【低風險但接近中風險】留意有沒有新的子項一起下降，下一次有效資料請與今天並列比較。','LOW RISK NEAR MODERATE: Watch for additional declining sub-indices and compare the next valid reading.','중위험 경계에 가까운 저위험: 다른 지표 저하 여부를 살피고 다음 기록과 비교하세요.','中リスクに近い低リスク：他の項目の低下に注意し、次回の記録と比較してください。'],
  L02:['【輕度偏離】不需要因單次結果過度緊張，維持正常觀察，看看這項數字是否回到個體習慣。','MILD DEVIATION: Continue routine observation and see whether this measurement returns toward personal reference.','가벼운 편차: 평소 관찰을 유지하고 개인 기준으로 돌아오는지 확인하세요.','軽い変化：通常の観察を続け、個体基準に戻るか確認してください。'],
  L03:['【接近健康】整體變化輕微，保留讀數與日期，作為未來比較的參考。','NEAR HEALTHY: Keep the dated measurement as reference for future comparison.','건강 범위에 근접: 날짜와 수치를 보관해 다음 비교에 활용하세요.','健康域に近い状態：日付と測定値を残し、次回比較に役立ててください。'],
  N01:['【健康範圍】繼續規律觀察，若後續有持續改變再對照個體平常水準。','HEALTHY RANGE: Continue routine checks and compare any persistent later change with personal baseline.','건강 범위: 일상 확인을 이어 가고 변화가 지속되면 개별 기준과 비교하세요.','健康範囲：通常の確認を続け、持続する変化があれば個体基準と比較してください。'],
  N02:['【整體穩定】目前監測分數與既有參考相近，照常維持休息與活動紀錄即可。','GENERALLY STEADY: The monitoring score is close to reference; maintain normal rest/activity tracking.','전반적으로 안정: 평소 휴식·활동 기록을 유지하세요.','概ね安定：通常どおり休息と活動の記録を続けてください。'],
  N03:['【接近最佳區間】目前沒有由此項分數顯示的明顯偏離；維持正常觀察，毋須額外警報。','CLOSE TO TOP BAND: No material deviation is indicated by this score; continue routine checks without extra alarm.','최상위 구간에 근접: 이 점수에서 뚜렷한 편차가 보이지 않아 일상 관찰을 유지하세요.','最上位帯に近い状態：この点数では大きな変化は示されず、通常の観察を続けてください。']
 };
 const T=(c,tw,en,ko,ja)=>c.translate(tw,en,ko,ja);
 const val=(c,k)=>c.features?.[k];
 const ref=(c,k)=>c.references?.[k];
 const shift=(c,k)=>finite(val(c,k))&&finite(ref(c,k))&&ref(c,k)>0?
  Math.round(100*(val(c,k)-ref(c,k))/ref(c,k)):null;
 const drop=(c,k)=>finite(shift(c,k))?-shift(c,k):null;
 const available=(c,k)=>finite(val(c,k))&&finite(ref(c,k))&&ref(c,k)>0;
 const sub=c=>Object.entries(c.scores||{}).filter(([k,v])=>
  ['heart','breath','hrv','stable','sleep','energy','recovery','calm'].includes(k)&&finite(v));
 const count=(c,a,b)=>sub(c).filter(([,v])=>v>=a&&v<b).length;
 const has=(c,...names)=>names.includes(c.key);
 const between=(c,a,b)=>c.risk>=a&&c.risk<=b;
 const isOneDayApart=(a,b)=>a&&b&&/\d{4}-\d{2}-\d{2}/.test(a)&&/\d{4}-\d{2}-\d{2}/.test(b)&&
  (Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))===86400000;
 function trailing(c){return (c.history||[]).filter(x=>x?.date<=c.date&&finite(x.scores?.[c.key])).sort((a,b)=>a.date.localeCompare(b.date));}
 const prev=c=>trailing(c).filter(x=>x.date<c.date).at(-1)||null;
 const transition=c=>{const old=prev(c)?.scores?.[c.key];return finite(old)?Math.round(c.score-old):null;};
 const groupOf=id=>id.includes('heart')?'heart':id.includes('breath')?'breath':
  id.includes('sleep')?'sleep':id.includes('hrv')?'hrv':id.includes('energy')?'energy':
  id.includes('recovery')?'recovery':id.includes('stability')?'stability':id;
 const make=(id,keys,minRisk,priority,test,copy)=>({id,keys,minRisk,priority,test,copy,group:groupOf(id)});
 const rules=[
  make('heart-rising-over40',['heart','cardio','calm','rhythm'],2,110,c=>shift(c,'quietHeartRate')>=40,
   c=>T(c,`【安靜心率大幅上升】${number(val(c,'quietHeartRate'))} bpm，參考 ${number(ref(c,'quietHeartRate'))} bpm，增幅 ${shift(c,'quietHeartRate')}%。這是安靜時也存在的巨大差距；請核實寵物是否真正安靜、佩戴是否正常及當下精神與呼吸。`,`RESTING HEART RATE SHARPLY HIGHER: ${number(val(c,'quietHeartRate'))} versus ${number(ref(c,'quietHeartRate'))} bpm (+${shift(c,'quietHeartRate')}%). Verify true rest, collar contact, current breathing and alertness.`,`안정 시 심박이 ${number(val(c,'quietHeartRate'))}bpm으로 기준 ${number(ref(c,'quietHeartRate'))}보다 ${shift(c,'quietHeartRate')}% 높습니다. 안정 상태·착용·호흡을 확인하세요.`,`安静時心拍${number(val(c,'quietHeartRate'))}bpm、基準${number(ref(c,'quietHeartRate'))}bpmより${shift(c,'quietHeartRate')}%高い状態です。安静条件と呼吸を確認してください。`)),
  make('heart-rising-over20',['heart','cardio','calm','rhythm'],1,72,c=>shift(c,'quietHeartRate')>=20,
   c=>T(c,`休息時心率每分鐘 ${number(val(c,'quietHeartRate'))} 次，比參考值 ${number(ref(c,'quietHeartRate'))} 次高 ${shift(c,'quietHeartRate')}%。下次休息時再看看。`,`Resting heart rate was ${number(val(c,'quietHeartRate'))} bpm, ${shift(c,'quietHeartRate')}% above the reference of ${number(ref(c,'quietHeartRate'))} bpm. Check again at rest.`,`쉴 때 심박수가 분당 ${number(val(c,'quietHeartRate'))}회로 기준 ${number(ref(c,'quietHeartRate'))}회보다 ${shift(c,'quietHeartRate')}% 높아요. 다음에 쉴 때 다시 확인해 주세요.`,`安静時の心拍数は毎分${number(val(c,'quietHeartRate'))}回で、目安の${number(ref(c,'quietHeartRate'))}回より${shift(c,'quietHeartRate')}%高めです。次に休むときも確認しましょう。`)),
  make('heart-falling-over20',['heart','cardio','calm','rhythm'],1,86,c=>drop(c,'quietHeartRate')>=20,
   c=>T(c,`休息時心率每分鐘 ${number(val(c,'quietHeartRate'))} 次，比參考值低 ${drop(c,'quietHeartRate')}%。看看當時是否正在睡覺、項圈有沒有戴好，也留意現在的精神和活動。`,`Resting heart rate was ${number(val(c,'quietHeartRate'))} bpm, ${drop(c,'quietHeartRate')}% below the reference. Check if your pet was asleep, how the collar fits and how active your pet is now.`,`쉴 때 심박수가 분당 ${number(val(c,'quietHeartRate'))}회로 기준보다 ${drop(c,'quietHeartRate')}% 낮아요. 당시 잠들어 있었는지, 목걸이가 잘 맞는지, 지금 활력이 어떤지 살펴보세요.`,`安静時の心拍数は毎分${number(val(c,'quietHeartRate'))}回で、目安より${drop(c,'quietHeartRate')}%低めです。眠っていたか、首輪のずれがないか、今の元気も確認しましょう。`)),
  make('breath-rising-over40',['breath','cardio','calm'],2,112,c=>shift(c,'quietBreathRate')>=40,
   c=>T(c,`休息時呼吸每分鐘 ${number(val(c,'quietBreathRate'))} 次，比參考值 ${number(ref(c,'quietBreathRate'))} 次快 ${shift(c,'quietBreathRate')}%。現在就看胸腹起伏。若呼吸費力、張口喘氣、牙齦發藍或突然倒下，請立即聯絡獸醫急診。`,`Resting breathing was ${number(val(c,'quietBreathRate'))} breaths/min, ${shift(c,'quietBreathRate')}% above the reference of ${number(ref(c,'quietBreathRate'))}. Check breathing now. Get emergency veterinary care immediately for laboured breathing, gasping with an open mouth, blue gums or collapse.`,`쉴 때 호흡이 분당 ${number(val(c,'quietBreathRate'))}회로 기준 ${number(ref(c,'quietBreathRate'))}회보다 ${shift(c,'quietBreathRate')}% 빨라요. 지금 호흡을 확인하세요. 숨쉬기 힘들거나 입을 벌리고 헐떡이거나 잇몸이 파래지거나 쓰러지면 즉시 동물병원에서 응급 진료를 받으세요.`,`安静時の呼吸は毎分${number(val(c,'quietBreathRate'))}回で、目安の${number(ref(c,'quietBreathRate'))}回より${shift(c,'quietBreathRate')}%速くなっています。今すぐ呼吸を見てください。息苦しそう、口を開けてあえぐ、歯ぐきが青い、倒れた場合は直ちに動物病院で救急診療を受けてください。`)),
  make('breath-rising-over20',['breath','cardio','calm'],1,74,c=>shift(c,'quietBreathRate')>=20,
   c=>T(c,`休息時呼吸每分鐘 ${number(val(c,'quietBreathRate'))} 次，比參考值快 ${shift(c,'quietBreathRate')}%。剛活動過、天熱或興奮都可能影響呼吸，請在安靜休息時再看一次。`,`Resting breathing was ${number(val(c,'quietBreathRate'))} breaths/min, ${shift(c,'quietBreathRate')}% above the reference. Exercise, heat or excitement can affect breathing. Check again at rest.`,`쉴 때 호흡이 분당 ${number(val(c,'quietBreathRate'))}회로 기준보다 ${shift(c,'quietBreathRate')}% 빨라요. 운동이나 더위, 흥분의 영향이 없는지 살피고 편히 쉴 때 다시 확인해 주세요.`,`安静時の呼吸は毎分${number(val(c,'quietBreathRate'))}回で、目安より${shift(c,'quietBreathRate')}%速めです。運動や暑さ、興奮の影響がないか、ゆっくり休んでいるときにもう一度確認しましょう。`)),
  make('breath-falling-over20',['breath','cardio','calm'],1,85,c=>drop(c,'quietBreathRate')>=20,
   c=>T(c,`休息時呼吸每分鐘 ${number(val(c,'quietBreathRate'))} 次，比參考值慢 ${drop(c,'quietBreathRate')}%。請確認當時是否在睡覺、胸腹起伏是否正常，以及項圈有沒有戴好。只看呼吸次數無法診斷疾病。`,`Resting breathing was ${number(val(c,'quietBreathRate'))} breaths/min, ${drop(c,'quietBreathRate')}% below the reference. Check whether your pet was asleep, their chest moves normally and the collar fits. Breathing rate alone cannot diagnose illness.`,`쉴 때 호흡이 분당 ${number(val(c,'quietBreathRate'))}회로 기준보다 ${drop(c,'quietBreathRate')}% 느려요. 잠들어 있었는지, 가슴과 배가 평소처럼 움직이는지, 목걸이가 잘 맞는지 확인하세요. 호흡수만으로 질병을 알 수 없어요.`,`安静時の呼吸は毎分${number(val(c,'quietBreathRate'))}回で、目安より${drop(c,'quietBreathRate')}%ゆっくりです。眠っていたか、胸やお腹がいつも通り動くか、首輪のずれがないか確認しましょう。呼吸数だけで病気は判断できません。`)),
  make('hrv-both-falling',['hrv','stable','cardio','calm','rhythm'],2,98,c=>drop(c,'rmssd')>=30&&drop(c,'sdnn')>=30,
   c=>T(c,`心跳間隔的變化比平常小。短時間內的變化（RMSSD）為 ${number(val(c,"rmssd"))} 毫秒，低 ${drop(c,"rmssd")}%。整段記錄的變化（SDNN）為 ${number(val(c,"sdnn"))} 毫秒，低 ${drop(c,"sdnn")}%。單看這兩項無法判斷是否有心律不整。`,`Time between beats varied less than usual, both over short periods (RMSSD ${number(val(c,"rmssd"))} ms, down ${drop(c,"rmssd")}%) and across the recording (SDNN ${number(val(c,"sdnn"))} ms, down ${drop(c,"sdnn") }%). These readings alone cannot diagnose an irregular heartbeat.`,`심장 박동 사이의 간격이 평소보다 덜 달라졌어요. 짧은 시간의 변화(RMSSD)는 ${number(val(c,"rmssd"))}ms로 ${drop(c,"rmssd")}% 낮고, 기록 전체의 변화(SDNN)는 ${number(val(c,"sdnn"))}ms로 ${drop(c,"sdnn")}% 낮아요. 이 두 수치만으로 부정맥을 판단할 수 없어요.`,`心拍の間隔の変化がいつもより小さくなりました。短時間の変化（RMSSD）は${number(val(c,"rmssd"))}ミリ秒で${drop(c,"rmssd")}%低く、記録全体の変化（SDNN）は${number(val(c,"sdnn"))}ミリ秒で${drop(c,"sdnn")}%低めです。これだけでは不整脈かどうかはわかりません。`)),
  make('hrv-rmssd-falling',['hrv','cardio','calm'],1,76,c=>drop(c,'rmssd')>=20,
   c=>T(c,`短時間內心跳間隔的變化（RMSSD）比參考值小 ${drop(c,'rmssd')}%。請一起看看當天的休息、心率和項圈配戴情況，單看這項無法診斷疾病。`,`Short-term changes in the time between beats (RMSSD) were ${drop(c,'rmssd')}% below the reference. Check rest, heart rate and collar fit. This alone cannot diagnose illness.`,`짧은 시간 동안 심장 박동 간격의 변화(RMSSD)가 기준보다 ${drop(c,'rmssd')}% 작아요. 휴식, 심박수, 목걸이 착용 상태를 함께 살펴보세요. 이 수치만으로 질병을 판단할 수 없어요.`,`短時間の心拍間隔の変化（RMSSD）が目安より${drop(c,'rmssd')}%小さくなりました。休息や心拍数、首輪のずれも確認しましょう。これだけでは病気を判断できません。`)),
  make('stability-pattern-lower',['stable','rhythm','cardio'],1,79,c=>drop(c,'sdnn')>=25,
   c=>T(c,`整段記錄中心跳間隔的變化（SDNN）比參考值小 ${drop(c,'sdnn')}%。單看這項無法判斷是否有心律不整。`,`Across the recording, variation in the time between beats (SDNN) was ${drop(c,'sdnn')}% below the reference. This alone cannot diagnose an irregular heartbeat.`,`전체 기록에서 심장 박동 간격의 변화(SDNN)가 기준보다 ${drop(c,'sdnn')}% 작아요. 이것만으로는 부정맥을 판단할 수 없어요.`,`記録全体での心拍間隔の変化（SDNN）は目安より${drop(c,'sdnn')}%小さくなりました。これだけでは不整脈かどうかはわかりません。`)),
  make('stability-real-rhythm',['stable','rhythm'],2,90,c=>c.source==='20hz-waveform'&&available(c,'quietRhythm')&&Math.abs(shift(c,'quietRhythm'))>=30,
   c=>T(c,`休息時的心搏節奏指標為 ${number(val(c,'quietRhythm'))}，和參考值相差 ${Math.abs(shift(c,'quietRhythm'))}%。請看看心跳記錄是否完整、項圈有沒有戴好。單看這項無法判斷是否有心律不整。`,`The resting heartbeat rhythm reading was ${number(val(c,'quietRhythm'))}, a ${Math.abs(shift(c,'quietRhythm'))}% difference from the reference. Check the heart recording for gaps and check collar fit. This alone cannot diagnose an irregular heartbeat.`,`쉴 때 심박 리듬 수치는 ${number(val(c,'quietRhythm'))}로 기준과 ${Math.abs(shift(c,'quietRhythm'))}% 차이가 있어요. 기록이 끊겼는지, 목걸이가 잘 맞는지 확인하세요. 이것만으로 부정맥을 판단할 수 없어요.`,`安静時の心拍リズムの値は${number(val(c,'quietRhythm'))}で、目安と${Math.abs(shift(c,'quietRhythm'))}%の差があります。記録の途切れや首輪のずれを確認してください。これだけでは不整脈かどうかはわかりません。`)),
  make('sleep-duration-down40',['sleep','energy','activityRecovery','calm'],2,103,c=>drop(c,'restHours')>=40,
   c=>T(c,`休息了 ${number(val(c,'restHours'))} 小時，比參考的 ${number(ref(c,'restHours'))} 小時少 ${drop(c,'restHours')}%。看看夜裡是否常起身或睡得不舒服，並留意精神和呼吸。單靠項圈記錄無法確定原因。`,`Rest lasted ${number(val(c,'restHours'))} hours, ${drop(c,'restHours')}% less than the reference of ${number(ref(c,'restHours'))} hours. Check for frequent waking or discomfort and watch breathing and alertness. The collar alone cannot tell you why.`,`휴식이 ${number(val(c,'restHours'))}시간으로 기준 ${number(ref(c,'restHours'))}시간보다 ${drop(c,'restHours')}% 줄었어요. 밤에 자주 깨거나 불편해했는지, 호흡과 활력은 어떤지 확인하세요. 목걸이 기록만으로는 원인을 알 수 없어요.`,`休息は${number(val(c,'restHours'))}時間で、目安の${number(ref(c,'restHours'))}時間より${drop(c,'restHours')}%短くなりました。何度も起きたり寝苦しそうにしたりしていないか、元気や呼吸も確認してください。首輪の記録だけでは原因はわかりません。`)),
  make('sleep-duration-down15',['sleep','energy','activityRecovery','calm'],1,67,c=>drop(c,'restHours')>=15,
   c=>T(c,`休息約 ${number(val(c,'restHours'))} 小時，比參考值少 ${drop(c,'restHours')}%。下一晚看看是否回到平常的休息時間。`,`Rest lasted about ${number(val(c,'restHours'))} hours, ${drop(c,'restHours')}% less than the reference. Check if rest returns to normal the next night.`,`휴식은 약 ${number(val(c,'restHours'))}시간으로 기준보다 ${drop(c,'restHours')}% 짧았어요. 다음 날 밤에는 평소만큼 쉬는지 살펴보세요.`,`休息は約${number(val(c,'restHours'))}時間で、目安より${drop(c,'restHours')}%短めでした。次の夜はいつも通り休めるか見てみましょう。`)),
  make('sleep-interruption-context',['sleep','energy','activityRecovery'],2,78,c=>finite(c.restInterruptions)&&c.restInterruptions>=5,
   c=>window.DeepPetSleep49.words('留意牠休息時是否容易被打擾，醒來後精神如何。','留意它休息时是否容易被打扰，醒来后精神如何。','Notice any disturbances during rest and how your pet feels after waking.','休んでいるときに邪魔が入っていないか、起きた後に元気があるかを見ましょう。','쉴 때 방해받지 않는지, 깨어난 뒤 활력이 있는지 살펴보세요.')),
  make('energy-movement-down40',['energy','activityRecovery'],2,101,c=>drop(c,'activity')>=40||drop(c,'motionMean')>=40,
   c=>{const name=drop(c,'activity')>=40?'activity':'motionMean';return T(c,`活動量為 ${number(val(c,name))}，比參考值少 ${drop(c,name)}%。請留意牠是否不願起身，或走動時比平常吃力。`,`Activity measured ${number(val(c,name))}, down ${drop(c,name)}% from the reference. Watch for reluctance to get up or difficulty moving.`,`활동량은 ${number(val(c,name))}로 기준보다 ${drop(c,name)}% 줄었어요. 일어나려 하지 않거나 움직이기 힘들어하는지 확인해 주세요.`,`活動量は${number(val(c,name))}で、目安より${drop(c,name)}%減っています。立ちたがらない、動きづらそうなどの様子がないか確認しましょう。`)}),
  make('energy-movement-down15',['energy','activityRecovery'],1,68,c=>drop(c,'activity')>=15||drop(c,'motionMean')>=15,
   c=>{const name=drop(c,'activity')>=15?'activity':'motionMean';return T(c,`活動量比參考值少 ${drop(c,name)}%。接下來幾天也請留意活動、睡眠和精神。`,`Activity was ${drop(c,name)}% below the reference. Watch movement, sleep and energy over the next few days.`,`활동량이 기준보다 ${drop(c,name)}% 줄었어요. 며칠간 활동량과 수면, 활력을 지켜보세요.`,`活動量が目安より${drop(c,name)}%減っています。数日間は活動量や睡眠、元気も見てみましょう。`)}),
  make('recovery-decline40',['recovery','activityRecovery'],2,105,c=>drop(c,'recoveryDrop')>=40,
   c=>T(c,`活動結束兩分鐘後，心率每分鐘下降 ${number(val(c,'recoveryDrop'))} 次，比類似活動後的 ${number(ref(c,'recoveryDrop'))} 次少 ${drop(c,'recoveryDrop')}%。請停止額外運動，確認活動強度和項圈記錄是否正常。`,`In two minutes after activity, heart rate fell ${number(val(c,'recoveryDrop'))} bpm, ${drop(c,'recoveryDrop')}% less than the usual ${number(ref(c,'recoveryDrop'))} bpm after similar activity. Stop extra exercise. Check activity intensity and the collar recording.`,`활동 후 2분간 심박수가 분당 ${number(val(c,'recoveryDrop'))}회 줄어 평소의 ${number(ref(c,'recoveryDrop'))}회보다 감소 폭이 ${drop(c,'recoveryDrop')}% 작아요. 추가 운동을 멈추고 활동 강도와 목걸이 기록을 확인하세요.`,`活動後2分で心拍数が毎分${number(val(c,'recoveryDrop'))}回下がり、同じ程度の活動後の${number(ref(c,'recoveryDrop'))}回より下がり幅が${drop(c,'recoveryDrop')}%小さくなりました。追加の運動をやめ、運動の強さと首輪の記録を確認してください。`)),
  make('recovery-decline15',['recovery','activityRecovery'],1,66,c=>drop(c,'recoveryDrop')>=15,
   c=>T(c,`活動後兩分鐘內，心率下降幅度比類似活動後少 ${drop(c,'recoveryDrop')}%。請留意是否反覆出現，單次記錄無法診斷疾病。`,`Heart rate fell ${drop(c,'recoveryDrop')}% less in two minutes than after similar activity. Watch for a repeat. One reading cannot diagnose illness.`,`활동 후 2분간 심박수 감소 폭이 비슷한 활동 후보다 ${drop(c,'recoveryDrop')}% 작아요. 반복되는지 살펴보세요. 한 번의 기록으로 질병을 판단할 수 없어요.`,`活動後2分間の心拍数の下がり幅が同じ程度の活動後より${drop(c,'recoveryDrop')}%小さめです。繰り返すか確認しましょう。1回の記録だけで病気は判断できません。`)),
  make('calm-multiple-resting-changes',['calm','cardio'],2,96,c=>shift(c,'quietHeartRate')>=20&&shift(c,'quietBreathRate')>=20,
   c=>T(c,`休息時心率比參考值高 ${shift(c,'quietHeartRate')}%，呼吸也快 ${shift(c,"quietBreathRate")}%。請留意是否呼吸費力、精神變差，並確認項圈戴好。`,`At rest, heart rate was ${shift(c,'quietHeartRate')}% above the reference and breathing was ${shift(c,"quietBreathRate")}% faster. Check breathing effort, alertness and collar fit.`,`쉴 때 심박수는 기준보다 ${shift(c,'quietHeartRate')}% 높고 호흡은 ${shift(c,"quietBreathRate")}% 빨라요. 호흡이 힘든지, 활력이 떨어졌는지, 목걸이가 잘 맞는지 살펴보세요.`,`安静時の心拍数が目安より${shift(c,'quietHeartRate')}%高く、呼吸も${shift(c,"quietBreathRate")}%速めです。息苦しさや元気のなさ、首輪のずれを確認しましょう。`)),
  make('burden-many-severe',['cardio','activityRecovery','calm','rhythm','heart','breath','sleep','energy','hrv','stable'],3,88,c=>count(c,0,60)>=5,
   c=>T(c,`有 ${count(c,0,60)} 項低於 60 分。這些變化可能彼此相關，請逐項查看當天的記錄。`,`${count(c,0,60)} scores were below 60. These changes may be related. Review each reading for that day.`,`${count(c,0,60)}개 항목이 60점 미만이에요. 서로 관련된 변화일 수 있으니 해당 날짜의 기록을 하나씩 살펴보세요.`,`${count(c,0,60)}項目が60点未満でした。変化が互いに関係していることもあるので、当日の記録を一つずつ確認しましょう。`)),
  make('burden-severe-and-moderate',['cardio','activityRecovery','calm','rhythm','heart','breath','sleep','energy'],3,87,c=>count(c,0,60)>=2&&count(c,60,80)>=3,
   c=>T(c,`有 ${count(c,0,60)} 項高風險和 ${count(c,60,80)} 項中風險。請先看高風險項目，再查看其他變化。`,`${count(c,0,60)} scores showed high risk and ${count(c,60,80)} showed moderate risk. Review the high-risk items first, then the other changes.`,`고위험 ${count(c,0,60)}개, 중위험 ${count(c,60,80)}개예요. 고위험 항목부터 살핀 뒤 다른 변화도 확인하세요.`,`高リスクが${count(c,0,60)}項目、中リスクが${count(c,60,80)}項目です。高リスクの項目から順に確認しましょう。`)),
  make('trend-sharp-daily-drop',['heart','breath','hrv','stable','sleep','energy','recovery','calm','cardio','activityRecovery','rhythm'],2,83,c=>finite(transition(c))&&transition(c)<=-20,
   c=>T(c,`${c.keyName} 從 ${prev(c).date} 的 ${prev(c).scores[c.key]} 分降至 ${c.date} 的 ${c.score} 分，下降 ${Math.abs(transition(c))} 分。單靠分數無法診斷疾病。`,`${c.keyName} fell ${Math.abs(transition(c))} points, from ${prev(c).scores[c.key]} on ${prev(c).date} to ${c.score} on ${c.date}. A score alone cannot diagnose illness.`,`${prev(c).date} ${prev(c).scores[c.key]}점에서 ${c.date} ${c.score}점으로 ${Math.abs(transition(c))}점 떨어졌어요. 점수만으로 질병을 판단할 수 없어요.`,`${prev(c).date}の${prev(c).scores[c.key]}点から${c.date}の${c.score}点へ${Math.abs(transition(c))}点下がりました。点数だけでは病気を判断できません。`)),
  make('trend-sustained-two-days',['heart','breath','hrv','stable','sleep','energy','recovery','calm','cardio','activityRecovery','rhythm'],3,89,c=>{const a=trailing(c),p=a.at(-2),n=a.at(-1);return p&&n&&isOneDayApart(p.date,n.date)&&p.scores[c.key]<60&&n.scores[c.key]<60;},
   c=>T(c,`連續兩天低於 60 分（${prev(c).date} 為 ${prev(c).scores[c.key]} 分，${c.date} 為 ${c.score} 分）。請查看最新記錄。`,`Scores were below 60 for two days in a row (${prev(c).scores[c.key]} on ${prev(c).date} and ${c.score} on ${c.date}). Check the latest readings.`,`${prev(c).date} ${prev(c).scores[c.key]}점, ${c.date} ${c.score}점으로 이틀 연속 60점 미만이에요. 최근 기록을 확인하세요.`,`${prev(c).date}は${prev(c).scores[c.key]}点、${c.date}は${c.score}点と、2日続けて60点未満でした。最新の記録を確認しましょう。`)),
  make('trend-improving-after-low',['heart','breath','hrv','stable','sleep','energy','recovery','calm','cardio','activityRecovery','rhythm'],1,80,c=>{const p=prev(c)?.scores?.[c.key];return finite(p)&&p<60&&c.score>=60&&c.score-p>=10;},
   c=>T(c,`${c.keyName} 從 ${prev(c).scores[c.key]} 分回升到 ${c.score} 分，提高 ${transition(c)} 分。請繼續留意接下來的變化。`,`${c.keyName} rose ${transition(c)} points from ${prev(c).scores[c.key]} to ${c.score}. Keep watching to see if the improvement lasts.`,`${prev(c).scores[c.key]}점에서 ${c.score}점으로 ${transition(c)}점 올랐어요. 계속 나아지는지 살펴보세요.`,`${prev(c).scores[c.key]}点から${c.score}点に${transition(c)}点上がりました。今後の変化も見ていきましょう。`)),
  make('signal-missing-reference',['heart','breath','hrv','stable','sleep','energy','recovery','calm'],2,52,c=>!Object.values(c.references||{}).some(finite),
   c=>T(c,`目前記錄還不夠，暫時無法比較這天和平常的差別。`,`There are not enough records yet to compare this day with your pet’s usual pattern.`,`아직 기록이 부족해 이날과 평소를 비교하기 어려워요.`,`まだ記録が少ないため、この日と普段の様子を比べることができません。`))
 ];
 function describe(input){
  const c={...input,risk:risk(input.score)};
  const b=band(c.score);
  if(!b||!c.translate)return {band:null,lines:[],rules:[]};
  const current=(c.isCurrent&&c.days===1);
  const t=T(c,b.labels[0],b.labels[1],b.labels[2],b.labels[3]);
  const suffix=current?T(c,'當日','today','당일','当日'):T(c,'所選記錄日','recorded date','선택 기록일','選択記録日');
  const bandLine=T(c,`【${t}】${suffix} ${c.date} 的${c.keyName}為 ${c.score}/100。請按照下面的實際測量差距與變化趨勢判讀，監測分數本身不等於疾病確診。`,
   `${t}: ${c.keyName} ${c.score}/100 on ${c.date}. Check actual readings and trends below; a monitoring score is not a disease diagnosis.`,
   `${t}: ${c.date} ${c.keyName} ${c.score}/100점입니다. 아래 실제 측정값과 추세를 확인하세요. 점수는 진단이 아닙니다.`,
   `${t}：${c.date}の${c.keyName}は${c.score}/100点。下記の実測値と傾向を確認してください。得点だけでは診断できません。`);
  const scoreAdvice=T(c,...bandAdvice[b.id]);
  if(c.risk===0)return {band:b.id,lines:[bandLine,scoreAdvice],rules:[]};
  const matches=rules.filter(r=>c.risk>=r.minRisk&&r.keys.includes(c.key)&&r.test(c)).sort((a,b)=>b.priority-a.priority);
  const unique=new Set(),chosen=[];
  const limit=c.risk>=4?5:c.risk===3?4:c.risk===2?2:1;
  for(const rule of matches){if(unique.has(rule.group))continue;unique.add(rule.group);chosen.push(rule);if(chosen.length>=limit)break;}
  const lines=[bandLine,scoreAdvice,...chosen.map(r=>r.copy(c))];
  if(c.risk>=3){
   lines.push(T(c,`【優先逐項複核】這一天有 ${count(c,0,60)} 項基本子分低於 60 分、${count(c,60,80)} 項在 60–79 分；請依低分順序核對實際測量、安靜條件和配戴品質，不要只看一個紅色總分。`,
    `PRIORITY CROSS-CHECK: ${count(c,0,60)} high-risk and ${count(c,60,80)} moderate monitored subscores on this date. Review the actual readings, resting context and signal quality, not just one red total.`,
    `우선 확인: 해당 날짜 고위험 ${count(c,0,60)}개, 중위험 ${count(c,60,80)}개입니다. 실제 수치·안정 조건·신호 품질을 확인하세요.`,
    `優先確認：当日は高リスク${count(c,0,60)}項目、中リスク${count(c,60,80)}項目です。実測値と安静条件・信号品質を照合してください。`));
   lines.push(T(c,`【不能等待的情況】若寵物現在實際呼吸費力、牙齦發藍、倒下、意識改變或無法站立，請立即聯絡獸醫急診；若只是歷史低分，應先核對最新有效量測和現在的症狀。`,
    `DO NOT WAIT FOR THESE SIGNS: Current laboured breathing, blue gums, collapse, altered awareness or inability to stand needs veterinary emergency care. For an older score, compare the latest measurement and current signs first.`,
    `응급 징후: 현재 호흡 곤란·푸른 잇몸·쓰러짐·의식 변화·기립 불가가 있으면 즉시 응급 진료를 받으세요. 과거 점수는 최신 상태와 비교하세요.`,
    `待てない兆候：今の呼吸困難、青い歯ぐき、虚脱、意識の変化、起立不能は獣医救急へ。過去の得点は最新の状態と照合してください。`));
  }else if(c.risk===2)lines.push(T(c,`【加強追蹤】${c.date} 的${c.keyName}已有明顯偏離；在相近的休息與活動條件下比對接下來的有效讀數，若連續惡化請諮詢獸醫。`,
   `FOLLOW UP MORE CLOSELY: ${c.keyName} differed from reference on ${c.date}; compare subsequent verified readings under similar conditions and consult a vet if deterioration continues.`,
   `추적 관찰: ${c.date}의 ${c.keyName} 변화가 확인되어 유사 조건의 다음 측정과 비교하세요.`,
   `経過観察：${c.date}の${c.keyName}の変化を、同条件の次の有効記録と比較してください。`));
  return {band:b.id,lines,rules:chosen.map(r=>r.id)};
 }
 root.DeepPetAdaptiveRisk124=Object.freeze({version:'10.124',bands,ruleCatalog:rules.map(r=>({id:r.id,keys:[...r.keys],minRisk:r.minRisk,priority:r.priority})),band,describe});
})(window);
