/* V10.303: scoped final presentation, no physiological score changes. */
(function(root){'use strict';
const q=(r,s)=>r?.querySelector(s),qa=(r,s)=>Array.from(r?.querySelectorAll(s)||[]);
const L=(tw,zh,en,ko,ja)=>({zht:tw,zh,en,ko,ja})[state.lang]||en;
const svgNS='http://www.w3.org/2000/svg';
function icon(){const e=document.createElement('span');e.className='dp303-care-chevron';e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 5 5-5 5"/></svg>';return e;}
function health(main){if(state.tab!=='health'||state.detail)return;const page=q(main,'.dp1075-health-page')||q(main,'.dp1070-health-page');if(!page)return;const care=q(page,'.dp1063-care-list')||page;
 for(const el of qa(page,'.dp-upcoming-action .dp294-meter,.care-action .dp294-meter'))el.remove();
 const keys=['food','med','vaccines','deworming','recovery-care'];for(const key of keys){const row=qa(care,`[data-action="health-detail"][data-page="${key}"]`).find(el=>!el.closest('.dp-upcoming-action,.care-action'));if(!row)continue;row.classList.add('dp303-care-row');const copy=q(row,'.dp1072-food-copy,.grow');if(!copy)continue;
  if(key==='food'){const kcal=q(row,'.dp1072-food-calories');let chevron=q(row,'.dp303-care-chevron');if(!chevron){chevron=icon();row.append(chevron);}if(kcal&&(kcal.parentElement!==row||kcal.nextElementSibling!==chevron))chevron.before(kcal);}
 }
}
function trend(main){const daily=Number(state.range)===1&&!state.detail;
 for(const group of qa(main,'.dp284-track-actions')){for(const b of qa(group,'button[data-dp284-track]')){const d=Number(b.dataset.dp284Track);if(![7,30].includes(d))continue;if(!daily){b.remove();continue;}b.classList.add('dp303-trend-card');if(!q(b,'.dp303-trend-art')){const art=document.createElementNS(svgNS,'svg');art.setAttribute('class','dp303-trend-art');art.setAttribute('viewBox','0 0 120 48');art.setAttribute('aria-hidden','true');
 let points=[];try{const raw=JSON.parse(b.dataset.dp303Trend||'[]');const end=Date.parse(b.dataset.date+'T12:00:00Z'),start=end-(d-1)*86400000;const dates=new Map();for(const p of raw){const t=Date.parse(p.date+'T12:00:00Z');if(Number.isFinite(t)&&t>=start&&t<=end&&typeof p.score==='number'&&Number.isFinite(p.score)&&p.score>=0&&p.score<=100)dates.set(t,p.score);}points=[...dates].sort((a,b)=>a[0]-b[0]).map(([t,score])=>({t,x:5+110*(t-start)/(end-start),y:42-36*score/100}));}catch{}
 if(points.length){const guides='<path d="M5 6H115 M5 24H115 M5 42H115" stroke="currentColor" stroke-opacity=".13" stroke-width="1" fill="none"/>';let path='',prior=null;for(const p of points){path+=(prior!==null&&p.t-prior===86400000?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)+' ';prior=p.t;}const dots=points.map(p=>`<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${d===7?2.1:1.4}" fill="currentColor"/>`).join('');art.innerHTML=guides+`<path class="dp322-series" d="${path}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`+dots;art.dataset.series='valid';}else{art.dataset.series='none';art.innerHTML=`<rect x="40" y="7" width="40" height="35" rx="6" stroke="currentColor" fill="none" stroke-width="1.8"/><path d="M40 17H80 M49 4V11 M71 4V11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><text x="60" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="600">${d}</text>`;}
 const text=document.createElement('span');text.className='dp303-trend-copy';text.textContent=b.textContent;const arrow=icon();b.replaceChildren(art,text,arrow);}}
  if(!q(group,'button'))group.remove();else if(q(group,'.dp303-trend-card'))group.classList.add('dp303-trend-grid');}
}
function deep(main){if(state.tab!=='deep')return;trend(main);if(state.detail==='dp90-waveform'){root.DeepPetRefine275?.run?.();return;}if(state.detail)return;

 if(Number(state.deepType)===1){for(const head of qa(main,'.dp1048-sleep-day-head,.dp1048-sleep-period-head,.dp235-sleep-head,.dp905-sleep-summary > .dp905-sleep-head'))head.classList.add('dp305-sleep-head');}
 for(const card of qa(main,'.dp222-child,.dp903-metric-card,.dp901-metric-card')){const head=q(card,'.dp222-child-head,.dp901-card-head');const guide=q(card,'.dp215-guidance');if(head){head.classList.add('dp303-compact-head');if(guide&&head.nextElementSibling!==guide&&!head.contains(guide))head.after(guide);}card.classList.add('dp303-compact-metric');}
 if(Number(state.deepType)===1){for(const e of qa(main,'.dp-owner-sleep .dp905-day-detail-link,.dp905-sleep-summary .dp905-day-detail-link,.dp235-sleep-card .dp905-day-detail-link'))e.remove();
  for(const e of qa(main,'.dp-owner-sleep > small,.dp-owner-sleep .dp-owner-status-inner > small,.dp235-sleep-context,.dp905-sleep-summary > small')){if(e.childElementCount||e.closest('[data-user-text]'))continue;const t=e.textContent.trim();if(/^(?:夜[間间]|白天|日[間间]|Night(?:time)?|Daytime|야간|주간)\s*[:：]?\s*\d+(?:[.\d\s–—~\-至到]*)\s*(?:小[時时]|hours?|h|시간)(?:\s*[·／/,，、]\s*(?:夜[間间]|白天|日[間间]|Night(?:time)?|Daytime|야간|주간)\s*[:：]?\s*\d+[.\d\s–—~\-至到]*\s*(?:小[時时]|hours?|h|시간))*[.。]?$/.test(t))e.remove();}
 }
}
let working=false;function sync(){if(working||root.__dpBooting||root.__dp299Switching||typeof state==='undefined')return;const main=q(document,'#app #main-scroll');if(!main)return;working=true;try{health(main);deep(main);}finally{working=false;}}
root.DeepPetInterface303=Object.freeze({sync,health,deep,trend});if(typeof render==='function'){const old=render;render=function(...args){const value=old.apply(this,args);sync();return value;};let queued=false;new MutationObserver(rs=>{if(queued||!rs.some(r=>r.type==='childList'&&r.target.closest?.('#app')))return;queued=true;requestAnimationFrame(()=>{queued=false;sync();});}).observe(document.body,{subtree:true,childList:true});sync();}
})(window);
