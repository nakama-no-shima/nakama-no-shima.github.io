// 中1の5教科の出し方（漢字は別）。記録は s.eng / s.math / s.koku / s.sci / s.soc に、1問ずつ core.js の復習の決まりで残す
// s.skip['u-'+単元]：1＝もうできる（出さない）、2＝先に出す
const CHU1=(()=>{
const C=globalThis.Core||require('../core.js'),E=globalThis.EIGO||require('./eigo.js'),K=globalThis.SHAKAI||require('./shakai.js'),S=globalThis.SUGAKU||require('./sugaku.js'),R=globalThis.RIKA||require('./rika.js'),J=globalThis.KOKUGO||require('./kokugo.js');
// [分野, 名前, 1回に出す数, そのうち復習は何問まで]
const GROUPS={eng:[['tango','単語',3,2],['bunpo','文法',2,1]],soc:[['chiri','地理',3,2],['rekishi','歴史',2,1]],math:[['keisan','数と式',3,2],['zukei','関数・図形・データ',2,1]],sci:[['shizen','生物・大地',3,2],['butsuri','物質・光や力',2,1]],koku:[['kotoba','言葉と漢字',3,2],['bunpou','文法・古文・読解',2,1]]},
NAME={koku:'国語',math:'数学',eng:'英語',sci:'理科',soc:'社会'};
const UNITS={eng:[...E.tango,...E.bunpo],soc:[...K.chiri,...K.rekishi],math:[...S.keisan,...S.zukei],sci:[...R.shizen,...R.butsuri],koku:[...J.kotoba,...J.bunpou]},N=k=>GROUPS[k].reduce((a,g)=>a+g[2],0);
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
  // 単語は、はじめは意味を選ぶ。1回できたら、つづりを組み立てる。おぼえたあとの復習は、聞いて意味を選ぶ。数学は、数字のもと（n）も決めておく
  out.push(...l.map(id=>({id,m:g==='tango'?['ja','sp','li'][Math.min(2,o[id]?.ok.length||0)]:ITEM[id].en?'ord':'sel',...(ITEM[id].gen&&{n:1+Math.floor(Math.random()*1e9)})})))}return out}
// 同じ n からは、いつも同じ数字が出る
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const answer=(s,k,id,r,day)=>(C.tumi(s,{eng:'calc',math:'calc',koku:'kanji'}[k]||'story',r.ok),C.mark(s[k][id]||(s[k][id]={ok:[],due:null,gap:0,miss:0}),r.ok,r.hint,day));
const mix=(l,r)=>l.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
// 文の最初の語は小文字にする（I と I'm のほか）。最初の語が分かってしまわないように
const words=en=>{const w=en.replace(/[.?!]$/,'').replace(/,/g,'').split(' ');if(!/^I('m)?$/.test(w[0]))w[0]=w[0][0].toLowerCase()+w[0].slice(1);return w};
// 時や please は、前に出しても正しい
const alts=w=>{const j=w.join(' '),r=[j];for(const t of['today','at ten','here'])if(j.endsWith(' '+t)&&t!=='here')r.push(t+' '+j.slice(0,-t.length-1));if(w[0]==='please')r.push([...w.slice(1),'please'].join(' '));return r};
// 画面に出す形。opts＝4つから選ぶ、tiles＝並べる
function make({id,m,n=1},r=Math.random){const i=ITEM[id],tile=(a,j)=>{let t;do t=mix(a,r);while(t.join(j)===a.join(j));return t};
 if(m==='ja')return{ask:'意味は どれ？',q:i.en,en:1,opts:mix([i.ja,...mix(i.u.items.filter(x=>x.ja!==i.ja),r).slice(0,3).map(x=>x.ja)],r),a:i.ja,say:i.en,full:`${i.en}　${i.ja}`};
 if(m==='li')return{ask:'聞いて 意味を 選ぼう',q:i.en,en:1,kiku:1,opts:mix([i.ja,...mix(i.u.items.filter(x=>x.ja!==i.ja),r).slice(0,3).map(x=>x.ja)],r),a:i.ja,say:i.en,full:`${i.en}　${i.ja}`};
 if(m==='sp')return{ask:'つづりを 組み立てよう',q:i.ja,tiles:tile([...i.en],''),j:'',ok:[i.en],a:i.en,say:i.en,full:`${i.en}　${i.ja}`};
 if(m==='ord'){const w=words(i.en);return{ask:'並べかえて 英文にしよう',q:i.ja,tiles:tile(w,' '),j:' ',end:i.en.slice(-1),ok:alts(w),a:w.join(' '),say:i.en,full:i.en,ja:i.ja,ex:i.ex}}
 if(i.k==='eng'){const f=i.q.replace('□',i.a);return{ask:'□に 入るのは どれ？',q:i.q,en:1,ja:i.ja,opts:mix([i.a,...i.ng],r),a:i.a,say:f,full:f,ex:i.ex}}
 if(i.gen){const p=i.gen(rng(n));return{ask:'',q:p.q,opts:mix([p.a,...p.ng],r),a:p.a,full:p.a,ex:p.ex}}
 return{ask:'',q:i.q,opts:mix([i.a,...i.ng],r),a:i.a,full:i.a,ex:i.ex}}
// ふりがなと、分数 [上/下]：漢字(かんじ)。前の漢字につながるときは ｜ で始まりを示す
const ruby=t=>t.replace(/｜?([一-龠々ヶノ]+|[A-Z]+)\(([ぁ-んァ-ヶー]+)\)/g,'<ruby>$1<rt>$2</rt></ruby>').replace(/\[([^\/\]]+)\/([^\]]+)\]/g,'<span class="fr"><i>$1</i><i>$2</i></span>');
// 読み上げの声えらび：スマホに入っている英語の声から、いちばん自然なものを選ぶ。おもしろい声やロボット風の声はさける
const HEN=/ささやき|オルガン|スーパースター|トリノイド|ベル|道化|震え|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe|fred|junior|kathy|ralph|agnes|bruce|princess|vicki|victoria|eloquence|espeak|\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const ten=v=>{const t=`${v.name} ${v.voiceURI||''}`;return(HEN.test(t)?-100:0)+(/premium|プレミアム/i.test(t)?40:/natural|neural/i.test(t)?38:/enhanced|拡張/i.test(t)?30:/google/i.test(t)?20:/siri|samantha|\b(ava|allison|zoe|evan|nathan|joelle|noelle|susan|tom|aaron|nicky)\b/i.test(t)?15:0)+(v.default?1:0)};
const koe=(list,l='en-US')=>{const L=v=>(v.lang||'').replace('_','-').toLowerCase(),top=a=>a.reduce((m,v)=>!m||ten(v)>ten(m)?v:m,null),us=top(list.filter(v=>L(v).startsWith(l.toLowerCase())));if(us&&ten(us)>=0)return us;const en=top(list.filter(v=>L(v).startsWith(l.slice(0,2))));return en&&ten(en)>=0?en:null};
return{koe,NAME,GROUPS,UNITS,ITEM,N,st,turn,learned,count,pick,answer,make,ruby}})();
if(typeof module!=='undefined')module.exports=CHU1;
