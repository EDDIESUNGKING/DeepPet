/* V10.274 — localized presentation only. No health calculations, routes, or data are changed. */
(function(root){'use strict';
 const locales=['zht','zh','en','ko','ja'];
 const japanese=Object.freeze({"View Details": "詳細を見る", "Nutrition": "食事管理", "Today's Care": "今日のお世話", "Sleep": "睡眠", "Energy & Recovery": "活力と回復", "Health Age": "健康年齢", "AI Health Age": "AI推定健康年齢", "Heart Rhythm Stability": "心拍リズムの安定性", "Heart Rate Details": "心拍数の詳細", "Breathing Details": "呼吸の詳細", "Health Review": "健康の振り返り", "Medication": "投薬", "Vaccinations": "予防接種", "Deworming": "駆虫", "Checkups": "健康診断", "Notes": "メモ", "AI Insights": "AI分析", "Data Coverage": "有効データの割合", "Readings": "測定値", "No Data": "データなし", "Insufficient Data": "データ不足", "Scoring Method": "スコアの算出方法", "Save Photos": "写真を保存", "Unsaved": "未保存", "Use as Profile Photo": "プロフィール写真に設定", "Photo Only": "写真のみ", "Vet Visit Summary": "受診用まとめ", "14-Day Baseline": "14日間の個体基準", "Heart Moment": "心ときめく瞬間", "Daily Trend": "1日の推移", "Heart & Breathing": "心拍と呼吸", "Average": "平均", "Min": "最低", "Max": "最高", "AI-estimated wellness age": "AI推定健康年齢", "New Pet": "ペットを追加", "Healthy": "良好", "Mild": "軽度リスク", "Moderate": "中程度のリスク", "Risk": "高リスク", "Includes non-measured data": "実測ではないデータを含みます", "Not measured": "未測定", "Not an actual exam": "実際の検査結果ではありません", "Not live activity": "リアルタイムの活動ではありません", "Pet Profile": "ペット情報", "Unconfirmed": "未確認", "Daily Summary": "今日のまとめ", "Not enough valid data.": "有効なデータが不足しています。", "Loading today’s records.": "今日の記録を読み込み中です。", "Non-measured record": "実測ではない記録", "No marked changes in the record; current health is unknown.": "記録に大きな変化はありませんが、現在の健康状態は未確認です。", "Review the original report and consult your vet": "検査結果を確認し、獣医師に相談してください。", "No Live Location": "リアルタイムの位置情報なし", "No live location": "リアルタイムの位置情報なし", "No clinical interpretation": "医学的な判定は行っていません。", "Not Paired": "未接続", "Not paired": "未接続", "No payment or order is placed.": "支払いや注文は行われません。", "Cross-device sharing is unavailable.": "端末間の共有は利用できません。", "No live device connection": "機器のリアルタイム接続なし", "Non-measured values; alerts are not clinically validated.": "実測値ではありません。通知は臨床的に検証されていません。", "No marked changes detected today.": "今日の有効な記録に大きな変化はありません。", "Today’s valid records look good; no marked changes detected.": "今日の有効な記録は良好です。大きな変化は見られません。"});
 const localized=(r,i)=>i===4?(japanese[r[2]]||r[2]):r[i];
 const rows=[["查看詳情", "查看详情", "View Details", "상세 보기", ["View Detailed Data", "View detailed data", "View Detailed Analysis", "View detailed analysis", "View Detailed Explanation", "View detail analysis and score", "View detailed analysis and score", "View Detailed Analysis and Sources", "View Details and Score", "View Detail", "查看詳細數據", "查看详细数据", "查看詳細分析", "查看详细分析", "查看詳細說明", "查看详细说明", "詳細數據", "详细数据", "상세 데이터", "자세한 데이터", "자세히 보기", "상세 분석 보기"]], ["飲食管理", "饮食管理", "Nutrition", "영양 관리", ["Food Target", "Food target", "Diet Target", "飲食目標", "饮食目标", "食物目標", "食物目标", "식사 목표", "식단 목표"]], ["今日照顧", "今日照顾", "Today's Care", "오늘의 돌봄", ["What Needs Doing Today", "What needs doing today", "Today’s Care", "Today’s care", "今日照顧", "今日照顾", "今日待辦", "今日待办", "今天需要做的事", "오늘 할 일"]], ["睡眠", "睡眠", "Sleep", "수면", ["Sleep Status", "Sleep status", "睡眠狀態", "睡眠状态", "수면 상태"]], ["精力與恢復", "精力与恢复", "Energy & Recovery", "활력 및 회복", ["Energy and Recovery", "Energy & Recovery Status", "精力與恢復狀態", "精力与恢复状态", "에너지 및 활동", "에너지 및 회복"]], ["健康年齡", "健康年龄", "Health Age", "건강 나이", ["Biological Age", "Biological age", "生理年齡", "生理年龄", "생체 나이"]], ["AI 健康年齡", "AI 健康年龄", "AI Health Age", "AI 건강 나이", ["AI Biological Age", "AI biological age", "AI 生理年齡", "AI 生理年龄", "AI 생체 나이"]], ["心律穩定度", "心律稳定度", "Heart Rhythm Stability", "심장 리듬 안정성", ["Heartbeat Stability", "Heartbeat stability", "心跳穩定度", "心跳稳定度", "심박 안정성"]], ["心率詳情", "心率详情", "Heart Rate Details", "심박수 상세", ["Heart Rate Change", "Heart rate change", "Heart Rate Changes", "Heart rate changes", "Heartbeat Change", "心率變化", "心率变化", "心跳變化", "心跳变化", "심박수 변화", "심박 변화", "심박 상세"]], ["呼吸詳情", "呼吸详情", "Breathing Details", "호흡 상세", ["Breathing Change", "Breathing change", "Breathing Changes", "Respiration Change", "呼吸變化", "呼吸变化", "호흡 변화"]], ["健康回顧", "健康回顾", "Health Review", "건강 요약", ["Health Review · Weekly / Monthly", "Health review · Weekly / Monthly", "健康回顧 · 週／月", "健康回顾 · 周／月"]], ["用藥", "用药", "Medication", "복약", ["Medication Records", "Medication Record", "用藥紀錄", "用药记录", "복약 기록"]], ["疫苗", "疫苗", "Vaccinations", "예방접종", ["Vaccination Records", "Vaccination Record", "疫苗紀錄", "疫苗记录", "예방접종 기록"]], ["驅蟲", "驱虫", "Deworming", "구충", ["Deworming Records", "Deworming records", "驅蟲紀錄", "驱虫记录", "구충 기록"]], ["體檢", "体检", "Checkups", "건강검진", ["Checkup Records", "Exam Records", "Checkup Reports", "體檢紀錄", "体检记录", "검진 기록"]], ["備註", "备注", "Notes", "메모", ["Additional Records", "Additional notes", "Additional Notes", "額外記錄", "额外记录", "其他備註", "其他备注", "추가 메모", "추가 기록"]], ["AI 分析", "AI 分析", "AI Insights", "AI 분석", ["AI Interpretation", "AI interpretation", "AI Data Interpretation", "AI 資料解讀", "AI 数据解读", "AI 해석"]], ["資料覆蓋率", "数据覆盖率", "Data Coverage", "데이터 범위", ["Valid Data Coverage", "Valid data coverage", "有效資料覆蓋", "有效数据覆盖", "유효 데이터 비율"]], ["讀數", "读数", "Readings", "측정값", ["Valid Data Points", "Valid data points", "有效數據點", "有效数据点", "유효 데이터 수"]], ["無資料", "无数据", "No Data", "데이터 없음", ["No Data Available for This Date", "No data available for this date", "該日期無資料", "该日期无数据", "해당 날짜 데이터 없음"]], ["資料不足", "数据不足", "Insufficient Data", "데이터 부족", ["No Trusted Score with Insufficient Data", "No trusted score with insufficient data", "Insufficient data", "資料不足時不顯示可信分數", "数据质量不足时不显示可信分数", "자료 부족"]], ["評分方式", "评分方式", "Scoring Method", "점수 산출 방법", ["How It Is Calculated", "How it is calculated", "評分依據", "评分依据", "점수 계산 방법"]], ["儲存照片", "保存照片", "Save Photos", "사진 저장", ["Save Photo Views", "Save photo views", "儲存視角照片", "保存视角照片"]], ["尚未儲存", "尚未保存", "Unsaved", "저장되지 않음", ["Photo Ready · Not Saved Yet", "Photo ready · not saved yet"]], ["設為頭像", "设为头像", "Use as Profile Photo", "프로필 사진으로 사용", ["Use Front Photo as Avatar", "Use front photo as avatar"]], ["僅照片", "仅照片", "Photo Only", "사진만 사용", ["Static Photo Only", "Static photo only"]], ["就醫摘要", "就医摘要", "Vet Visit Summary", "진료 요약", ["Prepare Veterinary Visit Materials", "Prepare veterinary visit materials", "準備就醫資料", "准备就医资料"]], ["14天健康基線", "14天健康基线", "14-Day Baseline", "14일 건강 기준", ["14-day baseline", "14 Day Baseline", "14 天基準", "14天基準", "14天基准", "14일 기준"]], ["心動時刻", "心动时刻", "Heart Moment", "심박 순간", ["Heart Moments", "Heart Moments · 心跳时刻", "Heart Moments · 心跳時刻"]], ["單日趨勢", "单日趋势", "Daily Trend", "일간 추세", ["Full-day trend and changes", "Full-day Trend and Changes", "Full-day trend", "Full-day Trend"]], ["心肺狀態", "心肺状态", "Heart & Breathing", "심폐 상태", ["Cardio Status", "Cardio status", "Heart and Breathing", "심폐상태"]], ["平均", "平均", "Average", "평균", ["Avg", "AVG"]], ["最低", "最低", "Min", "최저", ["Minimum"]], ["最高", "最高", "Max", "최고", ["Maximum"]]];
 const norm=s=>String(s??'').replace(/\s+/g,' ').trim();
 const key=s=>norm(s).toLowerCase();
 const lookup=new Map();
 for(const r of rows){for(const v of [...r.slice(0,4),...r[4],japanese[r[2]]].filter(Boolean))lookup.set(key(v),r.slice(0,4));}
 const idx=()=>{const i=locales.indexOf(typeof state==='undefined'?'en':state.lang);return i<0?2:i;};
 const L=(...r)=>localized(r,idx());
 const legacy=new Map([["Demo readings only.", "Not measured."], ["데모 측정값입니다.", "실측값이 아닙니다."], ["Demo started", "Local session started"], ["데모 시작", "로컬 세션 시작"], ["GPS DEMO", "No Live Location"], ["GPS 데모", "실시간 위치 없음"], ["예시 지도 · 실제 위치 아님", "실시간 위치 없음"], ["Offline demo data", "Offline data — not live"], ["오프라인 데모 데이터", "오프라인 데이터 · 실측 아님"], ["越界事件已儲存到提醒中心（本機示範，非推播）。", "越界測試已儲存；未發送通知。"], ["交互演示 · 所有监测数据均为模拟", "监测数据非实测"], ["已连接（演示）", "尚未实际配对"], ["演示社群 · 非附近真实宠物", "未获取实时附近宠物"], ["已选择文件（演示版仅记录文件名，不进行诊断）。", "已保存文件名；未进行医疗解读。"], ["Interactive demo · All sensor readings are simulated", "Sensor data not measured"], ["Connected (demo)", "Not Paired"], ["Demo does not interpret real medical files", "No clinical interpretation"], ["Connect demo", "Connect Locally"], ["Disconnect demo", "Disconnect Locally"], ["Join demo garden", "Join Locally"], ["Demo members, not real nearby pets", "No Live Nearby Pets"], ["Demo report created", "Report created — not a clinical report"], ["Demo only: all sensor readings, scores, medical records, and AI text are simulated and are not medical advice.", "Includes simulated health data. Not medical advice."], ["File selected. Demo only saves its name; no clinical interpretation.", "File name saved; no clinical interpretation."], ["체험용 · 모든 센서 데이터는 시뮬레이션", "센서 데이터는 실측값이 아닙니다."], ["연결됨 (데모)", "기기 미연결"], ["데모는 실제 의료문서를 해석하지 않습니다", "의료 해석이 제공되지 않습니다."], ["데모 연결", "로컬 연결"], ["데모 정원 참여", "로컬 참여"], ["데모 보고서 생성됨", "보고서 생성 완료 · 진료용 아님"], ["데모: 모든 생체 수치, 점수, 의료 기록 및 AI 문구는 가상이며 진료에 사용할 수 없습니다.", "합성 건강 데이터가 포함되며 실측이나 진료용이 아닙니다."], ["파일 선택됨. 데모는 파일명만 저장하며 의료 해석은 하지 않습니다.", "파일명만 저장되며 의료 해석은 제공되지 않습니다."], ["已記錄本機授權示例；跨裝置共享尚未開放", "授權已儲存於本機；尚未開放跨裝置共享。"], ["目前已有姓名、品種、年齡、體重和照片等基本資料，尚未有健康量測。首次點擊心跳時刻後，會開始 60 秒倒數，完成才顯示本次示例結果。", "尚未量測健康數據。心跳時刻的本機倒數不代表實測。"], ["이름·품종·나이·체중·사진만 있으며 건강 측정은 아직 없습니다. 첫 심박 순간에서 60초 후 예시 결과를 표시합니다.", "건강 실측값이 없습니다. 로컬 카운트다운은 실제 측정이 아닙니다."], ["好友申請已送出（本機示範），請切換到對方寵物的訊息頁同意。", "已在本機建立申請，尚未跨裝置送達。"], ["Request sent in this local demo; switch to the other pet and approve it in Messages.", "Request saved locally; not delivered to another device."], ["로컬 데모에서 요청을 보냈습니다. 상대 반려동물로 전환해 메시지에서 수락하세요.", "요청을 로컬에 저장했습니다. 다른 기기로 전송되지 않았습니다."], ["這是另一部裝置提供的公開資料預覽。要把好友申請送到對方，正式版需要連接帳號及訊息伺服器；此演示不會假裝已送達。", "跨裝置好友服務尚未連接。"], ["Friend requests and chats currently work only within this browser demo; cross-device service is not connected.", "Cross-device messaging is not connected."], ["친구 요청과 채팅은 현재 브라우저 데모에서만 작동합니다.", "기기 간 메시지 서비스가 연결되지 않았습니다."], ["30분 휴식 구간을 분 단위로 펼친 예시이며 실제 1분 수면 단계 데이터는 아닙니다.", "30분 휴식 구간을 분 단위로 환산한 값이며 실측 수면 단계가 아닙니다."], ["以下為按日統計生成的逐分鐘示範序列，不是工廠 SDK 的實際量測記錄。", "依每日統計推算，並非逐分鐘實測。"], ["Illustrative per-minute series derived from daily demo aggregates, not recorded SDK measurements.", "Estimated minute values, not device measurements."], ["일별 시연 통계로 생성한 1분 예시 데이터이며 실제 센서 기록이 아닙니다.", "일별 통계로 추정한 분 단위 값이며 센서 실측이 아닙니다."], ["这是 AI 模型演示估算，长期稳定趋势比单日数字更值得参考。", "AI 估算，建议关注长期趋势。"], ["夜间心率与呼吸趋势 · 仅展示有效数据", "夜间心率与呼吸趋势"], ["这是相对于该宠物个体基准的示例趋势，不能替代兽医诊断。", "非实测趋势，不用于诊断。"], ["生理年龄使用体型、实际年龄、长期活动、休息和心肺趋势作为概念性估算输入。当前 4.2 岁是演示数据，并非临床验证的生物老化检测。", "健康年龄为研究性估算，未经过临床验证。"], ["This demo trend compares the pet with its own baseline and is not a diagnosis.", "Non-measured trend; not a diagnosis."], ["Biological age is a conceptual estimate using age, body size, long-term activity, rest and cardiopulmonary patterns. The displayed 4.2 is demo data, not a clinically validated age test.", "Health age is a research estimate, not a clinically validated age test."], ["AI 모델의 시연 추정치이며 하루 수치보다 장기 추세가 중요해요.", "AI 추정값입니다. 장기 추세를 참고하세요."], ["이것은 반려동물 자체 기준을 이용한 데모 추세이며 진단이 아닙니다.", "실측 추세가 아니며 진단용이 아닙니다."], ["생체 나이는 나이·체형·활동·휴식·심폐 추세로 추정하는 데모입니다. 4.2세는 임상 검증된 값이 아닙니다.", "건강 나이는 연구용 추정값이며 임상 검증되지 않았습니다."], ["데모 로직이며 실제 센서 측정이 아닙니다.", "센서 실측값이 아닙니다."], ["demo units", "relative units"], ["예시 단위", "상대 단위"], ["尚未連接項圈，因此沒有可輸出的生理量測資料；以下僅列已保存的健康管理資料與示範體檢資料。", "尚未連接項圈；沒有生理量測資料。"], ["No paired collar. Sensor trends are unavailable; only saved care data and clearly marked demo exam records are shown.", "No paired collar; sensor trends are unavailable."], ["示範資料｜非醫療診斷", "非實測｜不作診斷"], ["DEMO · NOT FOR DIAGNOSIS", "NOT MEASURED · NOT FOR DIAGNOSIS"], ["데모 · 진단용 아님", "실측 아님 · 진단용 아님"], ["DeepPet veterinary report preview", "DeepPet Vet Visit Summary"], ["另行查看示範寵物（不會加入我的資料）", "瀏覽其他寵物（不加入我的資料）"], ["Explore sample pets (not added to my profile)", "Explore Pets (not added to my profile)"], ["예시 반려동물 둘러보기(내 프로필에 추가되지 않음)", "다른 반려동물 보기 (내 프로필에 추가되지 않음)"], ["零資料首次使用示範 · 尚未新增寵物，也未配對項圈。", "尚未新增寵物或配對項圈。"], ["GPS preview, not live location", "No Live Location"], ["Demo change time", "Review Time"], ["예시 변화 시간", "확인 시간"], ["Demo alert", "Unverified Alert"], ["데모 알림", "미확인 알림"], ["These demo signals differ from this pet’s usual pattern; not a diagnosis.", "Non-measured signals; not a diagnosis."], ["Demo time", "Review Time"], ["예시 시간", "확인 시간"], ["Preview only: not counted as consumed.", "Not counted as consumed."], ["입력 예시이며 실제 섭취량에 포함되지 않아요.", "실제 섭취량에 포함되지 않습니다."], ["此為商城互動展示，不會實際扣款或建立訂單。", "不會扣款或建立訂單。"], ["Store preview only; no payment or order is placed.", "No payment or order is placed."], ["Order preview", "Order Summary"], ["Demo payment complete", "No payment charged"], ["這是展示訂單，沒有實際扣款或寄送。", "未扣款或安排寄送。"], ["This is a preview order. No payment was charged or shipment arranged.", "No payment charged or shipment arranged."], ["此為虛構寵物的展示檔案；正式版由主人自願公開資料。", "此為虛構寵物資料。"], ["Illustrative pet profile; real profiles require owner opt-in.", "Fictional pet profile."], ["예시 반려동물 프로필입니다.", "가상의 반려동물 정보입니다."], ["地圖與距離均為可互動示例，並不代表真的有人在附近。", "地圖與距離非即時定位。"], ["地图与距离均为可互动示例，并不代表真的有人在附近。", "地图与距离非实时定位。"], ["지도와 거리는 가상 예시이며 실제 근처 사용자가 아닙니다.", "실시간 위치가 아닙니다."], ["Real sharing needs a future account service; this is a local preview only.", "Cross-device sharing is unavailable."], ["已離開安全範圍（示範）", "越界測試"], ["Exited safe zone (demo)", "Safe-zone Exit Test"], ["안전 구역 이탈 (데모)", "안전 구역 이탈 테스트"], ["Local family access preview", "Local Family Access"], ["실제 연결이 아닌 데모입니다.", "기기가 실제로 연결되지 않았습니다."], ["Illustrative map · not live GPS", "No Live Location"], ["예시 지도 · 실제 GPS 아님", "실시간 위치 없음"], ["位置和圍欄顯示於同一張地圖；僅限演示", "位置與圍欄非即時定位。"], ["Location and fence share one map · demo only", "Location and fence are not live."], ["위치와 울타리를 하나의 지도에 표시 · 데모", "실시간 위치가 아닙니다."], ["Safe-zone scenario preview", "Safe-zone Test"], ["示範：寵物超出安全範圍", "越界測試"], ["Demo: pet outside safe zone", "Safe-zone Exit Test"], ["데모: 반려동물이 구역 밖에 있음", "안전 구역 이탈 테스트"], ["示範：寵物位於安全範圍內", "安全範圍內測試"], ["Demo: pet inside safe zone", "Inside Safe-zone Test"], ["데모: 반려동물이 구역 안에 있음", "안전 구역 내 테스트"], ["Local preview only: approving a request does not give another device or account access to health records.", "Approval is local; cross-device sharing is unavailable."], ["Clear the sample behavior history? Manual records remain.", "Clear non-measured activity history? Manual entries remain."], ["예시 행동 기록을 지울까요? 직접 입력 기록은 유지됩니다.", "실측이 아닌 활동 내역을 지울까요? 직접 입력은 유지됩니다."], ["確定重設整個展示APP？所有在此瀏覽器儲存的資料將被清除。", "確定重設 APP？本機資料將被清除。"], ["Reset the entire demo? All locally saved records will be erased.", "Reset the app? All local data will be erased."], ["전체 데모를 초기화할까요? 브라우저에 저장한 모든 기록이 삭제됩니다.", "앱을 초기화할까요? 로컬 데이터가 삭제됩니다."], ["真實寵物請記錄實際觀察，無法加入示範記錄", "請輸入實際觀察結果。"], ["Enter actual observations for a real pet; sample records are unavailable", "Enter actual observations for your pet."], ["已載入示範記錄（保留手動記錄）", "已載入非實測數據；保留手動輸入。"], ["Sample records loaded; manual records retained", "Non-measured data loaded; manual entries retained."], ["수동 기록을 유지한 채 데모 불러옴", "실측이 아닌 데이터 불러옴 · 직접 입력 유지"], ["已顯示展示用寵物，可點選體驗", "已開啟其他寵物資料。"], ["Sample pets are available to explore", "Other Pet Profiles"], ["둘러볼 수 있는 예시 반려동물을 표시했습니다", "다른 반려동물 정보를 열었습니다."], ["로컬 승인 예시가 저장됐습니다. 기기 간 공유는 비활성화 상태입니다.", "승인을 로컬에 저장했습니다. 기기 간 공유는 연결되지 않았습니다."], ["展示報告的檢查日期固定；可修改每項數值與單位。", "日期固定；可修改數值與單位。"], ["The sample exam date is fixed; you can edit each result.", "Date is fixed; values and units can be edited."], ["예시 검진 날짜는 유지되며 수치와 단위를 수정할 수 있습니다.", "검진 날짜는 고정되며 수치와 단위를 수정할 수 있습니다."], ["4G GPS demo is active — not a real connection", "4G GPS test · no live connection"], ["실제 연결이 아닌 4G GPS 데모입니다", "4G GPS 테스트 · 실제 연결 아님"], ["示範警告：寵物已離開安全區！", "安全區越界測試"], ["Demo alert: pet exited the safe zone!", "Safe-zone exit test"], ["데모 알림: 안전 구역을 벗어났습니다!", "안전 구역 이탈 테스트"], ["Demo exit history cleared", "Test history cleared"], ["데모 기록 삭제됨", "테스트 내역 삭제 완료"], ["示範安全區已啟用，可測試越界", "安全區測試已啟用。"], ["Demo safe zone enabled; test an exit", "Safe-zone test enabled"], ["데모 안전 구역을 켰습니다", "안전 구역 테스트 활성화"], ["請先選擇 4G 項圈或開啟 4G 展示", "請配對 4G 項圈或開啟定位測試。"], ["Pair a 4G collar or try the demo", "Pair a 4G collar or test location"], ["4G 목걸이를 연결하거나 데모를 체험하세요", "4G 목걸이를 연결하거나 위치를 테스트하세요."], ["已開啟地圖展示，原本配對的項圈不會改變", "已開啟定位測試；配對裝置不變。"], ["Map preview enabled; your paired device is unchanged", "Location test enabled; paired device unchanged."], ["已送出一声问候（仅本机演示）", "问候已保存于本机，未跨设备发送。"], ["Demo greeting sent locally", "Greeting saved locally; not delivered."], ["데모 인사를 표시했어요", "인사를 로컬에 저장했습니다."], ["需要回看的時間段（演示標記）", "值得回看的時段"], ["Review these periods (demo)", "Review These Periods"], ["확인이 필요한 시간대(데모)", "확인이 필요한 시간대"], ["Daily demo trend", "Daily Trend"], ["하루 데모 추세", "일간 추세"], ["Demo readings", "Not Measured"], ["예시 일일 기록 · 60초 측정 또는 감정 검사 아님", "60초 실측 또는 감정 검사가 아닙니다."], ["範例日紀錄 · 非60秒量測或情緒判定", "非60秒量測或情緒判定"], ["示例日记录 · 非60秒测量或情绪判断", "非60秒测量或情绪判断"], ["目前展示的是原 APP 内建演示记录，非真实项圈数据。", "非真实项圈量测数据。"], ["Synthetic sample data, not collar readings.", "Synthetic data, not collar measurements."], ["Illustrative signal change", "Estimated Signal Variation"], ["以上為個體趨勢模型展示，不能單獨用於疾病診斷。", "個體趨勢不作疾病診斷。"], ["以上为个体趋势模型展示，不能单独用于疾病诊断。", "个体趋势不作疾病诊断。"], ["Map and distances are illustrative only.", "Map and distances are not live."], ["지도와 거리는 예시입니다.", "실시간 위치가 아닙니다."], ["本頁波形和標記使用示範資料；尚未接入真實項圈 SDK。圈選的是相對變化時段，不代表已診斷異常、呼吸暫停或猝死風險。", "波形非實測；標記不代表已診斷異常。"], ["데모 신호이며 의학적 진단이 아닙니다.", "실측 신호가 아니며 진단용이 아닙니다."], ["動態示例（8 秒滾動），目前不是實際設備即時監測。", "8秒波形，非即時量測。"], ["动态示例（最近8秒），目前并非设备实时数据。", "8秒波形，非实时测量。"], ["Animated 8-second demo, not a live sensor stream.", "8-second waveform, not a live measurement."], ["8초 데모 파형입니다.", "8초 파형 · 실시간 측정 아님"], ["紅圈標記需回看的示範變化時段。點選時間，下方立即放大。", "點選紅圈查看波形詳情。"], ["红圈标记值得回看的示范变化时段。点击时间，下方显示放大波形。", "点击红圈查看波形详情。"], ["Red markers show sample intervals worth reviewing. Select a time to zoom below.", "Select a marked time to view details."], ["以上为标记时间前后约30分钟的逐分钟示范读数，不是 20Hz 原始 BCG 波形。", "前后约30分钟的推算读数，非20Hz原始波形。"], ["표시 시점 전후 30분 데모입니다.", "표시 시점 전후 30분 추정값입니다."], ["資料為互動示範，不代表真實設備已驗證疾病異常。", "非實測數據，不作診斷。"], ["数据为交互演示，不代表真实设备已验证疾病异常。", "非实测数据，不作诊断。"], ["Interactive demo values; these are not validated clinical alerts.", "Non-measured values; alerts are not clinically validated."], ["대화형 데모이며 임상적 진단이 아닙니다.", "실측값이 아니며 진단용이 아닙니다."], ["圖中紅圈為示範變化時段，並非臨床確診的異常。", "紅圈標記不代表已診斷異常。"], ["图中红圈为示范变化时段，并非临床确诊的异常。", "红圈标记不代表已诊断异常。"], ["Red circles mark demo changes, not clinically confirmed anomalies.", "Red markers are not clinically confirmed anomalies."], ["빨간 원은 데모 변화입니다.", "빨간 표시는 임상적으로 확인된 이상이 아닙니다."], ["以上為逐分鐘示範資料；真實項圈 SDK、偵測門檻與獸醫驗證尚未整合。", "逐分鐘數據非實測，尚未經獸醫驗證。"], ["以上为逐分钟示范数据；真实项圈 SDK、检测阈值与兽医验证尚未整合。", "逐分钟数据非实测，尚未经兽医验证。"], ["데모 자료입니다.", "실측값이 아닙니다."], ["These are demo review cues, not diagnosed arrhythmia or respiratory disease.", "Review markers are not a clinical diagnosis."], ["Try the 4G GPS map demo", "Test 4G GPS"], ["試用 4G GPS 地圖展示", "4G GPS 定位測試"], ["试用 4G GPS 地图展示", "4G GPS 定位测试"], ["Preview device status", "Device Status"], ["Confirm order preview", "Confirm Order Summary"], ["DeepPet Sample Lab", "DeepPet Health"], ["展示案例資料，不是真實佩戴讀數", "非項圈實測數據"], ["Showroom sample, not a live collar reading", "Not a live collar measurement"], ["전시용 예시 데이터이며 실제 측정이 아닙니다", "실측값이 아닙니다."], ["展示資料：獨立合成波形估計，非實測結果。", "合成波形估算，非實測。"], ["Demo data: separate synthetic waveform estimate, not measured results.", "Synthetic waveform estimate, not measured."], ["데모 데이터: 합성 파형 추정, 실측 아님.", "합성 파형 추정 · 실측 아님"], ["Illustrative only", "Not Measured"], ["예시 파형", "추정 파형"], ["20 公里內 · 展示", "未取得即時位置"], ["Within 20 km · demo", "No Live Location"], ["未連接真實 SDK，動態僅為示範", "尚未接通裝置即時數據。"], ["Demo pending real SDK", "No live device connection"], ["投資人展示 · 新寵物體驗", "新增寵物"], ["Investor demo · New pet experience", "Add a Pet"], ["Preloaded sample health records", "Non-measured health data"], ["기본 제공 건강 기록 샘플", "실측이 아닌 건강 데이터"], ["以下为该宠物的示例驱虫记录，请根据真实使用情况编辑", "请按实际驱虫情况填写。"], ["以下是這隻寵物的示例驅蟲紀錄，請依實際情況編輯", "請按實際驅蟲情況填寫。"], ["아래는 반려동물별 예시 기록입니다. 실제 사용 내역에 맞게 수정해 주세요.", "실제 구충 내역에 맞게 입력하세요."], ["활동 예시 · 실시간 측정 아님", "실시간 활동 아님"], ["Connection preview", "Device Connection"], ["模型依據：品種、實際年齡、體重、14個有效監測日的個體基準，以及心率、呼吸、休息、SDNN與RMSSD的相對趨勢；目前是展示模型，沒有經過臨床驗證，也不代表醫療生理年齡。", "依品種、年齡、體重、14天個體基線及生理趨勢估算；未經臨床驗證。"], ["Model inputs: breed, age, weight, 14 valid baseline days, and relative trends in heart rate, breathing, rest, SDNN and RMSSD. This is an illustrative, clinically unvalidated estimate, not a medical biological age.", "Based on breed, age, weight, 14-day baseline and physiological trends. Not clinically validated."], ["품종, 나이, 체중, 유효 측정 14일 기준, 심박수·호흡·휴식·SDNN·RMSSD 추세를 이용한 예시 추정이며 임상 검증된 생체 나이는 아닙니다.", "품종, 나이, 체중, 14일 기준 및 생리 추세를 바탕으로 추정합니다. 임상 검증되지 않았습니다."], ["目前展示版的每日精力分數採情境模擬；分時曲線依活動／休息變化產生示意估算，並未直接測得精力。未來真實模型才會結合個體基準及恢復資料驗證。", "精力分數依活動與休息推算，並非直接量測。"], ["일일 활력 점수는 데모 예시이며, 시간대별 그래프는 활동·휴식 패턴을 활용한 추정입니다. 직접 측정한 활력이 아닙니다.", "활력 점수는 활동·휴식 패턴의 추정값이며 직접 측정한 값이 아닙니다."], ["展示版使用模擬的動靜與相對強度，活動評分比較個體平常活動量；真實版可由PVDF／BCG動靜判別提供資料，不直接量測步數、距離或熱量。", "活動評分比較個體平常活動量；不直接量測步數、距離或熱量。"], ["當日示範 HRV 值，請與相同休息條件下的個體基準比較。", "HRV 非實測值；比較時須採相同休息條件。"], ["Illustrative HRV values for this day; compare under comparable resting conditions.", "HRV not measured; compare under similar resting conditions."], ["오늘 HRV 예시값으로 비슷한 휴식 조건에서 비교하세요.", "HRV 실측값이 아닙니다. 비슷한 휴식 조건에서 비교하세요."], ["根據有效的活動與休息模式推估精力分數。示範版使用模擬情境，並非直接量到精力。", "依活動與休息模式推估，非直接量測。"], ["根据有效活动与休息模式估算精力分数。演示版是模拟数据，不是直接测到精力。", "依活动与休息模式估算，非直接测量。"], ["활동·휴식 패턴으로 추정하며 데모 데이터입니다.", "활동·휴식 패턴으로 추정한 값입니다."], ["地图与距离是互动示例，并非真实附近用户。", "地图与距离非实时定位。"], ["地圖與距離是互動示例，並非真實附近用戶。", "地圖與距離非即時定位。"], ["지도와 거리는 예시입니다.", "실시간 위치가 아닙니다."], ["品種由系統清單管理。更改動物類型後，原示範生理數據不能繼續套用到另一物種。", "更改物種後，不沿用原有生理數據。"], ["Breeds are catalog-managed. Changing species means existing demo sensor data cannot apply to another species.", "Changing species does not carry over physiological data."], ["點選「範圍內」或「模擬越界」，地圖與狀態會立即切換；僅供示範，不代表真實位置，也不會推送真實警報。", "可測試安全區狀態；非即時定位，不發送警報。"], ["Switch between Inside and Test exit to preview map states; this is not live GPS or a real notification.", "Test safe-zone states; no live GPS or notifications."], ["項可修改的範例數值。這不是自動 OCR 辨識結果；請根據實際檢驗單核對。", "項可修改數值。請依實際檢驗單核對，非OCR辨識。"], ["개 예시 값이며 수정할 수 있습니다. OCR로 자동 인식한 값이 아니므로 검사표와 대조하세요.", "개 수정 가능한 값입니다. OCR 결과가 아니므로 검사표와 대조하세요."], ["BCG로 심박과 호흡을 함께 관찰합니다. 그림은 측정값이 아닌 예시입니다.", "BCG로 심박과 호흡을 관찰합니다. 파형은 실측값이 아닙니다."], ["把用藥、疫苗、體檢、飲食與活動整理在同一個地方。體檢項目指一份報告裡記錄的檢查數值（例如肝、腎、代謝）；不是「還有幾項沒做」。這裡只展示資訊分類，不預設任何特定寵物已完成多少項檢查。", "集中管理用藥、疫苗、體檢、飲食與活動。"], ["最近14個有效監測日的健康基準趨勢示意曲線", "最近14個有效監測日的健康基線趨勢"], ["Illustrative trend across the last 14 valid monitoring days", "Estimated 14-day baseline trend"], ["心跳與呼吸的疊加波形原理示意，含時間軸與相對變化軸", "心跳與呼吸疊加波形（非實測）"], ["Illustrated heartbeat and breathing waveform with time and relative variation axes", "Heartbeat and breathing waveform (not measured)"], ["심박 호흡 예시", "심박·호흡 파형 (실측 아님)"]]);
 const owner='.r47-grid,.r47-content,.dp47-steps-copy,script,style,textarea,[contenteditable=true],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble,.dp-im-row,.dp70-note-entry,.dp269-data-status,.dp270-data-status';
 const statusSel='.dp903-grade,.dp901-score-tag,.dp1040-status,.dp1071-exam-status,.dp1068-exam-risk,.dp920-risk,.dp66-inline-risk>b,#dp-health-label,.dp-heart-overall-verdict,.dp903-score-tag,.dp901-grade,.dp-score-status,.dp932-model-status,.dp932-age-status,.dp905-milo-risk,.dp75-risk,.dp69-grade';
 const statusRows=[['健康','健康','Healthy','건강'],['輕風險','轻风险','Mild','낮은 위험'],['中風險','中风险','Moderate','중간 위험'],['高風險','高风险','Risk','높은 위험']];
 const variants=[['healthy range','healthy','健康範圍','健康范围','건강 범위','정상 범위'],['mild risk','low risk','low concern','mild','輕度風險','轻度风险','低風險','低风险','낮은 주의','저위험','경미한 위험'],['moderate risk','moderate concern','moderate','中度風險','中度风险','중간 주의','중위험'],['high risk','high concern','risk','高風險','高风险','重風險','重风险','高度風險','高度风险','重度風險','重度风险','높은 주의','고위험']];
 function status(s,tier){if(Number.isInteger(tier)&&tier>=0&&tier<4)return localized(statusRows[tier],idx());const x=key(s);let i=variants.findIndex((a,i)=>[...a,...statusRows[i],japanese[statusRows[i][2]]].filter(Boolean).some(v=>key(v)===x));return i<0?s:localized(statusRows[i],idx());}
 const notice=()=>L('含非實測資料','含非实测数据','Includes non-measured data','실측이 아닌 데이터 포함');
 const notMeasured=()=>L('非實測數據','非实测数据','Not measured','실측 아님');
 const notExam=()=>L('非實際體檢','非实际体检','Not an actual exam','실제 검진 아님');
 const promo=/\b(?:design mockup|design illustration|for demonstration|for showcase|showcase|showroom|demo|demonstration|illustrative)\b|設計示意|设计示意|範例|范例|示範|示范|示例|展示|演示|데모|예시|샘플|시연|체험용/i;
  const localLabels=[
   ['心動時刻','心动时刻','Heart Moment','심박 순간',['心跳時刻','心跳时刻','심장 순간','심장 박동 순간']],
   ['AI 推算健康年齡','AI 推算健康年龄','AI-estimated wellness age','AI 추정 건강 나이',['AI 推算生理年齡','AI 推算生理年龄','AI 추정 나이']],
   ['新增寵物','新增宠物','New Pet','새 반려동물',['New Pet']],
   ['今日照顧','今日照顾',"Today's Care",'오늘의 돌봄',["Today’s to-dos","Today's to-dos"]]
  ];
 // R42. Translate UI captions only. User entries, saved values and metrics never pass through the dictionaries.
 const chromeLabels=[
  ['DeepPet 商城','DeepPet 商城','DeepPet Store','DeepPet 스토어','DeepPet ショップ'],
  ['新增好友與行動條碼','添加好友与二维码','Add friends and QR code','친구 추가 및 QR 코드','友だち追加とQRコード',['新增好友與 QR Code','新增好友与 QR Code']]
 ];
 const chromeMap=new Map();
 for(const row of chromeLabels)for(const item of row.flat())chromeMap.set(item,row);
 const mapText={Park:['公園','公园','Park','공원','公園'],'Park Rd.':['公園路','公园路','Park Rd.','공원로','公園通り'],'Pet Lane':['寵物巷','宠物巷','Pet Lane','반려동물길','ペット通り']};
 const wordsJA={
  'New User':'新規ユーザー','No pet yet: first-time experience':'ペット未登録の初回画面','Scroll through pets':'ペット一覧をスクロール',
  'Review upcoming vaccination':'次の予防接種を確認','Review upcoming checkup':'次の健康診断を確認',
  'Today’s steps':'今日の歩数','Preloaded (not measured)':'サンプル記録（実測値ではありません）','GPS Location':'GPSの位置情報','GPS location':'GPSの位置情報','Location & safe area':'位置情報と安全エリア','GPS on':'GPS オン','GPS off':'GPS オフ','View map & safe area':'地図と安全エリアを見る',
  'Product walkthrough map, not actual GPS coordinates':'案内用の地図です。実際のGPS座標ではありません。','map of pet location and geofence':'ペットの位置と安全エリアの地図',
  'Health change needs attention':'健康状態の変化を確認してください','Tasks due today':'本日の確認事項',
  'Day':'1日','7 days':'7日間','30 days':'30日間','Choose a single day':'1日を選択','Choose date':'日付を選択','Previous day':'前日','Next day':'翌日',
  'Detailed analysis':'詳しい分析','Overall heart rate, breathing, HRV and beat regularity.':'心拍数、呼吸数、HRV、心拍リズムを総合評価します。','Heart rate and its stability.':'心拍数とその安定性。','Breathing rate and stability.':'呼吸数とその安定性。','Variation in valid beat intervals.':'有効な心拍間隔のばらつき。','Regularity of valid heartbeats.':'有効な心拍の規則性。','Good. Maintain the usual routine.':'良好です。いつもの生活リズムを保ちましょう。','建議':'アドバイス','持續追蹤':'経過の確認','看7天趨勢':'7日間の推移','看30天趨勢':'30日間の推移',
  '先讓寵物安靜休息，核對心跳、呼吸及項圈貼合；優先查看最低分項及波形。':'静かに休ませ、心拍、呼吸、首輪の装着状態を確認し、最も点数の低い項目と波形から見直してください。',
  '在相同條件下追蹤；若異常持續或反覆出現，請諮詢獸醫。':'同じ条件で経過を観察し、異常が続く場合や繰り返す場合は獣医師に相談してください。',
  '維持作息，持續追蹤。':'いつもの生活リズムを保ち、経過を見守りましょう。',
  '在涼爽安靜處確認休息時呼吸頻率及是否費力；不要用運動測試呼吸。':'涼しく静かな場所で、安静時の呼吸数と息苦しさの有無を確認してください。呼吸を確かめるために運動させないでください。',
  '確認項圈有戴好。等牠安靜下來後，看看呼吸是否平順、精神是否和平常一樣。':'首輪のつけ方を確認し、落ち着いてから、楽に呼吸できているか、普段どおり元気かを見てください。',
  '看看牠安靜時，心跳是否也常常忽快忽慢。若反覆出現，請把紀錄給獸醫看。':'休んでいるときにも心拍の速さが頻繁に変わるかを見てください。繰り返す場合は獣医師に記録を見せましょう。',
  'Rest duration, sleep quality and continuity.':'休息時間、睡眠の質と連続性。','Awake':'覚醒','Hover to inspect each half-hour':'30分ごとの区間を選択して確認','Overnight heart–breathing × rest':'夜間の心拍・呼吸と休息','Rest and nighttime heart/breathing':'休息と夜間の心拍・呼吸','Observe':'経過観察','Co-occurrence is not proof that heart or breathing changes caused interrupted rest.':'同時に起きても、心拍や呼吸の変化が休息を中断させたとは限りません。',
  'Overall energy, post-activity recovery and calmness.':'活力、活動後の回復、落ち着きを総合評価します。','Daily energy and activity.':'日々の活力と活動。','Heart rate and breathing recovery within two minutes after activity.':'活動後2分間の心拍数と呼吸数の回復。','Physiological stability during quiet rest.':'安静時の生理的な安定度。',
  '立即停止額外運動，確認休息後心率與呼吸；不要為重測而增加運動。若有效讀數持續嚴重異常，立即聯絡獸醫。':'すぐに運動をやめ、休息後の心拍数と呼吸を確認してください。再測定のために運動を追加しないでください。有効な測定値に著しい異常が続く場合は、すぐに獣医師に連絡してください。',
  '優先調整活動安排，追蹤精力、兩分鐘恢復及安靜平穩程度。':'活動量を見直し、活力、2分間の回復、安静時の落ち着きを確認してください。',
  '觀察是否較平常不願活動、精神或食慾改變，核對休息及心肺紀錄；不要為提高分數而強迫活動。':'普段より動きたがらない、元気や食欲が変わったなどの様子に注意し、休息と心肺の記録を確認してください。点数を上げるために運動を強いないでください。',
  '若現在有呼吸費力、牙齦發藍或蒼白、倒下或無法站立，立即聯絡獸醫急診；不要等待下一次量測。':'今、呼吸が苦しそう、歯ぐきが青い・白い、倒れた、立てないなどの症状があれば、次の測定を待たずに救急動物病院へ連絡してください。',
  '減少噪音與刺激，讓寵物自行安定，核對安靜時呼吸、心跳及休息品質；觀察不適、疼痛或坐立不安是否持續。':'騒音や刺激を減らし、自然に落ち着くのを待って、安静時の呼吸、心拍、休息の質を確認してください。不快感や痛み、落ち着かない様子が続くか観察しましょう。',
  '請優先處理此期間的持續偏離，先確認目前狀態；整理本週低分日期及近期變化。':'期間中の継続的な変化に注意し、まず現在の様子を確認してください。今週点数が低かった日と最近の変化を整理しましょう。',
  'Daily review':'日別の記録','No score':'未評価','Heart rate (bpm)':'心拍数（bpm）','0 min':'0分','1 min (60s)':'1分（60秒）','2 min (120s)':'2分（120秒）','Time 0–2 min (120 sec)':'経過時間 0～2分（120秒）','Drag or tap for a value':'ドラッグまたはタップで値を確認','Minute-by-minute changes':'1分ごとの変化',
  'The first point is the elevated observed rate; the next two correspond to 60 and 120 seconds. Minute summaries are estimates, not exact second-level measurements. Compare similar exertion and signal quality; the slope alone is not diagnostic.':'最初の点は上昇時の心拍数で、次の2点は60秒後と120秒後に対応します。分単位の集計は推定値で、秒単位の実測値ではありません。運動強度と信号の質が近い条件で比較してください。傾きだけでは診断できません。',
  'Heart rate rebounded during the recovery. The rest reference is specific to this episode, not a universal normal value.':'回復中に心拍数が再上昇しました。安静時の基準は今回の記録に限ったもので、すべてのペットに共通する正常値ではありません。',
  'DeepPet AI personalizes guidance using breed, age, weight and valid health records. Recorded height provides body-size context.':'DeepPet AI は品種、年齢、体重、有効な健康記録に基づいてお世話のヒントを提案します。体高が登録されている場合は体格の参考にします。','Generate Vet Visit Summary':'受診用のまとめを作成','14-day personal baseline':'この子の14日間の基準値','Paired':'ペアリング済み','Explore the 4G GPS health collar and service plans':'4G・GPS対応の健康管理首輪と料金プランを見る','Data sources and location sharing':'データの出所と位置情報の共有','良好・投薬・予防接種の通知':'健康状態・投薬・予防接種のお知らせ',
  'Local weather and outing tips':'近くの天気とお出かけのヒント','Choose to use your phone location. This sends approximate coordinates to Open-Meteo; it does not store coordinates or locate you in the background.':'同意するとスマートフォンのおおよその位置情報を Open-Meteo に送信します。位置情報の保存やバックグラウンドでの測位は行いません。','Weather near your phone, not necessarily the collar’s location or body temperature.':'スマートフォン周辺の天気です。首輪の現在地やペットの体温を示すものではありません。','Agree and update weather':'同意して天気を更新','Open Heart Moments':'心拍の瞬間を開く','Change pet photo':'ペットの写真を変更','Device information':'デバイス情報',
  'Private by default. New QR links contain only selected fields and pet ID. Previously sent QR links are static and cannot be revoked.':'初期設定は非公開です。新しいQRリンクには選択した項目とペットIDだけが含まれます。送信済みのQRリンクは固定され、取り消せません。','You control what gets shared':'共有する情報を選べます','Health records, location and family permissions are separate.':'健康記録、位置情報、家族のアクセス権は別々に設定します。','Stored in this browser':'このブラウザーに保存','Currently on':'有効','Nearby pet visibility':'近くのペットへの公開','Off':'オフ','Family access':'家族のアクセス権','Device & GPS settings':'デバイスとGPSの設定','Data handling':'データの取り扱い','Your pet record edits are saved in this browser.':'ペットの記録への変更はこのブラウザーに保存されます。','No clinical services, cloud medical records or real cross-device family sharing are connected.':'診療サービス、クラウドの診療記録、端末間の家族共有には接続していません。','Cloud storage and cross-device permissions are unavailable.':'クラウド保存と端末間の権限設定は利用できません。'
 };
 const termsJA={'Heart & breathing':'心肺','Heart & Breathing':'心肺','Heart rate':'心拍数','Breathing':'呼吸','Beat regularity':'心拍リズム','Heartbeat rhythm':'心拍リズム','Sleep & rest':'睡眠と休息','Sleep/rest':'睡眠と休息','Energy':'活力','Recovery':'回復','Rest & steadiness':'安静時の落ち着き','Energy & recovery':'活力と回復','Movement':'活動','Quiet rest':'安静','HRV':'HRV','Post-activity recovery':'活動後の回復','Recovery after activity':'活動後の回復','Resting steadiness':'安静時の落ち着き'};
 const termJA=s=>s.replace(/[A-Za-z]+(?:[ &/-]+[A-Za-z]+)*/g,v=>termsJA[v]||v).replace(/, /g,'、');
 const alertsJA={'優先處理':'優先して対応','需要改善':'見直しが必要','建議關注':'経過を確認','繼續保持':'今の状態を維持','立即處理':'直ちに対応','儘快處理':'早めに対応'};
 const breedsJA={'Alaskan Malamute':'アラスカン・マラミュート','Golden Retriever':'ゴールデン・レトリーバー','Labrador Retriever':'ラブラドール・レトリーバー','Shiba Inu':'柴犬','Siberian Husky':'シベリアン・ハスキー','British Shorthair':'ブリティッシュショートヘア','American Shorthair':'アメリカンショートヘア','French Bulldog':'フレンチ・ブルドッグ','German Shepherd':'ジャーマン・シェパード','Poodle':'プードル','Border Collie':'ボーダー・コリー','Ragdoll':'ラグドール','Maine Coon':'メインクーン'};
 function captionJA(n){
  if(Object.hasOwn(wordsJA,n))return wordsJA[n];
  let s=n;
  if(s.includes(' · ')){
   const [a,...rest]=s.split(' · '),tail=rest.join(' · ');
   if(alertsJA[tail])return status(a)+' · '+alertsJA[tail];
   if(Object.hasOwn(wordsJA,tail))return a+' · '+wordsJA[tail];
  }
  if(/^大きな変化：/.test(s))return s.replace(/活動後兩分鐘心率下降幅度/g,'活動後2分間の心拍数の低下幅').replace(/休息時心率/g,'安静時心拍数').replace(/次／分/g,'回／分');
  if(s.startsWith('主な下位点：'))return s.replace('主な下位点：','主な項目：');
  return s.replace(/^Preset battery (\d+%)$/,'表示用バッテリー残量 $1')
   .replace(/^Progress (\d+%)$/,'記録の進捗 $1')
   .replace(/^(\d+) local authorizations$/,'この端末の許可 $1件')
   .replace(/^(\d+)\/14 valid days · building$/,'有効な記録 $1/14日 · 集計中')
   .replace(/^(\d{4}\/\d+\/\d+ · \d\d:\d\d) · Unconfirmed schedule, not a booking or prescription$/,'$1 · 未確認の予定です。予約や処方ではありません')
   .replace(/^Earliest unconfirmed: (.+?) · (\d\d:\d\d); (\d+) other doses? remain in Health\.$/,'最初の未確認分は $1（$2）です。ほかに$3件の投薬予定が健康管理にあります。')
   .replace(/^Review: (.+) \/100\.$/,(_,list)=>'要確認：'+termJA(list)+'（100点満点）。')
   .replace(/^Main inputs: (.+)\. (.+) is the weakest\.$/,(_,list,key)=>'主な項目：'+termJA(list)+'。最も点数が低いのは'+termJA(key)+'です。')
   .replace(/^(Heart rate|Breathing) median ([\d.]+) (bpm|\/min), reference ([\d.]+) \3; (higher|lower|same|equal)\.$/,(_,k,v,u,b,y)=>termJA(k)+'の中央値は'+v+(u==='bpm'?' bpm':'回/分')+'、基準値は'+b+(u==='bpm'?' bpm':'回/分')+'です。'+(y==='higher'?'基準より高めです。':y==='lower'?'基準より低めです。':'基準と同じです。'))
   .replace(/^Rate fit (\d+)\/100, stability (\d+)\/100, about ([\d.]+) minutes outside the reference band; the average alone is insufficient\.$/,'基準への適合度 $1/100、安定度 $2/100。基準範囲を外れた時間は約$3分です。平均値だけでは判断できません。')
   .replace(/^HRV reflects beat-interval variation: RMSSD ([\d.]+|—) ms, SDNN ([\d.]+|—) ms\. A comparable personal baseline is not established; a decline from usual cannot be asserted\.$/,'HRV は心拍間隔のばらつきを表します。RMSSD $1 ms、SDNN $2 ms。比較できる個別の基準値がないため、普段より低いとは判断できません。')
   .replace(/^上次 (\d+-\d+)：(\d+) 分；本日(下降|上升)(\d+)分。$/,(_,day,v,up,m)=>'前回（'+day+'）は'+v+'点。今日は'+m+'点'+(up==='下降'?'低下':'上昇')+'しました。')
   .replace(/^上次 (\d+-\d+)：(\d+) 分；本日持平。$/,'前回（$1）は$2点。今日は同じ点数です。')
   .replace(/^(7|30)天 (\d+)分（(\d+\/\d+)日有效） · (7|30)天 (\d+)分（(\d+\/\d+)日有效）$/,'$1日間 $2点（有効 $3日） · $4日間 $5点（有効 $6日）')
   .replace(/^Generated records: (.+?) — review the reasons and advice in this section\.$/,(_,a)=>'サンプル記録：'+termJA(a)+'。この項目の理由とアドバイスを確認してください。')
   .replace(/^Nighttime (heart rate|breathing) ([\d.]+) (bpm|breaths\/min), ([\d.]+)% (above|below) its recent night mean$/,(_,what,v,u,n,sign)=>'夜間の'+(what==='heart rate'?'心拍数':'呼吸数')+'は'+v+(u==='bpm'?' bpm':'回/分')+'。直近の夜間平均より'+n+'%'+(sign==='above'?'高め':'低め')+'です。')
   .replace(/^(.+?) (\d+)\/100 — Review records promptly\.$/,(_,k,v)=>termJA(k)+' '+v+'/100。早めに記録を確認してください。')
   .replace(/^Overall score is relatively good, but (.+) is (\d+)\/100 and merits closer monitoring\.$/,(_,k,v)=>'総合スコアは比較的良好です。'+termJA(k)+'は'+v+'/100のため、引き続き注意して見守りましょう。')
   .replace(/^After activity, heart rate fell ([\d.]+) bpm \(([\d.]+) → ([\d.]+)\)\. Rest reference: ([\d.]+) bpm; returning to it would require a fall of about ([\d.]+) bpm\. At two minutes it was still ([\d.]+) bpm above reference, so a fall alone is not full recovery\.$/,'活動後の心拍数は $1 bpm 低下しました（$2 → $3）。安静時の基準 $4 bpm に戻るには約 $5 bpm の低下が必要です。2分後も基準より $6 bpm 高く、低下だけでは十分な回復とは判断できません。')
   .replace(/^Breathing at two minutes: ([\d.]+)\/min vs rest reference ([\d.]+)\/min \(breathing recovery (\d+)\/100; heart recovery (\d+)\/100\)\. Both and the recovery trajectory affect the score\.$/,'2分後の呼吸数は$1回/分、安静時の基準は$2回/分です。呼吸の回復 $3/100、心拍の回復 $4/100と、その推移を評価に使います。')
   .replace(/^Representative recovery window: observed elevated value at ([\d:]+), ([\d.]+) bpm; observation at ([\d:]+), ([\d.]+) bpm; about ([\d.]+) bpm lower over the two-minute window\.$/,'回復区間の例。$1 の上昇時に $2 bpm、$3 に $4 bpm を記録し、2分間で約 $5 bpm 低下しました。')
   .replace(/^(\d+) valid days; (\d+) below 80\. Reasons below concern the lowest-scoring day ([\d-]+) \((\d+)\/100\)\.$/,'有効な$1日中、80点未満は$2日です。以下は最も点数が低かった$3（$4/100）の説明です。')
   .replace(/^期間內 (\d+\/\d+) 個有效日低於80分；最低 (\d+) 分（([\d-]+)），最近有效日 (\d+) 分（([\d-]+)）。$/,'有効日のうち$1日が80点未満。最低$2点（$3）、直近の有効日は$4点（$5）。')
   .replace(/^查看最低分日 ([\d-]+)$/,'最低点の日（$1）を見る');
 }
 // Calendar labels for preloaded walkthroughs. The effective record date is NOT the device's calendar.
 // Re-evaluate once per pass. Never infer from a date, pet name, or score alone.
 const text43=(tw,cn,en,ko,ja)=>[tw,cn,en,ko,ja][idx()];
 function calendar43(){
  if(typeof state==='undefined'||state.emptyPreview||state.dpExternalPublic||root.DeepPetShowroomMode!==true)return null;
  try{
   if(root.DeepPetWalkthrough274?.isBuiltIn?.()!==true||root.DeepPetPresentationMode299?.eligible?.()!==true)return null;
   const date=localDate(),key=iso(date);
   if(!/^\d{4}-\d\d-\d\d$/.test(key))return null;
   const offset=n=>iso(new Date(date.getFullYear(),date.getMonth(),date.getDate()+n)).slice(5).replace('-','/');
   return {key,last:offset(0),prior:offset(-1),next:offset(1)};
  }catch{return null;}
 }
 const extraJA={
  'Create a pet profile':'ペットのプロフィールを作成','No collar step data':'首輪の歩数データがありません','Connect a 4G collar to view location':'位置情報を確認するには4G首輪を接続してください','Pet location unavailable':'ペットの位置情報を取得できません',

  'Public pet profile':'ペットの公開プロフィール','Health data is private':'健康情報は非公開です','Not shared':'非公開','Currently visible only to the owner.':'現在は飼い主だけが閲覧できます。','Back to my pet':'自分のペットに戻る',
  'Near the healthy range. Monitor changes.':'良好な範囲に近い値です。変化を見守りましょう。',
  'Health & care reminders':'健康とお世話のリマインダー','Important changes, medication and vaccines appear here.':'重要な変化、投薬、予防接種の予定を確認できます。','Reminder settings':'リマインダー設定','Health changes':'健康状態の変化','In-app reminder list':'アプリ内のリマインダー一覧','Medication schedule':'投薬予定','Vaccines & exams':'予防接種と健康診断','Geofence':'安全エリア',
  'Settings filter in-app reminders only. High-risk health warnings and event history remain. Push notifications are not connected.':'設定の対象はアプリ内のリマインダーのみです。高リスクの健康警告と履歴は残ります。プッシュ通知は接続されていません。',
  'Energy and recovery changed':'活力と回復に変化があります','Heart & breathing need a closer look':'心拍と呼吸を確認してください','No reminders right now':'現在、リマインダーはありません',
  'Recorded change: what to do next':'記録された変化と対応','A rate change alone does not confirm breathing distress or heart disease.':'数値の変化だけでは、呼吸困難や心臓病とは判断できません。',
  'If breathing is difficult or your pet collapses now, seek emergency veterinary care immediately.':'今、呼吸が苦しそうな場合や倒れた場合は、直ちに救急動物病院を受診してください。',
  'Labored breathing, blue or gray/pale gums or tongue, collapse or inability to stand require immediate care. Do not wait for another reading.':'呼吸が苦しそう、歯ぐきや舌が青い・灰色・白っぽい、倒れた、立てないなどの場合は、次の測定を待たず、すぐに受診してください。',
  'Stop activity, keep your pet calm and cool, contact an emergency vet and travel safely. Do not give unprescribed medication.':'運動をやめ、静かで涼しい場所で安静にさせ、救急動物病院に連絡し、安全に移動してください。処方されていない薬は与えないでください。',
  'If there are no such signs, check whether your pet was recently active or excited. Review readings at rest. Contact your vet if changes persist or your pet seems unwell.':'これらの症状がなければ、直前の運動や興奮の有無を確認し、安静時の記録を見直してください。変化が続いたり、具合が悪そうな場合は獣医師に連絡してください。',
  'Short-nosed dogs such as pugs and French bulldogs are more prone to airway problems. Habitual noisy breathing does not mean it is safe.':'パグやフレンチ・ブルドッグなどの短頭犬は、気道に問題が起きやすい犬種です。普段から呼吸音が大きくても安全とは限りません。',
  'Heart & breathing waveform':'心拍と呼吸の波形','Latest 8 seconds · scrolling waveform':'直近8秒間の波形','Full-day waveform & intervals':'1日の波形と変化の区間','Urgent alerts':'緊急のお知らせ'
 };
 function alerts43(s){
  if(Object.hasOwn(extraJA,s))return extraJA[s];
  return s.replace(/^Some rings show past records · (\d{4}-\d\d-\d\d)$/,'一部のリングは過去の記録を表示しています · $1')
   .replace(/^Current reminders · (\d+)$/,'リマインダー · $1件')
   .replace(/^Energy and recovery score (\d+)\/100; review energy and the two-minute HR drop\.$/,'活力と回復は$1/100です。活力と2分間の心拍数の低下幅を確認してください。')
   .replace(/^Currently (\d+)\/100\. Keep recording everyday routines\.$/,'スコアは$1/100です。日常の記録を続けましょう。')
   .replace(/^Next dose · (.+)$/,'次の投薬 · $1').replace(/^(\d\d:\d\d) · Due$/,'$1 · 要確認')
   .replace(/^(Heart rate|Breathing|Breathing rate) marked (elevation|decrease|drop) · (.+)$/,(_,k,m,v)=>(k==='Heart rate'?'心拍数':'呼吸数')+(m==='elevation'?'の大幅な上昇':'の大幅な低下')+' · '+v.replace('breaths/min','回/分'))
   .replace(/^Alert confirmed ([\d:]+) · (.+?) \| Interval extreme \(minute aggregate\) ([\d:]+) · (.+)$/,'通知時の値 $1 · $2 | 区間の極値（分単位） $3 · $4');
 }
 function recordText43(n,e,c){
  if(!e||!n)return n;
  if(e.matches('.summary-day strong,.dp945-measured-summary-title'))return text43('今日總結','今日总结','Today’s summary','오늘의 요약','今日のまとめ');
  if(e.matches('.dp-today-focus .focus-eyebrow,.dp-today-more-page .dp-independent-head b'))return text43('今日關注','今日关注','Today’s focus','오늘의 체크포인트','今日のポイント');
  if(e.matches('.dp275-urgent h4,.dp936-urgent-head b,.dp905-milo-heading b,.dp66-urgent-header strong'))return text43('應急提醒','应急提醒','Urgent alerts','긴급 알림','緊急のお知らせ');
  if(e.matches('.dp288-event .dp288-value')&&state.lang==='ja'&&/^(Heart rate|Breathing rate)$/.test(n))return n==='Heart rate'?'心拍数':'呼吸数';
  if(state.lang==='ja'&&e.matches('.mini-live-title')){if(n==='心跳')return '心拍';if(n==='呼吸')return '呼吸';}
  if(e.matches('.dp288-event .dp288-muted')&&/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(n)){
    const f=state.dp1059AlertFocus;
    if(f?.pet===state.dog&&f.date===state.dp90WaveDate&&f.kind===state.dp90WaveKind&&f.minute===state.dp932WaveMinute){
     const label=c?text43('範例紀錄','示例记录','Sample record','예시 기록','サンプル記録'):text43('事件紀錄','事件记录','Recorded event','기록된 이벤트','イベント記録');
     return label+' · '+n+' · '+text43('分鐘彙整','分钟汇总','Minute summary','분 단위 요약','分単位の集計');
    }
  }
  if(!c)return n;
  if(e.matches('[data-action="deep-day-jump"]'))return e.dataset.days==='-1'?c.prior:c.last;
  if(e.matches('.dp294-step-copy b'))return text43('當日步數','当日步数','Daily steps','일일 걸음 수','当日の歩数');
  if(e.matches('.ai-suggestion-sub')){
   if(/^(?:今天安排的用藥|今天安排的用药|Medication scheduled today|오늘 투약 예정|本日の投薬予定)/.test(n))return text43('當日用藥 · 待確認','当日用药 · 待确认','Scheduled dose · unconfirmed','해당일 투약 · 확인 필요','当日の投薬予定・要確認');
   if(/^(?:今天需要處理的健康紀錄|今天需要处理的健康记录|Care record to handle today|오늘 처리할 건강 기록|本日確認する健康記録)/.test(n))return text43('待確認的健康紀錄','待确认的健康记录','Care record to review','확인할 건강 기록','確認する健康記録');
  }
  if(e.matches('.dp284-followup p'))return n.replace('本日',text43('當日','当日','this day','해당일','当日')).replace('今天','当日').replace('今日は','この日は').replace('오늘','해당일');
  if(e.matches('.subtitle')&&/8/.test(n)&&/波形|waveform|파형/.test(n))return text43('8 秒波形回放','8 秒波形回放','8-second replay','8초 파형 다시 보기','8秒間の波形再生');
  if(e.matches('small')&&/^(?:明天|Tomorrow|내일|明日)\s*·\s*\d\d:\d\d$/.test(n))return n.replace(/^\S+/,c.next);
  return n;
 }
 function scope43(el,c){
  if(!el||el.nodeType!==1)return;
  const targets='.summary-day,.deep-day-picker-top,.dp941-prevention-heading,.alerts-v44 .alerts-hero>div,.dp275-urgent,.dp140-alert-choice,.dp-deep-alert-heading';
  const roots=Array.from(el.querySelectorAll(targets));if(el.matches(targets))roots.push(el);
  for(const e of roots){
   if(e.matches('.dp140-alert-choice')){
    const {date,minute,second}=e.dataset,m=Number(minute);
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||!/^\d{1,4}$/.test(minute)||m>=1440)continue;
    const pad=x=>String(x).padStart(2,'0'),time=pad(Math.floor(m/60))+':'+pad(m%60)+(/^\d{1,2}$/.test(second)&&Number(second)<60?':'+pad(second):'');
    const label=e.textContent.trim()+' · '+date+' '+time;
    if(e.getAttribute('aria-label')!==label)e.setAttribute('aria-label',label);
    continue;
   }
   if(e.matches('.dp275-urgent,.dp-deep-alert-heading'))continue;
   let note=e.querySelector(':scope > [data-dp43-day]');
   if(!c||e.matches('.summary-day')){note?.remove();continue;}
   const picker=e.matches('.deep-day-picker-top');
   const label=picker?text43('範例紀錄','示例记录','Sample day','예시 기록','サンプル記録'):text43('範例紀錄','示例记录','Sample records','예시 기록','サンプル記録')+' · '+c.key;
   if(!note){note=document.createElement('span');note.dataset.dp43Day='';note.style.cssText='display:inline-block;font-size:12px;font-weight:600;color:inherit;line-height:1.35;margin-inline-start:4px;white-space:normal';e.append(note);}
   if(note.textContent!==label)note.textContent=label;
  }
 }
 const careJA49=Object.freeze({
  'Add a vaccination':'予防接種を追加','✓ Mark as given':'✓ 接種済みにする','Mark as given':'接種済みにする','Scheduled':'予約済み','Undo vaccination':'接種済みを取り消す',
  'Add medication plan':'投薬計画を追加','Today’s doses':'今日の投薬','Medication plans':'投薬計画','Dose history':'投薬履歴','Medication observations':'投薬前後の様子','Confirm no current medication':'現在投薬していないことを確認','Undo no-medication confirmation':'投薬なしの確認を取り消す',
  'Choose by weight; follow the label.':'製品の説明に従い、体重に合うものを選んでください。',
  'Recovery status':'回復の様子','Recovery tracking':'回復の記録','Track recovery after illness, surgery or activity.':'病気や手術、運動の後の様子を記録できます。','Recovery reason':'回復を見守る理由','After activity':'運動後','After illness':'病気の後','After medication':'投薬後','After surgery':'手術後','Other':'その他','Add details (optional)':'詳しい状況を追加（任意）','Start recovery tracking':'回復の記録を始める','Past care checks':'これまでの記録','When to contact a vet':'獣医師に相談する目安',
  'Care notes remain in this pet’s history.':'メモはこのペットの履歴に残ります。',
  'Contact a veterinarian if changes persist for days or occur with reduced energy, appetite or coughing. Breathing distress, collapse or inability to stand needs urgent care.':'変化が数日続く場合や、元気や食欲がない、咳が出るなどの症状がある場合は獣医師に相談してください。呼吸が苦しそう、倒れた、立てない場合はすぐに救急受診してください。',
  '7-day meal records & plan':'7日間の食事記録と予定','AI daily energy target':'AIが提案する1日の目標カロリー','Consumed':'摂取済み','Remaining':'残り','Adjust daily target':'1日の目標を調整','Meals today':'今日の食事','Photo / Log meal':'写真を撮る・食事を記録','Past 7 days':'過去7日間','Next 7 days':'今後7日間','View food log by date':'日付ごとに食事記録を見る','Use recent food details':'前回の食品情報を使う'
 });
 function chromeText(n,e){
  if(e?.hasAttribute?.('data-dp43-day'))return n;
  if(state.lang==='ja'&&state.tab==='health'&&typeof n==='string'){
   if(Object.hasOwn(careJA49,n))return careJA49[n];
   const ja=n.replace(/^(\d+\/\d+) confirmed$/,'確認済み $1').replace(/^(\d\d:\d\d) · Pending$/,'$1 · 未確認').replace(/^(\d+) records?$/,'$1件').replace(/^(\d\d:\d\d) · Meal (\d+)$/,'$1 · $2食目').replace(/^(\d+) meals? · /,'$1食 · ').replace(/^Consumed ([\d,.]+ kcal)$/,'摂取済み $1').replace(/^Remaining ([\d,.]+ kcal)$/,'残り $1');
   if(ja!==n)return ja;
  }

  const row=chromeMap.get(n);
  if(row)return row[idx()];
  if(e?.localName==='text'&&Object.hasOwn(mapText,n))return mapText[n][idx()];
  if(state.lang==='ja'&&e?.matches('.hero-meta,.dp367-breed')){
   const parts=n.split(' · ');if(Object.hasOwn(breedsJA,parts[0])){parts[0]=breedsJA[parts[0]];return parts.join(' · ');}
  }
  if(state.lang==='ja'&&n.length<=700){const s=alerts43(n);if(s!==n)return s;}
  if(state.lang==='ja'&&n.length<=700&&/[A-Za-z]{2}|[建持看先在維確立優觀若減請上天期查大主處改]/.test(n))return captionJA(n);
  return n;
 }
 function clean(value,kind='text',element=null){
  if(element?.hasAttribute?.('data-dp43-day'))return value;
  let v=String(value??'');if(state.lang==='zh')v=v.replace(/\u7167[\u8b77\u62a4\u9867]/g,'照顾');else if(state.lang==='zht')v=v.replace(/\u7167[\u8b77\u62a4\u987e]/g,'照顧');let n=norm(v);if(!n)return v;if(state.lang==='en'&&/^\d+(?:\.\d+)?years?$/.test(n))return n.replace(/(\d)(years?)$/,'$1 $2');
  const rendered=chromeText(n,element);if(rendered!==n)return (v.match(/^\s*/)?.[0]||'')+rendered+(v.match(/\s*$/)?.[0]||'');
  if(legacy.has(n)){const replacement=legacy.get(n);return state.lang==='ja'?(japanese[replacement]||replacement):replacement;}
  if(state.lang==='ja'&&japanese[n])return japanese[n];
  const suffix=n.match(/\s*[›→]$/)?.[0]||'';const bare=key(n.replace(/\s*[›→]$/,''));
  for(const row of localLabels){if([...row.slice(0,4),...row[4],japanese[row[2]]].filter(Boolean).some(x=>key(x)===bare))return localized(row,idx())+suffix;}
  const riskPrefix=n.match(/^(.+?)(\s*[·・]\s*.+)$/);
  if(riskPrefix){const v=status(riskPrefix[1]);if(v!==riskPrefix[1])return v+riskPrefix[2];}
  if(state.lang==='zh')v=v.replace(/谘询/g,'咨询').replace(/讯号品质/g,'信号质量').replace(/量测/g,'测量').replace(/反复低分纪录/g,'反复低分记录').replace(/乾糧|乾粮/g,'干粮').replace(/濕糧|濕粮/g,'湿粮').replace(/雞肉/g,'鸡肉').replace(/雞蛋/g,'鸡蛋').replace(/米飯/g,'米饭').replace(/新增項目/g,'新增项目').replace(/嚴重异常/g,'严重异常').replace(/列印/g,'打印').replace(/量測資料|測量資料/g,'测量数据').replace(/資料/g,'资料').replace(/紀錄/g,'记录').replace(/儲存/g,'保存');
  if(v!==String(value??''))return v;
  const found=lookup.get(bare);if(found)return (v.match(/^\s*/)?.[0]||'')+localized(found,idx())+suffix+(v.match(/\s*$/)?.[0]||'');
  // Labels only, never strip genuine clinical records, sample counts or actual history.
  if(/^(?:design mockup|design illustration|for demonstration only|showcase|showroom|demo|sample|sample only|demo only|design concept|設計示意|设计示意|範例|范例|示範|示范|示例|展示|演示|僅供展示|仅供展示|데모|예시|샘플|시연|체험용)$/i.test(n))return '';
  if(/^(?:source|data source|來源|来源|資料來源|数据来源|출처|자료 출처)\s*[:：]/i.test(n)){
   if(/exam|examination|檢驗|检验|體檢|体检|검진/i.test(n)&&/generated|synthetic|sample|生成|合成|예시/i.test(n))return notExam();
   if(/generated|historical|synthetic|replayed|sample|general|built-in|生成|合成|歷史|历史|內建|内置|생성|과거|내장/i.test(n))return notice();
  }
  if(/^(?:Daily Summary|今日總結|今日总结|오늘 요약)\s*[（(](?:sample|preview|generated data|demo|not measured|展示|示例|參考|参考|생성 기록)[）)]$/i.test(n))return L('今日總結','今日总结','Daily Summary','오늘 요약');
  if(/^(?:Scored?|Scores?|有分數|有分数|評分|评分|점수)\s*(7\s*[-–/／]\s*7|30\s*[-–/／]\s*30)(?:\s*(?:days?|日|天|일))?\.?$/i.test(n))return '';
  const detail=n.match(/^(heart rate|heartbeat|breathing|respiration|sleep|rest|activity|recovery|energy|HRV)\s+(?:changes?(?:\s+details?)?|details?)$/i);if(detail){const titles={'heart rate':['心率詳情','心率详情','Heart Rate Details','심박수 상세'],heartbeat:['心率詳情','心率详情','Heart Rate Details','심박수 상세'],breathing:['呼吸詳情','呼吸详情','Breathing Details','호흡 상세'],respiration:['呼吸詳情','呼吸详情','Breathing Details','호흡 상세'],sleep:['睡眠詳情','睡眠详情','Sleep Details','수면 상세'],rest:['休息詳情','休息详情','Rest Details','휴식 상세'],activity:['活動詳情','活动详情','Activity Details','활동 상세'],recovery:['恢復詳情','恢复详情','Recovery Details','회복 상세'],energy:['精力詳情','精力详情','Energy Details','활력 상세'],hrv:['HRV 詳情','HRV 详情','HRV Details','HRV 상세']};return L(...titles[detail[1].toLowerCase()]);}
  if(/^(?:活動示意|活动示意|活動範例|活动范例|활동 예시)(?:\s*[·・]\s*.*)?$|^(?:activity|motion)\s+(?:demo|sample|preview)(?:\s*[·・]\s*.*)?$/i.test(n))return L('非即時活動','非实时活动','Not live activity','실시간 활동 아님');
  if(promo.test(n)){
    // Remove decorative qualifiers; keep functional or medical meaning.
    if(/not (?:real|live|actual)|非實測|非实测|非即時|非实时|실측 아님|실제.*아님/i.test(n)&&/data|reading|waveform|measurement|數據|数据|量測|测量|측정|데이터/i.test(n))return notMeasured();
    if(/^(?:sample|demo|showcase|preview)\s+(?:pet|profile)\b/i.test(n))return L('寵物資料','宠物资料','Pet Profile','반려동물 정보');
    if(/^(?:sample|demo|showcase)\s+(?:data|readings?|values?|waveforms?)\b/i.test(n))return notMeasured();
    if(/^(?:sample|demo|preview)\s+(?:exam|checkup|examination)\b/i.test(n))return notExam();
    if(/^(?:sample|demo|preview)\s+(?:schedule|appointment)\b/i.test(n))return L('待確認','待确认','Unconfirmed','미확인');
    v=v.replace(/\s*[（(](?:demo|showcase|sample|展示|示例|範例|范例|데모|예시|샘플)[）)]/gi,'');
    v=v.replace(/^(?:demo|showcase|showroom|design mockup|design illustration)\s*[·:：–-]\s*/i,'');
    v=v.replace(/^(?:設計示意|设计示意|展示|演示|範例|范例|示例|데모|예시|샘플)\s*[·:：–-]\s*/,'');
  }
  return v;
 }
 function apply(el){if(!el||el.nodeType!==1||el.closest(owner))return;

   const calendar=calendar43();scope43(el,calendar);
   const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
   while(n=tree.nextNode()){
    const parent=n.parentElement;if(!parent||parent.closest(owner+',input'))continue;
    const value=n.nodeValue;if(!norm(value)||root.DeepPetPresentationPreservesOwnerTextV1089?.(value))continue;let next=clean(value,'text',parent);const display=recordText43(norm(next),parent,calendar);if(display!==norm(next))next=display;
    const tierEl=parent.closest(statusSel);if(tierEl&&tierEl.childElementCount===0){const tiers=['healthy','mild','moderate','high'];const t=tiers.findIndex(x=>tierEl.classList.contains('dp1040-tier-'+x));next=status(next,t);}
    if(next!==value)n.nodeValue=next;
   }
   for(const e of [el,...el.querySelectorAll('[title],[aria-label],[alt],[placeholder]')]){if(e.closest(owner))continue;
    for(const k of ['title','aria-label','alt','placeholder']){const old=e.getAttribute(k);if(old!==null&&!root.DeepPetPresentationPreservesOwnerTextV1089?.(old)){const v=clean(old,'attribute',e);if(v!==old)e.setAttribute(k,v);}}}
 }
 function run(){for(const el of document.querySelectorAll('#app,#overlay-root,#dp-story-panel,#dp-intro-root'))apply(el);
  const main=document.querySelector('#app .app-main');if(main){for(const e of main.querySelectorAll('.dp269-data-status')){if(e.textContent!==notice())e.textContent=notice();}}
  root.DeepPetBuildVersion=root.DeepPetReleaseVersion;for(const e of document.querySelectorAll('#app .app-build-version'))if(e.textContent!==('DeepPet Version '+root.DeepPetReleaseVersion))e.textContent=('DeepPet Version '+root.DeepPetReleaseVersion);
 }
 if(typeof render==='function'){const prev=render;render=function(...args){const r=prev.apply(this,args);run();return r;};}
 // Limit late changes to inserted fragments and edited captions. Full renders still explicitly call run().
 const pending=new Set();let queued=false;
 function queue(node){
  if(!node||node.nodeType!==1||!node.isConnected)return;
  pending.add(node);
  if(queued)return;
  queued=true;
  requestAnimationFrame(()=>{
   queued=false;const batch=new Set(pending);pending.clear();
   for(const el of batch){
    if(!el.isConnected)continue;
    let ancestor=el.parentElement;
    while(ancestor&&!batch.has(ancestor))ancestor=ancestor.parentElement;
    if(!ancestor)apply(el);
   }
  });
 }
 const obs=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='characterData')queue(r.target.parentElement);
   else for(const n of r.addedNodes)queue(n.nodeType===3?n.parentElement:n);
  }
 });
 for(const el of document.querySelectorAll('#app,#overlay-root,#dp-story-panel,#dp-intro-root'))obs.observe(el,{subtree:true,childList:true,characterData:true});
 root.DeepPetLocale270=Object.freeze({clean,status,notice,run,version:'10.282'});if(!root.__dpBooting)run();
})(window);
