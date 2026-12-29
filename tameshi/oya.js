// おうちの人の画面。ui.js から Oya.open(c) で開く。c は記録の出し入れ役
const Oya=(()=>{
const TK=globalThis.TAIKEN,el=document.getElementById('oya'),$=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"]/g,x=>'&#'+x.charCodeAt(0)+';');
let S4,LV,KANJI,c,pen='known',sure=0,out=0,yame=0,tame='',note={},code='',got=null,oji=1020;
const day=()=>Core.dayKey(new Date()),md=k=>k.split('-').slice(1).map(Number).join('/'),n0=v=>Number(v)||0;
const kState=(s,k)=>s.kset[k]==='known'?'known':Core.knows(s,k)?'done':s.kset[k]||(s.kanji[k]?'now':'');
const MARK={known:'済',first:'先',done:'◎',now:'練'},NAME={known:'もうできる',first:'先に出す',done:'おぼえた',now:'練習中','':'まだ'};
// 開いている場所ごとの、記録が消えないための案内
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||/Mac/.test(UA)&&navigator.maxTouchPoints>1,icon=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
const BASHO=/ Line\/|FBAN|FBAV|Instagram/.test(UA)?'<p class="msg">いま、LINEなどのアプリの中で開いています。ここの記録は、SafariやChromeで開いたときの記録とは別になります。いつも同じ開き方で遊んでください。</p>':ios&&!icon&&!TK?'<p class="s"><b>iPhone・iPadの方へ</b><br>Safariで開いていると、7日ほど遊ばないあいだに記録が消えることがあります。ホーム画面に追加して、そのアイコンから開くと消えにくくなります。<br>追加したアイコンは、島が最初からになります。先に控えを取り、アイコンで開いてから「控えから戻す」に貼ってください。</p>':'';
const msg=k=>`<p class="msg" role="status">${note[k]||''}</p>`;
const sum=s=>`やった日 ${s.days.length}日、工事 ${n0(s.steps)}回、おはなし 段階${n0(s.lv)}`;
function cal(s){const t=day(),dow=new Date().getDay(),from=Core.addDays(t,-21-dow),done=new Set(s.days);
 return'<div class="cal" role="img" aria-label="さいきん4週間で '+Array.from({length:28},(_,i)=>Core.addDays(from,i)).filter(d=>done.has(d)).length+'日 やりました">'+[...'日月火水木金土'].map(d=>`<b>${d}</b>`).join('')+Array.from({length:28},(_,i)=>{const d=Core.addDays(from,i);return`<span class="${done.has(d)?'on':''} ${d===t?'now':''} ${d>t?'off':''}">${i&&!d.endsWith('-01')?+d.slice(8):md(d)}</span>`}).join('')+'</div>'}
// 合言葉：ネットに残した記録を戻すための、ひらがな12文字
const jikan=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
function netBox(){if(!c.net.on)return'';const i=c.net.info(c.who.cur());if(i?.off)return`<section><h3>合言葉</h3><p>今は、ネットに残していません。記録は、このスマホの中だけにあります。</p><button id="o_nhajime">ネットに残す</button>${msg('net')}</section>`;
 return`<section><h3>合言葉</h3><p>島と記録は、自動でネットにも残ります。消えたときやスマホを替えたときは、この合言葉で戻せます。</p>${i?.at?`${i.kae?'<p class="msg">ほかのスマホで同じ島の続きを遊んだため、このスマホの合言葉は新しくなりました。前の合言葉は、ほかのスマホの島のものです。</p>':''}<p class="ai" id="o_ai">${Net.show(i.k)}</p><p><b>${i.mita?'':'まだ控えていません。'}</b>最後に残した時：${jikan(i.at)}</p><div class="pens">${navigator.share?'<button id="o_nokuru">LINEなどに送る</button>':''}<button id="o_ncopy">コピーする</button>${i.mita?'':'<button id="o_nmita">写真や紙に残した</button>'}</div>`:'<p><b>まだネットに残せていません。</b>ネットにつながると、ここに合言葉が出ます。</p><button id="o_nima">今すぐ残す</button>'}${msg('net')}<p class="s">合言葉を知っている人は、この島の記録を開けます。人には見せないでください。なくすと、ネットからは戻せません。<br>よび名、島の名前、友達の島は送りません。</p><button id="o_nyame" ${yame?'class="red"':''}>${yame?'ネットの記録を消して、やめる':'ネットに残すのをやめる'}</button></section>`}
// お知らせ：決めた時刻に、まだ勉強していなければ1回だけ知らせる
const JI=Array.from({length:31},(_,i)=>360+i*30),jiS=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
const OSHD={icon:'iPhone・iPadでは、ホーム画面のアイコンから開いたときだけ使えます。',dame:`このスマホの今の開き方では使えません。${ios?'iOS 16.4より新しいことを確かめてください。':'Chromeで開いてください。'}`,kyoka:'このスマホで、通知が止められています。スマホの設定で、このアプリ（またはブラウザ）の通知を許可してください。',net:'つながりませんでした。電波のよい所で、もう一度ためしてください。',mada:'少し待ってから、もう一度押してください。',kieta:'届け先がなくなっていました。もう一度「知らせる」を押してください。'};
function oshBox(){const o=c.osirase;if(!o.on)return'';const x=o.info(),d=o.tsukaeru(icon,ios);if(x)oji=x.ji;
 return`<section><h3>勉強のお知らせ</h3><p>決めた時刻に、1日1回、このスマホに「勉強しよう」と知らせます。${c.who.list().length>1?'その日にだれか1人でも勉強していたら、':'その日にもう勉強していたら、'}送りません。</p>${d?`<p class="msg">${OSHD[d]}</p>`:`<label for="o_ji">知らせる時刻</label><select id="o_ji">${JI.map(m=>`<option value="${m}" ${m===oji?'selected':''}>${jiS(m)}</option>`).join('')}</select>${x?`<p><b>今は、入っています。</b></p><div class="pens"><button id="o_otame">試しに送る</button><button id="o_oyame">やめる</button></div>`:'<div class="pens"><button id="o_ohaji">知らせる</button></div>'}`}${msg('osh')}<p class="s">数分おくれて届くことがあります。集中モードや使用制限のときは、出ないことがあります。30日 開かないと、お知らせは止まります。<br>ネットに残すのは、届け先・時刻・最後に勉強した日だけです。名前は送りません。</p></section>`}
// 九九のほかの計算：種類ごとの進みぐあい
const calcBox=s=>s.sub.calc===2&&s.dan.tani?'':`<section><h3>${s.sub.calc===2?'かさ・長さ':'計算'}</h3><p>もうできる種類を押すと、出題しなくなります。もう一度押すと戻ります。</p>${CALC.GROUPS[s.sub.calc].map(([g,n],i,l)=>`${l.length>1?`<p><b>${n}</b></p>`:''}<div class="dan two">${CALC.LIST.filter(i=>CALC.TYPES[i].g===g).map(i=>`<button id="o_c${i}" aria-pressed="${!!s.skip[i]}">${CALC.TYPES[i].name}<small>${s.skip[i]?'もうできる':CALC.learned(s,i)?'おぼえた':s.calc[i]?'練習中':'まだ'}</small></button>`).join('')}</div>`).join('')}<p class="s">${s.sub.calc===2?'「かさ・長さ」のボタンで、5問出ます。':s.sub.calc===3?'計算の3つの分野から2問ずつと、重さ・道のりが1問出ます。':'毎日、3つの分野から2問ずつ出ます。'}ちがう日に2回できると、次の種類に進みます。</p></section>`;
// 使う人と、教科ごとのレベル
const SUBN={calc:'計算・数学・英語',kanji:'ひらがな・カタカナ・漢字・単位・ABC・国語',story:'おはなし問題・理科・社会'};
// 中1の5教科：単元ごとの進みぐあい
const uniBox=(s,k)=>`<section><h3>${CHU1.NAME[k]}</h3><p>単元を押すたびに「先に出す」→「もうできる」→ 元どおり、と変わります。テスト前は、出る単元を「先に出す」にしてください。</p>${CHU1.GROUPS[k].map(([g,n])=>`<p><b>${n}</b></p><div class="dan two">${CHU1.UNITS[k].filter(u=>u.g===g).map(u=>{const v=CHU1.st(s,u),c=CHU1.count(s,k,u);return`<button id="o_u${u.id}" class="${v===2?'saki':''}" aria-pressed="${v===1}">${u.name}<small>${v===1?'もうできる':v===2?'先に出す':c===u.items.length?'おぼえた':`${c} / ${u.items.length}`}</small></button>`}).join('')}</div>`).join('')}<p class="s">1回に、${CHU1.GROUPS[k].map(([,n,c])=>n+c+'問').join('と')}が出ます。数字は、ちがう日に2回できた問題の数です。${k==='eng'?'単語は、1回目は意味を選び、2回目はつづりを組み立てます。':''}</p></section>`;
const weakU=(s,k)=>Core.weak(s[k],i=>{const x=CHU1.ITEM[i];return!x||CHU1.st(s,x.u)===1}).map(([i,m])=>{const x=CHU1.ITEM[i];return`<b>${x.gen?x.q.replace(/\(.*?\)/g,''):k!=='eng'?CHU1.ruby(x.a):x.en&&x.u.g==='tango'?x.en:x.u.name}</b>（${m}回）`}).join('、');
// 今の段階の進みぐあいと、止める所
const danBox=(s,k)=>{if(TK)return'';const l=Dan.susumi(s,k),n=Dan.jun(k).filter(g=>g>=s.sub[k]),t=s.dan.tome[k];return`${l.length?`<p class="s">今の進みぐあい：${l.map(([a,b,m])=>`${a} ${b} / ${m}`).join('、')}</p>`:''}${n.length>1&&n[0]===s.sub[k]?`<label for="o_t${k}">どこまで進んでよいか</label><select id="o_t${k}"><option value="">止めない</option>${n.map((g,i)=>`<option value="${g}" ${t&&(t===g||!i&&t<g)?'selected':''}>${i?Dan.mei(g)+'まで':'今の段階で止める'}</option>`).join('')}</select>`:''}`};
// もらった服と家具。「買ったのに ない」と言われたとき、ここで確かめる
const motiBox=s=>{const l=Mono.mochi(s.mono);return`<section><h3>★でもらった服と家具</h3>${l.length?`<p>${l.map(([h,a])=>`<b>${h}</b>：${a.map(([n,d])=>n+(d?`（${md(d)}）`:'')).join('、')}`).join('<br>')}</p>`:'<p>まだ ありません。</p>'}<p class="s">「ためしに おいてみた」だけの物は入りません。日にちは、この一覧ができてからの分だけ出ます。</p></section>`};
function whoBox(s){const l=c.who.list(),cur=c.who.cur(),p=l.find(x=>x.id===cur);
 return`<section><h3>使う人</h3>${l.length>1?`<p>使う人を押すと、島と記録がその人のものに変わります。</p><div class="dan two">${l.map(x=>`<button id="o_p${x.id}" aria-pressed="${x.id===cur}">${esc(x.label)}${x.g?'':'<small>まだ はじめていません</small>'}</button>`).join('')}</div>`:''}
<label for="o_name">よび名（入れなくても使えます）</label><input id="o_name" maxlength="10" autocomplete="off" value="${esc(p.name)}"><p class="s">よび名は、このスマホの中だけに残ります。</p>
<div class="pens"><button id="o_add">使う人をふやす</button>${l.length>1?`<button id="o_drop" ${out?'class="red"':''}>${out?'本当に外す':'この人を外す'}</button>`:''}</div>${msg('who')}<p class="s">1台を何人かで使うときだけ、ふやしてください。</p></section>
<section${TK?' hidden':''}><h3>${l.length>1?esc(p.label)+'の':''}問題の だんかい</h3><p>おぼえた分が8割くらいになると、次の段階に進むかをお子さんに聞きます。勝手には進みません。学年は目安です。</p>${Core.SUB.map(k=>`<p><b>${SUBN[k]}</b></p><div class="pens lvs">${Object.keys(GRADES).sort((a,b)=>a-b).filter(g=>GRADES[g].sub[k]).map(g=>`<button id="o_g${k}${g}" aria-pressed="${s.sub[k]===+g}">${Dan.mei(+g)}<small>${[Dan.meyasu(+g),/年生$/.test(GRADES[g].sub[k])?'':GRADES[g].sub[k].replace(/・/g,'・<wbr>')].filter(Boolean).join('<br>')||'かな'}</small></button>`).join('')}</div>${danBox(s,k)}`).join('')}${s.sub.calc===2||s.sub.story===2?`<p><b>かさ・長さ（L・cm など）</b></p><div class="pens"><button id="o_kasa1" aria-pressed="${!s.dan.tani}">出す</button><button id="o_kasa0" aria-pressed="${!!s.dan.tani}">出さない</button></div><p class="s">まだ習っていないときは「出さない」にしてください。だんかい2の おはなし問題からも、水と長さの問題が消えます。</p>`:''}<p class="s">変わるのは問題だけです。島・服・これまでの記録は、そのまま続きます。もっと細かくは、下の${s.sub.calc===7?'数学・英語':s.sub.calc!==2?'計算':'九九'}・${s.sub.kanji<1?GRADES[s.sub.kanji].name:'漢字'}・${s.sub.story===7?'理科・社会':'おはなし問題'}で決められます。</p></section>`}
// かなを まとめて「先に出す」にする組
const KG=[['きゃ・しょ など',k=>k.length>1],['が・ぱ など',k=>k.length<2&&/[\u3099\u309a]/.test(k.normalize('NFD'))],['小さい「っ」など',k=>/^[っッー]$/.test(k)]],KE=[['大文字',k=>k<'a'],['小文字',k=>k>='a']],kgOf=s=>s.sub.kanji===.3?[]:s.sub.kanji===.4?KE:KG;
function draw(){const s=c.save();S4=s.sub.calc!==2;const E7=s.sub.calc===7,Z7=s.sub.story===7,Q5=Object.keys(CHU1.NAME).filter(k=>Core.jobs(s).includes(k)),w5=Q5.map(k=>[k,weakU(s,k)]).filter(w=>w[1]);LV=GRADES[s.sub.story].lv||[];KANJI=KANJIS[s.sub.kanji];const wk=S4?[]:Core.weak(s.kuku,k=>s.skip[k[0]]),wc=CALC.TYPES?Core.weak(s.calc,k=>s.skip[k]||CALC.TYPES[k]?.lv!==s.sub.calc):[],own=new Set(Object.keys(KANJIS).filter(g=>g<=s.sub.kanji).flatMap(g=>KANJIS[g].map(k=>k[0]))),wj=Core.weak(s.kanji,k=>s.kset[k]==='known'||!own.has(k)),st=KANJI.map(k=>kState(s,k[0])),cnt=v=>st.filter(x=>x===v).length,L=s.log.slice(-10),h=f=>L.filter(f).length;
 const top=el.scrollTop,id=document.activeElement?.id,paste=$('o_in')?.value||'';
 el.innerHTML=`<div class="in"><header><h2>おうちの人の画面</h2><button id="o_close">閉じる</button></header>${c.canSave()?'':'<p class="msg">この画面では記録が残りません。設定も、閉じると消えます。</p>'}
${netBox()}
${motiBox(s)}
<section><h3>${c.net.on?'控えと、島を戻す所':'記録の控え'}</h3><p>${TK?'本編を始めるとき、この文字を貼ると、島と記録をそのまま引きつげます。':c.net.on&&!c.net.info(c.who.cur())?.off?'合言葉のほかに、記録そのものを文字にして残すこともできます。島の名前と友達の島も入ります。':'島と記録は、このスマホの中だけにあります。ときどき控えを取り、LINEやメモに残しておくと、消えたときや別のスマホに移すときに戻せます。'}</p>${TK?'':`<p><b>${s.hikae?`前の控え：${md(s.hikae)}`:'控えは まだありません。'}</b>${Core.hikaeDue(s)&&!(c.net.on&&!c.net.info(c.who.cur())?.off)?' そろそろ取っておくと安心です。':''}</p>`}
<div class="pens">${navigator.share?'<button id="o_okuru">LINEなどに送る</button>':''}<button id="o_copy">コピーする</button></div><textarea id="o_out" aria-label="記録の控え" readonly rows="3" ${code?'':'hidden'}>${code}</textarea>${msg('out')}${BASHO}<div${TK?' hidden':''}><label for="o_in">${c.net.on?'合言葉か控えから戻す（ここに入れる）':'控えから戻す（ここに貼り付け）'}</label><textarea id="o_in" rows="3"></textarea><button id="o_load">${got?'この記録に入れかえる':c.net.on?'確かめる':'控えを確かめる'}</button>${msg('in')}</div></section>
${whoBox(s)}
${oshBox()}
<section><h3>数字の入れ方</h3><p>計算の答えを入れるとき、アプリの数字ボタンと、スマホのキーボードのどちらを使うか選べます。</p><div class="pens"><button id="o_pad" aria-pressed="${s.pad!=='os'}">数字ボタン</button><button id="o_os" aria-pressed="${s.pad==='os'}">キーボード</button></div></section>
<section><h3>これまで</h3><p>${sum(s)}</p>${cal(s)}<p class="s">色のついた日が、1つ以上やった日です。</p></section>
<section><h3>苦手なもの</h3>${wk.length+wj.length+wc.length||w5.length?`<ul>${w5.map(([k,w])=>`<li>${CHU1.NAME[k]}：${w}</li>`).join('')}${wc.length?`<li>計算：${wc.map(([k,m])=>`<b>${CALC.TYPES[k].name}</b>（${m}回）`).join('、')}</li>`:''}${wk.length?`<li>九九：${wk.map(([k,m])=>`<b>${k.replace('x','×')}</b>（${m}回）`).join('、')}</li>`:''}${wj.length?`<li>${s.sub.kanji<1?'文字':'漢字の読み'}：${wj.map(([k,m])=>`<b>${k}</b>（${m}回）`).join('、')}</li>`:''}</ul><p class="s">（　）は、まちがえた回数です。</p>`:'<p>今はありません。</p>'}<p class="s">まちがえたものは、合格するまで毎日出ます。合格したら1週間後にもう一度出ます。2回以上まちがえたものは、そのあともときどき混ざります。</p></section>
${Q5.map(k=>uniBox(s,k)).join('')}${E7?'':S4?calcBox(s):`<section><h3>九九</h3><p>もうできる段を押すと、出題しなくなります。もう一度押すと戻ります。</p><div class="dan">${Core.ORDER.map(a=>{let n=0;for(let b=1;b<=9;b++)n+=Core.learned(s,a,b);return`<button id="o_d${a}" aria-pressed="${!!s.skip[a]}">${a}の段<small>${s.skip[a]?'もうできる':n===9?'おぼえた':`${n} / 9`}</small></button>`}).join('')}</div><p class="s">「もうできる」にした段の飾りも、島に出ます。</p></section>${CALC.TYPES?calcBox(s):''}`}
<section><h3>${s.sub.kanji<1?GRADES[s.sub.kanji].name:'漢字'}</h3><p>おぼえた ${cnt('done')}字、もうできる ${cnt('known')}字、練習中 ${cnt('now')}字、先に出す ${cnt('first')}字</p>${s.sub.kanji<1&&kgOf(s).length?`<p>まとめて先に出す</p><div class="dan">${kgOf(s).map(([n,f],i)=>`<button id="o_kg${i}" aria-pressed="${KANJI.filter(k=>f(k[0])).every(k=>s.kset[k[0]]==='first')}">${n}</button>`).join('')}</div>`:''}<p>付けたい印を選んで、字を押してください。もう一度押すと消えます。</p><div class="pens"><button id="o_known" aria-pressed="${pen==='known'}">済 もうできる</button><button id="o_first" aria-pressed="${pen==='first'}">先 先に出す</button></div><div class="kan">${KANJI.map((k,i)=>`<button id="o_k${i}" class="${st[i]}" aria-label="${k[0]} ${NAME[st[i]]}">${k[0]}<small>${MARK[st[i]]||''}</small></button>`).join('')}</div><p class="s">◎ おぼえた（ちがう日に2回できた）　練 練習中</p></section>
${Z7?'':`<section><h3>おはなし問題</h3><div class="lv">${LV.map((t,i)=>`<button id="o_l${i+1}" aria-pressed="${s.lv===i+1}"><b>段階${i+1}</b>${t}</button>`).join('')}</div><p>${L.length?`さいきんの${L.length}問：ヒントなしで正解 ${h(x=>!x[2]&&!x[3])}問、ヒントを使った ${h(x=>x[2]>0&&x[2]<4)}問、最後のヒントまで ${h(x=>x[2]>=4)}問`:'まだ記録がありません。'}</p><p class="s">段階は自動でも変わります。ヒントなしで3問つづくと1つ上がり、最後のヒントまで使う問題が2問つづくと1つ下がります。</p></section>`}
<section><h3>最初からやり直す</h3><p>記録と島を、全部はじめの状態に戻します。</p><div class="pens">${sure?`<button id="o_no">やめる</button>`:''}<button id="o_reset" class="red">${['最初からやり直す','本当に消す','もう一度確認。消してよい'][sure]}</button></div>${msg('reset')}${c.hasPrev()?'<p>入れかえや、やり直しの前の記録が1つ残っています。</p><button id="o_prev">1つ前の記録に戻す</button>':''}${msg('prev')}</section></div>`;
 $('o_in').value=paste;el.scrollTop=top;if(id&&$(id))$(id).focus({preventScroll:true});
 const set=f=>()=>{f(c.save());Core.repick(c.save());c.keep();draw()};
 $('o_close').onclick=close;$('o_pad').onclick=set(s=>s.pad='');$('o_os').onclick=set(s=>s.pad='os');
 const fresh=()=>{sure=out=yame=0;note={};code='';got=null;$('o_in').value=''};
 for(const p of c.who.list())if($('o_p'+p.id))$('o_p'+p.id).onclick=()=>{fresh();c.pick(p.id);if(!c.save().g)return close();draw()};
 for(const k of Core.SUB)if($('o_t'+k))$('o_t'+k).onchange=e=>set(s=>{if(e.target.value)s.dan.tome[k]=+e.target.value;else delete s.dan.tome[k]})();
 for(const v of[0,1])if($('o_kasa'+v))$('o_kasa'+v).onclick=set(s=>{s.dan.tani=v?0:1});
 for(const k of Core.SUB)for(const g in GRADES)if(GRADES[g].sub[k])$('o_g'+k+g).onclick=()=>{fresh();c.sub(k,+g);draw()};
 $('o_name').oninput=e=>c.who.rename(e.target.value);$('o_name').onchange=draw;
 // ふやしたら画面を閉じて、その人の学年を選ぶところから始める
 $('o_add').onclick=()=>{fresh();c.add();close()};
 if($('o_drop'))$('o_drop').onclick=()=>{if(!out){out=1;note={who:'一覧から外すと、この人の島はもう開けません。残したいときは、先に上の「記録の控え」を取ってください。'};return draw()}fresh();c.drop();if(!c.save().g)return close();draw()};
 for(const k of Q5)for(const u of CHU1.UNITS[k])$('o_u'+u.id).onclick=set(s=>CHU1.turn(s,u));
 if(E7);else if(CALC.TYPES)for(const i of CALC.listOf(s.sub.calc))if($('o_c'+i))$('o_c'+i).onclick=set(s=>{if(s.skip[i])delete s.skip[i];else s.skip[i]=1});
 else for(const a of Core.ORDER)$('o_d'+a).onclick=set(s=>{if(s.skip[a])delete s.skip[a];else s.skip[a]=1});
 $('o_known').onclick=()=>{pen='known';draw()};$('o_first').onclick=()=>{pen='first';draw()};
 if(s.sub.kanji<1)kgOf(s).forEach(([,f],i)=>$('o_kg'+i).onclick=set(s=>{const l=KANJI.map(k=>k[0]).filter(f),on=l.every(k=>s.kset[k]==='first');for(const k of l)if(on)delete s.kset[k];else s.kset[k]='first'}));
 KANJI.forEach(([k],i)=>$('o_k'+i).onclick=set(s=>{if(s.kset[k]===pen)delete s.kset[k];else s.kset[k]=pen}));
 if(!Z7)for(let i=1;i<=5;i++)$('o_l'+i).onclick=set(s=>Core.setLevel(s,i));
 // 控えを取れたら、その日を覚える（控えの中にも同じ日を入れる）
 const tsukuru=async()=>{try{code=await Core.pack({...c.save(),hikae:day()});return true}catch{note={out:'このスマホでは控えを作れませんでした。OSを新しくすると作れます。'};draw();return false}},toreta=t=>{c.save().hikae=day();c.keep();note={out:t};draw()};
 if($('o_okuru'))$('o_okuru').onclick=async()=>{if(!await tsukuru())return;try{await navigator.share({text:`なかまの島の控え ${md(day())}\n${code}`});toreta('送りました。消さずに残しておいてください。')}catch(e){note={out:e?.name==='AbortError'?'送るのを やめました。':'送れませんでした。「コピーする」を使ってください。'};draw()}};
 $('o_copy').onclick=async()=>{if(!await tsukuru())return;note={};draw();const t=$('o_out');let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch{t.focus({preventScroll:true});t.select();t.setSelectionRange(0,code.length);try{ok=document.execCommand('copy')}catch{}}if(ok)return toreta('コピーしました。LINEやメモに貼って取っておいてください。');note={out:'自動でコピーできませんでした。上の文字を長押しして、全部コピーしてください。'};draw()};
 const kopi=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;opacity:0';el.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok}};
 const nid=c.who.cur(),ni=()=>c.net.info(nid),bun=()=>`なかまの島の合言葉 ${md(day())}\n${Net.show(ni().k)}\n島を戻すときに使います。人には見せないでください。`,nmita=t=>{c.net.mita(nid);note={net:t};draw()},on=(i,f)=>{if($(i))$(i).onclick=f};
 on('o_nokuru',async()=>{try{await navigator.share({text:bun()});nmita('送りました。消さずに残しておいてください。')}catch(e){note={net:e?.name==='AbortError'?'送るのを やめました。':'送れませんでした。「コピーする」を使ってください。'};draw()}});
 on('o_ncopy',async()=>{if(await kopi(bun()))return nmita('コピーしました。LINEやメモに貼って取っておいてください。');note={net:'自動でコピーできませんでした。画面の写真（スクショ）を残してください。'};draw()});
 on('o_nmita',()=>nmita('なくさないように、残しておいてください。'));
 const ima=async()=>{note={net:'送っています…'};draw();await c.okuru();if(el.hidden||c.who.cur()!==nid)return;note={net:ni()?.at?'ネットに残しました。':'つながりませんでした。あとで自動でもう一度送ります。'};draw()};
 // まだ残せていなければ、開いたときに1回だけ送ってみる
 const imaK=()=>nid+'.'+(ni()?.k||'');if(c.net.on&&c.canSave()&&s.g&&!ni()?.off&&!ni()?.at&&tame!==imaK()){tame=imaK();c.okuru()?.then(()=>{tame=imaK();if(!el.hidden&&c.who.cur()===nid&&ni()?.at)draw()})}
 on('o_nima',ima);on('o_nhajime',()=>{c.net.start(nid);return ima()});
 on('o_nyame',async()=>{if(!yame){yame=1;note={net:'ネットに残した分を消します。このスマホの記録は、そのまま残ります。'};return draw()}yame=0;const ok=await c.net.stop(nid);if(el.hidden||c.who.cur()!==nid)return;note={net:ok?'ネットの記録を消しました。':'つながらないので、まだ消せていません。あとでもう一度押してください。'};draw()});
 const oshi=async(p,t)=>{note={osh:'送っています…'};draw();for(const i of['o_ohaji','o_otame','o_oyame','o_ji'])if($(i))$(i).disabled=true;const r=await p;if(el.hidden)return;note={osh:r?OSHD[r]:t};draw()};
 on('o_ohaji',()=>oshi(c.osirase.hajimeru(oji,c.save().days.includes(day())),'お知らせを入れました。「試しに送る」で、届くか確かめてください。'));on('o_oyame',()=>oshi(c.osirase.yameru(),'お知らせを止めました。'));on('o_otame',()=>oshi(c.osirase.tamesi(),'送りました。少し待つと届きます。'));
 if($('o_ji'))$('o_ji').onchange=e=>{oji=+e.target.value;if(c.osirase.info())oshi(c.osirase.hajimeru(oji,c.save().days.includes(day())),`${jiS(oji)}に変えました。`)};
 $('o_in').oninput=()=>{if(got){got=null;note={};draw()}};
 $('o_load').onclick=async()=>{if(got){const g=got;got=null;code='';$('o_in').value='';c.replace(g.save,g);note={in:'入れかえました。'+(c.save().nm?'':'島の名前は、島の画面の左上を押して付け直してください。')};return draw()}
  const v=$('o_in').value;$('o_load').disabled=true;const g=await c.yomu(v);if(el.hidden||$('o_in').value!==v)return el.hidden||draw();if(!g)note={in:c.DAME(g)+'今の記録はそのままです。'};else{got=g;note={in:`今の記録：${sum(c.save())}<br>戻す記録：${sum(g.save)}`}}draw()};
 $('o_reset').onclick=()=>{note={};if(sure<2){sure++;note={reset:sure===1?`消える記録：${sum(c.save())}`:'これが最後の確認です。'};return draw()}sure=0;code='';got=null;c.replace(Core.newSave(c.save().g));note={reset:'最初の状態に戻しました。'};draw()};
 if($('o_no'))$('o_no').onclick=()=>{sure=0;note={};draw()};
 if($('o_prev'))$('o_prev').onclick=()=>{sure=0;code='';c.prev();note={prev:'1つ前の記録と入れかえました。もう一度押すと、元に戻ります。'};draw()}}
function open(ctx){c=ctx;sure=out=yame=0;tame='';note={};code='';got=null;pen='known';el.innerHTML='';el.hidden=false;draw();el.scrollTop=0;$('o_close').focus()}
function close(){el.hidden=true;el.innerHTML='';c.close()}
el.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
// 3秒の長押しで開く印
function hold(b,ready,go,tip){let tm;const on=()=>{if(tm)return;if(!ready())return;b.classList.add('on');tm=setTimeout(()=>{off(true);go()},3000)},off=done=>{if(!tm)return;clearTimeout(tm);tm=0;b.classList.remove('on');if(!done)tip()};
 b.onpointerdown=e=>{if(e.button)return;on()};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>off();b.oncontextmenu=e=>e.preventDefault();
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();on()}};b.onkeyup=b.onblur=()=>off()}
return{open,hold}})();
