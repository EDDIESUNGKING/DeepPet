/* V10.269 presentation only. Keep original scores, risk palette, routes and measurements. */
(function(root){'use strict';
const q=(r,s)=>r?.querySelector(s),a=(r,s)=>Array.from(r?.querySelectorAll(s)||[]);
const originals={"assets/owner/lafa_avatar_thumb.webp": "assets/owner/lafa_avatar.jpg", "assets/demo_score_portraits/06_Miso_77_soft_thumb.webp": "assets/demo_score_portraits/06_Miso_77_soft.jpg", "assets/demo_score_portraits/10_Rex_38_sad_thumb.webp": "assets/demo_score_portraits/10_Rex_38_sad.jpg", "assets/demo_score_portraits/03_Leo_22_sad_thumb.webp": "assets/demo_score_portraits/03_Leo_22_sad.jpg", "assets/demo_score_portraits/02_Coco_38_sad_thumb.webp": "assets/demo_score_portraits/02_Coco_38_sad.jpg", "assets/demo_score_portraits/03_Leo_Pug_v1002_thumb.webp": "assets/demo_score_portraits/03_Leo_Pug_v1002.jpg", "assets/demo_score_portraits/12_Dodo_61_soft_thumb.webp": "assets/demo_score_portraits/12_Dodo_61_soft.jpg", "assets/demo_score_portraits/13_Snowy_84_calm_thumb.webp": "assets/demo_score_portraits/13_Snowy_84_calm.jpg", "assets/demo_score_portraits/14_Nana_53_sad_thumb.webp": "assets/demo_score_portraits/14_Nana_53_sad.jpg", "assets/demo_score_portraits/00_Milo_95_happy_thumb.webp": "assets/demo_score_portraits/00_Milo_95_happy.jpg", "assets/demo_score_portraits/13_Snowy_Golden_v1002_thumb.webp": "assets/demo_score_portraits/13_Snowy_Golden_v1002.jpg", "assets/demo_score_portraits/09_Max_87_calm_thumb.webp": "assets/demo_score_portraits/09_Max_87_calm.jpg", "assets/demo_score_portraits/11_Bella_97_happy_thumb.webp": "assets/demo_score_portraits/11_Bella_97_happy.jpg", "assets/demo_score_portraits/01_Luna_84_calm_thumb.webp": "assets/demo_score_portraits/01_Luna_84_calm.jpg", "assets/demo_score_portraits/08_Kiki_17_sad_thumb.webp": "assets/demo_score_portraits/08_Kiki_17_sad.jpg", "assets/demo_score_portraits/05_Nori_98_happy_thumb.webp": "assets/demo_score_portraits/05_Nori_98_happy.jpg", "assets/demo_score_portraits/04_Poppy_80_calm_thumb.webp": "assets/demo_score_portraits/04_Poppy_80_calm.jpg", "assets/demo_score_portraits/07_Mochi_35_sad_thumb.webp": "assets/demo_score_portraits/07_Mochi_35_sad.jpg"};
const lang=()=>typeof state!=='undefined'?state.lang:'en';
const L=(zht,zh,en,ko)=>({zht,zh,en,ko})[lang()]||en;
const excluded='script,style,textarea,input,[contenteditable=true],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble,.dp-im-row,.dp70-note-entry';
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
function set(el,v){if(el&&el.textContent!==v)el.textContent=v;}
function original(src){return originals[src]||src;}
function avatar(app){if(state.tab!=='me'||state.detail)return;let src;try{const dog=currentDog();src=selectedBlank()?'assets/pet-photo-placeholder.svg':state.petOverrides?.[state.dog]?.photo||dog?.photo||dp58FaceAsset(state.dog,dog);if(!src)src='assets/pet-photo-placeholder.svg';}catch{return;}
 src=original(src);for(const im of a(app,'.profile-hero img.pet-avatar')){if(im.getAttribute('src')!==src)im.setAttribute('src',src);if(im.hasAttribute('srcset'))im.removeAttribute('srcset');im.loading='eager';im.decoding='async';im.fetchPriority='high';}
}
function summary(app){if(state.tab!=='home'||state.detail)return;for(const day of a(app,'.summary-card .summary-day')){const title=q(day,'strong,b,h2,.section-title');if(title)set(title,L('今日總結','今日总结','Daily Summary','오늘 요약'));for(const el of a(day,':scope > span,:scope > time,:scope > small')){if(!el.contains(title)&&!norm(el.textContent))el.remove();}}}
function countCopy(s){let v=s;
 // Strip redundant full-range counters, retain a short warning if coverage is incomplete.
 const sparse=(m,x,y)=>Number(x)<Number(y)?L('資料有限','数据有限','Limited data','데이터 부족'):'';
 v=v.replace(/(?:\s*·\s*)?\b(?:Scored|Scores?|Valid scored days)\s*(\d+)\s*[-–/／]\s*(7|30)\b(?:\s*days?)?(?:\s*;[^.。]*[.。]?)?/gi,sparse);
 v=v.replace(/(?:\s*·\s*)?(\d+)\s*[/／-]\s*(7|30)\s*(?:valid scored days|scored days|days scored|個有效評分日|个有效评分日|日有分數|天有分数|유효 점수\s*일(?:수)?)/gi,sparse);
 v=v.replace(/(?:\s*·\s*)?(?:有分數|有分数|評分|评分|점수 있음|점수|得点あり)\s*(\d+)\s*[/／-]\s*(7|30)\s*(?:日|天|일)?(?:[；;][^.。]*[.。]?)?/g,sparse);
 return v.replace(/^\s*[·;；]\s*|\s*[·;；]\s*$/g,'').trim();
}
function titleCopy(s){const n=norm(s).replace(/\s*[›→]$/,'');
 if(/^(?:heart[- ]?rate|heartbeat)\s+changes?(?:\s+details?)?$/i.test(n)||/^(?:心跳|心率|心搏)(?:波形與|波形与)?變化$|^(?:心跳|心率|心搏)(?:波形与)?变化$|^심박(?:수)? 변화$/.test(n))return L('心率詳情','心率详情','Heart Rate Details','심박수 상세');
 if(/^full-day trend and changes$/i.test(n))return L('單日趨勢','单日趋势','Daily Trend','일간 추세');
 if(/^breathing\s+changes?(?:\s+details?)?$/i.test(n)||/^(?:呼吸)(?:波形與|波形与)?[變变]化$|^호흡 변화$/.test(n))return L('呼吸詳情','呼吸详情','Breathing Details','호흡 상세');
 if(/^(?:sleep|rest|energy|activity|recovery|HRV)\s+changes?$/i.test(n))return root.DeepPetLocale270?.clean(n)||s;
 return s;
}
function provenance(app,main){
 if(root.DeepPetWalkthrough274?.isBuiltIn?.()){for(const el of a(main,'.dp269-data-status,.dp270-data-status,.dp223-provenance:not(.dp235-missing-recovery),[data-lafa-source],[data-dp-investor-disclosure],.dp236-source'))el.remove();return;}
 const notes=a(main,'.dp223-provenance:not(.dp235-missing-recovery),[data-lafa-source],[data-dp-investor-disclosure],.dp236-source');
 let needs=notes.length>0||!!q(main,'.dp269-data-status');
 // Dated fixture provenance can be removed by an earlier render hook; retain it even for mixed periods.
 try{if(state.tab==='deep'&&Number(state.dog)===0&&!state.emptyPreview&&!selectedBlank()){const calc=root.DeepPetMiloAdaptiveScores;const day=state.detail==='dp90-waveform'?state.dp90WaveDate:state.detail==='dp905-sleep-day'?state.dp905ChosenDate:state.detail==='dp905-energy-day'?(state.dp905ChosenDate||state.dp936EnergyDate):deepChosenDate();const n=state.detail?1:Number(state.range)||1;if(day&&calc){if(n>1){const start=root.DeepPetUnifiedDeep.dateAdd(day,1-n);needs=needs||calc.dates.some(d=>d>=start&&d<=day&&calc.usesFixture(d));}else needs=needs||calc.usesFixture(day);}}}catch{}
 // Remove repeated long footer source statements, not missing-data or medical warnings.
 for(const el of notes)el.remove();
 for(const el of a(main,'.dp932-wave-subtitle,.dp909-source-info')){const t=norm(el.textContent);if(/generated records|系統生成紀錄|系统生成记录|생성 기록|資料來源|数据来源|data source|source:/i.test(t)){needs=true;const date=t.match(/\d{4}-\d{2}-\d{2}/)?.[0];if(date&&el.matches('.dp932-wave-subtitle'))set(el,date);else el.remove();}}
 for(const el of a(main,'p,small,span')){if(el.childElementCount||el.closest(excluded)||el.classList.contains('dp269-data-status'))continue;const t=norm(el.textContent);if(/^(?:data source|source)\s*[:：]\s*(?:generated|synthetic|historical|replayed|general)/i.test(t)||/^(?:資料來源|数据来源|來源|来源)\s*[:：]\s*(?:系統生成|系统生成|合成|歷史|历史|非實測|非实测)/.test(t)||/^(?:자료 출처|출처)\s*[:：]\s*(?:생성|과거|실측이 아닌)/.test(t)){if(/exam|檢驗|检验|검진/i.test(t)){set(el,L('非實際檢驗','非实际检验','Not an actual exam','실제 검진 아님'));}else{needs=true;el.remove();}}}
 const old=q(main,'.dp269-data-status');if(!needs){old?.remove();return;}
 // One accurate, quiet label close to the existing heading; no footer technical jargon.
 const footerMode=false;
 const text=L('含非實測資料','含非实测数据','Includes non-measured data','실측이 아닌 데이터 포함');
 const tag=old||document.createElement('p');if(!old)tag.className='dp269-data-status';set(tag,text);
 tag.classList.toggle('dp274-data-footer',footerMode);
 if(footerMode){if(tag.parentElement!==main||main.lastElementChild!==tag)main.append(tag);return;}
 const host=q(main,'.app-pad')||main, header=q(host,'.view-header,.dp-independent-head,.dp-owner-deep-header');if(header){if(tag.previousElementSibling!==header)header.after(tag);}else if(tag.parentElement!==host||host.firstElementChild!==tag)host.prepend(tag);
}
function copy(app){
 for(const el of a(app,'.dp928-model-foot strong,.dp204-wellness-entry'))set(el,L('查看詳情','查看详情','View Details','상세 보기')+' ›');
 for(const el of a(app,'h1,h2,h3,.dp-independent-head b,.dp-independent-head strong,.dp932-wave-title,.dp932-wave-head b,.dp932-wave-head strong')){if(el.closest(excluded)||el.childElementCount)continue;let v=titleCopy(el.textContent);if(v!==el.textContent)set(el,v);}
 if(state.tab==='deep'&&state.detail==='dp90-waveform'){
  const kind=state.dp90WaveKind;const title=kind==='breath'?L('呼吸詳情','呼吸详情','Breathing Details','호흡 상세'):L('心率詳情','心率详情','Heart Rate Details','심박수 상세');
  for(const el of a(app,'.dp-independent-head b,.dp-independent-head strong,.dp932-wave-head h1,.dp932-wave-head h2'))if(!el.childElementCount&&/heart|breath|心跳|心率|呼吸|심박|호흡/i.test(el.textContent)){const suffix=norm(el.textContent).match(/\s*·\s*.+$/)?.[0]||'';set(el,title+suffix);}
 }
 if(state.tab==='deep'&&[7,30].includes(Number(state.range))&&!state.detail){for(const el of a(app,'.dp-range-quality,.dp905-sleep-head p,.dp105-score-stamp,.dp1013-deep-evidence,.dp1013-score-evidence,.dp1013-score-evidence span,.dp903-overview-copy p,.dp901-overall-copy p')){if(el.childElementCount||el.closest(excluded))continue;const old=el.textContent,next=countCopy(old);if(next!==norm(old)){set(el,next);if(!next)el.hidden=true;}}
 for(const el of a(app,'small,span,p')){if(el.childElementCount||el.closest(excluded))continue;const t=norm(el.textContent);if(/^(?:Score[d]?|Scores|有分數|有分数|評分|评分|점수)\s*\d+\s*[-–/／]\s*(?:7|30)(?:\s*(?:days?|日|天|일))?$/i.test(t)){const v=countCopy(t);set(el,v);if(!v)el.hidden=true;}}}
 // Ordinary feature names only: no modification of user-entered health logs or actual data.
 const labels={ 'Medication':'Medication','Medication':'Medication','Vaccinations':'Vaccinations','Vaccinations':'Vaccinations','Additional records':'Notes','Notes':'Notes','Checkups':'Checkups','Health Records':'Health History','Food records':'Food History','Care records':'Care History','Deworming':'Deworming','Deworming':'Deworming','額外記錄':'其他備註','额外记录':'其他备注','驅蟲紀錄':'驅蟲','驱虫记录':'驱虫','驅蟲記錄':'驅蟲','구충':'구충','메모':'메모','用藥紀錄':'用藥','用药记录':'用药','疫苗紀錄':'疫苗','疫苗记录':'疫苗','其他紀錄':'其他備註','其他记录':'其他备注','복약':'복약','예방접종':'예방접종'};
 for(const el of a(app,'.dp916-actions .dp916-secondary')){const t=norm(el.textContent);if(/^(?:View exam records|查看體檢紀錄|查看体检记录|검진 기록 보기)$/i.test(t))set(el,L('查看體檢','查看体检','View Checkups','검진 보기'));}
 for(const el of a(app,'.lbl,.section-title,h1,h2,h3,.dp-independent-head b,.dp928-model-foot strong,.dp204-wellness-entry')){if(el.childElementCount||el.closest(excluded))continue;const val=labels[norm(el.textContent)];if(val)set(el,val);}
}
function run(){const app=q(document,'#app'),main=q(app,'.app-main');if(!main||typeof state==='undefined')return;avatar(app);summary(app);copy(app);provenance(app,main);const overlay=q(document,'#overlay-root');if(overlay)copy(overlay);root.DeepPetBuildVersion=root.DeepPetReleaseVersion;for(const e of a(app,'.app-build-version'))set(e,('DeepPet Version '+root.DeepPetReleaseVersion));}
const prior=render;render=function(...args){const ret=prior.apply(this,args);run();return ret;};
// Existing asynchronous chart/detail/locale adapters may replace markup. Coalesce updates and avoid loops.
let queued=false;const obs=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;run();});});
for(const sel of ['#app','#overlay-root']){const el=q(document,sel);if(el)obs.observe(el,{subtree:true,childList:true,characterData:true});}
root.DeepPetPolish269=Object.freeze({run,countCopy,titleCopy,original,version:'10.274'});
if(!root.__dpBooting)run();
})(window);
