/* Presentation only: the same sleep summary grid for Day / 7 / 30 days. */
(function(){'use strict';
 const prev=render;
 function align(){
  if(state.tab!=='deep'||state.detail||Number(state.deepType)!==1)return;
  const root=document.querySelector('#app .dp-owner-deep');
  const card=root?.querySelector('.dp-owner-sleep,.dp905-sleep-summary');
  const head=card?.querySelector('.dp-owner-status-heading,.dp905-sleep-head');
  if(!head)return;
  const title=[...head.children].find(x=>x.querySelector('h2'));
  if(!title)return;
  let rail=[...head.children].find(x=>x.classList.contains('dp217-primary-score'));
  const ring=[...head.children].find(x=>x.matches('.dp-status-score'));
  // The old period template can emit both an em dash and the actual N/A ring.
  // Keep the real ring, never synthesize a measurement or change its score.
  if(ring&&ring!==rail&&(!rail||rail.matches('.dp903-no-score,.dp90-unavailable')||!rail.querySelector('.dp-status-score'))){
   if(rail)rail.remove();rail=ring;
  }
  if(!rail)rail=[...head.children].find(x=>x!==title&&x.matches('.dp1042-score-stack,.dp1054-sleep-meter,.dp903-no-score,.dp90-unavailable,.dp-status-score'));
  if(!rail)return;
  head.classList.add('dp217-primary','dp222-main-head','dp235-sleep-head');title.classList.add('dp217-title');rail.classList.add('dp217-primary-score');
  // Coverage text is real evidence; move below the header, not out of the view.
  const other=[...head.children].filter(x=>x!==title&&x!==rail);
  const guide=card.querySelector('.dp222-summary-body');let anchor=guide||head;
  for(const node of other){
   if(node.matches('.dp903-no-score,.dp90-unavailable')&&rail.matches('.dp-status-score')){node.remove();continue;}
   node.classList.add('dp235-sleep-context');anchor.after(node);anchor=node;
  }
  for(const n of [...title.querySelectorAll(':scope > .dp-observation-note')]){n.classList.add('dp235-sleep-context');anchor.after(n);anchor=n;}
  card.classList.add('dp235-sleep-card');
 }
 render=function(...args){const ret=prev.apply(this,args);align();return ret;};
})();
