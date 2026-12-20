/* Local-first OCR/PDF resources. A verified build tool stages the optional pack.
   No report data is sent by this module. Legacy CDN paths remain only when no
   complete local package is installed; the release gate requires the local pack. */
(function(root){'use strict';
const BASE='assets/vendor/ocr/';
const required=['tesseract.min.js','worker.min.js','pdf.min.js','pdf.worker.min.js','lang/eng.traineddata.gz','lang/chi_tra.traineddata.gz','lang/chi_sim.traineddata.gz','lang/kor.traineddata.gz','lang/jpn.traineddata.gz','core/tesseract-core-lstm.wasm.js','core/tesseract-core-simd-lstm.wasm.js'];
function valid(m){return m?.schema===1&&m?.versions?.tesseract==='5.1.1'&&m?.versions?.pdf==='3.11.174'&&required.every(p=>/^[a-f0-9]{64}$/.test(m.files?.[p]||''));}
let manifest=null,job=null;
async function ready(){if(manifest)return true;if(job)return job;job=(async()=>{try{const res=await root.fetch(BASE+'manifest.json',{cache:'no-store',credentials:'same-origin'});if(!res.ok)return false;const m=await res.json();if(!valid(m))return false;manifest=m;return true;}catch{return false;}})();try{return await job;}finally{job=null;}}
const local=()=>!!manifest;
function script(key,legacy){return local()?BASE+(key==='Tesseract'?'tesseract.min.js':'pdf.min.js'):legacy;}
function workerOptions(){return local()?{workerPath:BASE+'worker.min.js',corePath:BASE+'core/',langPath:BASE+'lang/',gzip:true,workerBlobURL:false}:{};}
function pdfWorker(legacy){return local()?BASE+'pdf.worker.min.js':legacy;}
const api=Object.freeze({ready,local,script,workerOptions,pdfWorker,valid});if(typeof module==='object'&&module.exports)module.exports=api;else root.DeepPetR27OCR=api;
})(typeof window==='undefined'?globalThis:window);
