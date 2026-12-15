/* V10.299 — existing V10.292 presentation gallery, full-bleed original photos,
   and a visual theme. No new entry page, no live hardware authentication. */
(function(root){'use strict';
const L=(tw,zh,en,ko)=>({zht:tw,zh,en,ko})[state.lang]||en;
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
function batteryLabel(value){return (value.source==='preset'?L('預載電量','预载电量','Preset battery','기본 배터리'):L('電量','电量','Battery','배터리'))+' '+value.percent+'%';}
function writeBattery(node,value,slot){const key=value.source+':'+value.percent+':'+state.lang;node.className=(slot==='home'?'dp1035-battery-top ':'')+'dp367-battery dp379r8-battery';node.dataset.dp367Percent=String(value.percent);node.setAttribute('role','img');node.setAttribute('aria-label',batteryLabel(value));node.title=batteryLabel(value);if(node.dataset.dp379r8Key!==key||!node.querySelector('svg')){node.innerHTML=batterySVG(value,slot);node.dataset.dp379r8Key=key;}}
function syncBattery(app=q('#app')){if(!app||state.detail||state.dpExternalPublic||root.DeepPetPrivacy375?.restricted?.())return;const value=currentBattery();
 const card=q('.home-hero-poster',app);if(state.tab==='home'&&card){const old=qa('.dp1035-battery-top,.hm-home-battery,.dp379r8-battery',card);let node=old.shift();old.forEach(e=>e.remove());if(value){if(!node){node=document.createElement('span');card.append(node);}writeBattery(node,value,'home');}else node?.remove();}
 const center=q('.device-center',app);if(state.tab==='me'&&center){const top=q('.device-center-top',center);if(!top)return;const old=qa('.dp1046-device-battery-row,.dp1033-battery-meta,.dp1035-battery-device,.dp379r8-device-battery',center);let row=old.find(e=>e.classList.contains('dp379r8-device-battery'));old.filter(e=>e!==row).forEach(e=>e.remove());if(!state.connected){row?.remove();return;}if(!row){row=document.createElement('div');row.className='dp379r8-device-battery';top.after(row);}const label=L('電量','电量','Battery','배터리');let name=q('.dp379r8-battery-label',row);if(!name){name=document.createElement('span');name.className='dp379r8-battery-label';row.append(name);}set(name,label);let node=q('.dp379r8-battery',row);if(value){q('.dp379r8-battery-wait',row)?.remove();if(!node){node=document.createElement('span');row.append(node);}writeBattery(node,value,'device');}else{node?.remove();let pending=q('.dp379r8-battery-wait',row);if(!pending){pending=document.createElement('small');pending.className='dp379r8-battery-wait';row.append(pending);}set(pending,L('等待設備回傳','等待设备回传','Awaiting device data','기기 데이터 대기'));}}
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
 for(const el of qa('p,small,span,div,em',app)){if(el.childElementCount)continue;const t=el.textContent.trim();if(!t)continue;if(boiler.test(t)||simpleSource.test(t)||/^HRV\s*(?:上午|下午|早上|夜間|夜间)?\s*有效逐[波搏](?:[數数][據据]|[資资][料料])?[.。]?$/i.test(t)||/^(?:HRV\s*(?:上午|下午|早上|夜間|夜间|AM|PM)?[^。\n]{0,32}(?:有效逐波|有效逐搏|逐波數據|逐波数据|valid beat[- ]to[- ]beat)|Including measurement data|Includes measurement data|Major records?)(?:[。.]?)$/i.test(t)){if(!el.dataset.dp298Suppressed&&!el.closest(protectedText)){el.dataset.dp298Suppressed='1';el.hidden=true;}}}
 // Stop presenting an illustrative animated waveform as a live sensor feed.
 for(const sec of qa('[data-dp204-live="preview"]',app)){set(q('header b',sec),L('心肺波形','心肺波形','Heart & breathing waveform','심폐 파형'));set(q('header small',sec),L('預載波形','预载波形','Preset waveform','기본 파형'));}
}

const lastScore=new Map();
function ringRevision(i){return dpGalleryRevision(i)+'|'+JSON.stringify(state.dpDemoDailySnapshots?.[i]||{});}
function ringEntry(i,p,d,built){
 const id=dpPetId(i),revision=ringRevision(i),saved=lastScore.get(i),valid=saved&&saved.id===id&&saved.revision===revision&&saved.date===d;
 // A validated current-day result (including an explicit missing result) wins.
 if(valid&&i===p)return saved;
 const cached=built?root.DeepPetLazyData?.cachedRing?.(i,d):null;
 if(cached&&cached.date===d)return cached;
 if(valid&&built)return saved;
 // Historical preset rings are allowed only for unchanged bundled profiles;
 // display their actual source date, never present them as today's reading.
 const overrides=state.petOverrides?.[i]||{};
 const changed=state.baselineDaysByPet?.[i]!=null||Object.keys(overrides).some(k=>!['name','nameEn','photo','dpPhotoConfirmed','chestCm','neckCm','agePrecision'].includes(k))||Object.keys(state.dpDemoDailySnapshots?.[i]||{}).length>0;
 const archived=built&&!changed?root.DP267AvatarArchive?.[i]:null;
 return archived&&typeof archived.date==='string'&&archived.date<=d?archived:null;
}
function rings(app=q('#app'),refresh=false){if(!app)return;if(typeof app.querySelector==='function'&&!app.querySelector('.pet-top-strip-wrap'))return;const p=Number(state.dog),d=iso(localDate()),allowed=i=>!state.dpExternalPublic&&!state.emptyPreview&&(root.DeepPetPrivacy375?.canShowRing?.(i)??(typeof dp273IsOwner==='function'&&dp273IsOwner(i)));
 const pending=typeof app.querySelector==='function'&&app.querySelector('.dp-gallery-loading,.dp258-pending,.dp-summary-updating');
 if(allowed(p)&&['home','deep','health'].includes(state.tab)&&!state.detail&&!root.__dp299Switching&&!root.__dpBooting&&!pending){try{const id=dpPetId(p),revision=ringRevision(p),cached=lastScore.get(p);if(refresh||!cached||cached.id!==id||cached.date!==d||cached.revision!==revision){const n=dpScoreValue(dpTodayUnifiedScores()?.physiol);lastScore.set(p,{score:n,date:d,id,revision});}}catch{lastScore.delete(p);}}
 let historical=false,dates=new Set();
 for(const el of qa('.pet-pill[data-action="select-pet"][data-index]',app)){const i=Number(el.dataset.index),im=q('img',el);if(!im)continue;el.querySelector('.dp274-score-badge')?.remove();if(!allowed(i)){el.style.removeProperty('--dp267-health-ring');el.removeAttribute('data-dp267-health-ring');el.removeAttribute('data-dp379r11-score-date');im.removeAttribute('title');continue;}
 const built=root.DeepPetShowroomMode===true&&root.DeepPetWalkthrough274?.isBuiltIn?.(i)===true&&!(state.petOverrides?.[i]?.dpFreshPet||state.petOverrides?.[i]?.dpOwnerReal||state.petOverrides?.[i]?.freeCare||dogs[i]?.dpFreshPet||dogs[i]?.freeCare);const entry=ringEntry(i,p,d,built),score=dpScoreValue(entry?.score),scheme=scoreScheme(score);if(el.style.getPropertyValue('--dp267-health-ring')!==scheme.color)el.style.setProperty('--dp267-health-ring',scheme.color);if(el.dataset.dp267HealthRing!==scheme.tone)el.dataset.dp267HealthRing=scheme.tone;const title=score===null?'':`${entry.date} · ${score}/100`;if(im.title!==title)im.title=title;if(score!==null){el.dataset.dp379r11ScoreDate=entry.date;if(entry.date!==d){historical=true;dates.add(entry.date);}}else el.removeAttribute('data-dp379r11-score-date');}
 // One short date note for the shared selector, not repeated on individual avatars.
 const strip=typeof app.querySelector==='function'?app.querySelector('.pet-top-strip-wrap'):null;if(strip){let note=strip.querySelector('.dp379r11-ring-note');const text=historical?({zht:'部分色環為歷史紀錄',zh:'部分色环为历史记录',en:'Some rings show past records',ko:'일부 색상은 이전 기록 기준'})[state.lang]||'Some rings show past records':'';if(text){if(!note){note=document.createElement('small');note.className='dp379r11-ring-note';strip.append(note);}const label=text+' · '+[...dates].sort().join(' / ');if(note.textContent!==label)note.textContent=label;}else note?.remove();}}

function dp367Profile(app){if(state.tab!=='me'||state.detail)return;const pad=q('#main-scroll .app-pad',app),head=q('.view-header',pad),plus=q('.profile-hero .dp-profile-social-plus',pad);if(head&&plus){head.classList.add('dp379r8-me-header');head.append(plus);}for(const cap of qa('.pet-profile .pet-caption',app)){if(cap.querySelector('.dp367-age-weight'))continue;const parts=cap.textContent.trim().split(/\s*·\s*/);if(parts.length<3)continue;const tail=parts.splice(-2).join(' · '),head=parts.join(' · ');if(!head||!tail)continue;const a=document.createElement('span'),b=document.createElement('span');a.className='dp367-breed';b.className='dp367-age-weight';a.textContent=head;b.textContent=tail;cap.replaceChildren(a,b);}const existing=q('.app-build-version',app);if(existing){existing.classList.add('dp367-version');set(existing,'DeepPet Version '+(root.DeepPetBuildVersion||'10.379'));}else{const pad=q('#main-scroll .app-pad',app)||q('#main-scroll',app);if(pad){const v=document.createElement('div');v.className='app-build-version dp367-version';v.textContent='DeepPet Version '+(root.DeepPetBuildVersion||'10.379');pad.append(v);}}}
let dp367LastLang='';
function sync(){if(root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return; if(dp367LastLang!==state.lang){dp367LastLang=state.lang;console.info('DP367_LANG:'+state.lang);}const app=q('#app');if(!app)return;const host=q('#main-scroll .app-pad',app),strip=host?.querySelector(':scope > .pet-top-strip-wrap'),browse=typeof dp379r11ShowPetStrip==='function'&&dp379r11ShowPetStrip();if(host&&typeof setupPetStrip==='function'&&((browse&&(!strip||host.firstElementChild!==strip||qa('.pet-top-strip-wrap',app).length!==1))||(!browse&&q('.pet-top-strip-wrap',app))))setupPetStrip();app.dataset.dp298Page=state.tab;app.dataset.dp298Deep=String(state.deepType??0);app.classList.toggle('dp298-gallery',gallery());hero(app);locationCard(app);dp367Profile(app);syncBattery(app);modeContext(app);rings(app,true);cleanup(app);dp367CleanVirtualBindings();dp367EnsureNotes();const overlay=q('#overlay-root');if(overlay)cleanup(overlay);const moment=q('#dp-story-panel.open');if(moment)cleanup(moment);}
root.DeepPetPresentation298=Object.freeze({gallery,useVirtual,preset,imageFor,sync,virtual,resolveBattery,batterySVG,syncBattery,syncRings:rings});root.DeepPet367UI=Object.freeze({sync(){if(root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return;const app=q("#app");if(!app)return;hero(app);locationCard(app);dp367Profile(app);syncBattery(app);}});
let renderDepth317=0;
const prev=render;render=function(...args){if(root.__dp299Switching)return;if(!root.__dpBooting)preset();renderDepth317++;try{const ret=prev.apply(this,args);sync();return ret;}finally{renderDepth317--;}};
const prevModal=renderModal;renderModal=function(...args){const ret=prevModal.apply(this,args);if(renderDepth317===0)sync();return ret;};
// Never pass a virtual identifier to a real transport or keep it across a real owner transition.
const previousAction=onAction;onAction=function(target){const a=target?.dataset?.action;if(presentation()&&a==='dp204-disconnect'){const key=String(state.dog);state.connected=false;state.connectedId='';state.gpsEnabled=false;state.geofenceEnabled=false;state.devicesByPet[key]={connected:false,connectedId:'',deviceType:null,gpsEnabled:false,geofenceEnabled:false,dp298OptOut:true};state.modal='';render(true);return;}return previousAction.apply(this,arguments);};
sync();
})(window);
