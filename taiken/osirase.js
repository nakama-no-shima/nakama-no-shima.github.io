// 勉強のお知らせ（このスマホに1つ）。送るのは預かり所。ここは、許可をもらって届け先を伝える係
(root=>{
const C=root.Core||require('./core.js'),URL_=root.Net?.url||'',KEY='shima.osh';
const hon={// スマホの機能。テストでは差しかえる
 aru:()=>!!root.navigator&&'serviceWorker'in navigator&&'PushManager'in root&&'Notification'in root,kyoka:()=>Notification.permission,tanomu:()=>Notification.requestPermission(),
 async ima(){const r=await navigator.serviceWorker.getRegistration('./');return r&&new URL(r.scope).pathname===new URL('./',location.href).pathname?r.pushManager.getSubscription():null},
 async hairu(pub){await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});const r=await navigator.serviceWorker.ready;return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(pub.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))})}};
function make(raw,url=URL_,send=(...a)=>root.fetch(...a),sm=hon,kyou=()=>C.dayKey(new Date()),matsu=20000){
 // 電波が悪いと、スマホの返事が来ないままになることがある。待ちすぎない
 const made=p=>{let t;return Promise.race([p,new Promise((_,ng)=>t=setTimeout(ng,matsu))]).finally(()=>clearTimeout(t))};
 const info=()=>{if(!url)return null;try{return JSON.parse(raw.getItem(KEY))||null}catch{return null}},put=v=>{try{v?raw.setItem(KEY,JSON.stringify(v)):raw.removeItem(KEY)}catch{}};
 const call=async b=>{const x=await send(url,{method:'POST',body:JSON.stringify(b),keepalive:true,signal:AbortSignal.timeout?.(15000)});return{s:x.status,b:await x.json().catch(()=>({}))}};
 // 届け先が変わっていたら（スマホの更新など）、入り直してから伝える
 const tsutaeru=async(ji,y)=>{let s=await sm.ima();if(!s){const k=await call({op:'kagi'});if(k.s!==200)return'net';s=await made(sm.hairu(k.b.pub))}
  if((await call({op:'osh',e:s.endpoint,ji,y:y?1:0})).s!==200)return'net';const d=kyou();put({ji,at:d,hi:y?d:info()?.hi||''});return''};
 let q=Promise.resolve();const jun=f=>q=q.then(f).catch(()=>'net');
 return{on:!!url,info,
  // 使えないわけ。使えるなら ''
  tsukaeru:(icon,ios)=>!sm.aru()?ios&&!icon?'icon':'dame':sm.kyoka()==='denied'?'kyoka':'',
  // iPhoneでは、ボタンを押した直後でないと許可を聞けないので、いちばん先に聞く
  hajimeru(ji,y){const p=sm.kyoka()==='granted'?Promise.resolve('granted'):sm.tanomu();return jun(async()=>await p!=='granted'?'kyoka':tsutaeru(ji,y))},
  // 預かり所から消せたときだけ、やめたことにする
  yameru:()=>jun(async()=>{const s=await sm.ima();if(s){if((await call({op:'oshx',e:s.endpoint})).s!==200)return'net';await s.unsubscribe()}put(null);return''}),
  tamesi:()=>jun(async()=>{const s=await sm.ima();if(!s){put(null);return'kieta'}const r=(await call({op:'osht',e:s.endpoint})).s;if(r===410){await s.unsubscribe();put(null);return'kieta'}return r===200?'':r===429?'mada':'net'}),
  sync:y=>jun(async()=>{const i=info(),d=kyou();if(!i||!sm.aru()||sm.kyoka()!=='granted'||i.at===d&&(!y||i.hi===d))return'';return tsutaeru(i.ji,y)})}}
const api={make};if(typeof module!=='undefined')module.exports=api;else root.Osirase=api;
})(typeof window!=='undefined'?window:globalThis);
