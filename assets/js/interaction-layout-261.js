/* V10.261: presentation and sleep cursor repair. No score recomputation. */
(function(root){'use strict';
const q=(e,s)=>e?.querySelector(s),a=(e,s)=>Array.from(e?.querySelectorAll(s)||[]),clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const scopes='.dp-night-record,.dp-owner-sleep-timeline,.dp908-synced-sleep,.sleep-date-modal,.deep-night-selected,.dp905-sleep-day';
function scopeOf(el){let node=el;while(node&&node!==document.body){if(node.matches?.(scopes)&&q(node,'.sleep-date-timeline'))return node;node=node.parentElement;}return null;}
function chartFor(scope){return q(scope,'.dp-owner-sleep-wave .dp-chart-inspector');}
function chartData(chart){return chart&&typeof plotRegistry!=='undefined'?plotRegistry[Number(chart.dataset.inspectorId)]:null;}
function indexToSlot(index,points,slots){return clamp(Math.floor((clamp(Math.floor(index),0,points-1)+.5)*slots/points),0,slots-1);}
function slotToIndex(slot,points,slots){return clamp(Math.floor((clamp(Math.floor(slot),0,slots-1)+.5)*points/slots),0,points-1);}
let syncing=false;const lastSlots=new WeakMap();
const priorSync=dpSyncSleepSlot;
function select(scope,index,fromTimeline=true){if(!scope||syncing)return;const strip=q(scope,'.sleep-date-timeline'),buttons=a(strip,'button[data-slot]');if(!buttons.length)return priorSync(scope,index,fromTimeline);const chart=chartFor(scope),data=chartData(chart),points=data?.values?.length||buttons.length;const slot=fromTimeline?clamp(Math.floor(Number(index)||0),0,buttons.length-1):indexToSlot(Number(index)||0,points,buttons.length);const current=buttons[slot];const previous=lastSlots.get(strip);if(previous===slot&&current.classList.contains("selected-slot")&&(!fromTimeline||!chart||Number(chart.dataset.selectedIndex)===slotToIndex(slot,points,buttons.length)))return;lastSlots.set(strip,slot);syncing=true;try{
 buttons.forEach((b,i)=>{const selected=i===slot;if(b.classList.contains("selected-slot")!==selected)b.classList.toggle("selected-slot",selected);const value=String(selected);if(b.getAttribute("aria-pressed")!==value)b.setAttribute("aria-pressed",value);});
 const widget=current.closest('.dp-sleep-slot-widget')||scope,track=q(widget,'.dp-sleep-scrub-track'),reading=q(widget,'.sleep-slot-reading');if(track)track.style.setProperty('--sleep-scrub',`${(slot+.5)/buttons.length*100}%`);
 // Use the rendered per-slot evidence, not a different pet's or date's model.
 const lang=state.lang,labels={zht:['安靜休息','活動／非休息','無資料'],zh:['安静休息','活动／非休息','无数据'],en:['Quiet rest','Movement / not quiet rest','No data'],ko:['안정 휴식','움직임 / 휴식 아님','기록 없음']}[lang]||['Quiet rest','Movement / not quiet rest','No data'];
 const missing=current.classList.contains('missing')||current.classList.contains('na'),mode=missing?2:current.classList.contains('sleep')?0:1;
 const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const date=current.dataset.lafaDay||data?.dates?.[slotToIndex(slot,points,buttons.length)]||'';
 const text=current.hasAttribute('data-lafa-slot')&&current.title?current.title:`${date?date+' · ':''}${clock(Math.round(slot*1440/buttons.length))}–${clock(Math.round((slot+1)*1440/buttons.length))} · ${labels[mode]}`;
 if(reading)reading.textContent=text;
 if(fromTimeline&&chart&&data?.kind==='sleepPhase'&&points){inspectPoint(chart,slotToIndex(slot,points,buttons.length));if(current.hasAttribute('data-lafa-slot')){const label=q(chart,'.dp-chart-current');if(label)label.textContent=text;}}
 }finally{syncing=false;}}
dpSyncSleepSlot=select;
// The curve's original inspector calls dpSyncSleepSlot with a point index.
// Resolve the same day-scoped container even on expanded/detail views.
const priorInspect=inspectPoint;inspectPoint=function(holder,index){const result=priorInspect.apply(this,arguments);if(!syncing&&chartData(holder)?.kind==='sleepPhase')select(scopeOf(holder),index,false);return result;};
let drag=null,frame=0,pendingX=null;
function stripFor(target){return target?.closest?.('.sleep-date-timeline')||target?.closest?.('.dp-sleep-scrub-track')?.closest('.dp-sleep-slot-widget')?.querySelector('.sleep-date-timeline');}
function at(strip,x){const rect=strip.getBoundingClientRect(),n=a(strip,'button[data-slot]').length;if(!n||!rect.width)return;select(scopeOf(strip),clamp(Math.floor((x-rect.left)/rect.width*n),0,n-1),true);}
// Capture only the strip/handle: the page's old click dispatch must not rerender
// the selected chart mid-drag. Pointer capture also handles touch and edge exit.
document.addEventListener('pointerdown',e=>{if(e.button!==0)return;const strip=stripFor(e.target);if(strip&&scopeOf(strip)){drag={strip,capture:strip,id:e.pointerId};try{strip.setPointerCapture(e.pointerId);}catch{}at(strip,e.clientX);}else{const chart=e.target?.closest?.('.dp-owner-sleep-wave .dp-chart-inspector');if(!chart||!e.target.closest('svg')||chartData(chart)?.kind!=='sleepPhase'||!scopeOf(chart))return;drag={chart,capture:chart,id:e.pointerId};try{chart.setPointerCapture(e.pointerId);}catch{}pointerInspect(e);}e.preventDefault();e.stopImmediatePropagation();},true);
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.capture.isConnected){drag=null;return;}pendingX=e.clientX;if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!drag?.capture.isConnected)return;if(drag.chart)pointerInspect({target:drag.chart,clientX:pendingX,clientY:0,type:'pointermove',buttons:1});else at(drag.strip,pendingX);});if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();},true);
function end(e){if(!drag||e.pointerId!==drag.id)return;const capture=drag.capture;if(frame){cancelAnimationFrame(frame);frame=0;}if(e.type==='pointerup'){if(drag.chart)pointerInspect({target:drag.chart,clientX:e.clientX,clientY:e.clientY,type:'pointerup'});else at(drag.strip,e.clientX);}drag=null;try{if(capture.hasPointerCapture(e.pointerId))capture.releasePointerCapture(e.pointerId);}catch{}e.stopImmediatePropagation();}
document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true);document.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null;},true);
document.addEventListener('click',e=>{const strip=stripFor(e.target),btn=e.target.closest?.('button[data-slot]');if(!strip||!scopeOf(strip))return;if(btn)select(scopeOf(strip),Number(btn.dataset.slot),true);e.preventDefault();e.stopImmediatePropagation();},true);
document.addEventListener('keydown',e=>{const btn=e.target.closest?.('.sleep-date-timeline button[data-slot]');if(!btn||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const strip=btn.closest('.sleep-date-timeline'),buttons=a(strip,'button[data-slot]'),i=buttons.indexOf(btn),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:clamp(i+(e.key==='ArrowLeft'?-1:1),0,buttons.length-1);buttons[next]?.focus({preventScroll:true});select(scopeOf(strip),next,true);e.preventDefault();e.stopImmediatePropagation();},true);
function polish(){const app=document.getElementById('app');if(!app)return;
 if(state.tab==='me'&&!state.detail){const photo=!selectedBlank()?dp58FaceAsset(state.dog,currentDog()):'assets/pet-photo-placeholder.svg';if(photo){for(const img of a(app,'.profile-hero img.pet-avatar')){if(img.getAttribute('src')!==photo)img.setAttribute('src',photo);img.removeAttribute('srcset');img.loading='eager';img.decoding='async';}}}
 if(state.lang==='en'&&state.tab==='deep'){const labels=['Heart & Breathing','Sleep','Energy & Recovery'];for(const tab of a(app,'.tabs button[data-action="deep-category"]')){const i=Number(tab.dataset.index);if(!labels[i])continue;for(const n of Array.from(tab.childNodes)){if(n.nodeType===3&&n.textContent.trim())n.remove();}const old=q(tab,'.dp261-tab-label');if(old)old.textContent=labels[i];else{const label=document.createElement('span');label.className='dp261-tab-label';label.textContent=labels[i];tab.append(label);}}}
}
const oldRender=render;render=function(...args){const result=oldRender.apply(this,args);polish();return result;};
root.DeepPetLayout261=Object.freeze({indexToSlot,slotToIndex,select,scopeOf,polish});
})(window);
