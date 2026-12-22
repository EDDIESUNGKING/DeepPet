/* DeepPet R44 • examination intake feedback, independent of extraction and scoring.
   The current step and per-attachment markers mirror the editor's own DOM states.
   The time is elapsed, never a countdown or a predicted completion percentage. */
(function () {
 'use strict';
 if (window.DeepPetFeedback44) return;
 const copy={
  zht:['選擇檔案','辨識','核對','已用時間','第 @ 頁，共 # 頁','體檢報告步驟'],
  zh:['选择文件','识别','核对','已用时间','第 @ 页，共 # 页','体检报告步骤'],
  en:['Files','Read','Review','Elapsed','Page @ of #','Report steps'],
  ja:['ファイル','読取','確認','経過時間','@ / # ページ','検査報告書の手順'],
  ko:['파일','인식','확인','경과 시간','@ / #쪽','검사 보고서 단계']
 };
 const words=()=>copy[typeof state!=='undefined'?state.lang:'en']||copy.en;
 const node=(kind,cls,txt)=>{const e=document.createElement(kind);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
 let host, current, timer, started=null;
 function reset(){
  clearInterval(timer);timer=null;started=null;
 }
 function track(sheet,step,labels){
  const ol=node('ol','dp44-steps');
  ol.setAttribute('aria-label',labels[5]);
  labels.slice(0,3).forEach((title,i)=>{
   const li=node('li','',title);
   if(step===i)li.setAttribute('aria-current','step');
   ol.append(li);
  });
  const top=sheet.querySelector('h2');
  if(top)top.after(ol);
 }
 function refresh(){
  const sheet=host?.querySelector('.dp921-sheet');
  if(current===sheet)return;
  current=sheet;clearInterval(timer);timer=null;
  const stop=sheet?.querySelector('[data-dp921="import-stop"]');
  if(!stop) reset();
  if(!sheet)return;
  const review=sheet.querySelector('#dp921-review-confirm');
  const files=sheet.querySelector('.dp379r13-file-list');
  const rows=files?.querySelectorAll('.dp379r13-file[data-ocr-state]');
  if(!rows?.length)return;
  const labels=words();
  if(review){track(sheet,2,labels);return}
  if(!sheet.classList.contains('dp379r18-intake'))return;
  track(sheet,stop?1:0,labels);
  const msg=sheet.querySelector(':scope > [role="status"]');
  // File previews can be several screens tall. Show retry instructions above them.
  if(!stop){if(msg){msg.classList.add('dp44-file-message');files.before(msg)}return}
  if(!msg)return;
  if(started===null)started=performance.now();
  const wrap=node('div','dp44-read'), head=node('div','dp44-read-head');
  const time=node('span','dp44-read-time');
  time.setAttribute('role','timer');time.setAttribute('aria-live','off');
  time.append(node('span','',labels[3]));
  const value=node('b');time.append(value);
  const pad=n=>String(n).padStart(2,'0');
  const tick=()=>{
   if(!sheet.isConnected){reset();return}
   const sec=Math.max(0,Math.floor((performance.now()-started)/1000));
   const next=pad(Math.floor(sec/60))+':'+pad(sec%60);
   if(value.textContent!==next)value.textContent=next;
  };
  msg.setAttribute('aria-atomic','true');
  msg.append(node('small','dp44-read-page'));
  head.append(msg,time);
  const markers=node('div','dp44-read-files');
  markers.setAttribute('aria-hidden','true');
  rows.forEach(row=>{const mark=node('i');mark.dataset.state=row.dataset.ocrState;markers.append(mark)});
  wrap.append(head,markers,stop);
  files.before(wrap);
  tick();timer=setInterval(tick,1000);
 }
 const observer=new MutationObserver(refresh);
 function connect(){
  const target=document.getElementById('dp921-editor');
  if(target===host)return;
  observer.disconnect();reset();host=target;current=undefined;
  if(!host)return;
  observer.observe(host,{childList:true});refresh();
 }
 function page(number,total){
  if(!Number.isInteger(number)||!Number.isInteger(total)||number<1||number>total||total>20)return;
  connect();refresh();
  const text=current?.querySelector('.dp44-read-page');
  if(text?.isConnected)text.textContent=words()[4].replace('@',String(number)).replace('#',String(total));
 }
 function start(){
  new MutationObserver(connect).observe(document.body,{childList:true});
  connect();
 }
 window.DeepPetFeedback44=Object.freeze({page});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
