/* Customer-facing copy only. Never alter recorded data, actions, scores or source identifiers. */
(function(){'use strict';
 const rules=[
 // Health record provenance is explicit; presentation terminology is not a data source.
 [/僅供(?:展示|預覽|示範)，不是實際健康評估。?/g,'非實測紀錄，不代表實際健康狀況。'],
 [/仅供(?:展示|预览|示范)，不是实际健康评估。?/g,'非实测记录，不代表实际健康状况。'],
 [/For preview only; not an actual health assessment\.?/gi,'Not based on actual measurements.'],
 [/미리보기 전용이며 실제 건강 평가가 아닙니다\.?/g,'실측 기록이 아니며 실제 건강 상태를 나타내지 않습니다.'],
 [/含(?:預覽|预览|示例|示範|示范)(?=[；;）)])/g,'含非實測紀錄'],
 [/미리보기 포함/g,'실측이 아닌 기록 포함'],
 [/(?:預覽|预览|示例|示範|示范|展示|演示|範例|范例|模擬|模拟)(?:驅蟲|驱虫|體檢|体检|用藥|用药|疫苗|照顧|护理|飲食|饮食)(?:紀錄|记录)?/g,m=>m.replace(/^(?:預覽|预览|示例|示範|示范|展示|演示|範例|范例|模擬|模拟)/,'系統生成的')],
 [/sample exam results/gi,'reference records, not actual examinations'],
 [/Built-in reference exam/gi,'Reference record (not an actual exam)'],
 [/內建參考檢驗/g,'參考紀錄（非實際檢驗）'],
 [/内建参考检验/g,'参考记录（非实际检验）'],
 [/내장 참고 검진/g,'참고 기록 (실제 검진 아님)'],
 [/미리보기 검진 결과/g,'실제 검진이 아닌 기록'],
 [/Daily Summary\s*\((?:sample|preview)\)/gi,'Daily Summary (not measured)'],
 [/No marked changes in this sample\./gi,'No marked changes in these non-measured records.'],
 [/\b(?:demo|showcase|showroom) (?:records?|data|values?|readings?)\b/gi,'records not from actual measurements'],
 [/\b(?:sample|preview) (?:exam|deworming|medication|vaccination|care|meal|recovery) records?\b/gi,'Generated care records'],
 [/\b(?:sample|preview) (?:exam|examination)\b/gi,'reference record (not an actual exam)'],
 [/\b(?:sample|preview) (?:schedule|appointment)\b/gi,'unconfirmed schedule'],
 [/\b(?:sample|preview) (?:data|records?|readings?)\b/gi,'records not from actual measurements'],
 [/\b(?:sample|preview)\s*\)/gi,'not measured)'],
 [/sample-record dates/gi,'dates without actual measurements'],
 [/(\d+)\s+sample(?=\s*[.;,])/gi,'$1 not measured'],
 [/sample\s+(?:data|records?|readings?|waveforms?|values?)/gi,'records not from actual measurements'],
 [/含(?:示例|示範|示范|演示)(?:資料|数据|數據)/g,'含非實測紀錄'],
 [/(?:預覽|预览|示範|示例|範例|展示|演示|模擬|模拟|示范|范例)(?:資料|數據|数据|紀錄|记录|资料|纪录)/g,'非實測紀錄'],
 [/可能是(?:預覽|预览|示例|示範|示范|展示)或自行填[寫写]/g,'可能是非實測紀錄或自行填寫'],
 [/미리보기 또는 직접 입력/g,'실측이 아닌 기록 또는 직접 입력'],
 [/미리보기 (?:기록|데이터|자료)/g,'실측이 아닌 기록'],
 [/預覽單位|预览单位/g,'相對單位'],[/preview units/gi,'relative units'],[/미리보기 단위/g,'상대 단위'],
 [/定位預覽|定位预览|模擬\s*GPS|模拟\s*GPS/g,'未取得即時定位'],
 [/Location preview|GPS (?:demo|preview)(?:\s*\(not live location\))?/gi,'No live location'],[/위치 미리보기|GPS 데모/g,'실시간 위치 없음'],
 [/Preview only\s*·\s*not live/gi,'Not a live measurement'],[/미리보기\s*·\s*실시간 측정 아님/g,'실시간 측정 아님'],
 [/(?:範例|示例|范例)行程/g,'待確認行程'],[/일정 미리보기/g,'확인되지 않은 일정'],
 [/確認模擬付款|确认模拟付款/g,'確認不扣款流程'],[/模擬付款完成|模拟付款完成/g,'不扣款流程完成'],
 [/模擬連接|模拟连接/g,'尚未實際配對'],
 [/connected\s*\(demo\)/gi,'Not paired to a device'],
 [/\b(?:demo|simulated) payment complete\b/gi,'No-charge checkout completed'],[/\bconfirm simulated payment\b/gi,'Confirm no-charge checkout'],
 [/모의 결제 완료/g,'결제 없는 절차 완료'],[/모의 결제 확인/g,'결제 없는 절차 확인'],
 [/投資人展示\s*·\s*新寵物體驗|投资人展示\s*·\s*新宠物体验/g,'新增寵物'],[/Investor demo\s*·\s*New pet experience/gi,'Add a pet'],
 [/20\s*公里內\s*·\s*展示|20\s*公里内\s*·\s*展示/g,'附近寵物（未取得即時位置）'],[/Within 20 km\s*·\s*demo/gi,'Nearby pets (no live location)'],
 [/\b(?:simulated|demo|illustrative|presentation|synthetic) (?:waveforms?|signals?|sensor readings|minute readings|health readings|data|records?|values?)\b/gi,'records not from actual measurements'],
 [/(?:示範|示范|示例|範例|范例|展示|演示|模擬|模拟)(?=波形|訊號|信號|读数|讀數|数值|數值|量測|測量|测量|結果|结果|趨勢|趋势|圖表|图表|預警|预警|警報|警报)/g,'非實測'],
 [/예시 데이터 포함|(?:데모|예시|샘플|모의|시뮬레이션)\s*(?:데이터|자료|기록|측정값|수치)/g,'실측이 아닌 기록'],
 // Precise UI strings are normalized by the canonical V10.271 copy layer. Do not
 // replace arbitrary occurrences of technical words or remove measurement qualifiers.
 [/\bConnected \(demo\)/gi,'Not paired'],
 [/\bDemo started\b/gi,'Local session started'],
 [/\bDemo report created\b/gi,'Report created — not a clinical report'],
 [/\bGPS DEMO\b/gi,'No live location'],
 [/\bOffline demo data\b/gi,'Offline data — not live'],
 [/\bConnection preview\b/gi,'Device connection'],
 [/\bConnect demo\b/gi,'Connect locally'],
 [/\bDisconnect demo\b/gi,'Disconnect locally'],
 [/\bJoin demo garden\b/gi,'Join locally'],
 [/\bDemo members, not real nearby pets\b/gi,'No live nearby pets'],
 [/\bDemo does not interpret real medical files\b/gi,'No clinical interpretation'],
 [/\bDemo readings only\./gi,'Not measured.'],
 [/\bInteractive demo · All sensor readings are simulated\b/gi,'Sensor data not measured'],

 ];
 function clean(value){let s=String(value??'');if(/Illustrative data|示意數據|示意数据|예시 데이터/.test(s))return s;const zh=typeof state!=='undefined'&&state.lang==='zh';const simplify=b=>zh?b.replaceAll('系統','系统').replaceAll('來源','来源').replaceAll('歷史','历史').replaceAll('生成資料','生成资料').replaceAll('非實測紀錄','非实测记录').replaceAll('非實測','非实测').replaceAll('實際','实际').replaceAll('健康狀況','健康状况').replaceAll('未核實','未核实').replaceAll('相對單位','相对单位').replaceAll('即時','实时').replaceAll('參考','参考').replaceAll('紀錄','记录').replaceAll('檢驗','检验').replaceAll('本機','本机').replaceAll('確認','确认').replaceAll('流程','流程').replaceAll('配對','配对').replaceAll('寵物','宠物'):b;for(const [a,b] of rules){s=s.replace(a,typeof b==='function'?(...args)=>simplify(b(...args)):simplify(b));}return s;}
 // Preserve explicit source notices and actual user-entered values; only visible UI copy is processed.
 const excluded='script,style,textarea,input,[contenteditable=true],.pet-name,.dp-pet-name,.hero-name,.dp54-name,[data-user-text],.dp269-data-status,.dp270-data-status,.chat-bubble,.dp-im-row,.dp70-note-entry';
 function preserved(v){return typeof window.DeepPetPresentationPreservesOwnerTextV1089==='function'&&window.DeepPetPresentationPreservesOwnerTextV1089(v);}
 function text(n){if(n.parentElement&&!n.parentElement.closest(excluded)&&!preserved(n.nodeValue)){const v=clean(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}}
 function attrs(e){if(e.closest('script,style,[contenteditable=true],.pet-name,.dp-pet-name,.hero-name,.dp54-name,[data-user-text],.dp269-data-status,.dp270-data-status,.chat-bubble,.dp-im-row,.dp70-note-entry'))return;for(const a of ['title','aria-label','alt','placeholder']){const v=e.getAttribute(a);if(v!==null&&!preserved(v)){const x=clean(v);if(x!==v)e.setAttribute(a,x);}}}
 function walk(n){if(n.nodeType===3){text(n);return;}if(n.nodeType!==1)return;attrs(n);if(n.closest(excluded))return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode())text(t);for(const e of n.querySelectorAll('[title],[aria-label],[alt],[placeholder]'))attrs(e);}
 function refresh(){for(const e of document.querySelectorAll('#app,#overlay-root,#dp-story-panel,#dp-intro-root'))walk(e);}
 if(typeof render==='function'){const prev=render;render=function(...args){const r=prev.apply(this,args);refresh();return r;};}
 // Printed reports use a separate window; normalize their visible text before export.
 if(typeof vetReportContent==='function'){const previous=vetReportContent;vetReportContent=function(...args){const t=document.createElement('template');t.innerHTML=previous.apply(this,args);for(const n of t.content.childNodes)walk(n);return t.innerHTML;};}
 // Observe late-rendered dialogs/toasts and asynchronous data panels without rescanning the entire page on every change.
 const observer=new MutationObserver(entries=>{for(const r of entries){if(r.type==='characterData')text(r.target);else if(r.type==='attributes')attrs(r.target);else for(const n of r.addedNodes)walk(n);}});
 observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','alt','placeholder']});
 for(const key of ['alert','confirm']){const original=window[key];window[key]=function(message){return original.call(window,clean(message));};}
 refresh();
 window.DeepPetConsumerCopy231=Object.freeze({clean,refresh});
})();
