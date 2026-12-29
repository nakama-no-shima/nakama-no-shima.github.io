// 記録をネットの預かり所にも残す。合言葉は、この端末と、控えた人だけが知っている（預かり所には、元にもどせない印だけ残る）
(root=>{
const C=root.Core||require('./core.js'),KANA='あいおかきけさすせたてとなにのはふへほみむめやゆよらりるわ',H=root.location?.hostname;
// 体験版とおためし版では残さない。手元で試すときは、手元の預かり所へ送る
const URL_=root.TAIKEN||root.TAMESI||!H?'':H==='127.0.0.1'?'http://127.0.0.1:8799/':'https://azukari.nakama-no-shima.workers.dev/';
const rnd=n=>crypto.getRandomValues(new Uint8Array(n)),hex=()=>[...rnd(8)].map(b=>b.toString(16).padStart(2,'0')).join('');
const aikotoba=()=>{let t='';while(t.length<12)for(const b of rnd(24))if(b<232&&t.length<12)t+=KANA[b%29];return t};
const show=k=>k.replace(/(.{4})(?=.)/g,'$1・');
// 文の中から合言葉をさがす。カタカナで打っても、区切りがなくてもよい
const find=t=>{t=String(t).normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));const g=`([${KANA}]{4})`,m=t.match(new RegExp(`(?<![ぁ-ん])${g}[・･\\s.,、。-]*${g}[・･\\s.,、。-]*${g}(?![ぁ-ん])`));return m?m[1]+m[2]+m[3]:null};
const omosa=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return t.length+'.'+h};
// 名前の入る所を抜く
const nuku=s=>JSON.stringify({...s,nm:'',tomo:[],rev:0});
function make(raw,url=URL_,send=(...a)=>root.fetch(...a)){
 const key=id=>'shima.net.'+id,mem={},get=k=>{if(!url)return null;try{return JSON.parse(raw.getItem(k))||null}catch{return mem[k]||null}},set=(k,v)=>{if(!url)return;mem[k]=v;try{v?raw.setItem(k,JSON.stringify(v)):raw.removeItem(k)}catch{}};
 const info=id=>get(key(id)),atarashi=()=>({k:aikotoba(),d:hex(),r:0,h:'',at:'',mita:0});
 const call=async b=>{const body=JSON.stringify(b),x=await send(url,{method:'POST',body,keepalive:body.length<60000,signal:AbortSignal.timeout?.(15000)});return{s:x.status,b:await x.json().catch(()=>({}))}};
 const que={};let busy=null;
 async function one(id,j){let i=info(id);if(i?.off)return;if(!i)set(key(id),i=atarashi());const h=omosa(j);if(i.h===h)return;
  const t=await C.pack(JSON.parse(j));
  for(let n=0;n<2;n++){const k=i.k,x=await call({op:'put',k,d:i.d,r:i.r,t}),now=info(id);
   // 送っているあいだに島を入れかえた・やめたときは、何も書かない
   if(now?.k!==k)return;
   if(x.s===200)return set(key(id),{...now,r:x.b.r,h,at:new Date().toISOString()});
   // 同じ合言葉で、別のスマホが先に進んでいる：上書きせず、新しい合言葉で残す
   if(x.s!==409)return;set(key(id),i={...atarashi(),kae:1})}}
 return{on:!!url,info,find,
  push(id,s){if(!url||!s.g)return Promise.resolve();que[id]=nuku(s);return busy||=(async()=>{try{for(let l;(l=Object.keys(que)).length;){const id=l[0],j=que[id];delete que[id];await one(id,j)}}catch{}finally{busy=null}})()},
  // 合言葉から：{save,k,r}。見つからない＝null、つながらない＝false
  async pull(t){const k=find(t);if(!k)return null;try{const x=await call({op:'get',k});if(x.s===404)return null;if(x.s!==200)return false;const save=await C.unpack(x.b.t);return save&&{save,k,r:x.b.r}}catch{return false}},
  mita:id=>{const i=info(id);if(i)set(key(id),{...i,mita:1,kae:0})},
  // 島を入れかえたら、前の島の合言葉は「1つ前」へ。合言葉で戻した島は、その合言葉を続けて使う
  change(id,g){const i=info(id);set(key(id)+'.before',i);set(key(id),i?.off?{off:1}:g?{...atarashi(),k:g.k,r:g.r,at:new Date().toISOString(),mita:1}:null)},
  back(id){const i=info(id),b=get(key(id)+'.before');set(key(id)+'.before',i);set(key(id),i?.off?{off:1}:b?.off?null:b)},
  // やめる：預かり所の分を消せたときだけ、やめたことにする
  async stop(id){const i=info(id);if(busy)await busy;try{const n=info(id);if(n?.k&&(await call({op:'del',k:n.k,d:n.d})).s!==200)return false}catch{return false}set(key(id),{off:1});return true},
  start:id=>set(key(id),null)}}
const api={url:URL_,make,aikotoba,find,show};
if(typeof module!=='undefined')module.exports=api;else root.Net=api;
})(typeof window!=='undefined'?window:globalThis);
