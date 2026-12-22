/* Reference for unsaved dog profiles. Reads only this editor, never writes to pet state. */
(function(g){
'use strict';
const labels={
 byHeight:['依肩高查詢','按肩高查询','Guide by height','体高別の目安','어깨높이별 참고'],
 needHeight:['填寫肩高後，即可查詢對應體重。','填写肩高后，即可查询对应体重。','Enter shoulder height to see the weight reference.','体高を入力すると体重の目安が表示されます。','어깨높이를 입력하면 체중 참고값이 표시돼요.'],
 gap:['肩高未對應到已公布的分組，請核對品種與肩高。','肩高未对应到已公布的分组，请核对品种与肩高。','No matching height group. Check the breed and measurement.','該当する区分がありません。品種と体高を確認してください。','해당 구간이 없어요. 품종과 어깨높이를 확인하세요.'],
 paired:['依肩高選用該品種的體重參考。','按肩高选用该品种的体重参考。','The breed reference matches the entered height.','入力された体高に対応する目安です。','입력한 어깨높이에 맞는 참고값이에요.'],

 title:['成犬體重參考','成犬体重参考','Adult weight guide','成犬の体重の目安','성견 체중 참고'],
 adult:['品種參考','品种参考','Breed guide','犬種の目安','품종 참고'],
 young:['成長期','成长期','Growing dog','成長期','성장기'],
 older:['熟齡犬','熟龄犬','Senior dog','シニア犬','노령견'],
 male:['公犬','公犬','Male','オス','수컷'],female:['母犬','母犬','Female','メス','암컷'],
 all:['公母共用','公母共用','Both sexes','オス・メス共通','암수 공통'],
 height:['肩高','肩高','Shoulder height','体高','어깨높이'],mass:['體重','体重','Weight','体重','체중'],weight:['目前體重','当前体重','Current weight','現在の体重','현재 체중'],
 point:['參考點','参考点','Single value','参考値','단일 참고값'],
 higher:['高於參考','高于参考','Above reference','目安より高め','참고치 초과'],
 lower:['低於參考','低于参考','Below reference','目安より低め','참고치 미만'],
 in:['範圍內','范围内','In range','範囲内','범위 내'],
 match:['與參考點相同','与参考点相同','Matches reference','参考値と同じ','참고값과 같음'],
 pick:['選擇性別，即可使用對應的參考值。','选择性别，即可使用对应的参考值。','Choose sex to match the reference.','性別を選ぶと該当する目安と比較できます。','성별을 선택하면 해당 참고값과 비교할 수 있어요.'],
 age:['填寫生日或年齡，即可查看適用的參考。','填写生日或年龄，即可查看适用的参考。','Enter a birth date or age to see the applicable guide.','誕生日か年齢を入力すると、適用できる目安が表示されます。','생년월일 또는 나이를 입력하면 참고 자료를 확인할 수 있어요.'],
 growth:['未滿兩歲先看每次量到的體重，暫不與成犬比較。','未满两岁先看每次测得的体重，暂不与成犬比较。','Under two, follow growth over time. Adult comparisons are paused.','2歳未満は成犬と比べず、体重の推移を確認しましょう。','두 살 미만은 성견과 비교하지 않고 성장 추이를 살펴봐요.'],
 senior:['請留意近期體重變化，不必因年齡調低目標。','请留意近期体重变化，不必因年龄调低目标。','Track recent changes. Age alone does not lower the target.','体重の変化に注目しましょう。年齢だけで目標を下げる必要はありません。','최근 체중 변화를 살펴보세요. 나이만으로 목표를 낮추지 않아요.'],
 unknown:['暫無匹配的品種資料，請追蹤牠自己的體重變化。','暂无匹配的品种资料，请跟踪它自己的体重变化。','No matching reference. Track this dog’s own weight over time.','該当する目安がありません。この子の体重の推移を確認しましょう。','해당 자료가 없어요. 이 반려견의 체중 변화를 확인하세요.'],
 noKg:['僅有肩高資料，無法推算體重。','仅有肩高资料，无法推算体重。','Height alone cannot predict a weight range.','体高のみの資料から体重は推定できません。','어깨높이만으로는 체중을 추정할 수 없어요.'],
 noCm:['此品種沒有肩高參考。','此品种没有肩高参考。','No breed height reference.','この犬種の体高の目安はありません。','품종 어깨높이 참고값이 없어요.'],
 invalid:['請檢查年齡、生日或體重。','请检查年龄、生日或体重。','Check age, birth date or weight.','年齢・誕生日・体重を確認してください。','나이, 생년월일 또는 체중을 확인하세요.'],
 badHeight:['請確認肩高，使用公分填寫。','请确认肩高，使用厘米填写。','Check height in cm.','体高は cm で入力してください。','어깨높이를 cm 단위로 확인하세요.'],
 note:['肩高與體重分開比對，數值僅供參考。','肩高与体重分开对比，数值仅供参考。','Height and weight are compared separately.','体重と体高は別々に比較します。','어깨높이와 체중은 따로 비교해요.'],
 single:['只有參考點，未列體重範圍。','只有参考点，未列体重范围。','Only a single weight is published.','体重は参考値のみで、範囲はありません。','체중은 단일 참고값만 있어요.'],
 hold:['請與獸醫核對此階段的體重。','请与兽医核对此阶段的体重。','Ask your vet about weight at this stage.','この時期の体重は獣医師に相談してください。','이 시기 체중은 수의사와 상의하세요.'],
 months:[' 個月',' 个月',' mo','か月','개월'], years:[' 歲',' 岁',' yr','歳','세']
};
const css=document.querySelector('link[href*="live-46.css"]')?.href||new URL('assets/css/live-46.css',document.baseURI).href;
const fmt=n=>String(+n.toFixed(2));
const dim=(raw)=>{const s=String(raw||'').normalize('NFKC').trim().replace(/\s*cm$/i,'').replace(',','.');
 return /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)&&Number(s)>=1&&Number(s)<=150?Number(s):null};
const one=c=>c.range[0]!==null&&c.range[0]===c.range[1];
function span(c){
 const [lo,hi]=c.range;
 if(c.edges){
   const low=c.edges[0]==='('?'>':'≥',high=c.edges[1]===')'?'<':'≤';
   return lo===null?high+fmt(hi):hi===null?low+fmt(lo):(low==='>'?low:'')+fmt(lo)+'–'+(high==='<'?high:'')+fmt(hi);
 }
 return (c.kind==='approx'?'≈':'')+(lo===null?(c.strict?'<':'≤')+fmt(hi):hi===null?(c.strict?'>':'≥')+fmt(lo):one(c)?fmt(lo):fmt(lo)+'–'+(c.strict?'<':'')+fmt(hi));
}
const locators={pet:['petSpeciesInput','petAgeInput','petWeightInput','petHeightInput'],addPet:['addPetSpecies','addPetAge','addPetWeight','addPetHeight']};
function read(){
 if(typeof state==='undefined'||!g.DeepPetShape45||!g.DeepPetUnifiedDeep||state.dpExternalPublic)return;
 const prefix=state.modal==='pet-add'?'addPet':state.modal==='edit-pet'?'pet':null;
 if(!prefix||prefix==='pet'&&!dp227CanEditProfile())return;
 const root=document.querySelector('#overlay-root [data-dp45-profile="'+prefix+'"]');
 if(!root)return;
 const [spec,age,weight,height]=locators[prefix].map(x=>document.getElementById(x));
 if(!age||!weight||!height||spec?.value!=='dog'||!breedIsSelected(prefix,'dog'))return;
 const b=breedSelected(prefix,'dog'),dob=document.getElementById(prefix+'BirthDate'),sex=document.getElementById(prefix+'Sex')?.value;
 const U=g.DeepPetUnifiedDeep,today=iso(localDate()),birth=dob?.value;
 const ageValue=birth?U.ageOnDate(birth,today):age.value===''?null:age.valueAsNumber;
 const kg=weight.value===''?null:weight.valueAsNumber;
 const bad=!!(birth&&(ageValue===null||dob.validity?.badInput)||!birth&&age.validity?.badInput||weight.validity?.badInput||ageValue!==null&&(!Number.isFinite(ageValue)||ageValue<0||ageValue>35)||kg!==null&&(!Number.isFinite(kg)||kg<.1||kg>120));
 const cm=dim(height.value),badHeight=!!height.value.trim()&&cm===null;
 const p={breedId:b.id,breed:b.en,species:'dog',age:ageValue,sex,weight:kg,heightCm:cm};
 if(prefix==='pet'){
   const original={...allPets()[state.dog],...state.petOverrides?.[state.dog]};
   if(original.species==='dog')for(const k of ['pregnant','isPregnant','lactating','isLactating'])p[k]=original[k];
 }
 const m=g.DeepPetShape45.evaluate(p);
 let senior=false;
 if(!bad&&m.mode==='adult'&&kg!==null&&typeof U.lifeStage==='function')senior=U.lifeStage({...p,breed:{en:b.en}}).stage==='senior';
 const lang=state.lang,name=breedDisplay(b);
 let ageLabel=ageValue===null?null:ageValue<2?Math.floor(ageValue*12):Math.floor(ageValue*10)/10;
 if(!bad&&birth&&ageValue<2){
   const [y0,m0,d0]=birth.split('-').map(Number),[y,mo,d]=today.split('-').map(Number);
   ageLabel=12*(y-y0)+mo-m0-(d<Math.min(d0,new Date(Date.UTC(y,mo,0)).getUTCDate())?1:0);
 }
 return {root,lang,m,name,bad,badHeight,senior,ageLabel,sig:JSON.stringify([prefix,lang,m,name,bad,badHeight,senior,ageLabel])};
}
function paint(c){
 const {root,lang,m,name,bad,badHeight,senior,ageLabel}=c;
 const idx=['zht','zh','en','ja','ko'].indexOf(lang),t=k=>labels[k][idx>=0?idx:2];
 const host=document.createElement('div');host.className='dp46-preview';
 const shadow=host.attachShadow({mode:'open'});
 const link=document.createElement('link');link.rel='stylesheet';link.href=css;shadow.append(link);
 function add(p,tag,cl,text){const x=document.createElement(tag);x.className=cl;if(text!=null)x.textContent=text;p.append(x);return x}
 const panel=add(shadow,'section','preview');panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');panel.setAttribute('aria-atomic','true');
 host.dataset.mode=bad?'invalid':m.mode;
 const title=m.sizeRule&&m.sizeRule!=='named'?'byHeight':m.mode==='growth'?'young':m.weight.choices.length?'title':'adult';
 const head=add(panel,'div','head');add(head,'strong','',t(bad?'adult':title));
 if(!bad&&m.age!==null)add(head,'span','age',(senior?t('older')+' · ':'')+(m.age<2?(ageLabel||'<1')+t('months'):ageLabel+t('years')));
 add(panel,'div','breed',name);
 const line=s=>add(panel,'p','tip',s);
 if(bad)line(t('invalid'));
 else if(m.mode!=='adult')line(t(m.mode));
 else if(!m.source)line(t(badHeight&&m.sizeRule?'badHeight':m.sizeRule||'unknown'));
 else{
  const choices=m.weight.choices;
  if(!choices.length)line(t('noKg'));
  function status(el,what,unit){
   if(m.sizeRule==='paired'&&what==='height')return;
   const q=m[what].comparison;
   if(!q)return;
   const dir=q.position==='above'?'higher':q.position==='below'?'lower':q.position==='same'?'match':'in';
   const n=Math.abs(q.delta),delta=n?' '+(q.delta<0?'−':'+')+(n<.01?'<0.01':fmt(n))+' '+unit:'';
   add(el,'span','flag '+dir,t(dir)+delta);
  }
  for(const x of choices){
    const block=add(panel,'div','weightRange');
    add(block,'span','sex',t(x.sex));
    const number=add(block,'strong','range',span(x)+' kg');
    if(one(x))add(number,'small','',t('point'));
  }
  if(m.weight.ref&&m.kg!==null){
    const row=add(panel,'div','reading');add(row,'span','',t('weight')+' '+fmt(m.kg)+' kg');status(row,'weight','kg');
  }
  if(badHeight)line(t('badHeight'));
  else if(m.height.choices.length){
    const area=add(panel,'div','height');
    const row=add(area,'div','reading');add(row,'span','',t('height')+(m.cm!==null?' '+fmt(m.cm)+' cm':''));status(row,'height','cm');
    for(const x of m.height.choices)add(area,'div','heightRange',t(x.sex)+' · '+span(x)+' cm'+(one(x)?' · '+t('point'):''));
  }else if(m.cm!==null)line(t('noCm'));
  if(m.needsSex)line(t('pick'));
  if(senior)line(t('senior'));
  if(choices.length&&choices.every(one))line(t('single'));
  const src=[...new Set([...choices,...m.height.choices].map(x=>x.source))];
  const split=src.length>1;
  add(panel,'div','sources',(split?[t('mass')+' '+choices[0]?.source,t('height')+' '+m.height.choices[0]?.source].join(' · '):src.join(' · '))+(choices.length&&m.height.choices.length?' · '+t(m.sizeRule?'paired':'note'):''));
 }
 root.querySelector('.dp45-measurements').after(host);
 return host;
}
let active=null,queued=false;
function draw(){
 queued=false;
 let c;try{c=read()}catch{c=null}
 if(active&&active.host.isConnected&&active.root===c?.root&&active.sig===c.sig)return;
 if(active){active.host.remove();active=null}
 if(c)active={host:paint(c),sig:c.sig,root:c.root};
}
function refresh(){if(!queued){queued=true;requestAnimationFrame(draw)}}
g.DeepPetLive46=Object.freeze({refresh});
function field(e){if(e.target?.closest?.('#overlay-root')&&/^(pet|addPet)/.test(e.target.id))refresh()}
const obs=new MutationObserver(refresh);
function start(){
 const node=document.getElementById('overlay-root');
 if(node)obs.observe(node,{childList:true,subtree:true});
 else obs.observe(document.body,{childList:true,subtree:true});
 refresh()
}
for(const ev of ['input','change','compositionend'])document.addEventListener(ev,field,true);
document.addEventListener('click',e=>{if(e.target?.closest?.('[data-breed-choice],[data-action="edit-pet"],[data-action="pet-add"]'))refresh()},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
g.addEventListener('pageshow',start);g.addEventListener('pagehide',()=>obs.disconnect());
})(window);
