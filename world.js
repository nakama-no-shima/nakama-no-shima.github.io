// 島・海・空・家・草木。World.make(gltf) で組み立てる
const T=THREE;T.ColorManagement.legacyMode=false;
const World=(()=>{
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ran=(a,b)=>a+rnd()*(b-a);
const time={value:0},V=(x,y,z)=>new T.Vector3(x,y,z);
const edge=a=>8.4+.45*Math.sin(3*a+.6)+.3*Math.sin(5*a+2)+.15*Math.sin(9*a);
const h=(x,z)=>{const r=Math.hypot(x,z),k=r-edge(Math.atan2(z,x));const base=.05*Math.sin(x*1.3)*Math.sin(z*1.1)*Math.min(1,Math.max(0,(r-3.5)/2));return k<-1.3?base:base-Math.pow((k+1.3)/2.3,1.5)*.62};
// つぎの島（まんなか ISLE、半径5）。その島のまんなかから見た高さ
const ISLE=[-17.6,.85],hi=(x,z)=>{const k=Math.hypot(x,z)-5;return k<-1.3?.04*Math.sin(x*1.4)*Math.sin(z*1.2):-Math.pow((k+1.3)/2.3,1.5)*.62};
const NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.;a*=.5;}return s;}
`;
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rb=(w,hh,d,r=.03,seg=2)=>{const s=new T.Shape(),a=w/2-r,b=hh/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);
 const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:seg});g.translate(0,0,-(d-2*r)/2);return g};
// まとめて置く：items=[{p,r,s,c}]
const scatter=(p,geo,mat,items,cast=true)=>{const m=new T.InstancedMesh(geo,mat,items.length),d=new T.Object3D(),c=new T.Color();
 items.forEach((t,i)=>{d.position.set(...t.p);d.rotation.set(...(t.r||[0,0,0]));typeof t.s==='object'?d.scale.set(...t.s):d.scale.setScalar(t.s||1);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(t.c)m.setColorAt(i,c.set(t.c))});
 m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;p.add(m);return m};
const sway=(m,k,hgt)=>{m.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;
 #ifdef USE_INSTANCING
 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #endif
 float b=clamp(position.y/${hgt.toFixed(2)},0.,1.);float w=sin(uT*1.7+wp.x*.9+wp.z*.6)+.5*sin(uT*3.1+wp.x*2.3-wp.z*1.7);transformed.x+=w*b*b*${k.toFixed(3)};transformed.z+=w*b*b*${(k*.5).toFixed(3)};}`)};return m};

function make(S,re,G){
 const N=n=>G.getObjectByName(n),parts=n=>{const o=N(n);return o.isMesh?[o]:o.children};
 const mats={};G.traverse(o=>{if(o.isMesh)mats[o.material.name]=o.material});
 Object.values(mats).forEach(m=>{m.metalness=0;m.vertexColors=false;if(m.map)m.map.anisotropy=4});
 const leaf=(c,k=.05)=>{const m=mats.Leaves_NormalTree.clone();m.color.set(c);m.alphaTest=.35;m.roughness=.75;m.side=T.DoubleSide;m.map=mats.Leaves_NormalTree.map;
  sway(m,k,7);const base=m.onBeforeCompile;m.onBeforeCompile=s=>{base(s);s.vertexShader='varying float vH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');
   s.fragmentShader='varying float vH;\n'+s.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
   vec4 mk=texture2D(map,vUv);diffuseColor.a*=mk.a;diffuseColor.rgb*=mix(vec3(.55,.68,.6),vec3(1.35,1.28,.95),smoothstep(1.8,6.8,vH));
   #endif`)};return m};
 mats.Leaves_NormalTree.alphaTest=.35;

 // 空
 const sky=new T.Mesh(new T.SphereGeometry(90,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:time},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float uT;${NOISE}
 void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.80,.93,.97),vec3(.24,.58,.88),pow(y,.5));vec2 p=n.xz/(n.y+.22)*1.5+uT*.006;float f=smoothstep(.5,.78,fbm(p));float s=fbm(p+.25);c=mix(c,mix(vec3(.80,.88,.95),vec3(1.),smoothstep(.3,.6,s)),f*smoothstep(.0,.12,n.y));
 c+=vec3(1.,.8,.5)*pow(max(dot(n,normalize(vec3(-.5,.62,.45))),0.),24.)*.22;gl_FragColor=vec4(c,1.);}`}));S.add(sky);
 {const s2=new T.Scene();s2.add(sky.clone());const gnd=new T.Mesh(new T.CircleGeometry(80,24),new T.MeshBasicMaterial({color:'#7ea35a'}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;s2.add(gnd);const pm=new T.PMREMGenerator(re);S.environment=pm.fromScene(s2,.03).texture}
 S.fog=new T.Fog('#c3e2ee',30,95);
 const sun=new T.DirectionalLight('#ffe2b0',2.9);sun.position.set(-8,12,7.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-9,near:1,far:34});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=3;S.add(sun,sun.target);

 // 地面
 const land=(ef,hf,RR,ox,oz,dk)=>{const RA=72,AN=160,pos=[],uv=[],ix=[];for(let i=0;i<=RA;i++)for(let j=0;j<=AN;j++){const r=i/RA*RR,a=j/AN*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;pos.push(x,hf(x,z),z);uv.push(r-ef(a),0)}
  for(let i=0;i<RA;i++)for(let j=0;j<AN;j++){const a=i*(AN+1)+j,b=a+AN+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=std('#fff',{roughness:.95});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 wP;varying float eD;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;eD=uv.x;').replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>');
   s.fragmentShader='varying vec3 wP;varying float eD;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`float n=fbm(wP.xz*1.3),n2=fbm(wP.xz*7.);
   vec3 gr=mix(vec3(.13,.27,.04),vec3(.27,.42,.07),smoothstep(.3,.65,n));gr*=.82+.36*n2;
   vec3 dirt=mix(vec3(.40,.27,.14),vec3(.56,.41,.23),n2);
   float pl=length((wP.xz-vec2(0.,1.9))*vec2(.86,1.));float pm=1.-smoothstep(2.35,3.,pl+(n-.5)*1.3);float pt=1.-smoothstep(.45,.8,abs(wP.x+.25*sin(wP.z*1.7))+(n-.5)*.5);pt*=step(-2.6,wP.z)*step(wP.z,1.);pm=max(pm,pt);
   vec3 c=mix(gr,dirt,pm*${dk});
   vec3 sand=mix(vec3(.78,.62,.38),vec3(.92,.79,.55),n2);c=mix(c,sand,smoothstep(-1.5,-1.1,eD+(n-.5)*.9));c*=mix(1.,.62,smoothstep(.0,.5,eD));diffuseColor.rgb=c*.72;`)};
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.position.set(ox,0,oz);S.add(o)};land(edge,h,12.5,0,0,'.85');land(()=>5,hi,7.5,...ISLE,'.0');

 // 海
 {const m=new T.ShaderMaterial({transparent:true,uniforms:{uT:time},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`varying vec3 w;uniform float uT;${NOISE}
  float edge(float a){return 8.4+.45*sin(3.*a+.6)+.3*sin(5.*a+2.)+.15*sin(9.*a);}
  float vor(vec2 p){vec2 i=floor(p);float d=1.,e=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=i+vec2(x,y);vec2 o=g+.5+.42*sin(uT*.8+6.28*vec2(hs(g),hs(g+9.)));float l=length(p-o);if(l<d){e=d;d=l;}else e=min(e,l);}return e-d;}
  void main(){float k=min(length(w.xz)-edge(atan(w.z,w.x)),length(w.xz-vec2(-17.6,.85))-5.);float n=fbm(w.xz*.5+uT*.05);vec3 c=mix(vec3(.36,.83,.80),vec3(.07,.50,.68),smoothstep(.2,6.,k+n));c=mix(c,vec3(.05,.36,.58),smoothstep(6.,30.,k));
  float v=1.-smoothstep(.0,.09,vor(w.xz*.75+n*.7));c+=v*.22*(1.-smoothstep(3.,26.,k));
  float wv=.5+.5*sin(k*3.4-uT*1.3+n*5.);float fo=smoothstep(.72,.95,wv)*(1.-smoothstep(.4,2.2,k))*smoothstep(.35,.6,fbm(w.xz*2.2+uT*.1)+.12);fo=max(fo,1.-smoothstep(-.02,.2,k-.12+(n-.5)*.35));
  vec3 e=normalize(cameraPosition-w);vec3 nn=normalize(vec3((ns(w.xz*2.+uT*.7)-.5)*.3,1.,(ns(w.zx*2.-uT*.6)-.5)*.3));float sp=pow(max(dot(reflect(-normalize(vec3(-.5,.62,.45)),nn),e),0.),90.);float fr=pow(1.-max(dot(nn,e),0.),4.);
  c=mix(c,vec3(.75,.90,.97),fr*.6)+sp*.8;c=mix(c,vec3(1.),fo*.9);c=mix(c,vec3(.72,.87,.93),smoothstep(28.,85.,length(w.xz)));gl_FragColor=vec4(c,mix(.78,1.,max(fo,smoothstep(.2,3.,k))));}`});
  const o=new T.Mesh(new T.CircleGeometry(88,64),m);o.rotation.x=-Math.PI/2;o.position.y=-.3;S.add(o)}

 // 木
 const bark=mats.Bark_NormalTree;bark.color.set('#c9a487');
 const tree=(n,x,z,s,c,r=0,p=S)=>{const g=new T.Group(),lf=leaf(c);parts(n).forEach(o=>{const m=new T.Mesh(o.geometry,/Bark/.test(o.material.name)?bark:/Pine/.test(o.material.name)?Object.assign(leaf(c),{map:mats.Leaves_Pine.map}):lf);m.castShadow=m.receiveShadow=true;g.add(m)});g.position.set(x,h(x,z)-.03,z);g.rotation.y=r;g.scale.setScalar(s);p.add(g);return g};
 tree('CommonTree_1',-5,-3.1,.62,'#5e8f22',.4);tree('CommonTree_2',5.1,-3,.64,'#6c9a26',2);tree('CommonTree_5',-6.6,-.1,.5,'#86a828',1);tree('CommonTree_3',2.9,-6.3,.56,'#4f8426',.2);tree('Pine_1',-2.9,-6.4,.6,'#3f7a35',0);tree('CommonTree_1',6.7,.5,.44,'#8fae2c',3);tree('Pine_5',.2,-7.1,.5,'#3b7238',1.2);
 // しげみ・岩・花
 const put=(n,items,mm,cast=true)=>parts(n).forEach(o=>scatter(S,o.geometry,mm&&mm[o.material.name]||o.material,items.map(i=>({...i,p:[i.p[0],h(i.p[0],i.p[1])+(i.p[2]||0),i.p[1]],r:[0,i.a||0,0]})),cast));
 const bl=leaf('#6f9a24',.02),bl2=leaf('#54852a',.02);[bl,bl2].forEach(m=>{});
 mats.Flowers.alphaTest=mats.Leaves.alphaTest=.4;mats.Flowers.side=mats.Leaves.side=T.DoubleSide;sway(mats.Flowers,.05,2);sway(mats.Leaves,.05,2);
 put('Bush_Common_Flowers',[{p:[-3.6,-4.1],s:.85},{p:[4,-4.4],s:.9,a:1},{p:[6,-1.5],s:.8,a:2},{p:[-6.2,1.7],s:.75,a:4}],{Leaves_NormalTree:bl});
 put('Bush_Common',[{p:[-5.9,-1.8],s:.9},{p:[3.5,-5.3],s:.8,a:2},{p:[-1.6,-5.8],s:.9,a:1},{p:[6.4,2.1],s:.7,a:1}],{Leaves_TwistedTree:bl2});
 mats.Rocks.color.set('#e9e4dc');put('Rock_Medium_1',[{p:[-6.1,3.2],s:.42},{p:[7.4,-1.7],s:.5,a:2},{p:[-7.6,-2.4],s:.45,a:1}]);put('Rock_Medium_3',[{p:[5.9,3.5],s:.36,a:1},{p:[-4,6.6],s:.3,a:3}]);
 const free=(x,z)=>!(Math.abs(x)<2.5&&z>-5&&z<-1.6)&&Math.hypot(x*.86,z-1.9)>3.15&&!(Math.abs(x)<.9&&z<1&&z>-2.6)&&Math.hypot(x,z)<edge(Math.atan2(z,x))-1.35;
 const spots=(n,lo,hi)=>{const o=[];while(o.length<n){const a=ran(0,6.283),r=Math.sqrt(rnd())*8.6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z))o.push({p:[x,z],s:ran(lo,hi),a:ran(0,6.28)})}return o};
 put('Flower_3_Group',spots(20,.24,.36),null,false);put('Flower_4_Group',spots(22,.2,.32),null,false);put('Clover_1',spots(26,.24,.4),null,false);put('Fern_1',spots(9,.1,.15),null,false);put('Plant_1',spots(12,.35,.5),null,false);
 mats.PathRocks.color.set('#fff2de');put('RockPath_Round_Small_1',[{p:[-.1,-1.7,.01],s:.62},{p:[-.2,-.3,.01],s:.62,a:2}]);put('RockPath_Round_Small_2',[{p:[.22,-1,.01],s:.62,a:1},{p:[.2,.45,.01],s:.6,a:3}]);
 // 草：1本ずつ
 {const g=new T.BufferGeometry(),w=.03;g.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,-w*.8,.45,.03,w*.8,.45,.03,0,1,.13],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,.2,0,1,.2,0,1,.2,0,1,.2,0,1,.2],3));g.setIndex([0,1,2,2,1,3,2,3,4]);
  const m=std('#fff',{roughness:.7,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader='uniform float uT;varying float gy;varying vec2 gw;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   gy=position.y;vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);gw=wp.xz;float wd=sin(uT*1.8+wp.x*.8+wp.z*.5)*.5+sin(uT*3.3+wp.x*2.1)*.22+.25;transformed.z+=wd*gy*gy*.42;`).replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=normalize(normalMatrix*vec3(0.,1.,0.));');
   s.fragmentShader='varying float gy;varying vec2 gw;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`float n=fbm(gw*1.3);vec3 b=mix(vec3(.12,.26,.035),vec3(.24,.39,.06),smoothstep(.3,.65,n));vec3 t=mix(vec3(.30,.52,.08),vec3(.62,.74,.17),smoothstep(.3,.7,fbm(gw*.7+3.)));diffuseColor.rgb=mix(b,t,gy*gy*.9+gy*.1)*vec3(.62,.66,.5);`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  const it=[];let guard=0;while(it.length<15000&&guard++<60000){const a=ran(0,6.283),r=Math.sqrt(rnd())*8.7,x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z))it.push({p:[x,h(x,z)-.02,z],r:[0,ran(0,6.28),0],s:[ran(.8,1.5),ran(.16,.36),1.1]})}
  scatter(S,g,m,it,false);
  // つぎの島の草
  const isle=new T.Group(),i2=[];isle.position.set(ISLE[0],0,ISLE[1]);S.add(isle);for(let i=0;i<3800;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/3800)*3.75,q=(i*.7548)%1,x=Math.cos(a)*r+(q-.5)*.12,z=Math.sin(a)*r;if(!(Math.abs(z)<.5&&x>-.5)&&Math.hypot(x,z)>1.15)i2.push({p:[x,hi(x,z)-.02,z],r:[0,q*6.28,0],s:[.8+q*.7,.16+((i*.5698)%1)*.18,1.1]})}scatter(isle,g,m,i2,false)}
 // 遠くの島
 [[-26,-40,1.5],[24,-46,1.9],[44,-30,1.3]].forEach(([x,z,s])=>{const g=new T.Group();const m=mesh(g,new T.SphereGeometry(4,24,12),std('#6d9a45'),0,-2.6,0);m.scale.y=.75;const b=mesh(g,new T.CylinderGeometry(4.3,4.8,.7,28),std('#dcc48f'),0,-.2,0);[m,b].forEach(o=>o.castShadow=false);['CommonTree_1','Pine_1','CommonTree_5'].forEach((n,i)=>{const t=tree(n,0,0,.45,'#5e8f2c',i,g);t.position.set((i-1)*1.7,.1,i%2*.8);t.children.forEach(c=>c.castShadow=false)});g.position.set(x,-.2,z);g.scale.setScalar(s);S.add(g)});
 // 光のつぶ
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:180},(_,i)=>i%3===1?ran(.2,3.4):ran(-7,7)),3)),new T.PointsMaterial({color:'#fff3b0',size:.05,transparent:true,opacity:.75,depthWrite:false}));S.add(dust);

 // ── 家 ──
 const home=new T.Group();home.position.set(0,0,-3.35);S.add(home);
 const tx=t=>{const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.needsUpdate=true;return c};
 const wood=std('#a87447',{roughness:.85,normalMap:tx(bark.normalMap),normalScale:new T.Vector2(.5,.5)}),dark=std('#6b4327',{roughness:.85,normalMap:wood.normalMap,normalScale:new T.Vector2(.6,.6)});
 const inst=std('#ffffff',{roughness:.82}),pal=(a)=>a[Math.floor(rnd()*a.length)];
 const base=new T.Group();home.add(base);
 {const it=[];const cols=['#9a958c','#aaa59a','#8a877f','#b5aea0'];for(let i=0;i<15;i++){const x=-1.72+i*.246;it.push({p:[x,.1,1.28],r:[ran(-.1,.1),ran(-.15,.15),ran(-.1,.1)],s:[1,ran(.85,1.15),1],c:pal(cols)},{p:[x,.1,-1.28],s:1,c:pal(cols)})}for(let i=0;i<10;i++){const z=-1.1+i*.246;it.push({p:[1.76,.1,z],r:[0,1.57+ran(-.1,.1),0],c:pal(cols)},{p:[-1.76,.1,z],r:[0,1.57+ran(-.1,.1),0],c:pal(cols)})}scatter(base,rb(.24,.26,.24,.06,3),inst,it);
  for(let i=0;i<12;i++)mesh(base,rb(.27,.08,2.5,.015),i%2?wood:std(pal(['#b07c4e','#9c6a3f']),{normalMap:wood.normalMap}),-1.52+i*.277,.2,0)}
 const site=new T.Group();home.add(site);[[-1.65,1.15],[1.65,1.15],[-1.65,-1.15],[1.65,-1.15]].forEach(p=>mesh(site,new T.CylinderGeometry(.05,.06,1.1,10),wood,p[0],.7,p[1]));
 const st=[0,1,2].map(()=>{const g=new T.Group();g.visible=false;home.add(g);return g});
 // 1：かべ・ドア・まど
 {const g=st[0],pl=std('#f3e2bd',{roughness:.95});mesh(g,rb(3.1,1.62,2.2,.03),pl,0,1.04,0);
  const beam=(w,hh,x,y,z,rz=0,ry=0,d=.12)=>{const m=mesh(g,rb(w,hh,d,.02),dark,x,y,z);m.rotation.set(0,ry,rz);return m};
  for(const z of[1.12,-1.12]){[-1.52,1.52,-.52,.52].forEach(x=>beam(.15,1.66,x,1.05,z));beam(3.2,.15,0,1.84,z);beam(1,.13,-1.02,.32,z);beam(1,.13,1.02,.32,z)}
  for(const x of[1.57,-1.57]){[-1.08,0,1.08].forEach(z=>beam(.15,1.66,x,1.05,z));beam(2.3,.15,x,1.84,0,0,1.57);beam(2.3,.13,x,.32,0,0,1.57);beam(1.75,.11,x,1.08,.54,.95*Math.sign(x),1.57,.08);beam(1.75,.11,x,1.08,-.54,-.95*Math.sign(x),1.57,.08)}
  // ドア
  const arch=(w,hh,d,m,z)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,hh);s.absarc(0,hh,w/2,0,Math.PI);const k=mesh(g,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:20}),m,0,.24,z);return k};
  arch(.86,.86,.06,std('#8b8780'),1.1);arch(.7,.86,.07,std('#3f7f86',{normalMap:wood.normalMap}),1.14);[-.21,-.07,.07,.21].forEach(x=>mesh(g,rb(.012,1.05,.02,.004),std('#28575d'),x,.8,1.235));[.5,1.02].forEach(y=>mesh(g,rb(.6,.06,.03,.01),std('#3a3a3d',{metalness:.7,roughness:.4}),0,y,1.24));mesh(g,new T.SphereGeometry(.04,14,10),std('#e0b34a',{metalness:.8,roughness:.3}),.24,.78,1.27);
  mesh(g,rb(1,.1,.4,.03),std('#a39d92'),0,.2,1.42);
  // まど
  const glass=std('#ffdf94',{emissive:'#ffb648',emissiveIntensity:.35,roughness:.15});
  for(const x of[-1.02,1.02]){mesh(g,rb(.54,.58,.05,.02),glass,x,1.12,1.11);[[.64,.08,0,.31],[.64,.08,0,-.31]].forEach(p=>mesh(g,rb(p[0],p[1],.1,.02),wood,x+p[2],1.12+p[3],1.15));[-.29,.29].forEach(k=>mesh(g,rb(.07,.62,.1,.02),wood,x+k,1.12,1.15));mesh(g,rb(.04,.56,.06,.01),wood,x,1.12,1.15);mesh(g,rb(.5,.04,.06,.01),wood,x,1.12,1.15);
   mesh(g,rb(.7,.16,.2,.03),dark,x,.72,1.24);parts('Flower_3_Group').forEach(o=>[-.2,0,.2].forEach((k,i)=>{const f=mesh(g,o.geometry,o.material,x+k,.74,1.26);f.scale.setScalar(.16);f.rotation.y=i*2+x}))}
  // ランプ
  const lp=new T.Group();lp.position.set(.62,1.45,1.3);g.add(lp);mesh(lp,rb(.03,.03,.24,.008),dark,0,.14,-.06);mesh(lp,new T.CylinderGeometry(.05,.065,.13,6),std('#ffe6a6',{emissive:'#ffb648',emissiveIntensity:1.6}));mesh(lp,new T.ConeGeometry(.09,.08,6),std('#3a3a3d'),0,.1,0)}
 // 2：やね（かわらを1まいずつ）
 let roofI;const roofCols=[['#b5472f','#c4553a','#a53d2a','#cf6446'],['#2f6f94','#3a80a6','#285f82','#4b90b4'],['#6d4a92','#7d58a4','#5e3f80','#8c68b2'],['#3e7a4e','#4a8a5a','#336a42','#5a9a68']];
 {const g=st[1],an=.82,L=2.05,it=[];const tri=new T.Shape();tri.moveTo(-1.62,0);tri.lineTo(1.62,0);tri.lineTo(0,1.68);[1.02,-1.08].forEach(z=>{const m=mesh(g,new T.ExtrudeGeometry(tri,{depth:.06,bevelEnabled:false}),std('#f3e2bd'),0,1.88,z)});
  const bm=(w,x,y,rz,z)=>{mesh(g,rb(w,.12,.1,.02),dark,x,y,z).rotation.z=rz};[1.14,-1.12].forEach(z=>{bm(1.6,0,2.45,0,z);bm(1.3,0,2.5,1.57,z)});
  for(const s of[-1,1]){const d=mesh(g,rb(L,.08,2.86,.02),dark,s*(Math.cos(an)*L/2-.02),3.66-Math.sin(an)*L/2,0);d.rotation.z=-s*an;
   for(let r=0;r<11;r++)for(let k=0;k<13;k++){const t=(r+.55)/11*L,off=r%2*.115;it.push({p:[s*(Math.cos(an)*t+Math.sin(an)*.07),3.68-Math.sin(an)*t+Math.cos(an)*.07,-1.44+k*.232+off],r:[ran(-.03,.03),0,-s*(an-.13)+ran(-.02,.02)],s:[1,1,ran(.94,1.04)]})}
   for(const z of[1.46,-1.46]){const e=mesh(g,rb(L+.05,.16,.09,.02),wood,s*(Math.cos(an)*L/2),3.7-Math.sin(an)*L/2,z);e.rotation.z=-s*an}}
  roofI=scatter(g,rb(.27,.06,.22,.022,2),inst,it);for(let i=0;i<12;i++){const m=mesh(g,new T.CylinderGeometry(.1,.1,.26,12,1,false,0,Math.PI),wood,0,3.72,-1.38+i*.252);m.rotation.set(Math.PI/2,Math.PI/2,0,'XYZ')}
  mesh(g,new T.CylinderGeometry(.22,.22,.08,28),wood,0,2.95,1.17).rotation.x=Math.PI/2;mesh(g,new T.CylinderGeometry(.16,.16,.09,28),std('#ffdf94',{emissive:'#ffb648',emissiveIntensity:.35}),0,2.95,1.18).rotation.x=Math.PI/2;mesh(g,rb(.03,.32,.03,.008),wood,0,2.95,1.24);mesh(g,rb(.32,.03,.03,.008),wood,0,2.95,1.24)}
 const setRoof=n=>{const c=new T.Color();seed=99;for(let i=0;i<roofI.count;i++)roofI.setColorAt(i,c.set(pal(roofCols[n])));roofI.instanceColor.needsUpdate=true};roofI.setColorAt(0,new T.Color('#fff'));setRoof(0);
 // 3：えんとつ・さく・花・けむり
 const smoke=[];{const g=st[2],it=[],cols=['#a08c7c','#b39c89','#8d7b6d','#c0aa95'];for(let y=0;y<8;y++)for(let k=0;k<4;k++){const a=k*Math.PI/2+(y%2?.0:.0),o=y%2?.07:-.07;it.push({p:[.98+Math.cos(a)*.15-Math.sin(a)*o,2.6+y*.17,-.45+Math.sin(a)*.15+Math.cos(a)*o],r:[ran(-.04,.04),-a+1.57,0],c:pal(cols)})}scatter(g,rb(.27,.16,.16,.03,2),inst,it);mesh(g,rb(.56,.1,.56,.03),std('#8a857c'),.98,3.98,-.45);
  const pk=(x,z,r=0)=>{const o=mesh(g,rb(.11,.62,.05,.02),std('#f4ead6'),x,.3,z);o.rotation.y=r;const c=mesh(g,new T.ConeGeometry(.075,.1,4),std('#f4ead6'),x,.65,z);c.rotation.y=r+.785;c.scale.z=.5};
  for(const s of[-1,1]){for(let i=0;i<7;i++)pk(s*(.85+i*.23),2,0);[.2,.45].forEach(y=>mesh(g,rb(1.55,.06,.03,.01),std('#e6d9bf'),s*1.54,y,1.97));for(let i=1;i<5;i++)pk(s*2.24,2-i*.23,1.57)}
  parts('Flower_4_Group').forEach(o=>[-1.9,-1.45,-1.05,1.05,1.45,1.9].forEach((x,i)=>{const f=mesh(g,o.geometry,o.material,x,0,1.68);f.scale.setScalar(.27);f.rotation.y=i*1.3}));
  for(let i=0;i<7;i++){const m=new T.Mesh(new T.SphereGeometry(.16,14,10),new T.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.6,roughness:1,depthWrite:false}));g.add(m);smoke.push(m)}}
 const tick=(t,calm)=>{time.value=calm?0:t;smoke.forEach((m,i)=>{const k=((calm?0:t*.22)+i/7)%1;m.position.set(.98+k*k*.7,4.1+k*1.5,-.45+k*.2);m.scale.setScalar(.45+k*1.5);m.material.opacity=.55*(1-k)*Math.min(1,k*6)});if(!calm){dust.position.y=Math.sin(t*.4)*.25;dust.rotation.y=t*.02}};
 return{home,st,site,setRoof,tick,wood,dark,sun,tree,mats,parts,h}}
return{make,mesh,rb,std,scatter,edge,h,hi,ISLE}})();
