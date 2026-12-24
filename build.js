// 9回目からの工事：はし・ツリーハウス・とうだい・つぎの島。それぞれ5回で完成（st[0]が9回目）
const Build={make(S,W){
const {mesh,rb,scatter,h,hi,ISLE}=World,memo={},std=(c,o={})=>memo[c+Object.entries(o)]||(memo[c+Object.entries(o)]=World.std(c,o)),PI=Math.PI,wood=W.wood,dark=W.dark,bark=W.mats.Bark_NormalTree,cy=(a,b,c,n=16)=>new T.CylinderGeometry(a,b,c,n),st=[],spin=[];
const white=std('#fbf4e4'),red=std('#cf4f3a',{roughness:.5}),blue=std('#3f86ad',{roughness:.5}),yel=std('#efb13a',{roughness:.45}),stone=std('#a8a196',{roughness:.92}),rope=std('#d8bd86',{roughness:.95}),glow=new T.MeshBasicMaterial({color:'#ffe9a0'}),metal=std('#5b6670',{metalness:.5,roughness:.4});
const at=(x,y,z,p=S)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const step=(x,y,z,p)=>{const g=at(x,y,z,p);g.visible=false;st.push(g);return g};
const put=(g,geo,m,p,r)=>{const o=mesh(g,geo,m,...p);if(r)o.rotation.set(...r);return o};
const line=(g,a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=mesh(g,cy(r,r,A.distanceTo(B),8),m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o};
const FL=['#e2664f','#f2c13c','#5cb4e6','#78c25a','#ef8fb2'].map(c=>std(c,{side:T.DoubleSide}));
// 三角の旗を a から b へ、たるませてつるす
const flags=(g,a,b,n,sag=.25)=>{const P=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*PI)*sag,a[2]+(b[2]-a[2])*k],ry=-Math.atan2(b[2]-a[2],b[0]-a[0]),tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-.09,0,0,.09,0,0,0,-.2,0],3));tri.computeVertexNormals();for(let i=0;i<n;i++){line(g,P(i/n),P((i+1)/n),.009,rope);const f=mesh(g,tri,FL[i%5],...P((i+.5)/n));f.rotation.y=ry}};
const lamp=(g,x,y,z)=>{put(g,cy(.055,.055,.12,10),glow,[x,y,z]).castShadow=false;put(g,new T.ConeGeometry(.085,.07,10),metal,[x,y+.095,z]);put(g,cy(.06,.06,.02,10),metal,[x,y-.07,z])};

// ── はし：西の海べから つぎの島へ ──
const X0=-7.1,LEN=6.6,ZZ=ISLE[1],deck=x=>{const u=Math.min(1,Math.max(0,(X0-x)/LEN));return .1+.62*Math.sin(PI*u)},CX=X0-LEN/2;
{const five=[0,1,2,3,4].map(()=>step(CX,0,ZZ)),dx=u=>LEN/2-u*LEN,dy=u=>deck(X0-u*LEN);
 for(let i=0;i<7;i++){const u=i/6,g=five[i<4?0:1];for(const s of[-1,1])put(g,cy(.085,.1,dy(u)+1.5,12),bark,[dx(u),(dy(u)-1.5)/2-.02,s*.52]);put(g,cy(.06,.06,1.2,10),wood,[dx(u),dy(u)-.12,0],[PI/2,0,0])}
 for(let i=0;i<24;i++)for(const s of[-1,1])line(five[1],[dx(i/24),dy(i/24)-.07,s*.42],[dx((i+1)/24),dy((i+1)/24)-.07,s*.42],.045,dark);
 const pl=Array.from({length:30},(_,i)=>{const u=(i+.5)/30,sl=Math.cos(PI*u)*.62*PI/LEN;return{p:[dx(u),dy(u)-.02,((i*7)%5-2)*.012],r:[0,0,-Math.atan(sl)],c:['#c08a56','#b17d4b','#c99863'][i%3]}}),pm=std('#fff',{roughness:.85,normalMap:wood.normalMap,normalScale:new T.Vector2(.4,.4)});
 scatter(five[2],rb(.2,.05,1.16,.012),pm,pl.slice(0,15));scatter(five[3],rb(.2,.05,1.16,.012),pm,pl.slice(15));
 for(const s of[-1,1]){for(let i=0;i<7;i++){const u=i/6;put(five[4],cy(.05,.055,.72,10),wood,[dx(u),dy(u)+.34,s*.56]);if(i%2===0)lamp(five[4],dx(u),dy(u)+.79,s*.56)}
  for(let i=0;i<24;i++)for(const y of[.36,.62])line(five[4],[dx(i/24),dy(i/24)+y,s*.56],[dx((i+1)/24),dy((i+1)/24)+y,s*.56],.022,rope)}}

// ── ツリーハウス：右おくの大きな木 ──
{const X=4.6,Z0=-1.75,Y=1.55,f=()=>step(X,h(X,Z0),Z0),a=f(),b=f(),c=f(),d=f(),e=f();
 [[-.95,-.85],[.95,-.85],[-.95,.85],[.95,.85]].forEach(([x,z])=>{put(a,cy(.075,.09,Y+.2,12),bark,[x,Y/2-.1,z]);line(a,[x,Y-.65,z],[x*.45,Y-.06,z],.045,wood)});
 for(let i=0;i<11;i++)put(a,rb(.195,.07,2.05,.015),i%2?wood:std('#b98554',{normalMap:wood.normalMap}),[-1.02+i*.204,Y,0]);[-.85,.85].forEach(z=>put(a,rb(2.15,.12,.12,.02),dark,[0,Y-.09,z]));
 for(const s of[-1,1])line(b,[-.62+s*.2,0,1.62],[-.62+s*.2,Y+.45,.98],.035,wood);for(let i=0;i<7;i++){const k=(i+.6)/7.6;put(b,cy(.025,.025,.42,8),wood,[-.62,(Y+.3)*k,1.62-.6*k],[0,0,PI/2])}
 [[-1,-.95],[-1,0],[-1,.95],[-.2,.95],[.4,.95],[1,.95],[1,0]].forEach(([x,z])=>put(b,cy(.035,.035,.5,8),wood,[x,Y+.27,z]));[[[-1,-.95],[-1,.95]],[[-.2,.95],[1,.95]],[[1,.95],[1,-.4]]].forEach(([p,q])=>[.28,.5].forEach(y=>line(b,[p[0],Y+y,p[1]],[q[0],Y+y,q[1]],.024,rope)));
 put(c,rb(1.35,.95,1.05,.03),white,[.18,Y+.5,-.35]);[[-.5,.18],[.86,.18],[-.5,-.88],[.86,-.88]].forEach(([x,z])=>put(c,rb(.1,1,.1,.02),dark,[x,Y+.52,z]));put(c,rb(1.45,.08,.08,.02),dark,[.18,Y+.98,.19]);put(c,rb(.36,.68,.05,.02),blue,[-.12,Y+.38,.2]);put(c,new T.SphereGeometry(.025,8,8),yel,[.01,Y+.38,.24]);put(c,cy(.17,.17,.05,24),dark,[.52,Y+.58,.19],[PI/2,0,0]);put(c,cy(.13,.13,.06,24),glow,[.52,Y+.58,.195],[PI/2,0,0]).castShadow=false;
 for(const s of[-1,1])for(let r=0;r<5;r++)put(d,rb(1.75,.045,.26,.015),r%2?std('#4f9a5a',{roughness:.7}):std('#3f8450',{roughness:.7}),[.18,Y+1.5-r*.115,-.35+s*(.07+r*.17)],[s*.6,0,0]);put(d,cy(.05,.05,1.8,10),wood,[.18,Y+1.55,-.35],[0,0,PI/2]);for(const s of[-1,1]){const t=new T.Shape();t.moveTo(-.55,0);t.lineTo(.55,0);t.lineTo(0,.5);const o=put(d,new T.ShapeGeometry(t),std('#fbf4e4',{side:T.DoubleSide}),[.18+s*.66,Y+.97,-.35],[0,PI/2,0])}
 flags(e,[-1,Y+.95,.95],[1,Y+.95,.95],8,.16);[-1,1].forEach(x=>put(e,cy(.03,.03,.6,8),wood,[x,Y+.75,.95]));lamp(e,-.36,Y+.8,.3);lamp(e,1,Y+1.12,.95);lamp(e,-1,Y+1.12,.95);
 const bk=at(1.25,0,.75,e);bk.userData.move=1;put(bk,cy(.013,.013,1.35,6),rope,[0,.95,0]);put(bk,cy(.13,.1,.2,14),wood,[0,.2,0]);line(e,[1,Y+.02,.75],[1.32,Y+.1,.75],.03,wood);spin.push(t=>bk.position.y=.25+Math.sin(t*.8)*.12)}

// ── とうだい：北西の海の岩の上 ──
{const X=-4.9,Z0=-11.2,f=()=>step(X,-.3,Z0),a=f(),b=f(),c=f(),d=f(),e=f(),rk=W.parts('Rock_Medium_1');
 [[0,.9,.75,0],[1.25,.4,.5,1],[-1.2,.5,.52,2],[.3,1.35,.5,3],[-.4,-1.1,.55,4]].forEach(([x,z,s,r])=>rk.forEach(o=>{const m=mesh(a,o.geometry,o.material,x,-.35,z);m.scale.setScalar(s);m.rotation.y=r}));put(a,cy(1.25,1.5,.75,28),stone,[0,.38,0]);put(a,cy(1.32,1.32,.1,28),white,[0,.8,0]);
 const R=y=>.95-y*.085,seg=(g,y,H,m)=>put(g,cy(R(y+H),R(y),H,32),m,[0,.85+y+H/2,0]);
 seg(b,0,1.1,white);seg(b,1.1,1.1,red);put(b,rb(.46,.8,.12,.03),wood,[0,1.25,.93]);put(b,cy(.24,.24,.12,20),wood,[0,1.65,.93],[PI/2,0,0]);put(b,cy(.13,.13,.08,18),glow,[0,2.5,.79],[PI/2,0,0]);
 seg(c,2.2,1.1,white);seg(c,3.3,1.1,red);put(c,cy(.12,.12,.08,18),glow,[0,4.1,.65],[PI/2,0,0]);
 put(d,cy(.86,.7,.16,32),white,[0,5.32,0]);for(let i=0;i<14;i++)put(d,cy(.018,.018,.34,6),metal,[Math.cos(i*.449)*.8,5.56,Math.sin(i*.449)*.8]);[.15,.33].forEach(y=>put(d,new T.TorusGeometry(.8,.018,6,40),metal,[0,5.4+y,0],[PI/2,0,0]));
 const gl=put(d,cy(.42,.42,.75,20),new T.MeshStandardMaterial({color:'#cfeaf5',transparent:true,opacity:.38,roughness:.05}),[0,5.77,0]);gl.castShadow=false;for(let i=0;i<6;i++)put(d,cy(.022,.022,.75,6),metal,[Math.cos(i*1.047)*.42,5.77,Math.sin(i*1.047)*.42]);put(d,new T.SphereGeometry(.52,28,12,0,PI*2,0,PI/2),red,[0,6.13,0]);put(d,new T.SphereGeometry(.07,12,10),yel,[0,6.7,0]);
 put(e,new T.SphereGeometry(.2,18,14),glow,[0,5.77,0]).castShadow=false;const bm=at(0,5.77,0,e);bm.userData.move=1;const tm=new T.MeshBasicMaterial({color:'#fff0b0',transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});for(const s of[-1,1]){const o=put(bm,new T.CylinderGeometry(.75,.12,5.5,20,1,true),tm,[s*2.9,0,0],[0,0,-s*PI/2]);o.castShadow=o.receiveShadow=false;o.renderOrder=3}spin.push(t=>bm.rotation.y=t*.7)}

// ── つぎの島：きのこの仲間の村 ──
{const I=at(ISLE[0],0,ISLE[1]),f=(x,z)=>step(x,hi(x,z),z,I),tr=(n,x,z,s,c,r)=>{const g=W.tree(n,0,0,s,c,r,I);g.position.set(x,hi(x,z)-.03,z)};
 tr('CommonTree_5',-2.6,-2.6,.46,'#7fa52a',1);tr('Pine_1',.4,-3.7,.42,'#3f7a35',2);tr('CommonTree_1',2.7,-2.6,.38,'#8fae2c',3);
 const flower=(g,x,z,s,k=0)=>W.parts(k%2?'Flower_3_Group':'Flower_4_Group').forEach(o=>{const m=mesh(g,o.geometry,o.material,x,0,z);m.scale.setScalar(s);m.rotation.y=k*1.7});
 {const g=f(3.15,0);for(const s of[-1,1]){put(g,cy(.06,.07,1.5,10),wood,[0,.75,s*.8]);flower(g,0,s*1.05,.3,s+1);flower(g,-.3,s*.95,.24,s+2)}const cs=['#ef8fb2','#fbf4e4','#f2c13c','#e2664f'];for(let i=0;i<=22;i++){const a=i/22*PI;put(g,new T.SphereGeometry(.095,12,8),std(cs[i%4],{roughness:.7}),[((i*5)%3-1)*.05,1.5+Math.sin(a)*.8,Math.cos(a)*.8]);if(i%2)put(g,new T.SphereGeometry(.1,10,8),std('#5f9a3a'),[((i*7)%3-1)*.08,1.46+Math.sin(a)*.74,Math.cos(a)*.75])}}
 const V=p=>p.map(a=>new T.Vector2(...a)),stem=new T.LatheGeometry(V([[0,0],[.62,0],[.66,.12],[.6,.55],[.55,1],[.5,1.25]]),36),cap=new T.LatheGeometry(V([[.45,1.15],[.85,1.08],[1.12,1.1],[1.2,1.22],[1.12,1.5],[.86,1.85],[.45,2.08],[0,2.15]]),40);
 const house=(p,x,z,s,c,ry)=>{const g=at(x,0,z,p);g.scale.setScalar(s);g.rotation.y=ry;put(g,stem,std('#f6e4c4',{roughness:.75}),[0,0,0]);put(g,cap,std(c,{roughness:.4}),[0,0,0]);put(g,cy(1.08,.5,.06,36),std('#f3dcb4'),[0,1.12,0]);[[0,2.12,0,.17],[.6,1.86,.35,.15],[-.55,1.88,.4,.14],[.1,1.6,1.03,.17],[1,1.5,-.15,.14],[-1.03,1.45,0,.15],[-.6,1.45,.9,.12],[.75,1.42,.78,.13]].forEach(([a,b,d,r])=>{const o=put(g,new T.SphereGeometry(r,16,10),white,[a,b,d]);o.scale.set(1,1,.32);o.lookAt(o.getWorldPosition(new T.Vector3()).multiplyScalar(2).sub(g.localToWorld(new T.Vector3(0,1.05,0))))});
  put(g,rb(.4,.66,.08,.03),wood,[0,.33,.63]);put(g,cy(.2,.2,.08,20),wood,[0,.66,.63],[PI/2,0,0]);put(g,new T.SphereGeometry(.03,8,8),yel,[.12,.36,.69]);for(const k of[-1,1]){const w=at(0,.72,0,g);w.rotation.y=k*.75;put(w,cy(.12,.12,.05,18),dark,[0,0,.6],[PI/2,0,0]);put(w,cy(.09,.09,.06,18),glow,[0,0,.605],[PI/2,0,0])}put(g,cy(.09,.1,.4,12),stone,[.55,2.0,-.35]);return g};
 {const g=f(-.9,-1.9);house(g,0,0,1,'#d9482f',.25);flower(g,.9,.6,.25,1);flower(g,-.85,.6,.25,2)}
 {const g=f(-2.4,.2);house(g,-.25,-.3,.78,'#2f7fc4',.75);const k=house(g,2.95,-1.75,.72,'#efa51f',-.35);flower(g,.6,.3,.22,3)}
 {const g=f(.1,1.7);put(g,cy(.75,.75,.07,36),wood,[0,.5,0]);put(g,cy(.1,.16,.5,14),bark,[0,.25,0]);put(g,cy(.6,.6,.012,36),std('#fff3df'),[0,.543,0]);for(let i=0;i<6;i++){const a=i*1.047;put(g,cy(.17,.17,.3,16),bark,[Math.cos(a)*1.15,.15,Math.sin(a)*1.15]);put(g,cy(.155,.155,.02,16),std('#e2b880'),[Math.cos(a)*1.15,.31,Math.sin(a)*1.15]);if(i%2)put(g,cy(.11,.08,.03,18),white,[Math.cos(a)*.42,.565,Math.sin(a)*.42])}put(g,cy(.2,.22,.16,24),std('#f6d9a8'),[0,.63,0]);put(g,cy(.21,.21,.05,24),white,[0,.72,0]);for(let i=0;i<6;i++)put(g,new T.SphereGeometry(.04,10,8),std('#d8303a',{roughness:.3}),[Math.cos(i*1.047)*.14,.77,Math.sin(i*1.047)*.14]);
  [[-1.5,-.6],[1.5,-.6]].forEach(([x,z])=>{put(g,cy(.04,.05,1.9,10),wood,[x,.95,z]);lamp(g,x,1.96,z)});flags(g,[-1.5,1.8,-.6],[1.5,1.8,-.6],11,.3)}
 {const g=f(-.6,-4.6),cs=['#e8604c','#f2974a','#f5d24a','#6fc06a','#4fa9e2','#8a6fd0'];cs.forEach((c,i)=>{const o=put(g,new T.TorusGeometry(5.4-i*.24,.125,8,72,PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.72,depthWrite:false}),[0,-.5,0]);o.castShadow=o.receiveShadow=false;o.renderOrder=3});for(const s of[-1,1])for(let i=0;i<4;i++){const o=put(g,new T.SphereGeometry(.5+(i%2)*.18,16,12),std('#ffffff',{roughness:1,transparent:true,opacity:.92}),[s*(4.3+i*.42),-.1+(i%3)*.16,.1+(i%2)*.3]);o.castShadow=false}}}

// 動かない部品を、材質ごとに1つの形へまとめる（スマホで重くならないように）
const KEEP=new Set([bark,wood,dark,white,red,blue,yel,stone,rope,glow,metal,...FL,...Object.values(memo)]);
for(const g of st){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),lots=new Map();
 (function look(o){for(const c of o.children){if(c.userData.move)continue;if(c.isMesh&&!c.isInstancedMesh&&!c.renderOrder&&KEEP.has(c.material)){const k=c.material.uuid+c.castShadow;lots.has(k)||lots.set(k,[]);lots.get(k).push(c)}look(c)}})(g);
 for(const l of lots.values()){if(l.length<2)continue;const P=[],N=[],U=[];for(const m of l){const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(inv.clone().multiply(m.matrixWorld));const a=q.attributes,n=a.position.count;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)N.push(v);if(a.uv)for(const v of a.uv.array)U.push(v);else for(let i=0;i<n*2;i++)U.push(0);m.parent.remove(m)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));mesh(g,q,l[0].material).castShadow=l[0].castShadow}}

// 工事の場所ごとの、カメラと運ぶ先（at＝見る所、d＝きょり、w＝入れたい横はば）
const VIEW=[{at:[-10.2,.4,ZZ],yaw:.35,d:12,w:4.3,p:.36,go:[-5.6,ZZ],ms:3000},{at:[4.6,1.75,-1.8],yaw:.12,d:9,w:2.1,p:.2,go:[4.0,.9],ms:2600},{at:[-4.9,2.6,-11.2],yaw:-1.05,d:15,w:3.4,p:.2,go:[-3.7,-5.6],ms:3400},{at:[-17.6,1.1,.6],yaw:.12,d:12,w:4.6,p:.3,go:[-15.2,1.2,.7],ms:4600}];
return{st,deck,view:n=>n>8&&n<=28?VIEW[Math.floor((n-9)/5)]:null,tick:(t,calm)=>{if(!calm)spin.forEach(f=>f(t))}}
}};
