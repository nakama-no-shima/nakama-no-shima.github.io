// 着せ替えの物：服と家具の一覧、ほし（しごと1つで1こ）、持ち物、友達に見せる見た目。画面のことは知らない
(root=>{
// [名前, ほしの数]。0番は はじめから持っている
const LIST={
 hat:[['なし',0],['まほうの ぼうし',3],['くまの フード',3],['つばさの かざり',3],['花の かんむり',1],['ねこの 耳',1],['むぎわら ぼうし',2],['王かん',2],['ゴシックの かざり',2]],
 fuku:[['ふだんの 服',0],['きしの よろい',3],['ゴスロリ',3],['パンク',3],['うさぎの きぐるみ',3],['きょうりゅうの きぐるみ',3],['おまつりの 服',2]],
 back:[['なし',0],['まほうの マント',2],['くまの マント',2],['きしの マント',2],['リュック',2],['天使の はね',3],['ちょうの はね',3]],
 wall:[['クリーム',0],['水玉',1],['しましま',1],['お花',2],['レンガ',2],['星空',3]],
 floor:[['木の ゆか',0],['白い 木',1],['タイル',2],['ハート',2]],
 rug:[['なし',0],['まる',1],['ハート',1],['星',2]],
 bed:[['木の ベッド',0],['ピンクの ベッド',2],['星の ベッド',2]],
 desk:[['木の つくえ',0],['ドレッサー',2],['パソコン',3]],
 shelf:[['なし',0],['本だな',1],['クローゼット',2],['おもちゃだな',2]],
 table:[['なし',0],['お茶の テーブル',2],['ソファ',2],['こたつ',2]],
 deco:[['ぜんぶ しまう',0],['みどりの はち',1],['くまの ぬいぐるみ',1],['ランプ',1],['絵',1],['はたの かざり',1],['きのこの いす',2],['金魚ばち',2],['テレビ',2]]};
const HEAD={fuku:'服',hat:'ぼうし',back:'せなか',wall:'かべ',floor:'ゆか',rug:'しきもの',bed:'ベッド',desk:'つくえ',shelf:'たな',table:'テーブル',deco:'かざり'};
const FUKU=['fuku','hat','back'],HEYA=['wall','floor','rug','bed','desk','shelf','table','deco'];
// pos＝動かした家具の場所 {bed:[横cm, 奥cm, 向き]}。向きは45度ずつ0〜7、-1は はじめの向き。絵（deco4）は [横, 高さ, -1]。はたの かざり（deco5）は動かさない
const POS=['rug','bed','desk','shelf','table',...LIST.deco.map((x,i)=>'deco'+i).filter((x,i)=>i&&i!==5)];
const fixPos=o=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k of POS){const v=o[k];if(Array.isArray(v)&&v.length===3&&v.every(Number.isInteger)&&Math.abs(v[0])<=400&&Math.abs(v[1])<=400&&v[2]>=-1&&v[2]<8)r[k]=[...v]}return r};
const zero=()=>({...Object.fromEntries(Object.keys(LIST).map(k=>[k,k==='deco'?[]:0])),pos:{}});
const newMono=()=>({star:0,got:[],on:zero()});
// 前の版で手に入れた服（工事1〜3回）と、それまでのしごとの分のほしを引きつぐ
const OLD=[['hat1','back1'],['hat2','back2'],['hat3','fuku1','back3']],SET=[{},{hat:1,back:1},{hat:2,back:2},{hat:3,fuku:1,back:3}];
const has=(m,k,i)=>i===0||m.got.includes(k+i),num=v=>Number.isInteger(v)&&v>0?v:0;
function fixOn(o,ok){const r=zero();if(o&&typeof o==='object')for(const k in LIST){if(k==='deco'){if(Array.isArray(o.deco))r.deco=[...new Set(o.deco)].filter(i=>num(i)&&LIST.deco[i]&&ok(k,i))}else if(num(o[k])&&LIST[k][o[k]]&&ok(k,o[k]))r[k]=o[k]}r.pos=fixPos(o?.pos);return r}
function fixMono(o,s={}){if(!o||typeof o!=='object'||Array.isArray(o)){const st=num(Number(s.steps)),m=newMono();m.star=Math.min(30,st*3);m.got=OLD.slice(0,st).flat();m.on=fixOn(SET[s.wear]||{},(k,i)=>has(m,k,i));return m}
 const m=newMono();m.star=Math.min(9999,num(o.star));m.got=[...new Set(Array.isArray(o.got)?o.got:[])].filter(x=>{const q=/^([a-z]+)([1-9]\d*)$/.exec(x);return q&&LIST[q[1]]?.[q[2]]});m.on=fixOn(o.on,(k,i)=>has(m,k,i));return m}
const isOn=(m,k,i)=>k==='deco'?m.on.deco.includes(i):m.on[k]===i;
// つける。かざりは いくつでも置けて、もう一度えらぶと しまう
function put(m,k,i){if(!LIST[k]?.[i]||!has(m,k,i))return false;if(k==='deco'){const d=m.on.deco;m.on.deco=!i?[]:d.includes(i)?d.filter(x=>x!==i):[...d,i]}else m.on[k]=i;return true}
function buy(m,k,i){const c=LIST[k]?.[i]?.[1];if(c==null||has(m,k,i)||m.star<c)return false;m.star-=c;m.got.push(k+i);if(!isOn(m,k,i))put(m,k,i);return true}
// 着てみる・置いてみる ときの見た目（記録は変えない）
const trial=(m,k,i)=>k==='deco'?{...m.on,deco:[...new Set([...m.on.deco,i])]}:{...m.on,[k]:i};
const left=m=>Object.keys(LIST).reduce((n,k)=>n+LIST[k].filter((x,i)=>!has(m,k,i)).length,0);
// ── しょうたい：見た目だけを短い文字にする。べんきょうの記録は入れない ──
const KEYS=[...FUKU,...HEYA.filter(k=>k!=='deco')],SEI=['g','b'],HK=['size','roof','wall','win','yard','x0','x1','x2'];
function invite(s,decor=[]){const e=s.ie,d=[1,Math.max(0,SEI.indexOf(s.sei)),KEYS.map(k=>s.mono.on[k]),s.mono.on.deco,HK.map(k=>e.pick[k]??-1),[e.old,e.isl,s.roof|0],s.nm||'',decor,Object.entries(s.mono.on.pos||{}).map(([k,v])=>[POS.indexOf(k),...v])];
 return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function visit(t){try{if(typeof t!=='string'||t.length>1500)return null;const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(d)||d[0]!==1||!SEI[d[1]]||![2,3,4,5,7].every(i=>Array.isArray(d[i])))return null;
 const on=fixOn({...Object.fromEntries(KEYS.map((k,i)=>[k,d[2][i]])),deco:d[3],pos:Object.fromEntries((Array.isArray(d[8])?d[8]:[]).filter(Array.isArray).map(([k,...v])=>[POS[k],v]))},()=>true),pick={};HK.forEach((k,i)=>{if([0,1,2,3].includes(d[4][i]))pick[k]=d[4][i]});
 return{sei:SEI[d[1]],mono:{star:0,got:[],on},ie:{n:6,wait:false,pick,got:[],isl:Math.min(25,num(d[5][1])),old:Math.min(3,num(d[5][0]))},roof:Math.min(3,num(d[5][2])),nm:typeof d[6]==='string'?d[6]:'',decor:d[7].filter(x=>typeof x==='string'||Number.isInteger(x)).slice(0,60)}}catch{return null}}
// 友達の島の 行き先。新しい順に8つまで
const fixTomo=l=>(Array.isArray(l)?l:[]).filter(x=>x&&typeof x.n==='string'&&visit(x.c)).slice(0,8).map(x=>({n:x.n.slice(0,24),c:x.c}));
const addTomo=(l,n,c)=>fixTomo([{n,c},...l.filter(x=>x.n!==n&&x.c!==c)]);
// 送られた文の中から、行き先の文字だけ取り出す
const codeOf=t=>/[#&]t=([\w-]+)/.exec(t||'')?.[1]||'';
const api={fixTomo,addTomo,codeOf,LIST,HEAD,FUKU,HEYA,POS,newMono,fixMono,has,isOn,put,buy,trial,left,invite,visit};
if(typeof module!=='undefined')module.exports=api;else root.Mono=api;
})(typeof window!=='undefined'?window:globalThis);
