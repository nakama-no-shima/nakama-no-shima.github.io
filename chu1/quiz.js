// 中1の英語・社会の出し方。記録は s.eng / s.soc に、1問ずつ core.js の復習の決まりで残す
// s.skip['u-'+単元]：1＝もうできる（出さない）、2＝先に出す
const CHU1=(()=>{
const C=globalThis.Core||require('../core.js'),E=globalThis.EIGO||require('./eigo.js'),K=globalThis.SHAKAI||require('./shakai.js');
// [分野, 名前, 1回に出す数, そのうち復習は何問まで]
const GROUPS={eng:[['tango','単語',6,4],['bunpo','文法',4,3]],soc:[['chiri','地理',5,3],['rekishi','歴史',5,3]]};
const UNITS={eng:[...E.tango,...E.bunpo],soc:[...K.chiri,...K.rekishi]},N=k=>GROUPS[k].reduce((a,g)=>a+g[2],0);
const ITEM={};for(const k in UNITS)for(const u of UNITS[k])for(const i of u.items)ITEM[i.id]={...i,k,u};
const st=(s,u)=>s.skip['u-'+u.id]|0,learned=(s,k,id)=>(s[k][id]?.ok||[]).length>=2,count=(s,k,u)=>u.items.filter(i=>learned(s,k,i.id)).length;
// 押すたびに：まだ → 先に出す → もうできる → まだ
const turn=(s,u)=>{const v=[2,0,1][st(s,u)];if(v)s.skip['u-'+u.id]=v;else delete s.skip['u-'+u.id]};
function pick(s,k,day){const o=s[k],out=[];for(const [g,,n,rev] of GROUPS[k]){let us=UNITS[k].filter(u=>u.g===g&&st(s,u)!==1);if(!us.length)us=UNITS[k].filter(u=>u.g===g);us=[...us.filter(u=>st(s,u)===2),...us.filter(u=>st(s,u)!==2)];
  const ids=us.flatMap(u=>u.items.map(i=>i.id)),has=new Set(ids),l=[],put=id=>{if(l.length<n&&!l.includes(id))l.push(id)};
  [...C.dueList(o,day,i=>has.has(i)),...C.weakOne(o,day,i=>has.has(i))].slice(0,rev).forEach(put);
  // 今日もう正解したものと、復習待ちのものは後回し
  for(const later of[false,true])for(const i of ids)if(!learned(s,k,i)&&(later||!o[i]?.due&&!o[i]?.ok.includes(day)))put(i);
  const old=i=>o[i]?.last||'';[...ids].sort((a,b)=>old(a)<old(b)?-1:old(a)>old(b)?1:0).forEach(put);
  // 単語は、はじめは意味を選ぶ。1回できたら、つづりを組み立てる
  out.push(...l.map(id=>({id,m:g==='tango'?(o[id]?.ok.length?'sp':'ja'):ITEM[id].en?'ord':'sel'})))}return out}
const answer=(s,k,id,r,day)=>C.mark(s[k][id]||(s[k][id]={ok:[],due:null,gap:0,miss:0}),r.ok,r.hint,day);
const mix=(l,r)=>l.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
// 文の最初の語は小文字にする（I と I'm のほか）。最初の語が分かってしまわないように
const words=en=>{const w=en.replace(/[.?!]$/,'').replace(/,/g,'').split(' ');if(!/^I('m)?$/.test(w[0]))w[0]=w[0][0].toLowerCase()+w[0].slice(1);return w};
// 時や please は、前に出しても正しい
const alts=w=>{const j=w.join(' '),r=[j];for(const t of['today','at ten','here'])if(j.endsWith(' '+t)&&t!=='here')r.push(t+' '+j.slice(0,-t.length-1));if(w[0]==='please')r.push([...w.slice(1),'please'].join(' '));return r};
// 画面に出す形。opts＝4つから選ぶ、tiles＝並べる
function make({id,m},r=Math.random){const i=ITEM[id],tile=(a,j)=>{let t;do t=mix(a,r);while(t.join(j)===a.join(j));return t};
 if(m==='ja')return{ask:'意味は どれ？',q:i.en,en:1,opts:mix([i.ja,...mix(i.u.items.filter(x=>x.ja!==i.ja),r).slice(0,3).map(x=>x.ja)],r),a:i.ja,say:i.en,full:`${i.en}　${i.ja}`};
 if(m==='sp')return{ask:'つづりを 組み立てよう',q:i.ja,tiles:tile([...i.en],''),j:'',ok:[i.en],a:i.en,say:i.en,full:`${i.en}　${i.ja}`};
 if(m==='ord'){const w=words(i.en);return{ask:'並べかえて 英文にしよう',q:i.ja,tiles:tile(w,' '),j:' ',end:i.en.slice(-1),ok:alts(w),a:w.join(' '),say:i.en,full:i.en,ja:i.ja,ex:i.ex}}
 if(i.k==='eng'){const f=i.q.replace('□',i.a);return{ask:'□に 入るのは どれ？',q:i.q,en:1,ja:i.ja,opts:mix([i.a,...i.ng],r),a:i.a,say:f.split(' — ')[0],full:f,ex:i.ex}}
 return{ask:'',q:i.q,opts:mix([i.a,...i.ng],r),a:i.a,full:i.a,ex:i.ex}}
// ふりがな：漢字(かんじ)。前の漢字につながるときは ｜ で始まりを示す
const ruby=t=>t.replace(/｜?([一-龠々ヶノ]+|[A-Z]+)\(([ぁ-んァ-ヶー]+)\)/g,'<ruby>$1<rt>$2</rt></ruby>');
return{GROUPS,UNITS,ITEM,N,st,turn,learned,count,pick,answer,make,ruby}})();
if(typeof module!=='undefined')module.exports=CHU1;
