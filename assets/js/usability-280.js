/* V10.282: capture browsing state before the gallery's capture handler consumes the click. */
(function(root){'use strict';
const views=new Map(),positions=new Map();let pending=null;
const main=()=>document.querySelector('#app #main-scroll');
const key=()=>state.emptyPreview?'blank':String(dpPetId(state.dog));
const viewKey=()=>[key(),state.tab,state.detail||'',state.tab==='deep'?state.deepType:'',state.tab==='deep'?state.range:'',state.tab==='deep'?(state.deepSelectedDate||''):''].join('|');
function put(map,k,v){map.delete(k);map.set(k,v);if(map.size>200)map.delete(map.keys().next().value);}
function ready(){const a=main();return a&&!a.querySelector('.dp-gallery-loading,.dp258-pending,.dp-lazy-detail-status,.dp-summary-updating')&&a.scrollHeight>0;}
function save(){const a=main();if(ready()&&!state.dpExternalPublic)put(positions,viewKey(),a.scrollTop);}
function restore(){if(!pending||!ready()||pending.key!==viewKey())return;const a=main();const target=pending; a.scrollTop=Math.min(target.pos,Math.max(0,a.scrollHeight-a.clientHeight));pending=null;}
function request(){pending={key:viewKey(),pos:positions.get(viewKey())||0};}
const activate=dpActivatePet;dpActivatePet=function(index){if(index===state.dog&&!state.emptyPreview)return activate.apply(this,arguments);const oldKey=key(),a=main();save();if(!state.emptyPreview&&!state.dpExternalPublic&&state.tab==='deep'&&!state.detail)put(views,oldKey,{type:state.deepType,range:state.range,date:state.deepSelectedDate});const result=activate.apply(this,arguments);if(result){if(state.tab==='deep'&&!state.detail){const v=views.get(key());if(v){state.deepType=v.type;state.range=v.range;const today=iso(localDate());if(/^\d{4}-\d{2}-\d{2}$/.test(v.date||'')&&v.date<=today&&v.date>=iso(dateAdd(localDate(),-29)))state.deepSelectedDate=v.date;}}if(state.tab==='home'||state.tab==='deep')request();}return result;};
const entry=/^(summary-category|deep-detail|deep-drill|dp90-wave-open|health-detail|today-open|today-more-open|dp921-open-latest|dp921-list|dp1059-alert-open)$/;
const back=/^(health-back|dp90-wave-back|dp905-detail-back|today-more-back|deep-back|dp921-back)$/;
root.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-action]');if(!b||state.dpExternalPublic)return;const action=b.dataset.action;if(entry.test(action)&&!state.modal)save();if(back.test(action)){const before=viewKey();queueMicrotask(()=>{if(viewKey()!==before){request();restore();}});}},true);
const old=render;render=function(...args){const out=old.apply(this,args);if(!state.dpExternalPublic){restore();requestAnimationFrame(restore);}return out;};
root.DeepPetUsability280=Object.freeze({version:'10.282',restore,scrollFor:id=>positions.get([String(id),'home','','','',''].join('|'))??null});
})(window);
