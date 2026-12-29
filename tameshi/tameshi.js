// おためし版のときだけ読む。大人が動きを確かめるための早送り。本編と体験版には入れない（組み立て.py の「ためし」で使う）
// 記録は who.js が別の名前（tamesi.v1）で残し、ネットの預かり所には送らない（net.js）
(root=>{
const HI='tamesi.v1.hi',ls=root.localStorage;
const T=root.TAMESI=u=>{const $=i=>document.getElementById(i),st=document.createElement('style');
 st.textContent='#tmbtn{position:absolute;left:14px;top:182px;min-height:42px;padding:0 14px;border-radius:16px;background:var(--n);color:#fff;font-size:14px;box-shadow:0 3px 12px #2b3f7826}#tmbtn[hidden],.tan #tmbtn{display:none}#tml{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#tml button{min-height:52px;padding:6px 4px;font-size:15px;line-height:1.35}@media(max-height:480px){#tmbtn{top:78px}}';document.head.append(st);
 const b=document.createElement('button');b.id='tmbtn';b.hidden=true;$('view').append(b);
 const LES=['kuku','tani','calc','kanji','story','eng','math','koku','sci','soc'],day=u.today;
 const miru=()=>{const m=u.mode;b.hidden=!(m==='home'||LES.includes(m));b.textContent=m==='home'?'はやおくり':'この しごとを とばす'};
 new MutationObserver(miru).observe($('main'),{childList:true});new MutationObserver(miru).observe($('panel'),{attributes:true});
 const nokori=()=>{const t=Core.roll(u.save,day());return Core.jobs(u.save).filter(j=>!t.done[j])},owari=s=>!Core.site(s).name;
 // 3つ終わるまで、画面を動かさずに終わらせる。工事が1つ進む
 const susumu=()=>{for(let r;!(r=Core.finishJob(u.save,nokori()[0],day())).built;);};
 // 工事の3つの中から、おまかせで1つ
 const erabu=()=>{const s=u.save,l=Core.erabi(s);if(s.mura.wait)Core.koji(s,l[Math.floor(Math.random()*l.length)]);if(s.ie.wait)Core.choose(s,Math.floor(Math.random()*3))};
 // きのこの家3けんと 家具を ぜんぶ そろえる。ほしは へらさない
 const kinoko=()=>{const s=u.save,h=s.mono.star;for(let t=0;t<6;t++){s.mono.star=999;Core.kieKau(s,(t*4+1)%7%6)}for(const k in s.mura.kg)if(Core.kie(k))Core.KAGU.forEach((_,i)=>{s.mono.star=999;Core.kaguKau(s,k,i)});s.mono.star=h};
 const kaeru=async mae=>{u.keep();u.apply();u.title();if(mae){u.lock=true;u.mode='build';await u.kita(mae)}u.home('')};
 const DO={
  tm1:['しごとを<br>1つ おわらせる',()=>u.finish(nokori()[0])],
  tm2:['工事を<br>1つ すすめる',()=>{const d=Core.roll(u.save,day()).done;for(let n=Core.jobs(u.save).filter(j=>d[j]).length;n<2;n++)Core.finishJob(u.save,nokori()[0],day());return u.finish(nokori()[0])}],
  tm3:['工事を すぐ<br>5つ すすめる',()=>{const mae=Core.juu(u.save);erabu();for(let i=0;i<5&&!owari(u.save);i++){susumu();erabu()}return kaeru(mae)}],
  tm4:['島を ぜんぶ<br>かんせい させる',()=>{const s=u.save;erabu();while(!owari(s)){susumu();erabu();if(s.ie.n===1)kinoko()}kinoko();return kaeru()}],
  tm5:['ほしを<br>50こ ふやす',()=>{u.save.mono.star+=50;u.keep();u.home('ほしを 50こ ふやしたよ')}],
  tm6:['つぎの日に<br>する',()=>{T.hi++;try{ls.setItem(HI,T.hi)}catch{}u.home(`${T.hi}日 すすめたよ。<br>まちがえた 問題が また 出るよ`)}],
  tm8:['つぎの だんかいを<br>ためす',async()=>{const s=u.save,l=Core.SUB.filter(k=>Dan.tugi(s,k)!=null).sort((a,b)=>s.sub[a]-s.sub[b]);if(l[0])await u.toiDan({k:l[0],g:Dan.tugi(s,l[0]),d:1});u.home('')}],
  tm7:['はじめから<br>やりなおす',()=>{if(!confirm('おためし版の島を、はじめからにします。本編の島は変わりません。'))return;for(const k of Object.keys(ls))if(k.startsWith('tamesi.v1'))ls.removeItem(k);location.reload()}]};
 b.onclick=()=>{if(LES.includes(u.mode)){const id=u.mode;u.tomeru();return u.finish(id)}if(u.mode!=='home')return;
  u.mode='tamesu';u.lock=true;u.title();$('panel').className='';$('main').innerHTML=`<div class="top">${u.mo()}<h2>はやおくり</h2></div><div id="tml">${Object.entries(DO).map(([k,[t]])=>`<button id="${k}">${t}</button>`).join('')}</div>`;
  u.say('本編の 島は かわらないよ');$('owari').onclick=()=>u.home('');
  for(const k in DO)$(k).onclick=()=>{if(u.mode==='tamesu'){u.job();DO[k][1]()}}};
 miru()};
T.hi=0;try{T.hi=+ls.getItem(HI)||0}catch{}
})(globalThis);
