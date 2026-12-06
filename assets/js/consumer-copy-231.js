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
 [/(?:預覽|预览|示例|示範|示范|展示|演示|範例|范例|模擬|模拟)(?:驅蟲|驱虫|體檢|体检|用藥|用药|疫苗|照護|护理|飲食|饮食)(?:紀錄|记录)?/g,m=>m.replace(/^(?:預覽|预览|示例|示範|示范|展示|演示|範例|范例|模擬|模拟)/,'系統生成的')],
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
 // Remaining UI labels: no promotional terminology. Preserve ordinary photo/file preview actions.
 [/\b(?:investor[- ]?(?:only\s+)?(?:showcase|demo)|interactive\s+demo)\b/gi,'Local features'],
 [/\b(?:demo|showcase|showroom|sample)[- ](?:pet|profile)s?\b/gi,'Pet profile'],
 [/\b(?:demos?|showcases?|showrooms?|demonstrations?|simulations?|simulated|synthetic)\b/gi,'not measured'],
 [/(?:示範|示范|示例|範例|范例|展示|演示|模擬|模拟)(?:版|模式|體驗|体验)/g,'本機功能'],
 [/(?:示範|示范|示例|範例|范例|展示|演示|模擬|模拟)/g,'參考'],
 [/(?:데모|시연|예시|샘플|모의|시뮬레이션|체험용)/g,'참고'],

 // Concise source labels; preserve distinctions between generated records and device measurements.
 [/This day contains generated records, not actual measurements\./gi,'Generated records'],
 [/当日记录不是实际测量。|當日紀錄不是實際量測。/g,'系統生成紀錄'],
 [/이 날짜는 생성 기록이며 실제 측정값이 아닙니다\./g,'생성 기록'],
 [/Data source: (?:some records are generated from waveforms or replayed history|synthetic waveforms and replayed history), not new measurements\./gi,'Source: generated or historical records.'],
 [/資料來源：部分紀錄源於合成波形或歷史紀錄輪替，並非當日實測。|资料来源：部分记录源于合成波形或历史记录轮替，并非当日实测。|資料來源：合成波形及歷史紀錄輪替，非當日實測。|资料来源：合成波形及历史记录轮替，非当日实测。/g,'來源：系統生成或歷史紀錄。'],
 [/자료 출처: (?:일부 기록은 생성 파형 또는 과거 기록이며 해당 날짜의 신규 실측값이 아닙니다|생성 파형 및 과거 기록 재사용, 해당 날짜의 신규 실측값이 아닙니다)\./g,'출처: 생성 또는 과거 기록.'],
 [/This score uses (?:reference records, not actual examinations|sample exam results), not an actual examination\./gi,'Source: generated exam records.'],
 [/此分數來自(?:參考|参考|示例)體檢，並非寵物的實際檢查結果。|此分数来自(?:参考|示例)体检，并非宠物的实际检查结果。/g,'來源：系統生成檢驗紀錄。'],
 [/이 점수는 (?:참고|예시) 검진 결과이며 실제 검진이 아닙니다\./g,'출처: 생성 검진 기록.'],
 [/Reference record \(not an actual exam\)|reference records, not actual examinations/gi,'Generated exam record'],
 [/參考紀錄（非實際檢驗）|参考记录（非实际检验）/g,'系統生成檢驗紀錄'],
 [/참고 기록 \(실제 검진 아님\)|실제 검진이 아닌 기록/g,'생성 검진 기록'],
 [/非實測紀錄，不代表實際健康狀況。|非实测记录，不代表实际健康状况。/g,'系統生成紀錄'],
 [/Not based on actual measurements\./gi,'Generated records'],
 [/실측 기록이 아니며 실제 건강 상태를 나타내지 않습니다\./g,'생성 기록'],
 [/records not from actual measurements|non-measured records/gi,'generated records'],
 [/dates without actual measurements/gi,'dates with generated records'],
 [/Daily Summary \(not measured\)/gi,'Daily Summary (generated data)'],
 [/(\d+) not measured(?=[\s.;,]|$)/gi,'$1 generated'],
 [/\bnot measured\)(?!\w)/gi,'generated data)'],
 [/非實測紀錄|非实测记录/g,'系統生成紀錄'],
 [/非實測(?=波形|訊號|數值|量測|結果|趨勢|圖表|預警|警報)|非实测(?=波形|信号|数值|测量|结果|趋势|图表|预警|警报)/g,'系統生成'],
 [/실측이 아닌 기록/g,'생성 기록'],
 [/not a measured long-term result\./gi,'generated data.'],
 [/非實測長期結果。|非实测长期结果。/g,'系統生成資料。'],
 [/실측 장기 결과 아님\./g,'생성 자료.']

 ];
 function clean(value){let s=String(value??'');const zh=typeof state!=='undefined'&&state.lang==='zh';const simplify=b=>zh?b.replaceAll('系統','系统').replaceAll('來源','来源').replaceAll('歷史','历史').replaceAll('生成資料','生成资料').replaceAll('非實測紀錄','非实测记录').replaceAll('非實測','非实测').replaceAll('實際','实际').replaceAll('健康狀況','健康状况').replaceAll('未核實','未核实').replaceAll('相對單位','相对单位').replaceAll('即時','实时').replaceAll('參考','参考').replaceAll('紀錄','记录').replaceAll('檢驗','检验').replaceAll('本機','本机').replaceAll('確認','确认').replaceAll('流程','流程').replaceAll('配對','配对').replaceAll('寵物','宠物'):b;for(const [a,b] of rules){s=s.replace(a,typeof b==='function'?(...args)=>simplify(b(...args)):simplify(b));}return s;}
 // Preserve explicit source notices and actual user-entered values; only visible UI copy is processed.
 const excluded='script,style,textarea,input,[contenteditable=true],.pet-name,.dp-pet-name,[data-user-text]';
 function preserved(v){return typeof window.DeepPetPresentationPreservesOwnerTextV1089==='function'&&window.DeepPetPresentationPreservesOwnerTextV1089(v);}
 function text(n){if(n.parentElement&&!n.parentElement.closest(excluded)&&!preserved(n.nodeValue)){const v=clean(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}}
 function attrs(e){if(e.closest('script,style,[contenteditable=true],.pet-name,.dp-pet-name,[data-user-text]'))return;for(const a of ['title','aria-label','alt','placeholder']){const v=e.getAttribute(a);if(v!==null&&!preserved(v)){const x=clean(v);if(x!==v)e.setAttribute(a,x);}}}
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
