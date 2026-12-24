(function(){'use strict';
const L=(a,b,c,d,j)=>({zht:a,zh:b,en:c,ko:d,ja:j})[state.lang]||c;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={hrv:'M2 12h4l3-6 4 12 3-6h6',heart:'M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 13-10 13Z',lung:'M12 3v9m-2-1C4 2 1 8 2 15c1 7 8 6 8-1m4-3c6-9 9-3 8 4-1 7-8 6-8-1',status:'M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 13-10 13ZM3 11h5l2-4 3 8 2-4h6'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
function dotRing(n){return `<svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:54},(_,i)=>{const a=i*Math.PI/27-Math.PI/2;return `<circle cx="${50+42*Math.cos(a)}" cy="${50+42*Math.sin(a)}" r="1.92" fill="${n!==null&&i<Math.round(n*.54)?'var(--accent)':'#e1e6ee'}"/>`}).join('')}</svg>`;}
function plainNumber(n){return n===null?'—':String(n);}
const metricMeta={hrv:{icon:'hrv',unit:'ms',color:'#8c72ff'},hr:{icon:'heart',unit:'bpm',color:'#ff6b6b'},rr:{icon:'lung',unit:'/min',color:'#48bfff'}};
function val(stage,id){return stage.querySelector('#'+id)?.textContent.trim()||'—';}
function numeric(s){return /^\d+(?:\.\d+)?$/.test(s)?Number(s):null;}
function text(el,s){if(el&&el.textContent!==s)el.textContent=s;}
function read(stage){const n=numeric(val(stage,'dp-health-score'));const metric=(id,allowZero=false)=>{const raw=val(stage,id),v=numeric(raw);return v!==null&&(allowZero?v>=0:v>0)?raw:'—';};return {n:n!==null&&n<=100?Math.round(n):null,hrv:metric('dp-hrv-value',true),hr:metric('dp-hr-live'),rr:metric('dp-rr-live')};}
function status(n){return window.DP47.grade(n);}
// Shared status palette and 54 non-overlapping dots, including the saved frame.
function color(n){return n===null?'#a8afb8':scoreScheme(n).color;}
// R59. Replay paired, timestamped windows only on the original LAFA example.
// No writes to the daily model, measurement store, or any other pet.
let playback=null;
function demoStage(stage){
 return stage?.isConnected && stage.closest('#dp-story-panel.open') &&
   stage.dataset.recordSource==='preloaded' && Number(state.dog)===0 &&
   !state.emptyPreview && !state.dpExternalPublic && dp273IsOwner(0) &&
   dp301LafaWalkthrough(0) && window.DP54Date?.active()===true &&
   dpPetId(0)==='DP-210001';
}
function stopReplay(){
 const old=playback;
 if(!old)return;
 playback=null;
 clearInterval(old.timer);
 old.clock.remove();
 if(old.stage.isConnected&&old.stage.closest('#dp-story-panel.open'))old.stage.querySelector('#dp54-exit')?.click();
}
function replayFrames(){
 const day=iso(localDate()),model=window.DeepPetMiloAdaptiveScores;
 if(!model?.usesFixture?.(day)||window.DP47?.health?.(0,day)?.source!=='synthetic')return [];
 const frames=[];
 for(const r of model.dayRows(day)){
  if(r.source!=='synthetic-waveform-lafa'||r.day!==day||typeof r.ts!=='string'||!r.ts.startsWith(day+'T'))continue;
  const minute=r.ts.slice(11,16);
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(minute))continue;
  for(const run of r.jointRuns||[]){
   if(run.ts!==r.ts||!(run.seconds>0)||!Number.isFinite(run.hr)||run.hr<=0||!Number.isFinite(run.rr)||run.rr<=0)continue;
   const offset=run.validOffsets?.[0];
   if(!Number.isInteger(offset)||offset<0||offset>59)continue;
   frames.push({hr:run.hr.toFixed(1),rr:run.rr.toFixed(1),at:minute+':'+String(offset).padStart(2,'0')});
  }
 }
 return frames;
}
function watchReplay(stage){
 if(playback && (playback.stage!==stage||!demoStage(stage)))stopReplay();
 if(!stage||!demoStage(stage))return;
 if(!playback){
  const frames=replayFrames();
  if(frames.length<2)return;
  const clock=document.createElement('time');
  clock.className='hm-replay-time';clock.dataset.userText='true';
  clock.style.cssText='display:block;text-align:center;color:#435979;font-size:12px;line-height:1.35;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap';
  stage.querySelector('.hm-metrics').after(clock);
  playback={stage,frames,clock,index:0,day:iso(localDate()),timer:0};
 }
 const job=playback;
 if(!job.timer&&!document.hidden)job.timer=setInterval(()=>{
  if(playback!==job)return;
  if(!demoStage(stage)||iso(localDate())!==job.day){stopReplay();return;}
  if(document.hidden||stage.hasAttribute('data-hm-saving'))return;
  job.index=(job.index+1)%job.frames.length;
  sync(stage);
 },1250);
}
function pauseReplay(){if(playback){clearInterval(playback.timer);playback.timer=0;}}
document.addEventListener('visibilitychange',()=>document.hidden?pauseReplay():queue());
window.addEventListener('pagehide',pauseReplay);
window.addEventListener('pageshow',queue);
function sync(stage){const d=read(stage);
 if(playback?.stage===stage){
  const {clock,frames,index}=playback,frame=frames[index];
  d.hr=frame.hr;d.rr=frame.rr;
  if(clock.dateTime!==frame.at){clock.dateTime=frame.at;
  text(clock,L('心率與呼吸示意回放','心率与呼吸示意回放','Sample replay','심박수와 호흡 예시','心拍・呼吸のサンプル再生')+' · '+frame.at);}
 }
 const n=String(d.n);if(stage.dataset.hmScore!==n){stage.dataset.hmScore=n;stage.style.setProperty('--accent',color(d.n));stage.querySelector('.hm-ring').innerHTML=dotRing(d.n);stage.querySelector('.hm-number').textContent=plainNumber(d.n);}text(stage.querySelector('.hm-status span'),status(d.n));for(const k of ['hrv','hr','rr'])text(stage.querySelector('[data-hm-value="'+k+'"]'),d[k]);}
function labels(){return ['HRV',L('心率','心率','Heart Rate','심박수','心拍数'),L('呼吸','呼吸','Breathing','호흡','呼吸')];}
function cards(){return ['hrv','hr','rr'].map((k,i)=>`<div class="hm-metric" data-kind="${k}"><div class="hm-label">${ico(metricMeta[k].icon)}<span>${e(labels()[i])}</span></div><div class="hm-value"><strong data-hm-value="${k}">—</strong><small>${metricMeta[k].unit}</small></div></div>`).join('');}
function make(stage){if(stage.dataset.hmReady)return;stage.dataset.hmReady='1';stage.classList.add('hm270');for(const legacy of stage.querySelectorAll(':scope > .dp54-top,:scope > .dp54-lower,:scope > .dp54-vignette,:scope > .dp54-stars'))legacy.style.setProperty('display','none','important');const panel=stage.closest('#dp-story-panel');const head=document.createElement('header');head.className='hm-head';head.innerHTML=`<button class="hm-back" aria-label="${L('返回','返回','Back','뒤로','戻る')}"><svg class="hm-back-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><strong>${L('心動時刻','心动时刻','Heart Moment','하트 모먼트','心拍の瞬間')}</strong><button class="hm-more" aria-label="${L('更多','更多','More','더보기','もっと見る')}" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button>`;stage.append(head);const overlay=document.createElement('div');overlay.className='hm-overlay';overlay.innerHTML=`<div class="hm-score"><div class="hm-gauge"><div class="hm-ring"></div><div class="hm-score-text"><div class="hm-number"></div><small>/100</small></div></div><div class="hm-divider"></div><div class="hm-status">${ico('status')}<span></span></div></div><div class="hm-metrics">${cards()}</div>`;stage.append(overlay);
const menu=document.createElement('div');menu.className='hm-menu';menu.hidden=true;menu.innerHTML=`<button data-hm="save">${L('下載圖片','下载图片','Download image','이미지 저장','画像を保存')}</button>`;stage.append(menu);const more=head.querySelector('.hm-more');const close=()=>{menu.hidden=true;more.setAttribute('aria-expanded','false');};more.onclick=()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden));};head.querySelector('.hm-back').onclick=()=>stage.querySelector('#dp54-exit')?.click();menu.onclick=async ev=>{const a=ev.target.closest('button')?.dataset.hm;if(!a)return;close();if(state.dpExternalPublic||!dp273IsOwner(Number(state.dog)))return;if(a!=='save'||stage.hasAttribute('data-hm-saving'))return;
 // Freeze this exact visible pair until the PNG has been encoded.
 stage.setAttribute('data-hm-saving','');
 try{await save(stage);}catch(err){
  if(stage.isConnected&&err?.name!=='AbortError'){
   console.error(err);alert(L('圖片儲存失敗','图片保存失败','Could not save image','이미지 저장 실패','画像を保存できませんでした'));
  }
 }finally{stage.removeAttribute('data-hm-saving');}};stage.addEventListener('click',ev=>{if(!menu.hidden&&!menu.contains(ev.target)&&!more.contains(ev.target))close();});sync(stage);}
// Capture the actual portrait + actual metric contents, using the same layout proportions. PNG snapshot.
async function save(stage){if(!stage.isConnected||state.dpExternalPublic||!dp273IsOwner(Number(state.dog)))throw Error('Unavailable');const petId=dpPetId(Number(state.dog)),clock=stage.querySelector('.hm-replay-time');
 if(clock&&!demoStage(stage))return;
 const W=stage.clientWidth,H=stage.clientHeight,c=document.createElement('canvas');c.width=W*3;c.height=H*3;const x=c.getContext('2d');x.scale(3,3);const img=stage.querySelector('#dp54-photo');x.fillStyle='#fff';x.fillRect(0,0,W,H);if(!img?.naturalWidth)throw Error('Image not ready');if(img?.naturalWidth){const a=stage.getBoundingClientRect(),b=img.getBoundingClientRect(),z=Math.min(b.width/img.naturalWidth,b.height/img.naturalHeight);const frame=img.closest('.dp60-frame')?.getBoundingClientRect();
 x.save();
 if(frame){x.beginPath();x.rect(frame.left-a.left,frame.top-a.top,frame.width,frame.height);x.clip();}
 x.drawImage(img,b.x-a.x+(b.width-img.naturalWidth*z)/2,b.y-a.y+(b.height-img.naturalHeight*z)/2,img.naturalWidth*z,img.naturalHeight*z);x.restore();}const rect=el=>{const r=el.getBoundingClientRect(),a=stage.getBoundingClientRect();return {x:r.x-a.x,y:r.y-a.y,w:r.width,h:r.height}};const box=(r,rad,fill)=>{x.beginPath();x.roundRect(r.x,r.y,r.w,r.h,rad);x.fillStyle=fill;x.fill();};const txt=(s,a,b,size,w=500,col='#fff',align='center')=>{x.fillStyle=col;x.font=`${w} ${size}px Arial, sans-serif`;x.textAlign=align;x.textBaseline='middle';x.fillText(s,a,b,Math.max(1,W-24));};const drawIcon=(key,cx,cy,size,col='#fff')=>{x.save();x.translate(cx-size/2,cy-size/2);x.scale(size/24,size/24);x.strokeStyle=col;x.lineWidth=1.55;x.lineCap='round';x.lineJoin='round';x.stroke(new Path2D(icons[key]));x.restore();};const shown=numeric(stage.dataset.hmScore||''),d={n:shown!==null&&shown<=100?shown:null,...Object.fromEntries(['hrv','hr','rr'].map(k=>[k,stage.querySelector('[data-hm-value="'+k+'"]')?.textContent||'—']))},r=rect(stage.querySelector('.hm-score')),g=rect(stage.querySelector('.hm-gauge')),st=rect(stage.querySelector('.hm-status'));box(r,26,getComputedStyle(stage.querySelector('.hm-score')).backgroundColor);box(st,24,getComputedStyle(stage.querySelector('.hm-status')).backgroundColor);const divider=rect(stage.querySelector('.hm-divider'));x.fillStyle='#ffffff60';x.fillRect(divider.x,divider.y,divider.w,divider.h);const cx=g.x+g.w/2,cy=g.y+g.h/2,rad=g.w*.42;for(let i=0;i<54;i++){const a=i*Math.PI/27-Math.PI/2;x.beginPath();x.arc(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,g.w*.0192,0,Math.PI*2);x.fillStyle=d.n!==null&&i<Math.round(d.n*.54)?color(d.n):'#e1e6ee';x.fill();}const paintText=(el)=>{const a=rect(el),style=getComputedStyle(el);if(!a.w||!a.h)return;x.fillStyle=style.color;x.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;x.textAlign='center';x.textBaseline='middle';x.fillText(el.textContent,a.x+a.w/2,a.y+a.h/2,a.w+2);};const paintIcon=(el,key)=>{const a=rect(el);drawIcon(key,a.x+a.w/2,a.y+a.h/2,Math.min(a.w,a.h),getComputedStyle(el).color);};paintText(stage.querySelector('.hm-number'));paintText(stage.querySelector('.hm-score-text small'));paintIcon(stage.querySelector('.hm-status svg'),'status');paintText(stage.querySelector('.hm-status span'));for(const el of stage.querySelectorAll('.hm-metric')){const a=rect(el),meta=metricMeta[el.dataset.kind];box(a,17,getComputedStyle(el).backgroundColor);paintIcon(el.querySelector('.hm-label svg'),meta.icon);paintText(el.querySelector('.hm-label span'));paintText(el.querySelector('.hm-value strong'));paintText(el.querySelector('.hm-value small'));}paintText(stage.querySelector('.hm-head strong'));const note=stage.querySelector('.hm-overlay .dp370-heart-note');if(note)paintText(note);if(clock)paintText(clock);
 const blob=await new Promise(res=>c.toBlob(res,'image/png'));if(!stage.isConnected||!stage.closest('#dp-story-panel.open')||state.dpExternalPublic||!dp273IsOwner(Number(state.dog))||dpPetId(Number(state.dog))!==petId||(clock&&!demoStage(stage)))return;
 if(!blob)throw Error('Image unavailable');const file=new File([blob],'DeepPet_Heart_Moment.png',{type:'image/png'});if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function home(){if(state.tab!=='home'||state.detail||state.emptyPreview)return;const hero=document.querySelector('#app .home-hero-poster:not(.blank-home-hero)');if(!hero)return;hero.classList.add('dp270-home');const d=currentDog();const meta=hero.querySelector('.hero-meta');if(meta&&Number(d.weight)>0&&!/\bkg\b/i.test(meta.textContent))meta.append(document.createTextNode(` · ${d.weight} kg`));if(window.DeepPetPresentation298?.syncBattery){window.DeepPetPresentation298.syncBattery();return;}const existing=hero.querySelector('.dp1035-battery-top');let b=hero.querySelector('.hm-home-battery');if(existing){if(b)b.remove();return;}if(!b){b=document.createElement('span');b.className='hm-home-battery';hero.append(b);}if(window.DeepPetWalkthrough274?.isBuiltIn()){if(Number(state.dog)!==0){b.remove();return;}text(b,'4G · 87%');return;}const actual=window.DeepPetBatterySDK?.current?.();const v=actual?.percent;const label=Number.isInteger(v)&&v>=0&&v<=100?`${v}%`:state.connected?L('電量 —','电量 —','Battery —','배터리 —','バッテリー —'):L('未配對','未配对','Not paired','미연결','未接続');text(b,label);}
let queued=false;function run(){queued=false;try{home();const stage=document.querySelector('#dp-story-panel.open #dp54-stage');if(playback?.stage!==stage)stopReplay();if(stage){if(state.dpExternalPublic||!dp273IsOwner(Number(state.dog))){stage.querySelector('#dp54-exit')?.click();return;}make(stage);watchReplay(stage);sync(stage);}}catch(err){console.warn('Heart layout',err);}}function queue(){if(!queued){queued=true;requestAnimationFrame(run);}}const observer=new MutationObserver(queue);observer.observe(document.body,{subtree:true,childList:true,characterData:true});queue();
})();
