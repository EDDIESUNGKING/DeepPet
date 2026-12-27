/* DeepPet R61 · two independent 20 Hz plots. Display path only.
   A real one-second frame is never reconstructed from a rate or a gallery trace.
   Factory integration uses DeepPetSDK20Hz.createSession with the stable pet ID
   from dpPetId(), deviceId from the paired radio session, and local UTC offset
   in minutes. Pass decoded, quality-checked heartWave, breathWave, motionWave
   (20 values each), startEpochMs, date, startLocalSecond and connection state
   to pushSecond. Rate labels require verified SDK metrics. No transport here. */
(function(root){
 'use strict';
 const HZ=20, STEP=1000/HZ, SECONDS=6, COUNT=HZ*SECONDS, tau=2*Math.PI;
 const frames=new WeakMap();
 const word=(...s)=>dp42Words(...s);
 const title=k=>k==='breath'?word('呼吸波形','呼吸波形','Breathing waveform','呼吸波形','호흡 파형'):word('心跳波形','心跳波形','Heartbeat waveform','心拍波形','심박 파형');
 const span=()=>word('6 秒','6 秒','6 s','6 秒','6초')+' · 20 Hz';
 const demoLabel=()=>word('波形示意','波形示意','Illustration','参考イメージ','예시 그래프');
 const waiting=()=>word('等待項圈訊號','等待项圈信号','Waiting for signal','信号待ち','신호 대기');
 function panel(k,real){
  const h=k==='heart',unit=h?'bpm':word('次/分','次/分','/min','回/分','회/분');
  return `<header><b>${title(k)}</b><span class="stream-live-pill"><strong ${real?'data-wave-reading':h?'data-live-hr':'data-live-rr'}>—</strong> ${unit}</span></header>
    <div class="dp61-plot"><canvas role="img" class="stream-canvas" ${real?'data-radio-wave':'data-stream'}="${k}" aria-label="${title(k)} · ${span()}"></canvas>
    <footer><span>${span()}</span><span data-wave-source>${real?waiting():demoLabel()}</span></footer></div>`;
 }
 // The gallery is illustrative. Fix each point to its own 50 ms time so later
 // refreshes never change the morphology or phase of a point already drawn.
 const pulse=(x,w)=>Math.exp(-.5*(x/w)**2);
 function demoValue(k,t,rate,seed){
  const heart=k==='heart',freq=heart?1.05:.72,delta=heart?3:2;
  // Integrate the same changing rate as the pill, instead of rate(t)*t.
  const cycle=rate*t/60-delta*Math.cos(t*freq+seed)/(60*freq)+seed*.19;
  const p=cycle-Math.floor(cycle);
  if(!heart){
   const u=p-.48;
   const swell=pulse(u,u<0 ? .109 : .093);
   return Math.max(0,.035+(.66+.12*Math.sin(t*.75+seed))*swell+
    .18*pulse(u,.239)+.042*Math.sin(t*4.7+seed)+.027*Math.sin(8.3*t));
  }
  // The reference shows bursts of small collar vibrations between stronger peaks.
  const envelope=.24+.39*pulse(p-.35,.21)+.20*pulse(p-.67,.15);
  const carrier=tau*(4.62*t+.16*Math.sin(t*2.65+seed))+.65*Math.sin(t*7.2);
  const detail=.50+.40*Math.sin(carrier)+.10*Math.sin(tau*7.26*t+seed);
  const burst=.78+.20*Math.sin(3.62*t+seed);
  return Math.max(0,.037+.047*Math.cos(t*4.9+seed)+
   envelope*detail*burst+.31*pulse(p-.31,.058)+.115*pulse(p-.76,.063)+.03*Math.cos(t*12.8));
 }
 function draw(canvas,kind,tick,points,isDemo){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(3,root.devicePixelRatio||1),W=Math.round(w*dpr),H=Math.round(h*dpr);
  const prev=frames.get(canvas);
  if(prev?.tick===tick&&W===canvas.width&&H===canvas.height)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  frames.set(canvas,{tick});
  ctx.setTransform(W/w,0,0,H/h,0,0);ctx.clearRect(0,0,w,h);
  ctx.lineWidth=1;ctx.strokeStyle='#d4deea';ctx.setLineDash([4,4]);
  ctx.beginPath();
  for(const line of [.16,.50,.84]){ctx.moveTo(0,h*line);ctx.lineTo(w,h*line);}
  ctx.stroke();ctx.setLineDash([]);
  const actual=points.filter(Number.isFinite);
  if(actual.length<2)return;
  // Same gain over the complete visible window, no per-beat normalisation.
  const lo=isDemo?0:Math.min(...actual),hi=isDemo?1:Math.max(...actual);
  if(hi-lo<1e-6||!Number.isFinite(hi-lo))return;
  const x=i=>w*i/(COUNT-1), y=v=>h*(.84-.61*(v-lo)/(hi-lo));
  ctx.beginPath();ctx.lineWidth=1.65;ctx.strokeStyle=kind==='heart'?'#da4368':'#216fcd';
  ctx.lineCap='round';ctx.lineJoin='round';
  const slope=(a,b)=>a*b>0?2*a*b/(a+b):0;
  let above=false;
  for(let i=0;i<COUNT;i++){
   const v=points[i];
   if(!Number.isFinite(v)){above=false;continue;}
   if(!above)ctx.moveTo(x(i),y(v));
   else if(!isDemo)ctx.lineTo(x(i),y(v)); // no spline, no new samples on the sensor path
   else{
    // Shape-preserving slopes, with a horizontal tangent only at actual extrema.
    const a=points[i-1],d=v-a,dx=w/(COUNT-1)/3;
    const left=i>1?slope(a-points[i-2],d):d,right=i<COUNT-1?slope(d,points[i+1]-v):d;
    ctx.bezierCurveTo(x(i-1)+dx,y(a+left/3),x(i)-dx,y(v-right/3),x(i),y(v));
   }
   above=true;
  }
  ctx.stroke();
 }
 function demo(canvas,k,elapsed,pet){
  if(!/^DP-VIRTUAL-4G-\d{3}$/.test(state.connectedId||'')||!state.connected||state.dpExternalPublic||
     root.DeepPetPresentationMode299?.eligible?.()!==true)return;
  const rate=pet[k==='heart'?'hr':'rr'],tick=Math.floor(elapsed*HZ);
  if(!Number.isFinite(rate)||rate<=0)return;
  if(frames.get(canvas)?.tick===tick)return;
  const data=Array.from({length:COUNT},(_,i)=>demoValue(k,(tick-COUNT+1+i)/HZ,rate,state.dog+1));
  draw(canvas,k,tick,data,true);
 }
 // Retain six seconds plus the one second currently scrolling in. No raw storage.
 let queue=[],owner=null;
 function active(){
  const i=state.dog,d=state.connectedId,session=root.DeepPetLiveRadioSession;
  if(state.dpExternalPublic||state.emptyPreview||!dp273IsOwner(i)||state.deviceType!=='4g'||
     !session?.bound?.(i,d)||!session.matches(i,d)||root.DeepPetPrivacy375?.restricted?.())return null;
  const uid=dpPetId(i);
  return uid?{uid,device:d,epoch:state.dpPetEpoch,day:iso(localDate())}:null;
 }
 function same(a,b){return !!a&&!!b&&a.uid===b.uid&&a.device===b.device&&a.day===b.day&&a.epoch===b.epoch;}
 function clear(){queue=[];owner=null;}
 function end(uid,device){if(owner&&owner.uid===String(uid)&&owner.device===device)clear();}
 function validFrame(f,device,who){
  const elapsed=Date.now()-f.startEpochMs;
  return who&&device===who.device&&String(f.petId)===who.uid&&f.date===who.day&&
   f.connected===true&&f.qualityVerified===true&&elapsed>=0&&elapsed<=2500&&
   root.DeepPetSecondStream1045.signalPresent(f.heartWave)&&root.DeepPetSecondStream1045.signalPresent(f.breathWave)&&
   Number.isInteger(f.startEpochMs)&&f.startEpochMs%1000===0&&
   [f.heartWave,f.breathWave,f.motionWave].every(a=>Array.isArray(a)&&a.length===HZ&&Array.from(a).every(Number.isFinite));
 }
 function receive(f,profile,live){
  const who=active();
  if(!same(who,owner))clear();
  if(!who||String(f.petId)!==who.uid||live&&String(live.petId)!==who.uid)return;
  const device=f.deviceId??profile.deviceId;
  if(device!==who.device||(profile.deviceId!=null&&profile.deviceId!==device))return;
  if(!live||!validFrame(f,device,who)||!live.signalSettled||live.at!==f.startEpochMs){clear();return;}
  const prev=queue.at(-1);
  if(prev&&prev.at>=live.at)return;
  if(prev&&prev.at+1000!==live.at)clear();
  owner=who;
  queue.push({at:live.at,heart:f.heartWave.slice(),breath:f.breathWave.slice(),metrics:{heart:live.metrics?.heart,breath:live.metrics?.breath}});
  if(queue.length>SECONDS+1)queue.shift();
 }
 function mount(section,k){
  const canvas=section.querySelector('[data-radio-wave]'),reading=section.querySelector('[data-wave-reading]'),
   source=section.querySelector('[data-wave-source]'),identity=active();
  if(!canvas||!identity)return;
  let prior=null;
  function paint(){
   if(!section.isConnected)return;
   const now=Date.now(),tick=Math.floor(now/STEP)-HZ;
   if(tick!==prior){
    prior=tick;
    const stillHere=same(active(),identity);
    if(!stillHere||!same(identity,owner)||!queue.length||now-queue.at(-1).at>2500||now<queue.at(-1).at) {
     if(same(identity,owner))clear();
     if(reading.textContent!=='—')reading.textContent='—';
     if(source.textContent!==waiting())source.textContent=waiting();
     draw(canvas,k,'empty',[],false);
     if(!stillHere)return;
    }else{
     const a=Array(COUNT).fill(null);
     for(const f of queue){
      const start=f.at/STEP-tick+COUNT-1;
      for(let j=0;j<HZ;j++)if(start+j>=0&&start+j<COUNT)a[start+j]=f[k][j];
     }
     const rate=queue.at(-1).metrics?.[k];
     const label=Number.isFinite(rate)&&rate>0?String(Math.round(rate*10)/10):'—';
     if(reading.textContent!==label)reading.textContent=label;
     const mode=word('項圈訊號','项圈信号','Collar signal','首輪の信号','목걸이 신호');
     if(source.textContent!==mode)source.textContent=mode;
     draw(canvas,k,tick,a,false);
    }
   }
   requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
 }
 root.DeepPetWaveView61=Object.freeze({title,span,panel,demo,active,mount,receive,clear,end});
})(window);

