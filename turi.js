// つりば：さんばし・さお・うき。つれるのは ことわざカード（中身は kotowaza.js、画面は ui.js）
// st＝yame していない／hima なげる前／nage なげている／mati かげが よってくる・つんつん／kita くいついた／hiki 引っぱり合い／niga にげていく／age つり上げ中／mise つれた物を 見せている
const Turi={BA:[2.13,11],make(S,W,on){
const {mesh,rb}=World,PI=Math.PI,[A,R]=Turi.BA,dx=Math.cos(A),dz=Math.sin(A),std=(c,o={})=>World.std(c,{roughness:.75,...o}),put=(g,geo,m,p=[0,0,0],r)=>{const o=mesh(g,geo,m,...p);if(r)o.rotation.set(...r);return o},cy=(a,b,c,n=14)=>new T.CylinderGeometry(a,b,c,n);
const at=r=>[dx*(R+r),dz*(R+r)],muki=PI/2-A,SUI=-.3;
// ── さんばしと かんばん ──
const g=new T.Group(),[gx,gz]=at(0);g.position.set(gx,0,gz);g.rotation.y=muki;S.add(g);
const ita=[std('#c99863'),std('#b98350'),std('#d6a973')],wood=std('#8a5a30');
for(let i=0;i<13;i++)put(g,rb(1.5,.07,.23,.015),ita[i%3],[0,.08,-1.35+i*.25]);for(const s of[-1,1])for(const q of[-.6,.6,1.6])put(g,cy(.075,.085,1.4),wood,[s*.76,-.25,q]);
for(const s of[-1,1])put(g,new T.SphereGeometry(.095,12,8),std('#e2664f'),[s*.76,.46,1.6]);
// かんばん：カードの絵と うき
{const k=new T.Group();k.position.set(1.15,0,-1.2);k.rotation.y=-muki-.12;g.add(k);put(k,cy(.05,.055,1.3),wood,[0,.55,0]);put(k,rb(.86,.66,.07,.04),std('#fffaf0'),[0,1.3,.02]);const c=put(k,rb(.32,.44,.03,.03),std('#ffcf5c'),[-.16,1.3,.07],[0,0,.12]);put(k,rb(.22,.2,.02,.02),std('#fff'),[-.17,1.36,.09],[0,0,.12]);
 for(const[c,z]of[['#e8483a',0],['#fff',PI]])put(k,new T.CylinderGeometry(.13,.13,.03,24,1,false,PI/2,PI),std(c),[.2,1.27,.07],[PI/2,z?PI:0,0].map((v,i)=>i===0?PI/2:i===1?z:0));put(k,rb(.03,.14,.02,.008),std('#efb13a'),[.2,1.46,.07])}
World.bake(g);
// バケツ
{const b=new T.Group();b.position.set(-.5,.12,.55);g.add(b);put(b,new T.CylinderGeometry(.17,.13,.26,18,1,true),std('#5aa6dd',{side:T.DoubleSide}),[0,.13,0]);put(b,cy(.15,.15,.02,18),std('#9bd6f2',{roughness:.2}),[0,.2,0]);World.bake(b)}
// ── さお・糸・うき・びっくり ──
const NAGA=1.75,sao=new T.Group();put(sao,cy(.012,.03,NAGA,8),std('#c98a45'),[0,NAGA/2,0]);put(sao,cy(.036,.036,.34,10),std('#3d4f7a'),[0,.1,0]);put(sao,cy(.05,.05,.06,12),std('#e2664f'),[0,.3,.04],[0,0,PI/2]);sao.visible=false;
const ito=mesh(S,new T.CylinderGeometry(.007,.007,1,5),new T.MeshBasicMaterial({color:'#fff'}));ito.castShadow=false;
const uki=new T.Group();S.add(uki);put(uki,new T.SphereGeometry(.13,18,12,0,PI*2,0,PI/2),std('#e8483a',{roughness:.35}));put(uki,new T.SphereGeometry(.13,18,12,0,PI*2,PI/2,PI/2),std('#fff',{roughness:.35}));put(uki,cy(.018,.018,.2,8),std('#ffcf5c'),[0,.2,0]);
const wa=[0,1,2].map(()=>{const m=mesh(S,new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.castShadow=false;m.renderOrder=3;m.k=1;return m});
const bik=new T.Group();S.add(bik);{const m=new T.MeshBasicMaterial({color:'#ffd21f',toneMapped:false}),f=new T.MeshBasicMaterial({color:'#c23b1e',toneMapped:false});for(const[q,e,z]of[[m,0,.02],[f,.045,-.01]]){const a=mesh(bik,cy(.12+e,.055+e,.46+e*2,16),q,0,.42,z);const b=mesh(bik,new T.SphereGeometry(.085+e,14,10),q,0,.04,z);a.castShadow=b.castShadow=false;a.scale.z=b.scale.z=.1}}
// つり上げるカード（うらがわ）
const kado=new T.Group();S.add(kado);{const m=std('#f0b429',{roughness:.3});put(kado,rb(.42,.56,.03,.04),m);for(const s of[-1,1]){put(kado,rb(.36,.5,.01,.03),std('#23479f'),[0,0,s*.017]);put(kado,new T.TorusGeometry(.09,.02,8,24),std('#ffcf5c'),[0,0,s*.024])}}
// つれた物：0カード 1えさ 2ながぐつ 3あきかん 4ペットボトル
const esa=new T.Group(),naga=new T.Group(),kan=new T.Group(),pet=new T.Group(),MONO=[kado,esa,naga,kan,pet];for(const m of MONO.slice(1))S.add(m);
{const w=std('#b9793f'),o=std('#c23a1c',{roughness:.5});put(esa,cy(.24,.2,.2,20),w,[0,-.05,0]);for(const y of[-.11,.03])put(esa,new T.TorusGeometry(.232+y*.12,.018,8,24),std('#7d4f28'),[0,y,0],[PI/2,0,0]);for(const[x,z]of[[-.1,.04],[.1,.05],[0,-.1],[.01,.1]])put(esa,new T.SphereGeometry(.085,14,10),o,[x,.09,z]);put(esa,new T.SphereGeometry(.085,14,10),o,[0,.17,.02])}
{const b=std('#3f7d5c',{roughness:.4}),s=std('#d9c9a0');put(naga,cy(.13,.12,.4,20),b,[0,.1,0]);put(naga,cy(.145,.145,.06,20),s,[0,.3,0]);put(naga,cy(.115,.115,.065,20),std('#1f3f30'),[0,.302,0]);const a=put(naga,new T.SphereGeometry(.13,18,12),b,[.13,-.13,0]);a.scale.set(1.45,.75,.95);put(naga,rb(.44,.05,.26,.02),std('#26352e'),[.1,-.225,0])}
{const m=std('#d8dee4',{metalness:.55,roughness:.3});put(kan,cy(.15,.15,.4,24),std('#e0483c',{roughness:.35}));put(kan,cy(.152,.152,.09,24),std('#fff'),[0,.02,0]);for(const s of[-1,1])put(kan,cy(s>0?.125:.15,s>0?.15:.12,.04,24),m,[0,s*.22,0]);put(kan,cy(.045,.045,.012,14),std('#59636c'),[.05,.243,0]);put(kan,rb(.1,.012,.05,.005),m,[-.04,.25,0])}
{const m=std('#a9dcee',{transparent:true,opacity:.62,roughness:.12});put(pet,cy(.13,.13,.34,20),m,[0,-.06,0]);put(pet,cy(.05,.13,.12,20),m,[0,.17,0]);put(pet,cy(.05,.05,.05,16),m,[0,.25,0]);put(pet,cy(.058,.058,.055,16),std('#2f6fd0'),[0,.295,0]);put(pet,cy(.133,.133,.13,20),std('#4aa85a'),[0,-.03,0])}
// 水の中の かげ（小・中・大）
const kg=new T.Group();S.add(kg);const KH=new T.Color('#12324f'),KY=new T.Color('#a5ecff'),kgm=new T.MeshBasicMaterial({color:'#12324f',transparent:true,opacity:0,depthWrite:false});{const s=new T.Shape();s.moveTo(.5,0);s.bezierCurveTo(.36,.24,-.06,.24,-.34,.045);s.lineTo(-.58,.2);s.quadraticCurveTo(-.47,0,-.58,-.2);s.lineTo(-.34,-.045);s.bezierCurveTo(-.06,-.24,.36,-.24,.5,0);const m=mesh(kg,new T.ShapeGeometry(s,16),kgm);m.rotation.x=-PI/2;m.castShadow=m.receiveShadow=false;m.renderOrder=2}// 海の面（すきとおる）より あとに かく
const OKI=[.62,1.05,1.75];let ks=1,yori=1,ky=1,hk=null,osu=false,mn=0,modo='',kr=0,kq=0;
const basho=(r,q)=>[dx*(R+r)-dz*q,dz*(R+r)+dx*q],kagePos=(r,q,muku)=>{const[x,z]=basho(r,q);kr=r;kq=q;kg.visible=true;kg.position.set(x,SUI+.012,z);kg.rotation.y=muku;kg.scale.setScalar(OKI[ks])},OKU=Math.atan2(-dz,dx);// OKU＝沖を むく
let fxa=0,fza=0,st='yame',k=0,ma=0,pi=[],me=null,sw=.95,ag=0;const v=new T.Vector3(),u=new T.Vector3(),saki=new T.Vector3(),UY=new T.Vector3(0,1,0),[fx,fz]=at(4),hx=dx*(R+1.35),hz=dz*(R+1.35);
const kakusu=()=>{ito.visible=uki.visible=bik.visible=kg.visible=false;MONO.forEach(m=>m.visible=false);wa.forEach(m=>{m.visible=false;m.k=1})};kakusu();
const nami=o=>{const m=wa.reduce((a,b)=>b.k>a.k?b:a);m.k=0;m.o=o;m.position.set(uki.position.x,SUI+.02,uki.position.z)};
// かげが よってくる長さ yori と、くいつく前の「つんつん」pi（大きいほど 多い）
const matu=()=>{ks=on('kage')??1;st='mati';k=0;kgm.opacity=0;kgm.color.copy(KH).lerp(KY,World.ban.value);ky=Math.random()<.5?-1:1;yori=1.5+Math.random()*.8;pi=[];let x=yori;for(let n=[0,0,1][ks]+Math.floor(Math.random()*(ks?3:2));n>0;n--)pi.push(x+=.55+Math.random()*.6);ma=x+.6+Math.random()*.9;on('mieta',ks)};
// にげる。m＝わけ（haya はやい／oso おそい／kire 糸が切れた／tooi 遠くへ 行った）
const nigeru=m=>{st='niga';k=0;modo=m;osu=false;bik.visible=false;uki.d=0;nami(1);Oto.play('chapu',0);on('nige',m)};
const box=new T.Box3().setFromObject(g).expandByScalar(.25),hit=new T.Vector3();
return{at,muki,g,tatu:[hx,.12,hz],get st(){return st},
// 画面を さわった所が つりばか
sawaru(ray){const p=g.visible&&ray.intersectBox(box,hit);return p?p.distanceTo(ray.origin):null},
hajime(m){me=m;me.add(sao);sao.position.set(-.1,.62,.36);sao.visible=true;st='hima';osu=false;kakusu()},
yame(){st='yame';sao.visible=false;me?.remove(sao);me=null;kakusu()},
nageru(){if(st!=='hima')return false;st='nage';k=0;return true},
// おす・はなす。まだの時に おすと にげる。くいついた時なら 引っぱり合いへ
osu(b){osu=b;if(!b)return;if(st==='mati')nigeru('haya');else if(st==='kita'){st='hiki';k=0;hk=Turi.hajime(ks);bik.visible=false;Oto.play('zabun');nami(1.2);on('hiki')}},get osiru(){return osu},get hk(){return hk},
// 見せおわって、つぎへ
tugi(){if(st==='mise'){st='hima';kakusu()}},
tick(t,dt,calm,cam){if(st==='yame')return;k+=dt;
 // さおの かたむき（0＝まっすぐ上、大きいほど前へ たおれる）
 let to=.95;if(st==='nage')to=k<.28?-.55:1.15;else if(st==='kita')to=1.12+(calm?0:Math.sin(t*34)*.035);else if(st==='hiki')to=(osu?.62:1.02)+(hk.ab?.22+(calm?0:Math.sin(t*38)*.04):0);else if(st==='age'||st==='mise')to=.05;sw+=(to-sw)*Math.min(1,dt*(st==='nage'?14:9));sao.rotation.set(sw,0,.06);sao.updateWorldMatrix(true,false);sao.localToWorld(saki.set(0,NAGA,0));
 const dy=calm?0:Math.sin(t*2.2)*.025;uki.rotation.set(0,0,calm?0:Math.sin(t*1.7)*.12);
 if(st==='hima'){uki.visible=ito.visible=true;uki.position.set(saki.x,saki.y-.55+dy*.5,saki.z)}
 else if(st==='nage'){const q=Math.max(0,Math.min(1,(k-.3)/.55));if(q>0){if(!ag){ag=1;v.copy(uki.position);Oto.play('pyon')}uki.position.set(v.x+(fx-v.x)*q,v.y+(SUI-v.y)*q+Math.sin(q*PI)*1.1,v.z+(fz-v.z)*q)}else uki.position.set(saki.x,saki.y-.5,saki.z);if(q===1){ag=0;Oto.play('chapu',0);nami(.9);matu();on('tuku')}}
 else if(st==='mati'){let y=dy;const q=Math.min(1,k/yori),e=1-(1-q)**2,tk=Math.max(0,1-(k-(uki.tk??-9))/.35);kgm.opacity=.5*Math.min(1,k/.5);kagePos(7-2.45*e-tk*.16+(k>ma-.25?-(k-ma+.25):0),ky*(1.9*(1-e)+(calm?0:Math.sin(t*1.6)*.07*e)),OKU+PI+ky*.85*(1-q)+(calm?0:Math.sin(t*6)*.12));
  if(pi.length&&k>pi[0]){pi.shift();uki.tk=k;nami(.45);Oto.play('chapu',1);uki.d=.12;on('tun')}uki.d=Math.max(0,(uki.d||0)-dt*.45);uki.position.set(fx,SUI+.03+y-uki.d,fz);if(k>ma){st='kita';k=0;uki.tk=-9;nami(1.2);nami(.7);Oto.play('chapu',0);on('kita')}}
 else if(st==='kita'){kagePos(4.15,0,OKU+PI+(calm?0:Math.sin(t*20)*.2));uki.position.set(fx,SUI-.13+(calm?0:Math.sin(t*22)*.035),fz);if(Math.floor(k/.4)!==Math.floor((k-dt)/.4))nami(.9);bik.visible=true;bik.position.set(fx,SUI+.55+(calm?0:Math.abs(Math.sin(t*7))*.12),fz);bik.quaternion.copy(cam.quaternion);bik.scale.setScalar(1.5*Math.min(1,k/.12));if(k>Turi.KAGE[ks].mado)nigeru('oso')}
 else if(st==='hiki'){const a=hk.ab,r=Turi.hiki(hk,dt,osu),s=Math.min(1,dt*7);if(a!==hk.ab)on('kawaru');
  kagePos(kr+(2.15+hk.d*3.4-kr)*s,kq+((hk.ab&&!calm?Math.sin(t*7)*.75:Math.sin(t*1.8)*.12)-kq)*s,OKU+(calm?0:Math.sin(t*(hk.ab?16:7))*(hk.ab?.5:.18)));uki.position.set(kg.position.x-dx*.3,SUI-.05,kg.position.z-dz*.3);
  if(hk.ab&&Math.floor(k/.28)!==Math.floor((k-dt)/.28)){nami(.6+ks*.35);Oto.play('chapu',Math.floor(k/.28)%2)}on('ugoku');
  if(r==='tore'){mn=on('ageru')??0;v.copy(uki.position);fxa=v.x;fza=v.z;st='age';k=0;osu=false;kg.visible=false;Oto.play('zabun');nami(1.3);nami(.8)}else if(r)nigeru(r)}
 else if(st==='niga'){kgm.opacity=.5*Math.max(0,1-k/.85);kagePos(kr+dt*(2+k*5),kq+ky*dt*1.2,OKU-ky*.4);const kr_=modo==='kire'||modo==='tooi';uki.visible=!kr_;if(!kr_)uki.position.set(fx,SUI+.03+dy,fz);if(k>1.5){if(kr_){st='hima';kakusu();on('modoru')}else{matu()}}}
 else if(st==='mise'){const kado=MONO[mn];kado.position.set(hx+dx*.75,1.75+dy*1.5,hz+dz*.75);kado.rotation.set(.18,calm?-.5:t*.9,0)}
 else if(st==='age'){const kado=MONO[mn],fx=fxa,fz=fza,q=Math.min(1,k/.85),e=1-(1-q)**2;uki.visible=false;kado.visible=true;kado.position.set(fx+(hx+dx*.75-fx)*e,SUI+(1.75-SUI)*e+Math.sin(q*PI)*1.1,fz+(hz+dz*.75-fz)*e);kado.quaternion.copy(cam.quaternion);if(!calm)kado.rotateY(q*PI*4);kado.scale.setScalar(.6+(mn?.95:.75)*e);if(k>1.25){if(mn)st='mise';else{st='hima';kado.visible=false;uki.visible=true}on('tore')}}
 // 糸：さおの先から うき（つり上げ中は カード）まで
 {const ue=st==='age'||st==='mise',o=ue?MONO[mn]:uki;u.copy(o.position);u.y+=ue?(mn?.42:.3):st==='hiki'?.05:.28;ito.visible=!(st==='niga'&&modo!=='haya'&&modo!=='oso');v.d=saki.distanceTo(u);ito.position.copy(saki).add(u).multiplyScalar(.5);ito.scale.set(1,Math.max(.01,v.d),1);ito.quaternion.setFromUnitVectors(UY,u.sub(saki).normalize())}
 wa.forEach(m=>{if(m.k>=1)return m.visible=false;m.k=Math.min(1,m.k+dt/1.1);m.visible=!calm||m.k<.5;m.scale.setScalar(.12+m.k*m.o);m.material.opacity=.75*(1-m.k)})}}}};
// ── 引っぱり合い ── d＝のこりの きょり（0で つれる、1で にげられる）、h＝糸の はり（1で 切れる）、ab＝あばれている
// おすと 近づくが、あばれている時に おすと 糸が はる。はなすと 糸は ゆるむが、少しずつ 遠ざかる
// mado＝くいついてから 引くまでの 秒。v＝引く速さ、sz・ar＝おとなしい・あばれる 秒数、tc・ta＝その時の 糸の はり方
Turi.KAGE=[{mado:1.7,d:.5,v:.34,sz:[.9,1.5],ar:[.7,1.2],tc:.1,ta:.95,m:.06},{mado:1.35,d:.58,v:.27,sz:[1,1.8],ar:[.8,1.3],tc:.12,ta:.98,m:.07},{mado:1.1,d:.64,v:.23,sz:[.9,1.9],ar:[.9,1.5],tc:.14,ta:1.12,m:.08}];
Turi.hajime=(k,ran=Math.random)=>{const p=Turi.KAGE[k];return{p,ran,d:p.d,h:0,ab:0,t:p.sz[0]+(p.sz[1]-p.sz[0])*ran()}};
Turi.hiki=(o,dt,osu)=>{const p=o.p;if((o.t-=dt)<=0){o.ab=o.ab?0:1;const[a,b]=o.ab?p.ar:p.sz;o.t=a+(b-a)*o.ran()}
 if(osu){o.h+=(o.ab?p.ta:p.tc)*dt;if(!o.ab)o.d-=p.v*dt}else{o.h=Math.max(0,o.h-1.3*dt);o.d+=p.m*(o.ab?.6:1)*dt}
 return o.h>=1?'kire':o.d<=0?'tore':o.d>=1?'tooi':''};
if(typeof module!=='undefined')module.exports=Turi;
