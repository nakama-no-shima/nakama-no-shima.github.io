// 着せ替えの物：服と家具の一覧、ほし（しごと1つで1こ）、持ち物、友達に見せる見た目。画面のことは知らない
(root=>{
// [名前, ほしの数]。0こ のものは はじめから持っている
const LIST={
 hat:[['なし',0],['まほうの ぼうし',3],['くまの フード',3],['つばさの かざり',3],['花の かんむり',1],['ねこの 耳',1],['むぎわら ぼうし',2],['王かん',2],['ゴシックの かざり',2],['ほしの かみかざり',2]],
 fuku:[['ふだんの 服',0],['きしの よろい',3],['ゴスロリ',3],['パンク',3],['うさぎの きぐるみ',3],['きょうりゅうの きぐるみ',3],['おまつりの 服',2],['みずぎ',1],['ほしの せいふく',3],['まほうつかい',4],['パティシエ',4],['にんじゃ',4],['着物',4],['うちゅう服',5]],
 back:[['なし',0],['まほうの マント',2],['くまの マント',2],['きしの マント',2],['リュック',2],['天使の はね',3],['ちょうの はね',3]],
 wall:[['クリーム',0],['水玉',1],['しましま',1],['お花',2],['レンガ',2],['星空',3]],
 floor:[['木の ゆか',0],['白い 木',1],['タイル',2],['ハート',2]],
 rug:[['なし',0],['まる',1],['ハート',1],['星',2]],
 bed:[['木の ベッド',0],['ピンクの ベッド',2],['星の ベッド',2],['なし',0]],
 desk:[['木の つくえ',0],['ドレッサー',2],['パソコン',3],['なし',0]],
 shelf:[['なし',0],['本だな',1],['クローゼット',2],['おもちゃだな',2]],
 table:[['なし',0],['お茶の テーブル',2],['ソファ',2],['こたつ',2]],
 deco:[['ぜんぶ しまう',0],['みどりの はち',1],['くまの ぬいぐるみ',1],['ランプ',1],['絵',1],['はたの かざり',1],['きのこの いす',2],['金魚ばち',2],['テレビ',2],['ピアノ',4],['ハンモック',3],['大きな ぬいぐるみ',3],['キッチン',4],['ブランコいす',3],['ぼうえんきょう',3],['クリスマス ツリー',3],['水そう',4]]};
const HEAD={fuku:'服',hat:'ぼうし',back:'せなか',wall:'かべ',floor:'ゆか',rug:'しきもの',bed:'ベッド',desk:'つくえ',shelf:'たな',table:'テーブル',deco:'かざり'};
const FUKU=['fuku','hat','back'],HEYA=['wall','floor','rug','bed','desk','shelf','table','deco'];
// pos＝動かした家具の場所 {bed:[横cm, 奥cm, 向き]}。向きは45度ずつ0〜7、-1は はじめの向き。絵（deco4）は [横, 高さ, -1]。はたの かざり（deco5）は動かさない
const POS=['rug','bed','desk','shelf','table',...LIST.deco.map((x,i)=>'deco'+i).filter((x,i)=>i&&i!==5)];
const fixPos=o=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k of POS){const v=o[k];if(Array.isArray(v)&&v.length===3&&v.every(Number.isInteger)&&Math.abs(v[0])<=400&&Math.abs(v[1])<=400&&v[2]>=-1&&v[2]<8)r[k]=[...v]}return r};
// 見た目（ただで いつでも変えられる）。on.mi＝[髪型, 髪の色, 目の色, 肌の色]。0番は 女の子・男の子それぞれの はじめの色と形
// 髪の色＝[名前, もと, 明るい, 暗い, まゆ]、目の色＝[名前, 上から下へ4色]、肌の色＝[名前, もと, かげ]
const MIH=['かみがた','かみ','目','はだ'],MI=[
 [['いつもの'],['ロング'],['ボブ'],['ポニーテール'],['おだんご'],['ショート'],['みつあみ']],
 [['はじめの'],['くろ','#45414f','#746f86','#292633','#2f2b38'],['こげちゃ','#6b4a3e','#95705f','#48302a','#4d342c'],['ちゃいろ','#a8744f','#cf9d72','#7c5037','#80543a'],['きんいろ','#f6cf72','#ffe9ac','#cf9c42','#c08d3b'],['オレンジ','#f79a5c','#ffc08c','#cc6b37','#c0683a'],['あか','#d9545c','#f48a88','#a53644','#a33a46'],['ピンク','#ff9aa4','#ffbcc0','#dd6a7d','#d9707f'],['むらさき','#ab90e2','#cfbcf6','#7d62bb','#7f66ba'],['あお','#5673cc','#87a0ea','#3a509c','#3e539b'],['みずいろ','#7dbcff','#a9d6ff','#4687dc','#4a86d6'],['みどり','#72bf95','#a5dfbd','#46906b','#4a8f6c'],['しろ','#e6e8f2','#ffffff','#aeb4ca','#8f95ac']],
 [['はじめの'],['ちゃいろ','#24110d','#54301f','#95603d','#d6a678'],['くろ','#15131c','#2f2b3b','#575268','#9d98b2'],['オレンジ','#35120f','#8c3216','#ee9a30','#ffdc6e'],['あお','#0c1f4d','#1a4fa6','#2f97ea','#7fdcff'],['みずいろ','#0f3a50','#1f7f9e','#46c6dc','#b4f6f4'],['みどり','#0f3324','#1f6f47','#46b56f','#b2f0a0'],['むらさき','#25134a','#55329c','#9467e0','#d9b8ff'],['ピンク','#4a1230','#a52c64','#ee6a9c','#ffc2d6'],['あか','#3d0c12','#8e1d2a','#dd4650','#ffa493'],['グレー','#20242e','#4d5566','#8f9bb0','#dbe4f0']],
 [['はじめの','#ffe5dc','#f9c8b8'],['うすい オレンジ','#fddcc4','#f0b999'],['こむぎいろ','#f3c69e','#dda073'],['ひやけ','#dda676','#bd8152'],['ちゃいろ','#b57c54','#935d3b'],['こげちゃ','#8a5a40','#6b412d']]];
const MI0={g:['ふたつむすび',MI[1][7],MI[2][3]],b:['ショート',MI[1][10],MI[2][4]]};
// いまの性別で えらべる番号。はじめのと 同じものは出さない
const miList=(j,sei)=>MI[j].map((x,i)=>i).filter(i=>!i||j===3||!j||MI[j][i]!==MI0[sei][j]);
const miName=(j,i,sei)=>j===0&&!i?MI0[sei][0]:j===0&&i===5?MI0[sei==='g'?'b':'g'][0]:MI[j][i][0];
const miCol=(j,i,sei)=>i||j===3?MI[j][i]:MI0[sei][j];
const fixMi=a=>MI.map((l,j)=>Array.isArray(a)&&Number.isInteger(a[j])&&l[a[j]]?a[j]:0);
// 2階の部屋（2かいだての家だけ）。持ち物は1階といっしょに使い、置き方は べつべつに残る
const zeroUp=()=>({wall:0,floor:0,rug:0,bed:0,desk:3,shelf:0,table:0,deco:[],pos:{}});
// 島の物の場所：t木 b しげみ r岩 h花 dかざり（船はのぞく） g花だん。{番号:[x cm, z cm, 向き0〜7]}。動かしていない物は書かない
const NIWA=[['t',0,7],['b',0,8],['r',0,5],['h',0,42],['d',1,10],['g',0,5]].flatMap(([k,a,b])=>Array.from({length:b-a},(_,i)=>k+(a+i))).filter(k=>k!=='d6').concat([['t',7,13],['b',8,12],['r',5,7],['h',42,58]].flatMap(([k,a,b])=>Array.from({length:b-a},(_,i)=>k+(a+i))));
const fixNiwa=o=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k of NIWA){const v=o[k];if(Array.isArray(v)&&v.length===3&&v.every(Number.isInteger)&&v[0]>=-900&&v[1]>=-900&&v[0]<=1600&&v[1]<=1600&&v[2]>=0&&v[2]<8)r[k]=[...v]}return r};
// 1つを6文字に：番号と向き・x・z
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',duo=n=>B64[n>>6]+B64[n&63],nuo=(s,i)=>B64.indexOf(s[i])*64+B64.indexOf(s[i+1]);
const niwaS=o=>Object.entries(fixNiwa(o)).map(([k,[x,z,r]])=>duo(NIWA.indexOf(k)*8+r)+duo(x+900)+duo(z+900)).join('');
const niwaO=s=>{const r={};if(typeof s==='string')for(let i=0;i+5<s.length&&i<900;i+=6){const n=nuo(s,i);r[NIWA[n>>3]]=[nuo(s,i+2)-900,nuo(s,i+4)-900,n&7]}return fixNiwa(r)};
const zero=()=>({up:zeroUp(),niwa:{},mi:[0,0,0,0],...Object.fromEntries(Object.keys(LIST).map(k=>[k,k==='deco'?[]:0])),pos:{}});
// kau＝もらった物と日にち（新しい順に40まで。おうちの人の画面で見る）
const newMono=()=>({star:0,got:[],on:zero(),kau:[]});
// 前の版で手に入れた服（工事1〜3回）と、それまでのしごとの分のほしを引きつぐ
const OLD=[['hat1','back1'],['hat2','back2'],['hat3','fuku1','back3']],SET=[{},{hat:1,back:1},{hat:2,back:2},{hat:3,fuku:1,back:3}];
const has=(m,k,i)=>LIST[k]?.[i]?.[1]===0||m.got.includes(k+i),num=v=>Number.isInteger(v)&&v>0?v:0;
// 0番も 選んだ物のうち（2階は「なし」が 0番ではない）
function fixOn(o,ok,r=zero()){if(o&&typeof o==='object')for(const k in LIST){if(!(k in r))continue;if(k==='deco'){if(Array.isArray(o.deco))r.deco=[...new Set(o.deco)].filter(i=>num(i)&&LIST.deco[i]&&ok(k,i))}else if(Number.isInteger(o[k])&&LIST[k][o[k]]&&ok(k,o[k]))r[k]=o[k]}r.pos=fixPos(o?.pos);if(r.up){r.mi=fixMi(o?.mi);r.niwa=fixNiwa(o?.niwa);r.up=fixOn(o?.up,ok,zeroUp())}return r}
function fixMono(o,s={}){if(!o||typeof o!=='object'||Array.isArray(o)){const st=num(Number(s.steps)),m=newMono();m.star=Math.min(30,st*3);m.got=OLD.slice(0,st).flat();m.on=fixOn(SET[s.wear]||{},(k,i)=>has(m,k,i));return m}
 const m=newMono();m.star=Math.min(9999,num(o.star));m.got=[...new Set(Array.isArray(o.got)?o.got:[])].filter(x=>{const q=/^([a-z]+)([1-9]\d*)$/.exec(x);return q&&LIST[q[1]]&&q[2]<1000});// まだ知らない番号も残す（新しい版で もらった物を、古い版の画面が捨てないように）
 m.kau=(Array.isArray(o.kau)?o.kau:[]).filter(x=>Array.isArray(x)&&m.got.includes(x[0])&&/^\d{4}-\d\d-\d\d$/.test(x[1])).slice(0,40).map(x=>[x[0],x[1]]);m.on=fixOn(o.on,(k,i)=>has(m,k,i));return m}
// 持っている物の一覧：[分け, [[名前, 日にち]…]]。日にちは、わかる分だけ
const mochi=m=>Object.keys(LIST).map(k=>[HEAD[k],LIST[k].map((x,i)=>i&&x[1]&&m.got.includes(k+i)?[x[0],m.kau.find(q=>q[0]===k+i)?.[1]||'']:0).filter(Boolean)]).filter(x=>x[1].length);
const isOn=(m,k,i)=>k==='deco'?m.on.deco.includes(i):m.on[k]===i;
// つける。かざりは いくつでも置けて、もう一度えらぶと しまう
function put(m,k,i){if(!LIST[k]?.[i]||!has(m,k,i))return false;if(k==='deco'){const d=m.on.deco;m.on.deco=!i?[]:d.includes(i)?d.filter(x=>x!==i):[...d,i]}else m.on[k]=i;return true}
function buy(m,k,i){const c=LIST[k]?.[i]?.[1];if(c==null||has(m,k,i)||m.star<c)return false;m.star-=c;m.got.push(k+i);if(!isOn(m,k,i))put(m,k,i);return true}
// 着てみる・置いてみる ときの見た目（記録は変えない）
const trial=(m,k,i)=>k==='deco'?{...m.on,deco:[...new Set([...m.on.deco,i])]}:{...m.on,[k]:i};
// 体験版で見せる物。はじめから持っている物と、決めた物だけ
const deru=(k,i)=>!root.TAIKEN||LIST[k][i][1]===0||root.TAIKEN.mono.includes(k+i),erabe=k=>!LIST[k]||LIST[k].filter((x,i)=>deru(k,i)).length>1;
const left=m=>Object.keys(LIST).reduce((n,k)=>n+LIST[k].filter((x,i)=>!has(m,k,i)).length,0);
// ── しょうたい：見た目だけを短い文字にする。べんきょうの記録は入れない ──
const KEYS=[...FUKU,...HEYA.filter(k=>k!=='deco')],SEI=['g','b'],HK=['size','roof','wall','win','yard','x0','x1','x2'];
const UK=HEYA.filter(k=>k!=='deco'),posA=p=>Object.entries(p||{}).map(([k,v])=>[POS.indexOf(k),...v]),posO=a=>Object.fromEntries((Array.isArray(a)?a:[]).filter(Array.isArray).map(([k,...v])=>[POS[k],v]));
function invite(s,decor=[]){const e=s.ie,d=[1,Math.max(0,SEI.indexOf(s.sei)),KEYS.map(k=>s.mono.on[k]),s.mono.on.deco,HK.map(k=>e.pick[k]??-1),[e.old,e.isl,s.roof|0,s.kabe|0],s.nm||'',decor,posA(s.mono.on.pos),fixMi(s.mono.on.mi),s.mono.on.up?[UK.map(k=>s.mono.on.up[k]),s.mono.on.up.deco,posA(s.mono.on.up.pos)]:0,niwaS(s.mono.on.niwa),s.mura?[s.mura.l,s.mura.iru,s.mura.sima,s.mura.kg,s.mura.so?.o||{}]:0];
 return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function visit(t){try{if(typeof t!=='string'||t.length>4000)return null;const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(d)||d[0]!==1||!SEI[d[1]]||![2,3,4,5,7].every(i=>Array.isArray(d[i])))return null;
 const on=fixOn({...Object.fromEntries(KEYS.map((k,i)=>[k,d[2][i]])),deco:d[3],pos:posO(d[8]),mi:d[9],up:Array.isArray(d[10])&&Array.isArray(d[10][0])?{...Object.fromEntries(UK.map((k,i)=>[k,d[10][0][i]])),deco:d[10][1],pos:posO(d[10][2])}:0,niwa:niwaO(d[11])},()=>true),pick={};HK.forEach((k,i)=>{if([0,1,2,3].includes(d[4][i]))pick[k]=d[4][i]});
 return{sei:SEI[d[1]],mono:{star:0,got:[],on},ie:{n:6,wait:false,pick,got:[],isl:Math.min(25,num(d[5][1])),old:Math.min(3,num(d[5][0]))},roof:Math.min(3,num(d[5][2])),kabe:Math.min(7,num(d[5][3])),nm:typeof d[6]==='string'?d[6]:'',...(Array.isArray(d[12])?{mura:{l:d[12][0],iru:d[12][1],...(d[12].length>3?{v:2,sima:d[12][2],kg:d[12][3],so:{g:Object.values(d[12][4]||{}).flat(),o:d[12][4]}}:{}),wait:false}}:{}),decor:d[7].filter(x=>typeof x==='string'||Number.isInteger(x)).slice(0,60)}}catch{return null}}
// 友達の島の 行き先。新しい順に8つまで
const fixTomo=l=>(Array.isArray(l)?l:[]).filter(x=>x&&typeof x.n==='string'&&visit(x.c)).slice(0,8).map(x=>({n:x.n.slice(0,24),c:x.c}));
const addTomo=(l,n,c)=>fixTomo([{n,c},...l.filter(x=>x.n!==n&&x.c!==c)]);
// 送られた文の中から、行き先の文字だけ取り出す
const codeOf=t=>/[#&]t=([\w-]+)/.exec(t||'')?.[1]||'';
const api={NIWA,fixTomo,addTomo,codeOf,LIST,HEAD,FUKU,HEYA,POS,MIH,MI,miList,miName,miCol,newMono,fixMono,mochi,has,isOn,put,buy,trial,deru,erabe,left,invite,visit};
if(typeof module!=='undefined')module.exports=api;else root.Mono=api;
})(typeof window!=='undefined'?window:globalThis);
