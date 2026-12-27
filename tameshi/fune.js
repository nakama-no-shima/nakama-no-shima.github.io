// 船のりばと船：3つ目の島に行けるようになると出る。船は1つで、主人公のいる島に とまっている
// NORI＝島ごとの のりば（まんなかから見た向き a、波うちぎわ r）。番号は 島の番号（1＝自分の島）
const Fune={NORI:{1:[2.5,9.05],2:[1.95,7],3:[.95,7],4:[2.15,7]},
make(S,W){
const {mesh,rb,SIMA}=World,PI=Math.PI,std=(c,o={})=>World.std(c,{roughness:.75,...o}),put=(g,geo,m,p=[0,0,0],r)=>{const o=mesh(g,geo,m,...p);if(r)o.rotation.set(...r);return o},cy=(a,b,c,n=14)=>new T.CylinderGeometry(a,b,c,n);
// n番の島の のりば。r＝波うちぎわからの きょり（−は島の中）
const at=(n,r)=>{const[a,R]=Fune.NORI[n],[x,z]=SIMA[n-1];return[x+Math.cos(a)*(R+r),z+Math.sin(a)*(R+r)]},muki=n=>Math.PI/2-Fune.NORI[n][0];
const pier={},ita=[std('#b98350'),std('#c99863'),std('#a8743f')];
const saki=n=>{const g=new T.Group(),[x,z]=at(n,0);g.position.set(x,0,z);g.rotation.y=muki(n);for(let i=0;i<11;i++)put(g,rb(1,.06,.22,.015),ita[i%3],[0,.06,-.75+i*.25]);for(const s of[-1,1])for(const q of[-.4,.7,1.75])put(g,cy(.06,.07,1.3),W.wood,[s*.5,-.25,q]);
 // かんばん：船の絵
 put(g,cy(.045,.05,1.15),W.wood,[-.95,.45,-.7]);put(g,rb(.62,.44,.06,.03),std('#fffaf0'),[-.95,1.05,-.7]);put(g,rb(.36,.08,.02,.008),std('#a8743f'),[-.95,.95,-.66]);const s=new T.Shape();s.moveTo(0,0);s.lineTo(.17,0);s.lineTo(0,.2);put(g,new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),std('#e2664f'),[-.97,1.01,-.67]);World.bake(g);S.add(g);return g};
// 船：前は +z
const f=new T.Group();f.visible=false;S.add(f);{const s=new T.Shape();s.moveTo(-1.15,.42);s.quadraticCurveTo(-.95,-.16,0,-.18);s.quadraticCurveTo(.95,-.16,1.35,.5);s.lineTo(1.2,.5);s.quadraticCurveTo(.8,.02,0,0);s.quadraticCurveTo(-.8,.02,-1,.42);const h=new T.Shape(s.getPoints(14)),b=new T.Group();b.rotation.y=-PI/2;f.add(b);
 // 横の板2まいと 底。中に立てるように あけてある
 const soto=new T.Shape();soto.moveTo(-1.15,.46);soto.quadraticCurveTo(-.95,-.16,0,-.18);soto.quadraticCurveTo(.95,-.16,1.4,.56);soto.quadraticCurveTo(.2,.3,-1.15,.46);for(const q of[-1,1]){const o=put(b,new T.ExtrudeGeometry(soto,{depth:.07,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),W.wood,[0,0,q*.42-.035]);o.rotation.x=q*-.1}
 put(b,new T.ExtrudeGeometry(h,{depth:.84,bevelEnabled:false}),ita[1],[0,0,-.42]);put(b,rb(2.2,.05,.06,.02),std('#e2664f'),[.05,.44,.46]);put(b,rb(2.2,.05,.06,.02),std('#e2664f'),[.05,.44,-.46]);
 put(b,cy(.035,.045,2),W.wood,[.55,1.1,0]);const ho=new T.Shape();ho.moveTo(0,0);ho.lineTo(-1.05,.08);ho.quadraticCurveTo(-.62,.75,0,1.4);const w=put(b,new T.ExtrudeGeometry(ho,{depth:.02,bevelEnabled:false}),std('#fff6e2',{side:T.DoubleSide}),[.5,.72,0]);w.rotation.y=.12;const kk=put(b,new T.ShapeGeometry(new T.Shape().absarc(0,0,.2,0,PI*2)),std('#f28aa5',{side:T.DoubleSide}),[.24,1.18,.045]);kk.rotation.y=.12;const h2=new T.Shape();h2.moveTo(0,0);h2.lineTo(.3,.1);h2.lineTo(0,.2);put(b,new T.ExtrudeGeometry(h2,{depth:.015,bevelEnabled:false}),std('#efb13a'),[.56,1.92,0]);World.bake(f)}
let n=1,sima=1;
// r＝のりばの先からの きょり、ki＝もどる向き
const oku=(i,r=2.75,ki=false)=>{n=i;const[x,z]=at(i,r);f.position.x=x;f.position.z=z;f.rotation.y=r>2.8?muki(i)+(ki?PI:0):muki(i)+PI/2};
oku(1);
const bx=new T.Box3(),v=new T.Vector3();
return{at,muki,f,oku,get n(){return n},set(k){sima=k;f.visible=k>2;for(let i=1;i<=4;i++){const on=k>2&&i<=k;if(on&&!pier[i])pier[i]=saki(i);if(pier[i])pier[i].visible=on}if(n>k)oku(1)},
 // さわったか（船か のりば）
 sawaru(ray){if(!f.visible)return null;const[x,z]=at(n,1.4);bx.min.set(x-1.6,-.4,z-1.6);bx.max.set(x+1.6,1.5,z+1.6);const p=ray.intersectBox(bx,v);return p?p.distanceTo(ray.origin):null},
 tick(t,calm){if(!f.visible)return;f.position.y=-.2+(calm?0:Math.sin(t*1.5)*.035);f.rotation.z=calm?0:Math.sin(t*1.1)*.03}}}};
