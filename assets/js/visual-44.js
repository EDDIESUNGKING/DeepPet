/* Presentation only. Derive rings from existing output. Never animate a measurement value. */
(()=>{
'use strict';
if(window.__dp44Visual)return;
window.__dp44Visual=true;
let frame=0,lastRoute='',lastPet='';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const roles={home:'home-page-v30',deep:'deep-themed',health:'dp1075-health-page'};
const set=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
const icons={
 home:'M3 10.3 10 4a3 3 0 0 1 4 0l7 6.3V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z M9 16.5h6',
 deep:'M2 12h5l3-8 4.4 16L17 12h5',
 health:'M12 21 4.2 13.8C-2 7.6 6 0 12 6.3 18 0 26 7.6 19.8 13.8Z M9 12h6 M12 9v6',
 me:'M16.4 7.3a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 0 1 8.8 0 M3.5 21c.3-4 3.3-6.5 8.5-6.5s8.2 2.5 8.5 6.5'
};
const tabs=[
 ['.bottom-nav','button.nav-button.active','[data-page]','page'],
 ['.segment','button.seg-btn.active','[data-value]','value'],
 ['.tabs','button.tab.active','[data-index]','index']
];
const prior=new Map();
function decorate(container,selector,buttons,key){
 if(!container)return;
 const selected=container.querySelector(selector);if(!selected)return;
 const list=[...container.querySelectorAll('button'+buttons)];
 if(!list.includes(selected))return;
 const id=selected.dataset[key],old=prior.get(key);
 prior.set(key,id);
 if(key!=='page')list.forEach(el=>set(el,'aria-pressed',String(el===selected)));
 if(key==='page')for(const el of list){
  const icon=el.querySelector('svg.line-icon'),d=icons[el.dataset.page];
  if(icon&&d&&!icon.hasAttribute('data-icon44')){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',d);path.setAttribute('stroke-width','1.95');
   icon.replaceChildren(path);icon.setAttribute('data-icon44','');
  }
 }
 if(reduced.matches||old==null||old===id)return;
 const source=list.find(el=>el.dataset[key]===old);
 if(!source)return;
 const shift=source.getBoundingClientRect().left-selected.getBoundingClientRect().left;
 const target=key==='page'?selected.querySelector('.nav-glyph'):key==='index'?selected.querySelector('.tab-icon'):selected;
 if(target?.animate&&shift){
  // Slide the range background independently. Keep text stationary and legible.
  if(key==='value'){
   const marker=document.createElement('i');
   marker.className='dp44-slide';marker.setAttribute('aria-hidden','true');
   selected.append(marker);
   const motion=marker.animate([{transform:'translateX('+shift+'px)'},{transform:'translateX(0px)'}],{duration:205,easing:'cubic-bezier(.2,.7,.25,1)'});
   const done=()=>marker.remove();motion.onfinish=done;motion.oncancel=done;
  } else target.animate([{transform:'translateY(2px) scale(.9)'},{transform:'translateY(-1px) scale(1.08)',offset:.58},{transform:'none'}],{duration:210,easing:'ease-out'});
 }
}
function update(){
 frame=0;
 const app=document.getElementById('app'),main=app?.querySelector('.app-main'),pad=main?.querySelector(':scope > .app-pad');
 let route='';
 if(pad){
  for(const k in roles)if(pad.classList.contains(roles[k]))route=k;
  if(pad.querySelector(':scope > .dp379r8-me-header'))route='me';
 }
 if(route&&pad){
  set(pad,'data-d44',route);
  const pet=main.dataset.dpPetUid||main.dataset.dpPetIndex||'';
  if(!reduced.matches&&lastRoute&&lastRoute!==route&&pad.animate){
   // Do not transform the scrolling container or fixed-position children.
   pad.animate([{opacity:.78},{opacity:1}],{duration:160,easing:'ease-out'});
  }
  if(route==='home'&&lastPet&&lastPet!==pet&&!reduced.matches){
   pad.querySelector('.home-hero-poster img')?.animate?.([{opacity:.75,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:215,easing:'ease-out'});
  }
  lastPet=pet;
  for(const meter of pad.querySelectorAll('.dp-status-score[data-score]')){
   const raw=meter.getAttribute('data-score'),value=Number(raw);
   if(!raw?.trim()||!Number.isFinite(value)||value<0||value>100||!meter.querySelector('.dp-dot-meter-center,.stat-inner')){
    meter.removeAttribute('data-arc44');continue;
   }
   const end=(value*3.6).toFixed(2)+'deg';
   if(meter.style.getPropertyValue('--dp-arc')!==end)meter.style.setProperty('--dp-arc',end);
   set(meter,'data-arc44','');
  }
  const card=pad.querySelector('[data-dp44-days]'),copy=card?.querySelector('.grow');
  if(copy){
   const raw=card.dataset.dp44Days,days=Number(raw);
   let bar=copy.querySelector('.dp44-days');
   if(raw!==''&&Number.isInteger(days)&&days>=0){
    if(!bar){bar=document.createElement('span');bar.className='dp44-days';bar.setAttribute('aria-hidden','true');copy.append(bar)}
    const width=(Math.min(14,days)/14*100)+'%';
    if(bar.style.getPropertyValue('--days')!==width)bar.style.setProperty('--days',width);
   }else bar?.remove();
  }
  for(const [root,select,buttons,key] of tabs)if(key==='page'||route==='deep')decorate((key==='page'?app:pad).querySelector(root),select,buttons,key);
 } else if(pad)pad.removeAttribute('data-d44');
 if(app)set(app,'data-page44',route||'detail');
 set(document.documentElement,'data-view44','light');
 lastRoute=route;
}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function start(){
 const app=document.getElementById('app');if(!app)return;
 new MutationObserver(schedule).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-score','data-dp44-days']});
 update();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
