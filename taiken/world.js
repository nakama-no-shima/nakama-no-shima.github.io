// 島・海・空・家・草木。World.make(gltf) で組み立てる
const T=THREE;T.ColorManagement.legacyMode=false;
const World=(()=>{
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ran=(a,b)=>a+rnd()*(b-a);
// yoru＝空と海の暗さ（花火のときも）、ban＝夜の時間（月・月あかり・ほたる）
const yoru={value:0},ban={value:0},time={value:0},V=(x,y,z)=>new T.Vector3(x,y,z);
// edge0＝はじめの広さ、hiroi＝右と手前へ広げた分（西の橋と、うしろの とうだいの所は広げない）。海の fragmentShader にも同じ式がある
const edge0=a=>8.4+.45*Math.sin(3*a+.6)+.3*Math.sin(5*a+2)+.15*Math.sin(9*a),hiroi=a=>{const t=Math.max(0,Math.min(1,Math.cos(a-.7)+.25));return 6.5*t*t*(3-2*t)},edge=a=>edge0(a)+hiroi(a);
const HIRO=[8.7,5];
const h=(x,z)=>{const r=Math.hypot(x,z),k=r-edge(Math.atan2(z,x));const base=.05*Math.sin(x*1.3)*Math.sin(z*1.1)*Math.min(1,Math.max(0,(r-3.5)/2));return k<-1.3?base:base-Math.pow((k+1.3)/2.3,1.5)*.62};
// 島 [まんなか x, z, 半径]：自分の島、つぎの島（はし）、お花の島・森の島（船）。hi＝その島のまんなかから見た高さ。US＝海に知らせる島（まだ行けない島は 遠くにしておく）
const SIMA=[[0,0,0],[-19.6,.85,7],[-24,30,7],[14,40,7]],ISLE=SIMA[1],US={value:[new T.Vector3(...ISLE),new T.Vector3(999,999,0),new T.Vector3(999,999,0)]},hi=(x,z)=>{const k=Math.hypot(x,z)-7;return k<-1.3?.04*Math.sin(x*1.4)*Math.sin(z*1.2):-Math.pow((k+1.3)/2.3,1.5)*.62};
const NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.;a*=.5;}return s;}
`;
// 海の色と 波の線。海の面と、水の中の生き物（umi.js）の両方で使う
const UMI=NOISE+`
  uniform vec3 uS[3];
  float edge(float a){float t=clamp(cos(a-.7)+.25,0.,1.);return 6.5*t*t*(3.-2.*t)+8.4+.45*sin(3.*a+.6)+.3*sin(5.*a+2.)+.15*sin(9.*a);}
  float vor(vec2 p){vec2 i=floor(p);float d=1.,e=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=i+vec2(x,y);vec2 o=g+.5+.42*sin(uT*.8+6.28*vec2(hs(g),hs(g+9.)));float l=length(p-o);if(l<d){e=d;d=l;}else e=min(e,l);}return e-d;}
  vec3 umiSoko(float k,float n){vec3 c=mix(vec3(.36,.83,.80),vec3(.07,.50,.68),smoothstep(.2,6.,k+n));c=mix(c,vec3(.05,.36,.58),smoothstep(6.,30.,k));return c;}
  vec3 umiIro(vec2 q,out float k,out float n){k=length(q)-edge(atan(q.y,q.x));for(int i=0;i<3;i++)k=min(k,length(q-uS[i].xy)-uS[i].z);n=fbm(q*.5+uT*.05);vec3 c=umiSoko(k,n);float v=1.-smoothstep(.0,.09,vor(q*.75+n*.7));c+=v*.22*(1.-smoothstep(3.,26.,k));return c;}`;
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
 const sky=new T.Mesh(new T.SphereGeometry(90,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:time,uN:yoru,uB:ban},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float uT,uN,uB;${NOISE}
 void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.80,.93,.97),vec3(.24,.58,.88),pow(y,.5));vec2 p=n.xz/(n.y+.22)*1.5+uT*.006;float f=smoothstep(.5,.78,fbm(p));float s=fbm(p+.25);c=mix(c,mix(vec3(.80,.88,.95),vec3(1.),smoothstep(.3,.6,s)),f*smoothstep(.0,.12,n.y));
 c+=vec3(1.,.8,.5)*pow(max(dot(n,normalize(vec3(-.5,.62,.45))),0.),24.)*.22;vec3 nn=mix(vec3(.13,.19,.42),vec3(.03,.05,.17),pow(y,.6));vec2 q=vec2(atan(n.x,n.z)*22.,n.y*30.);float hs=fract(sin(dot(floor(q),vec2(12.9898,78.233)))*43758.5453);nn+=vec3(1.,.96,.82)*step(.86,hs)*smoothstep(.1,.02,length(fract(q)-.3-.4*fract(hs*vec2(37.,91.))))*(.35+.65*fract(hs*53.));{float md=max(dot(n,normalize(vec3(-.50,.45,-.80))),0.);nn+=vec3(.30,.36,.55)*pow(md,90.)*.55*uB;nn=mix(nn,vec3(1.,.96,.80)*(.86+.14*smoothstep(.35,.65,fbm(n.xy*26.))),smoothstep(.99885,.9990,md)*uB);}c=mix(c,nn,uN);gl_FragColor=vec4(c,1.);}`}));S.add(sky);
 {const s2=new T.Scene();s2.add(sky.clone());const gnd=new T.Mesh(new T.CircleGeometry(80,24),new T.MeshBasicMaterial({color:'#7ea35a'}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;s2.add(gnd);const pm=new T.PMREMGenerator(re);S.environment=S.userData.hiru=pm.fromScene(s2,.03).texture;yoru.value=1;gnd.material.color.set('#5b7ab4');s2.add(new T.Mesh(new T.SphereGeometry(85,16,12),new T.MeshBasicMaterial({color:'#5f7bc4',side:T.BackSide})));S.userData.yoru=pm.fromScene(s2,.03).texture;yoru.value=0}
 S.fog=new T.Fog('#c3e2ee',30,95);
 const sun=new T.DirectionalLight('#ffe2b0',2.9);sun.position.set(-8,12,7.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-9,near:1,far:34});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=3;S.add(sun,sun.target);

 // 地面
 const land=(ef,hf,RR,ox,oz,dk)=>{const RA=Math.round(RR*3.6),AN=RR>10?180:110,pos=[],uv=[],ix=[];for(let i=0;i<=RA;i++)for(let j=0;j<=AN;j++){const r=i/RA*RR,a=j/AN*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;pos.push(x,hf(x,z),z);uv.push(r-ef(a),0)}
  for(let i=0;i<RA;i++)for(let j=0;j<AN;j++){const a=i*(AN+1)+j,b=a+AN+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=std('#fff',{roughness:.95});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 wP;varying float eD;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;eD=uv.x;').replace('#include <uv_pars_vertex>','#include <uv_pars_vertex>');
   s.fragmentShader='varying vec3 wP;varying float eD;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`float n=fbm(wP.xz*1.3),n2=fbm(wP.xz*7.);
   vec3 gr=mix(vec3(.13,.27,.04),vec3(.27,.42,.07),smoothstep(.3,.65,n));gr*=.82+.36*n2;
   vec3 dirt=mix(vec3(.40,.27,.14),vec3(.56,.41,.23),n2);
   float pl=length((wP.xz-vec2(0.,1.9))*vec2(.86,1.));float pm=1.-smoothstep(2.35,3.,pl+(n-.5)*1.3);float pt=1.-smoothstep(.45,.8,abs(wP.x+.25*sin(wP.z*1.7))+(n-.5)*.5);pt*=step(-2.6,wP.z)*step(wP.z,1.);pm=max(pm,pt);
   pm=max(pm,1.-smoothstep(1.7,2.3,length((wP.xz-vec2(8.7,5.))*vec2(.9,1.))+(n-.5)*1.2));{vec2 a=vec2(2.4,2.7),b=vec2(7.2,4.4),q=wP.xz-a,d=b-a;float u=clamp(dot(q,d)/dot(d,d),0.,1.);pm=max(pm,1.-smoothstep(.35,.7,length(q-d*u+vec2(0.,.28*sin(u*6.)))+(n-.5)*.5));}
   vec3 c=mix(gr,dirt,pm*${dk});
   vec3 sand=mix(vec3(.78,.62,.38),vec3(.92,.79,.55),n2);c=mix(c,sand,smoothstep(-1.5,-1.1,eD+(n-.5)*.9));c*=mix(1.,.62,smoothstep(.0,.5,eD));diffuseColor.rgb=c*.72;`)};
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.position.set(ox,0,oz);S.add(o);return o};land(edge,h,19.5,0,0,'.85');const simaG=[],kusa=[];land(()=>7,hi,9.5,ISLE[0],ISLE[1],'.0');

 // 海
 {const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:time,uS:US,uN:yoru,uB:ban},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`varying vec3 w;uniform float uT,uN,uB;${UMI}
  void main(){float k,n;vec3 c=umiIro(w.xz,k,n);
  float wv=.5+.5*sin(k*3.4-uT*1.3+n*5.);float fo=smoothstep(.72,.95,wv)*(1.-smoothstep(.4,2.2,k))*smoothstep(.35,.6,fbm(w.xz*2.2+uT*.1)+.12);fo=max(fo,1.-smoothstep(-.02,.2,k-.12+(n-.5)*.35));
  vec3 e=normalize(cameraPosition-w);vec3 nn=normalize(vec3((ns(w.xz*2.+uT*.7)-.5)*.3,1.,(ns(w.zx*2.-uT*.6)-.5)*.3));float sp=pow(max(dot(reflect(-normalize(vec3(-.5,.62,.45)),nn),e),0.),90.);float fr=pow(1.-max(dot(nn,e),0.),4.);
  c=mix(c,vec3(.75,.90,.97),fr*.6)+sp*.8;c=mix(c,vec3(1.),fo*.9);c=mix(c,vec3(.72,.87,.93),smoothstep(28.,85.,length(w.xz)));{float mp=pow(max(dot(reflect(-normalize(vec3(-.50,.45,-.80)),nn),e),0.),150.)*(1.-smoothstep(10.,34.,length(w.xz)));c=mix(c,c*vec3(.15,.27,.50)+vec3(1.,.93,.70)*mp*.4*uB,uN);}gl_FragColor=vec4(c,mix(.78,1.,max(fo,smoothstep(.2,3.,k))));}`});
  const o=new T.Mesh(new T.CircleGeometry(88,64),m);o.rotation.x=-Math.PI/2;o.position.y=-.3;S.add(o)}

 // 木
 const bark=mats.Bark_NormalTree;bark.color.set('#c9a487');
 const tree=(n,x,z,s,c,r=0,p=S)=>{const g=new T.Group(),lf=leaf(c);parts(n).forEach(o=>{const m=new T.Mesh(o.geometry,/Bark/.test(o.material.name)?bark:/Pine/.test(o.material.name)?Object.assign(leaf(c),{map:mats.Leaves_Pine.map}):lf);m.castShadow=m.receiveShadow=true;g.add(m)});g.position.set(x,h(x,z)-.03,z);g.rotation.y=r;g.scale.setScalar(s);p.add(g);return g};
 const trees=[tree('CommonTree_1',-5,-3.1,.62,'#5e8f22',.4),tree('CommonTree_2',5.1,-3,.64,'#6c9a26',2),tree('CommonTree_5',-6.6,-.1,.5,'#86a828',1),tree('CommonTree_3',2.9,-6.3,.56,'#4f8426',.2),tree('Pine_1',-2.9,-6.4,.6,'#3f7a35',0),tree('CommonTree_1',6.7,.5,.44,'#8fae2c',3),tree('Pine_5',.2,-7.1,.5,'#3b7238',1.2),
  tree('CommonTree_2',9.6,-2.9,.62,'#6c9a26',1.1),tree('Pine_1',11.6,-1.2,.58,'#3f7a35',2.2),tree('CommonTree_5',13.4,-.8,.56,'#86a828',.6),tree('CommonTree_3',10.3,-4.1,.5,'#4f8426',2.6),tree('Pine_5',7.7,-4.1,.5,'#3b7238',.3),tree('CommonTree_1',6.2,-5.2,.46,'#8fae2c',1.7)];
 // しげみ・岩・花
 const sets=[],put=(n,items,mm,cast=true)=>sets.push({items,ms:parts(n).map(o=>scatter(S,o.geometry,mm&&mm[o.material.name]||o.material,items.map(i=>({...i,p:[i.p[0],h(i.p[0],i.p[1])+(i.p[2]||0),i.p[1]],r:[0,i.a||0,0]})),cast))});
 const bl=leaf('#6f9a24',.02),bl2=leaf('#54852a',.02);[bl,bl2].forEach(m=>{});
 mats.Flowers.alphaTest=mats.Leaves.alphaTest=.4;mats.Flowers.side=mats.Leaves.side=T.DoubleSide;sway(mats.Flowers,.05,2);sway(mats.Leaves,.05,2);
 put('Bush_Common_Flowers',[{p:[-3.6,-4.1],s:.85},{p:[4,-4.4],s:.9,a:1},{p:[6,-1.5],s:.8,a:2},{p:[-6.2,1.7],s:.75,a:4}],{Leaves_NormalTree:bl});
 put('Bush_Common',[{p:[-5.9,-1.8],s:.9},{p:[3.5,-5.3],s:.8,a:2},{p:[-1.6,-5.8],s:.9,a:1},{p:[6.4,2.1],s:.7,a:1}],{Leaves_TwistedTree:bl2});
 mats.Rocks.color.set('#e9e4dc');put('Rock_Medium_1',[{p:[-6.1,3.2],s:.42},{p:[7.4,-1.7],s:.5,a:2},{p:[-7.6,-2.4],s:.45,a:1}]);put('Rock_Medium_3',[{p:[5.9,3.5],s:.36,a:1},{p:[-4,6.6],s:.3,a:3}]);
 const free=(x,z)=>!(Math.abs(x)<2.75&&z>-5&&z<-1.15)&&Math.hypot(x*.86,z-1.9)>3.15&&!(Math.abs(x)<.9&&z<1&&z>-2.6)&&Math.hypot(x,z)<edge0(Math.atan2(z,x))-1.35,HM=(x,z)=>Math.hypot((x-HIRO[0])*.9,z-HIRO[1]),mich=(x,z)=>{const u=Math.max(0,Math.min(1,((x-2.4)*4.8+(z-2.7)*1.7)/25.93));return Math.hypot(x-2.4-4.8*u,z-2.7-1.7*u+.28*Math.sin(u*6))},free2=(x,z)=>{const a=Math.atan2(z,x),r=Math.hypot(x,z);return r<edge(a)-1.35&&r>=edge0(a)-1.35&&HM(x,z)>2.15&&mich(x,z)>.6};
 const spots=(n,lo,hi)=>{const o=[];while(o.length<n){const a=ran(0,6.283),r=Math.sqrt(rnd())*8.6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z))o.push({p:[x,z],s:ran(lo,hi),a:ran(0,6.28)})}return o};
 put('Flower_3_Group',spots(20,.24,.36),null,false);put('Flower_4_Group',spots(22,.2,.32),null,false);put('Clover_1',spots(26,.24,.4),null,false);put('Fern_1',spots(9,.1,.15),null,false);put('Plant_1',spots(12,.35,.5),null,false);
 mats.PathRocks.color.set('#fff2de');put('RockPath_Round_Small_1',[{p:[-.1,-1.7,.01],s:.62},{p:[-.2,-.3,.01],s:.62,a:2}]);put('RockPath_Round_Small_2',[{p:[.22,-1,.01],s:.62,a:1},{p:[.2,.45,.01],s:.6,a:3}]);
 // 広げた土地：しげみ・岩・花の束
 put('Bush_Common_Flowers',[{p:[10.7,-2.2],s:.85,a:1},{p:[13.2,3.3],s:.8,a:3}],{Leaves_NormalTree:bl});put('Bush_Common',[{p:[8.7,-3.6],s:.85,a:2},{p:[12.7,7],s:.8}],{Leaves_TwistedTree:bl2});put('Rock_Medium_1',[{p:[12.3,-.3],s:.45,a:1}]);put('Rock_Medium_3',[{p:[6.2,10.9],s:.34,a:2}]);
 const taba=(n,L)=>put(n,L.map(([x,z],i)=>({p:[x,z],s:.27+(i%3)*.03,a:i*1.9})),null,false);taba('Flower_3_Group',[[6.6,.4],[8.2,1.3],[11.3,3.1],[5.4,8.3],[9.8,8.4],[2.2,9.6],[-1.4,9.1],[10.6,.6]]);taba('Flower_4_Group',[[7.4,1.9],[11.6,4.9],[7,7.7],[10.9,7],[3.8,10.4],[.5,8.3],[9.1,-.9],[-3.4,8.4]]);
 {const it=[];for(let i=0;i<70;i++){const a=-.7+((i*.618)%1)*2.9,r=8+((i*.7549)%1)*5.6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(free2(x,z))it.push({p:[x,h(x,z),z],s:.24+(i%4)*.04,r:[0,i,0]})}parts('Clover_1').forEach(o=>scatter(S,o.geometry,o.material,it,false))}
 // みんなの広場：丸いテーブルと切りかぶ
 {const g=new T.Group();g.position.set(HIRO[0],h(...HIRO),HIRO[1]);S.add(g);const wd=std('#b98350',{roughness:.8}),wt=std('#d9b27c',{roughness:.75}),bk=bark;mesh(g,new T.CylinderGeometry(.13,.2,.4,18),bk,0,.2,0);mesh(g,new T.CylinderGeometry(.62,.6,.08,36),wd,0,.43,0);mesh(g,new T.CylinderGeometry(.56,.56,.012,36),wt,0,.475,0);for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.6,x=Math.cos(a)*1.12,z=Math.sin(a)*1.12;mesh(g,new T.CylinderGeometry(.19,.22,.27,18),bk,x,.135,z);mesh(g,new T.CylinderGeometry(.18,.18,.012,18),wt,x,.275,z)}}
 // 草：1本ずつ
 {const g=new T.BufferGeometry(),w=.03;g.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,-w*.8,.45,.03,w*.8,.45,.03,0,1,.13],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,.2,0,1,.2,0,1,.2,0,1,.2,0,1,.2],3));g.setIndex([0,1,2,2,1,3,2,3,4]);
  const m=std('#fff',{roughness:.7,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader='uniform float uT;varying float gy;varying vec2 gw;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   gy=position.y;vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);gw=wp.xz;float wd=sin(uT*1.8+wp.x*.8+wp.z*.5)*.5+sin(uT*3.3+wp.x*2.1)*.22+.25;transformed.z+=wd*gy*gy*.42;`).replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=normalize(normalMatrix*vec3(0.,1.,0.));');
   s.fragmentShader='varying float gy;varying vec2 gw;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`float n=fbm(gw*1.3);vec3 b=mix(vec3(.12,.26,.035),vec3(.24,.39,.06),smoothstep(.3,.65,n));vec3 t=mix(vec3(.30,.52,.08),vec3(.62,.74,.17),smoothstep(.3,.7,fbm(gw*.7+3.)));diffuseColor.rgb=mix(b,t,gy*gy*.9+gy*.1)*vec3(.62,.66,.5);`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  const it=[];let guard=0;while(it.length<15000&&guard++<60000){const a=ran(0,6.283),r=Math.sqrt(rnd())*8.7,x=Math.cos(a)*r,z=Math.sin(a)*r;if(free(x,z))it.push({p:[x,h(x,z)-.02,z],r:[0,ran(0,6.28),0],s:[ran(.8,1.5),ran(.16,.36),1.1]})}
  for(let i=0,n=0;i<26000&&n<11000;i++){const a=-1.05+((i*.61803)%1)*3.7,r=Math.sqrt(40+((i*.75488)%1)*170),x=Math.cos(a)*r+Math.sin(i)*.1,z=Math.sin(a)*r+Math.cos(i*1.7)*.1;if(free2(x,z)){n++;it.push({p:[x,h(x,z)-.02,z],r:[0,i*2.4,0],s:[.8+((i*.37)%1)*.8,.16+((i*.5698)%1)*.2,1.1]})}}
  scatter(S,g,m,it,false);
  // 船で行く島と、つぎの島の草。行けるようになった島だけ作る。近くにいるときだけ草を見せる（scene.js）
  const kusaS=(n,ok)=>{const[ox,oz]=SIMA[n],q=new T.Group(),i2=[];q.position.set(ox,0,oz);S.add(q);kusa[n]=q;for(let i=0;i<8200;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/8200)*5.75,b=(i*.7548)%1,x=Math.cos(a)*r+(b-.5)*.12,z=Math.sin(a)*r;if(ok(x,z))i2.push({p:[x,hi(x,z)-.02,z],r:[0,b*6.28,0],s:[.8+b*.7,.16+((i*.5698)%1)*.18,1.1]})}scatter(q,g,m,i2,false)};
  kusaS(1,(x,z)=>!(Math.abs(z)<.5&&x>.5)&&Math.hypot(x-.3,z-1.9)>1.15);
  simaG.kusa=kusaS}
 // n＝行ける島の数。はじめて行ける島は ここで地面・木・花を作る
 const simas=n=>{for(const i of[2,3]){const on=n>i;if(on&&!simaG[i]){const[ox,oz]=SIMA[i],L=[land(()=>7,hi,9.5,ox,oz,'.0')],G=new T.Group(),ki=(k,x,z,s,c,r)=>{const o=tree(k,0,0,s,c,r,G);o.position.set(x,hi(x,z)-.03,z)},oku=(k,l,s0,ds,mm,cast=false)=>parts(k).forEach(o=>scatter(cast?G:kusa[i],o.geometry,mm&&mm[o.material.name]||o.material,l.map(([x,z],j)=>({p:[x,hi(x,z),z],s:s0+(j%4)*ds,r:[0,j*2.1,0]})),cast));G.position.set(ox,0,oz);S.add(G);L.push(G);
   simaG.kusa(i,(x,z)=>Math.hypot(x,z)>.5);L.push(kusa[i]);const maru=(N,r0,r1,q)=>Array.from({length:N},(_,j)=>{const a=j*2.39996+q,r=r0+((j*.618)%1)*(r1-r0);return[Math.cos(a)*r,Math.sin(a)*r]}).filter(([x,z])=>!(BASE[i]||[]).some(([a,b])=>Math.hypot(x-a,z-b)<1.25));
   // さくら：葉の かげが 茶色く見えないように、少し光らせる
   if(i===2){const ki2=(...q)=>{ki(...q);G.children[G.children.length-1].children.forEach(o=>{const m=o.material;if(m!==bark){m.color.setRGB(.95,.3,.5);m.emissive.set('#d9708f');m.emissiveIntensity=.55}})};
    ki2('CommonTree_5',-1.7,-5.6,.44,'#f0a3bd',1);ki2('CommonTree_1',1.9,-5.7,.4,'#f4b0c6',3);ki2('CommonTree_2',-5.6,-1.6,.42,'#f0a3bd',2);oku('Flower_3_Group',maru(46,.7,5.5,0),.25,.05);oku('Flower_4_Group',maru(46,.7,5.5,1.3),.23,.05);oku('Clover_1',maru(20,.5,5.4,2.2),.26,.05);oku('Bush_Common_Flowers',[[5.6,-1.2],[-3.9,-4.3],[4.1,-4.2],[-5.5,2.6]],.7,.06,{Leaves_NormalTree:bl},true)}
   else{ki('Pine_1',-2,-5.5,.56,'#3f7a35',1);ki('Pine_5',.1,-6,.5,'#3b7238',3);ki('CommonTree_3',2.1,-5.5,.5,'#4f8426',2);ki('Pine_1',-5.4,-2.2,.52,'#3f7a35',4);ki('Pine_5',5.4,-2.3,.5,'#3b7238',5);ki('CommonTree_2',-5.7,1.4,.42,'#6c9a26',2);oku('Fern_1',maru(24,.9,5.4,0),.13,.02);oku('Plant_1',maru(16,.9,5.4,1),.36,.05);oku('Rock_Medium_1',[[4.9,2.6],[-3.6,4.2]],.4,.1,0,true);oku('Rock_Medium_3',[[5.3,1.7]],.3,.1,0,true);oku('Bush_Common',[[3.9,-4.3],[-3.9,-4.2]],.75,.1,{Leaves_TwistedTree:bl2},true)}
   simaG[i]=L}
  if(simaG[i])simaG[i].forEach(o=>o.visible=on);US.value[i-1].set(...(on?SIMA[i]:[999,999,0]))}};
 // 家の場所（島のまんなかから）。花や草を よける
 const BASE={2:[[3.1,-2.9],[0,-4],[-3.1,-2.9],[-4.1,.5]],3:[[2.7,-3.1],[-.6,-4],[-3.7,-2.1]]};
 // 遠くの島
 [[-26,-40,1.5],[24,-46,1.9],[44,-30,1.3]].forEach(([x,z,s])=>{const g=new T.Group();const m=mesh(g,new T.SphereGeometry(4,24,12),std('#6d9a45'),0,-2.6,0);m.scale.y=.75;const b=mesh(g,new T.CylinderGeometry(4.3,4.8,.7,28),std('#dcc48f'),0,-.2,0);[m,b].forEach(o=>o.castShadow=false);['CommonTree_1','Pine_1','CommonTree_5'].forEach((n,i)=>{const t=tree(n,0,0,.45,'#5e8f2c',i,g);t.position.set((i-1)*1.7,.1,i%2*.8);t.children.forEach(c=>c.castShadow=false)});g.position.set(x,-.2,z);g.scale.setScalar(s);S.add(g)});
 // 光のつぶ
 const maru=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,1,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.35,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new T.CanvasTexture(c)})();
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:180},(_,i)=>i%3===1?ran(.2,3.4):ran(-7,7)),3)),new T.PointsMaterial({color:'#fff3b0',map:maru,size:.06,transparent:true,opacity:.75,depthWrite:false}));S.add(dust);

 // ── 家 ──
 const home=new T.Group();home.position.set(0,0,-3.35);S.add(home);
 const tx=t=>{const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.needsUpdate=true;return c};
 const wood=std('#a87447',{roughness:.85,normalMap:tx(bark.normalMap),normalScale:new T.Vector2(.5,.5)}),dark=std('#6b4327',{roughness:.85,normalMap:wood.normalMap,normalScale:new T.Vector2(.6,.6)});
 const house=House.make(home,{wood,dark,mats,parts});
 const HOTA=new T.Color('#d4ff5c'),tick=(t,calm)=>{time.value=calm?0:t;house.tick(t,calm);if(!calm){dust.position.y=Math.sin(t*.4)*.25;dust.rotation.y=t*.02}const b=ban.value;dust.material.color.set('#fff3b0').lerp(HOTA,b);dust.material.size=.06+.12*b;dust.material.opacity=.75+(calm?0:.25*Math.sin(t*1.7)*b)};
 return{simas,kusa,trees,sets,home,house,tick,wood,dark,sun,tree,mats,parts,h}}
// 動かない部品を、材質ごとに1つの形へまとめる（スマホで重くならないように）。動く物は userData.move を付けておく
const bake=(g,ok=()=>true)=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),lots=new Map();
 (function look(o){for(const c of o.children){if(c.userData.move){if(c.isGroup&&g!==c)bake(c,ok);continue}if(c.isMesh&&!c.isInstancedMesh&&!c.renderOrder&&ok(c.material)){const k=c.material.uuid+c.castShadow;lots.has(k)||lots.set(k,[]);lots.get(k).push(c)}look(c)}})(g);
 for(const l of lots.values()){if(l.length<2)continue;const P=[],N=[],U=[];for(const m of l){const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(inv.clone().multiply(m.matrixWorld));const a=q.attributes,n=a.position.count;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)N.push(v);if(a.uv)for(const v of a.uv.array)U.push(v);else for(let i=0;i<n*2;i++)U.push(0);m.parent.remove(m)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));mesh(g,q,l[0].material).castShadow=l[0].castShadow}};
return{yoru,ban,make,bake,mesh,rb,std,scatter,edge,edge0,hiroi,HIRO,UMI,US,h,hi,ISLE,SIMA}})();
