// 出題・復習・工事・記録のしくみ。画面のことは知らない
(root=>{
// TK＝体験版の設定（taiken.js）。ふつうの版では無い
const TK=root.TAIKEN,Mono=root.Mono||require('./mono.js'),GR=root.GRADES||require('./grade.js'),Koto=TK?null:root.Koto||require('./kotowaza.js'),SUB=['calc','kanji','story'],G=(s,k)=>GR[s.sub[k]],
// 中1の教科と、今日の問題を入れておく所。中1は6教科になるので、どれでも3つ終われば1周
QK={eng:'e',soc:'s',math:'m',sci:'r',koku:'j'},jobs=s=>[s.sub.calc===2?'kuku':s.sub.calc===7?'eng':'calc','kanji',s.sub.story===7?'soc':'story',...(s.sub.calc===7?['math']:[]),...(s.sub.kanji===7?['koku']:[]),...(s.sub.story===7?['sci']:[]),...(s.sub.calc===2&&!TK&&!s.dan?.tani?['tani']:[])];
const ORDER=TK?.dan||[5,2,3,4,6,7,8,9,1],GAP=[1,7];
const p2=n=>String(n).padStart(2,'0');
const dayKey=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const addDays=(k,n)=>{const [y,m,d]=k.split('-').map(Number);return dayKey(new Date(y,m-1,d+n))};
// ── 家：1日1つずつ選ぶ。n＝選んだ数、wait＝まだ選んでいない、pick＝今の形、got＝持っているもの、isl＝島の工事、old＝前の版でできていた家（1かべ、2やね、3全部）
const IE={order:TK?['size']:['size','roof','wall','win','yard','extra'],
 head:{size:'家の 大きさ',roof:'やねの かたち',wall:'かべ',win:'まどと ドア',yard:'にわ',extra:'とくべつな へや'},
 name:{size:['小さな 家','よこに 長い家','2かいだて'],roof:['とんがり やね','まるい やね','おくじょう'],wall:['木の かべ','白い かべ','れんが'],win:['まるい まど','大きな まど','お店ふう'],yard:['花だん','はたけ','小さな 池'],
  x0:['木の上の へや','きのこの へや','ちかの 入り口'],x1:['パンやさん','こうさく室','おんしつ'],x2:['ベランダ','見はり台','すべり台']}},ISL=TK?0:18,MAE=TK?0:25,OLD={size:1,wall:1,win:1,roof:2,yard:3};
const newIe=()=>({n:0,wait:false,pick:{},got:[],isl:0,old:0}),num=(v,a,b)=>Math.min(b,Math.max(a,Math.floor(v)||0));
// 記録を読むとき：前の版の「工事の回数」から、できている所を引きつぐ。おかしな値は直す
function fixIe(o,steps){if(!o||typeof o!=='object'||Array.isArray(o))return{...newIe(),old:num(steps,0,3),isl:num(steps-3,0,MAE)};
 const r={n:num(o.n,0,6),wait:o.wait===true,pick:{},got:[],isl:num(o.isl,0,MAE),old:num(o.old,0,3)};if(r.n>5)r.wait=false;
 for(const k in IE.name){const v=o.pick?.[k];if([0,1,2].includes(v)||(v===3&&r.old>=(OLD[k]||9)))r.pick[k]=v}
 for(const k in IE.name)for(let i=0;i<3;i++)if(r.pick[k]===i||(Array.isArray(o.got)&&o.got.includes(k+i)))r.got.push(k+i);
 return r}
// 今の家の形。-1＝まだ無い、3＝前の版の形
function look(s){const e=s.ie,r={color:num(s.roof,0,3),color2:num(s.kabe,0,7)};for(const k in OLD)r[k]=e.pick[k]??(e.old>=OLD[k]?3:-1);r.extra=r.size>=0&&r.size<3?e.pick['x'+r.size]??-1:-1;return r}
const slotKey=(s,k)=>k==='extra'?'x'+look(s).size:k;
// つぎに選ぶもの（無ければ ''）
const nextSlot=s=>IE.order[s.ie.n]||'';
function choose(s,i){const k=nextSlot(s);if(!s.ie.wait||!k||![0,1,2].includes(i))return false;const q=slotKey(s,k);s.ie.pick[q]=i;if(!s.ie.got.includes(q+i))s.ie.got.push(q+i);s.ie.n++;s.ie.wait=false;return true}
// もようがえ：持っているものにだけ変えられる
const owned=(s,k)=>{const q=slotKey(s,k);return[0,1,2].filter(i=>s.ie.got.includes(q+i)).concat(s.ie.old>=(OLD[k]||9)?[3]:[])};
const change=(s,k,i)=>owned(s,k).includes(i)&&(s.ie.pick[slotKey(s,k)]=i,true);
// 選ばなかったものを1つずつ。今の家に使えるものが先。ほかの大きさの部屋は、その大きさを持ってから
function gift(s){if(TK)return'';const e=s.ie,z=look(s).size,has=[...e.got],cnt=k=>has.filter(g=>g.startsWith(k)).length;
 const l=['roof','wall','win','yard','x'+z,'size'].filter(k=>IE.name[k]&&cnt(k)<3).sort((a,b)=>cnt(a)-cnt(b));for(const i of[0,1,2])if(i!==z&&has.includes('size'+i)&&cnt('x'+i)<3)l.push('x'+i);
 if(!l.length)return'';const k=l[0],i=[0,1,2].find(i=>!has.includes(k+i));e.got.push(k+i);return k+i}
const giftName=g=>IE.name[g.slice(0,-1)]?.[+g.slice(-1)]||'';
const giftLeft=s=>!TK&&s.ie.got.length<Object.keys(IE.name).length*3;
// g＝最初に選んだ学年。0は、まだ選んでいない。sub＝教科ごとの今のレベル
// 島の名前。空なら、もとの題名を使う
const nameFix=t=>typeof t==='string'?[...t.replace(/\s+/g,' ').trim()].slice(0,12).join(''):'';
// 打った言葉から出す案。「ゆう」→「ゆうの島」「ゆう」
const nameIdeas=t=>{const n=[...nameFix(t)].slice(0,10).join('');return!n?[]:/(島|しま)$/.test(n)?[n]:[n+(/の$/.test(n)?'島':'の島'),n]};
// だんかいの記録（中身の決まりは dankai.js）。形がおかしい所は、無かったことにする
const fixDan=o=>{const d={tome:{},mata:{},agari:{},r:{},tani:o?.tani?1:0};for(const k of SUB){const t=o?.tome?.[k],a=o?.agari?.[k],r=o?.r?.[k];if(GR[t]?.sub[k])d.tome[k]=t;if(GR[a]?.sub[k])d.agari[k]=a;if(/^\d{4}-\d\d-\d\d$/.test(o?.mata?.[k]))d.mata[k]=o.mata[k];if(Array.isArray(r))d.r[k]=r.slice(-10).map(v=>v?1:0)}return d};
// さいきんの10問の〇×
const tumi=(s,k,ok)=>{if(s.dan)s.dan.r[k]=[...(s.dan.r[k]||[]),ok?1:0].slice(-10)};
const newMura=()=>({v:2,l:Array(MURA).fill(''),iru:['H','O'],sima:1,kg:{},so:{g:[],o:{}},wait:false});
const newSave=(g=2)=>({v:1,g,sub:{calc:g,kanji:g,story:g},kuku:{},days:[],today:{day:'',done:{},built:false},steps:0,story:0,wear:0,roof:0,kabe:0,kanji:{},lv:1,up:0,down:0,at:{},again:{},skip:{},kset:{},log:[],calc:{},eng:{},soc:{},math:{},sci:{},koku:{},sei:'',nm:'',past:{},ie:newIe(),mono:Mono.newMono(),tomo:[],pad:'',oto:'',hikae:'',dan:fixDan(),...(TK?{}:{mura:newMura(),turi:Koto.atarasii()})});
function parseSave(t){if(t==null)return{save:newSave(),bad:false};try{const o=JSON.parse(t);if(!o||typeof o!=='object'||Array.isArray(o)||o.v!==1)throw 0;const s={...newSave(),...o};if(s.g!==0&&!GR[s.g]?.sub.calc)s.g=2;s.sub=Object.fromEntries(SUB.map(k=>[k,s.g&&GR[o.sub?.[k]]?.sub[k]?o.sub[k]:s.g]));s.ie=fixIe(o.ie,s.steps);s.dan=fixDan(o.dan);if(!TK){naosu(s,o.mura||null);s.turi=Koto.fix(o.turi)}s.mono=Mono.fixMono(o.mono,s);s.tomo=Mono.fixTomo(o.tomo);s.pad=o.pad==='os'?'os':'';s.oto=o.oto==='off'?'off':'';s.nm=nameFix(o.nm);s.hikae=/^\d{4}-\d\d-\d\d$/.test(o.hikae)?o.hikae:'';return{save:s,bad:false}}catch{return{save:newSave(),bad:true}}}
const learned=(s,a,b)=>(s.kuku[a+'x'+b]?.ok||[]).length>=2;
// skip＝おうちの人が「もうできる」にした段
const danDone=(s,a)=>{if(s.skip[a])return true;for(let b=1;b<=9;b++)if(!learned(s,a,b))return false;return true};
function pickKuku(s,day,rnd=Math.random){
 const out=[],has=new Set(),put=(a,b)=>{const k=a+'x'+b;if(out.length<6&&!has.has(k)){has.add(k);out.push([a,b])}};
 const all=ORDER.every(a=>danDone(s,a));
 // 復習は6問のうち4問まで
 const use=k=>all||!s.skip[k[0]];[...dueList(s.kuku,day,use),...weakOne(s.kuku,day,use)].slice(0,4).forEach(k=>put(...k.split('x').map(Number)));
 const wait=k=>!!s.kuku[k]?.due,seen=k=>s.kuku[k]?.ok?.includes(day);
 // 最後にやった日に、まちがいもヒントだけの正解も無ければ、全部の段からばらばらに。そうでなければ、まだ1回も正解していないものを段の順に
 const F=Object.values(s.kuku),last=F.reduce((m,f)=>(f.last||'')>m?f.last:m,''),good=last&&!F.some(f=>f.last===last&&(!f.ok.length||f.due&&!f.gap));
 const L=ORDER.filter(a=>!s.skip[a]).flatMap(a=>[1,2,3,4,5,6,7,8,9].map(b=>[a,b])),f=x=>s.kuku[x.join('x')];
 if(!good)for(const x of L)if(!f(x)?.ok.length&&!f(x)?.due)put(...x);
 // ばらばらに出すときも、まだおぼえていないもの、おぼえたもの、今日もうやったものの順。あした復習するものは最後
 const late=x=>f(x)?.due&&!f(x).gap?3:f(x)?.last===day?2:learned(s,...x)?1:0;L.map(x=>[late(x),rnd(),x]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).forEach(x=>put(...x[2]));
 while(out.length<6)put(ORDER[Math.floor(rnd()*ORDER.length)],1+Math.floor(rnd()*9));
 return out}
function answerKuku(s,a,b,{ok,hint},day){tumi(s,'calc',ok);mark(s.kuku[a+'x'+b]||(s.kuku[a+'x'+b]={ok:[],due:null,gap:0,miss:0}),ok,hint,day)}
// 復習の決まり：まちがえたら次の日。ヒントなしで合格するまで毎日。合格したら1週間後にもう一度。それもできたら終わり
// まちがえずにおぼえたもの（ちがう日に2回）も、1週間後に1回たしかめる
function mark(f,ok,hint,day){const now=f.due&&f.due<=day,old=f.ok.length>1;f.last=day;
 if(!ok){f.miss++;f.gap=0;f.due=addDays(day,GAP[0]);return}
 if(hint){if(now||(old&&!f.due)){f.gap=0;f.due=addDays(day,GAP[0])}return}
 if(!old&&!f.ok.includes(day))f.ok.push(day);
 if(now){f.gap++;f.due=f.gap<GAP.length?addDays(day,GAP[f.gap]):null}
 else if(!f.due&&!old&&f.ok.length>1){f.gap=1;f.due=addDays(day,GAP[1])}}
// きょう復習するもの。まだ合格していないものが先、つぎに1週間後のたしかめ
const dueList=(o,day,use)=>Object.keys(o).filter(k=>o[k].due&&o[k].due<=day&&use(k)).sort((x,y)=>(o[x].gap>0)-(o[y].gap>0)||(o[x].due<o[y].due?-1:o[x].due>o[y].due?1:0));
// 苦手：2回以上まちがえたことがあるもの。復習が終わったあとも、1週間以上あけて1日1つ混ぜる
const weakOne=(o,day,use)=>Object.keys(o).filter(k=>o[k].miss>1&&!o[k].due&&o[k].ok.length>1&&(o[k].last||'')<=addDays(day,-7)&&use(k)).sort((x,y)=>(o[x].last||'')<(o[y].last||'')?-1:(o[x].last||'')>(o[y].last||'')?1:o[y].miss-o[x].miss).slice(0,1);
// ── 漢字：復習が先（1字は練習中か新しい字に残す）、つぎに練習中の字、それから新しい字 ──
const knows=(s,k)=>(s.kanji[k]?.ok||[]).length>=2;
// kset[字]：'first'＝先に出す、'known'＝もうできる（出さない）
// all＝今のレベルの字。pool＝復習に出してよい字（前のレベルの字も入る）
function pickKanji(s,day,all,pool=all){const st=k=>s.kset[k],A=all.filter(k=>st(k)==='first'),B=all.filter(k=>!st(k)),list=[...A,...B],out=[],put=k=>{if(out.length<G(s,'kanji').kanji&&!out.includes(k))out.push(k)},f=k=>s.kanji[k];
 const has=new Set(pool),use=k=>has.has(k)&&st(k)!=='known';[...dueList(s.kanji,day,use),...weakOne(s.kanji,day,use)].slice(0,G(s,'kanji').kanji-1).forEach(put);
 for(const later of[false,true])for(const l of[A,B]){l.filter(k=>f(k)&&!knows(s,k)&&(later||!f(k).due&&f(k).last!==day)).forEach(put);if(!later)l.filter(k=>!f(k)).forEach(put)}
 const old=k=>f(k)?.last||'';for(const l of[list,all])for(const k of[...l].sort((x,y)=>old(x)<old(y)?-1:old(x)>old(y)?1:0))put(k);
 return out}
function answerKanji(s,k,{ok,hint},day){tumi(s,'kanji',ok);const f=s.kanji[k]||(s.kanji[k]={ok:[],due:null,gap:0,miss:0});mark(f,ok,hint,day)}
const answerCalc=(s,id,{ok,hint},day)=>(tumi(s,'calc',ok),mark(s.calc[id]||(s.calc[id]={ok:[],due:null,gap:0,miss:0}),ok,hint,day));
// ── おはなし：復習の日はそれを1問、なければ今の段階の続き ──
// 出す順：はじめからある問題2つに、あとで足した問題を1つ混ぜる
const jun=s=>{const{story:N,moto=N}=G(s,'story'),B=Math.min(N,moto),o=[];let x=B;for(let i=0;i<B;i++){o.push(i);if(i%2&&x<N)o.push(x++)}while(x<N)o.push(x++);return o},
// かさ・長さを出さない設定のときは、おはなしの水と長さの問題（KASA）も とばす。番号は変えない
nuki=(s,id)=>!!s.dan?.tani&&s.sub.story===2&&!!root.KASA?.has(id),imaI=(s,lv)=>{const o=jun(s);let i=s.at[lv]|0;for(let n=0;n<o.length&&nuki(s,`${lv}-${o[i%o.length]}`);n++)i++;return i},ima=(s,lv)=>{const o=jun(s);return`${lv}-${o[imaI(s,lv)%o.length]}`};
function pickStory(s,day){const r=Object.entries(s.again).filter(([i,f])=>f.due<=day&&!nuki(s,i)).sort((x,y)=>(x[1].gap>0)-(y[1].gap>0)||(x[1].due<y[1].due?-1:1))[0];return r?r[0]:ima(s,s.lv)}
function answerStory(s,id,{miss,hint},day){const lv=+id[0];tumi(s,'story',!miss&&hint<4);if(id===ima(s,lv))s.at[lv]=imaI(s,lv)+1;s.story++;s.log=[...s.log,[day,lv,hint,miss?1:0]].slice(-30);
 const f=s.again[id];// 答えまで見たとき（ヒント4）も、まだ合格にしない
 if(miss||hint>=4)s.again[id]={due:addDays(day,GAP[0]),gap:0};else if(f&&f.due<=day){f.gap++;if(f.gap<GAP.length)f.due=addDays(day,GAP[f.gap]);else delete s.again[id]}
 if(lv!==s.lv)return;s.up=!miss&&!hint?s.up+1:0;s.down=hint>=4?s.down+1:0;
 if(s.up>=3){s.up=s.down=0;s.lv=Math.min(5,s.lv+1)}else if(s.down>=2){s.up=s.down=0;s.lv=Math.max(1,s.lv-1)}}
// ── 教科ごとにレベルを変える：島・服・九九・計算・漢字の記録はそのまま。おはなしの進みだけレベルごとに分ける ──
const PART=()=>({lv:1,up:0,down:0,at:{},again:{},log:[]});
function setSub(s,k,g){const o=s.sub[k],t=s.today;if(o===g||!SUB.includes(k)||!GR[g]?.sub[k])return;
 if(k==='story'){const d=t.done.story||t.done.soc||t.done.sci;delete t.done.story;delete t.done.soc;delete t.done.sci;t.s=t.r=null;if(d)t.done[g===7?'soc':'story']=true;if(o)s.past[o]=Object.fromEntries(Object.keys(PART()).map(n=>[n,s[n]]));Object.assign(s,PART(),s.past[g]);delete s.past[g]}
 s.sub[k]=g;if(s.dan){s.dan.r[k]=[];delete s.dan.agari[k]}if(k==='kanji'){if(o>=1)s.kmae=o;t.k=t.j=null;if(t.done.koku){delete t.done.koku;t.done.kanji=true}}
 if(k==='calc'){t.q=t.c=t.e=t.m=null;const d=t.done.kuku||t.done.tani||t.done.calc||t.done.eng||t.done.math;delete t.done.kuku;delete t.done.calc;delete t.done.eng;delete t.done.math;delete t.done.tani;if(d)t.done[jobs(s)[0]]=true}}
// はじめに学年を選んだとき：3つとも同じ所から始める
const setGrade=(s,g)=>{if(!GR[g]?.sub.calc)return;SUB.forEach(k=>setSub(s,k,g));s.g=g};
// ── おうちの人の画面 ──
const setLevel=(s,n)=>{s.lv=Math.min(5,Math.max(1,n|0));s.up=s.down=0};
// 設定を変えたとき、まだ始めていない今日の問題は選び直す
const repick=s=>{for(const k of['q','k','c',...Object.values(QK)])if(s.today[k]&&!s.today[k].i)s.today[k]=null};
// 苦手：まちがえた回数が多く、まだ直っていないものを5つまで
const weak=(o,skip=()=>false)=>Object.entries(o).filter(([k,f])=>f.miss>0&&(f.due||f.ok.length<2)&&!skip(k)).sort((a,b)=>b[1].miss-a[1].miss).slice(0,5).map(([k,f])=>[k,f.miss]);
// 記録の控え：縮めて文字にする。とちゅうで切れた文字は、もどすときにはじく
// 控えを取ったほうがよいか：はじめては3日、そのあとは前の控えから5日 遊んだら知らせる
const hikaeDue=s=>s.days.filter(d=>d>s.hikae).length>=(s.hikae?5:3);
const pipe=async(d,t)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(t)).arrayBuffer());
// 体験版は おはなしが少なく、くり返すと進みが先へ行きすぎる。本編で とばさないように、数を合わせる
async function pack(s){if(TK)s={...s,at:Object.fromEntries(Object.entries(s.at).map(([k,n])=>[k,Math.min(n,TK.story)]))};const b=await pipe(new TextEncoder().encode(JSON.stringify(s)),new CompressionStream('gzip'));let t='';for(const c of b)t+=String.fromCharCode(c);return'SHIMA2.'+btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+'.'}
async function unpack(t){try{const m=String(t).replace(/\s/g,'').match(/SHIMA2\.([\w-]+)\./);if(!m)return null;const b=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),r=parseSave(new TextDecoder().decode(await pipe(b,new DecompressionStream('gzip'))));if(r.bad||!GR[r.save.g])return null;
 const s=r.save,n=newSave();for(const k in n)if(typeof s[k]!==typeof n[k]||Array.isArray(s[k])!==Array.isArray(n[k])||s[k]===null)return null;s.today={day:String(s.today.day||''),done:s.today.done||{},built:!!s.today.built};return s}catch{return null}}
// 3つ終わるたびに1周。1日に何周でもできる（built は、前の版で1周終わったしるし）
const roll=(s,day)=>{if(s.today.day!==day||s.today.built)s.today={day,done:{},built:false};return s.today};
function finishJob(s,job,day){const t=roll(s,day);t.done[job]=true;s.mono.star++;if(!s.days.includes(day))s.days.push(day);if(jobs(s).filter(j=>t.done[j]).length>=3){t.done={};s.steps++;if(!s.ie.n){s.ie.wait=true;return{built:true,pick:true}}const koji=erabi(s).length>0;if(koji)s.mura.wait=true;return{built:true,koji,gift:nextSlot(s)?'':gift(s)}}return{built:false}}
const SITES=[['花畑',5],['ツリーハウス',5],['とうだい',5],['つぎの島',3]];
// はしが できたら、つぎの島に住む子たち（家を建てる前の版の島）
const TONARI=['K','Ne','Si'];
// 島ぜんぶの すすみぐあい。はじめの1回は 自分の家
function site(s){if(!s.ie.n)return{name:'家',at:0,need:1};if(TK)return{name:'',at:0,need:0};const n=nokoru(s),r=n.i+n.j+n.s,need=IE.order.length+JUU.length+ISL;return r?{name:'島',at:Math.max(0,need-r),need}:{name:'',at:0,need:0}}
// 島の工事は、いま どこか
function basho(s){let n=s.ie.isl;for(const [name,need] of SITES){if(n<need)return{name,at:n,need};n-=need}return{name:'',at:0,need:0}}
// ── 村 ── 工事のたびに「自分の家のつづき・住人の家・島の工事」から1つ選ぶ。きのこの家は ほしで買う
// l＝家の場所14こ（島ごとに 3・4・4・3）。''＝あき地、'k0'〜'k5'＝きのこの家のしゅるい、ほかは住んでいる子の記号
// iru＝島にいる子、sima＝行ける島の数、kg＝きのこの家ごとの 買った家具、wait＝まだ選んでいない
const MURA=14,SAKAI=[3,7,11,14],KINOKO=3,JUU=['H','O','He','C','Au','Na','Ag','Fe','K','Ne','Si'];
const KIE=['赤い 水玉の 家','せの 高い 家','ひらたい 家','光る 家','ふたごの 家','切りかぶの 家'];
const KAGU=[['しきもの',1],['小さな ベッド',2],['テーブル',2],['きのこの いす',1],['だんろ',3],['びんの たな',2],['本だな',2],['ランプ',1],['ひかりの かざり',1],['お花',1],['なかまの ベッド',2]];
const kie=x=>typeof x==='string'&&/^k[0-5]$/.test(x),simaOf=i=>SAKAI.findIndex(n=>i<n)+1,aki=m=>m.l.findIndex((x,i)=>!x&&i<SAKAI[m.sima-1]);
// 行ける島の家が ぜんぶ うまったら、次の島へ行けるようになる
const hiraku=m=>{if(m.sima<4&&aki(m)<0)return++m.sima;return 0};
// 記録を読む。v:2 より前の島は、つぎのように引きつぐ：
//  はじめに勝手に建っていた きのこの家（l の1番目）は なくす。選んで建てた家は のこす（自分の島から順に。入りきらない分は つぎの島から先へ）
//  つぎの島に できていた きのこの家（工事22・23回目）は、つぎの島の 入れる家にする。家具も そろえておく。はしを作り始めていたら、はしは できあがり
// 住人への プレゼント [名前, ほし]。okuri.js と同じ順
const OKURI={H:[['ぼうえんきょう',2],['ロケット',3],['たいようの かざり',1]],O:[['うきわと ボール',1],['しんじゅの 貝',3],['ふねの かじ',2]],He:[['ふうせんの 犬',2],['ききゅうの オルゴール',3],['たこ',1]],C:[['木の 汽車',1],['木馬',3],['はと時計',2]],Au:[['金の トロフィー',2],['金の 鳥かご',3],['王さまの 絵',1]],Na:[['3だんの ケーキ',3],['パンの かご',1],['フライパンの 時計',2]],Ag:[['小さな ふん水',3],['うさぎの うえ木',2],['ちょうの かざり',1]],Fe:[['ロボットの 犬',3],['赤い 車',2],['しんごうき',1]],K:[['にわとりと ひよこ',3],['スイカ',1],['みつばちの 時計',2]],Ne:[['ギター',2],['ゲームき',3],['流れ星の 明かり',1]],Si:[['ふくろうの おきもの',2],['すな時計',1],['水しょうの 時計',3]]};
// 家の外の かざり [名前, ほし]。soto.js と同じ順。1回買うと、どの家の前にも おける。mura.so={g:買った物, o:{家:[左,右]}}（ie＝自分の家、-1＝なし）
const SOTO=[['明かり',3],['花だん',3],['ポスト',3],['はた',4],['かざぐるま',4],['ふうせん',4],['ねこの おきもの',4],['雪だるま',5]],SORA=2;
const sotoIe=s=>[...(s.ie.n?['ie']:[]),...s.mura.l.filter(Boolean)];
const fixSoto=(o,ie)=>{const g=[...new Set(Array.isArray(o?.g)?o.g:[])].filter(i=>Number.isInteger(i)&&SOTO[i]),r={};for(const k of ie){const v=o?.o?.[k];if(!Array.isArray(v))continue;const a=[0,1].map(q=>g.includes(v[q])?v[q]:-1);if(a[0]===a[1])a[1]=-1;if(a.some(i=>i>=0))r[k]=a}return{g,o:r}};
// おくと どうなるか。もうある物は しまう。あいている方へ、なければ 左と入れかえる
const sotoTame=(s,k,i)=>{const a=[...(s.mura.so.o[k]||[-1,-1])],q=a.indexOf(i),e=a.indexOf(-1);if(q>=0)a[q]=-1;else a[e<0?0:e]=i;return a};
function sotoOku(s,k,i){const m=s.mura?.so;if(!m?.g.includes(i)||!sotoIe(s).includes(k))return false;const a=sotoTame(s,k,i),o={...m.o};if(a.some(x=>x>=0))o[k]=a;else delete o[k];m.o=o;return true}
function sotoKau(s,k,i){const m=s.mura?.so,c=SOTO[i]?.[1];if(!m||!c||m.g.includes(i)||s.mono.star<c||!sotoIe(s).includes(k))return false;s.mono.star-=c;m.g=[...m.g,i];return sotoOku(s,k,i)}
// 花火は 何回でも。にじは 買った日は ずっと 出ている（mura.ni＝その日）
function hanabi(s){if(!s.mura||s.mono.star<SORA)return false;s.mono.star-=SORA;return true}
const nijiAru=(s,day)=>!!s.mura&&s.mura.ni===day;
function niji(s,day){if(!s.mura||nijiAru(s,day)||s.mono.star<SORA)return false;s.mono.star-=SORA;s.mura.ni=day;return true}
const uri=x=>kie(x)?KAGU:OKURI[x]||[];
function fixMura(o,s){const m=newMura(),mae=o?.v!==2,L=Array.isArray(o?.l)?o.l:[],n=s.ie.isl;m.wait=o?.wait===true;
 if(!mae){L.slice(0,MURA).forEach((x,i)=>{if((kie(x)||JUU.includes(x))&&!m.l.includes(x))m.l[i]=x});m.sima=num(o.sima,1,4);for(const x of m.l)if(x){const g=[...new Set(Array.isArray(o.kg?.[x])?o.kg[x]:[])].filter(i=>uri(x)[i]);if(kie(x)||g.length)m.kg[x]=g}}
 else{let k=0;const kk=()=>{const x='k'+k++;m.kg[x]=KAGU.map((_,i)=>i);return x},K=Math.min(6,MURA-new Set(L.filter(x=>JUU.includes(x))).size),D=Math.min(K,n>22?3:n>21?1:0);for(let i=0;i<D;i++)m.l[3+i]=kk();if(n>5)m.sima=2;
  for(const x of L[0]==='k'?L.slice(1):L){const i=m.l.indexOf('');if(i>=0&&(x==='k'?k<K:JUU.includes(x)&&!m.l.includes(x)))m.l[i]=x==='k'?kk():x}}
 m.l.forEach((x,i)=>{if(x)m.sima=Math.max(m.sima,simaOf(i))});while(hiraku(m));
 const iru=Array.isArray(o?.iru)?['H','O',...o.iru]:juuIe(s);m.iru=JUU.filter(x=>iru.includes(x)||m.l.includes(x));m.so=fixSoto(o?.so,sotoIe({ie:s.ie,mura:m}));if(typeof o?.ni==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.ni))m.ni=o.ni;return m}
function naosu(s,o=s.mura){const mae=o?.v!==2,n=s.ie.isl;s.mura=fixMura(o,s);s.ie.isl=mae?n<6?n:n<11?5:n<21?n-5:[16,16,16,17,18][n-21]:Math.min(ISL,n);if(!erabi(s).length)s.mura.wait=false;return s}
// 建てられる物の のこりの数（i＝自分の家、j＝住人の家、s＝島の工事、k＝きのこの家）
const nokoru=s=>{const l=s.mura.l,k=l.filter(kie).length,a=l.filter(x=>!x).length;return{i:IE.order.length-s.ie.n,k:Math.min(a,Math.max(0,KINOKO-k)),j:Math.min(a,JUU.length-l.filter(x=>JUU.includes(x)).length),s:ISL-s.ie.isl}};
// つぎの島の工事は、つぎの島へ行けるように なってから
const erabi=s=>{if(TK||!s.mura)return[];const n=nokoru(s);return['i','j','s'].filter(q=>n[q]>0&&(q!=='s'||s.ie.isl<15||s.mura.sima>1))};
// 選んだ物を建てる。住人の家には、まだ家のない子から だれか1人。neu＝はじめて来た子、hiraku＝新しく行けるようになった島
function koji(s,q,rnd=Math.random){const m=s.mura;if(!m?.wait||!erabi(s).includes(q))return null;m.wait=false;if(q==='i'){s.ie.wait=true;return{q}}if(q==='s'){s.ie.isl++;return{q}}
 const L=JUU.filter(x=>!m.l.includes(x)),who=L[Math.floor(rnd()*L.length)],neu=!m.iru.includes(who),i=aki(m);m.l[i]=who;if(neu)m.iru=JUU.filter(x=>x===who||m.iru.includes(x));return{q,who,neu,i,hiraku:hiraku(m)}}
// ── ほしで買う きのこの家 ── 1けん目は50こ、あとは100こ。同じ しゅるいは1つまで。中の家具は、家ごとに買う
// つりの えさ：ほし1こで 3こ
const esaKau=s=>{if(!s.turi||s.mono.star<1||s.turi.e+Koto.ESA>999)return false;s.mono.star--;Koto.esa(s.turi);return true};
const kieNe=s=>s.mura.l.some(kie)?100:50;
function kieKau(s,t){const m=s.mura,x='k'+t,c=m&&kieNe(s);if(!m||!s.ie.n||!KIE[t]||m.l.includes(x)||nokoru(s).k<1||s.mono.star<c)return null;const i=aki(m);s.mono.star-=c;m.l[i]=x;m.kg[x]=[];return{who:x,i,hiraku:hiraku(m)}}
function kaguKau(s,x,i){const m=s.mura;if(!x||!m?.l.includes(x))return false;const g=m.kg[x]||[],c=uri(x)[i]?.[1];if(!c||g.includes(i)||s.mono.star<c)return false;s.mono.star-=c;m.kg[x]=[...g,i];return true}
// ── 住人 ── 水素と酸素は はじめから。あとの子は、住人の家を建てると 住みつく（mura.iru）。juuIe＝前の版の決まり（自分の家の形から）。体験版と、前の版の記録に使う
// きのこの仲間の数：はじめは2人。工事が1つ進むたびに1人ふえて、12人まで（友達の島は 家と工事の数から）
// 2026-12-25 までに遊んでいた島は、はじめから12人いた。その子たちは へらさない
const nakama=s=>s.days?.some(d=>d<='2026-12-25')?12:Math.min(12,2+(s.steps??Object.keys(s.ie.pick).length+s.ie.isl+(s.mura?.l.filter(Boolean).length||0)));
const juuIe=s=>{const l=look(s);return['H','O',...(l.size>=0?['He']:[]),...(l.roof>=0?['C']:[]),...(l.wall>=0?['Au']:[]),...(l.win>=0?['Na']:[]),...(l.yard>=0?['Ag']:[]),...(l.extra>=0?['Fe']:[]),...(s.ie.isl>=10?TONARI:[])]},juu=s=>TK?juuIe(s):s.mura?.iru||juuIe(s),ie=s=>s.mura?.l||[];
// きょうの おねがい：1日1つ。まだ やっていない しごとを だれかが たのむ。{k:だれ, j:しごと, ok:できた}
function nega(s,day){const t=roll(s,day),J=jobs(s),n=t.nega;if(n&&(n.ok||J.includes(n.j)&&!t.done[n.j]))return n;const l=J.filter(j=>!t.done[j]),K=juu(s),d=s.days.length;return t.nega=l.length?{k:n?.k||K[d%K.length],j:l[(d+1)%l.length],ok:false}:null}
// しごとが終わったとき：たのまれていた物なら、ほしを もう1こ。だれが喜んだかを返す
function kanau(s,job,day){const n=roll(s,day).nega;if(!n||n.ok||n.j!==job)return'';n.ok=true;s.mono.star++;return n.k}
const T={1:'いんいちが いち,いんにが に,いんさんが さん,いんしが し,いんごが ご,いんろくが ろく,いんしちが しち,いんはちが はち,いんくが く',
2:'にいちが に,ににんが し,にさんが ろく,にしが はち,にご じゅう,にろく じゅうに,にしち じゅうし,にはち じゅうろく,にく じゅうはち',
3:'さんいちが さん,さんにが ろく,さざんが く,さんし じゅうに,さんご じゅうご,さぶろく じゅうはち,さんしち にじゅういち,さんぱ にじゅうし,さんく にじゅうしち',
4:'しいちが し,しにが はち,しさん じゅうに,しし じゅうろく,しご にじゅう,しろく にじゅうし,ししち にじゅうはち,しは さんじゅうに,しく さんじゅうろく',
5:'ごいちが ご,ごに じゅう,ごさん じゅうご,ごし にじゅう,ごご にじゅうご,ごろく さんじゅう,ごしち さんじゅうご,ごは しじゅう,ごっく しじゅうご',
6:'ろくいちが ろく,ろくに じゅうに,ろくさん じゅうはち,ろくし にじゅうし,ろくご さんじゅう,ろくろく さんじゅうろく,ろくしち しじゅうに,ろくは しじゅうはち,ろっく ごじゅうし',
7:'しちいちが しち,しちに じゅうし,しちさん にじゅういち,しちし にじゅうはち,しちご さんじゅうご,しちろく しじゅうに,しちしち しじゅうく,しちは ごじゅうろく,しちく ろくじゅうさん',
8:'はちいちが はち,はちに じゅうろく,はちさん にじゅうし,はちし さんじゅうに,はちご しじゅう,はちろく しじゅうはち,はちしち ごじゅうろく,はっぱ ろくじゅうし,はっく しちじゅうに',
9:'くいちが く,くに じゅうはち,くさん にじゅうしち,くし さんじゅうろく,くご しじゅうご,くろく ごじゅうし,くしち ろくじゅうさん,くは しちじゅうに,くく はちじゅういち'};
const READ={};for(const a in T){READ[a]={};T[a].split(',').forEach((t,i)=>READ[a][i+1]=t)}
// 島の夜：夕方6時から 朝5時まで
const yoruJi=h=>h>=18||h<5;
const api={yoruJi,esaKau,SOTO,SORA,sotoIe,sotoTame,sotoOku,sotoKau,hanabi,niji,nijiAru,OKURI,uri,basho,erabi,nokoru,koji,ie,naosu,kie,simaOf,SAKAI,KIE,KAGU,kieNe,kieKau,kaguKau,MURA,ISL,GR,tumi,nakama,juu,TONARI,nega,kanau,hikaeDue,ORDER,SUB,QK,mark,jobs,setSub,setGrade,dayKey,addDays,newSave,parseSave,nameFix,nameIdeas,learned,danDone,pickKuku,answerKuku,roll,finishJob,site,IE,look,slotKey,nextSlot,choose,owned,change,giftName,giftLeft,READ,knows,pickKanji,answerKanji,answerCalc,dueList,weakOne,pickStory,answerStory,setLevel,repick,weak,pack,unpack};
if(typeof module!=='undefined')module.exports=api;else root.Core=api;
})(typeof window!=='undefined'?window:globalThis);
