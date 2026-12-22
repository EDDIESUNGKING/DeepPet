/* Explicit adult height/weight pairings only. The constants are from the
 * cited publications. A dog never inherits a different breed's size rule. */
(function(g){
'use strict';
const clubs='https://www.akc.org/expert-advice/lifestyle/breed-weight-chart/';
const poodle=['https://images.akc.org/pdf/breeds/standards/Poodle.pdf',clubs];
const groups=[
 [35,'Beagle','AKC',['https://images.akc.org/pdf/breeds/standards/Beagle.pdf','https://www.akc.org/dog-breeds/beagle/'],'in',
   [[null,13,'(]',null,20,'<'],[13,15,'(]',20,30]]],
 [240,'Peruvian Hairless Dog','FCI',['https://www.fci.be/Nomenclature/Standards/310g05-en.pdf'],'cm',
   [[25,40,'[]',4,8],[41,50,'[]',8,12],[51,65,'[]',12,30]]],
 [256,'Portuguese Podengo','FCI',['https://www.fci.be/Nomenclature/Standards/094g05-en.pdf'],'cm',
   [[20,30,'[]',4,6],[40,54,'[]',16,20],[55,70,'[]',20,30]]],
 [180,'Jack Russell Terrier','FCI',['https://www.fci.be/Nomenclature/Standards/345g03-en.pdf'],'cm',
   [[25,30,'[]',null,null,'ratio']]],
 [254,'Poodle','AKC',poodle,'in',
   [[null,10,'(]',4,6],[10,15,'(]',10,15],[15,null,'()',60,70,'male'],[15,null,'()',40,50,'female']]],
 [13,'American Eskimo Dog','AKC',['https://cdn.akc.org/AmericanEskimoDog.pdf','https://www.akc.org/dog-breed-selector/'],'in',
   [[9,12,'[]',6,10],[12,15,'(]',10,20],[15,19,'(]',25,35]]],
 [330,'Xoloitzcuintli','AKC · PetMD',['https://images.akc.org/pdf/breeds/standards/Xoloitzcuintli.pdf','https://www.petmd.com/dog/general-health/hairless-dog-breeds'],'in',
   [[10,14,'[]',10,15],[14,18,'(]',15,30],[18,23,'(]',30,55]]],
 [349,'Labradoodle','ALA',['https://australianlabradoodleassoc.org.au/labradoodle-breed-standards/'],'cm',
   [[35,42,'[]',7,13],[43,52,'[]',13,20],[53,63,'[]',21,30]]],
 [348,'Goldendoodle','GANA',['https://www.goldendoodleassociation.com/about-the-breed/goldendoodle-breed-standard/'],'in',
   [[null,14,'()',null,25],[14,17,'()',26,35],[17,21,'()',36,50],[21,null,'()',51,null]]],
 [346,'Cockapoo','ACC',['https://americancockapooclub.com/train_info.asp'],'in',
   [[null,10,'(]',null,12,'<'],[11,14,'[]',12,20],[15,null,'[)',20,null,'>']]],
 [7,'Alaskan Klee Kai','PetMD',['https://www.petmd.com/dog/breeds/alaskan-klee-kai','https://www.ukcdogs.com/breed-standards/alaskan-klee-kai'],'in',
   [[null,13,'()',6,12],[13,15,'()',10,18],[15,17,'(]',16,25]]],
 // These three selections already specify the size, so height can be omitted.
 [343,'Toy Poodle','AKC',poodle,'in',[[null,10,'(]',4,6]],true],
 [344,'Miniature Poodle','AKC',poodle,'in',[[10,15,'(]',10,15]],true],
 [345,'Standard Poodle','AKC',poodle,'in',[[15,null,'()',60,70,'male'],[15,null,'()',40,50,'female']],true]
];
const data=groups.map(([num,en,source,urls,units,bands,named=false])=>{
 const id='dog-'+num,inch=units==='in';
 const height=v=>v==null?null:inch?Number((v*2.54).toFixed(2)):v;
 const weight=v=>v==null?null:inch?Number((v*.45359237).toFixed(8)):v;
 return Object.freeze({id,en,source,named,urls:Object.freeze(urls),bands:Object.freeze(
   bands.map(([lo,hi,edges,a,b,type])=>Object.freeze({
     cm:Object.freeze([height(lo),height(hi)]),edges,ratio:type==='ratio',
     kg:type==='ratio'?null:Object.freeze([weight(a),weight(b)]),
     strict:type==='<'||type==='>',sex:['male','female'].includes(type)?type:'all'
   }))
 )});
});
g.DeepPetSizeBands46=Object.freeze(data);
})(typeof window==='undefined'?globalThis:window);
