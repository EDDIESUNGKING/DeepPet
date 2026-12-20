/* Optional, owner-only encrypted health archive synchronization.
   It does NOT replace existing record persistence or infer server ownership
   from a local pet ID. Server credentials live only in this instance. */
(function(root){'use strict';
function createClient(base,fetcher=root.fetch?.bind(root),localTest=false){
 const u=new URL(base,root.location?.href);if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||(localTest&&u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname))))throw Error('HTTPS service required');
 if(!fetcher)throw Error('Network unavailable');let token=null;
 const endpoint=u.href.replace(/\/$/,'');
 async function request(path,body,auth=true){if(auth&&!token)throw Error('Sign in required');const res=await fetcher(endpoint+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(auth?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)}),credentials:'omit',redirect:'error',cache:'no-store'});if(!res.ok){if(res.status===401)token=null;const error=Error('Service error '+res.status);error.status=res.status;throw error;}return await res.json();}
 const petPath=(id,resource='archive')=>{if(typeof id!=='string'||!/^[a-f0-9]{32}$/i.test(id))throw Error('Invalid server pet');return '/pets/'+id+'/'+resource;};
 return Object.freeze({async login(name,password){token=null;const x=await request('/login',{name,password},false);if(typeof x.token!=='string'||x.token.length<32)throw Error('Invalid session');token=x.token;return true;},async logout(){try{if(token)await request('/logout',{});}finally{token=null;}},listPets:()=>request('/pets'),getArchive:id=>request(petPath(id)),putArchive:(id,archive,expectedVersion,requestId)=>request(petPath(id),{archive,expectedVersion,requestId}),getCare:id=>request(petPath(id,'care-workspace')),putCare:(id,workspace,expectedVersion,requestId)=>request(petPath(id,'care-workspace'),{workspace,expectedVersion,requestId}),close(){token=null;}});
}
const api=Object.freeze({createClient});if(typeof module==='object'&&module.exports)module.exports=api;else root.DeepPetR27ServerArchive=api;
})(typeof window==='undefined'?globalThis:window);
