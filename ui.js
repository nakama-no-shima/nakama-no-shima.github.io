// 画面の流れ：しごとを選ぶ → 九九／漢字／おはなし → 仲間が木をはこぶ → 工事
{
const $=i=>document.getElementById(i),today=()=>Core.dayKey(new Date());
let pool,S4,ST4,kanjiN,KANJI,STROKES,DATA,save,mode='load',lock=false,run=0,job=null;

// ── 記録 ──
const who=Who.make({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}),keep=()=>who.write(save);
// 使う人やレベルが変わったら、問題を入れかえる
const brand=()=>{const n=save.nm||'なかまの島';$('nm').textContent=document.title=n;$('hometitle').content=n};
const use=s=>{save=s;brand();const g=s.sub.kanji||2;S4=s.sub.calc>2;ST4=s.sub.story>2;kanjiN=GRADES[g].kanji;KANJI=KANJIS[g];STROKES=Object.assign({},...Object.values(STROKE));pool=Object.keys(KANJIS).filter(n=>n<=g).flatMap(n=>KANJIS[n]);DATA=Object.fromEntries(pool.map(k=>[k[0],k]))};
use(who.read());

// ── 共通 ──
const say=t=>{$('say').innerHTML=t;$('say').hidden=!t};
const hush=()=>{run++;if(self.speechSynthesis)speechSynthesis.cancel()};
const heroes=()=>Math.min(3,save.steps),dans=()=>CALC.decor(save);
const SEI={g:'女の子',b:'男の子'},other=()=>save.sei==='g'?'b':'g';
function title(){const p=Core.site(save);const l=who.list();$('lv').textContent=(l.length>1&&!save.nm?l.find(x=>x.id===who.cur()).label+'　':'')+(!p.name?'島が ぜんぶ かんせい':`${p.name}づくり ${p.at} / ${p.need}`)}
Scene.hook.walk=()=>{if(mode==='home')say('')};

// ── しごとを選ぶ ──
function home(msg){memo(false,true);mode='home';lock=false;job=null;hush();Scene.clear();if(!save.g)return chooseGrade();if(!save.sei)return chooseSei();Core.roll(save,today());keep();title();if(save.ie.wait)return erabu();
 const d=save.today.done,left=(q,n)=>q?q.list.length-q.i:n,n=left(S4?save.today.c:save.today.q,6),k=left(save.today.k,kanjiN),first=S4?'calc':'kuku',card=(id,name,left)=>`<button class="job ${d[id]?'done':''}" id="j_${id}"><span>${name}</span><small>${d[id]?'できた！ もっと やる':left}</small></button>`;
 $('main').innerHTML=`<h2>しごと</h2>`+card(first,S4?'計算':'九九',n<6?`あと ${n}もん`:'6もん')+card('kanji','漢字',k<kanjiN?`あと ${k}字`:kanjiN+'字')+card('story','おはなし もんだい','1もん')+`<p class="sub">${who.ok()?(tsugi()?`3つ できると、「${tsugi()}」を えらべるよ。`:Core.site(save).name?'3つ できると、島の 工事が すすむよ。':Core.giftLeft(save)?'3つ できると、もようがえの ものが もらえるよ。':'島は かんせい！ すきなだけ あそんでね。'):'この画面では、きろくが のこりません。'}</p>`;
 $('j_'+first).onclick=S4?calc4:kuku;$('j_kanji').onclick=kanji;$('j_story').onclick=ST4?story4:story;say(msg===undefined?'じめんを タップすると 歩くよ':msg)}
// ── 家を選ぶ・もようがえ ──
const IE=Core.IE,tsugi=()=>{const k=Core.nextSlot(save);return k&&IE.head[k]},FIRST='さいしょ',nameOf=(k,i)=>i===3?FIRST:IE.name[Core.slotKey(save,k)][i],setIe=f=>Scene.setHouse(Core.look(save),f);
const pics=(k,ids,lock)=>{const l=Core.look(save),ok=ids.filter(i=>!lock(i)),ph=Scene.photos(ok.map(i=>({...l,[k]:i})),l,k);return`<div class="pic">${ids.map(i=>lock(i)?'<button disabled><i>？</i>ひみつ</button>':`<button id="p${i}" aria-pressed="false"><img alt="" src="${ph[ok.indexOf(i)]}">${nameOf(k,i)}</button>`).join('')}</div>`};
const mark=n=>document.querySelectorAll('.pic button[id]').forEach(b=>b.setAttribute('aria-pressed',b.id==='p'+n));
// しごとが3つ終わったら：3つの中から1つ
function erabu(){const k=Core.nextSlot(save);let c=-1;mode='erabu';lock=true;$('box').hidden=true;title();Scene.focus(true);
 $('main').innerHTML=`<h2>${IE.head[k]}を えらぼう</h2>${pics(k,[0,1,2],()=>false)}<button id="kime" disabled>これに する</button>`;say('おすと、島の 家で ためせるよ');
 for(const i of[0,1,2])$('p'+i).onclick=()=>{if(c===i)return;c=i;mark(i);Scene.setHouse({...Core.look(save),[k]:i},k);say(nameOf(k,i));$('kime').disabled=false};
 $('kime').onclick=async()=>{if(c<0)return;const n=nameOf(k,c);if(!Core.choose(save,c))return;keep();title();setIe();$('main').innerHTML=`<h2>${n}に きまり！</h2>`;say(Core.nextSlot(save)?`${n}が できた！`:'家が かんせい！');Scene.cheer(1.6);await Scene.wait(2400);Scene.focus(false);home(tsugi()?`つぎは「${tsugi()}」を えらべるよ`:'つぎは 島の 工事だよ。家は「もようがえ」で かえられるよ')}}
// もようがえ：持っているものに変える
const ROOF=['赤','青','むらさき','みどり'],DOT=['#b5472f','#2f6f94','#6d4a92','#3e7a4e'];
function moyo(k){const l=Core.look(save),tabs=IE.order.filter(t=>t==='extra'?l.size<3&&l.size>=0&&save.ie.n>5:l[t]>=0);if(!tabs.length)return say('家が できたら かえられるよ');
 k=k||tabs[0];const enter=mode!=='moyo';mode='moyo';lock=true;$('box').hidden=true;if(enter)Scene.focus(true);const own=k==='color'?[]:Core.owned(save,k),name={size:'大きさ',roof:'やね',wall:'かべ',win:'まど',yard:'にわ',extra:'へや',color:'やねの色'};
 $('main').innerHTML=`<div class="top"><h2>もようがえ</h2><button id="owari">おわる</button></div><div class="tabs">${[...tabs,...(l.roof>=0?['color']:[])].map(t=>`<button id="t_${t}" aria-pressed="${t===k}">${name[t]}</button>`).join('')}</div>`+(k==='color'?`<div class="pic">${ROOF.map((n,i)=>`<button id="p${i}"><i style="background:${DOT[i]}"></i>${n}</button>`).join('')}</div>`:pics(k,own.includes(3)?[0,1,2,3]:[0,1,2],i=>!own.includes(i)));
 mark(l[k]);say(k!=='color'&&own.length<3?'「？」は、しごとを すると もらえるよ':'すきな ものを おしてね');$('owari').onclick=()=>{Scene.focus(false);home('')};
 for(const b of document.querySelectorAll('.tabs button'))b.onclick=()=>moyo(b.id.slice(2));
 for(const b of document.querySelectorAll('.pic button[id]'))b.onclick=()=>{const i=+b.id[1];if(k==='color')save.roof=i;else if(!Core.change(save,k,i))return;keep();setIe(k==='color'?'roof':k);mark(i);say(k==='color'?ROOF[i]+'の やね':nameOf(k,i));if(k==='size')setTimeout(()=>{if(mode==='moyo'&&$('t_size')?.getAttribute('aria-pressed')==='true'&&!!$('t_extra')!==(Core.look(save).size<3&&save.ie.n>5))moyo('size')},900)}}
// はじめて開いたときだけ：学年、つぎに男の子・女の子を選ぶ
function chooseGrade(){mode='sei';title();$('box').hidden=true;const l=Object.keys(GRADES).filter(g=>GRADES[g].sub.calc);$('main').innerHTML=`<h2>なん年生？</h2><div class="row two">${l.map(g=>`<button id="g_${g}">${GRADES[g].name}</button>`).join('')}</div><p class="sub">あとから おうちの人が かえられるよ。</p>`;say('');for(const g of l)$('g_'+g).onclick=()=>{Core.setGrade(save,+g);use(save);keep();home()}}
function chooseSei(){mode='sei';title();$('box').hidden=true;$('main').innerHTML='<h2>どっちで あそぶ？</h2><div class="row two"><button id="s_g">女の子</button><button id="s_b">男の子</button></div><p class="sub">あとから「キャラ」で かえられるよ。</p>';say('');for(const k of['g','b'])$('s_'+k).onclick=()=>{save.sei=k;keep();Scene.setSei(k);Scene.puff();nameIsle(true)}}
// 島の名前：打つと、案がボタンになる。押したら決まり
function nameIsle(first){mode='sei';lock=true;$('box').hidden=true;title();$('main').innerHTML=`<div class="top"><h2>島の 名前を つけよう</h2><button id="ato">${first?'あとで':'もどる'}</button></div><input id="nmin" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="島の名前" placeholder="ここに 名前を 入れてね"><div class="row two" id="nmgo"></div><p class="sub">自分の 名前でも、すきな ことばでも いいよ。${save.nm?'':'<br>'}あとから「キャラ」で かえられるよ。</p>`;say('');
 const inp=$('nmin'),end=m=>{inp.blur();scrollTo(0,0);home(m)},draw=()=>{$('nmgo').replaceChildren(...Core.nameIdeas(inp.value).map((n,i)=>{const b=document.createElement('button');b.id='nm'+i;b.textContent=n;b.onclick=()=>{save.nm=Core.nameFix(n);keep();brand();Scene.cheer(1.4);end('すてきな 名前だね！')};return b}))};
 inp.value=[...save.nm].slice(0,10).join('');inp.oninput=draw;draw();$('ato').onclick=()=>end()}
const back=()=>{if(!lock)home('')};

// ── 九九 ──
function kuku(){if(lock||mode!=='home')return;const day=today(),t=Core.roll(save,day);if(!t.q)t.q={list:Core.pickKuku(save,day),i:0};keep();mode='kuku';job={day,q:t.q,before:dans(),go:'kuku',step:ask};ask()}
function ask(){const q=job.q;if(q.i>=q.list.length){job.q=null;return finish('kuku')}
 lock=false;Scene.clear();const [a,b,again]=q.list[q.i];Object.assign(job,{a,b,again:!!again,hint:0,miss:0,text:''});
 $('main').innerHTML=`<div class="top"><span>${again?'もういちど':'九九'}　あと ${q.list.length-q.i}もん</span><button id="back">もどる</button></div><div id="eq">${a} × ${b} ＝ <b id="ansbox"></b></div><div id="pad">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button id="n${n}">${n}</button>`).join('')}</div><div class="row"><button id="del">けす</button><button id="hint">ヒント</button><button id="go">こたえる</button></div>`;
 $('back').onclick=back;for(let n=0;n<10;n++)$('n'+n).onclick=()=>{if(!lock&&job.text.length<2){job.text+=n;$('ansbox').textContent=job.text}};
 $('del').onclick=()=>{if(!lock){job.text='';$('ansbox').textContent=''}};$('hint').onclick=()=>{if(!lock)kukuHint()};$('go').onclick=kukuAnswer;say(again?'さっきの もんだいだよ':'')}
function kukuHint(pre=''){const {a,b}=job;job.hint=Math.min(3,job.hint+1);if(job.hint===1)Scene.groups({kind:'kuku',per:a,n:b});
 say(pre+[`${a}人ずつ ${b}組 いるよ`,b>1?`${a} × ${b-1} ＝ ${a*(b-1)}　それに ${a}を たすと？`:`${a}が 1つ だよ`,`「${Core.READ[a][b]}」`][job.hint-1]);$('hint').textContent=`ヒント ${job.hint}/3`}
function kukuAnswer(){if(lock||!job.text)return;const {a,b,q}=job;
 if(+job.text===a*b){lock=true;if(!job.miss&&!job.again)Core.answerKuku(save,a,b,{ok:true,hint:job.hint},job.day);q.i++;keep();say(`せいかい！ ${a} × ${b} ＝ ${a*b}`);Scene.cheer(.9);return next(1300)}
 if(!job.miss&&!job.again){Core.answerKuku(save,a,b,{ok:false,hint:job.hint},job.day);q.list.push([a,b,1]);keep()}
 job.miss++;job.text='';$('ansbox').textContent='';
 if(job.miss<3)return kukuHint('おしい！ ');
 lock=true;say('いっしょに かぞえよう');Scene.groups({kind:'kuku',per:a,n:b});const id=run;
 Scene.count(a,()=>{if(id!==run)return;$('ansbox').textContent=a*b;say(`${a} × ${b} ＝ ${a*b}　「${Core.READ[a][b]}」`);q.i++;keep();next(3200)})}
const next=ms=>{const id=run;setTimeout(()=>{if(id===run&&mode===job?.go)job.step()},ms)};

// ── 漢字：読む → なぞる → 見ないで書く ──
function kanji(){if(lock||mode!=='home')return;const day=today(),t=Core.roll(save,day);if(!t.k)t.k={list:Core.pickKanji(save,day,KANJI.map(k=>k[0]),pool.map(k=>k[0])),i:0};keep();mode='kanji';job={day,q:t.k,before:dans(),go:'kanji',step:yomu};Scene.clear();yomu()}
const bun=f=>{const [k,s,y]=DATA[job.k],[a,w,b]=s.split(/[{}]/),rub=t=>t.split(' ').map(x=>ruby(x)).join(' ');return`<div id="bun">${rub(a)}<span class="w">${f(w,y,k)}</span>${rub(b)}</div>`};
const head=t=>`<div class="top"><span>${t}　あと ${job.q.list.length-job.q.i}字</span><button id="back">もどる</button></div>`;
function yomu(){const q=job.q;if(q.i>=q.list.length)return finish('kanji');lock=false;Object.assign(job,{k:q.list[q.i],hint:0,miss:0});const [,,y,d]=DATA[job.k],o=[y,...d].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 $('main').innerHTML=head('よもう')+bun(w=>w)+`<div id="yom">${o.map((v,i)=>`<button id="y${i}">${v}</button>`).join('')}</div><div class="row"><button id="hint">ヒント</button></div>`;$('back').onclick=back;say('');
 const hide=i=>$('y'+i).disabled=true;o.forEach((v,i)=>$('y'+i).onclick=()=>{if(lock)return;if(v!==y){if(!job.miss){Core.answerKanji(save,job.k,{ok:false,hint:job.hint},job.day);keep()}job.miss++;hide(i);return say('おしい！ もういちど 文を よんでみよう')}
  lock=true;say(`せいかい！ 「${y}」`);Scene.cheer(.8);const id=run;setTimeout(()=>{if(id===run){lock=false;nazoru()}},1100)});
 $('hint').onclick=()=>{if(lock)return;const l=o.map((v,i)=>i).filter(i=>o[i]!==y&&!$('y'+i).disabled);if(l.length>1){job.hint++;hide(l[0]);say('ちがうものを 1つ へらしたよ')}else say('のこりは 2つ。どっちかな')}}
// 書く紙。done(本数) は1本書くたびに呼ぶ
function paper(inner,done){const el=$('fude');el.innerHTML='<path class="x" d="M54.5 4V105M4 54.5H105"/><g id="gd"></g><g id="ink"></g><g id="md"></g>';$('gd').innerHTML=inner;let line=null,pts=[];
 const at=e=>{const b=el.getBoundingClientRect();return[(e.clientX-b.left)/b.width*109,(e.clientY-b.top)/b.height*109]};
 el.onpointerdown=e=>{if(line||job.view)return;e.preventDefault();el.setPointerCapture(e.pointerId);pts=[at(e)];line=document.createElementNS('http://www.w3.org/2000/svg','polyline');$('ink').append(line)};
 el.onpointermove=e=>{if(!line)return;pts.push(at(e));line.setAttribute('points',pts.map(p=>p.map(v=>v.toFixed(1)).join()).join(' '))};
 el.onpointerup=el.onpointercancel=()=>{if(!line)return;const n=pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);if(n<3)line.remove();line=null;done($('ink').children.length)};
 // 1つ もどす：最後に書いた線だけ消す
 return()=>{const l=$('ink').lastChild;if(line||!l||job.view)return;l.remove();done($('ink').children.length)}}
const paths=(k,c)=>STROKES[k].map(d=>`<path class="${c}" d="${d}"/>`).join('');
const screen=(t,f,row)=>{job.view=false;$('main').innerHTML=head(t)+bun(f)+`<svg id="fude" viewBox="0 0 109 109" role="img" aria-label="字を書く紙"></svg><div class="row">${row}</div><p class="cr">書き順：KanjiVG（CC BY-SA 3.0）kanjivg.tagaini.net</p>`;$('panel').scrollTop=0;$('back').onclick=back};
function nazoru(){const k=job.k,P=STROKES[k];screen('なぞろう',(w,y)=>`<ruby>${w}<rt>${y}</rt></ruby>`,'<button id="del">1つ もどす</button><button id="ok" disabled>つぎへ</button>');say(`${P.length}かくだよ。オレンジを なぞろう`);
 // 番号は、今の線をいつも出し、重なるものは後の番号をかくす
 const at=P.map((d,i)=>[i,...d.match(/-?[\d.]+/g).slice(0,2).map(Number)]),marks=n=>{const o=at[n]?[at[n]]:[];for(const m of at)if(!o.includes(m)&&m[0]>=n&&o.every(p=>Math.hypot(p[1]-m[1],p[2]-m[2])>8))o.push(m);return o};
 const guide=n=>P.map((d,i)=>`<path class="g" d="${d}"/>`).join('')+(n<P.length?`<path class="c" pathLength="1" d="${P[n]}"/>`:'')+marks(n).map(([i,x,y])=>`<text x="${Math.max(2,x-6)}" y="${Math.max(7,y-1)}">${i+1}</text>`).join('');
 $('del').onclick=paper(guide(0),n=>{$('gd').innerHTML=guide(n);const end=n>=P.length;if(end===$('ok').disabled){$('ok').disabled=!end;say(end?'きれいに なぞれたね':'オレンジを なぞろう')}});$('ok').onclick=kaku}
function kaku(){const k=job.k,blank=(w,y)=>`<ruby>${w.replace(k,'□')}<rt>${y}</rt></ruby>`;screen('見ないで 書こう',blank,'<button id="del">1つ もどす</button><button id="hint">ヒント</button><button id="ok" disabled>くらべる</button>');say('□に 入る 字を 書いてみよう');
 $('del').onclick=paper('',n=>$('ok').disabled=!n);let tm;$('hint').onclick=()=>{job.hint++;clearTimeout(tm);$('gd').innerHTML=paths(k,'g');tm=setTimeout(()=>{if($('gd')&&!job.view)$('gd').innerHTML=''},2000)};
 $('ok').onclick=()=>{clearTimeout(tm);job.view=true;$('gd').innerHTML='';$('md').innerHTML=paths(k,'m');say('オレンジの お手本と くらべてみよう');const row=$('ok').parentNode;row.innerHTML='<button id="redo">もういちど</button><button id="ok">かけた</button>';$('redo').onclick=()=>{if(!lock){job.hint++;kaku()}};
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
function story(){if(lock||mode!=='home')return;mode='story';const day=today(),q=STORY.flat().find(q=>q.id===Core.pickStory(save,day))||STORY[0][0],ps=phrases(q.s);job={day,q,ps,hint:0,miss:0,before:dans()};Scene.clear();memo(false,true);
 $('main').innerHTML=`<div class="top"><span>おはなし もんだい</span><button id="back">もどる</button></div><div id="q">${ps.map(l=>'<p>'+l.map(p=>`<span class="${p[2]}">${p[0]}</span>`).join('')+'</p>').join('')}</div><div class="row"><button id="read">よんで</button><button id="hint">ヒント</button><button id="mbtn" aria-expanded="false" aria-controls="memo">メモ</button></div><div class="row" id="ans"></div>`;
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
const PAD='<div id="pad" class="six">'+[1,2,3,4,5,6,7,8,9,0].map(n=>`<button id="n${n}">${n}</button>`).join('')+'<button id="dot" aria-label="小数点">.</button><button id="del" aria-label="1つ もどす">もどす</button></div>';
const padOn=()=>{const put=t=>{if(lock)return;job.text=t.slice(0,6);document.querySelector('.ab').textContent=job.text};for(let n=0;n<10;n++)$('n'+n).onclick=()=>put(job.text+n);$('dot').onclick=()=>{if(!job.text.includes('.'))put((job.text||'0')+'.')};$('del').onclick=()=>put(job.text.slice(0,-1))};
const MBTN='<button id="mbtn" aria-expanded="false" aria-controls="memo">メモ</button>',memoOn=()=>$('mbtn').onclick=()=>{if(!lock)memo($('memo').hidden)};
// 分数・小数の図。あとの分は、たすなら青、ひくなら しま
const tape=([d,a,b])=>`<div class="tape" style="grid-template-columns:repeat(${d},1fr)">${Array.from({length:d},(_,i)=>`<i class="${b<0?(i<a+b?'a':i<a?'x':''):i<a?'a':i<a+b?'b':''}"></i>`).join('')}</div>`;
function calc4(){if(lock||mode!=='home')return;const day=today(),t=Core.roll(save,day);if(!t.c)t.c={list:CALC.pickCalc(save,day),i:0};keep();mode='calc';job={day,q:t.c,before:dans(),go:'calc',step:askC};askC()}
// 式が1行に入るいちばん大きい字にする
const fit=()=>{const e=$('eq');for(const c of['','m','s']){e.className=c;if(e.scrollWidth<=e.clientWidth)break}};
function askC(){const q=job.q;if(q.i>=q.list.length)return finish('calc');const p=q.list[q.i];lock=false;Scene.clear();Object.assign(job,{p,hint:0,miss:0,text:''});memo(false,true);
 $('main').innerHTML=`<div class="top"><span>${p.again?'もういちど':CALC.TYPES[p.id].name}　あと ${q.list.length-q.i}もん</span><button id="back">もどる</button></div><div id="eq">${CALC.show(p.q)}</div><div id="tape"></div>${PAD}<div class="row"><button id="hint">ヒント</button>${MBTN}<button id="go">こたえる</button></div>`;
 $('panel').scrollTop=0;$('back').onclick=back;padOn();memoOn();$('hint').onclick=()=>{if(!lock)calcHint()};$('go').onclick=calcAnswer;fit();say(p.again?'さっきの もんだいだよ':'')}
function calcHint(pre=''){const {p}=job;job.hint=Math.min(3,job.hint+1);if(p.bar&&job.hint===1)$('tape').innerHTML=tape(p.bar);if((p.id==='kuku0'||p.id==='kake0')&&job.hint===1){memo(false);const [a,b]=p.q.match(/\d+/g).map(Number);Scene.groups({kind:'kuku',per:a,n:b})}
 say(pre+CALC.show(p.h[job.hint-1],'□'));$('hint').textContent=`ヒント ${job.hint}/3`}
function calcAnswer(){if(lock||!job.text)return;const {p,q}=job,full=CALC.show(p.q,p.a);
 if(CALC.same(job.text,p.a)){lock=true;if(!job.miss&&!p.again)Core.answerCalc(save,p.id,{ok:true,hint:job.hint},job.day);q.i++;keep();say(`せいかい！ ${full}`);Scene.cheer(.9);return next(1500)}
 if(!job.miss&&!p.again){Core.answerCalc(save,p.id,{ok:false,hint:job.hint},job.day);q.list.push({...p,again:1});keep()}
 job.miss++;job.text='';document.querySelector('.ab').textContent='';if(job.miss<3)return calcHint('おしい！ ');
 lock=true;document.querySelector('.ab').textContent=p.a;say(`こたえは こうだよ。 ${full}`);q.i++;keep();next(4000)}
const tight=f=>CALC.show(f.replace(/\( /g,'(').replace(/ \)/g,')'),'');
function story4(){if(lock||mode!=='home')return;mode='story';const day=today(),L=STORY4.lists[save.sub.story].flat(),q=L.find(q=>q.id===Core.pickStory(save,day))||L[0],ps=phrases(q.s);job={day,q,ps,hint:0,miss:0,at:0,text:'',before:dans(),out:[]};Scene.clear();memo(false,true);
 job.o=STORY4.forms(q.f).map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 $('main').innerHTML=`<div class="top"><span>おはなし もんだい</span><button id="back">もどる</button></div><div id="q">${ps.map(l=>'<p>'+l.map(p=>`<span class="${p[2]}">${p[0]}</span>`).join('')+'</p>').join('')}</div><div class="row"><button id="read">よんで</button><button id="hint">ヒント</button>${MBTN}</div><div id="ans4"><p class="ask">どの 式に なるかな</p><div class="forms">${job.o.map((f,i)=>`<button id="f${i}">${tight(f)}</button>`).join('')}</div></div>`;
 $('panel').scrollTop=0;$('back').onclick=back;$('read').onclick=()=>{if(!lock)readOut(ps)};memoOn();$('hint').onclick=()=>{if(!lock)hint4()};say('');
 job.o.forEach((f,i)=>$('f'+i).onclick=()=>{if(lock)return;if(f!==q.f){job.miss++;job.out.push(i);$('f'+i).disabled=true;return hint4('おしい！ ')}right4()})}
function right4(){const {q}=job;job.at=1;job.st=0;hush();$('q').className='';$('ans4').innerHTML=`<div id="eq" class="${q.f.length>14?'s':'m'}">${tight(q.f)} ＝ ${CALC.show(q.den?`[□/${q.den}]`:'□')}<small>${q.u}</small></div>${PAD}<div class="row"><button id="go">こたえる</button></div>`;padOn();$('go').onclick=answer4;say('そう、その 式だね。計算しよう');$('go').scrollIntoView({block:'nearest'})}
// ヒント4は「いっしょに やった」しるし。段階を下げる目安になる
function hint4(pre=''){const {q}=job,e=STORY4.evalF(q.f);if(!job.at){const n=job.st0=(job.st0||0)+1;job.hint=Math.min(3,job.hint+1);$('q').className='h';
  if(n===1)return say(pre+'色の ついた 数に 気をつけて');if(n===2)return say(pre+q.h);const l=job.o.map((f,i)=>i).filter(i=>job.o[i]!==q.f&&!job.out.includes(i));
  if(l.length>1){job.out.push(l[0]);$('f'+l[0]).disabled=true;return say(pre+'ちがう 式を 1つ へらしたよ')}job.hint=4;right4();return say(`式は こう なるよ。計算しよう`)}
 const st=e.st,n=job.st++,first=st.length>1?`先に ${st[0][0]} ＝ ${st[0][1]}`:q.den?`下の 数は ${q.den}の まま。上だけ 計算しよう`:/\./.test(q.f)?'小数点の いちに 気をつけて':'「メモ」で ひっ算を してみよう';
 if(n===0){job.hint=Math.min(3,job.hint+1);return say(pre+first)}if(n===1&&st.length>1){job.hint=Math.min(3,job.hint+1);return say(pre+`つぎに ${st[1][0]} は？`)}job.hint=4;say(pre+`こたえは ${q.a}だよ。書いてみよう`)}
function answer4(){if(lock||!job.text)return;const {q}=job;if(!CALC.same(job.text,q.a)){job.miss++;job.text='';document.querySelector('.ab').textContent='';return hint4('おしい！ ')}
 lock=true;hush();memo(false,true);Core.answerStory(save,q.id,{miss:job.miss,hint:job.hint},job.day);keep();say(`せいかい！ ${tight(q.f)} ＝ ${CALC.show(q.den?`[□/${q.den}]`:'□',q.a)}${q.u}`);const id=run;Scene.cheer(1.2);setTimeout(()=>{if(id===run)finish('story')},2000)}

const DONE=['花が さいたよ！','花が ふえたよ！','また 花が ふえたよ！','もう すこしで 花畑だ！','花畑が かんせい！','はしの はしらが 立った！','はしらが むこうまで とどいた！','いたを はりはじめたよ！','いたが むこうまで つながった！','はしが かんせい！ わたってみよう！','木の上に ゆかが できた！','はしごが ついたよ！','小さな へやが できた！','やねが ついたよ！','ツリーハウスが かんせい！','海に 石の 土台が できた！','とうだいの 下が できた！','もっと 高く なったよ！','てっぺんが できた！','とうだいに 光が ついた！','つぎの島に 花の アーチが できた！','赤い きのこの 家が できた！','青と 黄色の 家も できた！','みんなの テーブルが できた！','大きな にじが かかった！ 島が かんせい！'];
// ── おわったら：木をはこぶ、工事、ごほうび。記録は先に残す ──
async function finish(id){lock=true;mode='build';const first=!Core.roll(save,job.day).done[id],r=Core.finishJob(save,id,job.day),fresh=dans().filter(a=>!job.before.includes(a)),hero=r.built&&save.steps<=3;
 if(id==='kuku')save.today.q=null;if(id==='kanji')save.today.k=null;if(id==='calc')save.today.c=null;if(hero)save.wear=save.steps;keep();
 $('main').innerHTML='<h2>よく がんばったね！</h2>';
 if(first){say('なかまが 木を はこぶよ');await Scene.carry(r.built?()=>{Scene.setBuild(save.ie.isl+3,true);title();say(r.pick?'ざいりょうが そろった！':r.isl?DONE[save.ie.isl-1]:'きょうも ありがとう！')}:()=>say('木が あつまった！'),r.isl?save.ie.isl+3:0)}
 else{say('もっと できたね！');Scene.clear();Scene.cheer(1.4);await Scene.wait(1700)}
 if(hero){Scene.setHero(save.wear,true);say(`「${Scene.HERO[save.wear][1]}」に なれるよ！`);await Scene.wait(2000)}
 for(const a of fresh){Scene.setDecor(dans());Scene.cheer(1.4);say(`${S4?'計算の わざが ふえた！':Core.danDone(save,a)?a+'のだん ぜんぶ おぼえた！':'九九が ふえた！'} ${DECOR[a]}が できたよ`);await Scene.wait(2800)}
 if(r.gift){Scene.cheer(1.4);say(`「${Core.giftName(r.gift)}」を もらった！ もようがえで つかえるよ`);await Scene.wait(3000)}
 if(!$('box').hidden)closet();home(r.built?'つぎの しごとも できるよ':first?'つぎの しごとも できるかな':'')}

// ── キャラと屋根 ──
function closet(){const n=heroes();$('box').innerHTML=Scene.HERO.map((h,i)=>`<button id="w${i}" class="${i===save.wear?'sel':''} ${i>n?'lock':''}">${i>n?`？<small>工事 あと${i-n}回</small>`:h[1]}</button>`).join('')+`<button id="sei">${SEI[other()]}に かえる</button><button id="nmbtn">島の 名前</button><button id="moyo" class="${Core.look(save).size<0?'lock':''}">もようがえ${Core.look(save).size<0?'<small>家が できたら</small>':''}</button>`;
 Scene.HERO.forEach((h,i)=>$('w'+i).onclick=()=>{if(i>heroes())return say(`工事が あと ${i-heroes()}回で なれるよ`);save.wear=i;keep();Scene.setHero(i,true);closet()});
 $('sei').onclick=()=>{save.sei=other();keep();Scene.setSei(save.sei);Scene.puff();closet()};
 $('nmbtn').onclick=()=>{if(mode!=='home')return say('さきに しごとを おわらせてね');nameIsle()};
 $('moyo').onclick=()=>{if(mode!=='home')return say('さきに しごとを おわらせてね');moyo()}}
$('wear').onclick=()=>{if(['load','sei','erabu','moyo'].includes(mode))return;$('box').hidden=!$('box').hidden;if(!$('box').hidden){say('');closet()}};
// ── おうちの人の画面 ──
const apply=()=>{if(!SEI[save.sei])save.sei='';Scene.setSei(save.sei);save.wear=Math.max(0,Math.min(save.wear|0,heroes()));Scene.setHero(save.wear);setIe();Scene.setBuild(save.ie.isl+3);Scene.setDecor(dans())};
const swap=s=>{const old=JSON.stringify(save);use(s);who.setPrev(old);keep();apply()};
const enter=s=>{use(s);apply()};
Oya.hold($('oyabtn'),()=>mode==='home'||(mode!=='load'&&!lock&&say('さきに しごとを おわらせてね'),false),()=>{mode='oya';hush();$('box').hidden=true;
 Oya.open({save:()=>save,keep,canSave:who.ok,hasPrev:()=>!!who.prev(),who,pick:id=>enter(who.pick(id)),add:()=>enter(who.add()),drop:()=>enter(who.drop()),sub:(k,g)=>{Core.setSub(save,k,g);keep();enter(save)},replace:swap,prev:()=>{const r=Core.parseSave(who.prev());if(!r.bad)swap(r.save)},close:()=>{apply();home('')}})},()=>say('おうちの人が 3びょう おすと ひらくよ'));
// 開いたまま次の日になったら、しごとを新しくする
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(mode==='home'&&save.today.day!==today())home()});

Scene.load(p=>$('bar').style.width=p*100+'%').then(()=>{apply();Scene.start();home();$('load').hidden=true}).catch(e=>{console.error(e);$('load').textContent='よみこめませんでした。ページを ひらきなおしてね。'});
}
