// 海の生き物：魚（3しゅるいの むれ）、カニ（浜を よこ歩き）、わかめ、ヒトデ。形はここで全部作る
// make(場面, {edge:角度→波うちぎわの半径, h:(x,z)→地面の高さ}) → {tick(秒, 主人公の場所, 動きを減らす), sawaru(光線)}
const Umi=(()=>{
const PI=Math.PI,Y=-.3;
// 魚のむれ [しゅるい, x, z, 回る半径, 数]。家のうしろの海と、手前の海。とうだい・船・となりの島は よける
const MURE=[[0,2.6,-11.4,1.3,5],[1,9.2,-9.9,1.1,4],[2,-9.2,-8.4,1,3],[1,18,-2.2,.9,3],[0,5.3,17.4,1.2,5],[0,-1.2,15.6,1,4],[2,-6.9,13.1,1,3],[0,-15.2,8.2,1,4],[1,-21.4,10.2,.9,3],[1,12.7,14.5,.9,3]];
const KANI=[-1.15,-2.2,.55,1.35,1.95],WAKAME=[-2.5,-1.95,-1.25,-.75,-.2,.95,1.5,2.05];
// 色つきの部品を1つの形にまとめる [形, 色, 場所, 大きさ, 向き]
const matome=L=>{const P=[],N=[],C=[],c=new T.Color(),o=new T.Object3D();for(const[g0,col,p,s=[1,1,1],r=[0,0,0]]of L){const g=g0.index?g0.toNonIndexed():g0.clone();o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);o.updateMatrix();g.applyMatrix4(o.matrix);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);c.set(col);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}
 const g=new T.BufferGeometry();for(const[k,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g};
const sp=(a=14,b=10)=>new T.SphereGeometry(1,a,b),hire=(w,h)=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(-w*.5,h,-w,h);s.quadraticCurveTo(-w*.7,0,-w,-h);s.quadraticCurveTo(-w*.5,-h,0,0);return new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:6})};
// 前は +z。しま・おなか・目つき
const katachi=()=>[['#ff6a14','#ffd9b8','#f04e08',.13,.17,.27],['#1f74e0','#cfe9ff','#ffc21a',.1,.13,.27],['#ffb800','#ffe9a0','#26357f',.1,.21,.23]].map(([a,b,f,x,y,z],i)=>matome([[sp(18,12),a,[0,0,0],[x,y,z]],[sp(18,12),b,[0,-y*.25,.01],[x*.96,y*.8,z*.93]],
 ...(i===1?[[sp(),'#2468bd',[0,y*.35,-.02],[x*.8,y*.72,z*.9]]]:[-.07,.09].map(q=>[new T.TorusGeometry(1,.1,6,22),i?f:'#ffffff',[0,0,q],[x*(1.03-Math.abs(q)*.5),y*(1.03-Math.abs(q)*.5),.22]])),
 [hire(.2,.15),f,[0,0,-z*.86],[1,1,1],[0,-PI/2,0]],[hire(.15,.07),f,[0,y*.86,.05],[1,1,1],[0,-PI/2,0]],...[-1,1].flatMap(s=>[[sp(10,8),'#ffffff',[s*x*.72,y*.22,z*.56],[.034,.042,.042]],[sp(8,6),'#1c2140',[s*x*.86,y*.22,z*.6],[.024,.028,.028]],[sp(8,6),f,[s*x*.98,-y*.2,.02],[.012,.045,.075]]])]));
const RED='#e4533d',DR='#c23c2b';
const make=(S,{edge,h,shima})=>{const time={value:0},O=new T.Object3D(),v=new T.Vector3(),mat=(o={},f)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,...o});if(f)m.onBeforeCompile=s=>shizumu(s,f);return m};
 // 水の中に見せる：水面より下の所に、海の色と波の線を かぶせる（深いほど こく）。はねて水の上に出た所は そのままの色
 const shizumu=(s,f)=>{s.uniforms.uT=time;s.uniforms.uS=World.US;s.uniforms.uN=World.yoru;s.vertexShader='uniform float uT;varying vec3 wQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+f).replace('#include <project_vertex>','#include <project_vertex>\nwQ=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='uniform float uT,uN;varying vec3 wQ;\n'+World.UMI+'\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
   {float d=-.3-wQ.y;if(d>0.){vec3 e=normalize(cameraPosition-wQ);float r=d/max(e.y,.25),k,n;vec3 c=umiIro(wQ.xz+e.xz*r,k,n);vec3 o=gl_FragColor.rgb;o=max(mix(vec3(dot(o,vec3(.3,.59,.11))),o,1.35),0.);float t=clamp(.22+r*.38,0.,.7);vec3 b=umiSoko(k,n);gl_FragColor.rgb=(mix(o,b,t)+(c-b)*.8)*mix(vec3(1.),vec3(.30,.42,.66),uN);}}`)};
 // 水の中のものは、海の面のあとに うすく重ねて描く（水をとおして見える感じ）
 const mizu=o=>{o.renderOrder=1;o.castShadow=o.receiveShadow=false;o.frustumCulled=false;S.add(o);return o};
 const uo=katachi().map((g,k)=>{const L=[];MURE.forEach(([s,x,z,r,n],m)=>{if(s===k)for(let i=0;i<n;i++)L.push({x,z,r:r*(.72+.2*(i%3)),a:i*.62+m,w:(m%2?-1:1)*(.32+.03*(i%2)),y:-.36-.08*(i%3),s:.95+.12*(i%3),j:-9,m,p:new T.Vector3()})});
  const me=mizu(new T.InstancedMesh(g,mat({transparent:true},'{float k=clamp(.12-position.z,0.,.5);transformed.x+=sin(uT*9.+float(gl_InstanceID)*1.7+position.z*6.)*k*.32;}'),L.length));return{L,me}});
 const ha=new T.PlaneGeometry(.17,1.15,2,16),hp=ha.attributes.position;ha.translate(0,.575,0);for(let i=0;i<hp.count;i++){const y=hp.getY(i)/1.15;hp.setX(i,hp.getX(i)*(1-y*y*.75)*(1+.22*Math.sin(y*19)))}ha.computeVertexNormals();
 const W=[];WAKAME.forEach((a,q)=>{const R=edge(a)+1.5+(q%3)*.5;for(let i=0;i<8;i++){const u=i*2.4+q,d=.1+.05*i;W.push([Math.cos(a)*R+Math.cos(u)*d*1.5,Math.sin(a)*R+Math.sin(u)*d,u,.62+.2*((i*3+q)%4)/3,i])}});
 const wm=new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,transparent:true,opacity:.95,roughness:.55});wm.onBeforeCompile=s=>shizumu(s,'{float b=position.y/1.15,o=float(gl_InstanceID);transformed.x+=(sin(uT*1.3+b*3.4+o*.8)*.16+sin(uT*.6+o)*.07)*b;transformed.z+=sin(uT*1.05+b*2.8+o)*.13*b;}');
 const wk=mizu(new T.InstancedMesh(ha,wm,W.length)),wc=new T.Color();W.forEach(([x,z,r,s,i],n)=>{O.position.set(x,Y-1.15*s-.08,z);O.rotation.set(0,r,0);O.scale.set(1.15,s,1);O.updateMatrix();wk.setMatrixAt(n,O.matrix);wk.setColorAt(n,wc.set(['#4f8f3a','#6faa3f','#3f7a45'][i%3]))});
 // カニ：前は +z。はさみだけ べつに動かす
 const cm=mat(),kb=matome([[sp(20,14),RED,[0,.17,0],[.24,.125,.17]],[sp(),'#f6b08e',[0,.125,.03],[.2,.085,.15]],...[-1,1].flatMap(s=>[[new T.CylinderGeometry(.013,.016,.13,8),DR,[s*.075,.315,.1]],[sp(12,10),'#ffffff',[s*.075,.39,.105],[.045,.05,.045]],[sp(8,6),'#1c1a2b',[s*.072,.395,.143],[.024,.029,.016]],...[-.1,0,.1].flatMap((z,i)=>[[new T.CapsuleGeometry(.02,.1,3,8),DR,[s*.27,.15,z-.02],[1,1,1],[0,0,s*1.05]],[new T.CapsuleGeometry(.015,.09,3,8),DR,[s*.355,.06,z-.02],[1,1,1],[0,0,s*.35]]])]),[new T.TorusGeometry(.04,.009,6,12,PI),'#7a1f1a',[0,.18,.17],[1,1,1],[0,0,PI]]]);
 const kh=matome([[new T.CapsuleGeometry(.024,.1,3,8),DR,[0,.05,0]],[sp(14,10),RED,[0,.17,0],[.085,.07,.06]],[new T.ConeGeometry(.034,.12,10),RED,[-.042,.25,0],[1,1,.8],[0,0,.22]],[new T.ConeGeometry(.026,.1,10),RED,[.045,.24,0],[1,1,.8],[0,0,-.3]]]);
 const kani=[...KANI.map(a=>[a]),...[1.1,1.95,.35].map(a=>[a,shima])].map(([a,sm],i)=>{const g=new T.Group(),b=new T.Mesh(kb,cm);b.castShadow=true;g.add(b);const f=[-1,1].map(s=>{const o=new T.Mesh(kh,cm);o.position.set(s*.22,.2,.12);o.castShadow=true;g.add(o);return o});g.scale.setScalar(i%2?.85:1);S.add(g);return{g,b,f,sm,a,a0:a,d:i%2?1:-1,n:i*1.3,m:1,te:-9}});
 // ヒトデ
 {const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.075:.17,a=i/10*PI*2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.03,bevelThickness:.025,bevelSegments:2});g.rotateX(-PI/2);[[-1.6,'#ff9d5c'],[.95,'#f27f9b'],[1.75,'#ffc24f']].forEach(([a,c],i)=>{const R=edge(a)-.62,o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.8}));o.position.set(Math.cos(a)*R,h(Math.cos(a)*R,Math.sin(a)*R)+.02,Math.sin(a)*R);o.rotation.y=i;o.castShadow=true;S.add(o)})}
 let last=0,tobu=4;const haneru=(f,t)=>{if(t-f.j<1.2)return false;f.j=t;return true};
 const tick=(t,p,calm)=>{const dt=Math.min(.1,Math.max(0,t-last));last=t;if(!calm)time.value=t;const c=calm?0:t;let oto='';
  // ときどき1ぴきだけ はねる
  if(!calm&&t>tobu){tobu=t+5+Math.sin(t*7)*2;const k=uo[Math.floor(t*3)%3].L;haneru(k[Math.floor(t*5)%k.length],t)}
  for(const{L,me}of uo){L.forEach((f,i)=>{const a=f.a+c*f.w,x=f.x+Math.cos(a)*f.r,z=f.z+Math.sin(a)*f.r*.8,k=(t-f.j)/1,j=k>=0&&k<1?Math.sin(k*PI):0;
    // 泳いでいる子が近づくと、すこし よける
    const u=x-p.x,w=z-p.z,d=Math.hypot(u,w)||.01,q=Math.max(0,1.15-d);f.p.set(x+u/d*q,Y+f.y+j*1.1,z+w/d*q);O.position.copy(f.p);O.rotation.set(j||k>0&&k<1?-(Math.cos(k*PI))*.9:0,Math.atan2(-Math.sin(a)*Math.sign(f.w),Math.cos(a)*.8*Math.sign(f.w)),0,'YXZ');O.scale.setScalar(f.s*1.15);O.updateMatrix();me.setMatrixAt(i,O.matrix)});me.instanceMatrix.needsUpdate=true}
  O.rotation.order='XYZ';
  for(const k of kani){const[ox,oz,hh]=k.sm||[0,0],R=k.sm?6.3:edge(k.a)-.72,cx=Math.cos(k.a)*R,cz=Math.sin(k.a)*R,x=cx+ox,z=cz+oz,near=Math.hypot(x-p.x,z-p.z)<1.3;if(t>k.n){k.m=k.m?0:1;k.n=t+(k.m?1.6:1.1)+Math.abs(Math.sin(t*3+k.a0))*1.5;if(k.m&&Math.sin(t*5+k.a0)>.2)k.d*=-1}
   if(near)k.d=Math.sign(Math.atan2(Math.sin(k.a-Math.atan2(p.z-oz,p.x-ox)),Math.cos(k.a-Math.atan2(p.z-oz,p.x-ox))))||1;if(k.a>k.a0+.3)k.d=near?k.d:-1;if(k.a<k.a0-.3)k.d=near?k.d:1;
   const mv=!calm&&(k.m||near)&&t-k.te>1.2;if(mv)k.a=Math.max(k.a0-.42,Math.min(k.a0+.42,k.a+k.d*dt*(near?1.5:.55)/R));const y=Math.max(hh?hh(cx,cz):h(x,z),Y-.05);k.g.position.set(x,y+(mv?Math.abs(Math.sin(t*17))*.022:0),z);k.g.rotation.set(0,Math.atan2(-cx,-cz),mv?Math.sin(t*17)*.05:0);
   const up=t-k.te<1.2;k.f.forEach((f,i)=>{const s=i?1:-1;f.rotation.set(up?-.1:.55,0,-s*(up?.35+Math.sin(t*16)*.3:.75+(calm?0:Math.sin(t*2.2+i+k.a0)*.12)))})}};
 // さわると、魚は はね、カニは はさみを ふる
 const sawaru=(ray,t)=>{let b=null,d=.42;for(const k of kani){const q=ray.distanceToPoint(v.copy(k.g.position).setY(k.g.position.y+.2));if(q<d){d=q;b=['kani',k]}}for(const{L}of uo)for(const f of L){const q=ray.distanceToPoint(f.p);if(q<d){d=q;b=['sakana',f]}}if(!b)return'';if(b[0]==='kani')b[1].te=t;else haneru(b[1],t);return b[0]};
 return{tick,sawaru,kani,uo}};
return{make,MURE,KANI,WAKAME}})();
if(typeof module!=='undefined')module.exports=Umi;
