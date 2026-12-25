// 島の住人：元素の子たち。形はここで全部作る。make(記号) → {o:入れ物, tick(秒, 手をふる)}。前は +z、足もとが y=0
const Juunin=(()=>{
const {mesh,std,rb,bake}=World,TAU=Math.PI*2,v2=p=>p.map(a=>new T.Vector2(...a)),lathe=(p,n=40)=>new T.LatheGeometry(new T.SplineCurve(v2(p)).getPoints(p.length*6).map(q=>new T.Vector2(Math.max(0,q.x),q.y)),n),sph=(r,a=28,b=20)=>new T.SphereGeometry(r,a,b);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const ball=(g,m,x,y,z,sx,sy=sx,sz=sx,n=28)=>{const o=mesh(g,sph(1,n,Math.round(n*.7)),m,x,y,z);o.scale.set(sx,sy,sz);return o};
// 線にそった管（腕・ひも・しっぽ）。r は太さ（はじめ→おわり）
const tube=(g,m,pts,r0,r1=r0,n=24)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),G=new T.TubeGeometry(c,n,1,14),P=G.attributes.position,k=new T.Vector3(),q=new T.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,k);const r=r0+(r1-r0)*i/n;for(let j=0;j<=14;j++){const u=i*15+j;q.fromBufferAttribute(P,u).sub(k).multiplyScalar(r).add(k);P.setXYZ(u,q.x,q.y,q.z)}}G.computeVertexNormals();return mesh(g,G,m)};
// おなかの文字：体と同じ丸みの、すきとおった板にかく。c＝体のまん中と大きさ、w＝横の広がり、y＝上下のかたむき
const moji=(g,t,col,edge,c,w=.9,y=0)=>{const m=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2,map:tex(256,256,(x,W)=>{x.font=`900 ${t.length>1?150:180}px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Rounded Mplus 1c",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=edge;x.lineWidth=22;x.strokeText(t,W/2,W/2+8);x.fillStyle=col;x.fillText(t,W/2,W/2+8)})});
 const o=mesh(g,new T.SphereGeometry(1,20,20,Math.PI/2-w/2,w,Math.PI/2-w/2-y,w),m,c[0],c[1],c[2]);o.scale.set(c[3]*1.012,c[4]*1.012,c[5]*1.012);o.castShadow=false;return o};
const ME=std('#2b1d18',{roughness:.12}),HI=new T.MeshBasicMaterial({color:'#ffffff'}),RED=std('#d9574f',{roughness:.6});
// 顔：目・ほお・口。at(x,y) は顔の面の z
const kao=(g,o)=>{const {x,y,at,r=.034,cheek='#f2a08c',mouth='smile',my=-.075,mw=.03,cx=1.75,cy=-.05}=o,lids=[];
 for(const s of[-1,1]){const e=ball(g,ME,s*x,y,at(s*x,y),r,r*1.32,r*.5,18);lids.push(e);ball(g,HI,s*x+r*.3,y+r*.5,at(s*x,y)+r*.42,r*.3,r*.34,r*.16,10).castShadow=false;
  const c=ball(g,std(cheek,{roughness:.8,transparent:true,opacity:.75}),s*x*cx,y+cy,at(s*x*cx,y+cy)-.002,r*1.15,r*.72,r*.3,14);c.rotation.y=s*.5;c.castShadow=false}
 const mz=at(0,y+my);if(mouth==='open'){const m=mesh(g,new T.SphereGeometry(1,20,12,0,TAU,Math.PI/2,Math.PI/2),std('#8d3a30'),0,y+my+.012,mz);m.scale.set(mw*1.25,mw*1.35,.014);ball(g,RED,0,y+my-mw*.62,mz+.009,mw*.6,mw*.32,.008,12)}
 else for(const s of mouth==='w'?[-1,1]:[0]){const k=mouth==='w'?mw*.5:mw,a=mesh(g,new T.TorusGeometry(k,.0065,8,16,Math.PI*.9),ME,s*k,y+my,mz+.004);a.rotation.z=Math.PI*1.05}
 return lids};
// あわのように、ふちだけ明るくする
const fuchi=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float fk=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.4);totalEmissiveRadiance+=vec3(.55,.8,.95)*fk*.75;`)};return m};
// 腕：肩から下げて、手をふるときは上げる。先は丸い手
const ude=(g,m,s,x,y,z,len,r,hand=r*1.15)=>{const a=new T.Group();a.position.set(s*x,y,z);g.add(a);tube(a,m,[[0,0,0],[s*len*.35,-len*.35,.01],[s*len*.6,-len*.85,.03]],r*.85,r);ball(a,m,s*len*.62,-len*.95,.035,hand);return a};

// ── 鉄：さびの出たロボット ──
function Fe(){const o=new T.Group(),b=new T.Group();o.add(b);
 const sabi=tex(512,512,(x,W)=>{let s=11;const R=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#8f9190';x.fillRect(0,0,W,W);for(let i=0;i<500;i++){x.fillStyle=`rgba(${R()>.5?'255,255,255':'50,50,55'},${R()*.09})`;x.fillRect(R()*W,R()*W,20+R()*70,1+R()*3)}
  for(let i=0;i<26;i++){const a=R()*W,b=R()*W,n=14+R()*30;for(let j=0;j<46;j++){const t=R()*TAU,d=R()*R()*n*1.7;x.fillStyle=['rgba(156,84,42,.30)','rgba(190,112,58,.26)','rgba(118,62,36,.26)'][j%3];x.beginPath();x.ellipse(a+Math.cos(t)*d,b+Math.sin(t)*d,2+R()*n*.3,2+R()*n*.24,t,0,TAU);x.fill()}}});sabi.wrapS=sabi.wrapT=T.RepeatWrapping;
 const M=std('#ffffff',{map:sabi,metalness:.45,roughness:.5}),D=std('#5c5e60',{metalness:.55,roughness:.45}),K=std('#a8663a',{roughness:.75}),K2=std('#84492a',{roughness:.8}),eye=new T.MeshStandardMaterial({color:'#ffdf6a',emissive:'#ffc83a',emissiveIntensity:.75,roughness:.25});
 const legs=[];for(const s of[-1,1]){const l=new T.Group();l.position.set(s*.13,.3,0);o.add(l);mesh(l,new T.CylinderGeometry(.055,.055,.17,18),D,0,-.08,0);mesh(l,lathe([[0,.13],[.07,.13],[.1,.1],[.115,.03],[.125,0],[0,0]]),M,0,-.3,.02).scale.set(1,1,1.3);mesh(l,new T.TorusGeometry(.075,.014,8,24),D,0,-.17,.015).rotation.x=Math.PI/2;legs.push(l)}
 mesh(b,lathe([[0,.27],[.14,.27],[.235,.31],[.285,.42],[.295,.54],[.275,.67],[.22,.755],[.12,.78],[0,.78]]),M);for(const [y,r] of[[.345,.262],[.71,.257]])mesh(b,new T.TorusGeometry(r,.012,8,40),D,0,y,0).rotation.x=Math.PI/2;
 // むねの板と文字
 const p=mesh(b,rb(.27,.23,.03,.02,2),M,0,.545,.283);mesh(b,rb(.225,.185,.012,.012,1),D,0,.545,.298);const pl=mesh(b,new T.PlaneGeometry(.235,.195),new T.MeshStandardMaterial({roughness:.6,metalness:.25,map:tex(256,208,(x,W,H)=>{x.fillStyle='#85878a';x.fillRect(0,0,W,H);x.font='900 160px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#5d2d18';x.lineWidth=16;x.strokeText('Fe',W/2,H/2+8);x.fillStyle='#d2733c';x.fillText('Fe',W/2,H/2+8)})}),0,.545,.3185);pl.castShadow=false;
 for(const x of[-.12,.12])for(const y of[.445,.645])ball(b,D,x,y,.302,.011,.011,.008,10);
 // うしろの ねじまき
 const ne=new T.Group();ne.position.set(.02,.55,-.29);b.add(ne);const nm=std('#b98a4c',{metalness:.5,roughness:.4}),j=mesh(ne,new T.CylinderGeometry(.017,.017,.12,12),nm,0,0,-.05);j.rotation.x=Math.PI/2;for(const s of[-1,1])mesh(ne,new T.TorusGeometry(.038,.014,10,20),nm,0,s*.048,-.11);
 // 頭
 const hd=new T.Group();hd.position.y=.8;b.add(hd);mesh(hd,new T.CylinderGeometry(.1,.12,.06,24),D,0,.0,0);mesh(hd,lathe([[0,.02],[.17,.02],[.225,.05],[.24,.12],[.24,.26],[.215,.34],[.13,.4],[0,.415]]),M);
 for(const s of[-1,1]){const e=mesh(hd,new T.CylinderGeometry(.062,.062,.05,24),D,s*.25,.19,0);e.rotation.z=Math.PI/2;ball(hd,M,s*.283,.19,0,.02,.04,.04,16);const r=mesh(hd,new T.TorusGeometry(.056,.016,10,28),D,s*.09,.215,.222);r.rotation.y=s*.36;const g=ball(hd,eye,s*.088,.215,.213,.05,.05,.03,20);g.rotation.y=s*.36}
 const kc=mesh(hd,new T.TorusGeometry(.241,.012,8,40),D,0,.135,0);kc.rotation.x=Math.PI/2;const mo=mesh(hd,new T.TorusGeometry(.085,.009,8,24,Math.PI*.72),ME,0,.155,.226);mo.rotation.set(-.12,0,Math.PI*1.14);
 // ぼうし
 const cp=mesh(hd,lathe([[.247,.3],[.255,.33],[.245,.42],[.19,.5],[.1,.54],[0,.55]]),K);cp.material.side=T.DoubleSide;mesh(hd,new T.TorusGeometry(.249,.014,8,40),K2,0,.31,0).rotation.x=Math.PI/2;ball(hd,K2,0,.553,0,.024,.014,.024,12);
 for(let i=0;i<6;i++){const a=i/6*TAU,L=[];for(let k=0;k<=8;k++){const t=k/8,r=.256*Math.cos(t*1.5),y=.33+.222*Math.sin(t*1.5);L.push([Math.cos(a)*r,y,Math.sin(a)*r])}tube(hd,K2,L,.0045)}
 const br=mesh(hd,new T.SphereGeometry(1,28,10,0,Math.PI,0,Math.PI/2),K2,0,.305,.2);br.scale.set(.19,.03,.19);br.rotation.x=.16;
 const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.3,.67,0);b.add(a);ball(a,M,0,0,0,.075);mesh(a,new T.CylinderGeometry(.04,.04,.14,16),D,s*.05,-.1,0).rotation.z=s*.35;const f=mesh(a,lathe([[0,-.2],[.06,-.2],[.08,-.17],[.072,-.04],[.05,0],[0,0]]),M,s*.075,-.16,.01);f.rotation.z=s*.12;const h=new T.Group();h.position.set(s*.1,-.38,.015);a.add(h);ball(h,D,0,0,0,.05,.045,.045,18);for(let i=0;i<3;i++)mesh(h,new T.CapsuleGeometry(.017,.045,4,10),D,(i-1)*.034,-.055,.005).rotation.z=(i-1)*.25;mesh(h,new T.CapsuleGeometry(.017,.035,4,10),D,-s*.05,-.02,.02).rotation.z=-s*.9;return a});
 return{o,b,hd,arms,legs,lids:[],te:1}}

// ── 水素：いちばん軽い、もこもこの雲 ──
function H(){const o=new T.Group(),b=new T.Group();o.add(b);const M=std('#e9f5ff',{roughness:.95,emissive:'#9cc9ee',emissiveIntensity:.16}),ka=std('#9b653a',{roughness:.7}),ka2=std('#7c4c29',{roughness:.7}),kin=std('#e0b154',{metalness:.7,roughness:.3});
 mesh(b,lathe([[0,.1],[.1,.105],[.185,.16],[.215,.25],[.2,.36],[.15,.45],[0,.5]]),M);
 const hd=new T.Group();hd.position.y=.62;b.add(hd);ball(hd,M,0,0,0,.29,.235,.235,32);for(const [x,y,z,r] of[[-.23,.03,0,.125],[.23,.03,0,.125],[-.17,.15,.02,.135],[.17,.15,.02,.135],[0,.2,.03,.15],[-.2,-.09,.01,.105],[.2,-.09,.01,.105],[0,.13,-.14,.17],[-.15,.02,-.15,.14],[.15,.02,-.15,.14],[-.09,.24,-.03,.11],[.1,.235,-.04,.11],[0,-.07,-.14,.14]])ball(hd,M,x,y,z,r,r,r,22);
 const at=(x,y)=>.233*Math.sqrt(Math.max(0,1-(x/.29)**2-(y/.235)**2));const lids=kao(hd,{x:.088,y:-.01,at,r:.027,cheek:'#f7a9b4',mouth:'w',my:-.055,mw:.026,cx:1.75,cy:-.048});
 const legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.085,.15,0);o.add(l);ball(l,M,0,-.065,.012,.062,.082,.068,20);return l});ball(b,M,0,.22,-.21,.06,.06,.06,18);
 const arms=[-1,1].map(s=>ude(b,M,s,.17,.4,.01,.15,.05,.056));moji(b,'H','#4a9be6','#ffffff',[0,.275,0,.214,.2,.214],.78,-.08);
 // ななめがけの かばん
 const L=[];for(let i=0;i<=26;i++){const a=i/26*TAU,k=Math.cos(a),y=.335-.125*k,r=y>.36?.232-(y-.36)*.62:.226;L.push([k*r*1.0,y,Math.sin(a)*r])}tube(b,ka,L,.0115,.0115,60);
 const kb=new T.Group();kb.position.set(.185,.2,.135);kb.rotation.set(0,.72,-.05);b.add(kb);mesh(kb,rb(.125,.1,.06,.022,3),ka);mesh(kb,rb(.131,.055,.066,.02,3),ka2,0,.026,.003);ball(kb,kin,0,.0,.04,.012,.012,.007,10);
 const awa=[[-.36,.92,.05,.035],[.38,.86,.02,.03],[-.42,.5,.05,.024],[.42,.55,0,.026],[.3,1,-.05,.018]];
 return{o,b,hd,arms,legs,lids,uku:.07,awa,te:-1}}

// ── 金：さびない、みえっぱりの くま ──
function Au(){const o=new T.Group(),b=new T.Group();o.add(b);const M=std('#ffab14',{metalness:.5,roughness:.24,emissive:'#c96a00',emissiveIntensity:.22}),M2=std('#ffcf52',{metalness:.35,roughness:.3,emissive:'#b87400',emissiveIntensity:.15}),ve=std('#a56a2c',{roughness:.75,side:T.DoubleSide}),fu=std('#e2b04a',{metalness:.5,roughness:.35}),ho=std('#d0365a',{roughness:.15}),tetsu=std('#c4cace',{metalness:.7,roughness:.3}),ki=std('#8a5a33');
 const legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.125,.17,0);o.add(l);mesh(l,lathe([[0,-.17],[.085,-.17],[.105,-.14],[.1,-.05],[.095,.05],[0,.08]]),M).scale.z=1.12;return l});
 mesh(b,lathe([[0,.1],[.14,.105],[.245,.17],[.285,.28],[.27,.4],[.21,.52],[.12,.6],[0,.61]]),M);
 // チョッキ：前があいていて、もようの金糸
 const mk=tex(512,256,(x,W,Hh)=>{x.fillStyle='#a56a2c';x.fillRect(0,0,W,Hh);x.strokeStyle='#e8bd5e';x.lineWidth=5;for(let i=0;i<8;i++)for(let j=0;j<4;j++){const a=i*64+(j%2)*32+16,c=j*64+32;x.beginPath();x.arc(a,c,13,0,4.6);x.arc(a+15,c+10,8,3,7.4);x.stroke()}});const vm=std('#ffffff',{map:mk,roughness:.7,side:T.DoubleSide});
 const vp=[[.292,.225],[.303,.29],[.29,.4],[.235,.505],[.165,.57]],vg=new T.LatheGeometry(new T.SplineCurve(v2(vp)).getPoints(20),44,.62,TAU-1.24);mesh(b,vg,vm);mesh(b,new T.TorusGeometry(.298,.011,8,60,TAU-1.24),fu,0,.228,0).rotation.set(Math.PI/2,0,Math.PI/2+.62-TAU+1.24+0);for(const s of[-1,1])tube(b,fu,vp.map(([r,y])=>[Math.sin(s*.62)*r*1.01,y,Math.cos(.62)*r*1.01]),.011);
 for(const s of[-1,1]){const r=ball(b,ve,s*.062,.3,-.318,.062,.042,.022,16);r.rotation.z=s*.35;const d=ball(b,ve,s*.035,.225,-.318,.02,.06,.012,12);d.rotation.z=s*.35}ball(b,fu,0,.295,-.33,.022,.024,.018,12);
 moji(b,'Au','#ffe08a','#9a5a10',[0,.32,0,.284,.27,.284],.86,-.02);
 const hd=new T.Group();hd.position.y=.77;b.add(hd);ball(hd,M,0,0,0,.265,.235,.235,36);for(const s of[-1,1]){ball(hd,M,s*.2,.185,-.01,.085,.085,.05,22);ball(hd,M2,s*.2,.183,.028,.053,.053,.026,18)}
 const at=(x,y)=>.236*Math.sqrt(Math.max(0,1-(x/.265)**2-(y/.235)**2));const lids=kao(hd,{x:.105,y:.03,at,r:.027,cheek:'#ff8f5c',my:-9,cx:1.62,cy:-.06});hd.children.filter(m=>m.position.y<-1).forEach(m=>hd.remove(m));
 ball(hd,M2,0,-.06,.205,.085,.063,.055,24);const ha=ball(hd,ME,0,-.028,.258,.026,.018,.014,16);tube(hd,ME,[[0,-.045,.262],[0,-.066,.262]],.005);for(const s of[-1,1]){const a=mesh(hd,new T.TorusGeometry(.02,.0055,8,14,Math.PI*.85),ME,s*.02,-.066,.256);a.rotation.z=Math.PI*1.07;const mb=tube(hd,ki,[[s*.13,.098,at(.13,.098)+.004],[s*.105,.108,at(.105,.108)+.005],[s*.08,.103,at(.08,.103)+.004]],.0075)}
 // かんむり
 const kr=new T.Group();kr.position.set(0,.215,0);b.add(kr);hd.add(kr);const P=[],n=5;{const g=new T.CylinderGeometry(.128,.112,.075,60,1,true),A=g.attributes.position;for(let i=0;i<A.count;i++)if(A.getY(i)>0){const a=Math.atan2(A.getX(i),A.getZ(i)),k=Math.abs(((a/TAU*n)%1+1)%1-.5)*2;A.setY(i,.012+k*k*.085)}g.computeVertexNormals();const cm=std('#ffcf45',{metalness:.65,roughness:.2,side:T.DoubleSide,emissive:'#a86400',emissiveIntensity:.15});mesh(kr,g,cm,0,.035,0);mesh(kr,new T.TorusGeometry(.114,.013,10,40),cm,0,0,0).rotation.x=Math.PI/2;for(let i=0;i<n;i++){const a=i/n*TAU;ball(kr,i?cm:ho,Math.sin(a)*.128,.143,Math.cos(a)*.128,.018,.018,.018,14);ball(kr,ho,Math.sin(a)*.121,.03,Math.cos(a)*.121,.016,.02,.008,12)}}
 const arms=[-1,1].map(s=>ude(b,M,s,.225,.47,.02,.21,.068,.076));
 // スコップは右手（見る人の左）
 const su=new T.Group();su.position.set(-.135,-.19,.07);su.rotation.set(.25,0,.12);arms[0].add(su);mesh(su,new T.CapsuleGeometry(.018,.09,4,12),ki,0,0,0);mesh(su,new T.CylinderGeometry(.009,.009,.09,10),tetsu,0,.1,0);{const q=new T.Shape();q.moveTo(-.045,0);q.quadraticCurveTo(-.055,.07,0,.155);q.quadraticCurveTo(.055,.07,.045,0);q.quadraticCurveTo(0,-.014,-.045,0);mesh(su,new T.ExtrudeGeometry(q,{depth:.006,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2}),tetsu,0,.14,-.003)}
 return{o,b,hd,arms,legs,lids,te:1}}

// ── ヘリウム：ふわふわの風船 ──
function He(){const o=new T.Group(),b=new T.Group();o.add(b);const M=new T.MeshPhysicalMaterial({color:'#ffb400',roughness:.22,clearcoat:.8,clearcoatRoughness:.12,emissive:'#ff9a00',emissiveIntensity:.2}),st=std('#a9793f');
 mesh(b,lathe([[0,.3],[.035,.31],[.1,.36],[.2,.47],[.28,.61],[.31,.76],[.29,.91],[.21,1.03],[.1,1.085],[0,1.1]],48),M);mesh(b,lathe([[0,.31],[.022,.3],[.02,.285],[.05,.25],[.045,.243],[0,.262]],20),M);
 const L=[];for(let i=0;i<=16;i++)L.push([Math.sin(i*.75)*.022*(i/16+.3),.255-i*.0135,Math.cos(i*.6)*.012]);tube(b,st,L,.0055,.004,50);
 const R=y=>{const t=(y-.76)/(y>.76?.34:.47);return .31*Math.sqrt(Math.max(0,1-t*t*(y>.76?1:.96)))},at=(x,y)=>Math.sqrt(Math.max(0,R(y)**2-x*x));const lids=kao(b,{x:.095,y:.85,at,r:.029,cheek:'#ff8a5a',mouth:'open',my:-.055,mw:.034,cx:1.72,cy:-.05});
 moji(b,'He','#fff0a8','#c07a10',[0,.72,0,.31,.36,.306],.84,-.22);
 const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.285,.7,0);b.add(a);tube(a,M,[[-s*.02,0,0],[s*.07,-.005,.01],[s*.13,.035,.02]],.036,.05);ball(a,M,s*.14,.042,.022,.056);return a});
 return{o,b,hd:null,arms,legs:[],lids,uku:.12,yure:1,te:1}}

// ── 酸素：みんなと仲よしの、あわの子 ──
function O(){const o=new T.Group(),b=new T.Group();o.add(b);const M=fuchi(new T.MeshPhysicalMaterial({color:'#5fbdf0',roughness:.16,clearcoat:.7,clearcoatRoughness:.08,emissive:'#2f9fe0',emissiveIntensity:.18})),hi=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),su=std('#ffffff',{roughness:.85,side:T.DoubleSide,map:tex(256,64,(x)=>{x.fillStyle='#6f9f58';x.fillRect(0,0,256,64);for(let i=0;i<16;i++){const a=(i*61)%256,c=(i*37)%64;x.fillStyle=i%3?'#f4e9a6':'#ffffff';for(let k=0;k<5;k++){x.beginPath();x.arc(a+Math.cos(k*1.257)*4,c+Math.sin(k*1.257)*4,3,0,TAU);x.fill()}x.fillStyle='#e2a23c';x.beginPath();x.arc(a,c,2.4,0,TAU);x.fill()}})});su.map.wrapS=su.map.wrapT=T.RepeatWrapping;
 mesh(b,lathe([[0,.13],[.08,.135],[.155,.18],[.175,.26],[.15,.37],[.105,.46],[0,.5]]),M);const legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.075,.19,0);o.add(l);tube(l,M,[[0,.02,0],[s*.008,-.06,.004],[s*.014,-.115,.012]],.062,.045);ball(l,M,s*.016,-.13,.016,.05,.045,.055,18);return l});
 const hd=new T.Group();hd.position.y=.68;b.add(hd);ball(hd,M,0,0,0,.235,.235,.235,40);const at=(x,y)=>Math.sqrt(Math.max(0,.2375**2-x*x-y*y));const lids=kao(hd,{x:.083,y:-.015,at,r:.026,cheek:'#f8a7b5',my:-.05,mw:.03,cx:1.8,cy:-.046});
 for(const [x,y,r,q] of[[-.11,.125,.045,.55],[-.155,.06,.018,.4]]){const h=ball(hd,hi,x,y,at(x,y)-.002,r,r*.55,.008,16);h.lookAt(hd.localToWorld(new T.Vector3(x*3,y*3,1)));h.rotation.z=q;h.castShadow=false}
 const arms=[-1,1].map(s=>ude(b,M,s,.12,.4,.01,.16,.042,.048));moji(b,'O','#1f7fc0','#e8f8ff',[0,.27,0,.176,.17,.176],.86,-.02);
 // スカーフ
 const t1=mesh(b,new T.TorusGeometry(.128,.042,14,44),su,0,.465,0);t1.rotation.x=Math.PI/2+.08;t1.scale.z=.95;su.map.repeat.set(4,1);const mu=ball(b,su,.095,.44,.115,.043,.038,.036,18);const ta=(p,w)=>{const g=new T.PlaneGeometry(.075,.15,4,8),A=g.attributes.position;for(let i=0;i<A.count;i++){const y=A.getY(i),k=.5-y/.15;A.setX(i,A.getX(i)*(.55+k*.75));A.setZ(i,Math.sin(k*4+w)*.012)}g.translate(0,-.075,0);g.computeVertexNormals();return mesh(b,g,su,...p)};const h1=ta([.105,.43,.142],0);h1.rotation.set(-.12,.35,.12);const h2=ta([.135,.43,.12],1.4);h2.rotation.set(-.05,.7,.75);
 return{o,b,hd,arms,legs,lids,uku:.05,hata:[h1,h2],awa:[[-.33,.95,0,.04],[.36,.82,.03,.03],[-.36,.38,.05,.032],[.34,.32,.04,.026],[-.27,.24,.1,.018],[.27,1.02,-.04,.022]],te:-1}}

const KIND={Fe,H,Au,He,O},LIST=[['Fe','鉄'],['H','水素'],['Au','金'],['He','ヘリウム'],['O','酸素']];
const AWA=()=>new T.MeshPhysicalMaterial({color:'#d8f2ff',transparent:true,opacity:.55,roughness:.05,clearcoat:1});
// おねがいが ある子の、頭の上の「！」
const mark=()=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex(128,128,x=>{x.fillStyle='#fff';x.beginPath();x.arc(64,56,50,0,TAU);x.fill();x.beginPath();x.moveTo(48,98);x.lineTo(64,124);x.lineTo(80,98);x.fill();x.fillStyle='#ffb71f';x.beginPath();x.arc(64,56,42,0,TAU);x.fill();x.fillStyle='#fff';x.font='900 66px "Hiragino Maru Gothic ProN",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('！',64,58)}),toneMapped:false}));m.visible=false;return m};
// 動き：うく・ゆれる・まばたき・手をふる。run＝歩いているとき
function make(k){const p=KIND[k](),ph=LIST.findIndex(l=>l[0]===k)*1.3,am=p.awa&&AWA(),aw=(p.awa||[]).map(([x,y,z,r])=>{const m=ball(p.o,am,x,y,z,r,r,r,18);m.castShadow=false;return[m,y]});let wink=1+ph;
 // 動かす所だけ分けて、あとは1つの形にまとめる（軽くするため）
 for(const m of[p.b,p.hd,...p.arms,...p.legs,...p.lids,...(p.hata||[])])if(m)m.userData.move=1;aw.forEach(([m])=>m.userData.move=1);bake(p.o);
 const n=mark();n.position.y=p.uku?1.42:1.62;if(k==='Fe')n.position.y=1.68;p.o.add(n);
 return{k,o:p.o,on:v=>n.visible=v,tick(t,furu=0,run=0){n.position.z=0;n.scale.setScalar(.48+Math.sin(t*4)*.02);const s=t+ph,f=p.uku?p.uku*(1+.35*Math.sin(s*1.6)):0;p.b.position.y=f+(p.uku?0:Math.abs(Math.sin(s*7))*.025*run);p.b.scale.y=1+Math.sin(s*2.2)*.012;p.b.rotation.z=(p.yure?Math.sin(s*1.1)*.07:0)+(p.uku?0:Math.sin(s*7)*.05*run);if(p.hd)p.hd.rotation.z=Math.sin(s*1.3)*.035;
  p.legs.forEach((l,i)=>{l.position.y=(l.userData.y??=l.position.y)+f;l.rotation.x=run?Math.sin(s*7+i*Math.PI)*.5:p.uku?.12+Math.sin(s*1.6+i)*.12:0});
  p.arms.forEach((a,i)=>{const d=i?1:-1,te=furu&&d===p.te;a.rotation.z=d*(te?2.15+Math.sin(s*9)*.28:p.yure?Math.sin(s*2.1)*.22:.08+Math.sin(s*1.9)*.06);a.rotation.x=run?Math.sin(s*7+(i?0:Math.PI))*.5:0});
  if(s>wink+.13)wink=s+2+Math.random()*3;const c=s>wink?.12:1;p.lids.forEach(e=>{e.scale.y=(e.userData.y??=e.scale.y)*c});p.hata?.forEach((h,i)=>h.rotation.z=(h.userData.z??=h.rotation.z)+Math.sin(s*2.4+i)*.1);aw.forEach(([m,y],i)=>m.position.y=y+f+Math.sin(s*1.2+i*1.7)*.035)}}}
return{make,LIST}})();
