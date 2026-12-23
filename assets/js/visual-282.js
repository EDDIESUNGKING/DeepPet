/* V10.282 — presentation only. Keep data coordinates, gaps, colors and handlers. */
(function(root){'use strict';
const chartSel='.dp-chart-inspector svg,.dp1046-trend svg,.dp850-curve svg,.dp932-wave-section svg,.dp-owner-chart-box svg,.dp-trend-wrap svg,.dp-vital-trend svg,.dp928-trend-graphic svg,.dp908-daily-inspector svg,.vet-chart-card svg,.dp69-trend-svg,.dp904-trend-svg,.dp932-chart,.dp905-daily-trend,.week-chart-svg,.dp905-signal-svg,.dp-detail-curve,.dp-owner-chart,.dp-overlay-svg';
const ringSel='.dp-uniform-dotted,.dp-dotted-meter.dp-status-score,.dp1096-exam-score';
const gridColors=new Set(['#e6eaf3','#e9eaf0','#dfe6f1','#e3eaf5','#e6e9f3','#e8eaf2','#e5eaf2','#e5e9f2','#e2e8f0','#e1e6ef','#e4e8ef','#e5eaf1','#dce3ed','#e7ebf1','#e7edf5','#e0e7ef','#e8ecf3','#dce5ef','#e5ebf3']);
const timeTick=/^(?:\d{1,2}:\d{2}|\d{1,2}[\/.-]\d{1,2}|\d{4}-\d{2}-\d{2}|\d{1,2}[日일])$/;
const numTick=/^[−+\-]?\d+(?:\.\d+)?(?:\s*%)?$/;
const watched=new Set(); let pending=false;
function attr(e,k){return e.getAttribute(k)||'';}
function markChart(svg){if(!svg?.isConnected||svg.closest('.dp-status-score,.dp-uniform-dotted,.dp1096-exam-score'))return; const vb=svg.viewBox?.baseVal;if(!vb||vb.width<200||vb.height<55)return;
  if(!svg.querySelector('text')&&!svg.querySelector('line'))return;
  svg.classList.add('dp282-chart');
  for(const line of svg.querySelectorAll('line')){if(line.classList.contains('dp-cursor-line'))continue;const col=attr(line,'stroke').toLowerCase();const x1=Number(attr(line,'x1')),x2=Number(attr(line,'x2')),y1=Number(attr(line,'y1')),y2=Number(attr(line,'y2'));if(gridColors.has(col)&&Math.abs(y1-y2)<.5&&Math.abs(x2-x1)>vb.width*.40)line.classList.add('dp282-grid');}
  for(const p of svg.querySelectorAll('path,polyline')){const stroke=attr(p,'stroke').toLowerCase(),w=Number(attr(p,'stroke-width'));if(attr(p,'fill')==='none'&&stroke&&stroke!=='transparent'&&w>=1.5&&w<=3.5&&!p.closest('defs,clipPath,mask')&&!p.matches('[class*="cursor"],[class*="marker"],[stroke-dasharray]')&&!gridColors.has(stroke)){p.classList.add('dp282-trace');if((attr(p,'d')||attr(p,'points')).length>4000)p.classList.add('dp282-dense');}}
  for(const c of svg.querySelectorAll('circle')){const r=Number(attr(c,'r'));if(r>=2&&r<=3.5&&!c.matches('[class*="cursor"],[class*="marker"],[class*="hit"],[data-action],[tabindex],[role="button"],[opacity="0"]')&&!c.closest('defs,clipPath,mask')&&attr(c,'fill')!=='transparent'&&attr(c,'fill')!=='none')c.classList.add('dp282-point');}
  const ticks=[];for(const t of svg.querySelectorAll('text')){const value=t.textContent.trim(),y=Number(attr(t,'y')),x=Number(attr(t,'x'));if(!Number.isFinite(y)||!Number.isFinite(x))continue;const bottom=y>=vb.y+vb.height*.79;const left=x<=vb.x+vb.width*.19;
    if(bottom&&timeTick.test(value)){t.classList.add('dp282-tick');t.classList.remove('dp282-tick-suppressed');ticks.push(t);}else if(left&&numTick.test(value)&&attr(t,'text-anchor')==='end'){t.classList.add('dp282-tick');}
  }
  // Hide only colliding intermediate date/time labels; preserve endpoints and all actual plotted samples.
  if(ticks.length>2&&svg.getBoundingClientRect().width>0){const bands=new Map();for(const t of ticks){const y=Math.round(Number(attr(t,'y'))/3);if(!bands.has(y))bands.set(y,[]);bands.get(y).push(t);}for(const list of bands.values()){list.sort((a,b)=>Number(attr(a,'x'))-Number(attr(b,'x')));if(list.length<3)continue;try{const first=list[0].getBoundingClientRect(),last=list.at(-1).getBoundingClientRect();let right=first.right;for(const t of list.slice(1,-1)){const b=t.getBoundingClientRect();if(b.left<right+5||b.right>last.left-5)t.classList.add('dp282-tick-suppressed');else right=b.right;}}catch{}}}
}
function ring(el){const svg=el.querySelector(':scope > svg');if(!svg||svg.querySelectorAll('circle').length!==54)return;const center=el.querySelector(':scope > .stat-inner,:scope > .score-core,:scope > .dp-dot-meter-center,:scope > .dp1096-exam-score-value');if(!center)return;const w=Math.min(el.clientWidth,el.clientHeight);if(w<40)return;el.classList.add('dp282-score');const main=center.querySelector('strong,b'),unit=center.querySelector('small');if(main){const missing=!/^\d{1,3}$/.test(main.textContent.trim());const n=Math.round(w*(missing ? .23 : .33));main.style.setProperty('font-size',n+'px','important');main.style.setProperty('line-height','1','important');main.style.setProperty('font-weight','800','important');main.style.setProperty('margin','0','important');main.style.setProperty('letter-spacing','-.025em','important');}if(unit&&unit.textContent.trim()==='/100'){unit.style.setProperty('font-size',Math.max(9,Math.round(w*.10))+'px','important');unit.style.setProperty('line-height','1.1','important');unit.style.setProperty('margin','0','important');unit.style.setProperty('font-weight','650','important');}}
const ns='http://www.w3.org/2000/svg';
function moment(){const el=document.querySelector('#dp-story-panel.open .dp54-scorecircle');if(!el||el.closest('[hidden]'))return;const num=el.querySelector('#dp-health-score'),n=Number(num?.textContent);if(!num||!/^\d{1,3}$/.test(num.textContent.trim())||n<0||n>100)return;let svg=el.querySelector('.dp282-moment-dots');if(!svg){svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 114 114');svg.setAttribute('aria-hidden','true');svg.classList.add('dp282-moment-dots');for(let i=0;i<54;i++){const a=i*Math.PI*2/54-Math.PI/2,c=document.createElementNS(ns,'circle');c.setAttribute('cx',(57+48*Math.cos(a)).toFixed(2));c.setAttribute('cy',(57+48*Math.sin(a)).toFixed(2));c.setAttribute('r','2.25');c.setAttribute('fill',scoreScheme(n).color);svg.append(c);}el.prepend(svg);}const key=String(n);if(svg.dataset.value!==key){svg.dataset.value=key;[...svg.children].forEach((c,i)=>{c.setAttribute('fill',scoreScheme(n).color);c.setAttribute('opacity',i<Math.round(n*54/100)?'1':'.19');});}el.classList.add('dp282-moment-score');const w=Math.min(el.clientWidth,el.clientHeight);if(w>=40){num.style.setProperty('font-size',Math.round(w*.33)+'px','important');const unit=el.querySelector('small');if(unit)unit.style.setProperty('font-size',Math.max(9,Math.round(w*.10))+'px','important');}}
const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>schedule()):null;
// R46 Fix 6. Keep each caption bound to the local score, never to the
// selected pet's total, the first ring on the page, or translated words.
const gradeRing='.dp-uniform-dotted,.dp-dotted-meter.dp-status-score,.dp1096-exam-score,.dp1058-exam-dots';
const gradeLabels=[
 '.dp277-grade','.dp-observation-grade','.dp275-risk','.dp1071-exam-status','.dp1068-exam-risk',
 '.summary-ring-status','.dp932-model-status','.dp1068-detail-score-head > div > h2',
 '.dp215-risk-label','.dp1068-detail-risk','.dp1039-risk-chip','.dp916-pill','.dp903-grade','.dp901-score-tag','.dp1040-status','.dp920-risk',
 '.dp66-inline-risk>b','.dp66-period-risk>b','.dp66-grade-badge','.dp66-risk-label','.dp-heart-overall-verdict','.dp903-score-tag','.dp901-grade',
 '.dp-score-status','.dp905-milo-risk','.dp75-risk','.dp69-grade','.dp90-grade',
 '.dp90-status','.dp928-grade','#dp-health-label','.hm270 .hm-status',
 '.dp905-calendar-legend > span','.dp920-levels > span'
].join(',');
const colorByBand={normal:90,healthy:90,light:80,mild:80,low:80,medium:60,moderate:60,high:0,risk:0};
function bandScore(el){
 if(el)for(const cls of el.classList){
  const key=cls.replace(/^dp1040-tier-/,'');
  if(Object.hasOwnProperty.call(colorByBand,key))return colorByBand[key];
 }
 return null;
}
function ringScore(el){
 if(!el)return null;
 if(el.matches('.dp1096-exam-score'))return el.dataset.scoreState==='scored'?dpScoreValue(el.querySelector('strong')?.textContent):null;
 if(el.matches('.dp1058-exam-dots'))return dpScoreValue(el.dataset.dp1058Score);
 return dpScoreValue(el.dataset.dp46Raw??el.dataset.score);
}
function gradeScore(el){
 if(el.matches('.dp905-calendar-legend > span'))return bandScore(el.querySelector('i'));
 if(el.matches('.dp920-levels > span,.dp916-pill'))return bandScore(el);
 if(el.hasAttribute('data-dp1039-score'))return dpScoreValue(el.dataset.dp1039Score);
 if(el.hasAttribute('data-dp1040-score'))return dpScoreValue(el.dataset.dp1040Score);
 if(el.matches('.dp66-grade-badge,.dp66-period-risk>b,.dp66-inline-risk>b,.dp66-risk-label')){
  const grade=el.closest('[class*="dp66-risk-"]')?.className.match(/\bdp66-risk-([0-3])\b/);
  return grade?[90,80,60,0][+grade[1]]:null;
 }
 if(el.matches('.hm-status'))return dpScoreValue(el.closest('.hm270')?.dataset.hmScore);
 if(el.id==='dp-health-label')return dpScoreValue(document.getElementById('dp-health-score')?.textContent);
 if(el.matches('.dp215-risk-label')){
  const guide=el.closest('[data-risk]');
  if(guide)return guide.hasAttribute('data-score')?dpScoreValue(guide.dataset.score):colorByBand[guide.dataset.risk]??null;
 }
 const host=el.closest('.dp217-primary-score,.dp222-rail,.dp275-score-stack,.dp1071-exam-score-col,.dp1068-exam-score-wrap,.summary-ring-item,.dp928-wellness-metric,.dp1068-detail-score,.dp903-score-col,.dp1046-primary-stack,.dp-observation-scored');
 if(host)return ringScore(host.querySelector(gradeRing));
 // Older detail views can use a grade class or a local, isolated meter.
 const parent=el.parentElement;
 if(parent.hasAttribute('data-score'))return dpScoreValue(parent.dataset.score);
 const meters=parent.querySelectorAll(gradeRing);
 return meters.length===1?ringScore(meters[0]):bandScore(el);
}
function syncStatusColors(){
 for(const el of document.querySelectorAll(gradeLabels)){
  const n=gradeScore(el),{color,tone}=scoreScheme(n);
  if(el.dataset.dp46Grade!==tone)el.dataset.dp46Grade=tone;
  if(el.style.getPropertyValue('--dp46-grade')!==color)el.style.setProperty('--dp46-grade',color);
 }
}

function run(){pending=false;for(const e of watched){if(!e.isConnected){ro?.unobserve(e);watched.delete(e);}}for(const svg of document.querySelectorAll(chartSel)){markChart(svg);if(ro&&!watched.has(svg)){watched.add(svg);ro.observe(svg);}}for(const el of document.querySelectorAll(ringSel)){ring(el);if(ro&&!watched.has(el)){watched.add(el);ro.observe(el);}}moment();syncStatusColors();}
function schedule(){if(!pending){pending=true;requestAnimationFrame(run);}}
const prior=render;render=function(...args){const ret=prior.apply(this,args);schedule();return ret;};
new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||r.type==='childList'&&[...r.addedNodes].some(n=>n.nodeType===1&&!n.closest?.('.dp282-moment-dots'))||r.target.parentElement?.id==='dp-health-score'||r.target.id==='dp-health-score'||r.target.closest?.('.dp1096-exam-score-value')))schedule();}).observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['data-score','data-risk','data-score-state','data-dp1058-score','data-hm-score','data-dp46-raw','data-dp1039-score','data-dp1040-score']});
root.addEventListener('resize',schedule,{passive:true});root.DeepPetVisual282=Object.freeze({run,markChart,ring,moment});schedule();
})(window);
