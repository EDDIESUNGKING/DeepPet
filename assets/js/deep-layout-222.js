/* V10.222: presentation only. Existing guidance, score and navigation nodes are moved, not recomputed. */
(function(){'use strict';
const q=(e,s)=>e?.querySelector(s), a=(e,s)=>Array.from(e?.querySelectorAll(s)||[]);

const glyph={heart:'M12 20S3 15 3 8.5C3 3 9 2 12 7c3-5 9-4 9 1.5C21 15 12 20 12 20Z',breath:'M12 3v9m-2-3C6 5 3 10 3 16c0 5 7 4 7 0V9m4 0c4-4 7 1 7 7 0 5-7 4-7 0V9',hrv:'M2 13h4l3-8 4 15 3-10 2 3h4',stable:'M2 12h5l2-5 4 10 3-5h6',energy:'M13 2 3 14h8l-1 8 11-13h-8z',recovery:'M20 8A9 9 0 0 0 4 7L2 10m0-7v7h7m-5 6a9 9 0 0 0 16 1l2-3m0 7v-7h-7',calm:'M12 16C3 16 2 6 7 5c2 0 4 3 5 6 1-3 3-6 5-6 5 1 4 11-5 11Zm0 0c-4 5-10 4-10-1m10 1c4 5 10 4 10-1'};
function el(tag,cl,text){let n=document.createElement(tag);n.className=cl;if(text)n.textContent=text;return n;}
function desc(key){
 const W=window.DeepPetSleep49.words;
 if(key==='sleep')return W('看看牠休息了多久，睡得安不安穩。','看看它休息了多久，睡得安不安稳。','How long and how peacefully your pet rested.','どれくらい長く、落ち着いて休めたかが分かります。','얼마나 오래 편안히 쉬었는지 살펴보세요.');
 const lines={
  heart:['心跳快慢有明顯變化嗎？','心跳快慢有明显变化吗？','Did the heart rate change much?','心拍数に大きな変化はありましたか？','심박수가 크게 달라졌나요?'],
  breath:['呼吸有沒有忽快忽慢？','呼吸有没有忽快忽慢？','Was breathing steady?','呼吸は安定していましたか？','호흡이 일정했나요?'],
  hrv:['休息時，每兩下心跳的間隔變化有多大？','休息时，每两下心跳的间隔变化有多大？','How much did the time between beats vary at rest?','休息時、拍と拍の間隔はどれくらい変わった？','쉴 때 박동 간격이 얼마나 달라졌나요?'],
  stable:['心跳間隔是逐漸變化，還是常突然變快、變慢？','心跳间隔是逐渐变化，还是经常突然变快、变慢？','Did the gaps between beats change smoothly or suddenly?','拍の間隔はなめらかに変わった？ 急に変わった？','박동 간격이 서서히 변했나요, 갑자기 변했나요?'],
  energy:['這一天活動時有精神嗎？','这一天活动时有精神吗？','How active was your pet?','元気に動いていましたか？','활발하게 움직였나요?'],
  recovery:['活動後，心跳和呼吸有慢下來嗎？','活动后，心跳和呼吸有慢下来吗？','Did heart rate and breathing slow after activity?','運動後、心拍と呼吸は落ち着きましたか？','활동 후 심박과 호흡이 느려졌나요?'],
  calm:['休息時，心跳和呼吸安穩嗎？','休息时，心跳和呼吸平稳吗？','Were heart rate and breathing steady at rest?','休んでいるときの心拍と呼吸は穏やか？','쉴 때 심박과 호흡이 안정적이었나요?']
 };
 return lines[key]?W(...lines[key]):'';}
function subtitle(host,key){if(q(host,'.dp222-caption'))return;let old=q(host,':scope > .dp217-energy-caption');if(old){old.classList.add('dp222-caption');return;}let h=q(host,'h2,h3');if(h)h.after(el('p','dp222-caption',desc(key)));}
function icon(key){let n=el('span','dp222-icon');n.setAttribute('aria-hidden','true');n.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[key]||glyph.stable}"/></svg>`;return n;}
function run(){const main=q(document,'#app .app-main');if(!main||state.tab!=='deep')return;
 // Do not expose proprietary calculation block in deep views; keep original explanations and data.
 for(let x of a(main,'.dp215-method'))x.remove();
 if(state.detail)return;
 const root=q(main,'.dp-owner-deep');if(!root)return;root.classList.add('dp222-layout');root.dataset.dp222Theme=['cardio','sleep','energy'][Number(state.deepType)]||'energy';
 const key='sleep';
 if(Number(state.deepType)===1)for(let head of a(root,'.dp217-primary')){const title=q(head,'.dp217-title'),score=q(head,'.dp217-primary-score');if(!title||!score)continue;head.classList.add('dp222-main-head');subtitle(title,key);
 const guide=q(head.parentElement,`:scope > [data-dp215-metric="${key}"]`);if(guide){const risk=q(guide,'.dp215-risk-label');if(risk){for(const old of a(title,'.dp222-main-risk'))old.remove();const wrap=el('div','dp222-main-risk');wrap.dataset.risk=guide.dataset.risk;wrap.dataset.urgency=guide.dataset.urgency;wrap.append(risk);title.append(wrap);}guide.classList.add('dp222-summary-body');}
 }
 const cards=a(root,'.dp903-metric-card,.dp901-metric-card');


 for(const card of cards){const isEnergy=card.classList.contains('dp901-metric-card'),key=isEnergy?card.dataset.dp51Energy:card.dataset.dp903Metric;const left=q(card,'.dp903-metric-left,.dp901-card-copy'),rail=q(card,'.dp903-score-col,.dp901-score-col');if(!left||!rail||!key)continue;const g=q(card,'.dp215-guidance');card.classList.add('dp222-child');let head=isEnergy?q(card,'.dp901-card-head'):null;if(!head){head=el('div','dp222-child-head');card.prepend(head);head.append(left,rail);}head.classList.add('dp222-child-head');left.classList.add('dp222-copy');rail.classList.add('dp222-rail');subtitle(left,key);if(!q(head,'.dp222-icon'))head.prepend(icon(key));if(g)head.after(g);
 }
}
const prev=render;render=function(...args){const ret=prev.apply(this,args);try{run();window.DeepPetUX1140?.tips?.();window.DeepPetBuildVersion=(window.DeepPetReleaseVersion||'10.281');a(document,'#app .app-build-version').forEach(e=>e.textContent=('DeepPet Version '+(window.DeepPetReleaseVersion||'10.281')));}catch(e){console.error('V10.222 layout',e);}return ret;};if(!window.__dpBooting)render(false);
})();
