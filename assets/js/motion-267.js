/* 10.379: static pet avatars; no pose assets or animation timers. */
(function(root){'use strict';
const avatarScores=new Map();
function ringScores(){if(root.DeepPetPresentation298?.syncRings){root.DeepPetPresentation298.syncRings();return;}if(root.DeepPetWalkthrough274?.isBuiltIn?.())return;const d=iso(localDate()),i=Number(state.dog);if(!selectedBlank()&&!state.detail&&!state.dpExternalPublic){try{const rows=i===0?root.DeepPetSignalScoring.getDaily(i):root.DeepPetLazyData?.bundle?.(i)?.scores;if(Array.isArray(rows)){const score=root.DeepPetUnifiedDeep.period(rows,1,'physiol',d).score;avatarScores.set(i,{score,date:d,revision:dpGalleryRevision(i)});}}catch(e){}}
 for(const el of document.querySelectorAll('.pet-pill[data-action="select-pet"][data-index]')){const j=Number(el.dataset.index),im=el.querySelector('img');if(!im)continue;if(typeof dp273IsOwner!=="function"||!dp273IsOwner(j)){el.style.removeProperty("--dp267-health-ring");el.removeAttribute("data-dp267-health-ring");el.querySelector(".dp274-score-badge")?.remove();im.removeAttribute("title");continue;}const cached=avatarScores.get(j);const archived=!state.petOverrides?.[j]&&!state.baselineDaysByPet?.[j]?root.DP267AvatarArchive?.[j]:null;const entry=cached?.revision===dpGalleryRevision(j)&&cached.date===d?cached:archived;const score=dpScoreValue(entry?.date===d?entry.score:null);el.style.setProperty('--dp267-health-ring',scoreScheme(score).color);el.dataset.dp267HealthRing=score===null?'unavailable':scoreScheme(score).tone;im.title=score===null?'':`${entry.date} · ${score}/100`;}
}
function pageHeading(){
 if(!['deep','health'].includes(state.tab)||state.detail)return;
 const main=document.querySelector('#app .app-main');if(!main)return;
 const host=main.querySelector('.app-pad')||main;
 const nav=document.querySelector('#app .bottom-nav .nav-button[data-page="'+state.tab+'"] > span:last-child');
 const label=nav?.textContent?.trim()||String(t(state.tab));
 let header=host.querySelector(':scope > .view-header');
 if(!header){header=document.createElement('div');header.className='view-header dp277-page-title';const h=document.createElement('h1');h.className='app-title';header.append(h);const strip=host.querySelector(':scope > .pet-top-strip-wrap');if(strip)strip.after(header);else host.prepend(header);}
 header.classList.add('dp277-page-title');
 let h=header.querySelector('.app-title');if(!h){h=document.createElement('h1');h.className='app-title';header.prepend(h);}
 if(h.textContent!==label)h.textContent=label;
}
function sync(){try{ringScores();pageHeading();}catch(e){console.warn('DP267 visual update',e);}}
const oldRender=render;render=function(...args){const result=oldRender.apply(this,args);sync();return result;};
let scheduled=false;const observer=new MutationObserver(changes=>{if(scheduled||!changes.some(x=>x.type==='childList'))return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync();});});observer.observe(document.body,{subtree:true,childList:true});
root.DeepPetMotion267=Object.freeze({ids:[],models:{},manifest:{},homeState:()=>null,emotionGrade:value=>{const n=dpScoreValue(value);return n===null?null:scoreScheme(n).tone;},updateMotion:()=>false,sync});sync();
})(window);
