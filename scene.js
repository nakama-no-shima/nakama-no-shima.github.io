// 3Dの舞台：キャラクター、仲間、カメラ、ならべる、はこぶ。画面の流れは ui.js
const Scene=(()=>{
const $=i=>document.getElementById(i),{mesh,rb,std}=World,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let wear=0,busy=false,W,D,B,open=false,shot=null,kindNow='';const hook={walk(){}};
const view=$('view'),re=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
let pr=Math.min(devicePixelRatio,2);re.setPixelRatio(pr);re.outputEncoding=T.sRGBEncoding;re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=.8;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;view.prepend(re.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.2,200);

// ── キャラクター ──
const HERO=[['rogue','旅人'],['mage','まほうつかい'],['barbarian','くまの戦士'],['knight','きし']];
const me=new T.Group();S.add(me);me.position.set(0,0,1.5);const heroes=[];let clips={},cur='';
function addHero(i,g){const o=g.scene;o.scale.setScalar(.62);o.visible=false;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.material.metalness=0;m.material.roughness=.72}});me.add(o);const mx=new T.AnimationMixer(o),ac={};for(const n in clips)ac[n]=mx.clipAction(clips[n]);heroes[i]={o,mx,ac}}
// 男の子・女の子：頭を入れかえる。女の子は旅人の長い髪、男の子はきしの短い髪（茶色にぬる）
const cap=n=>n[0].toUpperCase()+n.slice(1),part=(i,n)=>{let r;heroes[i].o.traverse(m=>{if(m.name===cap(HERO[i][0])+'_'+n)r=m});return r};
function paint(m,f){const g=m.geometry,uv=g.attributes.uv,c=[];for(let i=0;i<uv.count;i++)c.push(...(f(uv.getX(i),uv.getY(i))||[1,1,1]));g.setAttribute('color',new T.Float32BufferAttribute(c,3));m.material=m.material.clone();m.material.vertexColors=true}
// ぼうしの下になる髪：前髪（別の部品）はしまい、頭の上の髪は少し小さくする
function tuck(g,i){const p=g.attributes.position,ix=g.index,up=[...Array(p.count).keys()],f=v=>up[v]===v?v:up[v]=f(up[v]),at={},box={};for(let v=0;v<p.count;v++){const k=[p.getX(v),p.getY(v),p.getZ(v)].map(n=>n.toFixed(4)).join();if(k in at)up[f(v)]=f(at[k]);else at[k]=v}
 for(let n=0;n<ix.count;n+=3){up[f(ix.getX(n))]=f(ix.getX(n+1));up[f(ix.getX(n+1))]=f(ix.getX(n+2))}for(let v=0;v<p.count;v++){const b=box[f(v)]??=[-9,9,0];b[0]=Math.max(b[0],p.getY(v));b[1]=Math.min(b[1],p.getZ(v));b[2]++}
 for(let v=0;v<p.count;v++){const b=box[f(v)],y=p.getY(v);if(b[0]<2)continue;if(b[1]>-.1){if(i>1)p.setXYZ(v,0,1.6,0);else p.setY(v,Math.min(y,1.93))}else if(y>1.6){const k=1-Math.min(1,(y-1.6)/.2)*.12;p.setXYZ(v,p.getX(v)*k,1.6+(y-1.6)*.85,p.getZ(v)*k)}}}
function makeHeads(){const src={g:part(0,'Head'),b:part(3,'Head')};HERO.forEach(([n],i)=>{const old=part(i,'Head'),H=heroes[i];H.head={'':old};for(const k in src){const s=src[k],g=s.geometry.clone(),B=old.skeleton.bones.map(b=>b.name),si=g.attributes.skinIndex,ix=j=>Math.max(0,B.indexOf(s.skeleton.bones[j].name));
  for(let v=0;v<si.count;v++)si.setXYZW(v,ix(si.getX(v)),ix(si.getY(v)),ix(si.getZ(v)),ix(si.getW(v)));if(k==='g'&&i)tuck(g,i);if(k==='b'&&(i===1||i===2)){const p=g.attributes.position;for(let v=0;v<p.count;v++)if(p.getY(v)>1.9)p.setY(v,1.9+(p.getY(v)-1.9)*.45)}
  const m=new T.SkinnedMesh(g,s.material);if(k==='b')paint(m,u=>u>=.125&&u<.25&&[.36,.25,.2]);m.bind(old.skeleton,old.bindMatrix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.visible=false;old.parent.add(m);H.head[k]=m}});
 // くまの戦士は、女の子のとき上着を着る
 const b=part(2,'Body');if(b){const t=b.clone();t.geometry=b.geometry.clone();const im=b.material.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data;
  paint(t,(u,v)=>{const p=(Math.min(im.height-1,v*im.height|0)*im.width+Math.min(im.width-1,u*im.width|0))*4;return d[p]>225&&d[p+1]>150&&d[p+1]<220&&d[p+2]<190&&[.3,.62,.7]});t.visible=false;b.parent.add(t);heroes[2].body=[b,t]}}
const setSei=k=>{heroes.forEach(H=>{for(const n in H.head)H.head[n].visible=n===k;if(H.body){H.body[0].visible=k!=='g';H.body[1].visible=k==='g'}})};
function anim(n){const H=heroes[wear];if(!H||cur===n)return;const a=H.ac[cur],b=H.ac[n];cur=n;if(!b)return;b.reset().fadeIn(.18).play();if(a)a.fadeOut(.18)}
const dress=()=>{heroes.forEach((H,i)=>{H.o.visible=i===wear;H.mx.stopAllAction()});cur='';anim('Idle_A')};

// ── きのこの仲間 ──
const caps=['#d9482f','#2f7fc4','#efa51f','#8a4fc4'],pals=[],miniG={};
function makePals(){const L=p=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),36);
 const bodyG=L([[0,.03],[.1,.03],[.165,.07],[.185,.14],[.17,.23],[.14,.31],[.12,.36]]),capG=L([[.1,.33],[.2,.315],[.29,.315],[.325,.34],[.32,.39],[.28,.47],[.2,.545],[.1,.585],[0,.595]]),gill=L([[0,.35],[.12,.345],[.27,.322]]);
 const skin=std('#f6dfbd',{roughness:.6}),eye=std('#1d1a1a',{roughness:.08}),white=std('#fffaf0',{roughness:.5}),blush=std('#f09a86'),foot=std('#c98d58',{roughness:.7}),und=std('#f3dcb4',{side:T.DoubleSide}),leafM=std('#6fae34',{side:T.DoubleSide});
 const logG=new T.CylinderGeometry(.085,.09,.8,16),barkM=W.mats.Bark_NormalTree,cut=std('#e2b880');
 for(let i=0;i<12;i++){const g=new T.Group(),b=new T.Group();g.add(b);mesh(b,bodyG,skin);const cp=mesh(b,capG,std(caps[i%4],{roughness:.38}));mesh(b,gill,und);
  [[0,.6,0,.075],[.9,.5,.2,.06],[2.2,.47,.26,.05],[3.4,.5,.2,.065],[4.6,.46,.27,.05],[5.6,.42,.3,.045]].forEach(p=>{const a=p[0]+i,r=p[2],s=mesh(b,new T.SphereGeometry(p[3],14,10),white,Math.sin(a)*r,p[1]-.012,Math.cos(a)*r);s.scale.y=.42;s.lookAt(0,p[2]?-.2:-9,0);if(p[2]){s.scale.set(1,1,.35)}else s.rotation.set(0,0,0)});
  for(const s of[-1,1]){mesh(b,new T.SphereGeometry(.031,16,12),eye,s*.068,.225,.152).scale.y=1.35;mesh(b,new T.SphereGeometry(.0105,8,8),white,s*.068+.011,.243,.181);mesh(b,new T.SphereGeometry(.026,12,8),blush,s*.115,.175,.142).scale.z=.35;const f=mesh(g,new T.SphereGeometry(.065,16,10),foot,s*.075,.035,.03);f.scale.set(1,.62,1.35);g['f'+s]=f;const a=mesh(b,new T.CapsuleGeometry(.026,.07,4,10),skin,s*.19,.19,.02);a.rotation.z=s*.6;g['a'+s]=a}
  const mo=mesh(b,new T.TorusGeometry(.022,.007,8,14,Math.PI),eye,0,.178,.183);mo.rotation.z=Math.PI;
  const lg=new T.Group();const l=mesh(lg,logG,barkM);[.402,-.402].forEach(y=>mesh(lg,new T.CylinderGeometry(.078,.078,.012,16),cut,0,y,0));lg.rotation.z=Math.PI/2;lg.position.y=.7;lg.visible=false;b.add(lg);
  g.log=lg;g.b=b;g.ph=i*.7;g.goal=null;g.position.set(Math.cos(i*2.4)*1.6,0,2+Math.sin(i*2.4)*1.1);S.add(g);pals.push(g)}
 miniG.body=bodyG;miniG.cap=capG;miniG.skin=skin;miniG.eye=eye}

// ── ならべて見せる ──
const show=new T.Group();S.add(show);let slots=[],countRun=0;
const RING=['#f4785a','#f2c13c','#5cb4e6','#a57be0','#78c25a','#ef8fb2','#4fc0b0','#d99a4e','#8b98e8'];
const layout=(n,c)=>{const rows=c||(n===4?[2,2]:n===5?[3,2]:n===7?[3,3,1]:n===8?[3,3,2]:n>5?Array(Math.ceil(n/3)).fill(3):[n]),g=c?1.95:1.8,o=[];rows.forEach((k,r)=>{for(let i=0;i<k;i++)o.push([(i-(k-1)/2)*g,1.9+(r-(rows.length-1)/2)*g,r])});return o};
const nutG=()=>{const m=new T.Group(),v=a=>a.map(p=>new T.Vector2(...p));mesh(m,new T.LatheGeometry(v([[0,0],[.06,.01],[.14,.09],[.17,.2],[.15,.28]]),28),std('#c47a35',{roughness:.3}));mesh(m,new T.LatheGeometry(v([[.15,.26],[.195,.27],[.19,.33],[.12,.4],[0,.42]]),28),W.wood);mesh(m,new T.CylinderGeometry(.018,.025,.1,8),W.wood,0,.45,0);return m};
const logG=()=>{const m=new T.Group();mesh(m,new T.CylinderGeometry(.15,.155,1.15,20),W.mats.Bark_NormalTree);[.578,-.578].forEach(y=>mesh(m,new T.CylinderGeometry(.135,.135,.012,20),std('#e2b880'),0,y,0));m.rotation.z=Math.PI/2;return m};
// おはなしに出てくる物。形は1回だけ作って使い回す
const made={},MAKE={
 nut:g=>g.add(nutG()),log:g=>{const l=logG(),w=new T.Group();w.add(l);w.rotation.y=Math.PI/2;w.position.y=.1;l.scale.set(.6,.24,.6);g.add(w)},
 berry:g=>{const v=[[0,0],[.07,.03],[.15,.15],[.18,.27],[.13,.35],[0,.37]].map(p=>new T.Vector2(...p));mesh(g,new T.LatheGeometry(v,24),std('#d8303a',{roughness:.3}));for(let i=0;i<5;i++){const l=mesh(g,new T.ConeGeometry(.05,.16,6),std('#4f9a3a'),Math.cos(i*1.257)*.08,.37,Math.sin(i*1.257)*.08);l.rotation.set(Math.sin(i*1.257)*1.35,0,-Math.cos(i*1.257)*1.35)}},
 fish:g=>{const b=mesh(g,new T.SphereGeometry(.17,20,14),std('#3f8fd0',{roughness:.3}),.03,.13,0);b.scale.set(1.25,.62,.8);const t=mesh(g,new T.ConeGeometry(.12,.17,4),std('#2b6fa8'),-.22,.13,0);t.rotation.z=-Math.PI/2;t.scale.z=1.1;t.scale.x=.5;for(const s of[-1,1])mesh(g,new T.SphereGeometry(.028,10,8),std('#1d1a1a',{roughness:.1}),.15,.19,s*.07)},
 shell:g=>{for(let i=-3;i<=3;i++){const a=i*.3,c=mesh(g,new T.CapsuleGeometry(.045,.22,4,10),std(i%2?'#e8788f':'#f7b3bd',{roughness:.45}),Math.sin(a)*.15,.08,-Math.cos(a)*.15+.12);c.rotation.set(Math.PI/2-.25,0,0);c.rotation.order='YXZ';c.rotation.y=-a}mesh(g,new T.SphereGeometry(.06,12,8),std('#c9566f'),0,.06,.16)},
 flower:g=>{mesh(g,new T.CylinderGeometry(.018,.022,.26,8),std('#4f9a3a'),0,.13,0);for(let i=0;i<6;i++){const a=i*1.047,p=mesh(g,new T.SphereGeometry(.075,12,8),std('#f27fa5',{roughness:.6}),Math.cos(a)*.1,.28,Math.sin(a)*.1);p.scale.y=.45}mesh(g,new T.SphereGeometry(.06,12,8),std('#f6c437'),0,.3,0)},
 coin:g=>{mesh(g,new T.CylinderGeometry(.17,.17,.05,28),std('#f0b52c',{metalness:.35,roughness:.3}),0,.06,0);const r=mesh(g,new T.TorusGeometry(.115,.014,8,28),std('#c98a14'),0,.087,0);r.rotation.x=Math.PI/2},
 stone:g=>{const s=mesh(g,new T.IcosahedronGeometry(.17,1),std('#9b978e',{roughness:.95,flatShading:true}),0,.1,0);s.scale.set(1.1,.72,.95)},
 candy:g=>{mesh(g,new T.SphereGeometry(.12,18,12),std('#8f62cf',{roughness:.25}),0,.13,0);for(const s of[-1,1]){const c=mesh(g,new T.ConeGeometry(.085,.13,10),std('#c9a9f0'),s*.16,.13,0);c.rotation.z=s*Math.PI/2}},
 mini:g=>{const m=new T.Group();mesh(m,miniG.body,miniG.skin);mesh(m,miniG.cap,std('#e0653f',{roughness:.38}));for(const e of[-1,1])mesh(m,new T.SphereGeometry(.036,8,6),miniG.eye,e*.07,.225,.15);m.scale.setScalar(.58);g.add(m)}};
const thing=k=>{if(!made[k]){const g=new T.Group();MAKE[k](g);if(k==='fish'||k==='candy')g.children.forEach(o=>{o.position.multiplyScalar(.84);o.scale.multiplyScalar(.84)});g.traverse(o=>{if(o.isMesh)o.geometry.userData.keep=true});made[k]=g}return made[k].clone()};
// たし算・ひき算：10こずつの列にならべ、あとの分が ふえる／へる
let moves=[];
function change({item,op,a,b}){clear();kindNow='row';const all=op==='+'?a+b:a,rows=Math.ceil(all/10),z0=1.9-(rows-1)*.27,pos=i=>[(i%10-4.5)*.49,z0+Math.floor(i/10)*.54];
 me.goal=new T.Vector3(-2.95,0,-1.1);yawGoal=0;mesh(show,rb(5.15,.05,rows*.54+.16,.02),std('#f7edd2',{roughness:.95}),0,.09,1.9).castShadow=false;
 for(let i=0;i<all;i++){const [x,z]=pos(i),late=op==='+'?i>=a:i>=a-b,o=thing(item);o.position.set(x,.12,z);o.scale.setScalar(.95);show.add(o);
  if(late){const d=mesh(show,new T.CylinderGeometry(.238,.238,.012,28),std(op==='+'?'#4fa9e2':'#c9b98e',{roughness:.9}),x,.122,z);d.castShadow=false;d.visible=op!=='+';moves.push({o,d,op,t:now+1.1+(op==='+'?i-a:all-1-i)*.05});if(op==='+')o.visible=false}}
 for(let r=0;r<rows;r++)slots.push([2.8,z0+r*.54,r]);$('nums').className='s';pals.forEach((p,i)=>p.goal=new T.Vector3(-4+(i%3)*.55,0,-3.9+Math.floor(i/3)*.55))}
const moveTick=t=>moves=moves.filter(m=>{const k=(t-m.t)/.35;if(k<0)return true;const e=calm?1:Math.min(1,k);if(m.op==='+'){m.o.visible=m.d.visible=true;m.o.position.y=.12+(1-e)*.9}else{m.o.position.y=.12+e*.9;m.o.scale.setScalar(.95*(1-e)+.001);if(e===1)m.o.visible=false}return e<1});
function groups({kind,per,n,item}){clear();$('nums').className='';kindNow=kind;slots=layout(n);me.goal=new T.Vector3(-2.95,0,-1.1);yawGoal=0;const capM=RING.map(c=>std(c,{roughness:.38})),tile=kind==='kuku'||kind==='item',small=tile&&n>5,up=tile?.06:0;if(tile)kindNow='kuku';
 slots.forEach((s,g)=>{const R=small?.8:.84,r=mesh(show,new T.TorusGeometry(R,.04,10,48),capM[g],s[0],.05+up,s[1]);r.rotation.x=Math.PI/2;mesh(show,new T.CylinderGeometry(R,R,.03,48),std('#f7edd2',{roughness:.95}),s[0],.025+up,s[1]).castShadow=false;
  for(let k=0;k<per;k++){
   if(kind==='kuku'||kind==='item'){const c=per===4?2:Math.min(3,per),rw=Math.ceil(per/c),ro=Math.floor(k/c),inRow=ro===rw-1?per-ro*c:c,m=kind==='item'?thing(item):new T.Group();if(kind==='kuku'){mesh(m,miniG.body,miniG.skin);mesh(m,miniG.cap,capM[g]);for(const e of[-1,1])mesh(m,new T.SphereGeometry(.036,8,6),miniG.eye,e*.07,.225,.15);m.scale.setScalar(.58)}m.position.set(s[0]+(k%c-(inRow-1)/2)*.45,.1,s[1]+(ro-(rw-1)/2)*.43);show.add(m);continue}
   const a=k/per*6.283+.52;
   if(kind==='friend')pals[g*per+k].goal=new T.Vector3(s[0]+Math.cos(a)*.44,0,s[1]+Math.sin(a)*.44);
   if(kind==='nut'){const m=nutG();m.position.set(s[0]+(k?.32:-.32),.04,s[1]+.36);m.rotation.set(.1,k,k?.12:-.12);show.add(m)}
   if(kind==='log'){const m=logG();m.position.set(s[0],.19,s[1]-.5+k*.335);show.add(m)}}
  if(kind==='nut')pals[g].goal=new T.Vector3(s[0],0,s[1]-.25)});
 pals.forEach((p,i)=>{if(!p.goal)p.goal=new T.Vector3(-4+(i%3)*.55,0,-3.9+Math.floor(i/3)*.55)})}
function clear(){countRun++;show.traverse(o=>{if(o.isMesh&&!o.geometry.userData.keep&&!Object.values(miniG).includes(o.geometry))o.geometry.dispose()});show.clear();slots=[];moves=[];pals.forEach(p=>p.goal=null);$('nums').textContent=''}
// 1つずつ足した数を出す。おわったら done
function count(per,done){const list=Array.isArray(per)?per:slots.map((s,i)=>per*(i+1));const id=++countRun;$('nums').innerHTML=list.map(v=>`<div class="num" hidden>${v}</div>`).join('');const step=slots.length>5?550:850;[...$('nums').children].forEach((e,i)=>setTimeout(()=>{if(id===countRun)e.hidden=false},400+i*step));if(done)setTimeout(()=>{if(id===countRun)done()},700+list.length*step)}

// へんしんの きらきら
const sparks=Array.from({length:18},(_,i)=>{const m=new T.Mesh(new T.OctahedronGeometry(.06),new T.MeshBasicMaterial({color:['#ffe27a','#ffffff','#ffb3cf'][i%3]}));m.visible=false;S.add(m);return m});let pt=-9;const puff=()=>{pt=now};

// ── 操作とカメラ ──
let yaw=.3,yawGoal=.3,party=0,down=null,now=0;const clock=new T.Clock(),ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0),cv=re.domElement;
cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,l:e.clientX,m:false};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.m=true;if(down.m)yawGoal-=(e.clientX-down.l)*.008;down.l=e.clientX};
cv.onpointercancel=()=>down=null;
cv.onpointerup=e=>{if(down&&!down.m&&!slots.length&&!busy){const b=cv.getBoundingClientRect(),p=new T.Vector3();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);if(ray.ray.intersectPlane(flat,p)){p.y=0;limit(p);if(Math.abs(p.x)<hx()+.25&&p.z<-1.2&&p.z>-5.4)p.z=-1;me.goal=p;hook.walk()}}down=null};
const size=()=>{const w=view.clientWidth,hh=view.clientHeight;re.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix()};const ro=new ResizeObserver(size);ro.observe(view);
// ── はしと つぎの島：どこを歩けるか ──
const [IX,IZ]=World.ISLE,A=new T.Vector3(-6.72,0,IZ),Z=new T.Vector3(-14.15,0,IZ),zone=x=>!open||x>-6.9?0:x<-13.9?2:1;
// つぎの島の家とテーブル [何回目から, x, z, 半径]。中に入らないよう外へ押し出す
let stage=0;const SOLID=[[25,-.9,-1.9,1],[26,-2.65,-.1,.85],[26,.55,-1.55,.8],[27,.1,1.7,1.45]];
const push=p=>{if(zone(p.x)===2)for(const[n,x,z,r]of SOLID){if(stage<n)continue;const a=p.x-IX-x,b=p.z-IZ-z,d=Math.hypot(a,b)||.01;if(d<r){p.x=IX+x+a/d*r;p.z=IZ+z+b/d*r}}return p};
const limit=p=>{const z=zone(p.x);if(z===0)p.clampLength(0,7);else if(z===1)p.z=IZ;else{const x=p.x-IX,y=p.z-IZ,d=Math.hypot(x,y);if(d>3.7){p.x=IX+x/d*3.7;p.z=IZ+y/d*3.7}if(stage>24)p.z=Math.max(p.z,IZ-.5);push(p)}return p};
const via=(o,g)=>{const a=zone(o.position.x),b=zone(g.x),far=q=>Math.hypot(o.position.x-q.x,o.position.z-q.z)>.25;if(a===b)return g;if(a===0)return far(A)?A:Z;if(a===2)return far(Z)?Z:A;return b===2?Z:A};
const ground=(x,z)=>{if(x>-7.1)return W.h(x,z);const b=x>-13.7&&Math.abs(z-IZ)<.6&&open?B.deck(x):-9;return Math.max(b,x<-12?World.hi(x-IX,z-IZ):W.h(x,z))};
const hx=()=>W.house.half();
function walk(o,g,v,dt){g=via(o,g);const dx=g.x-o.position.x,dz=g.z-o.position.z,d=Math.hypot(dx,dz);if(d<.06)return 0;const s=Math.min(d,v*dt);let nx=o.position.x+dx/d*s,nz=o.position.z+dz/d*s;
 const X=hx();if(Math.abs(nx)<X&&nz<-1.55&&nz>-5.1){if(Math.abs(o.position.x)<X)nz=Math.max(nz,-1.55);else nx=X*Math.sign(o.position.x)}
 const stuck=Math.hypot(nx-o.position.x,nz-o.position.z)<s*.2;if(stuck){if(o===me)me.goal=null;return 0}
 o.position.x=nx;o.position.z=nz;turn(o,Math.atan2(dx,dz),dt*10);return 1}
const turn=(o,a,k)=>{let r=a-o.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));o.rotation.y+=r*Math.min(1,k)};
const look=new T.Vector3(0,.8,0),v3=new T.Vector3(),tg=new T.Vector3();let dist=19,slow=0,cnt=0;
function tick(){requestAnimationFrame(tick);const raw=clock.getDelta(),dt=Math.min(raw,.05),t=now=clock.elapsedTime,joy=t<party&&!calm;
 cnt++;if(cnt>40&&raw<.3){slow=slow*.96+raw*.04;if(slow>.03&&pr>1&&cnt%60===0){pr=Math.max(1,pr-.35);re.setPixelRatio(pr);size()}}
 const mv=me.goal&&walk(me,me.goal,3,dt);if(!mv)turn(me,yaw,dt*5);push(me.position);me.position.y=ground(me.position.x,me.position.z);anim(joy?'Jump_Full_Short':mv?'Running_A':'Idle_A');heroes[wear].mx.update(dt);
 pals.forEach((p,i)=>{let g=p.goal;if(!g){const r=.8+.38*Math.sqrt(i),a=i*2.4;g=v3.set(me.position.x+Math.cos(a)*r*1.15,0,me.position.z+.3+Math.sin(a)*r);limit(g)}
  const m=walk(p,g,shot?5.2:p.goal?3.5:2.8,dt);if(!m)turn(p,yaw,dt*5);const w=m&&!calm?Math.sin(t*15+p.ph):0,j=joy?Math.abs(Math.sin(t*8+p.ph)):0;p.position.y=ground(p.position.x,p.position.z)+j*.45;p.b.position.y=Math.abs(w)*.04;p.b.rotation.z=w*.1;p.f1.position.z=.03+w*.07;p['f-1'].position.z=.03-w*.07;
  const up=j>.05||p.log.visible;p.a1.rotation.z=up?2.6:.6;p['a-1'].rotation.z=up?-2.6:-.6;p.a1.position.y=p['a-1'].position.y=up?.27:.19;const br=calm?0:Math.sin(t*2.6+p.ph)*.022;p.b.scale.set(1-br*.5,1+br-(j>0&&j<.2?.08:0),1-br*.5)});
 [...W.house.st,...B.st].forEach(p=>{if(p.visible&&p.t!=null){const k=Math.min(1,(t-p.t)/.8);p.scale.setScalar(calm?1:Math.max(.01,1+2.4*(k-1)**3+1.4*(k-1)**2))}});
 sparks.forEach((m,i)=>{const k=(t-pt)/1.1;m.visible=k>=0&&k<1&&!calm;if(m.visible){const a=i*2.4,r=.35+k*1;m.position.set(me.position.x+Math.cos(a+k*2)*r,.3+(i%6)*.22+k*.9,me.position.z+Math.sin(a+k*2)*r);m.scale.setScalar(1.6*(1-k));m.rotation.y=t*6}});
 moveTick(t);W.tick(t,calm);D.tick(t,calm);D.hide(slots.length>0);B.tick(t,calm);
 const out=Math.min(1,Math.max(0,(-me.position.x-4.5)/3)),mix=(a,b)=>a+(b-a)*out,sx=shot?shot.at[0]*.85:me.position.x*out;W.sun.target.position.x+=(sx-W.sun.target.position.x)*Math.min(1,dt*3);W.sun.position.x=W.sun.target.position.x-8;
 const near=slots.length>0,rows=slots.length?Math.max(...slots.map(s=>s[2]))+1:0,f=Math.tan(17*Math.PI/180),hw=near?(kindNow==='row'?3.2:2.95):3.5;dist+=((shot?Math.max(shot.d,shot.w/(f*cam.aspect)):Math.max(near?(rows>2?12.6:11):13,hw/(f*cam.aspect)))-dist)*Math.min(1,dt*3);yaw+=(yawGoal-yaw)*Math.min(1,dt*7);
 if(shot)tg.set(...shot.at);else tg.set(near?0:me.position.x*mix(.35,1),near?.5:1.25,near?1.75:mix(-1,0)+me.position.z*mix(.25,1));look.lerp(tg,Math.min(1,dt*3));const pi=near?.8:shot?shot.p:.34;tick.p=(tick.p??.34)+(pi-(tick.p??.34))*Math.min(1,dt*3);
 cam.position.set(look.x+Math.sin(yaw)*Math.cos(tick.p)*dist,look.y+Math.sin(tick.p)*dist,look.z+Math.cos(yaw)*Math.cos(tick.p)*dist);cam.lookAt(look);
 [...$('nums').children].forEach((e,i)=>{if(slots[i]){v3.set(slots[i][0],kindNow==='row'?.15:.75,slots[i][1]-(kindNow==='friend'||kindNow==='nut'||kindNow==='log'?.2:0)).project(cam);e.style.left=(v3.x+1)*50+'%';e.style.top=(1-v3.y)*50+'%'}});
 re.render(S,cam)}

// ── よみこみと、外から使うもの ──
const files=['nature','anim',...HERO.map(h=>h[0])],bytes={},total=3792000,ld=new T.GLTFLoader();
const get=(n,prog)=>new Promise((ok,no)=>ld.load(n+'.glb',ok,e=>{bytes[n]=e.loaded;prog(Math.min(1,Object.values(bytes).reduce((a,b)=>a+b,0)/total))},no));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const load=async prog=>{const [na,an,...hs]=await Promise.all(files.map(f=>get(f,prog)));an.animations.forEach(c=>clips[c.name]=c);W=World.make(S,re,na.scene);D=Decor.make(S,W);B=Build.make(S,W);makePals();hs.forEach((g,i)=>addHero(i,g));makeHeads()};
const start=()=>{dress();size();re.compile(S,cam);tick()};
const setHero=(i,fx)=>{wear=i;if(!fx)return heroes.length&&dress();dress();puff();party=now+1.3};
const setBuild=(n,fresh)=>{D.garden(n-3);B.st.forEach((g,i)=>{const on=i<n-8;if(on&&!g.visible&&fresh)g.t=now;g.visible=on});open=n>=13;stage=n};
// 家：look の形にする。fresh＝新しくできた所
const aim=()=>{const f=W.house.frame();shot={at:[.2,Math.max(1.6,f.y-.15),-3.1],yaw:.38,d:Math.max(9,f.r*3.9),w:3.1,p:.2}},setHouse=(l,fresh)=>{W.house.set(l,fresh,now);if(mode==='pick')aim()};let mode='';
// 選ぶときは、家に近づいて見る
const focus=on=>{busy=on;mode=on?'pick':'';if(on){clear();yawGoal=.38;aim();me.goal=null;me.position.set(-3.5,0,-.6);pals.forEach((p,i)=>p.goal=new T.Vector3(-4.6+(i%4)*.55,0,.1+Math.floor(i/4)*.5))}else{shot=null;yawGoal=0;me.goal=new T.Vector3(0,0,1.5);pals.forEach(p=>p.goal=null)}};
// それぞれの形の写真を小さくとる。さいごに back の形へもどす
function photos(list,back,part){const cv=document.createElement('canvas'),x=cv.getContext('2d'),el=re.domElement,c=cam.clone();cv.width=cv.height=220;const hid=[me,...pals,show].filter(o=>o.visible);hid.forEach(o=>o.visible=false);
 const r=list.map(l=>{W.house.set(l);const f=W.house.frame(part),z=-3.35+(f.z||0),q=f.p||.16,d=f.r*1.27/(Math.tan(17*Math.PI/180)*Math.min(1,cam.aspect));c.position.set(f.x+Math.sin(.42)*Math.cos(q)*d,f.y+Math.sin(q)*d,z+Math.cos(.42)*Math.cos(q)*d);c.lookAt(f.x,f.y,z);c.updateMatrixWorld();re.render(S,c);const s=Math.min(el.width,el.height);x.drawImage(el,(el.width-s)/2,(el.height-s)/2,s,s,0,0,220,220);return cv.toDataURL('image/jpeg',.82)});
 hid.forEach(o=>o.visible=true);W.house.set(back);return r}
const cheer=s=>{party=now+s};
// 仲間が丸太をはこぶ。build があれば着いた所で工事が進む
async function carry(build,n=0){const v=B.view(n);busy=true;clear();yawGoal=0;me.goal=new T.Vector3(1.6,0,.8);cheer(1.2);await wait(1300);if(v){shot=v;yawGoal=v.yaw}pals.forEach((p,i)=>{p.log.visible=true;const a=.25+i/11*2.65;p.goal=v?new T.Vector3(v.go[0]+(i%4-1.5)*.5*(v.go[2]||1),0,v.go[1]+(Math.floor(i/4)-1)*.45):new T.Vector3(Math.cos(a)*2.85,0,-3.1+Math.sin(a)*2.5)});await wait(v?v.ms:2700);pals.forEach(p=>p.log.visible=false);if(build)build();cheer(1.5);await wait(v?3200:1700);pals.forEach(p=>p.goal=null);if(v){shot=null;yawGoal=0}busy=false}
return{setSei,puff:()=>{puff();party=now+1.3},info:()=>re.info.render,HERO,hook,load,start,setHero,setBuild,setHouse,photos,focus,setDecor:l=>D.set(l),groups,change,count,clear,cheer,carry,wait};
})();
