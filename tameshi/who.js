// 使う人の一覧と、1人ずつの記録の置き場所。人を選ぶのは設定の中だけで、ふだんは前と同じ人で始まる
(root=>{
const C=root.Core||require('./core.js'),TK=root.TAIKEN,
// 体験版とおためし版は、同じ場所に置いても本編の記録とまざらないように、別の名前で残す
TS=root.TAMESI,IDX=TS?'tamesi.v1':TK?'taiken.v1':'shima.v2',OLD=TK||TS?[]:['shima.v1.shou2','shima.v1.shou4'];
// raw＝localStorage の形をしたもの。使えないときは、開いているあいだだけ覚える
function make(raw){const mem={},dame={};let ok=true,ix=null;
 // dame＝いっぱいなどで書けなかった分。古い中身とまちがえて画面を読み直さないように、覚えている方を使う
 const get=k=>{if(dame[k])return mem[k];try{const v=raw.getItem(k);return v??mem[k]??null}catch{ok=false;return mem[k]??null}};
 const set=(k,v)=>{mem[k]=v;try{raw.setItem(k,v);ok=true;delete dame[k]}catch{ok=false;dame[k]=1}};
 // seen＝この画面が最後に読み書きした中身。今の中身とちがえば、ほかの画面が新しく書いている
 const seen={},load=k=>seen[k]=get(k),save=(k,v)=>{set(k,v);seen[k]=v},stale=()=>[IDX,key(ix.cur)].some(k=>k in seen&&get(k)!==seen[k]);
 const key=id=>IDX+'.'+id,put=()=>save(IDX,JSON.stringify(ix)),me=()=>ix.list.find(p=>p.id===ix.cur);
 const read=id=>{const t=load(key(id)),r=t==null?{save:C.newSave(0)}:C.parseSave(t);if(r.bad)set(key(id)+'.bad',t);return r.save};
 // 古い画面からは書かない（買った物や ほしが、前の分にもどってしまうため）。書けたら true
 const write=s=>{if(stale())return false;const p=me();if(p.g!==s.g){p.g=s.g;put()}save(key(ix.cur),JSON.stringify(s));return true};
 const add=()=>{const id=String(Math.max(0,...ix.list.map(p=>+p.id))+1);ix.list.push({id,name:'',g:0});ix.cur=id;put();return read(id)};
 try{const o=JSON.parse(load(IDX));if(o?.v===1&&Array.isArray(o.list)&&o.list.length&&o.list.every(p=>/^\d+$/.test(p?.id))){ix=o;if(!me())ix.cur=ix.list[0].id}}catch{}
 // 一覧がまだない：学年別だったころの記録を、1人分ずつ写す。元の記録は消さない
 if(!ix){ix={v:1,cur:'',list:[]};let last='';for(const k of OLD){const t=get(k);if(t==null)continue;const r=C.parseSave(t);if(r.bad){set(k+'.bad',t);continue}
   const s=r.save,id=String(ix.list.length+1),d=String(s.days.at(-1)||'');ix.list.push({id,name:'',g:s.g});set(key(id),JSON.stringify(s));const b=get(k+'.before');if(b!=null)set(key(id)+'.before',b);if(!ix.cur||d>last){ix.cur=id;last=d}}
  if(ix.list.length)put();else add()}
 return{ok:()=>ok,stale,read:()=>read(ix.cur),write,add,cur:()=>ix.cur,
  list:()=>ix.list.map((p,i)=>({...p,label:String(p.name||'').trim()||`${i+1}人目`})),
  pick:id=>{if(ix.list.some(p=>p.id===id)){ix.cur=id;put()}return read(ix.cur)},
  rename:t=>{me().name=String(t).slice(0,10);put()},
  // 一覧から外す。記録そのものは端末に残す
  drop:()=>{if(ix.list.length>1){ix.list=ix.list.filter(p=>p.id!==ix.cur);ix.cur=ix.list[0].id;put()}return read(ix.cur)},
  prev:()=>get(key(ix.cur)+'.before'),setPrev:t=>set(key(ix.cur)+'.before',t)}}
if(typeof module!=='undefined')module.exports={make};else root.Who={make};
})(typeof window!=='undefined'?window:globalThis);
