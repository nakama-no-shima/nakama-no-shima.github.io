// 「この もんだい、へん？」の報告。送るのは、問題の番号・見えていた文・選んだわけだけ。名前や記録、だれが送ったかは送らない
(root=>{
const H=root.location?.hostname,KEY='shima.hou',URL_=!H?'':H==='127.0.0.1'?'http://127.0.0.1:8799/':'https://azukari.nakama-no-shima.workers.dev/';
const WAKE=['こたえが ちがう','合っているのに ×に なる','もんだいの 文や 字が へん','読み方が へん','絵が へん','画面が へん・うごかない'];
// 画面の中身を、1行の文にする。ふりがなは（ ）に入れ、ボタンの列や書く紙は抜く
const bun=h=>h.replace(/<div class="qh">[^]*?<\/button><\/div>/,'').replace(/<svg[^]*?<\/svg>/g,'').replace(/<div id="(?:pad|oto2)">[^]*?<\/div>/g,'').replace(/<div class="row"[^>]*>(?:<button[^]*?<\/button>)*<\/div>/g,'').replace(/<p class="cr">[^]*?<\/p>|<button id="abc">[^]*?<\/button>|<button id="kbon">[^]*?<\/button>/g,'').replace(/<rt>([^<]*)<\/rt>/g,'（$1）').replace(/<\/?(?:ruby|b|span|small|i)\b[^>]*>/g,'').replace(/<[^>]*>/g,' ／ ').replace(/&lt;/g,'＜').replace(/&gt;/g,'＞').replace(/&amp;/g,'&').replace(/\s+/g,' ').replace(/^(?: ?／ ?)+|(?: ?／ ?)+$/g,'').replace(/(?:／ ?){2,}/g,'／ ').slice(0,300);
function make(raw,ban='hon',url=URL_,send=(...a)=>root.fetch(...a)){
 const yomu=()=>{try{const v=JSON.parse(raw.getItem(KEY));return{m:v.m||[],z:v.z||[]}}catch{return{m:[],z:[]}}},kaku=v=>{try{raw.setItem(KEY,JSON.stringify(v))}catch{}};
 let q=Promise.resolve(true);
 // 送れなかった分は、次に開いたときか、つながったときに送る（10件まで）
 const nagasu=()=>q=q.then(async()=>{if(!url)return false;for(;;){const v=yomu(),b=v.m[0];if(!b)return true;const x=await send(url,{method:'POST',body:JSON.stringify(b),keepalive:true,signal:AbortSignal.timeout?.(15000)});if(x.status>=500||x.status===429)return false;const n=yomu();n.m.shift();kaku(n)}}).catch(()=>false);
 return{on:!!url,nagasu,
  // 同じ問題の同じわけは、このスマホからは1回だけ数える
  okuru(s,w){const v=yomu(),k=s.i+'.'+w;if(v.z.includes(k))return Promise.resolve(true);v.z=[...v.z,k].slice(-200);v.m=[...v.m,{op:'hou',b:ban,i:s.i,w,q:s.q,a:s.a}].slice(-10);kaku(v);return nagasu()}}}
const api={make,bun,WAKE};if(typeof module!=='undefined')module.exports=api;else root.Houkoku=api;
})(typeof window!=='undefined'?window:globalThis);
