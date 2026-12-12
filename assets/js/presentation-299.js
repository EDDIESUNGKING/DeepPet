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
function preset(){if(!useVirtual())return false;const id='DP-VIRTUAL-4G-'+String(Number(state.dog)+1).padStart(3,'0'),key=String(state.dog);if(state.devicesByPet?.[key]?.dp298OptOut===true)return false;state.devicesByPet??={};state.connected=true;state.connectedId=id;state.connectedName='DeepPet 4G + GPS';state.deviceType='4g';state.gpsEnabled=true;state.gpsDeviceOwner=state.dog;state.geofenceEnabled=state.devicesByPet[key]?.geofenceEnabled===true;state.devicesByPet[key]={...(state.devicesByPet[key]||{}),connected:true,connectedId:id,deviceType:'4g',connectedName:state.connectedName,gpsEnabled:true,geofenceEnabled:state.geofenceEnabled,dpPresentationOnly:true};return true;}
const presentation=()=>gallery()&&virtual(state.connectedId)&&state.connected===true;
function imageFor(d){if(Number(state.dog)===0&&(!d?.photo||(!d.dpUserProfileSaved&&!/^(?:data:|blob:)/.test(d.photo))||/^assets\/owner\/lafa_(?:avatar\.jpg|home_static\.webp|avatar_thumb\.webp)$/.test(d.photo)))return 'assets/owner/lafa_home_static.webp';return d?.photo||'';}
function hero(app){if(state.tab!=='home'||state.detail)return;const card=q('.home-hero-poster',app);if(!card)return;const overlay=q('.hero-overlay',card);if(state.emptyPreview){card.classList.remove('dp298-photo');qa('.dp298-hero-image,.dp298-battery',card).forEach(el=>el.remove());set(q('.hero-meta',card),L('建立寵物資料','建立宠物资料','Create a pet profile','반려동물 정보 등록'));return;}
 const d=currentDog(),photo=imageFor(d);if(!photo||!overlay)return;
 card.classList.add('dp298-photo');card.classList.remove('dp267-hero','dp-static-photo');
 // Explicit absolute fill: neither contain nor an inset square, no rewriting the original pet selector or card order.
 let img=q(':scope > .dp298-hero-image',card);if(!img){img=document.createElement('img');img.className='dp298-hero-image';img.decoding='async';img.alt='';card.prepend(img);}if(img.getAttribute('src')!==photo)img.src=photo;
 qa('.dp-static-photo-area,.dp267-motion,.dp267-top',card).forEach(el=>el.remove());
 card.style.setProperty('background-image','none','important');
 const meta=q('.hero-meta',card);if(meta&&Number(d.weight)>0&&!/\bkg\b/i.test(meta.textContent))meta.append(document.createTextNode(` · ${Number(d.weight).toFixed(1)} kg`));
 if(presentation()){let battery=q('.dp1035-battery-top,.hm-home-battery',card);if(!battery){battery=document.createElement('span');battery.className='dp1035-battery-top dp298-battery';card.append(battery);}const value=levels[Number(state.dog)%levels.length];if(battery.classList.contains('hm-home-battery')||battery.classList.contains('dp298-battery'))set(battery,`4G · ${value}%`);battery.title=L('產品導覽預設電量，並非實體項圈回傳','产品导览预设电量，并非实体项圈回传','Product walkthrough battery level; not device telemetry','제품 안내용 배터리 값');}
}
function locationCard(app){if(!presentation()||state.detail)return;const card=q('#dp-owner-gps-card',app);if(!card)return;const status=q('.dp-owner-gps-status',card),sub=q('.dp-owner-gps-head small',card),fence=q('.dp-home-map-fence-caption',card);set(status,L('GPS 已開啟','GPS 已开启','GPS on','GPS 켜짐'));status?.classList.add('active');set(sub,L('位置與電子圍欄','位置与电子围栏','Location & safe area','위치 및 안전 구역'));set(fence,L('預設位置','预设位置','Preset location','기본 위치'));card.title=L('產品導覽地圖，非實際 GPS 座標','产品导览地图，非实际 GPS 坐标','Product walkthrough map, not actual GPS coordinates','제품 안내용 지도, 실제 GPS 좌표 아님');}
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
function rings(app){const p=Number(state.dog),d=iso(localDate());if(!state.emptyPreview){let row;if(p===0){const v=root.DeepPetMiloAdaptiveScores?.peekDay?.(d);row=v?{date:d,scores:v.unified?.scores}:null;}else{row=root.DeepPetLazyData?.bundle?.(p)?.scores?.filter(Boolean).filter(x=>x.date<=d&&Number.isFinite(x.scores?.physiol)).at(-1);}
 const val=row?.scores?.physiol;const visible=q('.dp-health-lane .dp-dot-meter-center strong,.dp-health-lane .dp931-dotted-center strong,.dp-health-lane .stat-inner b',app);const n=visible?dpScoreValue(visible.textContent.trim()):null;const score=Number.isFinite(val)?val:n;if(Number.isFinite(score))lastScore.set(p,{score,date:row?.date||d});}
 for(const el of qa('.pet-pill[data-action="select-pet"][data-index]',app)){const i=Number(el.dataset.index),im=q('img',el);if(!im)continue;const built=root.DeepPetShowroomMode===true&&i>=0&&i<dogs.length&&!(state.petOverrides?.[i]?.dpFreshPet||state.petOverrides?.[i]?.freeCare||dogs[i]?.dpFreshPet||dogs[i]?.freeCare);const saved=lastScore.get(i);const archive=built?root.DP267AvatarArchive?.[i]:null;const entry=saved||archive,score=dpScoreValue(entry?.score),scheme=scoreScheme(score);el.style.setProperty('--dp267-health-ring',scheme.color);el.dataset.dp267HealthRing=scheme.tone;im.title=score===null?'':`${entry.date} · ${score}/100`;}}

function sync(){if(root.__dpBooting||root.__dp299Switching||state.dpExternalPublic)return;const app=q('#app');if(!app)return;app.dataset.dp298Page=state.tab;app.dataset.dp298Deep=String(state.deepType??0);app.classList.toggle('dp298-gallery',gallery());hero(app);locationCard(app);modeContext(app);rings(app);cleanup(app);const overlay=q('#overlay-root');if(overlay)cleanup(overlay);const moment=q('#dp-story-panel.open');if(moment)cleanup(moment);}
root.DeepPetPresentation298=Object.freeze({gallery,useVirtual,preset,imageFor,sync,virtual});
let renderDepth317=0;
const prev=render;render=function(...args){if(root.__dp299Switching)return;if(!root.__dpBooting)preset();renderDepth317++;try{const ret=prev.apply(this,args);sync();return ret;}finally{renderDepth317--;}};
const prevModal=renderModal;renderModal=function(...args){const ret=prevModal.apply(this,args);if(renderDepth317===0)sync();return ret;};
// Never pass a virtual identifier to a real transport or keep it across a real owner transition.
const previousAction=onAction;onAction=function(target){const a=target?.dataset?.action;if(presentation()&&a==='dp204-disconnect'){const key=String(state.dog);state.connected=false;state.connectedId='';state.gpsEnabled=false;state.geofenceEnabled=false;state.devicesByPet[key]={connected:false,connectedId:'',deviceType:null,gpsEnabled:false,geofenceEnabled:false,dp298OptOut:true};state.modal='';render(true);return;}return previousAction.apply(this,arguments);};
sync();
})(window);
