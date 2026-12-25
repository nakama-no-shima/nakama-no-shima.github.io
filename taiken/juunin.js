// 島の住人：元素の子たち。形はここで全部作る。make(記号) → {o:入れ物, tick(秒, 手をふる)}。前は +z、足もとが y=0
const Juunin=(()=>{
const {mesh,std,rb,bake}=World,TAU=Math.PI*2,v2=p=>p.map(a=>new T.Vector2(...a)),lathe=(p,n=40)=>new T.LatheGeometry(new T.SplineCurve(v2(p)).getPoints(p.length*6).map(q=>new T.Vector2(Math.max(0,q.x),q.y)),n),sph=(r,a=28,b=20)=>new T.SphereGeometry(r,a,b);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const ball=(g,m,x,y,z,sx,sy=sx,sz=sx,n=28)=>{if(Math.max(sx,sy,sz)<.035)n=Math.min(n,12);const o=mesh(g,sph(1,n,Math.round(n*.7)),m,x,y,z);o.scale.set(sx,sy,sz);return o};
// 線にそった管（腕・ひも・しっぽ）。r は太さ（はじめ→おわり）
const tube=(g,m,pts,r0,r1=r0,n=24)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),e=Math.max(r0,r1)<.025?7:14,G=new T.TubeGeometry(c,n,1,e),P=G.attributes.position,k=new T.Vector3(),q=new T.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,k);const r=r0+(r1-r0)*i/n;for(let j=0;j<=e;j++){const u=i*(e+1)+j;q.fromBufferAttribute(P,u).sub(k).multiplyScalar(r).add(k);P.setXYZ(u,q.x,q.y,q.z)}}G.computeVertexNormals();return mesh(g,G,m)};
// おなかの文字：体と同じ丸みの、すきとおった板にかく。c＝体のまん中と大きさ、w＝横の広がり、y＝上下のかたむき
const moji=(g,t,col,edge,c,w=.9,y=0)=>{const m=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2,map:tex(256,256,(x,W)=>{x.font=`900 ${t.length>1?150:180}px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Rounded Mplus 1c",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=edge;x.lineWidth=22;x.strokeText(t,W/2,W/2+8);x.fillStyle=col;x.fillText(t,W/2,W/2+8)})});
 const o=mesh(g,new T.SphereGeometry(1,20,20,Math.PI/2-w/2,w,Math.PI/2-w/2-y,w),m,c[0],c[1],c[2]);o.scale.set(c[3]*1.012,c[4]*1.012,c[5]*1.012);o.castShadow=false;return o};
const ME=std('#2b1d18',{roughness:.12}),HI=new T.MeshBasicMaterial({color:'#ffffff'}),RED=std('#d9574f',{roughness:.6});
// 顔：目・ほお・口。at(x,y) は顔の面の z
const kao=(g,o)=>{const {x,y,at,r=.034,cheek='#f2a08c',mouth='smile',my=-.075,mw=.03,cx=1.75,cy=-.05,ink=ME,siro}=o,lids=[];
 for(const s of[-1,1]){if(siro)ball(g,std(siro),s*x,y,at(s*x,y)-r*.12,r*1.2,r*1.52,r*.5,18).castShadow=false;const e=ball(g,ME,s*x,y,at(s*x,y),r,r*1.32,r*.5,18);lids.push(e);ball(g,HI,s*x+r*.3,y+r*.5,at(s*x,y)+r*.42,r*.3,r*.34,r*.16,10).castShadow=false;
  const c=ball(g,std(cheek,{roughness:.8,transparent:true,opacity:.75}),s*x*cx,y+cy,at(s*x*cx,y+cy)-.002,r*1.15,r*.72,r*.3,14);c.rotation.y=s*.5;c.castShadow=false}
 const mz=at(0,y+my);if(mouth==='open'){const m=mesh(g,new T.SphereGeometry(1,20,12,0,TAU,Math.PI/2,Math.PI/2),std('#8d3a30'),0,y+my+.012,mz);m.scale.set(mw*1.25,mw*1.35,.014);ball(g,RED,0,y+my-mw*.62,mz+.009,mw*.6,mw*.32,.008,12)}
 else for(const s of mouth==='w'?[-1,1]:[0]){const k=mouth==='w'?mw*.5:mw,a=mesh(g,new T.TorusGeometry(k,.0065,8,16,Math.PI*.9),ink,s*k,y+my,mz+.004);a.rotation.z=Math.PI*1.05}
 return lids};
// あわのように、ふちだけ明るくする
const fuchi=(m,c='.55,.8,.95')=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float fk=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.4);totalEmissiveRadiance+=vec3(${c})*fk*.75;`)};return m};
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

// ══ 2組め：炭素・ネオン・ナトリウム・ケイ素・銀・カリウム ══ 体の形（BP）は同じで、頭と服と持ち物をかえる
const BP=[[0,.1],[.14,.105],[.235,.17],[.268,.28],[.25,.4],[.195,.51],[.12,.58],[0,.6]],BC=new T.SplineCurve(v2(BP)).getPoints(90),BR=y=>{let r=0;for(let i=1;i<BC.length;i++){const a=BC[i-1],b=BC[i];if(y>=a.y&&y<=b.y&&b.y>a.y)r=a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}return r};
// 体にそった布：y0〜y1、w＝横の広がり、ph＝まん中の向き（0が前）、off＝体からのうき
const nuno=(g,m,y0,y1,w,off=.01,ph=0,f=v=>1)=>{const P=[];for(let i=0;i<=16;i++){const y=y0+(y1-y0)*i/16;P.push(new T.Vector2(BR(y)+off,y))}const G=new T.LatheGeometry(P,36,ph-w/2,w),A=G.attributes.position,u=G.attributes.uv;if(w<6)for(let i=0;i<A.count;i++){const a=ph+(u.getX(i)-.5)*w*f(u.getY(i)),r=BR(A.getY(i))+off;A.setX(i,Math.sin(a)*r);A.setZ(i,Math.cos(a)*r)}G.computeVertexNormals();m.side=T.DoubleSide;return mesh(g,G,m)};
// 体にそったひも：[向き, 高さ] の点をつなぐ
const himo=(g,m,L,r=.011,off=.014,n=40)=>tube(g,m,L.map(([a,y])=>[Math.sin(a)*(BR(y)+off),y,Math.cos(a)*(BR(y)+off)]),r,r,n),wa=(a,b,y,n=16)=>Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,y]);
// 布の字：下の布の色はすきとおらせて、上にかさねる
const ji=(g,t,col,edge,y0,y1,w,off,ph=0,px=170)=>{const m=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.7,map:tex(256,256,(x,W)=>{x.font=`900 ${px}px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Rounded Mplus 1c",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(edge){x.strokeStyle=edge;x.lineWidth=20;x.strokeText(t,W/2,W/2+8)}x.fillStyle=col;x.fillText(t,W/2,W/2+8)})});const o=nuno(g,m,y0,y1,w,off,ph);o.castShadow=false;return o};
// うしろの ちょうむすび
const cho=(g,m,y,off=.03)=>{const z=-(BR(y)+off);for(const s of[-1,1]){const r=mesh(g,new T.TorusGeometry(.036,.01,8,20),m,s*.045,y+.008,z-.004);r.scale.y=.62;r.rotation.z=s*.35;tube(g,m,[[0,y,z],[s*.025,y-.045,z-.012],[s*.04,y-.1,z-.008]],.009,.009,10)}ball(g,m,0,y,z-.006,.015,.015,.012,12)};
// 角ばった頭：hen(向き) で、面ごとに材質を分ける
const kaku=(g,L,r,d,yure,seed,hen)=>{let s=seed;const R=()=>(s=s*16807%2147483647)/2147483647,G=new T.IcosahedronGeometry(1,d),A=G.attributes.position,K=new Map(),v=new T.Vector3();for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i);const k=v.toArray().map(q=>q.toFixed(3)).join();if(!K.has(k))K.set(k,1+(R()-.5)*yure*(v.z>.55?.3:1));v.multiplyScalar(K.get(k));A.setXYZ(i,v.x*r[0],v.y*r[1],v.z*r[2])}
 const B=L.map(()=>[]);for(let i=0;i<A.count;i+=3){v.set(0,0,0);for(let j=0;j<3;j++)v.add(new T.Vector3().fromBufferAttribute(A,i+j));v.normalize();const b=B[hen(v,R())];for(let j=0;j<3;j++)b.push(A.getX(i+j),A.getY(i+j),A.getZ(i+j))}
 B.forEach((p,i)=>{if(!p.length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.computeVertexNormals();mesh(g,q,L[i])});
 const t=new T.Mesh(G,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster();return(x,y)=>{ray.set(new T.Vector3(x,y,2),new T.Vector3(0,0,-1));return ray.intersectObject(t)[0]?.point.z??0}};
// 体・頭の入れ物・足・腕。mochi の手は、物を持って上げている
function hito(M,{leg=M,arm=M,hand}={}){const o=new T.Group(),b=new T.Group();o.add(b);mesh(b,lathe(BP),M);const legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.11,.17,0);o.add(l);mesh(l,lathe([[0,-.17],[.08,-.17],[.098,-.14],[.092,-.05],[.088,.05],[0,.08]]),leg).scale.z=1.12;return l}),hd=new T.Group();hd.position.y=.79;b.add(hd);
 const arms=[-1,1].map(s=>{const a=ude(b,arm,s,.205,.465,.02,.2,.06,.068);if(hand)a.children[1].material=hand;return a});return{o,b,hd,arms,legs,te:-1}}
// 持ち物の入れ物：腕を上げたとき、まっすぐ立つ向き
const mochi=(p,kage=1.75)=>{const g=new T.Group();g.position.set(.135,-.2,.06);g.rotation.z=-kage;p.arms[1].add(g);p.mochi=kage;return g};
const maru=(g,M,rx=.27,ry=.245,rz=.25)=>{ball(g,M,0,0,0,rx,ry,rz,40);return(x,y)=>rz*Math.sqrt(Math.max(0,1-(x/rx)**2-(y/ry)**2))};
const enp=(g,x,y,z,k=1,rz=0)=>{const e=new T.Group();e.position.set(x,y,z);e.rotation.z=rz;e.scale.setScalar(k);g.add(e);mesh(e,new T.CylinderGeometry(.018,.018,.15,6),std('#f3b62c',{roughness:.5}));mesh(e,new T.ConeGeometry(.018,.04,12),std('#f0d2a4'),0,.095,0);mesh(e,new T.ConeGeometry(.0075,.017,10),ME,0,.108,0);mesh(e,new T.CylinderGeometry(.0185,.0185,.018,14),std('#b9c0c6',{metalness:.6,roughness:.35}),0,-.08,0);mesh(e,new T.CylinderGeometry(.0175,.0175,.026,14),std('#ee8f97'),0,-.1,0);return e};

// ── 炭素：ダイヤをのせた、なんでも作る子 ──
function C(){const sumi=tex(256,256,(x,W)=>{let s=5;const R=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#4a4a50';x.fillRect(0,0,W,W);for(let i=0;i<260;i++){x.fillStyle=`rgba(${R()>.5?'140,140,150':'20,20,24'},${.05+R()*.12})`;x.beginPath();x.ellipse(R()*W,R()*W,3+R()*18,1+R()*5,R()*3,0,TAU);x.fill()}}),M=std('#ffffff',{map:sumi,roughness:.78}),F=std('#4b4b52',{roughness:.62,flatShading:true}),F2=std('#56565e',{roughness:.5,flatShading:true}),ka=std('#a06a3f'),dia=new T.MeshPhysicalMaterial({color:'#a5defc',roughness:.04,metalness:.1,clearcoat:1,flatShading:true,emissive:'#7cc8f0',emissiveIntensity:.35});
 const p=hito(M),{b,hd}=p;const at=kaku(hd,[F,F2],[.285,.262,.262],2,.1,17,(v,r)=>r>.72?1:0);p.lids=kao(hd,{x:.1,y:-.005,at,r:.031,cheek:'#e58a80',my:-.07,mw:.032,cx:1.72,cy:-.055,ink:std('#e9dcd4'),siro:'#77777f'});
 const d=new T.Group();d.position.set(.085,.272,.045);d.rotation.set(.2,.3,-.26);hd.add(d);mesh(d,new T.CylinderGeometry(.045,.082,.035,8),dia,0,.055,0);const c=mesh(d,new T.ConeGeometry(.082,.09,8),dia,0,-.008,0);c.rotation.x=Math.PI;p.kira=dia;
 ji(b,'C','#d5d8de','#8b8e96',.19,.41,.92,.004,0,215);himo(b,ka,[...wa(.75,TAU-.75,.27,30)],.013,.006,70);
 const po=new T.Group();po.position.set(-.15,.24,-.24);po.rotation.y=Math.PI+.56;b.add(po);mesh(po,rb(.125,.1,.06,.02,3),ka);mesh(po,rb(.13,.028,.066,.01,2),std('#7c4c29'),0,.035,0);enp(po,-.03,.07,0,.62,.12);enp(po,.005,.08,0,.62,-.05);mesh(po,rb(.022,.09,.008,.003,1),std('#dfe6ea'),.038,.07,0);
 enp(mochi(p),0,.05,.02,1.15,.12);return p}

// ── ネオン：夜になると光る、ねむたい子 ──
function Ne(){const o=new T.Group(),b=new T.Group();o.add(b);const uN={a:{value:new T.Color('#ff8a63')},b:{value:new T.Color('#ff2a6c')},k:{value:.8}},G=new T.MeshPhysicalMaterial({color:'#ff9f93',roughness:.1,clearcoat:1,clearcoatRoughness:.05}),K=std('#f07f73',{roughness:.85}),K2=std('#d9645c',{roughness:.85}),siro=std('#fff1ea',{roughness:.6});G.onBeforeCompile=s=>{s.uniforms.nA=uN.a;s.uniforms.nB=uN.b;s.uniforms.nK=uN.k;s.fragmentShader='uniform vec3 nA;uniform vec3 nB;uniform float nK;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float fk=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));float wk=smoothstep(.78,.98,fk);diffuseColor.rgb*=mix(.2,.8,wk);totalEmissiveRadiance+=(mix(nA,nB,smoothstep(.05,.62,fk))*(1.-wk*.6)+vec3(1.,.9,.88)*wk*.55)*nK;`)};
 mesh(b,lathe(BP.map(([r,y])=>[r*1.04,y])),K);himo(b,K2,wa(0,TAU,.165,40),.02,.012,90);
 const legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.1,.17,0);o.add(l);mesh(l,lathe([[0,-.17],[.062,-.17],[.078,-.14],[.082,-.05],[.09,.05],[0,.07]]),G).scale.z=1.1;return l});
 const hd=new T.Group();hd.position.y=.56;b.add(hd);mesh(hd,lathe([[0,-.04],[.17,-.04],[.178,.05],[.18,.2],[.176,.32],[.145,.42],[.08,.475],[0,.49]],48),G);const at=(x,y)=>Math.sqrt(Math.max(0,.179**2-x*x));
 // フード
 const f=mesh(b,new T.TorusGeometry(.165,.05,14,44),K,0,.555,-.012);f.rotation.x=Math.PI/2+.16;f.scale.set(1.08,1.02,1);const fd=ball(b,K,0,.49,-.17,.15,.11,.075,24);fd.rotation.x=.25;
 // ねむそうな目：上まぶたが はんぶん
 for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.075,.24,at(.075)-.004);e.rotation.set(0,s*.42,-s*.2);hd.add(e);ball(e,siro,0,0,0,.05,.05,.02,22);ball(e,std('#8d4a63',{roughness:.2}),0,-.01,.012,.028,.032,.012,18);ball(e,ME,0,-.01,.018,.015,.019,.008,14);ball(e,HI,.01,0,.026,.007,.007,.004,8);const u=mesh(e,new T.SphereGeometry(1,24,12,0,TAU,0,Math.PI/2),std('#ff8d7c',{roughness:.5,emissive:'#ff5a5a',emissiveIntensity:.25}),0,.006,.002);u.scale.set(.054,.05,.03);tube(e,std('#a24a4a'),[[-.052,.006,.01],[0,.004,.034],[.052,.006,.01]],.0045,.0045,12);const c=ball(hd,std('#ff7f7a',{transparent:true,opacity:.6}),s*.118,.175,at(.118)-.002,.026,.015,.008,12);c.rotation.y=s*.7;c.castShadow=false}
 tube(hd,std('#a24a4a'),[[-.022,.135,at(.022)+.003],[0,.13,at(0)+.003],[.024,.137,at(.024)+.003]],.0055,.0055,10);const h=ball(hd,HI,-.1,.38,.128,.02,.055,.008,14);h.rotation.set(-.35,-.65,-.35);h.castShadow=false;
 nuno(b,K2,.2,.335,1.05,.02,0,v=>1-v*.35);for(const s of[-1,1]){tube(b,siro,[[s*.05,.5,.225],[s*.056,.45,.245],[s*.052,.4,.262]],.0075,.0075,12);ball(b,siro,s*.052,.392,.265,.012,.016,.012,10)}ji(b,'Ne','#fff4ea','',.375,.475,.42,.022,.62,150);
 const arms=[-1,1].map(s=>{const a=ude(b,K,s,.2,.47,.02,.2,.062,.05);a.children[1].material=G;const w=mesh(a,new T.TorusGeometry(.05,.015,8,20),K2,s*.112,-.155,.028);w.rotation.set(Math.PI/2,s*.4,0);return a});
 // 夜の ぼんやりした光と、まわる光のわ
 const hm=new T.SpriteMaterial({map:tex(128,128,x=>{const g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.45,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#ff7a66',opacity:.25}),hl=new T.Sprite(hm);hl.position.set(0,.68,-.12);hl.scale.set(1.25,1.6,1);b.add(hl);const wm=new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.85}),w=new T.Mesh(new T.TorusGeometry(.36,.009,8,60,4.4),wm);w.rotation.set(Math.PI/2-.2,.12,0);w.position.y=.36;w.userData.move=1;b.add(w);
 const c=new T.Color();return{o,b,hd,arms,legs,lids:[],uku:.09,te:1,hoka:t=>{const y=yoru();w.visible=y;w.rotation.z=t*1.4;if(y){c.setHSL((t*.05+.8)%1,1,.5);uN.b.value.copy(c);uN.a.value.copy(c).offsetHSL(.1,0,.04);uN.k.value=1+Math.sin(t*3)*.12;hm.color.copy(c);hm.opacity=.4+Math.sin(t*3)*.08;wm.color.copy(c).offsetHSL(.15,0,.12)}else{uN.a.value.set('#ff8a63');uN.b.value.set('#ff2a6c');uN.k.value=.8;hm.color.set('#ff7a66');hm.opacity=.16}}}}

// ── ナトリウム：水が にがてな、あわてんぼうの料理人 ──
function Na(){const M=std('#b4c1cc',{metalness:.22,roughness:.4,emissive:'#5f7488',emissiveIntensity:.14}),nu=std('#fbf1dc',{roughness:.9}),nu2=std('#e6d5b2',{roughness:.9}),bo=std('#fffaf0',{roughness:.92}),gi=std('#8d979f',{metalness:.65,roughness:.3});const p=hito(M),{b,hd}=p,at=maru(hd,M);p.lids=kao(hd,{x:.1,y:.005,at,r:.029,cheek:'#f0938c',mouth:'open',my:-.075,mw:.042,cx:1.72,cy:-.055});
 for(const s of[-1,1])tube(hd,std('#5d6a75'),[[s*.135,.062,at(.135,.062)+.003],[s*.105,.078,at(.105,.078)+.004],[s*.075,.092,at(.075,.092)+.003]],.0065,.0065,10);
 const h=new T.Group();h.position.set(.07,.215,.0);h.rotation.set(.04,0,-.2);hd.add(h);mesh(h,lathe([[.115,-.02],[.118,.0],[.112,.05],[.108,.085],[0,.09]]),bo);for(let i=0;i<6;i++){const a=i/6*TAU;ball(h,bo,Math.cos(a)*.085,.125,Math.sin(a)*.085,.07,.062,.07,18)}ball(h,bo,0,.16,0,.095,.06,.095,20);
 nuno(b,nu,.12,.36,2.5,.016);nuno(b,nu,.35,.5,1.25,.016,0,v=>1-v*.2);nuno(b,nu2,.165,.255,.95,.023,0,v=>1-v*.12);himo(b,nu2,wa(1.2,TAU-1.2,.36,30),.011,.012,60);cho(b,nu2,.36);for(const s of[-1,1])himo(b,nu2,[[s*.5,.5],[s*.6,.535],[s*.9,.565]],.009,.008,14);ji(b,'Na','#9a7a5c','',.285,.46,.86,.021,0,150);
 const s=mochi(p);mesh(s,new T.CapsuleGeometry(.012,.17,4,10),gi,0,.04,.02);const k=ball(s,gi,0,.175,.02,.042,.058,.02,20);return p}

// ── ケイ素：すなと すいしょうの、物知りな司書 ──
function Si(){const suna=tex(256,256,(x,W)=>{let s=9;const R=()=>(s=s*16807%2147483647)/2147483647;x.fillStyle='#e2bf8d';x.fillRect(0,0,W,W);for(let i=0;i<1500;i++){x.fillStyle=`rgba(${R()>.5?'255,240,210':'160,115,65'},.35)`;x.fillRect(R()*W,R()*W,2,2)}}),M=std('#ffffff',{map:suna,roughness:.9}),F=std('#e0bb87',{roughness:.7,flatShading:true}),F2=std('#eccb9b',{roughness:.6,flatShading:true}),Q=new T.MeshPhysicalMaterial({color:'#dbe9f6',roughness:.08,clearcoat:1,flatShading:true,emissive:'#9cc0de',emissiveIntensity:.22}),ve=std('#ffffff',{roughness:.9,map:tex(256,128,(x,W,Hh)=>{x.fillStyle='#8a6440';x.fillRect(0,0,W,Hh);x.lineWidth=3;for(let i=0;i<16;i++){x.strokeStyle=i%2?'#6d4b2d':'#a88259';x.beginPath();x.moveTo(i*16+8,0);x.lineTo(i*16+8,Hh);x.moveTo(0,i*16+8);x.lineTo(W,i*16+8);x.stroke()}})}),fu=std('#5f4026'),sh=std('#fbf3e2',{roughness:.9}),ka=std('#7c5232'),fr=std('#4f3726',{metalness:.3,roughness:.35});ve.map.wrapS=ve.map.wrapT=T.RepeatWrapping;ve.map.repeat.set(3,1);
 const p=hito(M,{arm:sh,hand:M}),{b,hd}=p,at=kaku(hd,[F,F2,Q],[.29,.27,.262],2,.13,29,(v,r)=>v.z>.62&&v.y<.55?(r>.6?1:0):r>.76?2:r>.4?1:0);
 p.lids=kao(hd,{x:.098,y:0,at,r:.026,cheek:'#ea9a7c',my:-.085,mw:.03,cx:1.95,cy:-.06});const z=Math.max(at(.098,0),at(.05,0),at(.15,.02),at(.098,.06))+.016;for(const s of[-1,1]){const g=mesh(hd,new T.TorusGeometry(.064,.0075,10,32),fr,s*.098,.002,z);g.rotation.y=s*.22;tube(hd,fr,[[s*.16,.008,z-.012],[s*.24,.015,z-.1],[s*.285,.015,z-.2]],.006,.006,12);const m=tube(hd,sh,[[s*.15,.082,at(.15,.082)+.008],[s*.105,.105,at(.105,.105)+.012],[s*.06,.092,at(.06,.092)+.01]],.013,.015,12)}tube(hd,fr,[[-.036,.01,z+.006],[0,.02,z+.012],[.036,.01,z+.006]],.006,.006,8);
 nuno(b,sh,.42,.55,TAU,.006);nuno(b,ve,.155,.5,TAU-.02,.016,Math.PI);himo(b,fu,wa(0,TAU,.155,40),.01,.014,80);nuno(b,sh,.4,.535,.62,.021,0,v=>.05+v*.95);for(const s of[-1,1]){himo(b,fu,[[0,.385],[s*.17,.45],[s*.34,.52]],.0075,.024,16);const e=mesh(b,rb(.075,.045,.014,.008,2),sh,s*.06,.553,.135);e.rotation.set(-.6,s*.4,-s*.55)}himo(b,fu,[[0,.385],[0,.27],[0,.158]],.0055,.018,16);for(const y of[.34,.27,.2])ball(b,std('#d9b06a',{metalness:.4,roughness:.4}),.025,y,BR(y)+.02,.012,.012,.007,10);
 nuno(b,std('#fdf6e6'),.35,.455,.42,.022,-.6);ji(b,'Si','#6a4a2e','',.35,.455,.42,.026,-.6,165);
 // ななめがけの かばん（うしろに石）
 himo(b,ka,[[.75,.52],[1.4,.46],[2.2,.36],[2.9,.26],[3.5,.23]],.012,.024,40);const kb=new T.Group();kb.position.set(-.13,.21,-.265);kb.rotation.y=Math.PI+.45;b.add(kb);mesh(kb,rb(.15,.1,.06,.025,3),ka);mesh(kb,rb(.155,.05,.066,.02,3),fu,0,.02,.002);for(const[x,m]of[[-.04,Q],[0,std('#7e8a90')],[.04,Q]])mesh(kb,new T.IcosahedronGeometry(.022,0),m,x,.06,0);
 // ひらいた本
 const h=mochi(p,1.15),pg=std('#fff8e6'),kv=std('#9c3f34');h.rotation.set(.25,-.35,-1.15);for(const s of[-1,1]){const q=new T.Group();q.position.set(.02,.07,.03);q.rotation.y=-s*.38;h.add(q);mesh(q,rb(.1,.14,.012,.005,1),kv,s*.05,0,-.012);mesh(q,rb(.092,.128,.016,.004,1),pg,s*.047,0,.002)}return p}

// ── 銀：花やさん。ほうっておくと くすむので、みがくと光る ──
function Ag(){const M=new T.MeshStandardMaterial({color:'#dfe6ec',metalness:.55,roughness:.16,emissive:'#8fa3b4',emissiveIntensity:.2}),nu=std('#cda878',{roughness:.9}),nu2=std('#a98254',{roughness:.9}),ha=std('#5f9a46'),hb=std('#ffffff',{roughness:.7}),kc=std('#f2bd3a'),gi=std('#8d979f',{metalness:.65,roughness:.3}),ue=std('#c8764a');const p=hito(M),{b,hd}=p,at=maru(hd,M,.258,.248,.25);p.lids=kao(hd,{x:.095,y:0,at,r:.029,cheek:'#f2a3a0',my:-.068,mw:.032,cx:1.75,cy:-.052});
 const hana=(g,k)=>{for(let i=0;i<8;i++){const a=i/8*TAU,q=ball(g,hb,Math.cos(a)*.04*k,Math.sin(a)*.04*k,0,.026*k,.015*k,.009*k,12);q.rotation.z=a}ball(g,kc,0,0,.006,.02*k,.02*k,.013*k,14)};const f=new T.Group();f.position.set(.135,.175,.155);f.rotation.set(-.6,.6,0);hd.add(f);hana(f,1.35);for(const[x,y,r]of[[-.075,-.02,.3],[.07,-.03,-.4],[-.05,.055,-.6]]){const l=ball(f,ha,x,y,-.012,.042,.02,.007,14);l.rotation.z=r}
 nuno(b,nu,.12,.36,2.4,.016);nuno(b,nu,.35,.5,1.2,.016,0,v=>1-v*.18);himo(b,nu2,wa(-1.15,1.15,.13,20),.006,.02,40);nuno(b,nu2,.165,.255,.9,.022,0,v=>1-v*.12);himo(b,nu2,wa(1.15,TAU-1.15,.36,30),.011,.012,60);cho(b,nu2,.36);for(const s of[-1,1])himo(b,nu2,[[s*.48,.5],[s*.6,.535],[s*.9,.565]],.009,.008,14);ji(b,'Ag','#6f4d2c','',.28,.46,.88,.021,0,150);
 const h=mochi(p,1.2);h.rotation.set(0,0,-1.2);mesh(h,lathe([[0,-.03],[.045,-.03],[.062,.05],[.074,.052],[.074,.078],[.06,.078],[.055,.06],[0,.06]]),ue,.02,.03,.03);ball(h,std('#5b3d26'),.02,.092,.03,.056,.01,.056,14);tube(h,ha,[[.02,.09,.03],[.012,.14,.03],[.005,.185,.035]],.006,.006,8);const g=new T.Group();g.position.set(.002,.2,.045);h.add(g);hana(g,.85);const l=ball(h,ha,.04,.13,.035,.03,.014,.007,12);l.rotation.z=.5;
 mesh(h,new T.CylinderGeometry(.007,.007,.1,8),gi,.052,.13,.0).rotation.z=-.25;const c1=new T.Color('#dfe6ec'),c2=new T.Color('#8f8a80');p.migaku=k=>{M.color.lerpColors(c1,c2,k);M.roughness=.16+k*.34;M.emissiveIntensity=.2-k*.15};return p}

// ── カリウム：バナナと 野菜の、げんきな農家 ──
function K(){const M=std('#cda9ea',{roughness:.5,emissive:'#7d55a5',emissiveIntensity:.12}),de=std('#ffffff',{roughness:.9,map:tex(256,64,(x,W,Hh)=>{x.fillStyle='#7480ae';x.fillRect(0,0,W,Hh);for(let i=0;i<16;i++){x.fillStyle=i%2?'#8a96c2':'#69759f';x.fillRect(i*16,0,3,Hh)}})}),d2=std('#5d6896',{roughness:.9}),mu=std('#e3b866',{roughness:.95,side:T.DoubleSide}),ri=std('#c65a48',{roughness:.8}),kin=std('#e8c66a',{metalness:.5,roughness:.35});de.map.wrapS=T.RepeatWrapping;de.map.repeat.set(2.4,1);
 const p=hito(M),{b,hd}=p,at=maru(hd,M);p.lids=kao(hd,{x:.1,y:-.01,at,r:.031,cheek:'#f08fb0',mouth:'open',my:-.075,mw:.044,cx:1.72,cy:-.055});p.te=-1;
 p.legs.forEach(l=>{mesh(l,lathe([[.108,-.1],[.112,-.04],[.108,.05],[0,.09]]),de).scale.z=1.1;const r=mesh(l,new T.TorusGeometry(.104,.014,8,28),d2,0,-.1,0);r.rotation.x=Math.PI/2;r.scale.y=1.1});
 nuno(b,de,.11,.33,TAU,.014,Math.PI);himo(b,d2,wa(0,TAU,.33,40),.01,.014,80);nuno(b,de,.32,.475,1.2,.016,0,v=>1-v*.12);himo(b,d2,wa(-.55,.55,.475,12),.008,.017,24);nuno(b,d2,.225,.385,.85,.022,0,v=>1-v*.1);ji(b,'K','#ffffff','',.215,.4,.75,.026,0,190);for(const s of[-1,1]){himo(b,d2,[[s*.48,.46],[s*.62,.53],[s*1.15,.562],[s*1.95,.53],[s*2.7,.44],[-s*2.95,.33]].map(([a,y],i)=>i===5?[s*(TAU-2.95),y]:[a,y]),.014,.012,50);ball(b,kin,Math.sin(s*.48)*(BR(.46)+.028),.458,Math.cos(.48)*(BR(.46)+.028),.017,.017,.01,12)}
 const h=new T.Group();h.position.set(-.012,.135,-.03);h.rotation.set(-.2,0,.1);hd.add(h);mesh(h,lathe([[0,.02],[.2,.02],[.3,.0],[.365,-.02],[.37,-.008],[.3,.018],[.205,.04],[.2,.1],[.17,.165],[.1,.195],[0,.2]],52),mu);for(const r of[.24,.29,.335])mesh(h,new T.TorusGeometry(r,.005,6,50),std('#c99a48'),0,.036-(r-.2)*.24,0).rotation.x=Math.PI/2;const rb1=mesh(h,new T.CylinderGeometry(.204,.209,.038,44,1,true),ri,0,.062,0);
 const q=mochi(p,1.6),ba=std('#ffd23a',{roughness:.55}),L=[[-.005,-.04,.03],[.028,.03,.03],[.03,.11,.03],[.0,.185,.03]];tube(q,ba,L,.024,.022,20);ball(q,ba,-.006,-.042,.03,.022,.022,.022,12);tube(q,std('#8a6a2a'),[[.0,.18,.03],[-.012,.205,.03],[-.02,.23,.03]],.012,.008,8);return p}

const yoru=()=>{const h=new Date().getHours();return h>=17||h<5};
const KIND={Fe,H,Au,He,O,C,Ne,Na,Si,Ag,K},LIST=[['Fe','鉄'],['H','水素'],['Au','金'],['He','ヘリウム'],['O','酸素'],['C','炭素'],['Ne','ネオン'],['Na','ナトリウム'],['Si','ケイ素'],['Ag','銀'],['K','カリウム']];
const AWA=()=>new T.MeshPhysicalMaterial({color:'#d8f2ff',transparent:true,opacity:.55,roughness:.05,clearcoat:1});
// おねがいが ある子の、頭の上の「！」
const mark=()=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex(128,128,x=>{x.fillStyle='#fff';x.beginPath();x.arc(64,56,50,0,TAU);x.fill();x.beginPath();x.moveTo(48,98);x.lineTo(64,124);x.lineTo(80,98);x.fill();x.fillStyle='#ffb71f';x.beginPath();x.arc(64,56,42,0,TAU);x.fill();x.fillStyle='#fff';x.font='900 66px "Hiragino Maru Gothic ProN",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('！',64,58)}),toneMapped:false}));m.visible=false;return m};
// 動き：うく・ゆれる・まばたき・手をふる。run＝歩いているとき
function make(k){const p=KIND[k](),ph=LIST.findIndex(l=>l[0]===k)*1.3,am=p.awa&&AWA(),aw=(p.awa||[]).map(([x,y,z,r])=>{const m=ball(p.o,am,x,y,z,r,r,r,18);m.castShadow=false;return[m,y]});let wink=1+ph;
 // 動かす所だけ分けて、あとは1つの形にまとめる（軽くするため）
 for(const m of[p.b,p.hd,...p.arms,...p.legs,...p.lids,...(p.hata||[])])if(m)m.userData.move=1;aw.forEach(([m])=>m.userData.move=1);bake(p.o);
 const n=mark();n.position.y=p.uku?1.42:1.62;if(k==='Fe')n.position.y=1.68;p.o.add(n);
 return{k,o:p.o,migaku:p.migaku,on:v=>n.visible=v,tick(t,furu=0,run=0){n.position.z=0;n.scale.setScalar(.48+Math.sin(t*4)*.02);const s=t+ph,f=p.uku?p.uku*(1+.35*Math.sin(s*1.6)):0;p.b.position.y=f+(p.uku?0:Math.abs(Math.sin(s*7))*.025*run);p.b.scale.y=1+Math.sin(s*2.2)*.012;p.b.rotation.z=(p.yure?Math.sin(s*1.1)*.07:0)+(p.uku?0:Math.sin(s*7)*.05*run);if(p.hd)p.hd.rotation.z=Math.sin(s*1.3)*.035;
  p.legs.forEach((l,i)=>{l.position.y=(l.userData.y??=l.position.y)+f;l.rotation.x=run?Math.sin(s*7+i*Math.PI)*.5:p.uku?.12+Math.sin(s*1.6+i)*.12:0});
  p.arms.forEach((a,i)=>{const d=i?1:-1,te=furu&&d===p.te;a.rotation.z=d*(p.mochi&&i===1?p.mochi+Math.sin(s*1.9)*.05+(furu>1?Math.sin(s*14)*.3:0):furu>1?2.3+Math.sin(s*14)*.4:te?2.15+Math.sin(s*9)*.28:p.yure?Math.sin(s*2.1)*.22:.08+Math.sin(s*1.9)*.06);a.rotation.x=run&&!(p.mochi&&i===1)?Math.sin(s*7+(i?0:Math.PI))*.5:0});p.hoka?.(t);
  if(s>wink+.13)wink=s+2+Math.random()*3;const c=s>wink?.12:1;p.lids.forEach(e=>{e.scale.y=(e.userData.y??=e.scale.y)*c});p.hata?.forEach((h,i)=>h.rotation.z=(h.userData.z??=h.rotation.z)+Math.sin(s*2.4+i)*.1);aw.forEach(([m,y],i)=>m.position.y=y+f+Math.sin(s*1.2+i*1.7)*.035)}}}
return{make,LIST,yoru}})();
