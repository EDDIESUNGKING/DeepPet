/* Adult conformation context and individual weight history. Deliberately read-only.
 * No score, clinical threshold, calorie target or emergency flag is written here. */
(function(g){
'use strict';
const rows=[...(g.DeepPetBreedData45||[]),...(g.DeepPetBreedExtra45||[]),...(g.DeepPetBreedWeight46||[])];
const byId=new Map(),ids=new Map();
const key=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[-–_\s]+/g,' ').trim();
for(const r of rows){
 if(!byId.has(r.id))byId.set(r.id,[]);
 byId.get(r.id).push(r);
 for(const name of [r.en,...r.aliases]){
   const k=key(name);
   if(k) ids.set(k,!ids.has(k)||ids.get(k)===r.id?r.id:null);
 }
}
const sizes=new Map((g.DeepPetSizeBands46||[]).map(x=>[x.id,x]));
for(const [id,s] of sizes){
 if(!byId.has(id))byId.set(id,[]);
 ids.set(key(s.en),id);
}
function resolveSize(s,cm,sex){
 const specs=[];
 for(const b of s.bands){
   if(b.sex!=='all'&&sex&&sex!==b.sex)continue;
   const [lo,hi]=b.cm;
   if(cm===null&&!s.named)continue;
   if(cm!==null&&((lo!==null&&(cm<lo||cm===lo&&b.edges[0]==='('))||(hi!==null&&(cm>hi||cm===hi&&b.edges[1]===')'))))continue;
   const kg=b.ratio?[cm/5,cm/5]:b.kg;
   specs.push({id:s.id,source:s.source,sex:b.sex,weightSex:b.sex,heightSex:'all',
     weightKind:b.ratio?'approx':kg[0]===null?'max':kg[1]===null?'min':'range',
     heightKind:lo===null?'max':hi===null?'min':'range',edges:b.edges,cm:b.cm,kg,weightExclusive:b.strict});
 }
 return specs;
}
function identify(p){
 if(p.species!=='dog'||p.mixed||p.isMixed||p.mixedBreed)return null;
 const name=typeof p.breed==='string'?p.breed:p.breed?.en||p.breed?.zht||p.breed?.zh||p.breed?.ja||p.breed?.ko;
 const id=p.breedId||p.breed?.id,exact=ids.get(key(name));
 if(id&&p.breed?.id&&p.breed.id!==id)return null;
 if(id&&!byId.has(id)||name&&exact===null||exact&&id&&exact!==id)return null;
 if(name&&!exact){
   if(typeof breedOptions!=='function')return null;
   const found=breedOptions('dog').filter(b=>[b.en,b.zht,b.zh,b.ja,b.ko,...(b.aliases||[])].some(n=>key(n)===key(name)));
   if(found.length!==1||id&&found[0].id!==id||!byId.has(found[0].id))return null;
   return found[0].id;
 }
 return id||exact||null;
}
function val(v,lo,hi){
 const n=typeof v==='string'&&/^\d+(\.\d+)?$/.test(v.trim())?Number(v):v;
 return Number.isFinite(n)&&n>=lo&&n<=hi?n:null;
}
function compare(value,range,kind,strict){
 if(value===null||!range)return null;
 const [lo,hi]=range,point=lo!==null&&lo===hi;
 const below=lo!==null&&(value<lo||strict&&kind==='min'&&value===lo);
 const above=hi!==null&&(value>hi||strict&&kind!=='min'&&value===hi);
 return {position:below?'below':above?'above':point?'same':'inside',
   point,delta:below?value-lo:above?value-hi:0};
}
function evaluate(p={}){
 if(!p||typeof p!=="object")p={};
 const id=identify(p),age=val(p.age,0,35),sex=['male','female'].includes(p.sex)?p.sex:null;
 const kg=val(p.weight,.1,200),cm=val(p.heightCm,1,150),neck=val(p.neckCm,.1,300);
 // A conservative display gate, not an estimate of skeletal maturity.
 const mode=p.species!=='dog'?'other':age===null||p.beforeBirth?'age':age<2?'growth':
   p.pregnant||p.isPregnant||p.lactating||p.isLactating?'hold':!id?'unknown':'adult';
 const sized=mode==='adult'?sizes.get(id):null;
 const specs=sized?resolveSize(sized,cm,sex):mode==='adult'?byId.get(id).filter(r=>!r.variant&&(r.sex==='all'||!sex||r.sex===sex)):[];
 const out={id,mode,age,sex,kg,cm,neck,sizeRule:sized?(specs.length?(cm===null?'named':'paired'):cm===null?'needHeight':'gap'):'',source:specs[0]?.source||'',needsSex:false};
 for(const [unit,type] of [['kg','weight'],['cm','height']]){
   const choices=[];
   for(const r of specs){
     if(!r[unit])continue;
     const applies=r[type+'Sex']||r.sex;
     if(choices.some(x=>x.sex===applies))continue;
     choices.push({source:r.source,edges:unit==='cm'?r.edges:null,sex:applies,range:r[unit].slice(),kind:r[type+'Kind'],strict:!!r[type+'Exclusive']});
   }
   const ref=choices.find(x=>x.sex==='all'||x.sex===sex);
   if(!ref&&choices.length)out.needsSex=true;
   out[type]={choices,ref:ref||null,comparison:ref?compare(out[unit],ref.range,ref.kind,ref.strict):null};
 }
 out.source=[...new Set(specs.map(r=>r.source))].join(' · ');
 const w=out.weight.comparison?.position,h=out.height.comparison?.position;
 out.advice=mode!=='adult'?mode:sized&&!specs.length?out.sizeRule:!specs.length?'unknown':!out.weight.choices.length?'noKg':
  !out.weight.ref?'pickSex':kg===null?'enterKg':
  w==='above'?(h==='above'?'large':h==='below'?'small':'above'):
  w==='below'?'below':w==='same'?'same':'inside';
 return out;
}
function history(points,birth,today){
 const U=g.DeepPetUnifiedDeep,hasDOB=U?.validBirthDate(birth),unique=new Map();
 if(!Array.isArray(points)||!U?.validBirthDate(today))return [];
 for(const r of points){
   if(!r||typeof r!=="object")continue;
   if(!U?.validBirthDate(r?.date)||r.date>today||hasDOB&&r.date<birth||val(r.kg,.1,200)===null)continue;
   const kg=Number(r.kg),d=r.date;
   unique.set(d,unique.has(d)&&unique.get(d)!==kg?null:kg);
 }
 return [...unique].filter(x=>x[1]!==null).sort((a,b)=>a[0].localeCompare(b[0])).slice(-12)
   .map(([date,kg])=>({date,kg,age:hasDOB?U.ageOnDate(birth,date):null}));
}
g.DeepPetShape45=Object.freeze({evaluate,history,coverage:Object.freeze({
 ids:byId.size,kg:[...byId].filter(([i,a])=>sizes.has(i)||a.some(r=>r.kg)).length,
 cm:[...byId].filter(([i,a])=>sizes.has(i)||a.some(r=>r.cm)).length,rows:rows.length,paired:sizes.size
})});
if(typeof document==='undefined')return;
const words={
 needHeight:['填入肩高後，即可查詢這個品種的尺寸分組。','填入肩高后，即可查询这个品种的尺寸分组。','Enter shoulder height for this breed’s size group.','体高を入力するとサイズ別の目安を確認できます。','어깨높이를 입력하면 체격별 참고값을 확인할 수 있어요.'],
 gap:['肩高未對應到已公布的分組，請核對品種與肩高。','肩高未对应到已公布的分组，请核对品种与肩高。','No matching height group. Check the breed and measurement.','該当する区分がありません。品種と体高を確認してください。','해당 구간이 없어요. 품종과 어깨높이를 확인하세요.'],
 paired:['依肩高查得的參考','按肩高查得的参考','Guide by shoulder height','体高別の目安','어깨높이별 참고값'],

 urgent:['如有呼吸費力或昏厥，請立即聯絡急診獸醫。','如出现呼吸费力或晕厥，请立即联系急诊兽医。','For labored breathing or collapse, contact an emergency vet immediately.','呼吸困難や失神がある場合は、すぐに救急動物病院へ連絡してください。','호흡 곤란이나 실신이 있으면 즉시 응급 동물병원에 연락하세요.'],
 empty:['核對體檢報告時，填入當時的體重和日期，就能在這裡追蹤成長。','核对体检报告时，填入当时的体重和日期，就能在这里跟踪成长。','Include the date and weight when reviewing a checkup to track growth here.','健診結果の確認時に日付と体重を入力すると、成長を追跡できます。','검진 결과를 확인할 때 날짜와 체중을 입력하면 성장을 확인할 수 있어요.'],
 title:['體重與體態','体重与体态','Weight & shape','体重と体型','체중과 체형'],
 weight:['體重','体重','Weight','体重','체중'],height:['肩高','肩高','Height at withers','体高','어깨높이'],
 neck:['頸圍','颈围','Neck','首回り','목둘레'],
 male:['公','公','Male','オス','수컷'],female:['母','母','Female','メス','암컷'],
 y:[' 歲',' 岁',' yr','歳','세'],m:[' 個月',' 个月',' mo','か月','개월'],
 edit:['編輯資料','编辑资料','Edit profile','情報を編集','정보 수정'],
 ref:['成犬體型參考','成犬体型参考','Adult size guide','成犬の体格の目安','성견 체격 참고'],
 actual:['檔案紀錄','档案记录','Profile','登録値','등록 정보'],
 missing:['未填','未填','Not entered','未入力','미입력'],
 unknown:['這個品種沒有可核對的尺寸資料。請看自己的體重紀錄。','该品种没有可核对的尺寸资料。请查看自己的体重记录。','No matching size reference. Follow this dog’s own weight history.','該当する体格の資料がありません。この子自身の体重の推移を確認しましょう。','해당 품종의 참고 자료가 없어요. 이 반려견의 체중 변화를 확인하세요.'],
 growth:['未滿兩歲先看成長趨勢。請在相似條件下定期量體重，暫不與成犬比較。','未满两岁先看成长趋势。请在相似条件下定期称重，暂不与成犬比较。','Under two, we track growth first. Weigh regularly in similar conditions. Adult comparisons are paused.','2歳未満は成長を優先します。同じ条件で定期的に体重を測りましょう。成犬との比較は保留します。','두 살 미만은 성장을 먼저 살펴봐요. 비슷한 조건에서 규칙적으로 체중을 재세요. 성견과의 비교는 보류합니다.'],
 age:['先補上生日或估計年齡，再選用適合的參考。','先补上生日或估计年龄，再选择适合的参考。','Add a birth date or estimated age to choose a reference.','誕生日または推定年齢を入力してください。','생년월일 또는 추정 나이를 입력하세요.'],
 hold:['目前先由獸醫評估體重變化。','目前先由兽医评估体重变化。','Ask your vet to assess weight changes at this stage.','今の時期の体重変化は獣医師に相談しましょう。','현재 체중 변화는 수의사와 상의하세요.'],
 pickSex:['補上性別後再比對公母各自的數值。','补上性别后再比对公母各自的数值。','Add sex to use the matching reference.','性別を入力すると該当する目安と比較できます。','성별을 입력하면 해당 기준과 비교할 수 있어요.'],
 noKg:['來源只列肩高，無法推算體重範圍。','来源只列肩高，无法推算体重范围。','Only height is available. Weight cannot be inferred.','体高のみの資料から体重は推定できません。','어깨높이 정보만으로 체중을 추정할 수 없어요.'],
 enterKg:['請填寫最近量到的體重。','请填写最近测得的体重。','Add a recent weight.','最近の体重を入力してください。','최근 체중을 입력하세요.'],
 large:["體重與肩高都高於品種參考。骨架可能較大，請留意體重趨勢。", "体重与肩高都高于品种参考。骨架可能较大，请留意体重趋势。", "Both measurements are above the breed reference. A larger frame is possible. Track changes over time.", "体重と体高がともに目安を上回ります。骨格が大きい可能性もあるため、経過を見ましょう。", "체중과 어깨높이가 모두 참고치보다 높아요. 골격이 클 수 있으니 체중 추이를 살펴보세요."],
 small:['體重高於參考，肩高卻較低。請複測肩高，並和獸醫核對體態。','体重高于参考，肩高却较低。请复测肩高，并和兽医核对体态。','Weight is higher and height is lower. Recheck height and review body condition with your vet.','体重は目安より重く、体高は低めです。体高を測り直し、獣医師と体型を確認しましょう。','체중은 높고 어깨높이는 낮아요. 다시 측정하고 수의사와 체형을 확인하세요.'],
 above:["體重高於品種參考，請留意近期變化。", "体重高于品种参考，请留意近期变化。", "Weight is above the breed reference. Follow recent changes.", "体重が目安を上回ります。最近の変化を確認しましょう。", "체중이 참고치보다 높아요. 최근 변화를 살펴보세요."],
 below:["體重低於品種參考，請查看近期變化。", "体重低于品种参考，请查看近期变化。", "Weight is below the breed reference. Review recent changes.", "体重は目安を下回ります。最近の変化を確認しましょう。", "체중이 참고치보다 낮아요. 최근 변화를 확인하세요."],
 inside:["體重在品種參考範圍內。", "体重在品种参考范围内。", "Weight is within the breed range.", "体重は品種の目安の範囲内です。", "체중이 품종 참고 범위 안에 있어요."],
 same:["體重與品種參考點相同。", "体重与品种参考点相同。", "Weight matches the breed reference point.", "体重は品種の参考値と同じです。", "체중이 품종 참고값과 같아요."],
 point:['參考點','参考点','Single value','参考値','단일 참고값'],
 band:['範圍內','范围内','In range','範囲内','범위 내'],
 equal:['相同','相同','Match','同じ','일치'],
 history:['體檢時的體重','体检时的体重','Weight at checkups','健診時の体重','검진 시 체중'],
 note:['只列已核對的體檢紀錄，最多 12 次。','只列已核对的体检记录，最多 12 次。','Up to 12 verified checkups.','確認済みの健診記録を最大12件表示します。','확인된 검진 기록을 최대 12개까지 표시해요.'],
 single:['再有一次不同日期的已核對紀錄，就能比較變化。','再有一次不同日期的已核对记录，就能比较变化。','One more verified date is needed to compare weights.','別の日の健診記録がもう1件あると比較できます。','다른 날짜의 확인된 기록이 하나 더 있어야 비교할 수 있어요.'],
 more:["這些數字怎麼看？", "这些数字怎么看？", "What do these figures mean?", "数値の見方", "수치는 어떻게 보나요?"],
 reading:["肩高和體重分開比對。差值表示與參考點或最近界線的差距，不能直接拿來當增減重目標。", "肩高和体重分开对比。差值表示与参考点或最近界线的差距，不能直接用作增减重目标。", "We compare height and weight separately. A difference shows distance from the reference point or nearest boundary. It does not set a weight goal.", "体高と体重は別々に比較します。差は目安の値または最も近い境界までの距離で、増減量の目標には使えません。", "어깨높이와 체중을 따로 비교해요. 차이는 참고값이나 가장 가까운 경계까지의 거리예요. 체중 조절 목표로 사용하지 마세요."],
 limit:['品種數值只供比對體型，無法判斷胖瘦或設定減重目標。','品种数据仅供对比体型，无法判断胖瘦或设定减重目标。','Breed figures alone cannot define body condition or a weight goal.','犬種の数値だけで肥満や目標体重を判断することはできません。','품종 수치만으로 비만 여부나 목표 체중을 정할 수 없어요.'],
 measure:['補上肩高可一起比對骨架大小。','补上肩高可一起对比骨架大小。','Add height to compare frame size.','体高を入力すると骨格も比較できます。','어깨높이를 추가해 골격도 비교하세요.']
};
const fmt=n=>String(+n.toFixed(2));
function edgeText(a,b,e){
 const low=e[0]==='('?'>':'≥',high=e[1]===')'?'<':'≤';
 return a===null?high+fmt(b):b===null?low+fmt(a):(low==='>'?low:'')+fmt(a)+'–'+(high==='<'?high:'')+fmt(b);
}
const css=document.querySelector('link[href*="shape-45.css"]')?.href||new URL('assets/css/shape-45.css',document.baseURI).href;
function read(){
 try{
   if(typeof state==='undefined'||state.tab!=='health'||state.detail!=='dp70-watch'||state.dp70WatchCode!=='weight'||
     state.dpExternalPublic||state.emptyPreview||g.DeepPetPrivacy375?.restricted?.()!==false)return null;
   const main=document.querySelector('#app .app-main[data-dp-pet-uid]'),idx=state.dog;
   const box=main?.querySelector('.dp70-watch-detail-page'),nav=box?.querySelector('.dp70-detail-nav');
   if(!nav||main.dataset.dpPetIndex!==String(idx)||!main.dataset.dpPetUid||main.dataset.dpPetUid!==dpPetId(idx))return null;
   const d=allPets()[idx];if(!d)return null;
   const today=iso(localDate());
   const pet=g.DeepPetUnifiedDeep.profileAtDate({...d,...state.petOverrides?.[idx]},today);
   if(pet.species!=='dog')return null;
   const edit=dp227CanEditProfile(idx)&&dp273IsOwner(idx)&&dp335CanWrite();
   const points=edit?history(g.DeepPetReviewedWeights45?.()||[],pet.birthDate,today):[];
   return {uid:main.dataset.dpPetUid,idx,box,nav,pet,edit,points,lang:state.lang};
 }catch{return null}
}
function paint(ctx){
 const {box,nav,pet,lang,edit,points}=ctx,m=evaluate(pet);
 const ix=['zht','zh','en','ja','ko'].indexOf(lang),t=k=>words[k][ix<0?2:ix];
 const host=document.createElement('div');host.className='dp45-shape';host.dataset.mode=m.mode;
 const root=host.attachShadow({mode:'open'}),link=document.createElement('link');
 link.rel='stylesheet';link.href=css;root.append(link);
 function add(parent,tag,cl,text){
   const el=document.createElement(tag);
   if(cl)el.className=cl;
   if(text!=null)el.textContent=text;
   parent.append(el);return el;
 }
 const ageText=(age,birth,date)=>{
   if(age===null)return '';
   if(age>=2)return fmt(Math.floor(age*10)/10)+t('y');
   let months=Math.floor(age*12);
   if(date&&birth&&g.DeepPetUnifiedDeep.validBirthDate(birth)){
     const [y0,m0,d0]=birth.split('-').map(Number),[y,m,d]=date.split('-').map(Number);
     months=12*(y-y0)+m-m0-(d<Math.min(d0,new Date(Date.UTC(y,m,0)).getUTCDate())?1:0);
   }
   return (months<1?'<1':months)+t('m');
 };
 const wrap=add(root,'article','wrap'),hero=add(wrap,'section','hero');
 const top=add(hero,'div','top');
 add(top,'h2','',t('title'));
 if(edit){
   const btn=add(top,'button','',t('edit'));btn.type='button';
   btn.addEventListener('click',e=>{
     e.stopPropagation();
     const c=read();
     if(c?.edit&&c.uid===ctx.uid&&c.idx===ctx.idx&&c.box===box&&!state.modal)openModal('edit-pet');
   });
 }
 const breed=(m.id&&typeof breedByKey==='function'&&breedByKey('dog',m.id)?.[lang])||(typeof pet.breed==='string'?pet.breed:pet.breed?.[lang]||pet.breed?.en||byId.get(m.id)?.[0]?.en);
 add(hero,'div','meta',[pet.name,breed,m.sex&&t(m.sex),ageText(m.age,pet.birthDate,iso(localDate()))].filter(Boolean).join(' · '));
 const measures=add(hero,'div','measures');
 for(const [k,v,u] of [['weight',m.kg,'kg'],['height',m.cm,'cm'],['neck',m.neck,'cm']]){
   const cell=add(measures,'div','');add(cell,'span','label',t(k));
   const value=add(cell,'b',v===null?'missing':'',v===null?t('missing'):fmt(v));
   if(v!==null)add(value,'small','',' '+u);
 }
 add(hero,'p','focus',t(m.advice));
 if(m.needsSex&&m.advice!=='pickSex')add(hero,'p','note',t('pickSex'));
 if(m.cm===null&&m.height.ref&&edit)add(hero,'p','note',t('measure'));
 const refText=c=>{
   const [a,b]=c.range;
   if(c.edges)return edgeText(a,b,c.edges);
   const str=a===null?(c.strict?'<':'≤')+fmt(b):b===null?(c.strict?'>':'≥')+fmt(a):
      a===b?fmt(a):fmt(a)+'–'+(c.strict?'<':'')+fmt(b);
   return (c.kind==='approx'?'≈':'')+str;
 };
 if(m.source){
   const panel=add(wrap,'section','reference');
   const heading=add(panel,'div','top');
   add(heading,'h3','',t(m.sizeRule==='paired'?'paired':'ref'));const splitSource=new Set([...m.weight.choices,...m.height.choices].map(x=>x.source)).size>1;if(!splitSource)add(heading,'span','source',m.source);
   for(const [k,u] of [['weight','kg'],['height','cm']]){
     const {ref,choices,comparison:q}=m[k];
     if(!choices.length)continue;
     const row=add(panel,'div','row'),a=add(row,'div','');
     add(a,'span','label',t(k)+(splitSource?' · '+choices[0].source:'')+(choices.every(c=>c.range[0]===c.range[1])?' · '+t('point'):''));
     for(const c of ref?[ref]:choices)add(a,'strong','range',(c.sex==='all'?'':t(c.sex)+'  ')+refText(c)+' '+u);
     if(!q||m.sizeRule==='paired'&&k==='height')continue;
     const label=q.position==='same'?t('equal'):q.position==='inside'?t('band'):
       q.delta===0?(q.position==='above'?'≥':'≤')+fmt(m[u])+' '+u:
       (q.delta<0?'−':'+')+(Math.abs(q.delta)<.01?'<0.01':fmt(Math.abs(q.delta)))+' '+u;
     add(row,'b','pill '+q.position,label);
   }
   add(panel,'p','note',t('limit'));
 }
 if(points.length||m.mode==='growth'&&edit){
   const tr=add(wrap,'section','trend');
   add(tr,'h3','',t('history'));
   if(points.length>1){
     const a=points[0],b=points.at(-1);
     add(tr,'div','change',fmt(a.kg)+' → '+fmt(b.kg)+' kg');
   }
   const max=Math.max(1,...points.map(r=>r.kg));
   for(const r of points){
     const line=add(tr,'div','point');
     add(line,'time','',r.date);add(line,'span','',ageText(r.age,pet.birthDate,r.date));
     add(line,'b','',fmt(r.kg)+' kg');
     const bar=add(line,'div','bar');add(bar,'i','').style.width=100*r.kg/max+'%';
   }
   add(tr,'p','note',t(!points.length?'empty':points.length===1?'single':'note'));
 }
 const foot=add(wrap,'details','how');add(foot,'summary','',t('more'));add(foot,'p','',t(m.sizeRule?'limit':'reading'));
 add(wrap,'p','note',t('urgent'));
 nav.after(host);box.classList.add('dp45-with-shape');
 return host;
}
let pending=false,live=null;
function update(){
 pending=false;
 const ctx=read();
 const sig=ctx?JSON.stringify([ctx.uid,ctx.idx,ctx.lang,ctx.edit,ctx.points,evaluate(ctx.pet),ctx.pet.name,ctx.pet.breed,ctx.pet.birthDate]):'';
 if(live&&live.host.isConnected&&live.box===ctx?.box&&live.sig===sig)return;
 if(live){live.box.classList.remove('dp45-with-shape');live.host.remove();live=null;}
 if(ctx)live={box:ctx.box,sig,host:paint(ctx)};
}
function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
const monitor=new MutationObserver(queue);
function start(){monitor.observe(document.getElementById('app')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-dp-pet-uid','data-dp-pet-index']});queue()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
g.addEventListener('pagehide',()=>monitor.disconnect());g.addEventListener('pageshow',start);
})(typeof window==='undefined'?globalThis:window);
