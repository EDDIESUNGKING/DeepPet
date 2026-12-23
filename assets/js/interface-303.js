/* V10.303: scoped final presentation, no physiological score changes. */
(function(root){'use strict';
const q=(r,s)=>r?.querySelector(s),qa=(r,s)=>Array.from(r?.querySelectorAll(s)||[]);
const L=(tw,zh,en,ko,ja)=>({zht:tw,zh,en,ko,ja})[state.lang]||en;
function icon(){const e=document.createElement('span');e.className='dp303-care-chevron';e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 5 5-5 5"/></svg>';return e;}
function health(main){if(state.tab!=='health'||state.detail)return;const page=q(main,'.dp1075-health-page')||q(main,'.dp1070-health-page');if(!page)return;const care=q(page,'.dp1063-care-list')||page;
 for(const el of qa(page,'.dp-upcoming-action .dp294-meter,.care-action .dp294-meter'))el.remove();
 const keys=['food','med','vaccines','deworming','recovery-care'];for(const key of keys){const row=qa(care,`[data-action="health-detail"][data-page="${key}"]`).find(el=>!el.closest('.dp-upcoming-action,.care-action'));if(!row)continue;row.classList.add('dp303-care-row');const copy=q(row,'.dp1072-food-copy,.grow');if(!copy)continue;
  if(key==='food'){const kcal=q(row,'.dp1072-food-calories');let chevron=q(row,'.dp303-care-chevron');if(!chevron){chevron=icon();row.append(chevron);}if(kcal&&(kcal.parentElement!==row||kcal.nextElementSibling!==chevron))chevron.before(kcal);}
 }
}
function deep(main){if(state.tab!=='deep')return;if(state.detail==='dp90-waveform'){root.DeepPetRefine275?.run?.();return;}if(state.detail)return;

 if(Number(state.deepType)===1){for(const head of qa(main,'.dp1048-sleep-day-head,.dp1048-sleep-period-head,.dp235-sleep-head,.dp905-sleep-summary > .dp905-sleep-head'))head.classList.add('dp305-sleep-head');}
 for(const card of qa(main,'.dp222-child,.dp903-metric-card,.dp901-metric-card')){const head=q(card,'.dp222-child-head,.dp901-card-head');const guide=q(card,'.dp215-guidance');if(head){head.classList.add('dp303-compact-head');if(guide&&head.nextElementSibling!==guide&&!head.contains(guide))head.after(guide);}card.classList.add('dp303-compact-metric');}
 if(Number(state.deepType)===1){for(const e of qa(main,'.dp-owner-sleep .dp905-day-detail-link,.dp905-sleep-summary .dp905-day-detail-link,.dp235-sleep-card .dp905-day-detail-link'))e.remove();
  for(const e of qa(main,'.dp-owner-sleep > small,.dp-owner-sleep .dp-owner-status-inner > small,.dp235-sleep-context,.dp905-sleep-summary > small')){if(e.childElementCount||e.closest('[data-user-text]'))continue;const t=e.textContent.trim();if(/^(?:夜[間间]|白天|日[間间]|Night(?:time)?|Daytime|야간|주간)\s*[:：]?\s*\d+(?:[.\d\s–—~\-至到]*)\s*(?:小[時时]|hours?|h|시간)(?:\s*[·／/,，、]\s*(?:夜[間间]|白天|日[間间]|Night(?:time)?|Daytime|야간|주간)\s*[:：]?\s*\d+[.\d\s–—~\-至到]*\s*(?:小[時时]|hours?|h|시간))*[.。]?$/.test(t))e.remove();}
 }
}
let working=false;function sync(){if(working||root.__dpBooting||root.__dp299Switching||typeof state==='undefined')return;const main=q(document,'#app #main-scroll');if(!main)return;working=true;try{health(main);deep(main);}finally{working=false;}}
root.DeepPetInterface303=Object.freeze({sync,health,deep});if(typeof render==='function'){const old=render;render=function(...args){const value=old.apply(this,args);sync();return value;};let queued=false;new MutationObserver(rs=>{if(queued||!rs.some(r=>r.type==='childList'&&r.target.closest?.('#app')))return;queued=true;requestAnimationFrame(()=>{queued=false;sync();});}).observe(document.body,{subtree:true,childList:true});sync();}
})(window);
