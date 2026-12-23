/* V10.299 — existing V10.292 presentation gallery, full-bleed original photos,
   and a visual theme. No new entry page, no live hardware authentication. */
(function(root){'use strict';
const L=(tw,zh,en,ko,ja)=>({zht:tw,zh,en,ko,ja})[state.lang]||en;
const q=(s,r=document)=>r?.querySelector(s),qa=(s,r=document)=>Array.from(r?.querySelectorAll(s)||[]);
const set=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v;};
const virtual=id=>/^DP-VIRTUAL-4G-\d{3}$/.test(String(id||''));
const levels=[87,74,91,66,82,96,79,88,63,93,84,71,90,77,85];
function gallery(){return root.DeepPetPresentationMode299?.eligible?.()===true;}
function useVirtual(){if(!gallery())return false;const current=state.devicesByPet?.[String(state.dog)];if(current?.connectedId&&!virtual(current.connectedId)||state.connectedId&&!virtual(state.connectedId)&&state.connected===true)return false;return true;}
// Only the built-in presentation pet receives a virtual ID. The original
// LiveRadioSession guard rejects it. Real bindings, owners and GPS are untouched.
function preset(){if(!useVirtual())return false;const id='DP-VIRTUAL-4G-'+String(Number(state.dog)+1).padStart(3,'0'),key=String(state.dog);if(state.devicesByPet?.[key]?.dp298OptOut===true)return false;const existingId=String(state.devicesByPet?.[key]?.connectedId||'');if(existingId&&!/^DP-VIRTUAL-/i.test(existingId))return false;state.devicesByPet??={};state.connected=true;state.connectedId=id;state.connectedName='DeepPet 4G + GPS';state.deviceType='4g';state.gpsEnabled=true;state.gpsDeviceOwner=state.dog;state.geofenceEnabled=state.devicesByPet[key]?.geofenceEnabled===true;/* Presentation state stays outside the durable per-pet pairing map. */return true;}
const presentation=()=>gallery()&&virtual(state.connectedId)&&state.connected===true;
function resolveBattery(index,connected,id,isPresentation,verified){
 if(!connected||!id)return null;
 if(verified&&Number.isInteger(verified.percent)&&verified.percent>=0&&verified.percent<=100&&!virtual(id))return {percent:verified.percent,source:'sdk'};
 if(isPresentation&&virtual(id)&&Number.isInteger(index)&&index>=0)return {percent:levels[index%levels.length],source:'preset'};
 return null;
}
function currentBattery(){return resolveBattery(Number(state.dog),state.connected===true,state.connectedId,presentation(),root.DeepPetBatterySDK?.current?.());}
function batterySVG(value,slot){const n=value.percent,w=38*n/100,clip='dp-r8-battery-'+slot;return `<svg viewBox="0 0 44 22" aria-hidden="true"><defs><clipPath id="${clip}"><rect x="0" y="2" width="38" height="18" rx="5"/></clipPath></defs><rect x="0" y="2" width="38" height="18" rx="5" fill="#E1E5E9"/><rect x="0" y="2" width="${w}" height="18" fill="${n<20?'#F87171':n<45?'#FBBF24':'#4ADE80'}" clip-path="url(#${clip})"/><rect x="39.5" y="7" width="3.5" height="8" rx="1.7" fill="#8C969F"/><text x="19" y="14.6" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#15232B">${n}%</text></svg>`;}
function batteryLabel(value){return (value.source==='preset'?L('預載電量','预载电量','Preset battery','기본 배터리','表示用バッテリー残量'):L('電量','电量','Battery','배터리','バッテリー残量'))+' '+value.percent+'%';}
function writeBattery(node,value,slot){const key=value.source+':'+value.percent+':'+state.lang;node.className=(slot==='home'?'dp1035-battery-top ':'')+'dp367-battery dp379r8-battery';node.dataset.dp367Percent=String(value.percent);node.setAttribute('role','img');node.setAttribute('aria-label',batteryLabel(value));node.title=batteryLabel(value);if(node.dataset.dp379r8Key!==key||!node.querySelector('svg')){node.innerHTML=batterySVG(value,slot);node.dataset.dp379r8Key=key;}}
function syncBattery(app=q('#app')){if(!app||state.detail||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.())return;const value=currentBattery();
 const card=q('.home-hero-poster',app);if(state.tab==='home'&&card){const old=qa('.dp1035-battery-top,.hm-home-battery,.dp379r8-battery',card);let node=old.shift();old.forEach(e=>e.remove());if(value){if(!node){node=document.createElement('span');card.append(node);}writeBattery(node,value,'home');}else node?.remove();}
 const center=q('.device-center',app);if(state.tab==='me'&&center){const top=q('.device-center-top',center);if(!top)return;const old=qa('.dp1046-device-battery-row,.dp1033-battery-meta,.dp1035-battery-device,.dp379r8-device-battery',center);let row=old.find(e=>e.classList.contains('dp379r8-device-battery'));old.filter(e=>e!==row).forEach(e=>e.remove());if(!state.connected){row?.remove();return;}if(!row){row=document.createElement('div');row.className='dp379r8-device-battery';top.after(row);}q('.dp379r8-battery-label',row)?.remove();let node=q('.dp379r8-battery',row);if(value){q('.dp379r8-battery-wait',row)?.remove();if(!node){node=document.createElement('span');row.append(node);}writeBattery(node,value,'device');}else{node?.remove();let pending=q('.dp379r8-battery-wait',row);if(!pending){pending=document.createElement('small');pending.className='dp379r8-battery-wait';row.append(pending);}set(pending,L('等待設備回傳','等待设备回传','Awaiting device data','기기 데이터 대기'));}}
}
function imageFor(d){return dp379Avatar(d);}
function hero(app){if(state.tab!=='home'||state.detail)return;const card=q('.home-hero-poster',app);if(!card)return;const overlay=q('.hero-overlay',card);if(state.emptyPreview){card.classList.remove('dp298-photo');qa('.dp298-hero-image,.dp298-battery',card).forEach(el=>el.remove());set(q('.hero-meta',card),L('建立寵物資料','建立宠物资料','Create a pet profile','반려동물 정보 등록'));return;}
 const d=currentDog(),photo=imageFor(d);if(!photo||!overlay)return;
 card.classList.add('dp298-photo');card.classList.remove('dp267-hero','dp-static-photo');
 // Explicit absolute fill: neither contain nor an inset square, no rewriting the original pet selector or card order.
 let img=q(':scope > .dp298-hero-image',card);if(!img){img=document.createElement('img');img.className='dp298-hero-image';img.decoding='async';img.alt='';card.prepend(img);}if(img.getAttribute('src')!==photo)img.src=photo;
 qa('.dp-static-photo-area,.dp267-motion,.dp267-top',card).forEach(el=>el.remove());
 card.style.setProperty('background-image','none','important');
 const meta=q('.hero-meta',card);if(meta&&Number(d.weight)>0&&!/\bkg\b/i.test(meta.textContent))meta.append(document.createTextNode(` · ${Number(d.weight).toFixed(1)} kg`));
 syncBattery(app);
}
function locationCard(app){if(!presentation()||state.detail)return;const card=q('#dp-owner-gps-card',app);if(!card)return;card.classList.add('dp367-map');const map=q('.dp-home-gps-map',card);if(map&&(!map.querySelector('[data-geo-pet]')||map.classList.contains('is-unlocated'))){map.innerHTML=geoMapSvg(false);map.classList.remove('is-unlocated');map.classList.add('is-located');}const action=q('.dp-home-gps-action',card);if(action){action.dataset.action='gps-open';action.innerHTML=L('查看位置與電子圍欄','查看位置与电子围栏','View map & safe area','지도와 안전 구역')+' '+vicon('chev',16);}const status=q('.dp-owner-gps-status',card),sub=q('.dp-owner-gps-head small',card),fence=q('.dp-home-map-fence-caption',card);set(status,L('GPS 已開啟','GPS 已开启','GPS on','GPS 켜짐'));status?.classList.add('active');set(sub,L('位置與電子圍欄','位置与电子围栏','Location & safe area','위치 및 안전 구역'));set(fence,L('預設位置','预设位置','Preset location','기본 위치'));card.title=L('產品導覽地圖，非實際 GPS 座標','产品导览地图，非实际 GPS 坐标','Product walkthrough map, not actual GPS coordinates','제품 안내용 지도, 실제 GPS 좌표 아님');}
function modeContext(app){const base=q('.device-center .dp-device-identity',app);base?.querySelector('.dp298-context')?.remove(); // One concise context at the actual device settings; not repeated on each health page.
 if(root.DeepPetInternalPartner313===true&&gallery())document.title='DeepPet';else if(root.DeepPetShowroomMode===true)document.title=presentation()||gallery()?'DeepPet · '+L('產品導覽（預載資料）','产品导览（预载资料）','Product walkthrough (preset data)','제품 안내 (기본 데이터)'):'DeepPet';
}
// Presentation-only repeated metadata is suppressed; actual data quality,
// coverage, historical dates, no-data warnings and clinical cautions remain.
const boiler=/^(?:含非[實实][測测][資资][料料]|非[實实][測测](?:[紀纪][錄录]|[資资][料料]|[檢检][驗验]|[數数][據据])|含[示範范例展示]+[資资][料料]|Includes non[- ]measured data|Non[- ]measured (?:record|records|data|health data)|Major records?|Measurement data|Generated records|Not based on actual measurements\.?|실측이 아닌 (?:데이터 포함|기록|데이터)|생성 기록|非即時量測|非即时测量|Not a live measurement|실시간 측정 아님)[.。]?$/i;
const simpleSource=/^(?:來源|来源)[：:]\s*(?:系統|系统)(?:生成)?(?:或|及)?[歷历]史[紀纪][錄录][。.]?$|^Source: generated (?:or|and) historical records\.?$|^출처: 생성 (?:또는|및) 과거 기록\.?$/i;
const protectedText='script,style,input,textarea,select,[contenteditable=true],[data-user-text],.pet-name,.dp-pet-name,.hero-name,.dp54-name,.chat-bubble,.dp-im-row,.dp70-note-entry';
function cleanup(app){if(!gallery())return;
 for(const el of qa('[data-dp-investor-disclosure],[data-lafa-source],.dp217-source-chip,.dp223-provenance:not(.dp235-missing-recovery),.dp283-replay-label,.dp268-daily-source,.dp269-data-status',app))el.remove();
 // Exact, stand-alone labels only. Do not remove substantive safety text or user-authored notes.
 for(const el of qa('p,small,span,div,em',app)){if(el.childElementCount)continue;const t=el.textContent.trim();if(!t)continue;if(el.hasAttribute('data-dp43-day'))continue;if(boiler.test(t)||simpleSource.test(t)||/^HRV\s*(?:上午|下午|早上|夜間|夜间)?\s*有效逐[波搏](?:[數数][據据]|[資资][料料])?[.。]?$/i.test(t)||/^(?:HRV\s*(?:上午|下午|早上|夜間|夜间|AM|PM)?[^。\n]{0,32}(?:有效逐波|有效逐搏|逐波數據|逐波数据|valid beat[- ]to[- ]beat)|Including measurement data|Includes measurement data|Major records?)(?:[。.]?)$/i.test(t)){if(!el.dataset.dp298Suppressed&&!el.closest(protectedText)){el.dataset.dp298Suppressed='1';el.hidden=true;}}}
 // Stop presenting an illustrative animated waveform as a live sensor feed.
 for(const sec of qa('[data-dp204-live="preview"]',app)){set(q('header b',sec),L('心肺波形','心肺波形','Heart & breathing waveform','심폐 파형','心拍と呼吸の波形'));set(q('header small',sec),L('預載波形','预载波形','Preset waveform','기본 파형','プリセット波形'));}
}

const lastScore=new Map();
function ringRevision(i){
 const bridge=root.DeepPetSignalBridge;
 const rev=bridge?.getRevision?.(i)??bridge?.revisionByPet?.[i]??bridge?.revision??0;
 return JSON.stringify([state.baselineDaysByPet?.[i]??null,dpScoreProfileOverrides(i),rev,state.dpDemoDailySnapshots?.[i]||{}]);
}
function ringEntry(i,p,d,built){
 const id=dpPetId(i),revision=ringRevision(i),saved=lastScore.get(i);
 const valid=saved&&saved.id===id&&saved.revision===revision&&saved.date===d;
 if(valid&&i===p)return saved;
 if(i===0||!built){
  // A profile in the real roster must not fall through to a demonstration score.
  // Never recompute a different pet's entire waveform history just to draw its avatar.
  if(valid)return saved;
  if(i===0&&root.DeepPetLafaBackground258?.pendingRead?.()===true)return null;
  const pet=allPets()[i];
  if(!pet||pet.dpFreshDemo&&pet.freeCare)return null;
  if(i===0&&d!==iso(localDate()))return null;
  const n=i===0?
   dpScoreValue(score(pet)):
   dpScoreValue(root.DeepPetUnifiedDeep?.period?.((root.DeepPetSignalScoring?.getDaily?.(i)||[]).filter(row=>row?.date===d),1,'physiol',d)?.score);
  const row={score:n,id,date:d,revision};
  lastScore.set(i,row);return row;
 }
 const cached=root.DeepPetLazyData?.cachedRing?.(i,d);
 if(cached?.date===d)return cached;
 if(valid)return saved;
 // Use only same-day, unchanged bundled results, prior to lazy loading a preset.
 const changed=state.baselineDaysByPet?.[i]!=null||Object.keys(dpScoreProfileOverrides(i)).length>0||Object.keys(state.dpDemoDailySnapshots?.[i]||{}).length>0;
 const archived=!changed&&root.DP267AvatarArchive?.[i];
 return archived?.date===d?archived:null;
}
const avatarCount=36;
const avatarDots=Array.from({length:avatarCount},(_,i)=>{
 const a=2*Math.PI*i/avatarCount-Math.PI/2;
 return [(27.5+25.45*Math.cos(a)).toFixed(2),(27.5+25.45*Math.sin(a)).toFixed(2)];
});
function drawPetRing(el,n,date){
 const key=n===null?'':String(n),day=n===null?'':date;
 const scheme=scoreScheme(n),color=n===null?'#aab0bc':scheme.color;
 const solid=state.tab==='home'&&!state.detail&&el.matches('.pet-top-strip .pet-pill[data-action="select-pet"]');
 const mode=solid?'solid':'dots';
 let svg=el.querySelector(':scope > svg.dp46-pet-ring');
 if(svg&&svg.dataset.mode!==mode){svg.remove();svg=null;}
 if(svg&&svg.dataset.score===key&&svg.dataset.date===day&&svg.dataset.tone===scheme.tone)return;
 const ns='http://www.w3.org/2000/svg';
 if(!svg){
  svg=document.createElementNS(ns,'svg');
  svg.setAttribute('class','dp46-pet-ring');svg.setAttribute('viewBox','0 0 55 55');
  svg.setAttribute('width','55');svg.setAttribute('height','55');svg.setAttribute('aria-hidden','true');
  svg.dataset.mode=mode;
  if(solid){
   const rim=document.createElementNS(ns,'circle');
   rim.setAttribute('cx','27.5');rim.setAttribute('cy','27.5');rim.setAttribute('r','25.65');
   rim.setAttribute('stroke-width','3.2');rim.setAttribute('fill','none');svg.append(rim);
  }else for(const [x,y] of avatarDots){
   const c=document.createElementNS(ns,'circle');
   c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','1.55');svg.append(c);
  }
  el.querySelector('img').after(svg);
 }
 svg.dataset.score=key;svg.dataset.date=day;svg.dataset.tone=scheme.tone;
 const lit=n===null||n===0?0:n===100?avatarCount:Math.min(avatarCount-1,Math.max(1,Math.round(n/100*avatarCount)));
 if(solid){
  const rim=svg.firstElementChild;
  rim.style.setProperty('stroke',color,'important');
  rim.style.setProperty('fill','none','important');
  rim.style.setProperty('stroke-dasharray','none','important');
 }else for(let a=0;a<avatarCount;a++){
  const dot=svg.children[a];
  dot.setAttribute('fill',color);dot.setAttribute('opacity',a<lit?'1':n===null?'.45':'.20');
 }
 const title=n===null?'':day+' · '+key+'/100';
 if(title){el.dataset.dp379r11ScoreDate=day;el.setAttribute('aria-description',title);}
 else{el.removeAttribute('data-dp379r11-score-date');el.removeAttribute('aria-description');}
 el.style.setProperty('--dp267-health-ring',color);
 el.dataset.dp267HealthRing=scheme.tone;
 const im=el.querySelector('img');if(title)im.title=title;else im.removeAttribute('title');
}
function clearPetRing(el){
 el.querySelector('.dp46-pet-ring')?.remove();
 el.style.removeProperty('--dp267-health-ring');el.removeAttribute('data-dp267-health-ring');
 el.removeAttribute('data-dp379r11-score-date');el.removeAttribute('aria-description');el.querySelector('img')?.removeAttribute('title');
}
function rings(app=q('#app'),refresh=false){
 if(!app||typeof app.querySelector!=='function'||root.__dp299Switching||root.__dpBooting)return;
 const strip=app.querySelector('.pet-top-strip-wrap'),sheet=document.querySelector('#overlay-root .pet-switch-grid');
 if(!strip&&!sheet)return;
 const p=Number(state.dog),d=iso(localDate());
 const allowed=i=>!state.dpExternalPublic&&!state.emptyPreview&&Number.isInteger(i)&&(root.DeepPetPrivacy375?.canShowRing?.(i)??(typeof dp273IsOwner==='function'&&dp273IsOwner(i)));
 const pending=!!app.querySelector('.dp-gallery-loading,.dp258-pending,.dp-summary-updating');
 if(allowed(p)&&!pending&&!state.detail&&['home','deep','health','me'].includes(state.tab)){
  try{
   const id=dpPetId(p),revision=ringRevision(p),cached=lastScore.get(p);
   if(refresh||!cached||cached.id!==id||cached.date!==d||cached.revision!==revision){
    const n=dpScoreValue(dpTodayUnifiedScores()?.physiol);lastScore.set(p,{score:n,date:d,id,revision});
   }
  }catch{lastScore.delete(p);}
 }
 const items=strip?qa('.pet-pill[data-action="select-pet"][data-index]',strip):[];
 if(sheet)items.push(...qa('#overlay-root .pet-switch-item[data-action="select-pet"][data-index]'));
 const rows=new Map(),historical=new Set();
 for(const el of items){
  const i=Number(el.dataset.index);if(!el.querySelector('img'))continue;
  el.querySelector('.dp274-score-badge')?.remove();
  if(!allowed(i)){lastScore.delete(i);clearPetRing(el);continue;}
  if(!rows.has(i)){
   const pet=dogs[i],over=state.petOverrides?.[i];
   const built=root.DeepPetShowroomMode===true&&root.DeepPetWalkthrough274?.isBuiltIn?.(i)===true&&pet&&
    ![pet,over].some(x=>x?.dpFreshPet||x?.dpOwnerReal||x?.freeCare||x?.dpFixtureInvalidated);
   // Each preset uses its own dated model. Selecting a new owner profile
   // changes localDate(), but must not silently change all its neighbors.
   const day=i===p?d:built?(root.DeepPetWalkthrough274?.asOf||d):iso(new Date());
   try{rows.set(i,root.DP47?.ringEntry ? root.DP47.ringEntry(i,day,!!built) : ringEntry(i,p,day,built));}catch{rows.set(i,null);}
  }
  const row=rows.get(i),n=dpScoreValue(row?.score);
  drawPetRing(el,n,row?.date||d);
  if(n!==null&&row.date!==d)historical.add(row.date);
 }
 if(strip){
  let note=strip.querySelector('.dp379r11-ring-note');
  if(!historical.size)note?.remove();
  else{
   if(!note){note=document.createElement('small');note.className='dp379r11-ring-note';strip.append(note);}
   const text=L('部分色環的紀錄日期','部分色环的记录日期','Other score dates','다른 점수의 기록일','一部のスコアの記録日')+' · '+[...historical].sort().join(' / ');
   if(note.textContent!==text)note.textContent=text;
  }
 }
}

function dp367Profile(app){if(state.tab!=='me'||state.detail)return;const pad=q('#main-scroll .app-pad',app),head=q('.view-header',pad),plus=q('.profile-hero .dp-profile-social-plus',pad);if(head&&plus){head.classList.add('dp379r8-me-header');head.append(plus);}for(const cap of qa('.pet-profile .pet-caption',app)){if(cap.querySelector('.dp367-age-weight'))continue;const parts=cap.textContent.trim().split(/\s*·\s*/);if(parts.length<3)continue;const tail=parts.splice(-2).join(' · '),head=parts.join(' · ');if(!head||!tail)continue;const a=document.createElement('span'),b=document.createElement('span');a.className='dp367-breed';b.className='dp367-age-weight';a.textContent=head;b.textContent=tail;cap.replaceChildren(a,b);}const existing=q('.app-build-version',app);if(existing){existing.classList.add('dp367-version');set(existing,'DeepPet Version '+(root.DeepPetBuildVersion||'10.379'));}else{const pad=q('#main-scroll .app-pad',app)||q('#main-scroll',app);if(pad){const v=document.createElement('div');v.className='app-build-version dp367-version';v.textContent='DeepPet Version '+(root.DeepPetBuildVersion||'10.379');pad.append(v);}}}
let dp367LastLang='';
function sync(){if(root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return; if(dp367LastLang!==state.lang){dp367LastLang=state.lang;console.info('DP367_LANG:'+state.lang);}const app=q('#app');if(!app)return;const host=q('#main-scroll .app-pad',app),strip=host?.querySelector(':scope > .pet-top-strip-wrap'),browse=typeof dp379r11ShowPetStrip==='function'&&dp379r11ShowPetStrip();if(host&&typeof setupPetStrip==='function'&&((browse&&(!strip||host.firstElementChild!==strip||qa('.pet-top-strip-wrap',app).length!==1))||(!browse&&q('.pet-top-strip-wrap',app))))setupPetStrip();app.dataset.dp298Page=state.tab;app.dataset.dp298Deep=String(state.deepType??0);app.classList.toggle('dp298-gallery',gallery());hero(app);locationCard(app);dp367Profile(app);syncBattery(app);modeContext(app);rings(app,true);cleanup(app);dp367CleanVirtualBindings();dp367EnsureNotes();const overlay=q('#overlay-root');if(overlay)cleanup(overlay);const moment=q('#dp-story-panel.open');if(moment)cleanup(moment);}
root.DeepPetPresentation298=Object.freeze({gallery,useVirtual,preset,imageFor,sync,virtual,resolveBattery,batterySVG,syncBattery,syncRings:rings});root.DeepPet367UI=Object.freeze({sync(){if(root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return;const app=q("#app");if(!app)return;hero(app);locationCard(app);dp367Profile(app);syncBattery(app);}});
let renderDepth317=0;
const prev=render;render=function(...args){if(root.__dp299Switching)return;if(!root.__dpBooting)preset();renderDepth317++;try{const ret=prev.apply(this,args);sync();return ret;}finally{renderDepth317--;}};
const prevModal=renderModal;renderModal=function(...args){const ret=prevModal.apply(this,args);if(renderDepth317===0)sync();return ret;};
// Never pass a virtual identifier to a real transport or keep it across a real owner transition.
// The local action is only available for a previously removed built-in collar.
// It never calls a pairing bridge, issues a physical binding or creates samples.
function canRestore(){
 const row=state.devicesByPet?.[String(state.dog)];
 return dp335CanWrite()&&gallery()&&state.dog===0&&!state.connected&&!state.connectedId&&!row?.connectedId&&
   row?.dp298OptOut===true&&!root.DeepPetPairingBridge&&!dpLiveConnectedIds.has(String(state.dog));
}
const beforePairWizard=wizardView;
wizardView=function(...args){
 const html=beforePairWizard.apply(this,args);
 if(state.pairStage!==0||!canRestore())return html;
 const name=esc(String(currentDog().name||'DeepPet'));
 const label=dp42Words('重新配對 '+name+' 的項圈','重新配对 '+name+' 的项圈','Pair '+name+'’s collar again',name+' の首輪を再ペアリング',name+' 목걸이 다시 페어링');
 const info=dp42Words('原項圈僅顯示已儲存的資料，無即時訊號。','原项圈仅显示已保存的数据，无实时信号。','The previous collar shows saved data only, without a live signal.','以前の首輪では保存済みのデータのみ表示します。リアルタイムの信号はありません。','이전 목걸이는 실시간 신호 없이 저장된 데이터만 표시합니다.');
 return html+`<div class="dp46-repair"><button type="button" class="cta secondary full" data-action="dp46-pair-again" aria-describedby="dp46-repair-note">${label}</button><p class="notices" id="dp46-repair-note">${info}</p></div>`;
};
const previousAction=onAction;
onAction=function(target){
 const a=target?.dataset?.action,key=String(state.dog);
 if(a==='dp46-pair-again'){
  if(state.modal!=='pair-wizard'||state.pairStage!==0||!canRestore())return;
  delete state.devicesByPet[key].dp298OptOut;
  state.pairReturnContext=null;state.pairSelected='';
  state.modal='device-detail';render(false);return;
 }
 if(a==='dp204-disconnect'&&presentation()){
  if(state.modal!=='device-detail'||!dp335CanWrite()||!useVirtual()||state.devicesByPet?.[key]?.connectedId)return;
  state.connected=false;state.connectedId='';state.connectedName='';state.deviceType=null;
  state.gpsEnabled=false;state.geofenceEnabled=false;state.dp1041VirtualPair=null;
  if(state.gpsDeviceOwner===state.dog)state.gpsDeviceOwner=null;
  state.devicesByPet[key]={connected:false,connectedId:'',connectedName:'',deviceType:null,gpsEnabled:false,geofenceEnabled:false,dp298OptOut:true};
  state.modal='';render(false);return;
 }
 return previousAction.apply(this,arguments);
};
sync();
})(window);
