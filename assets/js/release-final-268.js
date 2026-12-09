/* V10.268 — final consumer copy, source clarity and layout consistency. No score or history mutation. */
(function(root){'use strict';
const L=(zht,zh,en,ko)=>({zht,zh,en,ko})[state.lang]||en;
const protectedNodes='script,style,input,textarea,[contenteditable=true],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble,.dp-im-row,.dp70-note-entry';
const rules=[
 [/\b(?:demo|sample|example|showcase|mock|simulated|illustrative|preview)\s+(?:measurements?|measure|readings?|health data|sensor data|results?|scores?|waveforms?|records?|data)\b/gi,()=>L('非實測紀錄','非实测记录','Non-measured record','실측이 아닌 기록')],
 [/\b(?:measurements?|measure|readings?)\s*\((?:demo|sample|example|test|preview|showcase)\)/gi,()=>L('非實測紀錄','非实测记录','Non-measured record','실측이 아닌 기록')],
 [/\b(?:demo|sample|example|showcase|mockup|test)\s+(?:mode|version|only|screen|layout|design)\b/gi,()=>L('功能尚未啟用','功能尚未启用','Feature unavailable','기능 사용 불가')],
 [/(?:範例|范例|示例|示範|示范|演示|展示|模擬|模拟|測試|测试)(?:的)?(?:量測|測量|测量|量测|測值|测值|數據|数据|資料|资料|紀錄|记录|波形|分數|分数|結果|结果)/g,()=>L('非實測紀錄','非实测记录','Non-measured record','실측이 아닌 기록')],
 [/(?:예시|샘플|데모|시연|테스트)\s*(?:측정값|측정|데이터|기록|파형|점수|결과)/g,'실측이 아닌 기록'],
 [/\bDemo reply\b|展示回覆|展示回复|답장 시연/gi,()=>L('本機回覆','本机回复','Local reply','로컬 답장')],
 [/\b(?:Safe-zone (?:Exit )?Test|Location test|Test exit|Test reminder)\b|越界測試|越界测试|定位測試|定位测试|安全區測試|安全区测试|安全區域模擬對比|안전 구역 이탈 테스트|이탈 시험|위치 테스트/gi,()=>L('等待裝置連線','等待设备连接','Device connection required','기기 연결 필요')],
 [/\b(?:Illustration · not a real location|Location simulation controls)\b|示意地圖 · 非真實定位|定位模擬控制/gi,()=>L('尚無即時定位','尚无实时定位','No live location','실시간 위치 없음')],
 [/\b(?:demo|showcase|sample|mockup|design concept|test mode|example)\b(?=\s*[·:：–—-]\s*)/gi,()=>L('紀錄','记录','Record','기록')],
 [/\s*[（(](?:demo|showcase|sample|example|mockup|test mode|示例|範例|范例|示範|示范|演示|展示|데모|예시|샘플)[）)]/gi,''],
 [/\bDaily Summary\s*\((?:sample|preview|demo)\)/gi,'Daily Summary'],
 [/\b(?:Demo|Preview) (?:portrait|animation)\b/gi,'Pet portrait · not live'],
 [/\b(?:Demo|Preview) replay\b/gi,'Non-measured record · playback'],
 [/\bIllustrative location\b/gi,'No live location'],
 [/\bIllustrative data\b/gi,'Non-measured data'],
 [/\b(?:including samples|including demo data|including previews)\b/gi,'including non-measured records'],
 [/\b(?:No marked changes in this sample)\.?/gi,'No marked changes in the non-measured record.'],
 [/\brecords not from actual measurements estimate, not measured\.?/gi,'Estimate from non-measured records.'],
 [/\bnon-measured records estimate, not measured\.?/gi,'Estimate from non-measured records.'],
 [/\b(?:Demo|Showcase|Sample) (?:score|trend)\b/gi,'Non-measured record score'],
 [/\b(?:generated records|non-measured records)\s*\(not measured\)/gi,'Non-measured records'],
 [/展示回放|示範回放|演示回放/g,()=>L('非實測紀錄 · 回放','非实测记录 · 回放','Non-measured record · playback','실측이 아닌 기록 · 재생')],
 [/展示照片|展示動畫|展示动画|演示照片|演示动画/g,()=>L('寵物影像 · 非即時','宠物影像 · 非实时','Pet portrait · not live','반려동물 이미지 · 실시간 아님')],
 [/示意數據|示意数据|示例紀錄|示例记录|範例資料|范例数据/g,()=>L('非實測紀錄','非实测记录','Non-measured record','실측이 아닌 기록')],
 [/\(예시 포함\)/g,'(실측이 아닌 기록 포함)'],
 [/데모 (?:사진|애니메이션)/g,'반려동물 이미지 · 실시간 아님'],
 [/데모 재생/g,'실측이 아닌 기록 · 재생'],
 [/예시 데이터|예시 기록/g,'실측이 아닌 기록'],
 [/데모 위치/g,'실시간 위치 없음'],
];
function clean(s){let x=String(s??'');for(const [a,b] of rules)x=x.replace(a,typeof b==='function'?b():b);return x;}
function preserved(v){return root.DeepPetPresentationPreservesOwnerTextV1089?.(v)===true;}
function scan(base){if(!base)return;const w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){if(t.parentElement?.closest(protectedNodes)||preserved(t.nodeValue))continue;let x=clean(t.nodeValue);if(x!==t.nodeValue)t.nodeValue=x;}
 for(const e of base.querySelectorAll('[title],[aria-label],[alt],[placeholder]')){if(e.closest(protectedNodes))continue;for(const a of ['title','aria-label','alt','placeholder']){const v=e.getAttribute(a);if(v===null||preserved(v))continue;let x=clean(v);if(x!==v)e.setAttribute(a,x);}}}
function source(){const main=document.querySelector('#app .app-main');if(!main||state.emptyPreview)return;
 // These day/period stamps describe observed coverage of the underlying series, not a new actual measurement.
 let fixtureOnly=false;try{if(Number(state.dog)>0&&Number(state.dog)<dogs.length&&!dpUsesRealMeasurements(state.dog))fixtureOnly=true;
 if(Number(state.dog)===0&&state.tab==='deep'){const calc=root.DeepPetMiloAdaptiveScores;const day=state.detail==='dp90-waveform'?state.dp90WaveDate:state.detail==='dp905-sleep-day'||state.detail==='dp905-energy-day'?state.dp905ChosenDate:deepChosenDate();const n=state.detail?1:Number(state.range)||1;if(calc&&day){const start=root.DeepPetUnifiedDeep.dateAdd(day,1-n),dates=calc.dates.filter(x=>x>=start&&x<=day);fixtureOnly=dates.length>0&&dates.every(x=>calc.usesFixture(x));}}}catch{}
 if(fixtureOnly){const w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){if(t.parentElement?.closest(protectedNodes)||preserved(t.nodeValue))continue;let x=t.nodeValue.replace(/\bMeasured\s*:/g,'Record window:').replace(/量測依據[:：]|測量[:：]|量測[:：]|實測[:：]/g,'紀錄時段：').replace(/测量依据[:：]|测量[:：]|实测[:：]/g,'记录时段：').replace(/측정 시각\s*[:：]|실측\s*[:：]/g,'기록 시간:');if(x!==t.nodeValue)t.nodeValue=x;}}
 // Do not remove the actual provenance near the score or the emergency safety wording.
}
function stripDevControls(){for(const el of document.querySelectorAll('#app .geo-map-actions,#overlay-root .geo-map-actions,#app .dp-fence-compare,#overlay-root .dp-fence-compare,[data-action="gps-sim-position"],[data-action="behavior-demo-load"],[data-action="behavior-demo-clear"],[data-action="garden-perspective"]')){if(!el.hidden)el.hidden=true;}for(const el of document.querySelectorAll('#app input[placeholder="Example"],#overlay-root input[placeholder="Example"]'))el.placeholder=L('請輸入名稱','请输入名称','Enter name','이름 입력');}
function run(){stripDevControls();for(const el of document.querySelectorAll('#app,#overlay-root,#dp-story-panel,#dp-intro-root,.dp926-shade'))scan(el);source();}
const prev=render;render=function(...args){const out=prev.apply(this,args);run();return out;};
let queued=false;new MutationObserver(rs=>{if(!queued&&rs.some(r=>r.type==='childList'||r.type==='characterData')){queued=true;requestAnimationFrame(()=>{queued=false;run();});}}).observe(document.body,{subtree:true,childList:true,characterData:true});
const previousToast=toast;toast=function(message){return previousToast.call(this,clean(message));};
root.DeepPetFinal268=Object.freeze({clean,run,version:'10.269'});if(!root.__dpBooting)run();
})(window);