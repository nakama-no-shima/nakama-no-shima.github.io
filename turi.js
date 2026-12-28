// つりば：さんばし・さお・うき。つれるのは ことわざカード（中身は kotowaza.js、画面は ui.js）
// st＝yame していない／hima なげる前／nage なげている／mati まっている／kita かかった／age つり上げ中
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
const wa=[0,1,2].map(()=>{const m=mesh(S,new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.castShadow=false;m.k=1;return m});
const bik=new T.Group();S.add(bik);{const m=new T.MeshBasicMaterial({color:'#ffd21f',toneMapped:false}),f=new T.MeshBasicMaterial({color:'#c23b1e',toneMapped:false});for(const[q,e,z]of[[m,0,.02],[f,.045,-.01]]){const a=mesh(bik,cy(.12+e,.055+e,.46+e*2,16),q,0,.42,z);const b=mesh(bik,new T.SphereGeometry(.085+e,14,10),q,0,.04,z);a.castShadow=b.castShadow=false;a.scale.z=b.scale.z=.1}}
// つり上げるカード（うらがわ）
const kado=new T.Group();S.add(kado);{const m=std('#f0b429',{roughness:.3});put(kado,rb(.42,.56,.03,.04),m);for(const s of[-1,1]){put(kado,rb(.36,.5,.01,.03),std('#23479f'),[0,0,s*.017]);put(kado,new T.TorusGeometry(.09,.02,8,24),std('#ffcf5c'),[0,0,s*.024])}}
let st='yame',k=0,ma=0,pi=[],me=null,sw=.95,ag=0;const v=new T.Vector3(),u=new T.Vector3(),saki=new T.Vector3(),UY=new T.Vector3(0,1,0),[fx,fz]=at(4),hx=dx*(R+1.35),hz=dz*(R+1.35);
const kakusu=()=>{ito.visible=uki.visible=bik.visible=kado.visible=false;wa.forEach(m=>{m.visible=false;m.k=1})};kakusu();
const nami=o=>{const m=wa.reduce((a,b)=>b.k>a.k?b:a);m.k=0;m.o=o;m.position.set(fx,SUI+.02,fz)};
// まつ長さ と、とちゅうの「つんつん」
const matu=()=>{st='mati';k=0;ma=1.6+Math.random()*2.6;pi=ma>2.4?[ma*.4,ma*.4+.5]:[]};
const box=new T.Box3().setFromObject(g).expandByScalar(.25),hit=new T.Vector3();
return{at,muki,g,tatu:[hx,.12,hz],get st(){return st},
// 画面を さわった所が つりばか
sawaru(ray){const p=g.visible&&ray.intersectBox(box,hit);return p?p.distanceTo(ray.origin):null},
hajime(m){me=m;me.add(sao);sao.position.set(-.1,.62,.36);sao.visible=true;st='hima';kakusu()},
yame(){st='yame';sao.visible=false;me?.remove(sao);me=null;kakusu()},
nageru(){if(st!=='hima')return false;st='nage';k=0;return true},
// 引く：まだなら false、かかっていれば つり上げる
hiku(){if(st!=='kita')return false;st='age';k=0;bik.visible=false;Oto.play('zabun');nami(1.3);nami(.8);return true},
tick(t,dt,calm,cam){if(st==='yame')return;k+=dt;
 // さおの かたむき（0＝まっすぐ上、大きいほど前へ たおれる）
 let to=.95;if(st==='nage')to=k<.28?-.55:1.15;else if(st==='kita')to=1.12+(calm?0:Math.sin(t*34)*.035);else if(st==='age')to=.05;sw+=(to-sw)*Math.min(1,dt*(st==='nage'?14:9));sao.rotation.set(sw,0,.06);sao.updateWorldMatrix(true,false);sao.localToWorld(saki.set(0,NAGA,0));
 const dy=calm?0:Math.sin(t*2.2)*.025;uki.rotation.set(0,0,calm?0:Math.sin(t*1.7)*.12);
 if(st==='hima'){uki.visible=ito.visible=true;uki.position.set(saki.x,saki.y-.55+dy*.5,saki.z)}
 else if(st==='nage'){const q=Math.max(0,Math.min(1,(k-.3)/.55));if(q>0){if(!ag){ag=1;v.copy(uki.position);Oto.play('pyon')}uki.position.set(v.x+(fx-v.x)*q,v.y+(SUI-v.y)*q+Math.sin(q*PI)*1.1,v.z+(fz-v.z)*q)}else uki.position.set(saki.x,saki.y-.5,saki.z);if(q===1){ag=0;Oto.play('chapu',0);nami(.9);matu();on('tuku')}}
 else if(st==='mati'){let y=dy;if(pi.length&&k>pi[0]){pi.shift();nami(.45);Oto.play('chapu',1);uki.d=.12}uki.d=Math.max(0,(uki.d||0)-dt*.45);uki.position.set(fx,SUI+.03+y-uki.d,fz);if(k>ma){st='kita';k=0;nami(1.2);nami(.7);Oto.play('chapu',0);on('kita')}}
 else if(st==='kita'){uki.position.set(fx,SUI-.13+(calm?0:Math.sin(t*22)*.035),fz);if(Math.floor(k/.4)!==Math.floor((k-dt)/.4))nami(.9);bik.visible=true;bik.position.set(fx,SUI+.55+(calm?0:Math.abs(Math.sin(t*7))*.12),fz);bik.quaternion.copy(cam.quaternion);bik.scale.setScalar(1.5*Math.min(1,k/.12));if(k>2.2){bik.visible=false;matu();on('nige')}}
 else if(st==='age'){const q=Math.min(1,k/.85),e=1-(1-q)**2;uki.visible=false;kado.visible=true;kado.position.set(fx+(hx+dx*.75-fx)*e,SUI+(1.75-SUI)*e+Math.sin(q*PI)*1.1,fz+(hz+dz*.75-fz)*e);kado.quaternion.copy(cam.quaternion);if(!calm)kado.rotateY(q*PI*4);kado.scale.setScalar(.6+.75*e);if(k>1.25){st='hima';kado.visible=false;uki.visible=true;on('tore')}}
 // 糸：さおの先から うき（つり上げ中は カード）まで
 {const o=st==='age'?kado:uki;u.copy(o.position);u.y+=st==='age'?.3:.28;ito.visible=true;v.d=saki.distanceTo(u);ito.position.copy(saki).add(u).multiplyScalar(.5);ito.scale.set(1,Math.max(.01,v.d),1);ito.quaternion.setFromUnitVectors(UY,u.sub(saki).normalize())}
 wa.forEach(m=>{if(m.k>=1)return m.visible=false;m.k=Math.min(1,m.k+dt/1.1);m.visible=!calm||m.k<.5;m.scale.setScalar(.12+m.k*m.o);m.material.opacity=.75*(1-m.k)})}}}};
