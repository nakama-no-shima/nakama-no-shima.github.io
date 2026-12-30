// 画面の流れ：しごとを選ぶ → 九九／漢字／おはなし → 仲間が木をはこぶ → 工事
{
// TK＝体験版。家は1段階、友達の島は無し、つづきの案内がつく
const TK=globalThis.TAIKEN,$=i=>document.getElementById(i),TS=globalThis.TAMESI,today=()=>Core.dayKey(new Date(Date.now()+(TS?.hi||0)*864e5));
let pool,S4,ST4,E7,Z7,kanjiN,KANJI,STROKES,DATA,save,mode='load',lock=false,run=0,job=null;

// ── 記録 ──
const who=Who.make({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}),keep=()=>{if(!who.write(save))location.reload();else ato1()};
// ネットにも残す：しごとの終わり、画面を離れるとき、ほかは1分たってから。古い画面からは送らない
const net=Net.make({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)}),okuru=()=>{clearTimeout(netT);netT=0;if(net.on&&who.ok()&&save?.g&&!who.stale())return net.push(who.cur(),save)},ato1=()=>{if(net.on&&!netT)netT=setTimeout(okuru,60000)};let netT=0;addEventListener('online',()=>{okuru();osh()});
// お知らせ：開いたことと、今日勉強したことを伝える（入れているスマホだけ。1日に多くて2回）
const osirase=Osirase.make({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)}),osh=()=>{if(save?.g)osirase.sync(save.days.includes(today()))};
// 同じ島を2つの画面で開いていて、ほかで進んでいたら、新しい記録で開き直す
const sinsen=()=>who.stale()&&(location.reload(),true);
addEventListener('storage',()=>{if(!document.hidden)sinsen()});for(const e of['pageshow','focus'])addEventListener(e,sinsen);
// 使う人やレベルが変わったら、問題を入れかえる
const brand=()=>{const n=save.nm||'なかまの島';$('nm').textContent=n;document.title=$('hometitle').content=TS?n+' おためし版':TK&&!save.nm?n+' 体験版':n};
// 音の入・切（ホームの右上）
const otoBtn=()=>{const off=save.oto==='off';Oto.set(!off);$('otobtn').className=off?'off':'';$('otobtn').setAttribute('aria-pressed',!off)};
const use=s=>{save=s;brand();otoBtn();const g=s.sub.kanji||2;S4=s.sub.calc!==2;ST4=s.sub.story!==2;E7=s.sub.calc===7;Z7=s.sub.story===7;kanjiN=GRADES[g].kanji;KANJI=KANJIS[g];pool=Object.keys(KANJIS).filter(n=>n<=g).flatMap(n=>KANJIS[n]);DATA=Object.fromEntries(pool.map(k=>[k[0],k]));fude()};
// 書き順は、今のレベルまでの分だけ読みこむ
const yomi={},fude=()=>{const g=save.sub.kanji||0;return Promise.all([...document.querySelectorAll('script[data-n]')].filter(e=>e.dataset.n<=g).map(e=>yomi[e.dataset.n]||(yomi[e.dataset.n]=new Promise((ok,ng)=>{const s=document.createElement('script');s.src=e.getAttribute('src');s.onload=ok;s.onerror=()=>{yomi[e.dataset.n]=0;s.remove();ng()};document.head.append(s)})))).then(()=>{STROKES=Object.assign({},...Object.values(STROKE));return true},()=>false)};
use(who.read());

// ── 共通 ──
// かなの練習中は、案内の漢字もひらがなにする
const isKana=k=>/^[ぁ-んァ-ヶー]+$/.test(k),isEi=k=>/^[A-Za-z]+$/.test(k),yasa=t=>mode==='kanji'&&job?.k&&isKana(job.k)?t.replace(/手本/g,'てほん').replace(/[見書字入正]/g,c=>({見:'み',書:'か',字:'じ',入:'はい',正:'ただ'})[c]):t;
const say=t=>{t=t&&yasa(t);$('say').innerHTML=t;$('say').hidden=!t;Oto.play(Oto.of(t))};
const hush=()=>{run++;if(self.speechSynthesis)speechSynthesis.cancel()};
// もんだいの上の帯：もどる・名前・すすみぐあい
// もどるボタン：どの画面でも、左上・オレンジ・矢印。行き先を書く
const mo=(t='島へ もどる',id='owari')=>`<button id="${id}" class="mo"><svg viewBox="0 0 32 32"><path d="M19 8l-8 8 8 8"/></svg>${t}</button>`;
const qh=(t,q,u='もん')=>`<div class="qh">${mo('島へ','back')}<div class="mid">${t}${q?`<div class="bar"><i style="width:${q.i/q.list.length*100}%"></i></div>`:''}</div>${q?`<span class="ato">あと ${q.list.length-q.i}${u}</span>`:''}${utusu()}</div>`;
// ── この もんだい、へん？ ── 出した問題を2つまでおぼえておき、選んだわけを送る
const hou=Houkoku.make({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},TS?'tame':TK?'tai':'hon');let deta=[];
const houId=()=>{const q=job.q,x=q?.list?.[q.i],t=v=>v==null?'':String(v);if(Array.isArray(x))return[`kuku.${x[0]}x${x[1]}`,t(x[0]*x[1])];if(mode==='kanji')return['kanji.'+job.k,t(DATA[job.k]?.[2])];if(q?.list)return x?.m!==undefined?[`${job.k}.${x.id}.${x.m}`,t(job.p.a)]:[`calc${save.sub.calc}.${x.id}`,t(x.a)];return[`story${save.sub.story}.${q.id}`,t(q.f?q.f+' ＝ '+q.a:`${q.a} ${q.op} ${q.b}`)]};
// 帯を作るたびに呼ばれる。文は、画面ができてから写す
const utusu=()=>{if(!hou.on||!job)return'';const[i,a]=houId(),s={i,a:a.slice(0,100),q:''};queueMicrotask(()=>{s.q=Houkoku.bun($('main').innerHTML);if(deta.at(-1)?.i===s.i&&deta.at(-1).a===s.a)deta.pop();deta=[...deta,s].slice(-2)});return'<button id="hen" aria-label="この もんだいが へんだと 知らせる"><svg viewBox="0 0 32 32"><path d="M9 27V6M9 7h14l-3 5 3 5H9"/></svg>へん？</button>'};
const houTojiru=()=>{$('hou').hidden=true;$('hen')?.focus({preventScroll:true})};
function houkoku(n=deta.length-1){const s=deta[n];if(!s)return;kb.blur();$('hou').hidden=false;$('hou').innerHTML=`<div class="in"><div class="top">${mo('もどる','houx')}<h2>どこが へん？</h2></div>${deta.length>1?`<div class="row">${['1つ前の もんだい','今の もんだい'].map((t,i)=>`<button id="hs${i}" aria-pressed="${i===n}">${t}</button>`).join('')}</div>`:''}<p class="mi"></p><div class="wake">${Houkoku.WAKE.map((t,i)=>`<button id="hw${i}">${t}</button>`).join('')}</div><p class="sub">おすと、作った人に とどきます。名前は 送りません。</p></div>`;
 document.querySelector('#hou .mi').textContent=s.q;$('houx').onclick=houTojiru;for(const i of[0,1])if($('hs'+i))$('hs'+i).onclick=()=>houkoku(i);
 Houkoku.WAKE.forEach((_,i)=>$('hw'+i).onclick=async()=>{const box=document.querySelector('#hou .wake');box.innerHTML='<p class="sub">おくっています…</p>';const ok=await hou.okuru(s,i+1);box.innerHTML=`<p class="ari">教えてくれて ありがとう！${ok?'<br>作った人に とどいたよ':'<br>つながったら とどけるね'}</p>`;document.querySelector('#hou .row')?.remove();document.querySelector('#hou .in>.sub').remove()});$('houx').focus({preventScroll:true})}
document.addEventListener('click',e=>{if(e.target.closest('#hen'))houkoku()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('hou').hidden)houTojiru()});hou.nagasu();addEventListener('online',hou.nagasu);
const app=(id,pic,name,small='',c='')=>`<button class="app ${c}" id="${id}"><b style='background-image:url(${PIC[pic]})'></b><span>${name}${small?`<small>${small}</small>`:''}</span></button>`;
// 「かさ・長さ」の絵（計量カップと、ものさし）
PIC.tani=`"data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x2='0' y2='1'><stop stop-color='#d9f6ea'/><stop offset='1' stop-color='#a5e0cb'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/><g transform='rotate(-14 50 50)'><rect x='14' y='66' width='74' height='17' rx='5' fill='#ffd36e'/><rect x='14' y='78' width='74' height='5' rx='2.5' fill='#eab546'/><path d='M22 66v8M31 66v5M40 66v8M49 66v5M58 66v8M67 66v5M76 66v8' stroke='#7a5410' stroke-width='2.6' stroke-linecap='round'/></g><path d='M66 29h9a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7h-9' fill='none' stroke='#fff' stroke-width='6'/><path d='M29 18h39v34a8 8 0 0 1-8 8H37a8 8 0 0 1-8-8z' fill='#fff'/><path d='M34 34h29v17a5 5 0 0 1-5 5H39a5 5 0 0 1-5-5z' fill='#6fb4f2'/><path d='M34 34q7-4 14 0t15 0v5H34z' fill='#94cbfa'/><path d='M52 27h8M55 35h5M52 43h8M55 50h5' stroke='#2b3f7e' stroke-width='2.4' stroke-linecap='round'/></svg>").replace(/'/g,'%27')}"`;
const dans=()=>CALC.decor(save);
const SEI={g:'女の子',b:'男の子'};
const hosi=()=>`<span class="hosi">★ ${save.mono.star}</span>`;
$('otobtn').onclick=()=>{save.oto=save.oto==='off'?'':'off';keep();otoBtn();say(save.oto?'音を けしたよ':'音が 出るよ')};
$('d_nm').onclick=()=>{if(mode==='home')nameIsle()};
function title(){const l=who.list();$('lv').textContent=TS?'おためし版':TK?'体験版':l.length>1&&!save.nm?l.find(x=>x.id===who.cur()).label:''}
Scene.hook.walk=()=>{if(mode==='home'||mode==='tanken')say('')};
// たんけん：下の画面を消して、島を広く見ながら歩く
function tanken(){if(lock||mode!=='home')return;mode='tanken';document.body.classList.add('tan');Scene.explore(true);say(save.mono.on.fuku===7?'海を おすと およげるよ<br>島を おすと もどれるよ':`じめんを おすと 歩くよ<br>なぞると まわりが 見えるよ${Core.look(save).size<0?'':'<br>'+(L=>L[Math.floor(Math.random()*L.length)])(['家の ドアを おすと 入れるよ',...Scene.suberu()?['すべり台を おすと すべれるよ']:[],...Scene.bura()?['ブランコを おすと のれるよ']:[],...okuAru(save)?['外の かいだんを おすと 屋上だよ']:[]])}`)}
// 目線の切りかえ：島・家の中・屋上・友達の島で、キャラの目から見る
// ── 住人と話す ── [名前, ことば…]。まちがったことは書かない。順番に出す
const JUU={H:['すいそ','ぼくは すいそ。げんその 1番だよ！','げんその 中で いちばん かるいんだ。ふわふわ〜','さんそと くっつくと、水に なるんだよ。','たいようは、ほとんど ぼくの なかまで できてるんだって。'],
 O:['さんそ','さんそだよ。みんなが すう 空気の 中に いるよ。','すいそと くっつくと、水に なるの。なかよしなんだ。','火が もえるのを てつだうよ。','げんその 8番だよ。おぼえてね！','魚は、水に とけた わたしを すっているんだよ。'],
 He:['ヘリウム','ヘリウムだよ〜。空気より かるいから うくんだ〜','ほかの 子と くっつかないの。のんびりが すき〜','げんその 2番だよ〜。となりは すいそ〜','たいようの 光を しらべて 見つかったんだよ〜','ふうせんの ガスは すっちゃ だめだよ。いきが できなくなるからね。'],
 Au:['きん','ずっと ピカピカ。わたし、さびないのよ。','たたくと、とっても うすく のびるのよ。すごいでしょ？','小さくても ずっしり おもいのよ。','げんその 79番よ。','スマホの 中にも ちょっぴり いるのよ。'],
 Fe:['てつ','力しごとは まかせて！','雨の日は にがて…。さびちゃうんだ。','じしゃくに くっつくよ。ペタッ！','げんその 26番だよ。','みんなの 血の 中にも ちょっぴり いるんだよ。'],
 C:['たんそ','なんでも 作れるよ！ えんぴつの しんにも ぼくが いるんだ。','げんその 6番だよ！','頭の ダイヤモンドも、ぜんぶ ぼくで できてるんだ。すごいでしょ？','木も 紙も パンも、ぼくが 入ってるよ。','へやを かえたく なったら「もようがえ」を おしてみて。'],
 Ne:['ネオン','ふわぁ…。夜に なったら 本気 出す…','げんその 10番…。むにゃ…','電気を ながすと、オレンジがかった 赤に 光るんだ。','ほかの子と くっつかないの。ヘリウムと おなじ なかまだよ。','夜の かんばんで 光ってるの、見たこと ある？'],
 Na:['ナトリウム','いらっしゃい！ 今日も おいしいもの 作るよ！','しおの 中に いるんだ。りょうりには かかせないよ！','水に さわると シュワシュワ あわが 出ちゃう！ うわぁっ！','やわらかい きんぞくなんだ。ナイフで 切れちゃうくらい。','げんその 11番！ ほんものは あぶないから さわらないでね。'],
 Si:['ケイそ','ほっほっ。すなや 石の 中には、わしが たくさん おるよ。','げんその 14番じゃ。','スマホや ゲームきが 考える 所は、わしで できておる。','すいしょうは、わしと さんそで できて おるんじゃ。','ガラスも、もとは すななんじゃよ。'],
 Ag:['ぎん','お花は いかが？ わたしは ぎんよ。','きんぞくの 中で、いちばん 電気を 通すのは わたしなの。','げんその 47番よ。金さんには まけないわ。','かがみの うらにも わたしが ぬって あるのよ。','ほうっておくと くすんじゃうの。ときどき みがいてね。'],
 K:['カリウム','バナナ たべる？ わたしが たくさん 入ってるよ！','やさいや 花が 元気に そだつように、てつだってるんだ！','げんその 19番だよ！','みんなの 体が うごくのにも、わたしが いるんだよ。','もえると むらさき色の ほのおに なるの。ほんものは さわっちゃ だめだよ。']},juuN={};let ginN=0;
// あたらしく来た子を しょうかいする。mae＝前からいた子
async function kita(mae){const l=Core.juu(save),neu=l.filter(j=>!mae.includes(j));for(const j of neu){Scene.setJuu(l.filter(q=>mae.includes(q)||neu.indexOf(q)<=neu.indexOf(j)),[j]);Scene.home();$('main').innerHTML='<h2>あたらしい なかま</h2>';say(`${j==='He'?'空から':'浜から'} だれか きたよ…`);await Scene.wait(3600);Scene.cheer(1.4);say(`「${juuNa(j)}」が 島に 住みつきました！`);await Scene.wait(3000)}}
const juuNa=k=>JUU[k][0],iu=(k,t)=>`<b>${juuNa(k)}</b><br>${t}`,negai=()=>{const n=save.g?Core.nega(save,today()):null;Scene.negau(n&&!n.ok&&mode!=='visit'?n.k:'');return n};
Scene.hook.juu=(k,uchi)=>{if(!['home','tanken','visit','houmon'].includes(mode))return;const n=mode==='visit'?null:negai();if(n&&!n.ok&&n.k===k&&!juuN.q){juuN.q=1;return say(iu(k,`おねがい！ 「${jobNm(n.j)}」を やってほしいな。<br>おれいに ほしを もう 1こ あげるよ`))}juuN.q=0;if(k==='Ag'&&mode!=='visit'&&!uchi){if(ginN){ginN=0;Scene.migaku();Scene.cheer(1.2);return say(iu(k,'ピカピカに なったわ。ありがとう！'))}if(Scene.kusumi()>.5){ginN=1;return say(iu(k,'ちょっと くすんじゃった…。<br>もう 1回 さわって、みがいてくれない？'))}}else ginN=0;const l=JUU[k];juuN[k]=(juuN[k]|0)%(l.length-1)+1;say(iu(k,l[juuN[k]]))};
let meOn=false,meCan=false;Scene.hook.me=()=>{const c=['tanken','ie','oku','visit','houmon'].includes(mode);if(c!==meCan){meCan=c;document.body.classList.toggle('mesel',c)}return c&&meOn};
Scene.hook.mesen=on=>{document.body.classList.toggle('me',on);$('mebtn').setAttribute('aria-pressed',on);$('metx').textContent=on?'はなれて 見る':'キャラの目';nub(0,0)};
Scene.hook.zoom=()=>meCan;const zm=k=>{Oto.play('tap');Scene.zoom(k)};$('zin').onclick=()=>zm(1.35);$('zout').onclick=()=>zm(1/1.35);
Scene.hook.seki=n=>{document.body.classList.toggle('bura',n==='おりる');$('seki').textContent=n;$('seki').hidden=!n};$('seki').onclick=()=>{Oto.play('tap');say('');Scene.seki()};
// ブランコ：ほかの ボタンを おしたら、先に おりる
Scene.hook.bura=m=>say(m?'わあ、いちばん たかい！':'画面を おすと 大きく ゆれるよ');document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!['seki','mebtn','otobtn','tanbtn'].includes(b.id))Scene.buraOriru()},true);
$('mebtn').onclick=()=>{meOn=!meOn;Oto.play('tap');say(!meOn?'':'なぞると まわりが 見えるよ<br>'+(document.body.classList.contains('bura')?'おすと 大きく ゆれるよ':'左下の まるを うごかすと 歩くよ'))};
const nub=(x,y)=>{$('stick').firstChild.style.transform=`translate(${x*34}px,${y*34}px)`;Scene.stick(x,-y)};
{const el=$('stick');let id=null;const mv=e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/40,y=(e.clientY-b.top-b.height/2)/40,n=Math.max(1,Math.hypot(x,y));nub(x/n,y/n)};
 el.onpointerdown=e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;el.setPointerCapture(id);say('');mv(e)};el.onpointermove=e=>{if(e.pointerId===id)mv(e)};el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===id){id=null;nub(0,0)}}}
$('tanbtn').onclick=tanken;$('tanend').onclick=()=>{if(mode==='tanken')home()};

// ── 数を入れる：スマホと同じ並びのボタンか、スマホのキーボード（おうちの人の画面で選ぶ）──
const kb=$('kb'),os=()=>save.pad==='os';let padMax=6,padDot=false;
const put=t=>{t=t.normalize('NFKC').replace(/[,、。]/g,'.').replace(/[^\d.]/g,'');if(!padDot)t=t.replace(/\./g,'');t=t.replace(/^\./,'0.').replace(/(\..*)\./g,'$1').slice(0,padMax);job.text=t;const b=document.querySelector('.ab')||$('ansbox');if(b)b.textContent=t;if(kb.value!==t)kb.value=t};
const pad=dot=>os()?'<button id="kbon">キーボードを 出す</button>':`<div id="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button id="n${n}">${n}</button>`).join('')}${dot?'<button id="dot" aria-label="小数点">.</button>':'<span></span>'}<button id="n0">0</button><button id="del" aria-label="1つ けす"><svg viewBox="0 0 32 32"><path d="M11 8h15v16H11l-7-8zM15 13l6 6M21 13l-6 6"/></svg></button></div>`;
const padOn=(max,dot)=>{padMax=max;padDot=dot;put('');if(os()){if(document.activeElement!==kb)kb.focus({preventScroll:true});$('kbon').onclick=()=>{kb.blur();kb.focus({preventScroll:true})};return}
 const add=c=>{if(!lock&&job.text.length<max)put(job.text+c)};for(let n=0;n<10;n++)$('n'+n).onclick=()=>add(n);if(dot)$('dot').onclick=()=>{if(!job.text.includes('.'))add('.')};$('del').onclick=()=>{if(!lock)put(job.text.slice(0,-1))}};
kb.oninput=()=>{if(!job||lock)kb.value=job?.text||'';else put(kb.value)};kb.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('go')?.click()}};
// パソコンのキーボード：数字ボタンが出ているときは、そのまま打てる。Enterで こたえる、Backspaceで 1つ けす
document.addEventListener('keydown',e=>{if(!$('pad')||!$('oya').hidden||!$('hou').hidden||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
 const n=/^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]??/^\d$/.exec(e.key)?.[0],b=n!==undefined&&!e.shiftKey?'n'+n:{'.':'dot',Backspace:'del',Enter:'go'}[e.key];if(!b||!$(b))return;e.preventDefault();if(!(e.repeat&&b==='go'))$(b).click()});
// ボタンをおしても、キーボードは出したままにする
document.addEventListener('mousedown',e=>{if(document.activeElement===kb&&e.target.closest('button'))e.preventDefault()});
{const vv=self.visualViewport,f=()=>{const on=document.activeElement===kb&&innerHeight-vv.height>120;document.body.classList.toggle('kbd',on);document.body.style.height=on?vv.height+'px':'';if(on){scrollTo(0,0);$('go')?.scrollIntoView({block:'nearest'})}};if(vv){vv.addEventListener('resize',f);vv.addEventListener('scroll',f);kb.addEventListener('blur',f)}}

// ── しごとを選ぶ ──
let tan=false;
// 家が大きくなるまでに のこっている しごと。同じのを くり返しても進まないので、名前で知らせる
const jobNm=j=>CHU1.NAME[j]||{kuku:'九九',tani:'かさ・長さ',calc:save.sub.calc===1?'けいさん':'計算',kanji:jiSel()?'もじ':save.sub.kanji===1?'かん字':'漢字',story:'おはなし'}[j];
const nokori=()=>{const l=Core.jobs(save),d=save.today.done,r=l.filter(j=>!d[j]);return{n:3-(l.length-r.length),names:l.length>3?'':r.map(j=>`「${jobNm(j)}」`).join('')}};
const ato=()=>{const{n,names}=nokori();return n>2?'3しゅるい すると':names?`あと${names}で`:`ちがう ${save.sub.calc===2?'しごと':'きょうか'}を あと ${n}つで`};
// noko＝部屋から出た所に そのまま いる（たんけんの つづき）
function home(msg,noko){tan=false;document.body.classList.remove('tan');Scene.explore(false);kb.blur();memo(false,true);mode='home';lock=false;job=null;hush();Scene.clear();$('panel').className='';if(!save.g)return chooseGrade();if(!save.sei)return chooseSei();Core.roll(save,today());Scene.setNiji(Core.nijiAru(save,today()));keep();title();if(Scene.sima()>2&&!noko)Scene.home();if(save.ie.wait)return erabu();if(save.mura?.wait)return koujiE();negai();
 const d=save.today.done,left=(q,n)=>q?q.list.length-q.i:n,N0=save.sub.calc===3?7:6,n=left(S4?save.today.c:save.today.q,N0),k=left(save.today.k,kanjiN),jobs=Core.jobs(save),[first,,last]=jobs,some=jobs.some(j=>d[j]),p=Core.site(save),card=(id,pic,name,left)=>app('j_'+id,pic,name,d[id]?'もっと やる':left,d[id]?'done':some?'tugi':''),
  // 中1の教科は q5、ほかは けいさん・漢字・おはなし。出すのは、今の設定にあるものだけ
  q5=(k,pic=k)=>{if(!jobs.includes(k))return'';const N=CHU1.N(k),z=left(save.today[Core.QK[k]],N);return card(k,pic,CHU1.NAME[k],z<N?`あと ${z}問`:z+'問')},
  cards=[q5('koku'),q5('math','calc'),q5('eng'),E7?'':card(first,'calc',save.sub.calc===1?'けいさん':S4?'計算':'九九',n<N0?`あと ${n}もん`:N0+'もん'),jobs.includes('tani')?(z=>card('tani','tani','かさ・長さ',z<5?`あと ${z}もん`:'5もん'))(left(save.today.c,5)):'',q5('sci'),q5('soc'),card('kanji','kanji',jiSel()?'もじ':save.sub.kanji<1?GRADES[save.sub.kanji].name:save.sub.kanji===1?'かん字':'漢字',k<kanjiN?`あと ${k}字`:kanjiN+'字'),Z7?'':card('story','story','おはなし','1もん')];
 $('panel').className='home';title();$('main').innerHTML=`<div class="wd" style="background-image:url(${PIC.bg})"><div><div class="px t">${p.name?p.name+(p.name.length>3?'':'づくり'):TK?'家の 1段目':'島'}</div>${p.name?`<div class="px big">${p.at}<small> / ${p.need}</small></div>`:'<div class="px big fin">かんせい</div>'}</div><div><p>${who.ok()?(!save.ie.n?`${ato()}<br>じぶんの 家を たてられるよ`:p.name?ato()+'<br>つぎの 工事を えらべるよ':TK?'ほしを あつめて<br>きがえを しよう':Core.giftLeft(save)?ato()+'<br>もようがえの ものが もらえるよ':'すきなだけ<br>あそんでね'):'この画面では<br>きろくが のこりません'}</p>${p.name&&p.need<8?`<div class="pip">${Array.from({length:p.need},(_,i)=>`<i class="${i<p.at?'on':''}"></i>`).join('')}</div>`:''}<button id="d_hosi" aria-label="ほし ${save.mono.star}こ。こうかんする"><b>★ ${save.mono.star}</b>こうかん<svg viewBox="0 0 32 32"><path d="M13 8l8 8-8 8"/></svg></button></div></div>
<div class="apps${jobs.includes('tani')?' yon':''}">${cards.join('')}</div>
<div class="dock">${app('d_ie','heya','家の 中')}${app('d_kyara',save.sei+0,'きがえ')}${app('d_moyo','deco','もようがえ')}${TK?app('d_tomo','story','つづき'):app('d_tomo','tomo','ともだち')}</div>`;
 $('d_hosi').onclick=koukan;$('d_moyo').onclick=()=>moyo();$('d_kyara').onclick=()=>kyara();$('d_ie').onclick=ie;$('d_tomo').onclick=TK?tsuzuki:tomo;
 for(const j of jobs)if(Core.QK[j])$('j_'+j).onclick=()=>quiz(j);if(!E7)$('j_'+first).onclick=S4?calc4:kuku;if($('j_tani'))$('j_tani').onclick=calc4;$('j_kanji').onclick=()=>jiSel()?moji():kanji();if(!Z7)$('j_'+last).onclick=ST4?story4:story;const ni=net.info(who.cur()),nk=net.on&&!ni?.off,hk=!TK&&(nk?!!ni?.at&&!ni.mita&&save.days.length>1:Core.hikaeDue(save));$('oyabtn').classList.toggle('hikae',hk);say(msg===undefined?hk?`おうちの人に「${nk?'あいことばを のこしてね':'ひかえを とってね'}」と<br>つたえてね`:'じめんを タップすると 歩くよ':msg)}
// ── 家を選ぶ・もようがえ ──
const IE=Core.IE,tsugi=()=>{const k=Core.nextSlot(save);return k&&IE.head[k]},FIRST='さいしょ',nameOf=(k,i)=>i===3?FIRST:IE.name[Core.slotKey(save,k)][i],setIe=f=>Scene.setHouse(Core.look(save),f);
const pics=(k,ids,lock)=>{const l=Core.look(save),ok=ids.filter(i=>!lock(i)),ph=Scene.photos(ok.map(i=>({...l,[k]:i})),l,k);return`<div class="pic">${ids.map(i=>lock(i)?'<button disabled><i>？</i>ひみつ</button>':`<button id="p${i}" aria-pressed="false"><img alt="" src="${ph[ok.indexOf(i)]}">${nameOf(k,i)}</button>`).join('')}</div>`};
const mark=n=>document.querySelectorAll('.pic button[id]').forEach(b=>b.setAttribute('aria-pressed',b.id==='p'+n));
// しごとが3つ終わったら：3つの中から1つ
function erabu(){const k=Core.nextSlot(save);let c=-1;mode='erabu';lock=true;$('panel').className='';title();Scene.focus(true);
 $('main').innerHTML=`<h2>${IE.head[k]}を えらぼう</h2>${pics(k,[0,1,2],()=>false)}<button id="kime" disabled>これに する</button>`;say('おすと、島の 家で ためせるよ');
 for(const i of[0,1,2])$('p'+i).onclick=()=>{if(c===i)return;c=i;mark(i);Scene.setHouse({...Core.look(save),[k]:i},k);say(nameOf(k,i));$('kime').disabled=false};
 $('kime').onclick=async()=>{if(c<0)return;const n=nameOf(k,c),mae=Core.juu(save);if(!Core.choose(save,c))return;keep();title();setIe();$('main').innerHTML=`<h2>${n}に きまり！</h2>`;say(Core.nextSlot(save)||TK?`${n}が できた！`:'家が かんせい！');Scene.cheer(1.6);await Scene.wait(2400);Scene.focus(false);await kita(mae);home(TK?'中に 入れるよ。やねや かべの つづきは 本編で できるよ':k==='size'?'じぶんの 家が できた！ 中に 入れるよ。<br>★で「きのこの 家」も かえるよ':k==='wall'?'かべの 色は「もようがえ」で かえられるよ':tsugi()?'きれいに なったね！':'家は「もようがえ」で かえられるよ')}}
// 自分の家が 建ったあとの工事：自分の家のつづき・住人の家・島の工事 から1つ
const KOJI={i:'じぶんの 家',j:'住人の 家',s:'島の 工事'},SIMAN=['','じぶんの島','つぎの島','お花の島','森の島'];
// 島の家が いっぱいになって、つぎの島へ行けるようになった
const hirakeru=async n=>{if(!n)return;$('main').innerHTML=`<h2>${SIMAN[n]}へ 行けるよ！</h2>`;say(`家が いっぱいに なったから、<br>${n===2?'つぎの島へ はしを かけよう！':'なかまが あたらしい 島を 見つけたよ！'}`);await Scene.wait(2400);const f=()=>{Scene.setBuild(save.ie.isl,n,true);title()};if(n===2)await Scene.carry(()=>{f();say('はしが できた！ わたってみよう！')},'h');else{f();say(`「${SIMAN[n]}」だよ！<br>ふねに のって 行けるよ`);await Scene.miseru(n)}};
function koujiE(){let c='';mode='erabu';lock=true;$('panel').className='';title();Scene.home();const L=Core.erabi(save),n=Core.nokoru(save),b=Core.basho(save),k=Core.nextSlot(save),lk=Core.look(save);
 $('main').innerHTML=`<h2>つぎは なにを つくる？</h2><div class="pic">${L.map(q=>`<button id="k_${q}" aria-pressed="false"><img alt="" src="${q==='i'?Scene.photos([{...lk,[k]:0}],lk,k)[0]:Scene.ieFoto(q==='j'?'_':'s')}">${KOJI[q]}<small>${q==='s'?`${b.name} ${b.at}/${b.need}`:q==='i'?`つぎは ${tsugi()}`:`あと ${n.j}けん`}</small></button>`).join('')}</div><button id="kime" disabled>これに する</button>`;say('ざいりょうが そろったよ！');
 for(const q of L)$('k_'+q).onclick=()=>{c=q;for(const x of L)$('k_'+x).setAttribute('aria-pressed',x===q);$('kime').disabled=false;say({i:`じぶんの 家の「${tsugi()}」を えらべるよ`,j:'だれが 住むかは できてからの おたのしみ！<br>中に 入れるよ',s:`${b.name}の つづきを つくるよ`}[q])};
 $('kime').onclick=async()=>{const r=c&&Core.koji(save,c);if(!r)return;keep();title();if(r.q==='i')return erabu();mode='build';const l=Core.ie(save);$('main').innerHTML=`<h2>${KOJI[c]}を つくろう！</h2>`;say('なかまが 木を はこぶよ');
  if(r.q==='s'){const i=save.ie.isl;await Scene.carry(()=>{Scene.setBuild(i,save.mura.sima,true);title();say(DONE[i-1])},i);return home('')}
  const na=juuNa(r.who);await Scene.carry(()=>{Scene.setMura(l.map((x,j)=>j===r.i?'_':x),r.i);say('住人の 家が できた！')},0,r.i,async()=>{say('だれが くるかな…？');await Scene.wait(2200);Scene.setMura(l);Scene.setJuu(Core.juu(save));Scene.deru(r.i,r.who);Scene.cheer(1.6);$('main').innerHTML=`<h2>${r.neu?'あたらしい なかま':'おひっこし'}</h2>`;say(r.neu?`「${na}」が 住みつきました！`:`「${na}」の 家に なりました！`);await Scene.wait(3600)});await hirakeru(r.hiraku);home(`「${na}」の 家を おすと 中に 入れるよ`)}}
// ── ほしで きのこの家を たてる ──
function kinokoya(){let c=-1;mode='hosi';lock=true;title();$('panel').className='';const m=save.mura,ne=Core.kieNe(save),n=Core.nokoru(save).k,few=ne-save.mono.star;
 $('main').innerHTML=`<div class="top">${mo('こうかんへ')}<h2>きのこの 家</h2>${hosi()}</div><div class="pic mi">${Core.KIE.map((x,i)=>{const a=m.l.includes('k'+i);return`<button id="p${i}" aria-pressed="false" ${a?'disabled':''}><img alt="" src="${Scene.ieFoto('k'+i)}">${x}${a?'<small>たてたよ</small>':''}</button>`}).join('')}</div><button id="kime" disabled>${!n?'もう いっぱい たてたよ':few>0?`あと ★${few}こで たてられるよ`:`★${ne}こで たてる`}</button>`;
 say(n?`あと ${n}けん たてられるよ。<br>中の 家具は すこしずつ そろえよう`:'家の 中で 家具を そろえよう');$('owari').onclick=()=>{mode='home';koukan()};
 Core.KIE.forEach((x,i)=>{if(!$('p'+i).disabled)$('p'+i).onclick=()=>{c=i;mark(i);say(x);$('kime').disabled=few>0||!n}});
 $('kime').onclick=async()=>{const r=c>=0&&Core.kieKau(save,c);if(!r)return;keep();title();mode='build';$('main').innerHTML='<h2>きのこの 家を つくろう！</h2>';say('なかまが 木を はこぶよ');Scene.home();await Scene.carry(()=>{Scene.setMura(Core.ie(save),r.i);say(`「${Core.KIE[c]}」が できた！`)},0,r.i);await hirakeru(r.hiraku);home('きのこの 家を おすと 中に 入れるよ。<br>中で 家具を かえるよ')}}
// 家の外の かざり：1回買うと、どの家の前にも おける。1つの家に 2つまで
function sotoE(k,sl=0){mode='hosi';lock=true;title();$('panel').className='';const L=Core.SOTO,ies=Core.sotoIe(save),na=x=>x==='ie'?'じぶんの 家':Core.kie(x)?Core.KIE[x[1]]:juuNa(x)+'の 家';let c=-1;const moto=()=>Scene.setSoto(save.mura.so.o);Scene.sotoMi(k);
 const draw=()=>{const a=document.querySelector('.sc')?.scrollLeft||0,m=save.mura.so,now=m.o[k]||[],p=c<0?0:L[c][1],few=p-save.mono.star;
  $('main').innerHTML=`<div class="top">${mo('こうかんへ')}<h2>外の かざり</h2>${hosi()}</div><div class="tabs s">${ies.map(x=>`<button id="t_${x}" aria-pressed="${x===k}">${na(x)}</button>`).join('')}</div>${yaji(L.map(([x,n],i)=>`<button id="p${i}" aria-pressed="${c===i||now.includes(i)}"><img alt="" src="${Scene.ieFoto('z'+i)}">${x}${m.g.includes(i)?`<small>${now.includes(i)?'おいてるよ':'おけるよ'}</small>`:`<small class="ne">★ ${n}</small>`}</button>`).join(''))}<button id="kime" ${c<0||few>0?'disabled':''}>${c<0?m.g.length===L.length?'すきな ものを おいてね':'すきな ものを おしてね':few>0?`あと ★${few}こで かえるよ`:`★${p}こで かう`}</button>`;
  const sc=document.querySelector('.sc'),tb=document.querySelector('.tabs.s');sc.scrollLeft=a;yajiT(sc);tb.scrollLeft=sl;tb.onscroll=()=>sl=tb.scrollLeft;const e=$('t_'+k),x=e.offsetLeft-tb.offsetLeft;if(x<sl+20||x+e.offsetWidth>sl+tb.clientWidth-20)tb.scrollLeft=x-60;
  $('owari').onclick=()=>{moto();Scene.sotoMi('');mode='home';koukan()};for(const x of ies)$('t_'+x).onclick=()=>{if(x===k)return;moto();sotoE(x,sl)};
  L.forEach(([x],i)=>$('p'+i).onclick=()=>{moto();if(save.mura.so.g.includes(i)){const ari=now.includes(i);c=-1;Core.sotoOku(save,k,i);keep();moto();say(ari?`「${x}」を しまったよ`:`「${x}」を おいたよ`);if(!ari)Oto.play('ton')}else if(c===i)c=-1;else{c=i;Scene.setSoto({...save.mura.so.o,[k]:Core.sotoTame(save,k,i)});say('ためしに おいてみたよ。<br>かうと どの家にも おけるよ')}draw()});
  $('kime').onclick=()=>{if(c<0||!Core.sotoKau(save,k,c))return;keep();const n=L[c][0];c=-1;moto();Scene.cheer(1.2);say(`「${n}」を かったよ！<br>ほかの 家にも おけるよ`);Oto.play('hoshi');draw()}};
 draw();say('1つの 家に 2つまで おけるよ。<br>もう1回 おすと しまえるよ')}
// 花火と にじ
function soraE(){mode='hosi';lock=true;title();$('panel').className='';let c=-1;const e=[['hana','花火'],['niji','にじ']];for(const[k]of e)PIC[k]=PIC[k]||Soto.e(k);
 const draw=()=>{const ari=Core.nijiAru(save,today()),few=Core.SORA-save.mono.star;$('main').innerHTML=`<div class="top">${mo('こうかんへ')}<h2>花火・にじ</h2>${hosi()}</div><div class="pic mi" style="grid-template-columns:1fr 1fr">${e.map(([k,n],i)=>`<button id="p${i}" aria-pressed="${c===i}" ${i&&ari?'disabled':''}><img alt="" src="${PIC[k]}">${n}<small${i&&ari?'>きょうは 出ているよ':` class="ne">★ ${Core.SORA}`}</small></button>`).join('')}</div><button id="kime" ${c<0||few>0?'disabled':''}>${few>0?`あと ★${few}こで 見られるよ`:c<0?'見たい ほうを おしてね':`★${Core.SORA}こで ${c?'にじを 出す':'花火を あげる'}`}</button>`;
  $('owari').onclick=()=>{mode='home';koukan()};e.forEach(([,n],i)=>$('p'+i).onclick=()=>{c=i;say(i?'にじは きょう ずっと 出ているよ':'花火は なんかいでも 見られるよ');draw()});
  $('kime').onclick=async()=>{if(c<0)return;if(c?!Core.niji(save,today()):!Core.hanabi(save))return;keep();mode='build';title();if(c){$('main').innerHTML='<h2>にじが 出たよ！</h2>';say('');await Scene.nijiMi();return home('きょうは ずっと にじが 見えるよ')}
   $('main').innerHTML=`<h2>花火だよ！</h2><div class="row">${mo('おわる','hana_x')}</div>`;say('');$('hana_x').onclick=()=>Scene.hanabiYame();await Scene.hanabi();soraE();say('きれいだったね！<br>また 見る？')}};
 draw();say('島の 空に あげよう')}
// 家の中で買う。きのこの家＝家具、住人の家＝プレゼント。おすと ためしに置いて、買うと そのまま残る
const OREI={H:['わぁ、星が 見える！ よるが たのしみだよ。','かっこいい！ ロケットの ねんりょうにも、ぼくが つかわれるんだよ。','たいようだ！ ぼくの なかまが いっぱい いる 所だよ。'],
 O:['ありがとう！ これで 海で あそぼうね。','きれいな しんじゅ…。たからものに するね。','せんちょうさんに なった 気分！ ありがとう。'],
 He:['わ〜い、犬さんだ〜。なかよく するね〜','ふわふわ うごいてる〜。ずっと 見ていられる〜','たこだ〜。風の 日に いっしょに あげよ〜'],
 C:['シュッポッポ！ 木の おもちゃ、大すきなんだ。','のって あそべるよ！ きみも のってみて！','はとが 出てくる 時計だ！ しくみが 気になるなあ。'],
 Au:['まあ、ピカピカ！ わたしに ぴったりね。','かわいい 小鳥さん。だいじに するわね。','すてきな 絵！ かべに かざると りっぱだわ。'],
 Na:['うわぁ、3だんの ケーキ！ みんなで 食べよう！','やきたての いい におい！ ありがとう！','フライパンの 時計だ！ 料理の 時間が わかるね。'],
 Ag:['水の 音って、おちつくわね。ありがとう。','うさぎの 形の 木なのね。だいじに そだてるわ。','ちょうが お花に あそびに きたみたい。'],
 Fe:['ワンワン！ おれと おなじ ロボットだ！ うれしいぜ。','かっこいい 車だ！ ピカピカに みがくぞ。','赤は 止まれ、青は すすめ、だな！'],
 K:['ひよこちゃん、かわいい！ 毎日 お世話するね。','スイカ！ わたしも 中に 入ってるんだよ。','はちさんの 時計だ！ お花畑の なかまだね。'],
 Ne:['おぉ…ギター。夜に なったら ひくよ…','ゲームき…！ 目が さめた…','流れ星…。ねがいごと、しなくちゃ…'],
 Si:['ほっほっ、本の 上に ふくろうとは、よく 見て おるのう。','すなも ガラスも、わしの なかまなんじゃよ。','水しょうの 力で うごく 時計も あるんじゃよ。']};
function uchiKau(k){const q=Core.kie(k),L=Core.uri(k),kg=()=>save.mura.kg[k]||[];let c=-1;const yame=()=>{if(c>=0)Scene.uchiKagu(c,false);c=-1};
 const draw=()=>{const a=document.querySelector('.sc')?.scrollLeft||0,g=kg(),p=c<0?0:L[c][1],few=p-save.mono.star,b=L.map(([x],i)=>`<button id="p${i}" aria-pressed="${c===i}"><img alt="" src="${Scene.ieFoto(q?'g'+i+':'+k[1]:'o'+k+i)}">${x}${g.includes(i)?`<small>${q?'あるよ':'あげたよ'}</small>`:`<small class="ne">★ ${L[i][1]}</small>`}</button>`).join('');
  $('main').innerHTML=`<div class="top">${mo('家を 見る')}<h2>${q?'家具':'プレゼント'}</h2>${hosi()}</div>${q?yaji(b):`<div class="pic mi">${b}</div>`}<button id="kime" ${c<0||few>0?'disabled':''}>${g.length===L.length?q?'ぜんぶ そろったよ！':'ぜんぶ あげたよ！':c<0?q?'ほしい 家具を おしてね':'あげたい ものを おしてね':few>0?`あと ★${few}こで ${q?'かえる':'あげられる'}よ`:`★${p}こで ${q?'かう':'あげる'}`}</button>`;
  const sc=document.querySelector('.sc');if(sc){sc.scrollLeft=a;yajiT(sc)}
  $('owari').onclick=()=>{yame();uchiMain(k)};
  L.forEach(([x],i)=>$('p'+i).onclick=()=>{const m=c;yame();if(g.includes(i))say(q?`「${x}」は もう あるよ`:`「${x}」は もう あげたよ`);else if(m!==i){c=i;Scene.uchiKagu(i,true);say('ためしに おいてみたよ')}draw()});
  $('kime').onclick=()=>{if(c<0||!Core.kaguKau(save,k,c))return;keep();const n=L[c][0],i=c,g=kg();c=-1;if(q)Scene.uchiPal(g.length);else Scene.uchiYorokobu();Scene.cheer(1.2);draw();say(!q?iu(k,OREI[k][i]):g.length===L.length?'家具が ぜんぶ そろったよ！':[1,4,8].includes(g.length)?`「${n}」を かったよ！<br>きのこが あそびに きたよ`:i===4||i===7?`「${n}」を かったよ！<br>おすと 火や 明かりが きえるよ`:`「${n}」を かったよ！`)}};
 draw();say(q?'おすと ためしに おけるよ':'ほしで プレゼントを あげられるよ。<br>おすと ためしに おけるよ')}
// ── きのこの家・住人の家を たずねる ──
const KON={H:'いらっしゃい！ 雲の ベッド、ふわふわだよ。',Na:'いらっしゃい！ ちょうど スープが できた ところだよ！',Si:'ほっほっ。よく 来たのう。すきな 本を 見て いきなさい。',
 O:'いらっしゃい。水そうの 魚を 見て いってね。',He:'いらっしゃ〜い。ふうせんの ベッド、ぷかぷかだよ〜',C:'いらっしゃい！ ここで なんでも 作るんだ。',Au:'ようこそ、わたしの おしろへ。宝ばこ、のぞいてみる？',Ag:'いらっしゃいませ。すきな お花を 見て いってね。',Fe:'いらっしゃい！ こわれた ロボットを なおしてるんだ。',K:'いらっしゃい！ とれたての バナナ、たべてって！',Ne:'ふわぁ…いらっしゃい。ここは いつも 夜なんだ…'},KNK=['ぴょん！','いらっしゃい！','あたたかい スープ のむ？','この 家 だいすき！','きょうも べんきょう えらいね'];let knk=0;
Scene.hook.houmon=(i,k)=>{const v=mode==='visit';if(!v&&!['home','tanken'].includes(mode)||!k||k==='_')return;if(mode==='tanken'){document.body.classList.remove('tan');tan=true}if(!v)mode='houmon';lock=true;title();$('panel').className='';Scene.goUchi(i,k,(v?saki:save).mura?.kg[k]);uchiMain(k,true)};
const uchiMain=(k,hajime)=>{const v=mode==='visit',q=Core.kie(k),kg=(v?saki:save).mura.kg[k]||[];$('main').innerHTML=`<h2>${q?Core.KIE[k[1]]:juuNa(k)+'の 家'}</h2><div class="row${v?'':' two'}">${mo('外へ 出る','h_out')}${v?'':`<button id="h_kagu">${q?'家具を かう':'プレゼント'}</button>`}</div>`;if(hajime)say(q?kg.length?'きのこの なかまの 家だよ。いらっしゃい！':v?'まだ 家具が ないみたい':'まだ からっぽだよ。<br>「家具を かう」で そろえよう':iu(k,KON[k]||'いらっしゃい！'));else say('');$('h_out').onclick=v?()=>tomoSoto():deru;if($('h_kagu'))$('h_kagu').onclick=()=>uchiKau(k)};
Scene.hook.kinoko=()=>say(KNK[knk++%KNK.length]);
// もようがえ：持っているものに変える
const ROOF=['赤','青','むらさき','みどり'],DOT=['#b5472f','#2f6f94','#6d4a92','#3e7a4e'],
KABE=['もとの色','ピンク','水色','ミント','きいろ','ふじ色','オレンジ','ねずみ色'],KDOT=['','#f2a9b6','#9fcdec','#a9dcb8','#f6d877','#c3aee8','#ef9d6c','#7d8aa5'],
// 形のページの下に出す色：[名前, 見本の色, 記録の名前, 言い方]
IRO={roof:[ROOF,DOT,'roof','やね'],wall:[KABE,KDOT,'kabe','かべ']};
function moyo(k){if(!k&&mode!=='home')return;if(TK)return niwaru();const l=Core.look(save),tabs=IE.order.filter(t=>t==='extra'?l.size<3&&l.size>=0&&save.ie.n>5:l[t]>=0);if(!tabs.length)return niwaru();
 k=k||(l.wall>=0?'wall':tabs[0]);const enter=mode!=='moyo';mode='moyo';lock=true;$('panel').className='';if(enter)Scene.focus(true);const c=IRO[k],own=Core.owned(save,k),name={size:'大きさ',roof:'やね・色',wall:'かべ・色',win:'まど',yard:'にわ',extra:'へや'},
  moto=()=>['#b98352','#fbf6ea','#b0563c','#f3e2bd'][Core.look(save).wall],markC=()=>c[0].forEach((_,i)=>$('c'+i).setAttribute('aria-pressed',i===(save[c[2]]|0)));
 $('main').innerHTML=`<div class="top">${mo()}<h2>もようがえ</h2></div><div class="tabs m">${tabs.map(t=>`<button id="t_${t}" aria-pressed="${t===k}">${name[t]}</button>`).join('')}<button id="t_niwa">木や 花</button></div>`+pics(k,own.includes(3)?[0,1,2,3]:[0,1,2],i=>!own.includes(i))+(c?`<p class="ask nuri">${c[3]}の 色</p><div class="nuru">${c[0].map((n,i)=>`<button id="c${i}" aria-label="${n}"><i style="background:${c[1][i]||moto()}"></i></button>`).join('')}</div>`:'');
 mark(l[k]);say(c?`形と 色を えらべるよ`:own.length<3?'「？」は、しごとを すると もらえるよ':'すきな ものを おしてね');$('owari').onclick=()=>{Scene.focus(false);home('')};
 for(const b of document.querySelectorAll('.tabs button'))b.onclick=()=>b.id==='t_niwa'?(Scene.focus(false),niwaru()):moyo(b.id.slice(2));
 if(c){markC();c[0].forEach((n,i)=>$('c'+i).onclick=()=>{save[c[2]]=i;keep();setIe(k);markC();say(`${c[3]}の 色：${n}`)})}
 for(const b of document.querySelectorAll('.pic button[id]'))b.onclick=()=>{const i=+b.id[1];if(!Core.change(save,k,i))return;keep();setIe(k);mark(i);if(k==='wall')$('c0').firstChild.style.background=moto();say(nameOf(k,i));if(k==='size')setTimeout(()=>{if(mode==='moyo'&&$('t_size')?.getAttribute('aria-pressed')==='true'&&!!$('t_extra')!==(Core.look(save).size<3&&save.ie.n>5))moyo('size')},900)}}
// はじめて開いたときだけ：学年、つぎに男の子・女の子を選ぶ
function chooseGrade(){if(TK){Core.setGrade(save,2);use(save);keep();return home()}mode='sei';title();Scene.pair();const l=Object.keys(GRADES).filter(g=>GRADES[g].sub.calc);$('main').innerHTML=`<h2>なん年生？</h2><div class="row two lvs">${l.map(g=>`<button id="g_${g}">${GRADES[g].name}</button>`).join('')}</div><p class="sub">おぼえたら つぎの だんかいに すすめるよ。<br>あとから おうちの人が かえられるよ。</p><button id="modosu">前の島が ある人は こちら（合言葉・控え）</button>${net.on?'<p class="sub">おうちの人へ：記録は、名前を抜いてネットにも残ります。やめるときは「おうちの人の画面」で。</p>':''}`;say('');$('modosu').onclick=modosu;for(const g of l)$('g_'+g).onclick=()=>{Core.setGrade(save,+g);use(save);keep();home()}}
// 記録が消えたとき・新しいスマホやアイコンで始めるとき：はじめの画面から控えを戻す
function modosu(){let got=null;title();$('main').innerHTML=`<div class="top">${mo('もどる')}<h2>前の島に 戻す</h2></div><p class="sub">おうちの人へ：${net.on?'ひらがな12文字の合言葉か、':''}LINEやメモに残した控えを入れてください。</p><textarea id="hkin" rows="4" aria-label="${net.on?'合言葉か控え':'控え'}"></textarea><p class="sub" id="hkmsg" role="status"></p><button id="hkgo">確かめる</button>`;
 $('owari').onclick=chooseGrade;$('hkin').oninput=()=>{got=null;$('hkmsg').textContent='';$('hkgo').textContent='確かめる'};
 $('hkgo').onclick=async()=>{if(got){swap(got.save,got);if(save.sei){Scene.setGuest(null);Scene.near(false);Scene.setSei(save.sei);Scene.setHero(save.mono.on,true)}scrollTo(0,0);return save.nm||!save.sei?home('おかえり！'):nameIsle(true)}const v=$('hkin').value;$('hkgo').disabled=true;const g=await yomitoru(v);if(!$('hkgo'))return;$('hkgo').disabled=false;if(v!==$('hkin').value)return;if(!g)return $('hkmsg').textContent=DAME(g);got=g;$('hkmsg').textContent=`「${g.save.nm||'なかまの島'}」、やった日 ${g.save.days.length}日の記録です。`;$('hkgo').textContent='この島に 戻す'}}
function chooseSei(){mode='sei';title();Scene.pair();$('main').innerHTML='<h2>どっちで あそぶ？</h2><div class="pic">'+['g','b'].map(k=>`<button id="s_${k}"><img alt="" src="${PIC[k+0]}">${SEI[k]}</button>`).join('')+'</div><p class="sub">あとから「きがえ」で かえられるよ。</p>';say('');for(const k of['g','b'])$('s_'+k).onclick=()=>{save.sei=k;keep();Scene.setGuest(null);Scene.near(false);Scene.setSei(k);Scene.setHero(save.mono.on,true);nameIsle(true)}}
// 島の名前：打つと、案がボタンになる。押したら決まり
function nameIsle(first){mode='sei';lock=true;$('panel').className='';title();$('main').innerHTML=`<div class="top">${first?'':mo('島へ','ato')}<h2>島の 名前を つけよう</h2>${first?'<button id="ato">あとで</button>':''}</div><input id="nmin" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="島の名前" placeholder="ここに 名前を 入れてね"><div class="row two" id="nmgo"></div><p class="sub">自分の 名前でも、すきな ことばでも いいよ。${save.nm?'':'<br>'}あとから 左上の 名前を おすと かえられるよ。</p>`;say('');
 const inp=$('nmin'),end=m=>{inp.blur();scrollTo(0,0);home(m)},draw=()=>{$('nmgo').replaceChildren(...Core.nameIdeas(inp.value).map((n,i)=>{const b=document.createElement('button');b.id='nm'+i;b.textContent=n;b.onclick=()=>{save.nm=Core.nameFix(n);keep();brand();Scene.cheer(1.4);end('すてきな 名前だね！')};return b}))};
 inp.value=[...save.nm].slice(0,10).join('');inp.oninput=draw;draw();$('ato').onclick=()=>end()}
const back=()=>{if(!lock)home('')};

// ── 九九 ──
function kuku(){if(lock||mode!=='home')return;const day=today(),t=Core.roll(save,day);if(t.q)t.q.list=t.q.list.filter((x,i)=>i<t.q.i||Array.isArray(x));// 前は、かさ・長さも混ぜていた
 if(!t.q||t.q.i>=t.q.list.length)t.q={list:Core.pickKuku(save,day),i:0};keep();mode='kuku';$('panel').className='';job={day,q:t.q,before:dans(),go:'kuku',step:ask};ask()}
function ask(){const q=job.q;if(q.i>=q.list.length){job.q=null;return finish('kuku')}
 lock=false;Scene.clear();const [a,b,again]=q.list[q.i];Object.assign(job,{a,b,again:!!again,hint:0,miss:0,text:''});
 $('main').innerHTML=`${qh(again?'もういちど':'九九',q)}<div id="eq">${a} × ${b} ＝ <b id="ansbox"></b></div>${pad(false)}<div class="row"><button id="hint">ヒント</button><button id="go">こたえる</button></div>`;
 $('back').onclick=back;padOn(2,false);$('hint').onclick=()=>{if(!lock)kukuHint()};$('go').onclick=kukuAnswer;say(again?'さっきの もんだいだよ':'')}
function kukuHint(pre=''){const {a,b}=job;job.hint=Math.min(3,job.hint+1);if(job.hint===1)Scene.groups({kind:'kuku',per:a,n:b});
 say(pre+[`${a}人ずつ ${b}組 いるよ`,b>1?`${a} × ${b-1} ＝ ${a*(b-1)}　それに ${a}を たすと？`:`${a}が 1つ だよ`,`「${Core.READ[a][b]}」`][job.hint-1]);$('hint').textContent=`ヒント ${job.hint}/3`}
function kukuAnswer(){if(lock||!job.text)return;const {a,b,q}=job;
 if(+job.text===a*b){lock=true;if(!job.miss&&!job.again)Core.answerKuku(save,a,b,{ok:true,hint:job.hint},job.day);q.i++;keep();say(`せいかい！ ${a} × ${b} ＝ ${a*b}`);Scene.cheer(.9);return next(1300)}
 if(!job.miss&&!job.again){Core.answerKuku(save,a,b,{ok:false,hint:job.hint},job.day);q.list.push([a,b,1]);keep()}
 job.miss++;put('');
 if(job.miss<3)return kukuHint('おしい！ ');
 lock=true;say('いっしょに かぞえよう');Scene.groups({kind:'kuku',per:a,n:b});const id=run;
 Scene.count(a,()=>{if(id!==run)return;$('ansbox').textContent=a*b;say(`${a} × ${b} ＝ ${a*b}　「${Core.READ[a][b]}」`);q.i++;keep();next(3200)})}
const next=ms=>{const id=run;setTimeout(()=>{if(id===run&&mode===job?.go)job.step()},ms)};

// 1年生（と、かなの練習中）は、おすたびに ひらがな・カタカナ・かん字から選べる。記録はどれも残る
const jiSel=()=>save.sub.kanji<1||save.g===1&&save.sub.kanji===1;
function moji(){if(lock||mode!=='home')return;mode='moji';$('panel').className='';const now=save.sub.kanji,t=save.today.k,g=now>=1?now:save.kmae||Math.max(1,save.g),L=[...(save.g===1||now===.1||now===.2?[[.1,'ひらがな','あ・が・しょ'],[.2,'カタカナ','ア・ガ・ギョ']]:[]),[g,g===1?'かん字':'漢字',g===1?'一・山・花':GRADES[g].name],...(save.g>1||now===.3?[[.3,'たんい','L・cm・kg']]:[]),[.4,'ABC','アルファベット']];
 $('main').innerHTML=`<div class="top">${mo('島へ','back')}<h2>どれを する？</h2></div><div class="row lvs">${L.map(([n,a,b],i)=>`<button id="m${i}" aria-pressed="${n===now}">${a}<small>${n===now&&t&&t.i?`つづき あと ${t.list.length-t.i}字`:b}</small></button>`).join('')}</div>`;say('');$('back').onclick=back;
 L.forEach(([n],i)=>$('m'+i).onclick=()=>{if(lock)return;Core.setSub(save,'kanji',n);use(save);keep();mode='home';kanji()})}

// ── 漢字：読む → なぞる → 見ないで書く ──
async function kanji(){if(lock||mode!=='home')return;lock=true;const slow=setTimeout(()=>say('じゅんびを しているよ'),400),ok=await fude();clearTimeout(slow);lock=false;if(mode!=='home')return;if(!ok)return say('よみこめなかったよ。電波の いい ところで もういちど おしてね');const day=today(),t=Core.roll(save,day);if(!t.k)t.k={list:Core.pickKanji(save,day,KANJI.map(k=>k[0]),pool.map(k=>k[0])),i:0};keep();mode='kanji';$('panel').className='';job={day,q:t.k,before:dans(),go:'kanji',step:yomu};Scene.clear();yomu()}
const bun=f=>{const [k,s,y]=DATA[job.k],[a,w,b]=s.split(/[{}]/),rub=t=>t.split(' ').map(x=>ruby(x)).join(' ');return`<div id="bun">${rub(a)}<span class="w">${f(w,y,k)}</span>${rub(b)}</div>`};
const head=t=>qh(yasa(t),job.q,yasa('字'));
// ひらがな・カタカナ：絵に合う言葉（正しい書き方）を選ぶ → なぞる → 見ないで書く。「しゃ」などは横に2ます
// 絵文字は端末で形が変わる。うさぎは ねずみに見えることがあるので、自分の絵を使う
// 絵文字に ちょうどよいものが無い言葉の絵 [名前, 絵]
const EZU={
winna:['ウインナー','<g stroke="#8f2f1c" stroke-width="2.6" fill="#d9573a"><path d="M14 40C8 24 24 14 35 24c12 11 26 15 41 12 15-3 21 13 9 20-23 13-59 4-71-16z"/><path d="M12 72c-5-13 9-21 19-13 12 9 27 12 41 8 14-4 21 11 10 18-22 13-59 8-70-13z"/></g><g fill="none" stroke="#8f2f1c" stroke-width="2.8"><path d="M33 34l-6 11M47 41l-5 12M62 44l-3 12M31 68l-6 10M45 74l-4 11M60 76l-2 11"/></g><g fill="none" stroke="#f6a083" stroke-width="3.4"><path d="M20 28c3-4 7-4 10-1M18 65c3-3 6-3 9-1"/></g>'],
seta:['セーター','<g stroke="#a33b4f" stroke-width="2.6" fill="#e8637a"><path d="M35 18L16 30 5 68l15 5 9-24v37h42V49l9 24 15-5-11-38-19-12c-6 9-24 9-30 0z"/></g><g stroke="#a33b4f" stroke-width="2.2" fill="#c94a62"><path d="M35 18c6 9 24 9 30 0l-3-5H38z"/><path d="M29 80h42v8H29zM5 68l-2 7 14 5 3-7zM95 68l2 7-14 5-3-7z"/></g><path d="M30 46l7 7 7-7 6 7 7-7 7 7 6-7" fill="none" stroke="#fff" stroke-width="4"/><path d="M33 64h.1M44 64h.1M56 64h.1M67 64h.1" stroke="#fff" stroke-width="5.500"/>'],
zeri:['ゼリー','<ellipse cx="50" cy="83" rx="42" ry="9" fill="#e8eff8" stroke="#8fa3c0" stroke-width="2.400"/><path d="M29 28c2-9 40-9 42 0l11 50c-8 9-56 9-64 0z" fill="#8fdd7e" fill-opacity=".85" stroke="#3f9a45" stroke-width="2.600"/><ellipse cx="50" cy="28" rx="21" ry="7" fill="#b9f0a9" stroke="#3f9a45" stroke-width="2.200"/><path d="M40 35l-6 45M60 35l6 45" fill="none" stroke="#5dbb5b" stroke-width="2.400"/><path d="M32 42l-5 25" fill="none" stroke="#fff" stroke-width="4.500"/><circle cx="50" cy="19" r="8" fill="#e8455a" stroke="#a02438" stroke-width="2.200"/><path d="M51 11c1-5 5-7 9-7" fill="none" stroke="#5a7f3a" stroke-width="2.600"/>'],
jamu:['ジャム','<path d="M22 33c-6 5-8 9-8 15v36c0 6 4 9 9 9h54c5 0 9-3 9-9V48c0-6-2-10-8-15z" fill="#e0334f" stroke="#8d1c33" stroke-width="2.600"/><path d="M20 15h60v18H20z" fill="#f6f0e2" stroke="#8d1c33" stroke-width="2.600"/><path d="M32 15v18M44 15v18M56 15v18M68 15v18" fill="none" stroke="#e8909d" stroke-width="3"/><rect x="25" y="48" width="50" height="34" rx="5" fill="#fffaf0" stroke="#8d1c33" stroke-width="2"/><path d="M50 78c-10-5-14-12-12-18 3-5 21-5 24 0 2 6-2 13-12 18z" fill="#ee4056" stroke="#a02438" stroke-width="1.800"/><path d="M41 57l5 3 4-6 4 6 5-3" fill="#58a845" stroke="#3b7d30" stroke-width="2"/><path d="M45 64h.1M55 64h.1M50 70h.1" stroke="#ffe08a" stroke-width="3"/>'],
kingyo:['きんぎょ','<g fill="#ff8a4c" stroke="#c4471c" stroke-width="2.400"><path d="M62 50C72 30 88 22 96 27c-2 9-6 15-12 20 7 3 11 9 11 18-10 2-24-3-33-13z"/><path d="M30 34c5-13 21-16 31-9-2 5-3 9-3 13zM38 66c1 9 7 14 15 15 1-6 0-11-3-16z"/></g><path d="M6 50c7-17 24-22 38-19 13 3 21 11 24 19-5 11-16 18-30 18C24 68 12 62 6 50z" fill="#f4502c" stroke="#b5351a" stroke-width="2.600"/><path d="M27 34c5 9 5 22 0 31" fill="none" stroke="#b5351a" stroke-width="2.400"/><path d="M38 42c4 3 4 7 0 10M49 42c4 3 4 7 0 10" fill="none" stroke="#ffb08a" stroke-width="3"/><circle cx="18" cy="46" r="5" fill="#fff" stroke="#b5351a" stroke-width="1.500"/><circle cx="17.500" cy="46" r="2.600" fill="#2a1a1a" stroke="none"/>']};
const USAGI=j=>`<svg class="ezu" viewBox="0 0 100 ${j?112:104}" role="img" aria-label="うさぎ"><g stroke="#8a7f8d" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><g fill="#fff"><path d="M40 42C27 30 24 6 33 3s16 18 15 36z"/><path d="M58 40C58 22 66 1 75 4s6 27-9 39z"/><circle cx="80" cy="84" r="9"/><ellipse cx="53" cy="82" rx="26" ry="19"/><ellipse cx="51" cy="52" rx="27" ry="21"/><ellipse cx="40" cy="98" rx="11" ry="5"/><ellipse cx="66" cy="98" rx="11" ry="5"/></g><g stroke="none"><path d="M40 34C33 25 31 11 34.500 9.500s8 11 9 24z" fill="#f7b3c2"/><path d="M62 34C63 20 69 8 72.500 10s2 15-6 25z" fill="#f7b3c2"/><ellipse cx="40" cy="50" rx="3.400" ry="4.600" fill="#3a2f3a"/><ellipse cx="62" cy="50" rx="3.400" ry="4.600" fill="#3a2f3a"/><circle cx="41.200" cy="48.300" r="1.300" fill="#fff"/><circle cx="63.200" cy="48.300" r="1.300" fill="#fff"/><ellipse cx="32" cy="59" rx="5" ry="3" fill="#fbd0d8"/><ellipse cx="70" cy="59" rx="5" ry="3" fill="#fbd0d8"/><path d="M47.500 55h7L51 59z" fill="#e8798f"/></g><path d="M51 59v3M51 62c-2 3-6 3-7 0M51 62c2 3 6 3 7 0" fill="none" stroke-width="2"/><rect x="48.200" y="63.500" width="5.600" height="5" rx="1" fill="#fff" stroke-width="1.500"/></g>${j?'<path d="M20 108h14M44 110h18M72 108h12" stroke="#7fb3e0" stroke-width="4" stroke-linecap="round"/>':'<g><path d="M50 78c5-4 20 6 24 12-8 0-24-3-24-12z" transform="rotate(-24 52 80)" fill="#f28a3c" stroke="#c9651f" stroke-width="1.800"/><path d="M50 79c-7-1-9-6-7-7s6 1 7 4c0-5 3-8 5-6s0 7-3 9z" fill="#69ad4a"/></g>'}</svg>`,ezu=e=>EZU[e]?`<svg class="ezu" viewBox="0 0 100 100" role="img" aria-label="${EZU[e][0]}"><g stroke-linejoin="round" stroke-linecap="round">${EZU[e][1]}</g></svg>`:e==='🐰'?USAGI():e==='🐇'?USAGI(1):e;
const kbun=f=>{const [k,s,,,e]=DATA[job.k],[a,w,b]=s.split(/[{}]/);return`<div id="bun" class="ka"><span class="e">${ezu(e)}</span>${a}<span class="w">${f(w,'',k)}</span>${b}</div>`};
const abcBtn=()=>GRADES[.3]&&job.q.i===0&&!jiSel()?'<button id="abc">たんい（L・cm）・ABCを 書く</button>':'',abcOn=()=>{if($('abc'))$('abc').onclick=()=>{if(!lock){hush();mode='home';moji()}}};
function yomu(){const q=job.q;if(q.i>=q.list.length)return finish('kanji');lock=false;Object.assign(job,{k:q.list[q.i],hint:0,miss:0});const [,,y,d,e,oo]=DATA[job.k],ei=isEi(job.k),ka=isKana(job.k),kk=ka&&isKana(e),o=[y,...d].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 $('main').innerHTML=(ei?head('どれかな？')+`<div class="moji yk">${oo?`${oo}の `:''}「${e}」</div>`:ka?head(kk?'カタカナでは どれ？':'正しいのは どれ？')+`<div class="moji">${kk?`「${e}」`:ezu(e)}</div>`:head('よもう')+bun(w=>w))+`<div id="yom">${o.map((v,i)=>`<button id="y${i}">${ei?Ei.e(v):v}</button>`).join('')}</div><div class="row"><button id="hint">ヒント</button>${(ei||ka&&!kk)&&self.speechSynthesis?'<button id="kiku">よんで</button>':''}</div>${abcBtn()}`;abcOn();$('back').onclick=back;say('');if($('kiku'))$('kiku').onclick=()=>{if(!lock)ei&&oo?eigo(y.toUpperCase()):eigo(ei?e:y,'ja-JP')};
 const hide=i=>$('y'+i).disabled=true;o.forEach((v,i)=>$('y'+i).onclick=()=>{if(lock)return;if(v!==y){if(!job.miss){Core.answerKanji(save,job.k,{ok:false,hint:job.hint},job.day);keep()}job.miss++;hide(i);return say(ei?'おしい！ 形と 向きを よく 見てみよう':ka?'おしい！ 1字ずつ よく 見てみよう':'おしい！ もういちど 文を よんでみよう')}
  lock=true;say(`せいかい！ 「${y}」`);Scene.cheer(.8);const id=run;setTimeout(()=>{if(id===run){lock=false;nazoru()}},1100)});
 $('hint').onclick=()=>{if(lock)return;const l=o.map((v,i)=>i).filter(i=>o[i]!==y&&!$('y'+i).disabled);if(l.length>1){job.hint++;hide(l[0]);say('ちがうものを 1つ へらしたよ')}else say('のこりは 2つ。どっちかな')}}
// 書く紙。done(本数) は1本書くたびに呼ぶ
function paper(inner,done,miru){const el=$('fude'),W=isKana(job.k)&&job.k.length>1?218:109;el.innerHTML=(isEi(job.k)?[14,40,66,92].map(y=>`<path class="s4 ${y===66?'k':''}" d="M4 ${y}H105"/>`).join(''):W>109?'<path d="M109 0V109" stroke="#a9c8ee" stroke-width="1.2"/><path class="x" d="M54.5 4V105M163.5 4V105M4 54.5H214"/>':'<path class="x" d="M54.5 4V105M4 54.5H105"/>')+'<g id="gd"></g><g id="ink"></g><g id="md"></g>';$('gd').innerHTML=inner;let line=null,pts=[];
 const at=e=>{const b=el.getBoundingClientRect();return[(e.clientX-b.left)/b.width*W,(e.clientY-b.top)/b.height*109]};
 el.onpointerdown=e=>{if(line||job.view)return;e.preventDefault();el.setPointerCapture(e.pointerId);pts=[at(e)];line=document.createElementNS('http://www.w3.org/2000/svg','polyline');$('ink').append(line)};
 el.onpointermove=e=>{if(!line)return;pts.push(at(e));line.setAttribute('points',pts.map(p=>p.map(v=>v.toFixed(1)).join()).join(' '))};
 el.onpointerup=el.onpointercancel=()=>{if(!line)return;const n=pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);if(miru?!miru(pts,n):n<3){line.remove();line=null;return}if(n<3)line.setAttribute('points',pts[0].join()+' '+(pts[0][0]+.1)+','+pts[0][1]);line=null;done($('ink').children.length)};
 // 1つ もどす：最後に書いた線だけ消す
 return()=>{const l=$('ink').lastChild;if(line||!l||job.view)return;l.remove();done($('ink').children.length)}}
const ebun=f=>{const[k,,,,e,oo]=DATA[job.k];return`<div id="bun" class="ka">${oo?`${oo}の `:''}「${e}」<span class="w">${f(k,'',k)}</span></div>`};
const paths=(k,c)=>STROKES[k].map(d=>`<path class="${c}" d="${d}"/>`).join('');
const screen=(t,f,row)=>{job.view=false;$('main').innerHTML=head(t)+(isEi(job.k)?ebun:isKana(job.k)?kbun:bun)(f)+`<svg id="fude" ${isKana(job.k)&&job.k.length>1?'class="w" viewBox="0 0 218 109"':'viewBox="0 0 109 109"'} role="img" aria-label="字を書く紙"></svg><div class="row">${row}</div><p class="cr">${isEi(job.k)?'いまの 教科書に 多い 書き順（きまりは ない）':'書き順：KanjiVG（CC BY-SA 3.0）kanjivg.tagaini.net'}</p>`;$('panel').scrollTop=0;$('back').onclick=back};
function nazoru(){const k=job.k,P=STROKES[k];screen('なぞろう',(w,y)=>y?`<ruby>${w}<rt>${y}</rt></ruby>`:w,'<button id="del">1つ もどす</button><button id="ok" disabled>つぎへ</button>');say(`${P.length}かくだよ。オレンジを なぞろう`);
 // 番号は、今の線をいつも出し、重なるものは後の番号をかくす
 const at=P.map((d,i)=>[i,...d.match(/-?[\d.]+/g).slice(0,2).map(Number)]),marks=n=>{const o=at[n]?[at[n]]:[];for(const m of at)if(!o.includes(m)&&m[0]>=n&&o.every(p=>Math.hypot(p[1]-m[1],p[2]-m[2])>8))o.push(m);return o};
 const guide=n=>P.map((d,i)=>`<path class="g" d="${d}"/>`).join('')+(n<P.length?`<path class="c" pathLength="1" d="${P[n]}"/>`:'')+marks(n).map(([i,x,y])=>`<text x="${Math.max(2,x-6)}" y="${Math.max(7,y-1)}">${i+1}</text>`).join('');
 // アルファベットは、順番と向きが ちがう線を のこさない。used＝線ごとの画数（つづけて書いたら2画ぶん以上）。何度も できないときは、少しゆるくする
 const N=isEi(k)&&Ei.nazori(k),ban=n=>N?N.ban(n):n,zen=N?N.zen:P.length,used=[];let ng=0;const ima=()=>used.reduce((a,b)=>a+b,0),miru=isEi(k)?pts=>{const i=ima();if(i>=zen)return false;const n=N.kaku(pts,i,Math.min(16,10+ng*2)),b=ban(i)+1;if(n){ng=0;used.push(n);return true}ng++;say(ng>2?`${b}ばんの 数字の ところから、オレンジが うごく ほうへ なぞろう`:`そこじゃ ないよ。${b}ばんから 書いてみよう`);return false}:null;
 $('del').onclick=paper(guide(0),c=>{if(miru)used.length=c;const n=miru?ima():c;$('gd').innerHTML=guide(ban(n));const end=n>=zen;if(end===$('ok').disabled){$('ok').disabled=!end;say(end?'きれいに なぞれたね':'オレンジを なぞろう')}else if(miru&&!end)say('その ちょうし！')},miru);$('ok').onclick=kaku}
function kaku(){const k=job.k,blank=(w,y)=>y?`<ruby>${w.replace(k,'□')}<rt>${y}</rt></ruby>`:'□'.repeat(k.length);screen('見ないで 書こう',blank,'<button id="del">1つ もどす</button><button id="hint">ヒント</button><button id="ok" disabled>くらべる</button>');say('□に 入る 字を 書いてみよう');
 const sen=[],ei=isEi(k),miru=ei?(pts,n)=>{if(n<3&&!/[ij]/.test(k))return false;sen.push(pts);return true}:null;$('del').onclick=paper('',n=>{sen.length=ei?n:0;$('ok').disabled=!n},miru);let tm;$('hint').onclick=()=>{job.hint++;clearTimeout(tm);$('gd').innerHTML=paths(k,'g');tm=setTimeout(()=>{if($('gd')&&!job.view)$('gd').innerHTML=''},2000)};
 $('ok').onclick=()=>{clearTimeout(tm);job.view=true;$('gd').innerHTML='';$('md').innerHTML=paths(k,'m');const jun=!ei||Ei.tadashii(k,sen);if(!jun){job.hint++;$('md').innerHTML+=STROKES[k].map((d,i)=>{const[x,y]=d.match(/-?[\d.]+/g).map(Number);return`<text x="${Math.max(2,x-6+(i%2)*8)}" y="${Math.max(7,y-1)}">${i+1}</text>`}).join('')}say(!ei?'オレンジの お手本と くらべてみよう':jun?'書き順も ばっちり！ お手本と くらべてみよう':'おしい！ お手本と 書き順が ちがうみたい。<br>数字の じゅんに もういちど 書いてみよう');const row=$('ok').parentNode;row.innerHTML='<button id="redo">もういちど</button><button id="ok">かけた</button>';$('redo').onclick=()=>{if(!lock){job.hint++;kaku()}};
  $('ok').onclick=()=>{if(lock)return;lock=true;if(!job.miss)Core.answerKanji(save,k,{ok:true,hint:job.hint},job.day);job.q.i++;keep();say(`「${k}」 かけたね！`);Scene.cheer(.9);next(1300)}}}

// ── おはなし もんだい ──
// メモ：島の絵の上に広げる紙。閉じても、その問題のあいだは残る。記録には入れない
const memo=(on,wipe)=>{$('memo').hidden=!on;if(wipe)$('mink').innerHTML='';if($('mbtn')){$('mbtn').setAttribute('aria-expanded',!!on);$('mbtn').textContent=on?'メモを とじる':'メモ'}if(on)say('')};
{const el=$('mpad');let line=null,pts=[];const at=e=>{const b=el.getBoundingClientRect();return(e.clientX-b.left).toFixed(1)+','+(e.clientY-b.top).toFixed(1)};
 el.onpointerdown=e=>{if(line)return;e.preventDefault();say('');el.setPointerCapture(e.pointerId);pts=[at(e),at(e)];line=document.createElementNS('http://www.w3.org/2000/svg','polyline');line.setAttribute('points',pts.join(' '));$('mink').append(line)};
 el.onpointermove=e=>{if(line){pts.push(at(e));line.setAttribute('points',pts.join(' '))}};el.onpointerup=el.onpointercancel=()=>line=null;
 $('mdel').onclick=()=>{if(!line)$('mink').lastChild?.remove()}}
const SIGN={x:'×','+':'＋','-':'−'},NAME={x:'かけざん','+':'たしざん','-':'ひきざん'};
const picture=q=>q.op!=='x'?Scene.change(q):Scene.groups({kind:q.item==='mini'&&q.a<=4&&q.b<=5&&q.a*q.b<=12?'friend':'item',item:q.item,per:q.a,n:q.b});
function story(){if(lock||mode!=='home')return;mode='story';$('panel').className='';const day=today(),q=STORY.flat().find(q=>q.id===Core.pickStory(save,day))||STORY[0][0],ps=phrases(q.s);job={day,q,ps,hint:0,miss:0,before:dans()};Scene.clear();memo(false,true);
 $('main').innerHTML=`${qh('おはなし もんだい')}<div id="q">${ps.map(l=>'<p>'+l.map(p=>`<span class="${p[2]}">${p[0]}</span>`).join('')+'</p>').join('')}</div><div class="row"><button id="read">よんで</button><button id="hint">ヒント</button><button id="mbtn" aria-expanded="false" aria-controls="memo">メモ</button></div><div class="row" id="ans"></div>`;
 $('panel').scrollTop=0;$('back').onclick=back;$('read').onclick=()=>{if(!lock)readOut(ps)};$('mbtn').onclick=()=>{if(!lock)memo($('memo').hidden)};$('hint').onclick=()=>{if(!lock)storyHint()};
 if(q.lv>=4){$('ans').innerHTML=['+','-','x'].map((o,i)=>`<button id="op${i}" style="font-size:18px;padding:0 4px">${NAME[o]}</button>`).join('');['+','-','x'].forEach((o,i)=>$('op'+i).onclick=()=>{if(lock)return;if(o!==q.op){job.miss++;return storyHint('おしい！ ')}numbers();say(`そう、${NAME[o]}だね。こたえは？`)});say('どの けいさんかな')}
 else{numbers();if(q.lv===1){picture(q);say('えを 見ながら よんでみよう')}else say('')}}
function numbers(){const {q}=job,c=choices(q);$('ans').innerHTML=c.map(v=>`<button id="a${v}">${v}</button>`).join('');c.forEach(v=>$('a'+v).onclick=()=>storyAnswer(v))}
function storyHint(pre=''){const {q}=job,r=calc(q);job.hint=Math.min(4,job.hint+1);$('q').className='h';if(job.hint===2)picture(q);if(job.hint===2||job.hint===4)memo(false);
 say(pre+['色の ついた ことばに 気をつけて',q.op==='x'?'ならべてみたよ':q.op==='+'?`${q.a}に ${q.b} ふえたよ`:`${q.a}から ${q.b} へったよ`,`しきは ${q.a} ${SIGN[q.op]} ${q.b} だよ`,'いっしょに かぞえよう'][job.hint-1]);$('hint').textContent=job.hint<4?`ヒント ${job.hint} / 4`:'もういちど';
 if(job.hint===4)Scene.count(q.op==='x'?q.a:Array.from({length:Math.ceil(r/10)},(_,i)=>Math.min(r,(i+1)*10)))}
function storyAnswer(c){if(lock)return;const {q}=job;if(c!==calc(q)){job.miss++;return storyHint('おしい！ ')}
 lock=true;hush();memo(false,true);$('q').className='';Core.answerStory(save,q.id,{miss:job.miss,hint:job.hint},job.day);keep();const u=q.u==='本'?(m=>m===3?'ぼん':[0,1,6,8].includes(m)?'ぽん':'ほん')(c%10):q.u==='ひき'?(m=>m===3?'びき':[0,1,6,8].includes(m)?'ぴき':'ひき')(c%10):q.u;
 say(`せいかい！ ${q.a} ${SIGN[q.op]} ${q.b} ＝ ${c}${u}`);const id=run;Scene.cheer(1.2);setTimeout(()=>{if(id===run)finish('story')},1700)}
function readOut(ps){hush();const w=ps.flat(),id=run,sp=[...$('q').querySelectorAll('span')],ss=self.speechSynthesis;
 const go=i=>{if(id!==run)return;sp.forEach(s=>s.classList.remove('on'));if(i>=w.length)return;sp[i].classList.add('on');sp[i].scrollIntoView({block:'nearest'});let done=false,tm;const nx=()=>{if(done)return;done=true;clearTimeout(tm);setTimeout(()=>go(i+1),/。/.test(w[i][0])?450:40)};
  tm=setTimeout(nx,ss?4000:900);if(ss){const u=new SpeechSynthesisUtterance(w[i][1]);u.lang='ja-JP';u.rate=.95;const v=ss.getVoices().find(v=>v.lang.startsWith('ja'));if(v)u.voice=v;const t0=performance.now(),need=w[i][1].length*150;
   u.onend=()=>{const e=performance.now()-t0;if(e<need*.3){clearTimeout(tm);tm=setTimeout(nx,need-e)}else nx()};u.onerror=()=>{clearTimeout(tm);tm=setTimeout(nx,need)};self._u=u;ss.speak(u)}};go(0)}

// ── 小4：計算と、式を選ぶ おはなし ──
const MBTN='<button id="mbtn" aria-expanded="false" aria-controls="memo">メモ</button>',memoOn=()=>$('mbtn').onclick=()=>{if(!lock)memo($('memo').hidden)};
// 分数・小数の図。あとの分は、たすなら青、ひくなら しま
const tape=([d,a,b])=>`<div class="tape" style="grid-template-columns:repeat(${d},1fr)">${Array.from({length:d},(_,i)=>`<i class="${b<0?(i<a+b?'a':i<a?'x':''):i<a?'a':i<a+b?'b':''}"></i>`).join('')}</div>`;
function calc4(){if(lock||mode!=='home')return;const day=today(),t=Core.roll(save,day);if(!t.c)t.c={list:CALC.pickCalc(save,day),i:0};keep();mode='calc';$('panel').className='';job={day,q:t.c,before:dans(),go:'calc',step:askC,fin:S4?'calc':'tani'};askC()}
// 式が1行に入るいちばん大きい字にする
const kana=t=>t.replace(/([一-龠]+)\(([ぁ-ん]+)\)/g,'<ruby>$1<rt>$2</rt></ruby>'),qt=(p,b)=>kana(CALC.show(p.q,b));
const fit=()=>{const e=$('eq');for(const c of['','m','s','x']){e.className=c;if(e.scrollWidth<=e.clientWidth)break}};
function askC(){const q=job.q;if(q.i>=q.list.length)return finish(job.fin);const p=q.list[q.i];lock=false;Scene.clear();Object.assign(job,{p,hint:0,miss:0,text:''});memo(false,true);
 $('main').innerHTML=`${qh(p.again?'もういちど':CALC.TYPES[p.id].name,q)}<div id="eq"${p.t?' class="t"':''}>${qt(p)}</div><div id="tape"></div>${pad(save.sub.calc>2)}<div class="row"><button id="hint">ヒント</button>${MBTN}<button id="go">こたえる</button></div>`;
 $('panel').scrollTop=0;$('back').onclick=back;padOn(6,save.sub.calc>2);memoOn();$('hint').onclick=()=>{if(!lock)calcHint()};$('go').onclick=calcAnswer;if(!p.t)fit();say(p.again?'さっきの もんだいだよ':'')}
function calcHint(pre=''){const {p}=job;job.hint=Math.min(3,job.hint+1);if(p.bar&&job.hint===1)$('tape').innerHTML=tape(p.bar);if((p.id==='kuku0'||p.id==='kake0')&&job.hint===1){memo(false);const [a,b]=p.q.match(/\d+/g).map(Number);Scene.groups({kind:'kuku',per:a,n:b})}
 say(pre+kana(CALC.show(p.h[job.hint-1],'□')));$('hint').textContent=`ヒント ${job.hint}/3`}
function calcAnswer(){if(lock||!job.text)return;const {p,q}=job,full=qt(p,p.a);
 if(CALC.same(job.text,p.a)){lock=true;if(!job.miss&&!p.again)Core.answerCalc(save,p.id,{ok:true,hint:job.hint},job.day);q.i++;keep();say(`せいかい！ ${full}`);Scene.cheer(.9);return next(1500)}
 if(!job.miss&&!p.again){Core.answerCalc(save,p.id,{ok:false,hint:job.hint},job.day);q.list.push({...p,again:1});keep()}
 job.miss++;put('');if(job.miss<3)return calcHint('おしい！ ');
 lock=true;document.querySelector('.ab').textContent=p.a;say(`こたえは こうだよ。 ${full}`);q.i++;keep();next(4000)}
const tight=f=>CALC.show(f.replace(/\( /g,'(').replace(/ \)/g,')'),'');
function story4(){if(lock||mode!=='home')return;mode='story';$('panel').className='';const day=today(),L=STORY4.lists[save.sub.story].flat(),q=L.find(q=>q.id===Core.pickStory(save,day))||L[0],ps=phrases(q.s);job={day,q,ps,hint:0,miss:0,at:0,text:'',before:dans(),out:[]};Scene.clear();memo(false,true);
 job.o=STORY4.forms(q.f,save.sub.story).map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 $('main').innerHTML=`${qh('おはなし もんだい')}<div id="q">${ps.map(l=>'<p>'+l.map(p=>`<span class="${p[2]}">${p[0]}</span>`).join('')+'</p>').join('')}</div><div class="row"><button id="read">よんで</button><button id="hint">ヒント</button>${MBTN}</div><div id="ans4"><p class="ask">${save.sub.story===1?'どの しきに なるかな':'どの 式に なるかな'}</p><div class="forms${job.o.some(f=>f.length>17)?' l':''}">${job.o.map((f,i)=>`<button id="f${i}">${tight(f)}</button>`).join('')}</div></div>`;
 $('panel').scrollTop=0;$('back').onclick=back;$('read').onclick=()=>{if(!lock)readOut(ps)};memoOn();$('hint').onclick=()=>{if(!lock)hint4()};say('');
 job.o.forEach((f,i)=>$('f'+i).onclick=()=>{if(lock)return;if(f!==q.f){job.miss++;job.out.push(i);$('f'+i).disabled=true;return hint4('おしい！ ')}right4()})}
function right4(){const {q}=job;job.at=1;job.st=0;hush();$('q').className='';$('ans4').innerHTML=`<div id="eq">${tight(q.f)} ＝ ${CALC.show(q.den?`[□/${q.den}]`:'□')}<small>${q.u}</small></div>${pad(save.sub.story!==1)}<div class="row"><button id="go">こたえる</button></div>`;padOn(6,save.sub.story!==1);fit();$('go').onclick=answer4;say(save.sub.story===1?'そう、その しきだね。こたえは？':'そう、その 式だね。計算しよう');$('go').scrollIntoView({block:'nearest'})}
// ヒント4は「いっしょに やった」しるし。段階を下げる目安になる
function hint4(pre=''){const {q}=job,e=STORY4.evalF(q.f);if(!job.at){const n=job.st0=(job.st0||0)+1;job.hint=Math.min(3,job.hint+1);$('q').className='h';
  if(n===1&&q.pic){const [a,o,b]=q.f.split(' ');memo(false);Scene.change({item:q.pic,op:o==='＋'?'+':'-',a:+a,b:+b});return say(pre+'えを 見て かんがえよう')}if(n===1)return say(pre+'色の ついた 数に 気をつけて');if(n===2)return say(pre+q.h);const l=job.o.map((f,i)=>i).filter(i=>job.o[i]!==q.f&&!job.out.includes(i));
  if(l.length>1){job.out.push(l[0]);$('f'+l[0]).disabled=true;return say(pre+'ちがう 式を 1つ へらしたよ')}job.hint=4;right4();return say(save.sub.story===1?'しきは こう なるよ。けいさんしよう':'式は こう なるよ。計算しよう')}
 const st=e.st,n=job.st++,lv=save.sub.story,first=st.length>1?`先に ${st[0][0]} ＝ ${st[0][1]}`:lv===1?'「メモ」に まるを かいて かぞえて みよう':lv===5&&q.den?'下の 数を そろえてから、上だけ 計算しよう':/\[/.test(q.f)&&lv===6?(/÷/.test(q.f)?'わる 数を ひっくりかえして かけよう。さいごに 約分しよう':'上どうし、下どうし かけよう。さいごに 約分しよう'):q.den?`下の 数は ${q.den}の まま。上だけ 計算しよう`:/\./.test(q.f)?'小数点の いちに 気をつけて':'「メモ」で ひっ算を してみよう';
 if(n===0){job.hint=Math.min(3,job.hint+1);return say(pre+first)}if(n===1&&st.length>1){job.hint=Math.min(3,job.hint+1);return say(pre+`つぎに ${st[1][0]} は？`)}job.hint=4;say(pre+`こたえは ${q.a}だよ。書いてみよう`)}
function answer4(){if(lock||!job.text)return;const {q}=job;if(!CALC.same(job.text,q.a)){job.miss++;put('');return hint4('おしい！ ')}
 lock=true;hush();memo(false,true);Core.answerStory(save,q.id,{miss:job.miss,hint:job.hint},job.day);keep();say(`せいかい！ ${tight(q.f)} ＝ ${CALC.show(q.den?`[□/${q.den}]`:'□',q.a)}${q.u}`);const id=run;Scene.cheer(1.2);setTimeout(()=>{if(id===run)finish('story')},2000)}

// ── 中1の5教科。選ぶ問題と、並べる問題 ──
// 読み上げ：押したときだけ。文をいくつかに分けると、間をあけて読む。slow＝ゆっくり
const eigo=(t,l='en-US',slow)=>{const ss=self.speechSynthesis;if(!ss)return;ss.cancel();const v=CHU1.koe(ss.getVoices(),l);self._u=[].concat(t).map(s=>s.trim()).filter(s=>/[A-Za-zぁ-ん一-龠ァ-ヶ]/.test(s)).map(s=>{const u=new SpeechSynthesisUtterance(s);u.lang=l;u.rate=slow?.55:.88;if(v){u.voice=v;u.lang=v.lang.replace('_','-')}ss.speak(u);return u})};
self.speechSynthesis?.getVoices(); // 声の一覧は、先に1度よぶと用意される
// 今 読んでよい所：答える前は、穴うめは穴をぬいて、並べかえは並べた所まで
const yomeru=()=>{const {p,x,put,sumi}=job;if(sumi||x.m!=='sel'&&x.m!=='ord')return p.say.split(' — ');if(x.m==='sel')return p.q.split(/ — |□/);return[put.map(i=>p.tiles[i]).join(' ')]};
const KIKU='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function quiz(k){if(lock||mode!=='home')return;const day=today(),t=Core.roll(save,day),f=Core.QK[k];if(!t[f])t[f]={list:CHU1.pick(save,k,day),i:0};keep();mode=k;$('panel').className='';job={day,k,q:t[f],before:dans(),go:k,step:askQ};askQ()}
function askQ(){const q=job.q;if(q.i>=q.list.length)return finish(job.k);const koe=job.k==='eng'&&!!self.speechSynthesis;let x=q.list[q.i];if(x.m==='li'&&!koe)x={...x,m:'ja'};const p=CHU1.make(x),R=CHU1.ruby;hush();lock=false;Scene.clear();Object.assign(job,{x,p,hint:0,miss:0,put:[],sumi:false});
 $('main').innerHTML=`${qh(x.again?'もう一度':CHU1.ITEM[x.id].u.name,q,'問')}${p.ask?`<p class="ask">${p.ask}</p>`:''}<div id="toi" class="${p.en?'en':''}${p.q.length>22?' l':''}${job.k==='math'?' su':''}">${p.kiku?'？':R(p.q)}</div>${koe?`<div id="oto2"><button id="kiku">${KIKU}聞く</button><button id="yuk">ゆっくり</button>${p.kiku?'<button id="miru">文字で 見る</button>':''}</div>`:''}${p.ja&&!p.tiles?`<p class="yaku">${p.ja}</p>`:''}<div id="kot">${p.tiles?'<div id="ori"></div><div id="til"></div>':`<div id="yom" class="${p.opts.some(o=>o.replace(/\(.*?\)|｜/g,'').length>9)&&job.k!=='math'||p.opts.some(o=>o.length>14)?'l':'w'}">${p.opts.map((o,i)=>`<button id="y${i}">${R(o)}</button>`).join('')}</div>`}</div><div class="row" id="qrow"><button id="hint">ヒント</button>${p.tiles?'<button id="modo">もどす</button><button id="go" disabled>答える</button>':''}</div>`;
 $('panel').scrollTop=0;$('back').onclick=back;say(x.again?'さっきの 問題だよ':'');
 if(koe){const yo=slow=>()=>{const t=yomeru();if(!t.join('').trim())return say('並べた 所まで 読むよ。先に 言葉を おしてね');eigo(t,'en-US',slow)};$('kiku').onclick=yo();$('yuk').onclick=yo(true);if(p.kiku)$('miru').onclick=()=>{$('toi').textContent=p.q;$('miru').remove()}}
 if(p.tiles){tiles();$('modo').onclick=()=>{if(!lock){job.put.pop();tiles()}};$('go').onclick=()=>{if(!lock&&job.put.length===p.tiles.length)judge(p.ok.includes(job.put.map(i=>p.tiles[i]).join(p.j)))}}
 else p.opts.forEach((o,i)=>$('y'+i).onclick=()=>{if(lock)return;$('y'+i).classList.add(o===p.a?'maru':'batu');judge(o===p.a)});
 $('hint').onclick=()=>{if(!lock)quizHint()}}
function tiles(){const {p,put}=job,big=p.j?'':' ji';$('ori').className=big;$('ori').innerHTML=(put.map(i=>`<b>${p.tiles[i]}</b>`).join('')||'<i>下から 順に おしてね</i>')+(p.end&&put.length?`<span>${p.end}</span>`:'');$('til').className=big;$('til').innerHTML=p.tiles.map((t,i)=>`<button id="w${i}" ${put.includes(i)?'disabled':''}>${t}</button>`).join('');p.tiles.forEach((t,i)=>$('w'+i).onclick=()=>{if(!lock&&!put.includes(i)){put.push(i);tiles()}});$('go').disabled=put.length<p.tiles.length}
function quizHint(){const {p,put}=job,n=job.hint;
 if(p.tiles){const a=p.j?p.a.split(' '):[...p.a],t=put.map(i=>p.tiles[i]);if(p.ex&&!n){job.hint++;return say(p.ex)}let ok=0;while(ok<t.length&&t[ok]===a[ok])ok++;if(ok>=a.length)return say('それで 合っているよ');job.hint++;put.length=ok;put.push(p.tiles.findIndex((w,i)=>w===a[ok]&&!put.includes(i)));tiles();return say(`${ok+1}番目は「${a[ok]}」`)}
 if((job.k==='eng'||job.k==='math')&&p.ex&&!n){job.hint++;return say(job.k==='math'?CHU1.ruby(p.ex.replace(/。.*/,'。')):p.ex)}
 const l=p.opts.map((o,i)=>i).filter(i=>p.opts[i]!==p.a&&!$('y'+i).disabled);if(l.length>1){job.hint++;$('y'+l[Math.random()*l.length|0]).disabled=true;say('ちがうものを 1つ 減らしたよ')}else say('残りは 2つ。どちらかな')}
// 答えたら、正しい答えと解説を出す。まちがえた問題は、最後にもう一度
function judge(ok){const {p,x,q}=job;lock=true;job.sumi=true;if(p.kiku){$('toi').textContent=p.q;$('miru')?.remove()}if(!x.again)CHU1.answer(save,job.k,x.id,{ok,hint:job.hint},job.day);if(!ok)q.list.push({...x,again:1});q.i++;keep();if(ok)Scene.cheer(.9);say(ok?'正解！':'おしい！');
 if(p.opts)p.opts.forEach((o,i)=>{$('y'+i).disabled=true;if(o===p.a)$('y'+i).classList.add('maru')});
 const R=CHU1.ruby,box=document.createElement('div');box.id='kai';box.className=ok?'':'ng';box.innerHTML=`${p.opts&&(!p.en||p.kiku)?'':`<b>${p.full}</b>`}${p.ja&&p.tiles?`<p>${p.ja}</p>`:''}${p.ex?`<p>${R(p.ex)}</p>`:''}`;if(p.tiles)$('kot').replaceChildren(box);else if(box.textContent)$('kot').append(box);
 $('qrow').innerHTML='<button id="go">次へ</button>';const id=run;$('go').onclick=()=>{if(id===run&&mode===job?.go)askQ()};$('go').scrollIntoView({block:'nearest'})}

const DONE=['花が さいたよ！','花が ふえたよ！','また 花が ふえたよ！','もう すこしで 花畑だ！','花畑が かんせい！','木の上に ゆかが できた！','はしごが ついたよ！','小さな へやが できた！','やねが ついたよ！','ツリーハウスが かんせい！','海に 石の 土台が できた！','とうだいの 下が できた！','もっと 高く なったよ！','てっぺんが できた！','とうだいに 光が ついた！','つぎの島に 花の アーチが できた！','みんなの テーブルが できた！','大きな にじが かかった！'];
// ── おわったら：木をはこぶ、工事、ごほうび。記録は先に残す ──
// スマホに「この記録を消さないで」と頼む（容量が足りないときに、消されにくくなる）
const mamoru=()=>{try{navigator.storage?.persist?.().catch(()=>{})}catch{}};
// おぼえた分が たまったら、次の段階に進むか聞く（決まりは dankai.js）。「いまのまま」なら7日は聞かない
const DANN={calc:'けいさん',kanji:'もじ・かん字',story:'おはなし'};
const toiDan=q=>q&&new Promise(ok=>{mode='dan';lock=true;$('panel').className='';title();const u=q.d>0,to=q.g<1?Dan.mei(q.g):`${Dan.mei(q.g)}（${Dan.meyasu(q.g)}）`;
 $('main').innerHTML=`<h2>${DANN[q.k]}<br>${u?'つぎの だんかいに すすむ？':'まえの だんかいに もどる？'}</h2><p class="sub">${u?'たくさん おぼえたね！':'ちょっと むずかしいかな？'}<br>${u?'つぎは':'まえは'} <b>${to}</b></p><div class="row two"><button id="dan_no">いまのまま</button><button id="dan_go" class="go">${u?'すすむ':'もどる'}</button></div><p class="sub">しまも きろくも そのままだよ。${u?'<br>むずかしかったら もどれるよ。':''}</p>`;
 say(u?'すごい！ つぎに すすめるよ':'どっちでも いいよ');$('dan_no').onclick=()=>{Dan.yameru(save,q,today());keep();ok()};$('dan_go').onclick=()=>{Dan.iku(save,q,today());keep();use(save);okuru();if(u)Scene.cheer(1.4);ok()}});
async function finish(id){mamoru();kb.blur();lock=true;mode='build';$('panel').className='';const first=!Core.roll(save,job.day).done[id],yk=Core.kanau(save,id,job.day),maeJ=Core.juu(save),r=Core.finishJob(save,id,job.day),fresh=dans().filter(a=>!job.before.includes(a)),nk=Core.nakama(save),fue=r.built&&nk>Core.nakama({...save,steps:save.steps-1});
 if(id==='kuku')save.today.q=null;if(id==='kanji')save.today.k=null;if(id==='calc'||id==='tani')save.today.c=null;if(Core.QK[id])save.today[Core.QK[id]]=null;keep();okuru();osh();
 $('main').innerHTML='<h2>よく がんばったね！</h2>';
 if(first&&r.koji){say('ざいりょうが そろった！');Scene.clear();Scene.cheer(1.6);await Scene.wait(2000)}else if(first){say('なかまが 木を はこぶよ');await Scene.carry(r.built?()=>{Scene.setBuild(save.ie.isl,save.mura?.sima,true);title();say(r.pick?'ざいりょうが そろった！':'きょうも ありがとう！')}:()=>say('木が あつまった！'))}
 else{say('もっと できたね！');Scene.clear();Scene.cheer(1.4);await Scene.wait(1700)}
 if(fue){Scene.setNakama(nk,true);Scene.cheer(1.6);say(`きのこの なかまが 1人 ふえたよ！<br>いま ${nk}人`);await Scene.wait(2800)}
 await kita(maeJ);
 for(const a of fresh){Scene.setDecor(dans());Scene.cheer(1.4);say(`${E7||Z7?'おぼえた ことが ふえた！':S4?'計算の わざが ふえた！':Core.danDone(save,a)?a+'のだん ぜんぶ おぼえた！':'できることが ふえた！'} ${DECOR[a]}が できたよ`);await Scene.wait(2800)}
 if(r.gift){Scene.cheer(1.4);say(`「${Core.giftName(r.gift)}」を もらった！ もようがえで つかえるよ`);await Scene.wait(3000)}
 // つづけて同じのだけ しないように、つぎにする しごとを名前で知らせる
 if(r.built)await toiDan(Dan.toi(save,job.day));
 const z=nokori();home((yk?`${juuNa(yk)}「ありがとう！」<br>ほしを 2こ もらったよ！`:'ほしを 1こ もらったよ！')+(!r.built&&z.n<3&&Core.site(save).name?`<br>つぎは ${z.names||'ちがう きょうか'}を しよう`:' 「★ こうかん」で つかえるよ'))}

// ── きがえと家具：ためして、ほしで もらう ──
// ホームの ほしを おしたとき：何と こうかんするか選ぶ
function koukan(){if(mode!=='home')return;const M=!TK&&save.mura;mode='hosi';lock=true;title();$('panel').className='';$('main').innerHTML=`<div class="top">${mo()}<h2>こうかん</h2>${hosi()}</div><div class="apps${M?'':' two'}">${app('x_fuku',save.sei+0,TK?'服':'服・ぼうし')}${app('x_kagu','heya','家具',hirosa()<0?'家が できたら':'')}${M?(PIC.soto=PIC.soto||Scene.ieFoto('z0'),PIC.hana=PIC.hana||Soto.e('hana'),PIC.kino=PIC.kino||Scene.ieFoto('k0'),app)('x_kino','kino','きのこの 家',save.ie.n?`★${Core.kieNe(save)}から`:'家が できたら')+app('x_soto','soto','外の かざり',save.ie.n?'':'家が できたら')+app('x_sora','hana','花火・にじ',`★${Core.SORA}こ`)+app('x_kado','kado','カード',`${Koto.aru(save.turi)}／${Koto.L.length}`):''}</div>`;if(M){$('x_kado').onclick=()=>kadoT('');$('x_soto').onclick=()=>save.ie.n?sotoE('ie'):say('さきに じぶんの 家を たてよう');$('x_sora').onclick=()=>soraE()}if(M)$('x_kino').onclick=()=>save.ie.n?kinokoya():say('さきに じぶんの 家を たてよう');say('ほしを なにと こうかんする？');
 $('owari').onclick=()=>home('');$('x_fuku').onclick=()=>{mode='home';kyara()};$('x_kagu').onclick=()=>{mode='home';lock=false;ie();if(mode==='ie')kagu();else mode='hosi'}}
// 横に ならべて、左右の やじるしで 送る
const YA=['l','r'].map(q=>`<button id="ar_${q}" class="ar" aria-label="${q==='l'?'左':'右'}を 見る"><svg viewBox="0 0 32 32"><path d="${q==='l'?'M19 8l-8 8 8 8':'M13 8l8 8-8 8'}"/></svg></button>`).join(''),yaji=x=>`<div class="scw"><div class="pic sc">${x}</div>${YA}</div>`,yajiT=sc=>{const ar=()=>{$('ar_l').hidden=sc.scrollLeft<6;$('ar_r').hidden=sc.scrollLeft+sc.clientWidth>sc.scrollWidth-6};sc.onscroll=ar;ar();for(const q of['l','r'])$('ar_'+q).onclick=()=>sc.scrollBy({left:(q==='l'?-1:1)*sc.clientWidth*.7,behavior:'smooth'})};
// ためし中のまま 画面をはなれたら、元にもどして 知らせる（もらったと まちがえないように）
let tamesi=null;
function narabe({modo,title:ti,keys:ks,k,head,pic,show,end,again,note,M=save.mono}){const L=Mono.LIST[k],keys=ks.filter(Mono.erabe);let c=null;
 const draw=()=>{const sl=q=>document.querySelector(q)?.scrollLeft||0,a=sl('.sc'),b=sl('.tabs.s'),same=draw.k;draw.k=1;const cost=c===null?0:L[c][1],few=cost-M.star;
  $('main').innerHTML=`<div class="top">${mo(modo)}<h2>${ti}</h2>${hosi()}</div><div class="tabs s">${keys.map(q=>`<button id="t_${q}" aria-pressed="${q===k}">${head(q)}</button>`).join('')}</div><div class="scw"><div class="pic sc">${L.map((x,i)=>{if(!Mono.deru(k,i))return'';const h=Mono.has(M,k,i),u=pic(i);return`<button id="p${i}" aria-pressed="${c===i||(h&&(c===null||k==='deco')&&(i||k!=='deco')&&Mono.isOn(M,k,i))}">${u?`<img alt="" src="${u}">`:'<i>－</i>'}${x[0]}${h?'':`<small class="ne">★ ${x[1]}</small>`}</button>`}).join('')}</div>${YA}</div><button id="kime" ${c===null||few>0?'disabled':''}>${c===null?'すきな ものを おしてね':few>0?`あと ★${few}こで もらえるよ`:`★${cost}こで もらう`}</button>`;
  document.querySelector('.tabs.s').scrollLeft=b;const sc=document.querySelector('.sc'),tb=document.querySelector('.tabs.s'),fitX=(p,e)=>{if(!e)return;const x=e.offsetLeft-p.offsetLeft;if(x<p.scrollLeft+44)p.scrollLeft=x-44;else if(x+e.offsetWidth>p.scrollLeft+p.clientWidth-44)p.scrollLeft=x+e.offsetWidth-p.clientWidth+44};
  if(same){sc.scrollLeft=a;if(c!==null)fitX(sc,$('p'+c))}fitX(tb,$('t_'+k));yajiT(sc);
  $('owari').onclick=()=>{const n=c!==null&&L[c][0];if(n)show(M.on);end();if(n)say(`「${n}」は まだ もらって いないよ`)};for(const q of keys)$('t_'+q).onclick=()=>{if(q===k)return;if(c!==null)show(M.on);again(q)};
  L.forEach((x,i)=>{if(Mono.deru(k,i))$('p'+i).onclick=()=>{if(Mono.has(M,k,i)){c=null;Mono.put(M,k,i);keep();show(M.on)}else{c=i;show(Mono.trial(M,k,i))}say(note?.(k,i,c!==null)||(mode!=='kagu'?x[0]:c===null?`「${x[0]}」に したよ`:'ためしに おいてみたよ<br>もらうと ずっと つかえるよ'));draw()}});
  $('kime').onclick=()=>{if(c===null||!Mono.buy(M,k,c))return;save.mono.kau=[[k+c,today()],...save.mono.kau].slice(0,40);keep();const n=L[c][0];c=null;show(M.on);Scene.cheer(1.3);say(`「${n}」を もらった！`);draw()}};
 tamesi=()=>{if(c===null||$('t_'+k)?.getAttribute('aria-pressed')!=='true')return;const n=L[c][0];c=null;show(M.on);draw();say(`「${n}」は まだ もらって いないよ`)};
 draw()}
let uchi=false;function kyara(k='fuku'){if(!['home','kyara','ie'].includes(mode))return;const enter=mode!=='kyara';if(enter)uchi=mode==='ie';mode='kyara';lock=true;title();$('panel').className='';if(enter){uchi?Scene.nearIn(true):Scene.near(true);say('しごとを 1つ すると<br>ほしが 1こ もらえるよ')}Scene.behind(k==='back');Scene.kao(k==='mi');if(k==='mi'){say('');return kaoE()}
 const keys=[...Mono.FUKU,'mi','sei'].filter(Mono.erabe),head=q=>q==='sei'?'女の子・男の子':q==='mi'?'かみ・かお':Mono.HEAD[q],modo=uchi?'へやへ もどる':undefined,end=()=>{if(uchi){Scene.behind(false);Scene.nearIn(false);return naka('')}Scene.near(false);home('')};
 if(k!=='sei')return narabe({modo,title:'きがえ',keys,k,head,pic:i=>i?PIC[save.sei+k+i]:k==='fuku'&&PIC[save.sei+0],show:on=>Scene.setHero(on,true),end,again:kyara,note:(q,i)=>q==='hat'&&i&&[4,5,13].includes(save.mono.on.fuku)?(save.mono.on.fuku===13?'うちゅう服を ぬぐと かぶれるよ':'きぐるみを ぬぐと かぶれるよ'):q==='fuku'&&i===7?'たんけんで 海を おすと およげるよ':''});
 $('main').innerHTML=`<div class="top">${mo(modo)}<h2>きがえ</h2>${hosi()}</div><div class="tabs s">${keys.map(q=>`<button id="t_${q}" aria-pressed="${q===k}">${head(q)}</button>`).join('')}</div><div class="pic">${['g','b'].map(q=>`<button id="s_${q}" aria-pressed="${q===save.sei}"><img alt="" src="${PIC[q+0]}">${SEI[q]}</button>`).join('')}</div>`;
 $('owari').onclick=end;for(const q of keys)if(q!=='sei')$('t_'+q).onclick=()=>kyara(q);
 for(const q of['g','b'])$('s_'+q).onclick=()=>{if(q===save.sei)return;save.sei=q;keep();Scene.setSei(q);Scene.setHero(save.mono.on,true);say(SEI[q]);kyara('sei')}}
// ── 家の中 ──
const hirosa=()=>Core.look(save).size;
// いま いる階（1＝2階）。ほしと持ち物は1つで、つける所だけ階ごと
let kai=0;const heya=()=>kai?save.mono.on.up:save.mono.on,heyaM=()=>kai?{get star(){return save.mono.star},set star(v){save.mono.star=v},got:save.mono.got,on:save.mono.on.up}:save.mono;
Scene.hook.kai=()=>{kai=1-kai;const v=mode==='visit',on=(v?saki:save).mono.on;Scene.goKai(kai,kai?on.up:on,2);v?tomoNaka(true):naka(kai?'2かいだよ。家具を おいてみよう':'')};
function ie(){if(mode!=='home')return;if(hirosa()<0)return say('家が できたら 入れるよ。しごとを 3つ しよう');lock=true;kai=0;Scene.goIn(save.mono.on,hirosa());naka((L=>L[Math.floor(Math.random()*L.length)])(['ベッドや いすを おしてみてね',(meOn?'なぞると まわりが 見えるよ':'ゆかを なぞると 歩くよ'),'明かりや テレビも さわってみてね',...hirosa()===2?Array(3).fill('かいだんを おすと 2かいに 上がれるよ'):[],...okuAru(save)?Array(3).fill('「屋上へ 上がる」を おすと 外の かいだんで 上がれるよ'):[]]))}
// 髪型・髪・目・肌の色。ただで いつでも変えられる
function kaoE(j=0,back=false){const on=save.mono.on,S=save.sei;Scene.behind(back);
 $('main').innerHTML=`<div class="top">${mo('きがえへ')}<h2>かみ・かお</h2>${j<2?`<button id="ura">${back?'まえ':'うしろ'}</button>`:''}</div><div class="tabs w">${Mono.MIH.map((h,i)=>`<button id="m_${i}" aria-pressed="${i===j}">${h}</button>`).join('')}</div>`+(j?`<div class="iro">${Mono.miList(j,S).map(i=>{const c=Mono.miCol(j,i,S);return`<button id="p${i}" aria-label="${Mono.miName(j,i,S)}" aria-pressed="${on.mi[j]===i}" style="background:${j===2?`radial-gradient(circle at 36% 30%,#fff 0 11%,transparent 12%),radial-gradient(circle,${c[1]} 0 24%,transparent 25%),linear-gradient(${c[1]},${c[2]} 35%,${c[3]} 66%,${c[4]})`:j===1?`linear-gradient(135deg,${c[2]},${c[1]} 45%,${c[3]})`:c[1]}"></button>`}).join('')}</div>`:`<div class="pic kg">${Mono.miList(0,S).map(i=>`<button id="p${i}" aria-pressed="${on.mi[0]===i}"><img alt="" src="${PIC[S+'k'+i]}">${Mono.miName(0,i,S)}</button>`).join('')}</div>`);
 for(const i of[0,1,2,3])$('m_'+i).onclick=()=>kaoE(i);if($('ura'))$('ura').onclick=()=>kaoE(j,!back);$('owari').onclick=()=>kyara();
 for(const i of Mono.miList(j,S))$('p'+i).onclick=()=>{if(on.mi[j]===i)return;on.mi=on.mi.map((v,q)=>q===j?i:v);keep();Scene.setHero(on,j===0);say(Mono.miName(j,i,S));kaoE(j,back)}}
// おくじょう：屋根が「おくじょう」の家だけ。友達の家でも上がれる
Scene.hook.tsuku=()=>say('屋上だよ。いすにも すわれるよ。<br>「外へ 出る」で かいだんを 下りるよ');
// 外の階段をおしたとき、屋上から階段で下りたとき
Scene.hook.oku=()=>{if(mode==='tanken'){mode='home';document.body.classList.remove('tan');tan=true}if(mode==='home'){lock=true;okujo()}else if(mode==='visit')okujo()};Scene.hook.oriru=()=>deru();
const okuAru=s=>{const l=Core.look(s);return l.size>=0&&l.roof===2};
function okujo(){const v=mode==='visit',s=v?saki:save;if(!Scene.okuUp())return;if(!v){mode='oku';title()}$('panel').className='';$('main').innerHTML=`${v?`<h2>${esc(saki.nm)}の 屋上</h2>`:''}<div class="row two">${mo('外へ 出る','u_out')}<button id="u_in">家の 中へ</button></div>`;say('かいだんを 上がるよ');
 $('u_in').onclick=()=>{const z=Core.look(s).size;kai=z===2?1:0;Scene.goIn(kai?s.mono.on.up:s.mono.on,z,kai);if(v)tomoNaka(true);else naka('')};$('u_out').onclick=()=>{if(!Scene.okuDown())deru()}}
function naka(msg=''){mode='ie';title();$('panel').className='';$('main').innerHTML=`<div class="row heya">${mo('外へ 出る','h_out')}<button id="h_kiga">きがえ</button><button id="h_kagu">家具</button><button id="h_nara">ならべかえ</button>${hirosa()===2||okuAru(save)?'</div><div class="row">':''}${hirosa()===2?`<button id="h_kai">${kai?'1かいへ 下りる':'2かいへ 上がる'}</button>`:''}${okuAru(save)?'<button id="h_oku">屋上へ 上がる</button>':''}</div>`;say(msg);if($('h_kai'))$('h_kai').onclick=()=>Scene.kaidan();if($('h_oku'))$('h_oku').onclick=okujo;$('h_nara').onclick=()=>naraberu();$('h_kiga').onclick=()=>kyara();$('h_kagu').onclick=()=>kagu();$('h_out').onclick=deru}
const deru=()=>{if(mode==='ie'||mode==='oku'||mode==='houmon'){const t=tan;Scene.goOut();home('',t);if(t)tanken()}else if(mode==='visit')tomoSoto()};
// 家具の ならべかえ：指で動かす、まわす。1つずつ戻せる
function naraberu(){mode='nara';$('panel').className='';const P=heya(),old=[],put=(p,s)=>{old.push(P.pos);P.pos={...p};keep();Oto.play(s);bt()},show=()=>Scene.setRoom(P,hirosa());Scene.arrange(true);
 $('main').innerHTML=`<div class="top">${mo('へやへ もどる')}<h2>ならべかえ</h2></div>`+'<div class="row"><button id="mawasu">まわす</button><button id="modosu">1つ もどす</button><button id="hajime">はじめから</button></div>';
 const bt=()=>{$('mawasu').disabled=!Scene.canSpin();$('modosu').disabled=!old.length;$('hajime').disabled=!Object.keys(P.pos).length};bt();say('うごかしたい 家具を 指で ひっぱってね');
 Scene.hook.grab=k=>{bt();if(k){Oto.play('tap');say('')}};Scene.hook.place=p=>put(p,'don');
 $('mawasu').onclick=()=>{if(Scene.spin())put(Scene.placed(),'ki');else say('ここでは まわせないよ。ひろい ところへ うごかしてね')};
 $('modosu').onclick=()=>{if(!old.length)return;P.pos=old.pop();keep();show();bt()};$('hajime').onclick=()=>{put({},'don');show()};
 $('owari').onclick=()=>{Scene.arrange(false);naka('すてきな へやに なったね')}}
// 島の木・花・かざりを うごかす
function niwaru(){mode='niwa';lock=true;$('panel').className='';const P=save.mono.on,old=[],put=(p,s)=>{old.push(P.niwa);P.niwa={...p};keep();Oto.play(s);bt()};Scene.niwaru(true);
 $('main').innerHTML=`<div class="top">${mo()}<h2>木や 花</h2></div>`+'<div class="row"><button id="mawasu">まわす</button><button id="muki">見る むき</button></div><div class="row"><button id="modosu">1つ もどす</button><button id="hajime">はじめから</button></div>';
 const bt=()=>{$('mawasu').disabled=!Scene.niSel();$('modosu').disabled=!old.length;$('hajime').disabled=!Object.keys(P.niwa).length};bt();say('木や 花を ひっぱると うごくよ<br>じめんを ひっぱると ほかが 見えるよ');
 Scene.hook.grab=k=>{bt();if(k)Oto.play('tap');say('')};Scene.hook.place=p=>put(p,'don');
 $('mawasu').onclick=()=>{if(Scene.niSpin())put(Scene.niPos(),'ki')};$('muki').onclick=()=>{Oto.play('tap');Scene.niYaw()};
 $('modosu').onclick=()=>{if(!old.length)return;P.niwa=old.pop();keep();Scene.setNiwa(P.niwa);bt()};$('hajime').onclick=()=>{put({},'don');Scene.setNiwa({})};
 $('owari').onclick=()=>{Scene.niwaru(false);home('すてきな 島に なったね')}}
const shas={};
function kagu(k='bed'){const enter=mode!=='kagu';mode='kagu';if(enter)say('しごとを 1つ すると<br>ほしが 1こ もらえるよ');
 if(!shas[k])shas[k]=k==='wall'||k==='floor'?Mono.LIST[k].map((x,i)=>Heya.swatch(k,i)):[k==='bed'||k==='desk'?Scene.shots(k,[0])[0]:'',...Scene.shots(k,Mono.LIST[k].map((x,i)=>i).filter(i=>i&&Mono.LIST[k][i][0]!=='なし'))];
 narabe({modo:'へやへ もどる',title:'家具',keys:['bed','desk','shelf','table','rug','deco','wall','floor'],k,M:heyaM(),head:q=>Mono.HEAD[q],pic:i=>shas[k][i],show:on=>Scene.setRoom(on,hirosa(),true),end:()=>naka(),again:kagu,note:(q,i,t)=>q==='deco'&&i&&!t&&!Mono.isOn(heyaM(),q,i)?Mono.LIST[q][i][0]+'を しまった':q==='deco'&&i&&Scene.semai(i)?'へやが せまくて かさなるよ<br>ほかの ものを しまってね':''})}
// ── 船 ── 行き先を選ぶ
// ── つり ── えさは ほし1こで 3こ買う。つれるのは ことわざカード（kotowaza.js）。かげの大きさで 中身が かわる。逃げられても えさは へらない
PIC.kado=`"data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x2='0' y2='1'><stop stop-color='#bfe9fb'/><stop offset='1' stop-color='#6cc0e2'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/><path d='M0 78q12-7 25 0t25 0 25 0 25 0V100H0z' fill='#3f9fc8'/><g transform='rotate(-13 40 50)'><rect x='20' y='24' width='38' height='52' rx='6' fill='#e2664f' stroke='#fff' stroke-width='3'/></g><g transform='rotate(9 56 48)'><rect x='36' y='20' width='40' height='54' rx='6' fill='#fffaf0' stroke='#ffb52e' stroke-width='4'/><rect x='42' y='27' width='28' height='21' rx='3' fill='#a8d88a'/><circle cx='56' cy='37' r='7' fill='#ffcf5c'/><path d='M44 56h24M44 64h16' stroke='#7b6a5c' stroke-width='4' stroke-linecap='round'/></g></svg>").replace(/'/g,'%27')}"`;
const kadoE=(i,ato='')=>{const c=Koto.L[i];return`<div class="kd r${c.n}"><div class="kfu"><div class="kf"><div class="ki">${Koto.e(i)}${c.n?'<u class="niji"></u>':''}<u class="kira"></u><i class="no">${+i+1}／${Koto.L.length}</i><i class="hs" aria-hidden="true">${'★'.repeat(c.n+1)}</i><div class="kk${(n=>n>14?' l':n>10?' m':'')(Koto.kanji(c.k).length)}">${Koto.ruby(c.k)}</div></div></div><div class="kb" aria-hidden="true"><span>ことわざ</span></div></div><div class="kt"><b>${['ふつうの','めずらしい','でんせつの'][c.n]} カード</b><p><i>いみ</i>${c.i}</p><p><i>つかいかた</i>${c.r}</p>${ato}</div></div>`};
const kadoYomu=i=>{const c=Koto.L[i];eigo([Koto.hira(c.k),c.i,c.r].map(t=>t.replace(/ /g,'')),'ja-JP')},yomuB=()=>self.speechSynthesis?'<button id="k_yo">よんで</button>':'';
let turiMae='home';const turiEsa=()=>`<span class="hosi es">★ ${save.mono.star}　えさ ${save.turi.e}</span>`;
Scene.hook.turi=()=>{if(!save.turi||!['home','tanken'].includes(mode))return;turiMae=mode;document.body.classList.remove('tan');mode='turi';lock=true;title();Scene.negau('');Scene.turi.set(true);turiG('さんばしへ 行くよ')};
const turiOwari=(f=turiMae)=>{hush();Scene.turi.set(false);home('');if(f==='tanken')tanken()};
// したの画面。ボタンは1つで、なげる→あわせる→おしつづける と かわる
const TGO={hima:'なげる',nage:'なげる',mati:'まだ まだ…',kita:'いまだ！ おす！',niga:'あーっ',hiki:'つれた！',age:'つれた！'},turiHima=()=>save.turi.e?'「なげる」を おしてね':'えさが なくなったよ';
function turiG(t){const st=Scene.turi.st(),e=save.turi.e,nai=st==='hima'&&!e;$('panel').className='';$('main').innerHTML=`<div class="top">${mo('やめる')}<h2 class="tg">つり</h2>${turiEsa()}</div>${nai?`<p class="sub">${save.mono.star?'えさを かうと つりが できるよ。':'しごとを すると ★が もらえて、えさが かえるよ。'}</p>`:''}<button id="t_go" class="${st==='kita'?'kita':''}"${nai||!['hima','mati','kita'].includes(st)?' disabled':''}>${TGO[st]||'なげる'}</button><div id="t_ge" hidden><p><span>いと</span><i class="ito"><b></b></i></p><p><span>きょり</span><i class="kyo"><b></b></i></p></div><div class="row${nai?' kau':''}"><button id="t_es"${st==='hima'&&save.mono.star?'':' disabled'}>えさを かう<small>★1で ${Koto.ESA}こ</small></button><button id="t_ka">カード ${Koto.aru(save.turi)}／${Koto.L.length}</button></div>`;$('t_es').onclick=()=>{if(Scene.turi.st()!=='hima'||!Core.esaKau(save))return;keep();Oto.play('kira');turiG(`えさを ${Koto.ESA}こ かったよ`)};
 $('owari').onclick=()=>turiOwari();$('t_ka').onclick=()=>{turiOwari('home');kadoT('turi')};
 // ゆびや マウスは 下の pointerdown。読み上げソフトなどの「おした」だけの合図は、おす・はなすを 切りかえる
 $('t_go').onclick=e=>{if(!e.detail)turiOsu(!(Scene.turi.st()==='hiki'&&Scene.turi.osiru()))};$('t_go').oncontextmenu=e=>e.preventDefault();if(t!==undefined)say(t)}
const turiOsu=b=>{const st=Scene.turi.st();if(!b||st!=='hima')return Scene.turi.osu(b);if(save.turi.e>0&&Scene.turi.nageru())turiG('それっ！')},turiOk=()=>mode==='turi'&&$('t_go')&&!$('t_go').disabled;
{let id=null;const hanasu=()=>{id=null;if(mode==='turi')turiOsu(false)};document.addEventListener('pointerdown',e=>{if(id===null&&turiOk()&&(e.target.id==='t_go'||e.target.tagName==='CANVAS')){id=e.pointerId;turiOsu(true)}});for(const n of['pointerup','pointercancel'])document.addEventListener(n,e=>{if(e.pointerId===id)hanasu()});window.addEventListener('blur',hanasu);document.addEventListener('visibilitychange',()=>document.hidden&&hanasu());
 const ki=e=>e.key===' '||e.key==='Enter';document.addEventListener('keydown',e=>{if(ki(e)&&turiOk()&&(e.target.tagName!=='BUTTON'||e.target.id==='t_go')){e.preventDefault();if(!e.repeat)turiOsu(true)}});document.addEventListener('keyup',e=>{if(ki(e)&&mode==='turi'&&(e.target.tagName!=='BUTTON'||e.target.id==='t_go')){e.preventDefault();turiOsu(false)}})}
// 引っぱり合いの間は、おしている ボタンを 作り直さずに、字と 目もりだけ かえる
const turiHiki=()=>{const g=$('t_go'),h=Scene.turi.hk();if(!g||!h)return;g.className=h.ab?'abare':'hiku';g.textContent=h.ab?'はなして！':'おしつづけて！';say(h.ab?'あばれてる！ ゆびを はなして！':'いまの うちに ひっぱれ！')};
const NIGE={haya:'はやすぎた！ にげちゃった',oso:'おそかった！ にげちゃった',kire:'いとが 切れた！<br>あばれたら ゆびを はなそう',tooi:'とおくへ にげられた！<br>おとなしい うちに ひっぱろう'};
let turiMax=2,turiK=1,turiR=null;// turiMax＝にがした あとに 来る かげの、いちばん大きい大きさ
Scene.hook.turiNow=(n,v)=>{if(mode!=='turi')return;if(n==='hajime'||n==='modoru')return turiG(turiHima());if(n==='kage')return turiK=Koto.kage(save.turi,turiMax);if(n==='mieta')return turiG(['小さい かげが 来た','かげが 来たよ','大きい かげだ！！'][v]+'<br>うきが しずむまで まとう');if(n==='tun')return say('つん… まだ まだ');if(n==='kita')return turiG('いまだ！');
 if(n==='hiki'){$('main').querySelector('.row').hidden=true;$('t_ge').hidden=false;return turiHiki()}if(n==='kawaru')return turiHiki();
 if(n==='ugoku'){const h=Scene.turi.hk(),[a,b]=$('t_ge')?.querySelectorAll('b')||[];if(b){a.style.width=Math.min(100,h.h*100)+'%';a.className=h.h>.7?'abu':h.h>.4?'tyu':'';b.style.left=(1-h.d)*100+'%'}return}
 if(n==='nige'){turiMax=turiK;return turiG(NIGE[v]+'<br>えさは へって いないよ')}
 // つれた：先に記録してから 見せる。かえす数は 絵の番号（turi.js の MONO）
 if(n==='ageru'){turiMax=2;turiR=Koto.hiku(save.turi,turiK);if(turiR?.hosi)save.mono.star++;keep();turiG('つれた！ なにかな？');return!turiR||turiR.m==='card'?0:turiR.m==='esa'?1:2+turiR.i}
 if(n!=='tore')return;const r=turiR;turiR=null;if(!r)return turiG(turiHima());
 if(r.m!=='card'){const e=r.m==='esa',g=save.turi.g%Koto.GOMI||Koto.GOMI;$('main').innerHTML=`<div class="top">${mo('やめる')}<h2>${e?'えさの はこ':Koto.GOMIMEI[r.i]}</h2>${turiEsa()}</div><p class="tm">${e?`えさが ${r.n}こ ふえた！`:r.hosi?'ゴミ 5こめ！ ★を 1こ どうぞ':`海が きれいに なったよ<br><small>ゴミ ${g}／${Koto.GOMI}　5こで ★1</small>`}</p><button id="t_tu">${save.turi.e?'つぎを つる':'つづける'}</button>`;$('owari').onclick=()=>turiOwari();$('t_tu').onclick=()=>{Scene.turi.tugi();turiG(turiHima())};Oto.play(e||r.hosi?'hoshi':'ton');return say(e?'えさが つれた！ ラッキー':`${Koto.GOMIMEI[r.i]}が つれた…`)}
 const aru=Koto.aru(save.turi),zen=r.hajime&&aru===Koto.L.length;$('panel').className='kdp';
 $('main').innerHTML=kadoE(r.i,`<div class="new">${r.hajime?`あたらしい カード！ <small>${aru}／${Koto.L.length}</small>`:`もってる カード <small>${save.turi.c[r.i]}まいめ</small>`}</div>`)+`<div class="row">${yomuB()}<button id="t_tu">${save.turi.e?`つぎを つる（えさ ${save.turi.e}）`:'つづける'}</button></div>`;$('panel').scrollTop=0;say('なにが つれたかな？');
 // 絵が とどいてから うらがえす（とどかなくても 2.5秒で めくる）
 const kd=$('main').querySelector('.kd'),hiraku=()=>{if(!kd.isConnected||!kd.classList.contains('mat'))return;kd.classList.replace('mat','mek');Oto.play(r.hajime?'kira':'hoshi');say(zen?'すごい！ カードが ぜんぶ そろった！':r.hajime?'ことわざカードを つったよ':'かぶった カードは 3まいで ★1に なるよ');if(zen)Scene.cheer(2.5)};kd.classList.add('mat');kd.querySelector('.kfu').onclick=hiraku;Promise.race([kd.querySelector('img').decode().catch(()=>{}),new Promise(f=>setTimeout(f,2500))]).then(()=>setTimeout(hiraku,500));
 $('t_tu').onclick=()=>{hush();turiG(turiHima())};if($('k_yo'))$('k_yo').onclick=()=>kadoYomu(r.i)};
// カードちょう：島からも たんけんからも すぐ開ける。もどると 元の所へ
$('kadobtn').hidden=TK;$('kadobtn').onclick=()=>{if(!save.turi||!(mode==='tanken'||mode==='home'&&!lock))return;const f=mode;if(f==='tanken')home('');kadoT(f)};
// ── 夜と昼 ── ふだんは時計のとおり。ボタンで かえた分は、つぎに時計の夜・昼が かわるまで
let soraT=null,soraJ=null;const soraYoru=()=>soraT===null?soraJ:soraT,sora=sugu=>{const j=Core.yoruJi(new Date().getHours());if(j!==soraJ){soraJ=j;soraT=null}const y=soraYoru();Scene.setYoru(y,sugu);document.body.classList.toggle('yoru',y);$('soratx').textContent=y?'朝にする':'夜にする'};
$('sorabtn').onclick=()=>{if(!(mode==='tanken'||mode==='home'&&!lock))return;soraT=!soraYoru();sora();Oto.play('kira');say(soraT?'夜に なったよ<br>ほたるが とんでいるよ':'朝に なったよ')};setInterval(()=>sora(),30000);
$('turibtn').hidden=TK;$('turibtn').onclick=()=>{if(['home','tanken'].includes(mode)&&!(mode==='home'&&lock)&&save.turi){if(Scene.turi.iku())say('つりばまで あるくよ');else say(Scene.sima()>1?'つりばは じぶんの島に あるよ':'いまは 行けないよ')}};
// ── カードちょう ── d＝もどる先、n＝めずらしさ
let kadoD='',kadoN=0;
function kadoT(d,t){if(d!==undefined)kadoD=d;hush();mode='kado';lock=true;title();$('panel').className='kdp';const u=save.turi,k=Koto.kaburi(u),h=Koto.nedan(u);
 $('main').innerHTML=`<div class="top">${mo(kadoD?'島へ もどる':'もどる')}<h2>カードちょう</h2>${hosi()}</div><div class="tabs w">${Koto.NAMAE.map((n,i)=>{const l=Object.keys(u.c).filter(j=>Koto.L[j].n===i).length;return`<button id="kn${i}" aria-pressed="${i===kadoN}">${n}<br><small>${l}／${Koto.L.filter(c=>c.n===i).length}</small></button>`}).join('')}</div>
<button id="k_uru"${h?'':' disabled'}>${h?`かぶり ${h*Koto.URU}まいを うる → ★${h}`:`かぶり ${k}まい（3まいで ★1）`}</button><div class="kg3">${Koto.L.map((c,i)=>c.n!==kadoN?'':u.c[i]?`<button id="kc${i}" class="r${c.n}">${Koto.e(i,1)}<span><q>${Koto.kugiri(c.k)}</q></span>${u.c[i]>1?`<em>${u.c[i]}</em>`:''}</button>`:'<button disabled class="nai"><i>？</i></button>').join('')}</div>`;
 say(t??(Koto.aru(u)?'カードを おすと 大きく 見られるよ':'海べの つりばで カードが つれるよ'));$('owari').onclick=()=>{if(!kadoD){mode='home';lock=false;return koukan()}home('');if(kadoD==='tanken')tanken()};
 for(const i of[0,1,2])$('kn'+i).onclick=()=>{kadoN=i;kadoT(undefined,'')};$('k_uru').onclick=()=>{const n=Koto.uru(save.turi);if(!n)return;save.mono.star+=n;keep();Oto.play('hoshi');const y=$('panel').scrollTop;kadoT(undefined,`カードを うって ほしを ${n}こ もらったよ！`);$('panel').scrollTop=y};
 for(const i in u.c)if($('kc'+i))$('kc'+i).onclick=()=>{const y=$('panel').scrollTop;$('main').innerHTML=`<div class="top">${mo('もどる')}<h2>${u.c[i]}まい もってるよ</h2></div>${kadoE(i)}${yomuB()?`<div class="row">${yomuB()}</div>`:''}`;$('panel').scrollTop=0;say('');$('owari').onclick=()=>{kadoT(undefined,'');$('panel').scrollTop=y};if($('k_yo'))$('k_yo').onclick=()=>kadoYomu(i)}}
Scene.hook.fune=()=>{const v=mode==='visit',m=(v?saki:save).mura;if(!v&&!['home','tanken'].includes(mode)||!m)return;if(!v){document.body.classList.remove('tan');mode='fune'}lock=true;title();$('panel').className='';const ima=Scene.sima(),L=[1,2,3,4].filter(n=>n<=m.sima&&n!==ima),end=()=>{if(v)return tomoSoto(true);mode='home';lock=false;tan=false;tanken()};
 $('main').innerHTML=`<div class="top">${mo(v?'もどる':'のらない')}<h2>どこへ 行く？</h2></div><div class="row two" id="iki">${L.map(n=>`<button id="s_${n}">${SIMAN[n]}</button>`).join('')}</div>`;say('ふねに のって 行こう！');$('owari').onclick=end;
 for(const n of L)$('s_'+n).onclick=async()=>{$('main').innerHTML=`<h2>${SIMAN[n]}へ 出発！</h2>`;say('');if(!v)mode='build';await Scene.fune(n);if(v)mode='visit';end();say(`${SIMAN[n]}に ついたよ！`)}};
$('funebtn').onclick=()=>{if(mode==='tanken'){Scene.funeIku();say('ふねまで あるくよ')}};
Scene.hook.umi=()=>{if(!TK&&(mode==='home'||mode==='tanken'))setTimeout(()=>say('「きがえ」で みずぎを きると<br>海で およげるよ'))};
Scene.hook.door=()=>{if(mode==='tanken'){if(hirosa()<0)return say('家が できたら 入れるよ');mode='home';document.body.classList.remove('tan');tan=true;ie()}else if(mode==='home')ie();else if(mode==='visit')tomoNaka()};Scene.hook.out=deru;
// ── 友達の島：見た目だけの「しょうたいリンク」で行き来する ──
const HERE=/^https/.test(location.protocol)?location.origin+location.pathname:'https://nakama-no-shima.github.io/',esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
function tomo(){if(mode!=='home')return;mode='tomo';lock=true;title();$('panel').className='';
 $('main').innerHTML=`<div class="top">${mo()}<h2>ともだちの 島</h2></div><div class="row two"><button id="yobu">じぶんの 島に よぶ</button></div><input id="url" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="ともだちの リンク" placeholder="もらった リンクを ここに はる">${save.tomo.length?`<div class="row tomo">${save.tomo.map((x,i)=>`<button id="f${i}">${esc(x.n)}</button>`).join('')}</div>`:''}<p class="sub">リンクで 見えるのは、島の 名前・家・服・家具だけ。べんきょうの きろくは 見えません。島の 名前に 本名は 入れないでね。</p>`;say('');
 const end=()=>{$('url').blur();scrollTo(0,0);home('')};$('owari').onclick=end;
 $('yobu').onclick=async()=>{const url=HERE+'#t='+Mono.invite(save,dans()),text='わたしの 島に あそびに きてね！';try{if(navigator.share){await navigator.share({text,url});return}await navigator.clipboard.writeText(url);say('リンクを コピーしたよ。ともだちに おくってね')}catch(e){if(e?.name==='AbortError')return;$('url').value=url;$('url').select();say('下の リンクを コピーして おくってね')}};
 $('url').oninput=()=>{const c=Mono.codeOf($('url').value);if(!c)return;if(Mono.visit(c)){$('url').blur();scrollTo(0,0);iku(c)}else say('この リンクでは いけないみたい')};
 save.tomo.forEach((x,i)=>$('f'+i).onclick=()=>iku(x.c))}
// 体験版の「つづき」：本編で できることと、記録の引きつぎ。大人が読む所なので漢字を使う
function tsuzuki(){if(mode!=='home')return;mode='tomo';lock=true;title();$('panel').className='';
 $('main').innerHTML=`<div class="top">${mo()}<h2>つづきは 本編で</h2></div><p class="sub tz"><b>おうちの人へ</b><br>体験版は、2年生の九九3つの段・漢字${TK.kanji}字・おはなし問題${TK.story*5}問と、家の1段目までです。<br>本編は、小1〜中1の全教科です。家も最後まで建ち、服と家具がそろい、友達の島へ行けて、海で泳げます。</p><button id="hikitsugi">記録の 控えを コピーする</button><textarea id="hk" aria-label="記録の控え" readonly rows="2" hidden></textarea><p class="sub tz">控えを取っておくと、本編の「おうちの人の画面」→「控えから戻す」に貼るだけで、この島と勉強の記録のまま続けられます。</p>`;say('');
 $('owari').onclick=()=>home('');$('hikitsugi').onclick=async()=>{let t;try{t=await Core.pack(save)}catch{return say('このスマホでは 控えを 作れませんでした')}const h=$('hk');if(!h)return;h.hidden=false;h.value=t;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{h.focus({preventScroll:true});h.select();h.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch{}}say(ok?'コピーしました。メモや LINEに はって とっておいてください':'下の 文字を 長おしして コピーしてください')}}
let saki=null;
function iku(c){const v=Mono.visit(c);if(!v)return false;memo(false,true);hush();Scene.clear();Scene.near(false);mode='visit';lock=true;v.nm=Core.nameFix(v.nm)||'ともだちの島';saki=Core.naosu(v);if(save.g){save.tomo=Mono.addTomo(save.tomo,v.nm,c);keep()}title();$('nm').textContent=v.nm;$('lv').textContent='';$('panel').className='';
 if(!save.sei)Scene.setSei(v.sei==='g'?'b':'g');Scene.setGuest({sei:v.sei,on:v.mono.on});Scene.setHouse(Core.look(v));Scene.setBuild(v.ie.isl,v.mura.sima);Scene.setDecor(v.decor.map(Number));Scene.setMura(Core.ie(v));Scene.setSoto(v.mura.so.o);Scene.setNiji(false);Scene.setNiwa(v.mono.on.niwa);Scene.setJuu(Core.juu(v));Scene.setNakama(Core.nakama(v));Scene.negau('');Scene.home();Scene.cheer(1.4);tomoSoto(true);return true}
function tomoSoto(first){if(!first)Scene.goOut();const ok=Core.look(saki).size>=0;$('main').innerHTML=`<h2>${esc(saki.nm)}に きたよ！</h2><div class="row two">${mo('じぶんの島へ','v_end')}${ok?'<button id="v_in">家に 入る</button>':''}</div>`;say('じめんを タップすると 歩くよ');if(ok)$('v_in').onclick=tomoNaka;$('v_end').onclick=()=>{saki=null;Scene.setGuest(null);brand();apply();Scene.home();home('おかえり！')}}
function tomoNaka(uchi){const z=Core.look(saki).size;if(z<0)return;if(uchi!==true){kai=0;Scene.goIn(saki.mono.on,z)}$('main').innerHTML=`<h2>${esc(saki.nm)}の 家の 中</h2><div class="row">${mo('外へ 出る','v_out')}</div><div class="row">${z===2?`<button id="v_kai">${kai?'1かいへ 下りる':'2かいへ 上がる'}</button>`:''}${okuAru(saki)?'<button id="v_oku">屋上へ 上がる</button>':''}</div>`;say('');if($('v_oku'))$('v_oku').onclick=okujo;if($('v_kai'))$('v_kai').onclick=()=>Scene.kaidan();$('v_out').onclick=()=>tomoSoto()}
// リンクを開いて来たとき
const link=()=>{if(TK)return false;const c=Mono.codeOf(location.hash);if(!c)return false;history.replaceState(null,'',location.pathname+location.search);return c};
addEventListener('hashchange',()=>{const c=link();if(c&&mode==='home')iku(c)});
// スマホの「もどる」（ボタンや、はしからのスワイプ）でも、1つ前の画面へ。島の画面では、もう1回で とじる
const tomeru=()=>{if(!history.state?.g)history.pushState({g:1},'')};
document.addEventListener('click',tomeru);
addEventListener('popstate',()=>{if(history.state?.g||Mono.codeOf(location.hash))return;const b=mode==='tanken'?$('tanend'):mode==='oya'?$('o_close'):document.querySelector('#main .mo');if(b){tomeru();b.click()}else if(mode==='home')say('もう1回 もどると ゲームを とじるよ')});
// ── おうちの人の画面 ──
const apply=()=>{if(!SEI[save.sei])save.sei='';Scene.setSei(save.sei);Scene.setHero(save.mono.on);setIe();Scene.setBuild(save.ie.isl,save.mura?.sima);document.body.classList.toggle('funa',save.mura?.sima>2);Scene.setDecor(dans());Scene.setMura(Core.ie(save));Scene.setSoto(save.mura?.so.o);Scene.setNiji(Core.nijiAru(save,today()));Scene.setNiwa(save.mono.on.niwa);Scene.setJuu(Core.juu(save));Scene.setNakama(Core.nakama(save))};
// g＝{save,k,r} なら合言葉で戻した島、'mae'＝1つ前の島
const swap=(s,g)=>{const old=JSON.stringify(save),id=who.cur();okuru();use(s);who.setPrev(old);g==='mae'?net.back(id):net.change(id,g?.k?g:null);keep();okuru();apply()};
// 控えの文字か、合言葉を読む。読めない＝null、つながらない＝false
const yomitoru=async t=>{const s=await Core.unpack(t);return s?{save:s}:net.on?net.pull(t):null},DAME=g=>g===false?'ネットに つながりませんでした。電波のよい所で、もう一度ためしてください。':net.on?'見つかりませんでした。文字がちがっていないか、全部入っているか確かめてください。':'読み取れませんでした。文字が全部入っているか確かめてください。';
const enter=s=>{use(s);apply()};
Oya.hold($('oyabtn'),()=>mode==='home'||(mode!=='load'&&!lock&&say('さきに しごとを おわらせてね'),false),()=>{mode='oya';hush();
 Oya.open({save:()=>save,keep,canSave:who.ok,hasPrev:()=>!!who.prev(),who,net,osirase,okuru,yomu:yomitoru,DAME,pick:id=>{okuru();enter(who.pick(id))},add:()=>{okuru();enter(who.add())},drop:()=>{okuru();enter(who.drop())},sub:(k,g)=>{Core.setSub(save,k,g);keep();enter(save)},replace:swap,prev:()=>{const r=Core.parseSave(who.prev());if(!r.bad)swap(r.save,'mae')},close:()=>{apply();home('')}})},()=>say('おうちの人が 3びょう おすと ひらくよ'));
// 開いたまま次の日になったら、しごとを新しくする
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();if(mode==='kagu'||mode==='kyara')tamesi?.();okuru()}else if(sinsen())return;else{sora();osh();if(mode==='home'&&save.today.day!==today())home()}});

// おためし版（tameshi.js）にだけ、早送りに使う物をわたす
TS?.({toiDan,get save(){return save},get mode(){return mode},set mode(v){mode=v},set lock(v){lock=v},today,keep,apply,title,kita,home,finish,say,mo,job:()=>{job={day:today(),before:dans()}},tomeru:()=>{hush();memo(false,true);Scene.clear()}});
Scene.load(p=>$('bar').style.width=p*100+'%').then(()=>{apply();sora(true);Scene.start();const c=link();if(!c||!iku(c))home();$('load').hidden=true;okuru();osh()}).catch(e=>{console.error(e);$('load').textContent='よみこめませんでした。ページを ひらきなおしてね。'});
}
