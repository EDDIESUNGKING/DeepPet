/* V10.320 — terminal view invariant for a genuinely blank, local pet profile.
 * No data reads, no score computation, no change to measured or shared reports.
 * Runs after all legacy staged view adapters. */
(function(root){'use strict';
 const copies={zht:['獸醫就診摘要','尚無健康紀錄','新增寵物並記錄健康資料後，即可整理就診摘要。','新增寵物','健康管理'],zh:['兽医就诊摘要','暂无健康记录','新增宠物并记录健康资料后，即可整理就诊摘要。','新增宠物','健康管理'],en:['Veterinary visit summary','No health records yet','Add a pet and record its health information to prepare a visit summary.','Add pet','Health'],ko:['수의사 진료 요약','아직 건강 기록이 없습니다','반려동물을 추가하고 건강 정보를 기록하면 진료 요약을 준비할 수 있습니다.','반려동물 추가','건강 관리']};
 const active=()=>typeof state!=='undefined'&&state.emptyPreview===true&&!state.dpExternalPublic&&state.tab==='health'&&['vet-empty','vet-report'].includes(state.detail);
 const copy=()=>copies[state.lang]||copies.en;
 function html(){const c=copy();return `<div class="app-pad care-record-page dp1076-shared-health-detail dp319-vet-empty dp320-vet-empty" data-layout="canonical" data-measurement-state="empty"><button type="button" class="back-btn" data-action="health-back">‹ ${c[4]}</button><div class="row spread mb12"><h1 class="app-title">${c[0]}</h1></div><section class="card dp1070-empty-summary dp1073-detail-empty"><h2>${c[1]}</h2><p>${c[2]}</p><button type="button" class="cta full" data-action="pet-add">${c[3]}</button></section><div class="footer-space"></div></div>`;}
 let repairs=0;
 function ready(main){const el=main?.querySelector('.dp320-vet-empty[data-measurement-state="empty"]');return !!(el&&el.querySelector('h1')?.textContent===copy()[0]&&el.querySelector('[data-action="health-back"]')&&el.querySelector('[data-action="pet-add"]')&&!main.querySelector('.vet-report-root'));}
 function ensure(){if(!active())return false;const main=document.getElementById('main-scroll');if(!main)return false;if(!ready(main)){main.innerHTML=html();repairs++;}return true;}
 // Route before legacy fallback where possible, without bypassing app lifecycle.
 const wrapView=old=>function(...args){return active()?html():old.apply(this,args);};
 if(typeof healthDetail==='function')healthDetail=wrapView(healthDetail);
 if(typeof healthView==='function')healthView=wrapView(healthView);
 if(typeof blankHealthView==='function')blankHealthView=wrapView(blankHealthView);
 if(typeof freeCareHealthView==='function')freeCareHealthView=wrapView(freeCareHealthView);
 // Final guard catches legacy renderers which hold older view references.
 if(typeof render==='function'){const previous=render;render=function(...args){const result=previous.apply(this,args);ensure();return result;};}
 // Some legacy adapters perform deferred replacements. Observe structural changes
 // only; never scan or touch other routes, and never touch the modal root.
 const app=document.getElementById('app');if(app&&typeof MutationObserver==='function'){const observer=new MutationObserver(()=>{if(active())ensure();});observer.observe(app,{childList:true,subtree:true});}
 root.DeepPetVetEmpty320=Object.freeze({active,ensure,ready:()=>active()&&ready(document.getElementById('main-scroll')),diagnostic:()=>({active:active(),repairs,ready:active()&&ready(document.getElementById('main-scroll'))})});
})(window);
