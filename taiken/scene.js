// 3Dの舞台：キャラクター、仲間、カメラ、ならべる、はこぶ。画面の流れは ui.js
const Scene=(()=>{
const $=i=>document.getElementById(i),{mesh,rb,std}=World,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let wear={},busy=false,W,D,B,UM,MU,uchiK=null,sima=1,FU=null,TU=null,turu=null,SO=null,soO={},soL=[],funa=null,shot=null,kindNow='';let edit=false;const hook={houmon(){},kinoko(){},grab(){},place(){},kai(){},walk(){},door(){},out(){},umi(){},me(){return false},mesen(){},seki(){},fune(){},turi(){},turiNow(){},zoom(){return false},juu(){},oku(){},oriru(){},tsuku(){},bura(){}};
const view=$('view'),re=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
let pr=Math.min(devicePixelRatio,2);re.setPixelRatio(pr);re.outputEncoding=T.sRGBEncoding;re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=.8;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;view.prepend(re.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.2,200);

// ── キャラクター ──
const me=new T.Group();S.add(me);me.position.set(0,0,1.5);let clips={},cur='',rig=null,sei='',hero=null,H=null,N=null,niwa=null,room=false,toDoor=false,pal2=null;
// 形は使うときに1人分だけ作る。変えたら前の分は片づける
function dress(){const k=sei+Mono.FUKU.map(p=>wear[p]|0).join('')+(wear.mi||'');if(!rig||hero?.k===k)return;if(hero){hero.mx.stopAllAction();me.remove(hero.o);hero.o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();m.skeleton.dispose()}});hero.tx.forEach(x=>x.dispose());hero=null}
 cur='';if(!sei)return;const c=Chara.make(rig,sei,wear),mx=new T.AnimationMixer(c.o),ac={};for(const n in clips)ac[n]=mx.clipAction(clips[n]);c.o.scale.setScalar(.8);me.add(c.o);hero={k,...c,mx,ac};anim('Idle_A')}
const setSei=k=>{sei=k||''};
const guest=new T.Group();S.add(guest);guest.visible=false;
// ── 住人（元素の子たち） ── 広場のまわりを歩いて、休んで、話しかけると こっちを向く
const juu=[];let juuOn=[];
// たんけんの外では、画面に入る所だけを歩く
const mieru=(x,z,h=.8)=>{const q=new T.Vector3(x,.6,z).project(cam);return Math.abs(q.x)<h&&q.y>-.3};
const sumi=k=>{const i=MU?MU.dare(k):-1,e=i<0?0:Core.simaOf(i);return e>1?e:i<0&&sima>1&&Core.TONARI.includes(k)?2:0},TO={includes:k=>sumi(k)>1};
// 島に建っている家の中や すぐ前には、立ち止まらない
const ieBa=(x,z,r=.5)=>[...MU.en(),...SO.en()].some(([a,b,q,u,v])=>Math.hypot(x-a,z-b)<q+r||Math.hypot(x-u,z-v)<.55);
const juuTo=p=>{for(let i=0;i<40;i++){const a=Math.random()*6.283,r=.8+Math.random()*4,n=sumi(p.k)||2,[cx,cz]=World.SIMA[n-1],x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(z<cz-1.8||ieBa(x,z)||n===2&&SOLID.some(([n,u,v,q])=>stage>=n&&Math.hypot(x-IX-u,z-IZ-v)<q+.35)||juu.some(j=>j!==p&&j.o.visible&&Math.hypot(x-(j.goal||j.o.position).x,z-(j.goal||j.o.position).z)<1.05))continue;return new T.Vector3(x,0,z)}return null};
const juuBa=p=>{if(p&&TO.includes(p.k))return juuTo(p);if(p&&p.k!==negaK&&Math.random()<(cnt>9&&!exp&&juu.filter(j=>j.o.visible&&!TO.includes(j.k)&&(j.goal||j.o.position).x<6).length<6?.1:.45))for(let i=0;i<20;i++){const a=Math.random()*6.283,r=1.5+Math.random()*2.6,x=World.HIRO[0]+Math.cos(a)*r,z=World.HIRO[1]+Math.sin(a)*r;if(!ieBa(x,z)&&!N.kabe().some(([u,v,q])=>Math.hypot(x-u,z-v)<q+.45)&&!juu.some(j=>j!==p&&j.o.visible&&Math.hypot(x-(j.goal||j.o.position).x,z-(j.goal||j.o.position).z)<1.05))return new T.Vector3(x,0,z)}for(let i=0;i<40;i++){const a=Math.random()*6.283,r=2.7+Math.random()*2.3,x=Math.cos(a)*r,z=1.1+Math.sin(a)*r*.85;if(z<-.9||z>3.3&&Math.abs(x)<2||Math.hypot(x,z)>5.9||ieBa(x,z)||!exp&&!shot&&cnt>9&&!mieru(x,z,i<24?.8:3))continue;if(N.kabe().some(([u,v,q])=>Math.hypot(x-u,z-v)<q+.45)||juu.some(j=>j!==p&&j.o.visible&&Math.hypot(x-(j.goal||j.o.position).x,z-(j.goal||j.o.position).z)<1.05))continue;return new T.Vector3(x,0,z)}return null};
// neu＝今 引っこしてきた子。ヘリウムは空から、ほかの子は 西の浜から来る
const setJuu=(l,neu=[])=>{juuOn=l;for(const k of l)if(!juu.some(j=>j.k===k)){const j=Juunin.make(k);Object.assign(j,{rest:0,te:0,sora:0,kiku:0,mv:0,sp:{H:1.15,O:1.05,He:.65,Au:.8,Fe:.95,C:.95,Ne:Juunin.yoru()?1.1:.5,Na:1.1,Si:.6,Ag:.9,K:1.1}[k],kumo:k==='Ag'?.55:0,awate:0});j.o.scale.setScalar(1.12);S.add(j.o);juu.push(j);j.o.visible=false}
 for(const j of juu){const on=l.includes(j.k);if(on&&!j.iru){const n=neu.includes(j.k),to=TO.includes(j.k),q=juuBa(j)||new T.Vector3(3,0,2.6);if(n&&!to){j.kiku=0;j.o.position.set(...(j.k==='He'?[1.7,0,2.6]:[-6.3,0,1.6]));j.sora=j.k==='He'?6:0;j.goal=j.sora?null:new T.Vector3(-1.75,0,2.7);j.te=now+7;j.rest=now+7}else{j.o.position.copy(q);j.rest=now+(cnt>9?1+Math.random()*4:0)}}j.iru=on;if(!on)j.o.visible=false}};
let negaK='';const negau=k=>{negaK=k;juu.forEach(j=>j.on(j.k===k))};
// さわった子。いちばん近くて、指の先から .5 以内
const sawaru=()=>{let b=null,d=.5;const p=new T.Vector3();for(const j of juu)if(j.o.visible){p.copy(j.o.position);p.y+=.65;const q=ray.ray.distanceToPoint(p);if(q<d){d=q;b=j}}return b};
const hanasu=j=>{j.goal=null;j.kiku=now+7;j.te=now+1.6;const p=j.o.position,m=me.position,d=Math.hypot(m.x-p.x,m.z-p.z)||.01;if(d>1.25&&!umi){me.goal=limit(new T.Vector3(p.x+(m.x-p.x)/d*1.05,0,p.z+(m.z-p.z)/d*1.05))}toDoor=false;Oto.play('pyon');hook.juu(j.k)};
// 主人公のほうを向く。ただし、見ている人から顔がかくれない角度まで
const muki=(j,dx,dz)=>{const a=Math.atan2(dx,dz);if(F.on)return a;const r=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));return yaw+Math.max(-.7,Math.min(.7,r))};
// 住んでいる島から 主人公が はなれているとき（遠くの島の子は かかない）
const tooiSima=j=>{const s=sumi(j.k);if(s<2)return zone(me.position.x,me.position.z)>2;const[x,z]=World.SIMA[s-1];return Math.hypot(me.position.x-x,me.position.z-z)>17};
const juuTick=(dt,t)=>{const kai=juu.find(j=>j.kiku>t&&j.iru);const kakusu=slots.length>0||!!oku||mode==='pick'||!!niwa||!!shot&&shot.d<7;for(const j of juu){j.o.visible=j.iru&&!kakusu&&!(!(j.hik>t)&&tooiSima(j));if(j.iru&&!(j.hik>t)){const s=sumi(j.k),z=zone(j.o.position.x,j.o.position.z);if(s?z!==s:z>2){const[cx,cz]=World.SIMA[(s||1)-1];j.goal=null;j.o.position.copy((s?juuTo(j):juuBa(j))||new T.Vector3(cx+(s?1.5:3),0,cz+(s?1.5:2.6)))}}if(!j.o.visible)continue;const p=j.o.position,dx=me.position.x-p.x,dz=me.position.z-p.z,d=Math.hypot(dx,dz)||.01;let m=0;
  if(j.kiku>t){turn(j.o,muki(j,dx,dz),dt*6);j.goal=null}
  else if(j.goal){if(d<.75&&(j.goal.x-p.x)*dx+(j.goal.z-p.z)*dz>0){j.goal=null;j.rest=t+1.5}else{m=walk(j.o,j.goal,j.sp,dt);if(!m){j.goal=null;j.rest=t+3+Math.random()*6}}}
  else{if(d<1.7){turn(j.o,muki(j,dx,dz),dt*3);if(!j.near){j.near=1;j.te=t+1.5}}else{if(d>2.6)j.near=0;turn(j.o,yaw,dt*(j.te>t?4:2))}if(t>j.rest)j.goal=juuBa(j),j.rest=t+4}
  // 住人どうしは はなれる。だれかと話している間は、ほかの子は場所をあける
  for(const q of juu)if(q!==j&&q.o.visible){const u=p.x-q.o.position.x,v=p.z-q.o.position.z,e=Math.hypot(u,v)||.01;if(e<.95&&j!==kai){const s=Math.min(.95-e,dt*1.6);p.x+=u/e*s;p.z+=v/e*s}}
  if(kai&&j!==kai&&d<1.9){const s=Math.min(1.9-d,dt*1.6);p.x-=dx/d*s;p.z-=dz/d*s;limit(p)}
  // 主人公と重ならない。きのこは よける
  for(const q of pals){const u=q.position.x-p.x,v=q.position.z-p.z,e=Math.hypot(u,v)||.01;if(e<.62){q.position.x=p.x+u/e*.62;q.position.z=p.z+v/e*.62}}
  if(d<.6&&!umi){p.x-=dx/d*(.6-d);p.z-=dz/d*(.6-d)}
  // ナトリウムは 水のもと（水素と酸素）に近づくと、あわてて走る。銀は だんだん くすむ
  if(j.k==='Na'&&!calm&&j.kiku<t&&t>j.awate+22&&juu.some(q=>(q.k==='H'||q.k==='O')&&q.o.visible&&Math.hypot(q.o.position.x-p.x,q.o.position.z-p.z)<1.5)){j.awate=t;j.goal=juuBa(j)}
  const aw=j.k==='Na'&&j.awate&&t-j.awate<3.2;if(j.k==='Na'){j.sp=aw?2.7:1.1;if(aw&&!j.goal)j.goal=juuBa(j)}if(j.k==='Ag'){j.kumo=Math.min(1,j.kumo+dt/300);j.migaku(j.kumo)}
  j.mv+=(m-j.mv)*Math.min(1,dt*8);j.sora*=Math.exp(-dt*.9);if(j.sora<.01)j.sora=0;p.y=ground(p.x,p.z)+j.sora;j.tick(calm?j.te>t?.4:0:t,aw&&!calm?2:j.te>t&&!m,calm?0:j.mv)}};
function setGuest(f){if(pal2){pal2.mx.stopAllAction();guest.remove(pal2.o);pal2.o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();m.skeleton.dispose()}});pal2.tx.forEach(x=>x.dispose());pal2=null}guest.visible=!!f;if(!f)return;const c=Chara.make(rig,f.sei,f.on),mx=new T.AnimationMixer(c.o);c.o.scale.setScalar(.8);guest.add(c.o);mx.clipAction(clips.Idle_A).play();guest.position.set(1.35,0,.2);pal2={...c,mx}}
function anim(n){if(!hero||cur===n)return;const a=hero.ac[cur],b=hero.ac[n];cur=n;if(!b)return;b.reset().fadeIn(.18).play();if(a)a.fadeOut(.18)}
// 風とまばたき。風はいつも同じほうから吹き、走ると髪が後ろに流れる
const wd=new T.Vector3(),UP=new T.Vector3(0,1,0);let wink=2;
function breeze(t,dt,run){if(!hero)return;const w=Chara.WIND;w.t.value=calm?1.2:t;if(run)wd.set(0,.3,-1.25);else wd.set(1,.22,-.25).applyAxisAngle(UP,-me.rotation.y);w.dir.value.lerp(wd,Math.min(1,dt*4));if(t>wink+.13)wink=t+2.2+Math.random()*3.2;hero.mesh.blink(suwa?.k==='n'||!calm&&t>wink)}

// ── きのこの仲間 ──
const caps=['#d9482f','#2f7fc4','#efa51f','#8a4fc4'],pals=[],miniG={};let kinoko=null;
function makePals(){const L=p=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),36);
 const bodyG=L([[0,.03],[.1,.03],[.165,.07],[.185,.14],[.17,.23],[.14,.31],[.12,.36]]),capG=L([[.1,.33],[.2,.315],[.29,.315],[.325,.34],[.32,.39],[.28,.47],[.2,.545],[.1,.585],[0,.595]]),gill=L([[0,.35],[.12,.345],[.27,.322]]);
 const skin=std('#f6dfbd',{roughness:.6}),eye=std('#1d1a1a',{roughness:.08}),white=std('#fffaf0',{roughness:.5}),blush=std('#f09a86'),foot=std('#c98d58',{roughness:.7}),und=std('#f3dcb4',{side:T.DoubleSide}),leafM=std('#6fae34',{side:T.DoubleSide});
 const logG=new T.CylinderGeometry(.085,.09,.8,16),barkM=W.mats.Bark_NormalTree,cut=std('#e2b880');
 kinoko=i=>{const g=new T.Group(),b=new T.Group();g.add(b);mesh(b,bodyG,skin);const cp=mesh(b,capG,std(caps[i%4],{roughness:.38}));mesh(b,gill,und);
  [[0,.6,0,.075],[.9,.5,.2,.06],[2.2,.47,.26,.05],[3.4,.5,.2,.065],[4.6,.46,.27,.05],[5.6,.42,.3,.045]].forEach(p=>{const a=p[0]+i,r=p[2],s=mesh(b,new T.SphereGeometry(p[3],14,10),white,Math.sin(a)*r,p[1]-.012,Math.cos(a)*r);s.scale.y=.42;s.lookAt(0,p[2]?-.2:-9,0);if(p[2]){s.scale.set(1,1,.35)}else s.rotation.set(0,0,0)});
  for(const s of[-1,1]){mesh(b,new T.SphereGeometry(.031,16,12),eye,s*.068,.225,.152).scale.y=1.35;mesh(b,new T.SphereGeometry(.0105,8,8),white,s*.068+.011,.243,.181);mesh(b,new T.SphereGeometry(.026,12,8),blush,s*.115,.175,.142).scale.z=.35;const f=mesh(g,new T.SphereGeometry(.065,16,10),foot,s*.075,.035,.03);f.scale.set(1,.62,1.35);g['f'+s]=f;const a=mesh(b,new T.CapsuleGeometry(.026,.07,4,10),skin,s*.19,.19,.02);a.rotation.z=s*.6;g['a'+s]=a}
  const mo=mesh(b,new T.TorusGeometry(.022,.007,8,14,Math.PI),eye,0,.178,.183);mo.rotation.z=Math.PI;
  const lg=new T.Group();const l=mesh(lg,logG,barkM);[.402,-.402].forEach(y=>mesh(lg,new T.CylinderGeometry(.078,.078,.012,16),cut,0,y,0));lg.rotation.z=Math.PI/2;lg.position.y=.7;lg.visible=false;b.add(lg);
  g.log=lg;g.b=b;g.ph=i*.7;g.goal=null;return g};for(let i=0;i<12;i++){const g=kinoko(i);g.position.set(Math.cos(i*2.4)*1.6,0,2+Math.sin(i*2.4)*1.1);S.add(g);pals.push(g)}
 miniG.body=bodyG;miniG.cap=capG;miniG.skin=skin;miniG.eye=eye}

// ── ならべて見せる ──
const show=new T.Group();S.add(show);let slots=[],countRun=0;
const RING=['#f4785a','#f2c13c','#5cb4e6','#a57be0','#78c25a','#ef8fb2','#4fc0b0','#d99a4e','#8b98e8'];
const layout=(n,c)=>{const rows=c||(n===4?[2,2]:n===5?[3,2]:n===7?[3,3,1]:n===8?[3,3,2]:n>5?Array(Math.ceil(n/3)).fill(3):[n]),g=c?1.95:1.8,o=[];rows.forEach((k,r)=>{for(let i=0;i<k;i++)o.push([(i-(k-1)/2)*g,1.9+(r-(rows.length-1)/2)*g,r])});return o};
const nutG=()=>{const m=new T.Group(),v=a=>a.map(p=>new T.Vector2(...p));mesh(m,new T.LatheGeometry(v([[0,0],[.06,.01],[.14,.09],[.17,.2],[.15,.28]]),28),std('#c47a35',{roughness:.3}));mesh(m,new T.LatheGeometry(v([[.15,.26],[.195,.27],[.19,.33],[.12,.4],[0,.42]]),28),W.wood);mesh(m,new T.CylinderGeometry(.018,.025,.1,8),W.wood,0,.45,0);return m};
const logG=()=>{const m=new T.Group();mesh(m,new T.CylinderGeometry(.15,.155,1.15,20),W.mats.Bark_NormalTree);[.578,-.578].forEach(y=>mesh(m,new T.CylinderGeometry(.135,.135,.012,20),std('#e2b880'),0,y,0));m.rotation.z=Math.PI/2;return m};
// おはなしに出てくる物。形は1回だけ作って使い回す
const made={},MAKE={
 // 水：1つで1dL（または1L）。テープ：1つで1cm（または1m）。横にならべると つながって見える
 mizu:g=>{mesh(g,new T.CylinderGeometry(.13,.105,.21,24),std('#3fa7ea',{roughness:.2}),0,.115,0);mesh(g,new T.CylinderGeometry(.15,.12,.32,24,1,true),new T.MeshStandardMaterial({color:'#eaf7ff',transparent:true,opacity:.42,side:T.DoubleSide,roughness:.1}),0,.165,0);const r=mesh(g,new T.TorusGeometry(.15,.011,8,28),std('#ffffff',{roughness:.2}),0,.325,0);r.rotation.x=Math.PI/2},
 tape:g=>{mesh(g,new T.BoxGeometry(.49,.05,.2),std('#f0728f',{roughness:.6}),0,.05,0);mesh(g,new T.BoxGeometry(.02,.056,.2),std('#ffffff',{roughness:.6}),.235,.05,0)},
 nut:g=>g.add(nutG()),log:g=>{const l=logG(),w=new T.Group();w.add(l);w.rotation.y=Math.PI/2;w.position.y=.1;l.scale.set(.6,.24,.6);g.add(w)},
 berry:g=>{const v=[[0,0],[.07,.03],[.15,.15],[.18,.27],[.13,.35],[0,.37]].map(p=>new T.Vector2(...p));mesh(g,new T.LatheGeometry(v,24),std('#d8303a',{roughness:.3}));for(let i=0;i<5;i++){const l=mesh(g,new T.ConeGeometry(.05,.16,6),std('#4f9a3a'),Math.cos(i*1.257)*.08,.37,Math.sin(i*1.257)*.08);l.rotation.set(Math.sin(i*1.257)*1.35,0,-Math.cos(i*1.257)*1.35)}},
 fish:g=>{const b=mesh(g,new T.SphereGeometry(.17,20,14),std('#3f8fd0',{roughness:.3}),.03,.13,0);b.scale.set(1.25,.62,.8);const t=mesh(g,new T.ConeGeometry(.12,.17,4),std('#2b6fa8'),-.22,.13,0);t.rotation.z=-Math.PI/2;t.scale.z=1.1;t.scale.x=.5;for(const s of[-1,1])mesh(g,new T.SphereGeometry(.028,10,8),std('#1d1a1a',{roughness:.1}),.15,.19,s*.07)},
 // 貝：ほたて貝の形。少し後ろにたおして、すじが見えるように
 shell:g=>{const q=new T.Group();q.position.set(0,.03,.09);q.rotation.x=-.62;g.add(q);for(let i=-4;i<=4;i++){const a=i*.27,L=.31-Math.abs(i)*.014,c=mesh(q,new T.SphereGeometry(1,14,10),std(i%2?'#ee8aa0':'#fbc6cf',{roughness:.4}),Math.sin(a)*L*.52,.035+Math.cos(a)*L*.52,0);c.scale.set(.043,L*.5,.05);c.rotation.z=-a}const h=mesh(q,rb(.15,.055,.055,.02),std('#d96d86',{roughness:.45}),0,.035,.012)},
 flower:g=>{mesh(g,new T.CylinderGeometry(.018,.022,.26,8),std('#4f9a3a'),0,.13,0);for(let i=0;i<6;i++){const a=i*1.047,p=mesh(g,new T.SphereGeometry(.075,12,8),std('#f27fa5',{roughness:.6}),Math.cos(a)*.1,.28,Math.sin(a)*.1);p.scale.y=.45}mesh(g,new T.SphereGeometry(.06,12,8),std('#f6c437'),0,.3,0)},
 coin:g=>{mesh(g,new T.CylinderGeometry(.17,.17,.05,28),std('#f0b52c',{metalness:.35,roughness:.3}),0,.06,0);const r=mesh(g,new T.TorusGeometry(.115,.014,8,28),std('#c98a14'),0,.087,0);r.rotation.x=Math.PI/2},
 stone:g=>{const s=mesh(g,new T.IcosahedronGeometry(.17,1),std('#9b978e',{roughness:.95,flatShading:true}),0,.1,0);s.scale.set(1.1,.72,.95)},
 candy:g=>{mesh(g,new T.SphereGeometry(.12,18,12),std('#8f62cf',{roughness:.25}),0,.13,0);for(const s of[-1,1]){const c=mesh(g,new T.ConeGeometry(.085,.13,10),std('#c9a9f0'),s*.16,.13,0);c.rotation.z=s*Math.PI/2}},
 mini:g=>{const m=new T.Group();mesh(m,miniG.body,miniG.skin);mesh(m,miniG.cap,std('#e0653f',{roughness:.38}));for(const e of[-1,1])mesh(m,new T.SphereGeometry(.036,8,6),miniG.eye,e*.07,.225,.15);m.scale.setScalar(.58);g.add(m)}};
const thing=k=>{if(!made[k]){const g=new T.Group();MAKE[k](g);if(k==='fish'||k==='candy')g.children.forEach(o=>{o.position.multiplyScalar(.84);o.scale.multiplyScalar(.84)});g.traverse(o=>{if(o.isMesh)o.geometry.userData.keep=true});made[k]=g}return made[k].clone()};
// たし算・ひき算：10こずつの列にならべ、あとの分が ふえる／へる
let moves=[];
function change({item,op,a,b}){clear();kindNow='row';const all=op==='+'?a+b:a,rows=Math.ceil(all/10),z0=1.9-(rows-1)*.27,pos=i=>[(i%10-4.5)*.49,z0+Math.floor(i/10)*.54];
 me.goal=new T.Vector3(-2.35,0,-1.1);yawGoal=0;mesh(show,rb(5.15,.05,rows*.54+.16,.02),std('#f7edd2',{roughness:.95}),0,.09,1.9).castShadow=false;
 for(let i=0;i<all;i++){const [x,z]=pos(i),late=op==='+'?i>=a:i>=a-b,o=thing(item);o.position.set(x,.12,z);o.scale.setScalar(.95);show.add(o);
  if(late){const d=mesh(show,new T.CylinderGeometry(.238,.238,.012,28),std(op==='+'?'#4fa9e2':'#c9b98e',{roughness:.9}),x,.122,z);d.castShadow=false;d.visible=op!=='+';moves.push({o,d,op,t:now+1.1+(op==='+'?i-a:all-1-i)*.05});if(op==='+')o.visible=false}}
 for(let r=0;r<rows;r++)slots.push([2.8,z0+r*.54,r]);$('nums').className='s';pals.forEach((p,i)=>p.goal=new T.Vector3(-4+(i%3)*.55,0,-3.9+Math.floor(i/3)*.55))}
const moveTick=t=>moves=moves.filter(m=>{const k=(t-m.t)/.35;if(k<0)return true;const e=calm?1:Math.min(1,k);if(m.op==='+'){m.o.visible=m.d.visible=true;m.o.position.y=.12+(1-e)*.9}else{m.o.position.y=.12+e*.9;m.o.scale.setScalar(.95*(1-e)+.001);if(e===1)m.o.visible=false}return e<1});
function groups({kind,per,n,item}){clear();$('nums').className='';kindNow=kind;slots=layout(n);me.goal=new T.Vector3(-2.35,0,-1.1);yawGoal=0;const capM=RING.map(c=>std(c,{roughness:.38})),tile=kind==='kuku'||kind==='item',small=tile&&n>5,up=tile?.06:0;if(tile)kindNow='kuku';
 slots.forEach((s,g)=>{const R=small?.8:.84,r=mesh(show,new T.TorusGeometry(R,.04,10,48),capM[g],s[0],.05+up,s[1]);r.rotation.x=Math.PI/2;mesh(show,new T.CylinderGeometry(R,R,.03,48),std('#f7edd2',{roughness:.95}),s[0],.025+up,s[1]).castShadow=false;
  for(let k=0;k<per;k++){
   if(kind==='kuku'||kind==='item'){const c=per===4?2:Math.min(3,per),rw=Math.ceil(per/c),ro=Math.floor(k/c),inRow=ro===rw-1?per-ro*c:c,m=kind==='item'?thing(item):new T.Group();if(kind==='kuku'){mesh(m,miniG.body,miniG.skin);mesh(m,miniG.cap,capM[g]);for(const e of[-1,1])mesh(m,new T.SphereGeometry(.036,8,6),miniG.eye,e*.07,.225,.15);m.scale.setScalar(.58)}m.position.set(s[0]+(k%c-(inRow-1)/2)*.45,.1,s[1]+(ro-(rw-1)/2)*.43);show.add(m);continue}
   const a=k/per*6.283+.52;
   if(kind==='friend')pals[g*per+k].yobi=true,pals[g*per+k].goal=new T.Vector3(s[0]+Math.cos(a)*.44,0,s[1]+Math.sin(a)*.44);
   if(kind==='nut'){const m=nutG();m.position.set(s[0]+(k?.32:-.32),.04,s[1]+.36);m.rotation.set(.1,k,k?.12:-.12);show.add(m)}
   if(kind==='log'){const m=logG();m.position.set(s[0],.19,s[1]-.5+k*.335);show.add(m)}}
  if(kind==='nut')pals[g].yobi=true,pals[g].goal=new T.Vector3(s[0],0,s[1]-.25)});
 pals.forEach((p,i)=>{if(!p.goal)p.goal=new T.Vector3(-4+(i%3)*.55,0,-3.9+Math.floor(i/3)*.55)})}
function clear(){noriOff();countRun++;show.traverse(o=>{if(o.isMesh&&!o.geometry.userData.keep&&!Object.values(miniG).includes(o.geometry))o.geometry.dispose()});show.clear();slots=[];moves=[];pals.forEach(p=>{p.goal=null;p.yobi=false});$('nums').textContent=''}
// 1つずつ足した数を出す。おわったら done
function count(per,done){const list=Array.isArray(per)?per:slots.map((s,i)=>per*(i+1));const id=++countRun;$('nums').innerHTML=list.map(v=>`<div class="num" hidden>${v}</div>`).join('');const step=slots.length>5?550:850;[...$('nums').children].forEach((e,i)=>setTimeout(()=>{if(id===countRun){e.hidden=false;Oto.play('kazu',i)}},400+i*step));if(done)setTimeout(()=>{if(id===countRun)done()},700+list.length*step)}

// へんしんの きらきら
const sparks=Array.from({length:18},(_,i)=>{const m=new T.Mesh(new T.OctahedronGeometry(.06),new T.MeshBasicMaterial({color:['#ffe27a','#ffffff','#ffb3cf'][i%3]}));m.visible=false;S.add(m);return m});let pt=-9;let pp=null;const puff=()=>{pp=null;pt=now;Oto.play('kira')},puff2=(x,z)=>{pp=[x,z];pt=now;Oto.play('kira')};

// ── 目線（キャラの目から見る）── h＝見る向き、p＝上下、s＝まるいパッド、st＝いま歩く向き
const F={on:false,h:0,p:0,sx:0,sy:0,st:null,lat:false,nf:undefined,su:null,n:0,lx:0,lz:0},EH=1.08,keys=new Set();let kig=0;
const KEY={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',KeyA:'l',KeyD:'r',ArrowLeft:'L',ArrowRight:'R'};
addEventListener('keydown',e=>{if(!F.on||!KEY[e.code]||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;e.preventDefault();keys.add(KEY[e.code])});addEventListener('keyup',e=>keys.delete(KEY[e.code]));addEventListener('blur',()=>{keys.clear();F.sx=F.sy=0});
const mesen=dt=>{const on=!!hook.me()&&!niwa&&!edit&&!kig&&(room||!!oku||!!nori?.yu||!shot&&!slots.length&&!busy);
 if(on!==F.on){F.on=on;F.sx=F.sy=0;keys.clear();if(on){F.h=nori?.yu?me.rotation.y:room?Math.PI:yaw+Math.PI;F.p=-.05}else{yaw=yawGoal=Math.atan2(Math.sin(yaw),Math.cos(yaw));look.set(me.position.x,me.position.y+1,me.position.z)}me.visible=!on&&!edit;H.mae(on);size();hook.mesen(on)}
 sagasu();if(!on){F.st=null;return}
 const k=c=>keys.has(c)?1:0,x=F.sx+k('r')-k('l'),y=F.sy+k('u')-k('d'),n=Math.hypot(x,y);F.h-=((k('R')-k('L'))*2+F.sx*.9)*dt;const s=Math.sin(F.h),c=Math.cos(F.h);
 F.st=n>.18&&!climb&&!toKai?{x:(s*y-c*x)/n,z:(c*y+s*x)/n,k:Math.min(1,n)}:null;if(F.st){if(suwa||iku)tatsu();toDoor=false;michi=null}else{F.lat=false;if(me.goal?.st)me.goal=null}};
// パッドで歩く：部屋・屋上・島
const arukuIn=dt=>{const q=F.st,s=2.2*dt*q.k,x=me.position.x,z=me.position.z,[w,d]=H.dim(),in0=H.hit(x,z),ok=(a,b)=>!H.hit(a,b)||in0&&Math.abs(a)<w-.3&&b>-d+.3&&b<d-.2;me.goal=null;let mv=0;
 for(const[a,b]of[[q.x,q.z],[q.x,0],[0,q.z]])if(Math.abs(a)+Math.abs(b)>.05&&ok(x+a*s,z+b*s)){me.position.x+=a*s;me.position.z+=b*s;mv=1;break}
 if(!F.lat){const[fx,fz]=H.foot();if(!kaiNow&&q.z>.6&&z>d-.5&&Math.abs(x)<.55){F.lat=true;setTimeout(hook.out)}else if(H.kai()&&q.z<-.6&&Math.abs(x-fx)<.5&&z<fz+.2&&z>fz-.4){F.lat=true;ikuKai()}}return mv};
const arukuOku=dt=>{const q=F.st,s=2*dt*q.k,[a,b]=okuPush(me.position.x+q.x*s,me.position.z+q.z*s);me.goal=null;me.position.x=a;me.position.z=b;return 1};
const arukuSoto=()=>{const q=F.st,x=me.position.x,z=me.position.z,a=x+q.x*.8,b=z+q.z*.8,p=limit(new T.Vector3(a,0,b));
 if(mizugi()&&(umi||Math.hypot(p.x-a,p.z-b)>.06)){const g=umiGoal(a,b);g.umi=!riku(a,b);g.st=1;me.goal=g;if(g.umi)umi=true;return}
 p.st=1;me.goal=p;if(!F.lat&&q.z<-.6&&Math.abs(x)<.65&&z<-1.25&&z>-2){F.lat=true;me.goal=null;setTimeout(hook.door)}
 if(!F.lat)MU.en().forEach(([u,v,,,,i])=>{const[c,d]=MU.mae(i,1.15);if(Math.hypot(x-c,z-d)<.5&&q.x*(u-x)+q.z*(v-z)>.65*Math.hypot(u-x,v-z)){F.lat=true;me.goal=null;setTimeout(()=>hook.houmon(i,MU.k(i)))}})};
// 木や かざりの中へ入らない。押して進んだ先が ふさがっていたら止まる
const yokeki=()=>{const m=me.position;for(const[x,z,r]of N.kabe()){const u=m.x-x,v=m.z-z,d=Math.hypot(u,v)||.01;if(d<r){m.x=x+u/d*r;m.z=z+v/d*r}}F.n=me.goal&&!me.goal.st&&Math.hypot(m.x-F.lx,m.z-F.lz)<.012?F.n+1:0;if(F.n>25)me.goal=null;F.lx=m.x;F.lz=m.z};
const miru=(mv,dt)=>{if(!suwa&&F.su?.k==='n')F.p=-.05;if(suwa&&F.su!==suwa){F.h=suwa.r;F.p=suwa.k==='n'?.5:0}F.su=suwa;if(!suwa&&!F.st&&(climb||nori&&nori.yu?.t!==1||mv&&me.goal!==F.nf)){const r=me.rotation.y-F.h;F.h+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*2.6)}yaw=yawGoal=F.h-Math.PI;
 me.updateMatrixWorld();v3.set(0,EH,0).applyMatrix4(me.matrixWorld);if(umi)v3.y=Math.max(v3.y,SUI+.32);if(mv&&!calm&&!umi)v3.y+=Math.sin(now*11)*.014;cam.position.copy(v3);const c=Math.cos(F.p);cam.lookAt(v3.x+Math.sin(F.h)*c,v3.y+Math.sin(F.p),v3.z+Math.cos(F.h)*c)};
// 目線のとき：近くの いす・ベッドを さがす。向いている方を先に
let sk=null,skn='';const okuSuwaru=s=>{tatsu();iku={x:s[0],y:.2,z:HZ+s[1],r:0,k:'k'};const[x,z]=okuPush(s[0],HZ+s[1]+.42);me.goal=new T.Vector3(x,0,z)};
const sagasu=()=>{sk=null;let n='';if(nori?.yu)n='おりる';else if(F.on&&(room||oku)&&!climb&&!iku){if(suwa)n=suwa.k==='n'?'おきる':'立つ';else{let q=1.25;const s=Math.sin(F.h),c=Math.cos(F.h);for(const e of room?H.sekis():oku.seat.map(o=>({x:o[0],z:HZ+o[1],k:'k',o}))){const u=e.x-me.position.x,v=e.z-me.position.z,D=Math.hypot(u,v),d=e.k==='n'?Math.max(0,D-.75):D,w=d-(u*s+v*c)/(D||1)*.3;if(d<1.35&&w<q&&(d<.7||u*s+v*c>0)){q=w;sk=e}}if(sk)n=sk.k==='n'?'ねる':'すわる'}}if(n!==skn){skn=n;hook.seki(n)}};
const seki=()=>{if(nori?.yu)buraOriru();else if(suwa)tatsu();else if(sk)sk.o?okuSuwaru(sk.o):suwaru(sk)};
// ── 引きとズーム ── ZM＝［はなれて見る, 目線］の大きさ、zz＝いまの大きさ（なめらかに近づく）
const ZM=[1,1],ZR=[[.55,2.4],[.75,3]],yb=new Map();let zz=1,pin=0,pz=1;
const zok=()=>hook.zoom()&&!niwa&&!edit&&!kig&&(room||!!oku||!shot&&!slots.length&&!busy),zset=v=>{const i=+F.on;ZM[i]=Math.max(ZR[i][0],Math.min(ZR[i][1],v));return[ZM[i]>ZR[i][0]+.001,ZM[i]<ZR[i][1]-.001]},zoom=k=>zset(ZM[+F.on]*k);
const ztick=(dt,on)=>{if(!hook.zoom())ZM[0]=ZM[1]=1;const g=zok()?ZM[+F.on]:1;zz=on!==F.on?g:zz+(g-zz)*Math.min(1,dt*7);if(Math.abs(zz-g)<.001)zz=g;if(F.on){const b=(cam.aspect<1?70:56)*Math.PI/360,v=Math.atan(Math.tan(b)/zz)*360/Math.PI;if(Math.abs(v-cam.fov)>.01){cam.fov=v;cam.updateProjectionMatrix()}}};
// 近づくほど、まん中を本人に合わせる
const zyoru=y=>{const k=Math.max(0,Math.min(1,(zz-1)/.7));if(k)tg.lerp(v3.set(me.position.x,me.position.y+y,me.position.z),k)};
// 2本の指で ひらく・とじる。その間は、歩いたり見回したりしない
const hiraki=()=>{const[a,b]=[...yb.values()];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))};
const yubi=(e,k)=>{if(k==='d'){yb.set(e.pointerId,[e.clientX,e.clientY]);if(yb.size===2&&zok()){down=null;if(room){me.goal=null;michi=null}pin=hiraki();pz=ZM[+F.on]}}else if(k==='m'){if(yb.has(e.pointerId))yb.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&yb.size===2)zset(pz*hiraki()/pin)}else{const p=pin;yb.delete(e.pointerId);if(!yb.size)pin=0;return p>0}return pin>0};
// ── 操作とカメラ ──
let exp=false,off=0,yaw=.3,yawGoal=.3,party=0,down=null,now=0;const clock=new T.Clock(),ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0),cv=re.domElement;
// 島の ならべかえ：物をひっぱると動き、地面をひっぱると見る所が動く。はしまで持っていくと、その先が見えてくる
const niDown=e=>{pick(e);const b=cv.getBoundingClientRect(),id=N.grab(ray,cam,(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,b.width/b.height);niwa.d={pid:e.pointerId,id,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,go:false,e};cv.setPointerCapture(e.pointerId);hook.grab(id)};
const niSlide=(dx,dz)=>{const c=Math.cos(yawGoal),s=Math.sin(yawGoal),x=niwa.x+dx*c+dz*s,z=niwa.z+dz*c-dx*s,r=Math.hypot(x,z),m=6.6+World.hiroi(Math.atan2(z,x)),k=r>m?m/r:1;niwa.x=x*k;niwa.z=z*k;shot.at=[niwa.x,.4,niwa.z]};
const niMove=e=>{const d=niwa.d;if(!d)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)d.go=true;d.e=e;if(d.go){if(d.id){pick(e);N.drag(ray)}else{const u=2*dist*Math.tan(17*Math.PI/180)/cv.clientHeight;niSlide(-(e.clientX-d.lx)*u,-(e.clientY-d.ly)*u/Math.sin(shot.p))}}d.lx=e.clientX;d.ly=e.clientY};
const niTick=dt=>{const d=niwa?.d;if(!d?.id||!d.go)return;const b=cv.getBoundingClientRect(),x=d.e.clientX-b.left,y=d.e.clientY-b.top,m=46,sx=x<m?-1:x>b.width-m?1:0,sy=y<m?-1:y>b.height-m?1:0;if(sx||sy){niSlide(sx*dt*3.2,sy*dt*3.2);pick(d.e);N.drag(ray)}};
const niwaru=on=>{if(niwa&&!on)oita();noriOff();down=null;N.choose();niwa=on?{x:0,z:0,d:null}:null;busy=on;if(on){clear();me.goal=null;me.position.set(0,0,1.5);yawGoal=0;shot={at:[0,.4,0],yaw:0,d:12,w:5.2,p:.92}}else{shot=null;yawGoal=0;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))}};
// ならべかえの指は1本だけ。はなしたときも、電話や通知で とちゅうで打ち切られたときも、動いた所までを のこす
const hitoyubi=e=>{const d=niwa?niwa.d:room&&edit?down:null;return!!d&&d.pid!==e.pointerId},oita=()=>{if(niwa){const d=niwa.d;niwa.d=null;if(d?.id&&N.moved())hook.place(N.pos())}else{const d=down;down=null;if(d?.ed&&H.moved())hook.place(H.pos())}};
cv.onlostpointercapture=e=>{if((niwa||room&&edit)&&!hitoyubi(e)&&(niwa?niwa.d:down))oita();yb.delete(e.pointerId);if(!yb.size)pin=0};cv.addEventListener('wheel',e=>{if(zok()){e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))}},{passive:false});
cv.onpointerdown=e=>{if(yubi(e,'d'))return cv.setPointerCapture(e.pointerId);if(kig||hitoyubi(e))return;if(niwa)return niDown(e);if(room&&edit){pick(e);down={pid:e.pointerId,ed:H.grab(ray)};cv.setPointerCapture(e.pointerId);hook.grab(down.ed);return}down={x:e.clientX,y:e.clientY,l:e.clientX,m:false};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(yubi(e,'m')||hitoyubi(e))return;if(niwa)return niMove(e);if(!down)return;if(F.on){if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>13)down.m=true;if(down.m){F.h-=(e.clientX-down.l)*.0055/zz;F.p=Math.max(-1.1,Math.min(1.05,F.p-(e.clientY-(down.ly??down.y))*.0045/zz));F.nf=me.goal}down.l=e.clientX;down.ly=e.clientY;return}if(room&&edit){if(down.ed){pick(e);H.drag(ray)}return}if(room){aimIn(e);return}if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.m=true;if(down.m)yawGoal-=(e.clientX-down.l)*.008;down.l=e.clientX};
cv.onpointercancel=e=>{yubi(e,'u');if(hitoyubi(e))return;if(niwa||room&&edit)return oita();down=null};
cv.onpointerup=e=>{if(yubi(e,'u')||hitoyubi(e))return;if(turu){down=null;return}if(nori?.yu){if(down&&!down.m)buraKogu();down=null;return}if(room&&uchiK&&down&&!down.m){pick(e);if(uchiSawaru())return down=null}if(niwa||room&&edit)return oita();if(oku){if(down&&!down.m)okuAim(e);down=null;return}if(room){if(down&&!down.m){pick(e);const r=H.touch(ray);if(r===null){const s=!climb&&!H.stairs(ray)&&H.seat(ray);s?suwaru(s):aimIn(e)}}down=null;return}if(down&&!down.m&&!slots.length&&!busy){const b=cv.getBoundingClientRect(),p=new T.Vector3();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const jj=sawaru();if(jj){hanasu(jj);return down=null}if(!oku&&!nori){const u=UM.sawaru(ray.ray,now);if(u){Oto.play(u==='kani'?'ashi':'chapu',1);return down=null}}const as=!umi&&zone(me.position.x,me.position.z)===0&&asobi();if(!as&&!umi&&(turiSawaru()||funeSawaru()))return down=null;{const u=!as&&ieSawaru();if(u){ieIku(u[0]);return down=null}}if(as){as==='k'?hook.oku():as==='2'?buraNoru():suberi(as);return down=null}
 if(F.on){const o=ray.ray.origin,v=ray.ray.direction,k=v.z<0&&o.z>-1.4?(-1.7-o.z)/v.z:99,y=o.y+v.y*k;if(k<12&&Math.abs(o.x+v.x*k)<.6&&y>-.1&&y<1.9){toDoor=true;me.goal=new T.Vector3(0,0,-1.1);hook.walk();return down=null}}
 if(ray.ray.intersectPlane(flat,p)){if(F.on){const u=p.x-me.position.x,v=p.z-me.position.z,d=Math.hypot(u,v);if(d>5){p.x=me.position.x+u/d*5;p.z=me.position.z+v/d*5}}p.y=0;const zm=zone(me.position.x,me.position.z),q=limit(p.clone(),zm>2||zone(p.x,p.z)>2?zm:undefined),soto=Math.hypot(q.x-p.x,q.z-p.z);if((soto>.35||umi&&!riku(p.x,p.z))&&mizugi()){if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-SUI),p))return down=null;toDoor=false;me.goal=umiGoal(p.x,p.z);me.goal.umi=true;umi=true;hook.walk();return down=null}if(soto>2.4&&!mizugi())hook.umi();p.copy(q);toDoor=Math.abs(p.x)<.75&&p.z<-1.2&&p.z>-5.4;if(toDoor){p.x=0;p.z=-1.1}else if(Math.abs(p.x)<hx()+.25&&p.z<-1.2&&p.z>-5.4)p.z=-1;me.goal=p;hook.walk()}}down=null};
// 島に建っている家。自分の家より手前にあるときだけ。toIe＝これから行く家の番目（-1＝なし）
let toIe=-1;const ieSawaru=()=>{const u=MU.sawaru(ray.ray),z=zone(me.position.x,me.position.z),s=u&&Core.simaOf(u[0]);if(!u||(z>2?s!==z:s>2))return null;const h=ray.intersectObjects(W.house.st.filter(g=>g.visible),true)[0];return h&&h.distance<u[1]?null:u};
const ieIku=i=>{const[x,z]=MU.mae(i,1.45);toDoor=false;if(umi)umiOff();me.goal=new T.Vector3(x,0,z);me.goal.ie=i;toIe=i;hook.walk()};
const ieTuku=()=>{const i=toIe,[x,z]=MU.mae(i,1.45);toIe=-1;if(Math.hypot(me.position.x-x,me.position.z-z)<.6)setTimeout(()=>hook.houmon(i,MU.k(i)))};
const pick=e=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam)};
// 部屋の中：さわった所・なぞった所へ歩く。家具にはぶつかる
let toKai=false,climb=null;const ikuKai=()=>{if(climb)return;tatsu();const[x,z]=H.foot();toKai=true;toDoor=false;me.goal=new T.Vector3(x,0,z);hook.walk()};
const aimIn=e=>{if(climb)return;pick(e);tatsu();if(H.stairs(ray))return ikuKai();toKai=false;const p=new T.Vector3();if(ray.ray.intersectPlane(flat,p)){const[w,d]=H.dim();p.y=0;p.x=Math.max(-w+.32,Math.min(w-.32,p.x));toDoor=!kaiNow&&p.z>d-.55&&Math.abs(p.x)<.55;p.z=Math.max(-d+.32,Math.min(d-.25,p.z));me.goal=p;if(down)down.m=down.m||Math.hypot(e.clientX-down.x,e.clientY-down.y)>8;hook.walk()}};
let michi=null;
// ── すわる・ねる ── iku＝これから行く所、suwa＝今の所。ひざは骨の向きを直して まげる
let iku=null,suwa=null;const ima=()=>suwa;me.rotation.order='YXZ';
const A3=new T.Vector3(),B3=new T.Vector3(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),hone=n=>hero.o.getObjectByName(n);
const muke=(n,c,v)=>{const b=hone(n),k=hone(c);if(!b||!k)return;b.updateWorldMatrix(true,true);b.getWorldPosition(A3);k.getWorldPosition(B3).sub(A3).normalize();A3.set(...v).normalize().applyQuaternion(me.getWorldQuaternion(Q1));Q2.setFromUnitVectors(B3,A3);b.getWorldQuaternion(Q1).premultiply(Q2);b.quaternion.copy(b.parent.getWorldQuaternion(Q2).invert().multiply(Q1))};
const ASHI=['upperlegl','lowerlegl','upperlegr','lowerlegr','upperarml','upperarmr','lowerarml','lowerarmr'];
const pose=()=>{const suwa=nori?.sit||ima();if(!suwa||suwa.t<1||!hero)return;if(suwa.hero!==hero){suwa.hero=hero;suwa.q=ASHI.map(n=>hone(n)?.quaternion.clone())}const n=suwa.k==='n',b=suwa.k==='b',w=suwa.f||0;for(const[s,x]of[['l',1],['r',-1]]){if(!n){muke('upperleg'+s,'lowerleg'+s,[x*.12,-.12,1]);muke('lowerleg'+s,'foot'+s,b?[0,-.62+w*.5,.75]:suwa.k==='k'?[0,-.1,1]:[0,-1,.12])}if(b){muke('upperarm'+s,'lowerarm'+s,[x,-.5,.12]);muke('lowerarm'+s,'hand'+s,[x*.12,1,.1]);continue}muke('upperarm'+s,'lowerarm'+s,n?[x*.35,-1,.1]:[x*.4,-1,.3]);muke('lowerarm'+s,'hand'+s,n?[x*.1,-1,.1]:[-x*.25,-.55,1])}};
const tatsu=()=>{iku=null;if(!suwa)return;if(suwa.hero===hero&&hero)ASHI.forEach((n,i)=>suwa.q[i]&&hone(n).quaternion.copy(suwa.q[i]));me.position.set(suwa.b[0],oku?oku.y:0,suwa.b[1]);me.rotation.x=0;suwa=null;futon.visible=false;Oto.play('ashi',0)};
const suwaru=s=>{if(climb)return;tatsu();toKai=toDoor=false;const L=H.route(me.position.x,me.position.z,s.x,s.z);iku=s;if(L){const[x,z]=L[L.length-1];me.goal=new T.Vector3(x,0,z);michi={g:me.goal,L}}else me.goal=null;hook.walk()};
// ねるときの ふとんの ふくらみ
const futon=mesh(new T.Group(),new T.SphereGeometry(1,28,18),std('#fff',{roughness:.62,envMapIntensity:.42}));futon.scale.set(.5,.27,.66);futon.visible=false;
const suwari=dt=>{const s=suwa;s.t=Math.min(1,s.t+dt/.32);const k=calm?1:s.t,n=s.k==='n',c=Math.sin(s.r),d=Math.cos(s.r),to=n?[s.x+c*.55,s.y-.02,s.z+d*.55]:[s.x,s.y-.36,s.z];me.position.set(s.b[0]+(to[0]-s.b[0])*k,(oku?oku.y:0)+to[1]*k+Math.sin(k*Math.PI)*.25,s.b[1]+(to[2]-s.b[1])*k);me.rotation.y=s.r;me.rotation.x=n?-1.45*k:0;if(n&&s.c&&s.t===1&&!futon.visible){H.scene.add(futon);futon.visible=true;futon.material.color.set(s.c);futon.position.set(s.x+c*.3,.55,s.z+d*.3);futon.rotation.y=s.r}};
function walkIn(dt){const g0=me.goal;if(!g0)return 0;if(michi&&michi.g!==g0)michi=null;while(michi&&michi.L.length>1&&Math.hypot(michi.L[0][0]-me.position.x,michi.L[0][1]-me.position.z)<.08)michi.L.shift();const g=michi?{x:michi.L[0][0],z:michi.L[0][1]}:g0,dx=g.x-me.position.x,dz=g.z-me.position.z,d=Math.hypot(dx,dz);if(d<.07){me.goal=null;return 0}const s=Math.min(d,2.6*dt),nx=me.position.x+dx/d*s,nz=me.position.z+dz/d*s,x=me.position.x,z=me.position.z;let ok=0;
 if(!H.hit(nx,nz)){me.position.x=nx;me.position.z=nz;ok=1}else{const sx=Math.sign(dx)*s,sz=Math.sign(dz)*s;if(Math.abs(dx)>.08&&!H.hit(x+sx,z)){me.position.x+=sx*.8;ok=1}else if(Math.abs(dz)>.08&&!H.hit(x,z+sz)){me.position.z+=sz*.8;ok=1}}
 if(!ok){const L=!michi&&H.route(x,z,g0.x,g0.z);if(L){michi={g:g0,L};return 1}me.goal=null;return 0}turn(me,Math.atan2(me.position.x-x,me.position.z-z),dt*10);return 1}
// 階段を上がる・下りる。c＝{a:はじめ, b:おわり, s:秒, k:すすみ, end:おわったら}
const noboru=(a,b,s,end)=>{climb={a,b,s,k:0,end};me.goal=null;toKai=toDoor=false;for(let i=0;i<s*4;i++)Oto.play('ashi',i,i*.24)};let kaiNow=0;
const kaidan=()=>{const[x,z]=H.foot();noboru([x,0,z],H.top(),kaiNow?.6:1.1,()=>hook.kai())};
let kg=9;function tickIn(dt,t,joy){let mv=0;if(climb){const c=climb;c.k=Math.min(1,c.k+dt/c.s);const p=[0,1,2].map(i=>c.a[i]+(c.b[i]-c.a[i])*c.k);me.position.set(...p);turn(me,c.b[2]<c.a[2]?Math.PI:0,dt*10);mv=1;if(c.k===1){climb=null;c.end?.()}}else if(suwa)suwari(dt);else mv=F.st?arukuIn(dt):walkIn(dt);if(!mv&&iku&&!climb&&!suwa){suwa={...iku,t:0,b:[me.position.x,me.position.z]};iku=null}if(!mv&&toKai&&!climb){toKai=false;kaidan()}if(!mv&&!suwa){turn(me,kig?off:0,dt*4);if(toDoor){toDoor=false;if(me.position.z>H.dim()[1]-.75)setTimeout(hook.out)}}if(!mv&&!suwa)me.position.y=0;dress();anim(joy&&!suwa?'Jump_Full_Short':mv?'Running_A':'Idle_A');hero?.mx.update(dt);pose();breeze(t,dt,mv);pal2?.mx.update(dt);H.tick(t,calm);if(uchiK)uchiTick(dt,t);const[w,d]=H.dim(),f=Math.tan(17*Math.PI/180);let D2=Math.max(cam.aspect>1.3?10.9:9.2,(w+.12)/(f*cam.aspect)+d*.55);tg.set(me.position.x*.12,1.02,-.25);if(!kig)zyoru(.95);look.lerp(tg,Math.min(1,dt*4));if(kig){tg.set(me.position.x,kig>1?1.12:.86,me.position.z);look.lerp(tg,Math.min(1,dt*7));D2=kg+=(Math.max(kig>1?3.9:5.4,(kig>1?1:1.1)/(f*cam.aspect))-kg)*Math.min(1,dt*5)}else{kg=D2;D2/=zz}const p=kig?.1:.5;cam.position.set(look.x,look.y+Math.sin(p)*D2,look.z+Math.cos(p)*D2);cam.lookAt(look);if(F.on)miru(mv,dt);re.render(H.scene,cam)}
// ── おくじょう ── 島の家の、屋根の上に立つ。oku＝今いる屋上（House の top に、場所を足したもの）
let oku=null;const HZ=-3.35;
const okuPush=(x,z)=>{for(let n=0;n<4;n++)for(const[a,b,r]of oku.ob){const u=x-a,v=z-HZ-b,d=Math.hypot(u,v)||.01;if(d<r){x=a+u/d*r;z=HZ+b+v/d*r}}return[Math.max(-oku.w,Math.min(oku.w,x)),Math.max(HZ-oku.d,Math.min(HZ+oku.d,z))]};
const okuAim=e=>{pick(e);if(asobi()==='k'){hook.walk();return okuDown()}const p=new T.Vector3();if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-oku.y-.12),p))return;tatsu();const s=oku.seat.find(([x,z])=>Math.hypot(p.x-x,p.z-HZ-z)<.3);if(s){iku={x:s[0],y:.2,z:HZ+s[1],r:0,k:'k'};p.set(s[0],0,HZ+s[1]+.42)}const[x,z]=okuPush(p.x,p.z);me.goal=new T.Vector3(x,0,z);hook.walk()};
const okuWalk=dt=>{const g=me.goal;if(!g)return 0;const x=me.position.x,z=me.position.z,dx=g.x-x,dz=g.z-z,d=Math.hypot(dx,dz);if(d<.07){me.goal=null;return 0}const s=Math.min(d,2*dt);let[a,b]=okuPush(x+dx/d*s,z+dz/d*s);
 // まっすぐ行けないときは、物のふちを回る
 if(Math.hypot(a-x,b-z)<s*.35){const w=oku.w0||(oku.w0=dx*(z-HZ)-dz*x>0?1:-1);[a,b]=okuPush(x-dz/d*s*w,z+dx/d*s*w);if((oku.n=(oku.n||0)+1)>90){me.goal=null;return 0}}if(Math.hypot(a-x,b-z)<s*.1){me.goal=null;return 0}me.position.x=a;me.position.z=b;turn(me,Math.atan2(a-x,b-z),dt*10);return 1};
// ── 決まった道を進む ── 階段・はしご・すべり台。L＝[x,y,z,しゅるい]（w 歩く, n 上り下り, s すべる）
let nori=null;const tatinaosu=n=>{const s=n.sit;if(s&&s.hero===hero&&hero&&s.q)ASHI.forEach((k,i)=>s.q[i]&&hone(k).quaternion.copy(s.q[i]));n.sit=null;me.rotation.x=0};
const noriOff=()=>{if(!nori)return;tatinaosu(nori);if(nori.yu)buraYame();nori=null;busy=false;shot=null;me.position.set(0,0,1.5)};
const noru=(L,sh,end)=>{tatsu();me.goal=null;toDoor=false;busy=true;shot=sh;const p=me.position;nori={L,i:0,at:[p.x,p.y,p.z],v:0,sit:null,end,o:0}};
const noruTick=dt=>{const n=nori;if(n.yu)return buraTick(dt);let left=dt,mv=1;while(left>0&&n.i<n.L.length){const g=n.L[n.i],k=g[3],a=n.at,d=[0,1,2].map(i=>g[i]-a[i]);if(k==='w')d[1]=0;const D=Math.hypot(...d);if(k==='s'&&!n.sit){n.sit={k:'k',t:1};n.v=.7;Oto.play('pyon')}if(k!=='s'&&n.sit)tatinaosu(n);
  if(k==='s')n.v=Math.min(4.2,n.v+left*(d[1]<-.02*D?3.4:-1.5));const v=k==='w'?3:k==='n'?1.45:Math.max(.8,n.v);if(D>.001&&Math.hypot(d[0],d[2])>D*.12)n.r=Math.atan2(d[0],d[2]);n.sl=D>.001?Math.atan2(-d[1],Math.hypot(d[0],d[2])):0;
  if(D<=v*left){n.at=g.slice(0,3);left-=D/v;n.i++}else{for(let i=0;i<3;i++)a[i]+=d[i]/D*v*left;left=0}n.k=k}
 const[x,y,z]=n.at;me.position.set(x,n.k==='w'?ground(x,z):y-(n.sit?.33:0),z);if(n.k==='w')n.at[1]=me.position.y;if(n.r!=null)turn(me,n.r,dt*(n.sit?14:9));if(n.sit){me.rotation.x+=(n.sl*.75-me.rotation.x)*Math.min(1,dt*10);mv=0}else if((n.o+=dt)>.26){n.o=0;if(n.k==='n')Oto.play('ashi',n.i)}
 if(n.i>=n.L.length){tatinaosu(n);nori=null;busy=false;shot=null;n.end?.()}return mv};
// ── ブランコ ── 前まで歩いて すわる。画面をおすたびに 大きくゆれる。「おりる」か、止まりそうになったら おりる
// yu＝{A:ゆれの大きさ, f:ゆれの進み, t:すわるまで, b:立っていた所, E:おりる所}
const BMAX=.78,buraYame=()=>{D.bura.nori=false;me.rotation.x=0;yawGoal=0;pals.forEach(p=>p.goal=null)};
const buraNoru=()=>{const{g}=D.bura;g.updateWorldMatrix(true,false);const f=(x,z)=>g.localToWorld(new T.Vector3(x,0,z)),e=f(0,1.02),r=g.rotation.y,n=q=>Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));let y=n(r+1)<n(r-1)?r+1:r-1;y=yaw+Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw));const c=f(0,0),sh={at:[c.x,1.02,c.z],d:8,w:1.75,p:.2};yawGoal=y;hook.walk();
 noru([...iku2(e.x,e.z),[e.x,0,e.z,'w']],sh,()=>{busy=true;shot=sh;D.bura.nori=true;nori={L:[],i:0,at:[e.x,0,e.z],v:0,sit:{k:'b',t:1},yu:{A:.2,f:0,t:0,b:[me.position.x,me.position.y,me.position.z],r0:me.rotation.y,s0:D.bura.sw.rotation.x,E:[e.x,e.z]}};Oto.play('pyon');pals.forEach((p,i)=>{const q=f((i%2?1:-1)*(1.45+(i>>1)%3*.5),.35+(i>>1)*.28);p.goal=limit(new T.Vector3(q.x,0,q.z))});hook.bura(0)})};
const buraKogu=()=>{const u=nori?.yu;if(!u)return;const m=u.A<BMAX-.02;u.A=Math.min(BMAX,u.A+.13);u.ok=now;Oto.play('ashi',1);if(m&&u.A>=BMAX-.02){party=now+1.1;hook.bura(1)}};
const buraOriru=()=>{const u=nori?.yu;if(!u)return;tatinaosu(nori);nori=null;buraYame();busy=false;shot=null;const[x,z]=u.E;me.position.set(x,ground(x,z),z);Oto.play('ton')};
const buraTick=dt=>{const u=nori.yu,{g,sw}=D.bura;u.t=Math.min(1,u.t+dt/.35);u.f+=dt*2.7;if(now-(u.ok??(u.ok=now))>3)u.A-=dt*.035;if(u.A<.07){buraOriru();return 0}
 const k=calm?1:u.t,th=(calm?.35:1)*u.A*Math.sin(u.f)*k+u.s0*(1-k);sw.rotation.x=th;g.updateWorldMatrix(true,true);const p=sw.localToWorld(v3.set(0,-1.23-.33,.05));me.position.set(u.b[0]+(p.x-u.b[0])*k,u.b[1]+(p.y-u.b[1])*k+Math.sin(k*Math.PI)*.2,u.b[2]+(p.z-u.b[2])*k);
 me.rotation.y=u.r0+Math.atan2(Math.sin(g.rotation.y-u.r0),Math.cos(g.rotation.y-u.r0))*k;me.rotation.x=th*k;nori.sit.f=Math.cos(u.f)*u.A/BMAX;return 0};
// 家にぶつからない道：まっすぐ行けなければ、家の角を回る
const mawaru=(a,b)=>{const X=hx()+.16,F=-1.42,R=-5.2,cut=(p,q)=>{for(let i=1;i<40;i++){const x=p[0]+(q[0]-p[0])*i/40,z=p[1]+(q[1]-p[1])*i/40;if(Math.abs(x)<X-.06&&z<F-.05&&z>R+.05)return 1}return 0};if(!cut(a,b))return[b];const C=[[X,F],[-X,F],[X,R],[-X,R]],len=l=>l.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-l[i][0],p[1]-l[i][1]),0);let m=null;const tr=l=>{for(let i=1;i<l.length;i++)if(cut(l[i-1],l[i]))return;const q=len(l);if(!m||q<m.q)m={q,l}};for(const c of C){tr([a,c,b]);for(const d of C)if(c!==d)tr([a,c,d,b])}return m?m.l.slice(1):[b]};
const iku2=(x,z)=>mawaru([me.position.x,me.position.z],[x,z]).map(([x,z])=>[x,0,z,'w']);
// 階段の外の立つ所。soto＝家の外に出てすぐの所
const kaiL=o=>o.L.map(([x,y,z],i)=>[x,y,z+HZ,i<2?'w':'n']),kaiSoto=()=>[-hx()-.16,HZ+W.house.top().L[0][2]];
const hako=(L,p=.3,h=1)=>{const b=new T.Box3();for(const q of L)b.expandByPoint(v3.set(q[0],q[1],q[2]));b.min.x-=p;b.max.x+=p;b.min.z-=p;b.max.z+=p;b.max.y+=h;return b},ataru=(L,p,h)=>{const q=ray.ray.intersectBox(hako(L,p,h),v3);return q?q.distanceTo(ray.ray.origin):null};
// さわった 階段・すべり台。家のかべの向こうにあるときは えらばない
const asobi=()=>{const h=ray.intersectObjects(W.house.st.filter(g=>g.visible),true)[0],o=W.house.top(),s=W.house.sube(),d9=D.all[9],d2=D.bura.g;if(h){const p=h.point,X=p.x,z=p.z-HZ;if(o){const l=o.L;if(X<l[l.length-1][0]-.27&&p.y<o.y+.8&&z<l[0][2]+.1)return'k'}if(s&&X>s.S[0][0]-.42)return's'}if(d9?.visible){const q=ray.intersectObject(d9,true)[0];if(q&&(!h||q.distance<h.distance))return'9'}if(d2.visible){d2.updateWorldMatrix(true,false);const r=ray.ray.clone().applyMatrix4(d2.matrixWorld.clone().invert()),q=r.intersectBox(new T.Box3(new T.Vector3(-.85,0,-.5),new T.Vector3(.85,1.85,.5)),v3);if(q&&(!h||q.distanceTo(r.origin)<h.distance))return'2'}return''};
const suberi=k=>{let U,Q,E;if(k==='s'){const s=W.house.sube(),f=p=>[p[0],p[1],p[2]+HZ];U=s.U.map(f);Q=s.S.map(f);E=f(s.E)}else{const g=D.all[9],f=p=>g.localToWorld(new T.Vector3(...p)).toArray();g.updateWorldMatrix(true,false);U=[[-1.6,0,0],[-1.34,.06,0],[-1.02,1.19,0],[-.72,1.2,0]].map(f);Q=[[-.42,1.27,0],[-.06,.98,0],[.3,.69,0],[.94,.18,0],[1.32,.17,0]].map(f);E=f([1.75,0,0])}
 const l=[...U,...Q],c=hako(l,0,.6).getCenter(new T.Vector3()),e=limit(new T.Vector3(E[0],0,E[2]));let y=yaw;if(k==='s')y=.55;else{const a=Math.atan2(Q[4][0]-Q[0][0],Q[4][2]-Q[0][2])+1.15,b=a-2.3,n=q=>Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));y=n(a)<n(b)?a:b;y=yaw+Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))}
 yawGoal=y;hook.walk();noru([...iku2(U[0][0],U[0][2]),[...U[0],'w'],...U.slice(1).map(p=>[...p,'n']),...Q.map(p=>[...p,'s']),[e.x,ground(e.x,e.z),e.z,'w']],{at:[c.x,Math.max(.7,c.y),c.z],d:9,w:2.3,p:.26},()=>{Oto.play('ton');yawGoal=0;party=now+.9;if(k==='9'&&!F.on)me.goal=new T.Vector3(0,0,1.5)})};
const okuTick=dt=>{let mv=0;if(suwa)suwari(dt);else{mv=F.st?arukuOku(dt):okuWalk(dt);if(!mv){oku.w0=oku.n=0;if(iku){suwa={...iku,t:0,b:[me.position.x,me.position.z]};iku=null}else turn(me,yaw,dt*5)}me.position.y=oku.y}return mv};
// 外の階段を上がって屋上へ。naka＝家の中から来た（階段の下から始める）
const okuUp=()=>{const o=W.house.top();if(!o)return false;const naka=room;tatsu();if(naka){Oto.play('door');climb=null;toKai=false;room=false;S.add(me);S.add(guest);const[x,z]=kaiSoto();me.position.set(x,0,z);look.set(x*.6,1.2,HZ)}clear();const[x,z]=kaiSoto();yawGoal=-.6;if(naka)yaw=-.6;F.h=Math.PI;F.p=0;
 noru([...iku2(x,z),...kaiL(o)],{at:[-o.w*.75,o.y*.5+.25,HZ+.1],yaw:-.6,d:9.5,w:2.2,p:.2},()=>okuTsuku(o));return true};
const okuDown=()=>{if(!oku||nori)return false;tatsu();const o=W.house.top(),[x,z]=kaiSoto();oku=null;yawGoal=-.6;noru([...kaiL(o).reverse().map(p=>[p[0],p[1],p[2],'n']),[x,0,z,'w']],{at:[-o.w*.75,o.y*.5+.25,HZ+.1],yaw:-.6,d:9.5,w:2.2,p:.2},()=>{hook.oriru();me.position.set(x,0,z);yaw=-.6;yawGoal=0;look.set(x,1.2,z)});return true};
const okuTsuku=o=>{tatsu();room=false;toDoor=toKai=false;climb=null;oku=o;busy=true;clear();S.add(me);S.add(guest);me.goal=null;hook.tsuku();if(pal2)guest.position.set(-o.w+.1,o.y,HZ+o.d-.1);yawGoal=.25;F.h=Math.PI/2;F.p=-.1;shot={at:[0,o.y+.55,HZ],d:8.4,w:o.w+.75,p:.42};pals.forEach((p,i)=>p.goal=new T.Vector3((i-5.5)*.5,0,-.7+(i%2)*.5));return true};
const okuOff=()=>{noriOff();if(!oku)return;tatsu();oku=null;busy=false;shot=null;yawGoal=0;me.goal=null;pals.forEach(p=>p.goal=null)};
const size=()=>{const w=view.clientWidth,hh=view.clientHeight;re.setSize(w,hh,false);cam.aspect=w/hh;cam.fov=F.on?(w<hh?70:56):34;cam.near=F.on?.05:.2;cam.updateProjectionMatrix()};const ro=new ResizeObserver(size);ro.observe(view);
// ── はしと つぎの島：どこを歩けるか ──
const [IX,IZ]=World.ISLE,A=new T.Vector3(-6.72,0,IZ),Z=new T.Vector3(-14.15,0,IZ),zone=(x,z)=>{for(let i=3;i<=sima;i++){const s=World.SIMA[i-1];if(Math.hypot(x-s[0],z-s[1])<13)return i}return sima<2||x>-6.9?0:x<-13.9?2:1};
// つぎの島のテーブル [島の工事の何回目から, x, z, 半径]。中に入らないよう外へ押し出す
let stage=0;const SOLID=[[17,.3,1.9,1.45]];
const push=p=>{if(zone(p.x,p.z)===2)for(const[n,x,z,r]of SOLID){if(stage<n)continue;const a=p.x-IX-x,b=p.z-IZ-z,d=Math.hypot(a,b)||.01;if(d<r){p.x=IX+x+a/d*r;p.z=IZ+z+b/d*r}}return p};
// みんなの広場のテーブルと切りかぶ：HR より中へは入らず、まわりを まわる
const HR=1.4,MARU=[World.HIRO[0],World.HIRO[1],1.4];
// 家が じゃまで まっすぐ行けないとき、マス目で まわり道をさがす。MI＝いまの道
let MI=null;const fusagi=(x,z)=>{const p=limit(v3.set(x,0,z));return Math.hypot(p.x-x,p.z-z)>.02||Math.abs(x)<hx()+.05&&z<-1.45&&z>-5.2};
const sotoMiti=g=>{if(MI?.g===g){while(MI.L.length>1&&Math.hypot(MI.L[0][0]-me.position.x,MI.L[0][1]-me.position.z)<.16)MI.L.shift();return MI.L.length>1?MI.v.set(MI.L[0][0],0,MI.L[0][1]):g}MI={g,L:[],v:new T.Vector3()};const x0=me.position.x,z0=me.position.z;const zn=zone(x0,z0);if(g.st||zn===1||zn!==zone(g.x,g.z))return g;const[CX,CZ]=zn?World.SIMA[zn-1]:[0,0];const sen=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.15);for(let i=1;i<n;i++)if(fusagi(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};if(sen([x0,z0],[g.x,g.z]))return g;
 const q=.35,X=zn?CX-6:-7,Z=zn?CZ-6:-8,w=zn?35:66,hh=w,at=i=>[X+i%w*q,Z+Math.floor(i/w)*q],chi=(x,z)=>{let b=-1,e=.8;const u=Math.round((x-X)/q),v=Math.round((z-Z)/q);for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const c=u+i,d=v+j;if(c<0||d<0||c>=w||d>=hh)continue;const p=at(c+d*w),f=Math.hypot(p[0]-x,p[1]-z);if(f<e&&!fusagi(...p)){e=f;b=c+d*w}}return b},s=chi(x0,z0),t=chi(g.x,g.z);if(s<0||t<0)return g;const from=new Int32Array(w*hh).fill(-1),Q=[s];from[s]=s;for(let k=0;k<Q.length&&from[t]<0;k++){const c=Q[k],u=c%w,v=Math.floor(c/w);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const e=u+a,f=v+b,n=e+f*w;if(e<0||f<0||e>=w||f>=hh||from[n]>=0||fusagi(...at(n)))continue;from[n]=c;Q.push(n)}}if(from[t]<0)return g;
 const l=[[g.x,g.z]];for(let c=t;c!==s;c=from[c])l.push(at(c));l.push([x0,z0]);l.reverse();for(let i=0;i<l.length-1;){let j=l.length-1;while(j>i+1&&!sen(l[i],l[j]))j--;MI.L.push(l[j]);i=j}return sotoMiti(g)};
const ieYoke=p=>{for(const[a,b,r]of MU.en()){const u=p.x-a,v=p.z-b,d=Math.hypot(u,v)||.01;if(d<r+.05){p.x=a+u/d*(r+.05);p.z=b+v/d*(r+.05)}}};
const limit=(p,z=zone(p.x,p.z))=>{if(z===0){p.clampLength(0,7+World.hiroi(Math.atan2(p.z,p.x)));const u=p.x-World.HIRO[0],v=p.z-World.HIRO[1],d=Math.hypot(u,v)||.01;if(d<HR){p.x+=u/d*(HR-d);p.z+=v/d*(HR-d)}ieYoke(p)}else if(z===1)p.z=IZ;else{const[cx,cz]=World.SIMA[z-1],x=p.x-cx,y=p.z-cz,d=Math.hypot(x,y);if(d>5.7){p.x=cx+x/d*5.7;p.z=cz+y/d*5.7}ieYoke(p);push(p)}return p};
const via=(o,g)=>{const a=zone(o.position.x,o.position.z),b=zone(g.x,g.z),far=q=>Math.hypot(o.position.x-q.x,o.position.z-q.z)>.25;if(a===b||a>2||b>2)return g;if(a===0)return far(A)?A:Z;if(a===2)return far(Z)?Z:A;return b===2?Z:A};
const simaH=(x,z)=>{for(let i=3;i<=sima;i++){const s=World.SIMA[i-1],a=x-s[0],b=z-s[1];if(Math.hypot(a,b)<14)return World.hi(a,b)}return null};
const ground=(x,z)=>{const s=simaH(x,z);if(s!==null)return s;if(x>-7.1)return W.h(x,z);const b=x>-13.7&&Math.abs(z-IZ)<.6&&sima>1?B.deck(x):-9;return Math.max(b,x<-12?World.hi(x-IX,z-IZ):W.h(x,z))};
const hx=()=>W.house.half();
// 船でしか行けない島の間は、歩かずに うつる（きのこたちは 主人公のいる島へ、おわったら自分の島へ）
const betu=(o,g)=>{const a=zone(o.position.x,o.position.z),b=zone(g.x,g.z);return a!==b&&(a>2||b>2)};
function walk(o,g,v,dt){if(betu(o,g)){o.position.set(g.x,ground(g.x,g.z),g.z);return 0}g=via(o,g);const dx=g.x-o.position.x,dz=g.z-o.position.z,d=Math.hypot(dx,dz);if(d<.06)return 0;const s=Math.min(d,v*dt);let nx=o.position.x+dx/d*s,nz=o.position.z+dz/d*s;
 for(const[a,b,HR]of[MARU,...MU.en()]){const x=o.position.x,z=o.position.z,q=Math.hypot(nx-a,nz-b),q0=Math.hypot(x-a,z-b)||.01;if(q<HR&&q<q0){const w=dx*(z-b)-dz*(x-a)>0?1:-1,u=(x-a)/q0,v=(z-b)/q0;nx=x+v*s*w;nz=z-u*s*w;const e=Math.hypot(nx-a,nz-b)||.01,R=Math.max(q0,Math.min(HR,q0+s*.5));nx=a+(nx-a)/e*R;nz=b+(nz-b)/e*R;break}}
 const X=hx();if(Math.abs(nx)<X&&nz<-1.55&&nz>-5.1){if(Math.abs(o.position.x)<X)nz=Math.max(nz,-1.55);else nx=X*Math.sign(o.position.x)}
 const stuck=Math.hypot(nx-o.position.x,nz-o.position.z)<s*.2;if(stuck){if(o===me)me.goal=null;return 0}
 o.position.x=nx;o.position.z=nz;turn(o,Math.atan2(dx,dz),dt*10);return 1}
const sotoWalk=dt=>{const g=me.goal,q=sotoMiti(g),r=walk(me,q,3,dt);if(!r&&q!==g&&me.goal===null&&MI?.g===g){MI=null}return r};
const turn=(o,a,k)=>{let r=a-o.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));o.rotation.y+=r*Math.min(1,k)};
// ── およぐ ── 水着のときだけ海へ。umi＝りくの外にいる、oyo＝足のつかない所。海の面は -.3
const SUI=-.3,oyogi={k:0,t:0,q:null,hero:null,n:0,on:false};let umi=false;
const mizugi=()=>wear.fuku===7,soko=(x,z)=>simaH(x,z)??(x<-12?Math.max(World.h(x,z),World.hi(x-IX,z-IZ)):W.h(x,z));
const riku=(x,z)=>{const p=limit(new T.Vector3(x,0,z));return Math.hypot(p.x-x,p.z-z)<.06};
// 海の広さと、よける物 [x, z, 半径]（家、とうだい、船、つぎの島の家）
const umiMade=(x,z)=>{let b=null;for(let i=0;i<Math.max(2,sima);i++){const[cx,cz]=World.SIMA[i],u=x-cx,v=z-cz,d=Math.hypot(u,v),m=i?11.5:14.5+World.hiroi(Math.atan2(z,x));if(d<=m)return[x,z];if(!b||d-m<b[0])b=[d-m,cx+u/d*m,cz+v/d*m]}return[b[1],b[2]]};
const yokeru=()=>{const l=[[0,-3.35,hx()+.45]];if(stage>10)l.push([-4.9,-11.2,2.05]);if(FU.f.visible)l.push([FU.f.position.x,FU.f.position.z,1.1]);if(D.all[6]?.visible)l.push([15.5,7.4,1.5]);for(const[n,x,z,r]of SOLID)if(stage>=n)l.push([IX+x,IZ+z,r]);return l};
const umiGoal=(x,z)=>{const dx=x-me.position.x,dz=z-me.position.z,d=Math.hypot(dx,dz),k=d>11?11/d:1;[x,z]=umiMade(me.position.x+dx*k,me.position.z+dz*k);for(const[a,b,r]of yokeru()){const u=x-a,v=z-b,q=Math.hypot(u,v)||.01;if(q<r+.1){x=a+u/q*(r+.1);z=b+v/q*(r+.1)}}return new T.Vector3(x,0,z)};
// まっすぐ進み、物に当たったら まわりをまわる
function umiWalk(dt){const g=me.goal;if(!g)return 0;const x=me.position.x,z=me.position.z,dx=g.x-x,dz=g.z-z,d=Math.hypot(dx,dz);if(d<.08){me.goal=null;return 0}const s=Math.min(d,(oyogi.on?2.7:3)*dt);let nx=x+dx/d*s,nz=z+dz/d*s;
 for(const[a,b,r]of yokeru()){const q=Math.hypot(nx-a,nz-b),q0=Math.hypot(x-a,z-b)||.01;if(q<r&&q<q0){const w=dx*(z-b)-dz*(x-a)>0?1:-1,u=(x-a)/q0,v=(z-b)/q0;nx=x+v*s*w;nz=z-u*s*w;const e=Math.hypot(nx-a,nz-b)||.01,R=Math.max(q0,Math.min(r,q0+s*.5));nx=a+(nx-a)/e*R;nz=b+(nz-b)/e*R;break}}
 me.position.x=nx;me.position.z=nz;turn(me,Math.atan2(nx-x,nz-z),dt*7);return 1}
// 水の輪
const wa=Array.from({length:7},()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=SUI+.012;m.visible=false;m.t=-9;S.add(m);return m});let waN=0,waT=0;
const wave=(k=1)=>{const m=wa[waN++%7],a=me.rotation.y,f=oyogi.k*.55;m.t=now;m.k=k;m.position.x=me.position.x+Math.sin(a)*f;m.position.z=me.position.z+Math.cos(a)*f};
const waTick=()=>wa.forEach(m=>{const k=(now-m.t)/1.5;m.visible=k>=0&&k<1;if(m.visible){m.scale.setScalar(.25+k*1.15*m.k);m.material.opacity=.5*(1-k)*(1-k)}});
// 高さとかたむき。k＝0は立ちおよぎ、1はクロール
function umiTick(dt,mv){const O=oyogi,b=soko(me.position.x,me.position.z),deep=b<-.86,want=deep&&mv?1:0;O.k+=(want-O.k)*Math.min(1,dt*4.5);const fl=-1.02+.67*O.k+(calm?0:Math.sin(now*2.1)*.025),y=deep?fl:Math.max(b,fl);me.position.y+=(y-me.position.y)*Math.min(1,dt*9);me.rotation.x=O.k*1.4;
 if(deep!==O.on){O.on=deep;if(deep){Oto.play('zabun');wave(1.6);waT=now}}if(b<SUI-.05&&!calm&&now-waT>(mv?.42:1.5)){waT=now;wave(mv?.8:1);if(mv)Oto.play('chapu',O.n++)}if(mv)O.t+=dt*(calm?2:6.2)}
const HONE=[...ASHI,'head'];
function umiPose(){const O=oyogi;if(!hero)return;const on=umi&&O.on;if(!on){if(O.q&&O.hero===hero)HONE.forEach((n,i)=>O.q[i]&&hone(n).quaternion.copy(O.q[i]));O.q=null;return}if(O.hero!==hero||!O.q){O.hero=hero;O.q=HONE.map(n=>hone(n)?.quaternion.clone())}
 const k=O.k,m=(a,b)=>a+(b-a)*k,h=hone('head');h.quaternion.copy(O.q[8]).multiply(Q1.setFromAxisAngle(A3.set(1,0,0),-1.2*k));
 for(const[s,x,f]of[['l',1,0],['r',-1,Math.PI]]){const a=O.t+f,i=now*2.6+f,kk=now*3.4+f,u=[x*m(1,.85),m(-.25+.18*Math.sin(i),Math.cos(a)),m(.45+.35*Math.cos(i),Math.sin(a))];muke('upperarm'+s,'lowerarm'+s,u);muke('lowerarm'+s,'hand'+s,[u[0]*m(1,.75),u[1]+m(.1,0),u[2]+m(.25,.18)]);
  const e=Math.sin(O.t*1.9+f);muke('upperleg'+s,'lowerleg'+s,[x*.12,-1,m(.25+.3*Math.sin(kk),.3*e)]);muke('lowerleg'+s,'foot'+s,[x*.06,-1,m(-.35+.2*Math.sin(kk),.34*e-.22)])}}
const umiOff=()=>{umi=false;oyogi.on=false;oyogi.k=0;me.rotation.x=0;umiPose()};
const look=new T.Vector3(0,.8,0),v3=new T.Vector3(),tg=new T.Vector3();let dist=19,slow=0,cnt=0;
function tick(){requestAnimationFrame(tick);const raw=clock.getDelta(),dt=Math.min(raw,.05),t=now=clock.elapsedTime,joy=t<party&&!calm;
 cnt++;if(cnt>40&&raw<.3){slow=slow*.96+raw*.04;if(slow>.03&&pr>1&&cnt%60===0){pr=Math.max(1,pr-.35);re.setPixelRatio(pr);size()}}
 {const o=F.on;mesen(dt);ztick(dt,o)}if(room){re.toneMappingExposure=.8;return tickIn(dt,t,joy)}if(F.st&&!oku&&!nori)arukuSoto();
 if(umi&&(oku||shot||!me.goal?.umi&&riku(me.position.x,me.position.z)&&soko(me.position.x,me.position.z)>-.25)){umiOff();if(shot&&!riku(me.position.x,me.position.z))me.position.set(0,0,1.5)}if(umi&&!mizugi()){umiOff();me.goal=null;me.position.set(0,0,1.5)}
 const mv=funa?funaTick(dt):nori?noruTick(dt):oku?okuTick(dt):umi?umiWalk(dt):me.goal&&sotoWalk(dt);if(toIe>=0){if(me.goal&&me.goal.ie!==toIe)toIe=-1;else if(!mv)ieTuku()}if(toFune){if(me.goal&&!me.goal.fune)toFune=false;else if(!mv){toFune=false;const[x,z]=FU.at(FU.n,-1.75);if(Math.hypot(me.position.x-x,me.position.z-z)<1)setTimeout(hook.fune)}}if(toTuri){if(me.goal&&!me.goal.turi)toTuri=false;else if(!mv){toTuri=false;const[x,z]=TU.at(-1.75);if(Math.hypot(me.position.x-x,me.position.z-z)<1)setTimeout(hook.turi)}}if(toDoor&&!mv){toDoor=false;if(Math.hypot(me.position.x,me.position.z+1.1)<.4)setTimeout(hook.door)}pal2?.mx.update(dt);if(pal2){guest.position.y=oku?oku.y:ground(guest.position.x,guest.position.z);turn(guest,shot?yaw:Math.atan2(me.position.x-guest.position.x,me.position.z-guest.position.z),dt*3)}
 if(turu)turn(me,TU.muki,dt*8);else if(!oku&&!nori&&!funa){if(!mv)turn(me,yaw+off,dt*5);if(umi)umiTick(dt,mv);else{push(me.position);if(F.on)yokeki();const y=ground(me.position.x,me.position.z);me.position.y=Math.abs(y-me.position.y)>.3?me.position.y+(y-me.position.y)*Math.min(1,dt*10):y}}waTick();dress();anim(umi&&oyogi.on?'Idle_A':joy&&!suwa?'Jump_Full_Short':mv?'Running_A':'Idle_A');hero?.mx.update(dt);if(oku||nori?.sit)pose();if(turu)turiTick(t,dt);umiPose();breeze(t,dt,mv);
 // 泳いでいる間は、浜に ならんで待つ
 pals.forEach((p,i)=>{p.visible=i<nakama||!!p.yobi;let g=p.goal;if(!g&&umi){let q=0,e=1e9;for(let i=0;i<Math.max(2,sima);i++){const s=World.SIMA[i],d=Math.hypot(me.position.x-s[0],me.position.z-s[1])-(i?7:12);if(d<e){e=d;q=i}}if(q===1&&sima<2)q=0;const[cx,cz]=World.SIMA[q],a=Math.atan2(me.position.z-cz,me.position.x-cx)+(i%6-2.5)*.105,r=(q?5.5:6.8+World.hiroi(a))-(i/6|0)*.75;g=v3.set(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r)}else if(!g){const r=(F.on?1.35:.8)+.38*Math.sqrt(i),a=i*2.4;g=v3.set(me.position.x+Math.cos(a)*r*1.15,0,me.position.z+.3+Math.sin(a)*r);limit(g)}
  const m=walk(p,g,shot?5.2:p.goal?3.5:2.8,dt);if(!m)turn(p,yaw,dt*5);const w=m&&!calm?Math.sin(t*15+p.ph):0,j=joy?Math.abs(Math.sin(t*8+p.ph)):0,hp=joy?Math.floor((t*8+p.ph)/Math.PI):null;if(hp!==null&&p.hp!=null&&hp!==p.hp&&i%3===0)Oto.play('pyon');p.hp=hp;p.position.y=ground(p.position.x,p.position.z)+j*.45;p.b.position.y=Math.abs(w)*.04;p.b.rotation.z=w*.1;p.f1.position.z=.03+w*.07;p['f-1'].position.z=.03-w*.07;
  const up=j>.05||p.log.visible;p.a1.rotation.z=up?2.6:.6;p['a-1'].rotation.z=up?-2.6:-.6;p.a1.position.y=p['a-1'].position.y=up?.27:.19;const br=calm?0:Math.sin(t*2.6+p.ph)*.022;p.b.scale.set(1-br*.5,1+br-(j>0&&j<.2?.08:0),1-br*.5)});
 [...W.house.st,...B.st,...MU.st].forEach(p=>{if(p.visible&&p.t!=null){const k=Math.min(1,(t-p.t)/.8);p.scale.setScalar(calm?1:Math.max(.01,1+2.4*(k-1)**3+1.4*(k-1)**2))}});
 sparks.forEach((m,i)=>{const k=(t-pt)/1.1;m.visible=k>=0&&k<1&&!calm;if(m.visible){const a=i*2.4,r=.35+k*1;const s=pp?1.5:1;m.position.set((pp?pp[0]:me.position.x)+Math.cos(a+k*2)*r*s,.3+(i%6)*.22*s+k*.9,(pp?pp[1]:me.position.z)+Math.sin(a+k*2)*r*s);m.scale.setScalar(1.6*(1-k));m.rotation.y=t*6}});
 UM.tick(t,me.position,calm);juuTick(dt,t);moveTick(t);niTick(dt);W.tick(t,calm);D.tick(t,calm);D.hide(slots.length>0);B.tick(t,calm);MU.tick(t,calm);SO.tick(t,calm);yoruTick(dt);funeTick(t);
 const tooi=Math.min(1,Math.max(0,(Math.hypot(me.position.x,me.position.z-1)-5)/3)),out=Math.max(tooi,Math.min(1,Math.max(0,(-me.position.x-4.5)/3))),mix=(a,b)=>a+(b-a)*out,sx=shot?shot.at[0]*.85:me.position.x*out;W.sun.target.position.x+=(sx-W.sun.target.position.x)*Math.min(1,dt*3);W.sun.position.x=W.sun.target.position.x-8;const sz=shot?Math.max(0,shot.at[2]-3):me.position.z*tooi;W.sun.target.position.z+=(sz-W.sun.target.position.z)*Math.min(1,dt*3);W.sun.position.z=W.sun.target.position.z+7.5;
 const nr=slots.length>0,ex=exp||umi,rows=slots.length?Math.max(...slots.map(s=>s[2]))+1:0,f=Math.tan(17*Math.PI/180),hw=nr?(kindNow==='row'?3.2:2.95):ex?2.5:3.5;dist+=((shot?Math.max(shot.d,shot.w/(f*cam.aspect)):Math.max(nr?(rows>2?12.6:11):ex?10:13,hw/(f*cam.aspect)))/zz-dist)*Math.min(1,dt*3);yaw+=(yawGoal-yaw)*Math.min(1,dt*7);
 if(shot)tg.set(...shot.at);else tg.set(nr?0:umi?me.position.x+Math.sin(me.rotation.y)*.6*oyogi.k:me.position.x*(ex?1:mix(.35,1)),nr?.5:umi?.55:1.25,nr?1.75:umi?me.position.z+Math.cos(me.rotation.y)*.6*oyogi.k:ex?me.position.z:mix(-1,0)+me.position.z*mix(.25,1));if(zz>1&&!nr)zyoru(umi?.55:.95);if(!shot&&look.distanceTo(tg)>16)look.copy(tg);look.lerp(tg,Math.min(1,dt*3));const pi=nr?.8:shot?shot.p:umi?.5:.34;tick.p=(tick.p??.34)+(pi-(tick.p??.34))*Math.min(1,dt*3);
 cam.position.set(look.x+Math.sin(yaw)*Math.cos(tick.p)*dist,look.y+Math.sin(tick.p)*dist,look.z+Math.cos(yaw)*Math.cos(tick.p)*dist);cam.lookAt(look);if(F.on)miru(mv,dt);
 [...$('nums').children].forEach((e,i)=>{if(slots[i]){v3.set(slots[i][0],kindNow==='row'?.15:.75,slots[i][1]-(kindNow==='friend'||kindNow==='nut'||kindNow==='log'?.2:0)).project(cam);e.style.left=(v3.x+1)*50+'%';e.style.top=(1-v3.y)*50+'%'}});
 // かげは 2回に1回だけ描き直す（写真をとるときは いつも描く）
 re.shadowMap.autoUpdate=!(cnt&1);re.render(S,cam);re.shadowMap.autoUpdate=true}

// ── よみこみと、外から使うもの ──
const files=['nature','anim'],bytes={},total=1027576,ld=new T.GLTFLoader();
const get=(n,prog)=>new Promise((ok,no)=>ld.load(n+'.glb',ok,e=>{bytes[n]=e.loaded;prog(Math.min(1,Object.values(bytes).reduce((a,b)=>a+b,0)/total))},no));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// nature.glb は数字を小さく詰めてある（道具/草木を軽くする.js）。ここで もとの数字にもどす
const hodoku=o=>o.traverse(m=>{const g=m.geometry,u=g&&g.userData;if(!u||!u.po)return;const toku=(k,n,q,o,s)=>{const a=g.attributes[k].array,f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/q*(s?s[i%n]:1)+(o?o[i%n]:0);g.setAttribute(k,new T.BufferAttribute(f,n))};toku('position',3,32767,u.po,u.ps);toku('normal',3,127);toku('uv',2,32767,u.uo,u.us);g.userData={};g.computeBoundingSphere()});
const load=async prog=>{const [na,an]=await Promise.all(files.map(f=>get(f,prog)));hodoku(na.scene);an.animations.forEach(c=>clips[c.name]=Chara.clipFix(c));rig=an.scene;W=World.make(S,re,na.scene);D=Decor.make(S,W);B=Build.make(S,W);UM=Umi.make(S,{edge:World.edge,h:W.h,shima:[IX,IZ,World.hi]});FU=Fune.make(S,W);if(typeof Turi!=='undefined')TU=Turi.make(S,W,(n,v)=>hook.turiNow(n,v));H=Heya.make(S);MU=Mura.make(S,W);SO=Soto.make(S,W);N=Niwa.make(S,W,D,()=>[...MU.en(),...SO.en()]);makePals()};
const start=()=>{dress();size();re.compile(S,cam);tick()};
const setHero=(on,fx)=>{wear=on;if(fx){puff();party=now+1.3}};
// n＝島の工事の回数、s＝行ける島の数（2つ目は はし、3つ目からは 船）
const setBuild=(n,s,fresh)=>{D.garden(n);B.st.forEach((g,i)=>{const on=i<5?s>1:n>i;if(on&&!g.visible&&fresh)g.t=now;g.visible=on});sima=s;stage=n;W.simas(s);FU.set(s);if(zone(me.position.x,me.position.z)===0&&me.position.x<-7.2)me.position.set(0,0,1.5)};
// 家：look の形にする。fresh＝新しくできた所
let ieAru=false;const aim=()=>{const f=W.house.frame();shot={at:[.2,Math.max(1.6,f.y-.15),-3.1],yaw:.38,d:Math.max(9,f.r*3.9),w:3.1,p:.2}},setHouse=(l,fresh)=>{ieAru=l.size>=0;W.house.set(l,fresh,now);if(mode==='pick')aim()};let mode='';
// 選ぶときは、家に近づいて見る
const focus=on=>{busy=on;mode=on?'pick':'';if(on){clear();yawGoal=.38;aim();me.goal=null;me.position.set(-2.3,0,.1);pals.forEach((p,i)=>p.goal=new T.Vector3(-3.9+(i%4)*.55,0,.75+Math.floor(i/4)*.5))}else{shot=null;yawGoal=0;me.goal=new T.Vector3(0,0,1.5);pals.forEach(p=>p.goal=null)}};
// それぞれの形の写真を小さくとる。さいごに back の形へもどす
function photos(list,back,part){const cv=document.createElement('canvas'),x=cv.getContext('2d'),el=re.domElement,c=cam.clone();cv.width=cv.height=220;const hid=[me,...pals,...juu.map(j=>j.o),show].filter(o=>o.visible);hid.forEach(o=>o.visible=false);
 const r=list.map(l=>{W.house.set(l);const f=W.house.frame(part),z=-3.35+(f.z||0),q=f.p||.16,d=f.r*1.27/(Math.tan(17*Math.PI/180)*Math.min(1,cam.aspect));c.position.set(f.x+Math.sin(.42)*Math.cos(q)*d,f.y+Math.sin(q)*d,z+Math.cos(.42)*Math.cos(q)*d);c.lookAt(f.x,f.y,z);c.updateMatrixWorld();re.render(S,c);const s=Math.min(el.width,el.height);x.drawImage(el,(el.width-s)/2,(el.height-s)/2,s,s,0,0,220,220);return cv.toDataURL('image/jpeg',.82)});
 hid.forEach(o=>o.visible=true);W.house.set(back);return r}
// 家の中へ・外へ。on＝mono の つけている物、z＝家の大きさ
const semai=i=>H.semai(i),setRoom=(on,z,fresh)=>{tatsu();H.set(on,z,fresh,now,kaiNow)};
// 階を かえる。上がった所・下りる所から出てくる
const goKai=(k,on,z)=>{kaiNow=k;F.h=0;F.p=-.05;setRoom(on,z);const[x,fz]=H.foot(),d=H.dim()[1];if(k)noboru(H.top(),[x,0,fz+.35],.7);else noboru(H.top(),[x,0,fz],1);if(pal2)guest.position.set(.95,0,d-.75)};
const goIn=(on,z,k=0)=>{if(umi)umiOff();if(oku)okuOff();kig=0;F.h=Math.PI;F.p=-.05;Oto.play('door');kaiNow=k;climb=null;toKai=false;setRoom(on,z);room=true;clear();toDoor=false;me.goal=null;const d=H.dim()[1];H.scene.add(me);me.position.set(0,0,d-.6);me.rotation.y=Math.PI;if(pal2){H.scene.add(guest);guest.position.set(.95,0,d-.75);guest.rotation.y=-.5}look.set(0,1.02,-.25)};
// 家具のならべかえ：その間、自分は見えなくする。終わったら入口に立つ
const arrange=on=>{if(edit&&!on)oita();tatsu();climb=null;toKai=false;edit=on;down=null;me.visible=!on;me.goal=null;H.choose('');if(!on)me.position.set(0,0,H.dim()[1]-.6)};
// ── きのこの家・住人の家を たずねる ── uchiK＝{k:だれの家, i:何番目, j:中にいる住人, p:中にいる きのこ}
const uchiJ={},uchiP=[];
const goUchi=(i,k,kg=[])=>{if(umi)umiOff();if(oku)okuOff();clear();kig=0;F.h=Math.PI;F.p=-.05;Oto.play('door');kaiNow=0;climb=null;toKai=toDoor=false;me.goal=null;tatsu();const y=H.yoso(k,kg),d=y.D;uchiK={k,i,j:null,p:[],t:now};room=true;H.scene.add(me);me.position.set(0,0,d-.75);me.rotation.y=Math.PI;if(pal2){H.scene.add(guest);guest.position.set(.75,0,d-.85);guest.rotation.y=-.5}look.set(0,1.02,-.25);
 if(y.juu){const j=uchiJ[k]||(uchiJ[k]=Juunin.make(k));j.o.scale.setScalar(1.12);j.o.position.set(y.juu[0],0,y.juu[1]);j.o.rotation.y=y.juu[2]||0;j.te=now+2.6;H.scene.add(j.o);uchiK.j=j}
 uchiPal(y.kino?kazu(kg.length):0)};
// 家具が ふえると、中にいる きのこも ふえる
const kazu=n=>n>7?3:n>3?2:n>0?1:0,uchiPal=c=>{while(uchiK.p.length>c)H.scene.remove(uchiK.p.pop());for(let n=uchiK.p.length;n<c;n++){const p=uchiP[n]||(uchiP[n]=kinoko(n));p.position.set([-.75,.3,-.9][n],0,[.95,-.75,.1][n]);p.rotation.y=0;p.goal=null;p.rest=now+1+n*1.3;H.scene.add(p);uchiK.p.push(p)}};
// きのこの家の家具を 置く・ためす（on＝false で しまう）
const uchiKagu=(i,on)=>{if(!uchiK)return;tatsu();me.goal=null;H.kagu(i,on,now)};
const uchiSawaru=()=>{const p=new T.Vector3(),hit=(o,y,r)=>{p.copy(o.position);p.y+=y;return ray.ray.distanceToPoint(p)<r},{j}=uchiK;if(j&&hit(j.o,.65,.42)){j.te=now+1.6;Oto.play('pyon');hook.juu(uchiK.k,true);return true}for(const q of uchiK.p)if(hit(q,.35,.32)){q.tobu=now;q.goal=null;q.rest=now+3;Oto.play('pyon');hook.kinoko();return true}return false};
const uchiTick=(dt,t)=>{const{j,p}=uchiK,near=o=>Math.hypot(me.position.x-o.position.x,me.position.z-o.position.z),miru=o=>Math.max(-1.1,Math.min(1.1,Math.atan2(me.position.x-o.position.x,me.position.z-o.position.z)));if(j){turn(j.o,F.on?Math.atan2(me.position.x-j.o.position.x,me.position.z-j.o.position.z):miru(j.o),dt*3);j.tick(calm?j.te>t?.4:0:t,j.te>t,0);const u=t-(uchiK.tobu??-9);j.o.position.y=u<1.1&&!calm?Math.abs(Math.sin(u*5.7))*.22:0}
 p.forEach((q,i)=>{let m=0;if(q.goal){const dx=q.goal.x-q.position.x,dz=q.goal.z-q.position.z,d=Math.hypot(dx,dz),s=Math.min(d,.9*dt),x=q.position.x+dx/(d||1)*s,z=q.position.z+dz/(d||1)*s;if(d<.06||H.hit(x,z,.12)||Math.hypot(me.position.x-x,me.position.z-z)<.5||p.some(o=>o!==q&&Math.hypot(o.position.x-x,o.position.z-z)<.5&&Math.hypot(o.position.x-x,o.position.z-z)<Math.hypot(o.position.x-q.position.x,o.position.z-q.position.z))){q.goal=null;q.rest=t+2+Math.random()*4}else{q.position.x=x;q.position.z=z;turn(q,Math.atan2(dx,dz),dt*8);m=1}}else{turn(q,near(q)<1.6?miru(q):0,dt*3);if(t>q.rest&&!calm){q.rest=t+3;for(let n=0;n<12;n++){const x=(Math.random()*2-1)*1.9,z=(Math.random()*2-1)*1.7;if(!H.hit(x,z,.3)){q.goal=new T.Vector3(x,0,z);break}}}}
  const w=m?Math.sin(t*13+i):0,k=q.tobu&&t-q.tobu<.9&&!calm?Math.abs(Math.sin((t-q.tobu)*7)):0,te=t-uchiK.t<2.6||k>0;q.position.y=k*.3;q.b.position.y=Math.abs(w)*.03;q.b.rotation.z=w*.09;q.f1.position.z=.03+w*.06;q['f-1'].position.z=.03-w*.06;q.a1.rotation.z=te&&!calm?2.3+Math.sin(t*12+i)*.4:.6;q['a-1'].rotation.z=-.6;q.a1.position.y=te?.27:.19})};
// 家を建てる所を うつす。l＝建てた順、neu＝新しくできた番目
const setMura=(l,neu=-1)=>{MU.set(l,neu,now);soL=l;SO.set(soO,l);N?.lay()};
// 家の外の かざり。o＝{家:[左,右]}。sotoMi＝その家の前を見る（''＝おわり）
const setSoto=o=>{soO=o||{};SO.set(soO,soL);N?.lay()};
const sotoMi=k=>{if(!k){shot=null;yawGoal=0;busy=false;return home()}if(!busy){noriOff();clear();tatsu()}busy=true;me.goal=null;if(k==='ie'){me.position.set(0,0,1.9);yawGoal=0;shot={at:[0,1.25,-1.6],d:11,w:3.35,p:.24};return}const i=soL.indexOf(k),v=MU.view(i),m=MU.mae(i,.3);yawGoal=MU.mieru(m[0],m[1],i,N.kabe());shot={at:[v.at[0],.8,v.at[2]],d:7.8,w:1.75,p:.24};if(Math.hypot(look.x-v.at[0],look.z-v.at[2])>16)look.set(...shot.at)};
// 花火：空を夜にして 見上げる。おわるか、とちゅうで やめると もどる
let yoru=0,hanaEnd=null;const sora=(p,d)=>{noriOff();clear();tatsu();busy=true;me.goal=null;me.position.set(0,0,1.5);yawGoal=0;off=Math.PI;shot={at:[0,4.6,-3],yaw:0,d,w:3.9,p}},soraEnd=()=>{shot=null;off=0;busy=false;yoru=0};
const hanabi=()=>new Promise(ok=>{sora(-.13,17);yoru=1;setTimeout(()=>{if(hanaEnd)SO.hanabi(now)},900);hanaEnd=()=>{hanaEnd=null;SO.yame();soraEnd();ok()};hanabi.t=now});
const setNiji=on=>SO?.niji(!!on),nijiMi=async()=>{sora(-.05,19);SO.niji(true);Oto.play('kira');await wait(1200);cheer(1.5);await wait(3300);soraEnd()};
// 夜の時間：前半で昼の光を落とし、まん中で夜の光に取りかえる（明るさが つながるように そろえてある）
let ban=false,hv=0;const chika=(a,b,k)=>{const v=a+(b-a)*k;return Math.abs(v-b)<.002?b:v},setYoru=(on,sugu)=>{ban=!!on;H?.yoru(ban);if(sugu){World.ban.value=World.yoru.value=ban?1:0}},HI=new T.Color('#ffe2b0'),TUKI=new T.Color('#a9c0ff');
const yoruTick=dt=>{const u=World.yoru,k=Math.min(1,dt*2.6),b=World.ban.value=chika(World.ban.value,ban?1:0,k),yo=b>=.5;u.value=chika(u.value,yoru||ban?1:0,k);hv=chika(hv,yoru,k);re.toneMappingExposure=(yo?.8:.8-1.08*b)*(1-(yo?.35:.7)*hv);S.environment=yo?S.userData.yoru:S.userData.hiru;W.sun.intensity=yo?.95+.75*(b*2-1):2.9;W.sun.color.copy(HI).lerp(TUKI,Math.max(0,b*2-1));W.house.akari(b);akariTick(b);S.fog.color.set('#c3e2ee').lerp(yoruC,u.value);SO.hanaTick(now,cv.clientHeight/600*re.getPixelRatio(),calm,()=>Oto.play('hyu'),()=>{Oto.play('dokan');party=now+.75});if(hanaEnd&&now-hanabi.t>2&&!SO.hana)hanaEnd()},yoruC=new T.Color('#1a2350');
// 夜、家のドアの前の地面を ほんのり照らす
const AK=[];let akK='',akM=null;const akariTick=b=>{if(!akM){if(!b)return;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,196,96,.75)');g.addColorStop(.5,'rgba(255,170,70,.28)');g.addColorStop(1,'rgba(255,150,50,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;akM=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})}
 akM.opacity=b;const K=[W.house.half?.()??'',ieAru,...soL].join();if(K!==akK){akK=K;const l=[...(ieAru?[[0,-.35]]:[]),...soL.flatMap((q,i)=>q?[MU.mae(i,1.35)]:[])];while(AK.length<l.length){const g=new T.PlaneGeometry(3.4,3.4,10,10);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,akM);m.renderOrder=1;S.add(m);AK.push(m)}
  AK.forEach((m,i)=>{m.aru=i<l.length;if(!m.aru)return;const[x,z]=l[i],p=m.geometry.attributes.position;m.position.set(x,0,z);for(let j=0;j<p.count;j++)p.setY(j,ground(x+p.getX(j),z+p.getZ(j))+.05);p.needsUpdate=true})}
 for(const m of AK)m.visible=m.aru&&b>0};
// できた家の前に 住人が出てくる
const deru=(i,k)=>{const j=juu.find(j=>j.k===k);if(!j)return;const[x,z]=MU.mae(i,1.05),[a,b]=MU.mae(i,1.75);j.iru=true;j.sora=0;j.o.position.set(x,0,z);j.o.rotation.y=Mura.BA[i][2];j.goal=new T.Vector3(a,0,b);j.te=now+6;j.rest=j.hik=now+9;pals.forEach((p,n)=>{const s=n%2?1:-1,f=1.15+(n>>2)*.45,g=1.5+((n>>1)%2)*.5,r=Mura.BA[i][2],c=Mura.BA[i];p.goal=new T.Vector3(c[0]+Math.sin(r)*g+Math.cos(r)*s*f,0,c[1]+Math.cos(r)*g-Math.sin(r)*s*f)});for(const q of juu)if(q!==j&&q.iru&&Math.hypot(q.o.position.x-a,q.o.position.z-b)<2.2){const r=Mura.BA[i][2];q.goal=new T.Vector3(a+Math.cos(r)*2.6,0,b-Math.sin(r)*2.6);q.rest=now+9}puff2(x,z)};
const goOut=()=>{const yi=uchiK;if(yi){uchiK=null;if(yi.j)H.scene.remove(yi.j.o);yi.p.forEach(p=>H.scene.remove(p));}okuOff();kig=0;off=0;F.h=0;F.p=-.05;Oto.play('door');tatsu();room=false;toDoor=toKai=false;climb=null;S.add(me);S.add(guest);me.goal=null;me.position.set(0,0,-.9);if(pal2)guest.position.set(1.35,0,.2);yaw=yawGoal=0;look.set(0,1.25,-1);if(yi){const[x,z]=MU.mae(yi.i,1.6);me.position.set(x,0,z);me.rotation.y=0;if(pal2)guest.position.set(x+.8,0,z+.3);look.set(x,1.25,z);yaw=yawGoal=MU.mieru(x,z,yi.i,N.kabe());F.lat=true;pals.forEach((p,i)=>p.position.set(x+(i%4-1.5)*.5,0,z+.9+(i>>2)*.45))}};
// 家具の写真
function shots(k,ids){const R=new T.Scene(),c=new T.PerspectiveCamera(24,1,.1,30),l=new T.DirectionalLight('#fff4e0',2.2),el=re.domElement,cv=document.createElement('canvas'),x=cv.getContext('2d'),pr0=re.getPixelRatio();cv.width=cv.height=180;R.environment=S.userData.hiru;re.toneMappingExposure=.8;R.background=new T.Color('#e6f0fc');l.position.set(-2,4,4);R.add(l,new T.HemisphereLight('#fff','#dfd0c0',.6));re.setPixelRatio(1);re.setSize(180,180,false);
 const r=ids.map(i=>{const g=Heya.item(k,i,{w:1.1});R.add(g);const b=new T.Box3().setFromObject(g),o=b.getBoundingSphere(new T.Sphere()),q=k==='rug'?1.1:k==='deco'&&(i===4||i===5)?.05:.42,a=k==='deco'&&(i===4||i===5)?0:.5,d=Math.max(.3,o.radius)*4.9*(k==='bed'?.86:.9);c.position.set(o.center.x+Math.sin(a)*Math.cos(q)*d,o.center.y+Math.sin(q)*d,o.center.z+Math.cos(a)*Math.cos(q)*d);c.lookAt(o.center);re.render(R,c);x.drawImage(el,0,0,180,180);R.remove(g);g.traverse(m=>{if(m.isMesh)m.geometry.dispose()});return cv.toDataURL('image/webp',.85)});re.setPixelRatio(pr0);size();return r}
// 工事を選ぶときの 家の写真
const fotoG={};const foto=K=>fotoG[K]||(fotoG[K]=(()=>{const[k,iro]=K.split(':');const R=new T.Scene(),c=new T.PerspectiveCamera(24,1,.1,30),l=new T.DirectionalLight('#fff4e0',2.4),el=re.domElement,cv=document.createElement('canvas'),pr0=re.getPixelRatio();cv.width=cv.height=220;R.environment=S.userData.hiru;re.toneMappingExposure=.8;R.background=new T.Color(k==='oNe2'?'#3a3168':'#d8eefb');l.position.set(-3,5,5);R.add(l,new T.HemisphereLight('#fff','#dfd0c0',.6));let g;const ok=/^o([A-Z][a-z]?)(\d)$/.exec(k);if(ok){g=new T.Group();Okuri[ok[1]][ok[2]]((q,x,z,r,b,L,ato,o={})=>{q.position.set(0,0,0);o.sw?.(true);o.tick?.(1);g.add(q)})}else if(k[0]==='g'){g=new T.Group();Uchi.KAG[+k.slice(1)]((q,x,z,r=0,b,L,ato,o={})=>{q.position.set(x,0,z);q.rotation.y=r;o.sw?.(true);g.add(q)},Uchi.KIND['k'+(iro||0)].kino)}else if(k[0]==='z')g=SO.hitotu(+k[1]);else g=MU.hitotu(k);R.add(g);if(ok){const b=new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()),w=ok[2]==='2',e=w?.06:.32,a=w?.18:.45,d=b.radius*4.75;c.position.set(b.center.x+Math.sin(a)*Math.cos(e)*d,b.center.y+Math.sin(e)*d,b.center.z+Math.cos(a)*Math.cos(e)*d);c.lookAt(b.center)}else if(k[0]==='g'||k[0]==='k'){const b=new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()),q=k[0]==='g',e=k==='g0'?1.1:k==='g5'||k==='g8'?.1:.38,a=q?{g4:-.45,g5:-1.2,g6:1.5,g1:.6}[k]||.3:.3,d=b.radius*(k==='g8'?3.1:q?4.6:4.5);c.position.set(b.center.x+Math.sin(a)*Math.cos(e)*d,b.center.y+Math.sin(e)*d,b.center.z+Math.cos(a)*Math.cos(e)*d);c.lookAt(b.center)}else if(k[0]==='z'){const b=new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()),d=b.radius*4.5;c.position.set(b.center.x+d*.32,b.center.y+d*.24,b.center.z+d*.9);c.lookAt(b.center)}else{c.position.set(2.4,2.5,7.4);c.lookAt(0,1.1,0)}re.setPixelRatio(1);re.setSize(220,220,false);re.render(R,c);cv.getContext('2d').drawImage(el,0,0,220,220);re.setPixelRatio(pr0);size();return cv.toDataURL('image/webp',.86)})());
// キャラを近くで見る
const near=on=>{noriOff();busy=on;yawGoal=0;me.goal=null;if(on){clear();me.position.set(0,0,1.5);shot={at:[0,.86,1.5],d:5.6,w:1.1,p:.1};pals.forEach((p,i)=>p.goal=new T.Vector3((i%2?1:-1)*(1.7+(i>>1)%3*.6),0,.2-Math.floor(i/6)*.7))}else{off=0;shot=null;pals.forEach(p=>p.goal=null)}};
// うしろ姿を見せる
// 顔と髪を 大きく見る
const kao=on=>{if(kig)kig=on?2:1;else if(shot)shot=on?{at:[0,1.12,1.5],d:3.9,w:1,p:.06}:{at:[0,.86,1.5],d:5.6,w:1.1,p:.1}};
const behind=on=>{off=on?2.6:0};
// 家の中で きがえる：入口の前に立って、近くで見る
const nearIn=on=>{if(!room)return;tatsu();climb=null;toKai=toDoor=false;off=0;kig=on?1:0;me.goal=null;down=null;me.position.set(0,0,H.dim()[1]-.75)};
// 選ぶ前：女の子と男の子が ならんで待つ
const pair=()=>{sei='g';wear={};setGuest({sei:'b',on:{}});near(true);me.position.x=-.62;guest.position.set(.62,0,1.5)};
// きのこの仲間の数。まだ来ていない子は見せない（問題のヒントで数えるときだけ yobi で手つだいに来る）
let nakama=2;const setNakama=(n,neu)=>{if(neu)for(let i=nakama;i<n;i++)pals[i]?.position.set(-4.6,0,4.2);nakama=n};
const home=()=>{okuOff();busy=false;shot=null;yawGoal=0;me.goal=null;me.position.set(0,0,1.5);pals.forEach(p=>p.goal=null)};
// たんけん：カメラが近くでついてくる
const explore=on=>{exp=on};
const cheer=s=>{party=now+s};
// 仲間が丸太をはこぶ。build があれば着いた所で工事が進む
// ── 船 ── 船か のりばを さわると、のりばまで歩いて、行き先を選ぶ（ui.js）
// ── つり ── turu＝つりをしている間 {hero,q 腕のもとの向き}。さおは TU（turi.js）が持つ
let toTuri=false;const turiIku=()=>{if(!TU||busy||zoneN()>1||me.position.x<-6.9)return false;const[x,z]=TU.at(-1.75);toDoor=toFune=false;if(umi)umiOff();me.goal=new T.Vector3(x,0,z);me.goal.turi=true;toTuri=true;hook.walk();return true},
turiSawaru=()=>{const d=TU?.sawaru(ray.ray)??null;if(d===null||zone(me.position.x,me.position.z)!==0)return false;const u=MU.sawaru(ray.ray),h=ray.intersectObjects(W.house.st.filter(g=>g.visible),true)[0];if(u&&u[1]<d||h&&h.distance<d)return false;return turiIku()};
const UDE=['upperarml','upperarmr','lowerarml','lowerarmr'];
const turiSet=on=>{if(on){noriOff();clear();const[x,y,z]=TU.tatu,[a,b]=TU.at(-1);yawGoal=1.12;const[c,d]=TU.at(2.75),yoko=cv.clientWidth>cv.clientHeight*1.2,sh={at:[c,yoko?.08:.75,d],d:8.6,w:2.15,p:.27};noru([[a,0,b,'w'],[x,y,z,'n']],sh,()=>{busy=true;shot=sh;turu={hero:null};me.position.set(x,y,z);TU.hajime(me);hook.turiNow('hajime')});return}
 if(turu){if(turu.hero===hero&&hero)UDE.forEach((n,i)=>turu.q[i]&&hone(n).quaternion.copy(turu.q[i]));turu=null;TU.yame();const[x,z]=TU.at(-1.75);me.position.set(x,ground(x,z),z)}else noriOff();busy=false;shot=null;yawGoal=0;me.goal=null};
const turiTick=(t,dt)=>{if(turu.hero!==hero){turu.hero=hero;turu.q=UDE.map(n=>hone(n)?.quaternion.clone())}me.position.set(...TU.tatu);const u=TU.st==='age'||TU.st==='mise'?.35:TU.st==='hiki'?-.2:-.45;for(const[s,x]of[['l',1],['r',-1]]){muke('upperarm'+s,'lowerarm'+s,[x*.12,u-.25,.75]);muke('lowerarm'+s,'hand'+s,[-x*.42,.12,1])}TU.tick(t,dt,calm,cam)};
let toFune=false;const funeIku=()=>{const[x,z]=FU.at(FU.n,-1.75);toDoor=false;if(umi)umiOff();me.goal=new T.Vector3(x,0,z);me.goal.fune=true;toFune=true;hook.walk()},funeSawaru=()=>{const d=FU.sawaru(ray.ray);if(d===null)return false;const u=MU.sawaru(ray.ray),h=ray.intersectObjects(W.house.st.filter(g=>g.visible),true)[0];if(u&&u[1]<d||h&&h.distance<d)return false;funeIku();return true};
const zoneN=()=>Math.max(1,zone(me.position.x,me.position.z)),funeTick=t=>{if(!funa&&FU.n!==zoneN()&&zoneN()<=sima)FU.oku(zoneN());FU.tick(t,calm);W.kusa.forEach((g,i)=>{const[x,z]=World.SIMA[i];g.visible=(i<2||sima>i)&&Math.hypot(look.x-x,look.z-z)<27})};
// 乗っている間：r＝のりばからの きょり
const funaTick=dt=>{const n=funa;n.k=Math.min(1,n.k+dt/n.s);const e=n.ki?1-(1-n.k)**2:n.k**2,r=n.ki?11.5-8.75*e:2.75+8.75*e;FU.oku(n.n,Math.max(2.81,r),n.ki);const p=FU.f.position;me.position.set(p.x,p.y+.12,p.z);me.rotation.y=FU.f.rotation.y;me.goal=null;if(shot)shot.at=[p.x,.9,p.z];return 0};
const kiri=on=>{const e=$('kiri');e.classList.toggle('on',on)};
const fune=async to=>{const from=zoneN();if(from===to||to>sima)return;noriOff();tatsu();busy=true;toFune=false;me.goal=null;Oto.play('chapu',0);yawGoal=.25;const p=FU.f.position;shot={at:[p.x,.9,p.z],d:10,w:2.4,p:.24};funa={n:from,k:0,s:2.4,ki:false};await wait(1900);kiri(true);await wait(600);funa={n:to,k:0,s:2.4,ki:true};funaTick(0);look.set(...shot.at);cam.position.set(look.x,4,look.z+10);if(pal2)guest.position.set(...FU.at(to,-2.4)).setY(0);kiri(false);for(let i=0;i<4;i++)Oto.play('chapu',i,.4+i*.45);await wait(2500);funa=null;const[x,z]=FU.at(to,-1.75);FU.oku(to);me.position.set(x,ground(x,z),z);if(pal2){const[a,b]=FU.at(to,-2.4);guest.position.set(a+.9,ground(a,b),b)}Oto.play('ton');shot=null;yawGoal=0;busy=false;party=now+1};
const TUapi={aru:()=>!!TU,iku:()=>turiIku(),set:on=>turiSet(on),nageru:()=>TU.nageru(),osu:b=>TU?.osu(b),tugi:()=>TU.tugi(),osiru:()=>!!TU?.osiru,hk:()=>TU?.hk,st:()=>TU?.st};
// 新しい島を 見せる
const miseru=async n=>{noriOff();clear();const[x,z]=World.SIMA[n-1];busy=true;yawGoal=.15;shot={at:[x,.8,z],d:18,w:6.6,p:.36};cheer(1.5);await wait(4200);shot=null;yawGoal=0;busy=false};
async function carry(build,n=0,ie=-1,ato=null){noriOff();const v=ie<0?B.view(n):MU.view(ie);busy=true;clear();yawGoal=0;me.goal=new T.Vector3(1.6,0,.8);cheer(1.2);await wait(1300);if(v){shot=v;yawGoal=v.yaw}for(let i=0;i<6;i++)Oto.play('ki',i,i*.12);const ms=v?v.ms:2700;for(let i=0;i<(ms-1300)/170;i++)setTimeout(()=>Oto.play('ashi',i),900+i*170);pals.forEach((p,i)=>{p.log.visible=true;const a=.25+i/11*2.65;p.goal=v?new T.Vector3(v.go[0]+(i%4-1.5)*.5*(v.go[2]||1),0,v.go[1]+(Math.floor(i/4)-1)*.45):new T.Vector3(Math.cos(a)*2.85,0,-3.1+Math.sin(a)*2.5)});await wait(ms);pals.forEach(p=>p.log.visible=false);Oto.play('don');if(v)for(let i=0;i<4;i++)Oto.play('ton',i,.3+i*.17);if(build)build();cheer(1.5);await wait(ato?2200:v?3200:1700);if(ato)await ato();pals.forEach(p=>p.goal=null);if(v){shot=null;yawGoal=0}busy=false}
return{setYoru,turi:TUapi,semai,setSoto,sotoMi,hanabi,hanabiYame:()=>hanaEnd?.(),setNiji,nijiMi,fune,funeIku,miseru,sima:()=>zoneN(),setMura,goUchi,deru,ieFoto:l=>foto(l),uchiKagu,uchiPal:n=>uchiK&&uchiPal(kazu(n)),uchiYorokobu:()=>{if(uchiK?.j){uchiK.j.te=now+3.5;uchiK.tobu=now;Oto.play('pyon')}},setNakama,kusumi:()=>juu.find(j=>j.k==='Ag')?.kumo||0,migaku:()=>{const j=juu.find(j=>j.k==='Ag');if(!j)return 0;const k=j.kumo;j.kumo=0;return k},okuDown,suberu:()=>!!W.house.sube()||!!D.all[9]?.visible,bura:()=>D.bura.g.visible,buraOriru,setJuu,negau,nearIn,seki,zoom,stick:(x,y)=>{F.sx=x;F.sy=y},setNiwa:o=>N.set(o),niwaru,niSpin:()=>N.spin(),niSel:()=>N.sel(),niPos:()=>N.pos(),niYaw:()=>{yawGoal+=Math.PI/2},setSei,puff:()=>{puff();party=now+1.3},info:()=>re.info.render,hook,load,start,setHero,setBuild,setHouse,setGuest,setRoom,goKai,kaidan:ikuKai,arrange,spin:()=>H.spin(),canSpin:()=>H.canSpin(),placed:()=>H.pos(),goIn,goOut,okuUp,shots,behind,kao,home,pair,photos,focus,near,setDecor:l=>D.set(l),groups,change,count,clear,cheer,explore,carry,wait};
})();
