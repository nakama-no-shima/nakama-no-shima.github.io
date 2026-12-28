// 島に建つ きのこの家と 住人の家（外側）。場所は建てた順（core.js の mura.l）で決まる。中の部屋は uchi.js
const Mura={
// [x, z, ドアの向き]。自分の島3・つぎの島4・お花の島4・森の島3。前からある木や花は、niwa.js が よけて見せる
BA:[[-4.15,-1.05,.42],[7.75,.75,.3],[10.25,2,-.15],...[[1,3.1,-2.9,-.4],[1,0,-4,0],[1,-3.1,-2.9,.4],[1,-4.1,.5,.95],[2,3.1,-2.9,-.4],[2,0,-4,0],[2,-3.1,-2.9,.4],[2,-4.1,.5,.95],[3,2.7,-3.1,-.35],[3,-.6,-4,0],[3,-3.7,-2.1,.6]].map(([i,x,z,r])=>[World.SIMA[i][0]+x,World.SIMA[i][1]+z,r])],
HANKEI:1,gy:(x,z,i)=>i<3?World.h(x,z):World.hi(x-World.SIMA[Core.simaOf(i)-1][0],z-World.SIMA[Core.simaOf(i)-1][1]),
make(S,W){
const {mesh,rb,h}=World,PI=Math.PI,memo={},std=(c,o={})=>memo[c+JSON.stringify(o)]||(memo[c+JSON.stringify(o)]=World.std(c,o)),V=(...a)=>new T.Vector3(...a),cy=(a,b,c,n=24)=>new T.CylinderGeometry(a,b,c,n),sp=(r,n=20)=>new T.SphereGeometry(r,n,Math.ceil(n*.7)),la=(p,n=40)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);
const wood=W.wood,dark=W.dark,white=std('#fbf4e4'),glow=std('#ffe9a0',{emissive:'#ffcf60',emissiveIntensity:.7}),gold=std('#e0b34a',{metalness:.7,roughness:.3}),stone=std('#a8a196',{roughness:.92}),green=std('#5f9a3a');
const put=(g,geo,m,p=[0,0,0],r,s)=>{const o=mesh(g,geo,m,...p);if(r)o.rotation.set(...r);if(s)typeof s==='number'?o.scale.setScalar(s):o.scale.set(...s);return o};
const flower=(g,x,z,s,k=0)=>W.parts(k%2?'Flower_3_Group':'Flower_4_Group').forEach(o=>{const m=mesh(g,o.geometry,o.material,x,0,z);m.geometry.userData.keep=1;m.scale.setScalar(s);m.rotation.y=k*1.7});
// 上がまるいドア。z＝かべの面
const tobira=(g,c,z,waku=dark,w=.5,H=1)=>{const f=(w,H)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,H-w/2);s.absarc(0,H-w/2,w/2,0,PI,false);s.closePath();return s},ex=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2,curveSegments:16});put(g,ex(f(w+.14,H+.08),.08),waku,[0,0,z-.06]);put(g,ex(f(w,H),.06),std(c,{roughness:.6}),[0,.01,z+.01]);put(g,cy(.09,.09,.03,20),glow,[0,H-.28,z+.085],[PI/2,0,0]).castShadow=false;put(g,new T.TorusGeometry(.095,.016,8,24),waku,[0,H-.28,z+.1]);put(g,sp(.032,12),gold,[w*.32,H*.42,z+.11]);put(g,rb(w+.5,.06,.42,.025),stone,[0,.03,z+.28])};
const mado=(g,x,y,z,ry,r=.15,waku=dark)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);put(q,cy(r+.045,r+.045,.05,24),waku,[0,0,0],[PI/2,0,0]);put(q,cy(r,r,.06,24),glow,[0,0,.01],[PI/2,0,0]).castShadow=false;put(q,rb(r*2,.025,.02,.005,1),waku,[0,0,.045]);put(q,rb(.025,r*2,.02,.005,1),waku,[0,0,.045])};
// だれの家か分かる かんばん（元素の記号）
const fuda={},kanban=(g,t,c,x,y,z,ry=0)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);put(q,cy(.21,.21,.05,32),dark,[0,0,0],[PI/2,0,0]);const m=fuda[t]||(fuda[t]=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const a=k.getContext('2d');a.fillStyle='#fffaf0';a.fillRect(0,0,128,128);a.fillStyle=c;a.font=`900 ${t.length>1?66:82}px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN",sans-serif`;a.textAlign='center';a.textBaseline='middle';a.fillText(t,64,69);const x=new T.CanvasTexture(k);x.encoding=T.sRGBEncoding;return World.std('#ffffff',{map:x})})());put(q,new T.CircleGeometry(.175,32),m,[0,0,.028]).castShadow=false};
// かさの 白い点。ball＝かさを作る [横の半径, たての半径, 中心の高さ]
const ten=(g,L,rx,ry,y0,m=white)=>{for(const[a,e,r]of L){const q=e*PI/180,c=Math.cos(q),s=Math.sin(q),o=put(g,sp(r,16),m,[Math.sin(a)*c*rx,y0+s*ry,Math.cos(a)*c*rx]);o.scale.set(1,1,.28);o.lookAt(g.localToWorld(V(Math.sin(a)*c*rx*3,y0+s*ry*3,Math.cos(a)*c*rx*3)))}};
const TEN=[[0,90,.2],[.55,48,.18],[1.75,44,.16],[2.95,50,.19],[4.1,42,.17],[5.3,50,.17],[-.1,18,.2],[1.05,14,.15],[2.3,16,.17],[3.5,15,.16],[4.75,17,.18]];
// 庭に生えた 小さな きのこ
const chibi=(g,x,z,s,c,o={})=>{const q=new T.Group();q.position.set(x,0,z);q.scale.setScalar(s);g.add(q);put(q,la([[0,0],[.13,0],[.1,.08],[.09,.32]],18),std('#f6e4c4'));put(q,la([[.08,.28],[.24,.27],[.28,.31],[.24,.42],[.12,.52],[0,.54]],26),std(c,{roughness:.4,...o}))};
const KIND={
 // ── きのこの家 6しゅるい（core.js の KIE と同じ順）──
 // 赤い水玉
 k0(g){put(g,la([[0,0],[.86,0],[.92,.12],[.86,.55],[.78,1],[.72,1.35]]),std('#f6e4c4',{roughness:.75}));put(g,la([[.62,1.27],[1,1.2],[1.3,1.23],[1.38,1.36],[1.29,1.68],[.98,2.08],[.5,2.33],[0,2.4]],48),std('#d9482f',{roughness:.4}));put(g,cy(1.27,.66,.08,40),std('#f3dcb4'),[0,1.24,0]);ten(g,TEN,1.3,1.08,1.3);
  tobira(g,'#a86b3c',.86);for(const s of[-1,1]){const a=s*.82;mado(g,Math.sin(a)*.86,.82,Math.cos(a)*.86,a)}put(g,cy(.1,.12,.5,14),stone,[.62,2.12,-.45]);put(g,cy(.14,.14,.07,14),stone,[.62,2.38,-.45]);flower(g,.95,.62,.24,0);flower(g,-1,.5,.24,1)},
 // 背の高い：青い とんがりの かさ。2だんの まどと、はしごの 見はり台
 k1(g){put(g,la([[0,0],[.84,0],[.88,.14],[.72,.7],[.6,1.5],[.56,2.35]]),std('#fbf1dc',{roughness:.75}));for(const y of[.95,1.95]){const o=put(g,new T.TorusGeometry(y>1?.6:.7,.045,8,40),std('#cfe2f2'),[0,y,0],[PI/2,0,0]);o.scale.z=1.1}
  put(g,la([[.5,2.3],[.92,2.12],[1.12,2.1],[1.16,2.2],[1.02,2.5],[.74,2.95],[.42,3.4],[.14,3.68],[0,3.72]],48),std('#2f7fc4',{roughness:.4}));put(g,cy(1.08,.54,.08,40),std('#dcebf7'),[0,2.16,0]);ten(g,[[0,30,.16],[.9,22,.14],[-.85,20,.15],[.35,58,.12],[-.55,55,.13],[1.9,34,.15],[3.1,26,.16],[4.2,38,.14],[2.5,60,.12]],.98,1.42,2.28);
  tobira(g,'#3f86ad',.84,W.dark,.46,.92);mado(g,0,1.62,.63,0,.17,W.wood);for(const s of[-1,1])mado(g,Math.sin(s*1.05)*.66,1.28,Math.cos(s*1.05)*.66,s*1.05,.13);
  put(g,new T.TorusGeometry(.86,.028,8,36,PI*1.1),wood,[0,1.36,.0],[PI/2,0,-.05*PI]);put(g,cy(.86,.8,.05,36),W.wood,[0,1.08,0]).scale.set(1,1,1);for(let i=0;i<9;i++){const a=-1.72+i*.43;put(g,cy(.022,.022,.28,8),wood,[Math.sin(a)*.86,1.22,Math.cos(a)*.86])}
  chibi(g,-1.02,.5,.75,'#6fb4f2');chibi(g,-.8,.78,.5,'#2f7fc4');flower(g,.95,.6,.24,0)},
 // ひらたい：黄色い 大きな かさが、ひさしに なっている
 k2(g){put(g,la([[0,0],[.98,0],[1.02,.12],[.95,.5],[.86,1.05]]),std('#fbeed0',{roughness:.75}));put(g,la([[.75,1.06],[1.25,.98],[1.62,1.02],[1.7,1.12],[1.55,1.32],[1.1,1.54],[.55,1.66],[0,1.69]],56),std('#efa51f',{roughness:.4}));
  put(g,cy(1.58,.84,.1,48),std('#f8e0b0'),[0,1.03,0]);for(let i=0;i<28;i++){const a=i/28*PI*2;put(g,rb(.02,.05,.68,.006,1),std('#e8c98f'),[Math.sin(a)*1.2,1.0,Math.cos(a)*1.2],[.12,a,0,'YXZ']).rotation.order='YXZ'}
  ten(g,[[0,90,.22],[.4,52,.17],[1.65,48,.2],[2.8,50,.17],[4,46,.2],[5.3,52,.16],[-.35,24,.17],[.95,22,.19],[2.2,24,.16],[3.4,22,.18],[4.7,23,.17]],1.6,.62,1.08);
  tobira(g,'#c9762f',.95,W.dark,.5,.92);for(const s of[-1,1])mado(g,Math.sin(s*.75)*.95,.62,Math.cos(s*.75)*.95,s*.75,.16,W.wood);
  for(const s of[-1,1]){put(g,cy(.008,.008,.24,6),W.dark,[s*.62,.9,1.28]);put(g,sp(.085,14),std('#ffd873',{emissive:'#ffb84a',emissiveIntensity:.8}),[s*.62,.75,1.28])}put(g,cy(.17,.19,.26,18),W.wood,[1.02,.13,.98]);put(g,cy(.15,.15,.02,18),std('#e2b880'),[1.02,.27,.98]);chibi(g,-1.1,.92,.6,'#efa51f')},
 // 光る：むらさきの 夜の きのこ。点と 小さな きのこが 光る
 k3(g){const G=(c,k=.9)=>std(c,{emissive:c,emissiveIntensity:k,roughness:.4}),ao=G('#7df0e0',1),mu=G('#c79bff',.85);put(g,la([[0,0],[.84,0],[.9,.12],[.8,.6],[.7,1.1],[.66,1.4]]),std('#d9d2f0',{roughness:.7}));
  put(g,la([[.55,1.32],[.98,1.16],[1.24,1.12],[1.34,1.22],[1.3,1.55],[1.08,2],[.7,2.36],[.3,2.52],[0,2.55]],48),std('#5a3fa0',{roughness:.35,emissive:'#4a2fa8',emissiveIntensity:.35}));put(g,cy(1.22,.6,.12,40),G('#a8f5ea',.55),[0,1.21,0]);ten(g,TEN,1.26,1.24,1.3,ao);
  tobira(g,'#4a8f9a',.82,W.dark);for(const s of[-1,1])mado(g,Math.sin(s*.82)*.82,.85,Math.cos(s*.82)*.82,s*.82,.15);
  chibi(g,-1.05,.55,.95,'#7df0e0',{emissive:'#3fd8c8',emissiveIntensity:.9});chibi(g,-.78,.88,.55,'#c79bff',{emissive:'#a06af0',emissiveIntensity:.8});chibi(g,1.02,.62,.8,'#c79bff',{emissive:'#a06af0',emissiveIntensity:.8});
  const f=new T.Group();f.userData.move=1;g.add(f);const L=[0,1,2,3,4,5].map(i=>{const o=put(f,sp(.035,10),i%2?ao:mu);o.castShadow=false;o.userData.move=1;return o});return t=>L.forEach((o,i)=>{const a=t*.35+i*1.05;o.position.set(Math.sin(a)*1.35,.7+i*.22+Math.sin(t*1.1+i*2)*.15,Math.cos(a)*1.35)})},
 // ふたご：大きな ピンクと 小さな むらさきが くっついている
 k4(g){const M=std('#fbeadf',{roughness:.75}),kasa=(x,y,z,s,c)=>{const q=new T.Group();q.position.set(x,y,z);q.scale.setScalar(s);g.add(q);put(q,la([[.55,.06],[.95,0],[1.18,.04],[1.24,.16],[1.12,.52],[.8,.86],[.4,1.04],[0,1.08]],44),std(c,{roughness:.4}));put(q,cy(1.14,.58,.08,40),std('#f9dfd6'),[0,.04,0]);g.updateMatrixWorld(true);ten(q,TEN,1.17,.97,.12)};
  put(g,la([[0,0],[.74,0],[.78,.12],[.7,.6],[.6,1.35]]),M,[-.28,0,-.08]);put(g,la([[0,0],[.52,0],[.56,.1],[.5,.45],[.42,.82]]),M,[.72,0,.2]);kasa(-.28,1.24,-.08,.98,'#ef7f9f');kasa(.74,.76,.22,.6,'#8a4fc4');
  const d=new T.Group();d.position.set(-.28,0,-.08);g.add(d);tobira(d,'#c8577a',.72,W.dark,.46,.94);mado(d,Math.sin(-.95)*.71,.8,Math.cos(-.95)*.71,-.95,.14);mado(g,.8,.42,.71,.12,.13);chibi(g,-1.12,.55,.6,'#ef7f9f');flower(g,.42,1,.22,1)},
 // 切りかぶ：年輪の屋根。よこと上に きのこが 生えている
 k5(g){const kawa=W.mats.Bark_NormalTree;put(g,la([[0,0],[1.1,0],[1.06,.1],[.93,.35],[.88,.9],[.9,1.45],[.86,1.5]],26),kawa);for(const[a,r]of[[.9,.3],[2.1,.34],[3.4,.3],[4.5,.33],[5.5,.28]]){const o=put(g,sp(r,14),kawa,[Math.sin(a)*.98,.05,Math.cos(a)*.98]);o.scale.set(1,.55,1)}
  put(g,cy(.87,.87,.05,40),std('#e2b880',{roughness:.8}),[0,1.5,0]);[.7,.5,.3,.12].forEach((r,i)=>put(g,new T.TorusGeometry(r,.014,6,44),std('#b9854c'),[0,1.528,0],[PI/2,0,0]));
  const ue=(x,y,z,s,c)=>{const q=new T.Group();q.position.set(x,y,z);q.scale.setScalar(s);g.add(q);put(q,la([[0,0],[.2,0],[.15,.12],[.13,.5]],22),std('#f6e4c4'));put(q,la([[.1,.46],[.4,.42],[.5,.48],[.44,.68],[.24,.86],[0,.9]],34),std(c,{roughness:.4}));for(const[a,b,r]of[[.2,.62,.07],[1.7,.6,.06],[3.2,.62,.07],[4.8,.6,.06],[-.7,.76,.05]]){const o=put(q,sp(r,12),white,[Math.sin(a)*.38,b,Math.cos(a)*.38]);o.scale.set(1,.8,1)}};
  ue(-.28,1.5,-.12,1.15,'#d9482f');ue(.38,1.5,.2,.75,'#efa51f');ue(.3,1.5,-.45,.6,'#d9482f');
  // かべの たなの きのこ
  for(const[a,y,r,c]of[[1.25,.75,.26,'#e8a35a'],[1.45,1.08,.2,'#f0bd78'],[-1.3,.95,.24,'#e8a35a']]){const o=put(g,la([[0,-.02],[r*.8,0],[r,.03],[r*.8,.08],[0,.11]],26),std(c,{roughness:.6}),[Math.sin(a)*.9,y,Math.cos(a)*.9])}
  tobira(g,'#7d9a4a',.92,W.dark);for(const s of[-1,1])mado(g,Math.sin(s*.75)*.9,.88,Math.cos(s*.75)*.9,s*.75,.15,std('#c08c55'));chibi(g,-1.18,.68,.6,'#d9482f');flower(g,1.15,.6,.24,0)},
 // 水素：いちばん軽い、雲の家
 H(g){const M=std('#f4faff',{roughness:.95,emissive:'#a9d2f2',emissiveIntensity:.18});for(const[x,y,z,r]of[[0,.78,0,.86],[-.62,.42,.2,.46],[.62,.42,.2,.46],[-.5,.4,-.45,.5],[.5,.4,-.45,.5],[0,.3,-.7,.4],[-.55,1.2,-.05,.46],[.55,1.2,-.05,.46],[0,1.5,.05,.55],[-.3,1.75,-.12,.38],[.36,1.72,-.1,.36],[0,1.95,-.05,.3],[-.88,.24,-.1,.27],[.88,.24,-.1,.27]])put(g,sp(r,26),M,[x,y,z]);
  const L=new T.Group();L.position.z=.12;g.add(L);tobira(L,'#6db4ea',.72,std('#ffffff',{roughness:.5}),.5,.98);for(const s of[-1,1])mado(g,s*.52,1.22,.42,s*.42,.13,std('#8cc4ee'));kanban(g,'H','#4a9be6',0,1.62,.6);
  const cs=['#f08a8a','#f7cf6a','#8fd08a','#7fb8f0'];cs.forEach((c,i)=>put(g,new T.TorusGeometry(.92-i*.075,.04,8,36,PI),std(c,{roughness:.6}),[0,1.35,-.5]));
  const f=new T.Group();f.userData.move=1;g.add(f);for(const[x,y,z,r]of[[-1.1,1.7,.1,.16],[-.95,1.78,.12,.12],[-1.24,1.75,.08,.11],[1.12,2.1,-.1,.14],[1.26,2.05,-.08,.1],[1,2.06,-.06,.1]])put(f,sp(r,16),M,[x,y,z]);return t=>f.position.y=Math.sin(t*1.1)*.07},
 // ナトリウム：コックさんの ぼうしの家
 Na(g){const K=std('#fff0c9',{roughness:.85}),W1=std('#fffdf6',{roughness:.8});put(g,cy(.86,.9,1.32,40),K,[0,.66,0]);put(g,cy(.93,.96,.2,40),std('#e08a3c',{roughness:.8}),[0,.1,0]);put(g,cy(.84,.8,.42,40),W1,[0,1.5,0]);for(let i=0;i<20;i++){const a=i/20*PI*2;put(g,rb(.035,.36,.03,.01,1),std('#e8e0d2'),[Math.sin(a)*.83,1.5,Math.cos(a)*.83],[0,a,0])}
  for(let i=0;i<7;i++){const a=i/7*PI*2;put(g,sp(.48,22),W1,[Math.sin(a)*.62,2.06+(i%2)*.07,Math.cos(a)*.62])}put(g,sp(.7,26),W1,[0,2.12,0],null,[1,.72,1]);
  tobira(g,'#d9683a',.86);for(const s of[-1,1]){const a=s*.86;mado(g,Math.sin(a)*.87,.76,Math.cos(a)*.87,a,.16)}
  // ひさし：しまもよう
  for(let i=0;i<9;i++){const a=(i-4)*.155;put(g,rb(.155,.035,.42,.012),i%2?W1:std('#ef8a3a',{roughness:.7}),[Math.sin(a)*1.05,1.24,Math.cos(a)*1.05],[.5,a,0,'YXZ']).rotation.order='YXZ'}kanban(g,'Na','#e07a1f',0,1.5,.93);
  put(g,cy(.075,.075,.7,14),std('#8b949b',{metalness:.5,roughness:.4}),[-.92,1.5,-.35]);put(g,cy(.13,.13,.05,14),std('#6d757b',{metalness:.5,roughness:.4}),[-.92,1.87,-.35]);
  const b=new T.Group();b.position.set(1.02,0,.62);g.add(b);put(b,rb(.42,.22,.3,.02),wood,[0,.12,0]);for(const[x,z,c]of[[-.12,.05,'#d8392f'],[.02,-.06,'#d8392f'],[.13,.05,'#f0a030'],[-.02,.08,'#79b04a']])put(b,sp(.085,14),std(c,{roughness:.4}),[x,.26,z]);flower(g,-1.02,.55,.24,1);
  const y=new T.Group();y.userData.move=1;g.add(y);const Y=std('#ffffff',{transparent:true,opacity:.55,roughness:1}),yu=[0,1,2].map(()=>{const o=put(y,sp(.12,14),Y,[-.92,2,-.35]);o.castShadow=false;o.userData.move=1;return o});return t=>yu.forEach((o,i)=>{const k=(t*.32+i/3)%1;o.position.set(-.92+Math.sin(t+i*2)*.05,1.95+k*.8,-.35);o.scale.setScalar(.35+k*.9*(1-k*.6))})},
 // ケイ素：水晶の図書室
 Si(g){const s1=std('#8d83ad',{roughness:.85}),s2=std('#756b98',{roughness:.85}),X=std('#d9ccff',{roughness:.08,metalness:.05,transparent:true,opacity:.86,emissive:'#8f74e0',emissiveIntensity:.28,flatShading:true}),X2=std('#bfe6ff',{roughness:.08,transparent:true,opacity:.86,emissive:'#5fa6e0',emissiveIntensity:.28,flatShading:true});
  put(g,cy(.86,.94,1.3,6),s1,[0,.65,0],[0,PI/6,0]);put(g,cy(1,1.04,.16,6),s2,[0,.08,0],[0,PI/6,0]);put(g,cy(1.02,.94,.14,6),s2,[0,1.34,0],[0,PI/6,0]);
  const kesho=(x,z,r,H,m,tx=0,tz=0,y=1.36)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.set(tx,0,tz);g.add(q);put(q,cy(r,r*.9,H,6),m,[0,H/2,0]);put(q,cy(0,r,r*1.5,6),m,[0,H+r*.75,0])};
  kesho(0,-.1,.4,.85,X);kesho(-.5,.12,.25,.5,X2,.1,.3);kesho(.5,.1,.27,.55,X,.08,-.3);kesho(-.28,-.55,.24,.6,X,-.25,.15);kesho(.34,-.52,.22,.46,X2,-.25,-.18);kesho(-.95,.62,.11,.2,X2,0,.2,0);kesho(-1.08,.46,.08,.12,X,0,.35,0);kesho(1,.62,.12,.24,X,0,-.2,0);kesho(1.13,.44,.08,.12,X2,0,-.35,0);
  tobira(g,'#5a4a8c',.8,std('#e9e2f7'));for(const s of[-1,1])mado(g,s*.72,.78,.4,s*1.047,.15,std('#e9e2f7'));kanban(g,'Si','#6a4fb5',0,1.36,.93);
  // 本：入口の わき
  [['#c8574c',0],['#3f7fae',.07],['#e2b04a',.14]].forEach(([c,y],i)=>{put(g,rb(.3,.065,.22,.012),std(c,{roughness:.6}),[.62,.05+y,.98],[0,i*.3-.2,0])});return null},
 // 酸素：海の あわの家
 O(g){const A=std('#8fd3ec',{roughness:.16}),B=std('#5fb4dc',{roughness:.3}),suna=std('#ead9ac',{roughness:.95}),co=std('#f2857c',{roughness:.7}),aw=std('#dff6ff',{roughness:.05,transparent:true,opacity:.55});put(g,la([[0,0],[.86,0],[.92,.3],[.92,.75],[.85,1.12],[.66,1.5],[.38,1.74],[0,1.83]],44),A);put(g,la([[1.03,0],[1.05,.03],[.98,.06],[.86,.07]],44),suna);
  for(let i=0;i<14;i++){const a=i/14*PI*2;put(g,sp(.17,14),white,[Math.sin(a)*.87,1.13,Math.cos(a)*.87],null,[1,.6,.6]).lookAt(0,1.13,0)}
  put(g,la([[0,0],[.3,0],[.34,.05],[.22,.14],[0,.17]],30),B,[0,1.8,0]);for(const s of[-1,1]){const f=put(g,sp(.3,18),B,[s*.98,.72,-.1],[0,0,s*.5],[.35,1,.8]);f.castShadow=true}
  tobira(g,'#3f8fc4',.9,white);for(const s of[-1,1]){const a=s*.84;mado(g,Math.sin(a)*.91,.72,Math.cos(a)*.91,a,.17,white)}kanban(g,'O','#2f86c0',0,1.4,.79);
  for(const[x,z,h,m]of[[-1.02,.5,.42,co],[-.9,.64,.28,std('#f7b56a')],[1.02,.5,.36,co]])for(const a of[-.4,0,.45])put(g,new T.CapsuleGeometry(.045,h,4,8),m,[x+a*.16,h*.5,z],[0,0,-a]);const f=new T.Group();f.userData.move=1;g.add(f);const L=[[-.5,.12],[.15,.17],[.55,.1],[-.1,.09]].map(([x,r],i)=>{const o=put(f,sp(r,16),aw,[x,2,0]);o.castShadow=false;o.userData.move=1;return[o,x,i]});return t=>L.forEach(([o,x,i])=>{const k=(t*.16+i*.27)%1;o.position.set(x+Math.sin(t+i)*.06,1.75+k*.95,.1);o.scale.setScalar(k>.9?(1-k)*10:Math.min(1,k*5+.01))})},
 // ヘリウム：ききゅうの家
 He(g){const K=std('#d9a765',{roughness:.9}),K2=std('#b98249',{roughness:.9}),cs=['#ffc93c','#fff6e0','#ff9d5c','#fff6e0'].map(c=>std(c,{roughness:.4}));put(g,la([[0,0],[.74,0],[.84,.5],[.86,1]],40),K);for(let y=0;y<5;y++)put(g,new T.TorusGeometry(.755+y*.026,.028,6,44),K2,[0,.1+y*.2,0],[PI/2,0,0]);put(g,new T.TorusGeometry(.87,.07,10,44),K2,[0,1.02,0],[PI/2,0,0]);put(g,cy(.86,.86,.05,40),std('#f3d9a4'),[0,1,0]);
  for(let i=0;i<8;i++){put(g,new T.SphereGeometry(.98,8,26,i*PI/4,PI/4),cs[i%4],[0,2.02,0],null,[1,.92,1]);const a=i*PI/4;if(i%2)put(g,cy(.018,.018,.6,6),K2,[Math.sin(a)*.74,1.27,Math.cos(a)*.74],[Math.cos(a)*-.12,0,Math.sin(a)*.12])}
  tobira(g,'#e8843c',.83,K2,.48,.9);for(const s of[-1,1]){const a=s*.86;mado(g,Math.sin(a)*.83,.62,Math.cos(a)*.83,a,.14,K2)}kanban(g,'He','#e08a00',0,1.17,.93);
  for(const s of[-1,1])for(const a of[.55,1.5])put(g,sp(.1,12),std('#c98d55'),[Math.sin(s*a)*.95,.72,Math.cos(a)*.95],null,[1,1.25,1]);
  const f=new T.Group();f.userData.move=1;f.position.set(1.02,.05,.55);g.add(f);[['#ff7f8f',-.14,1.05],['#6fb8f0',.1,1.2],['#8fd08a',.02,.86]].forEach(([c,x,y])=>{put(f,sp(.15,16),std(c,{roughness:.25}),[x,y,0],null,[1,1.18,1]);put(f,cy(.006,.006,y,5),white,[x/2,y/2,0],[0,0,-x/y])});return t=>f.rotation.z=Math.sin(t*1.2)*.07},
 // 炭素：えんぴつの家
 C(g){const Y=std('#f6c23a',{roughness:.45}),Y2=std('#e0a526',{roughness:.45}),wd=std('#edcf9f',{roughness:.85}),kuro=std('#3a393f',{roughness:.55,flatShading:true}),dia=std('#c9f4ff',{roughness:.05,metalness:.1,transparent:true,opacity:.88,emissive:'#6fd0f0',emissiveIntensity:.3,flatShading:true});
  put(g,cy(.9,.9,1.22,6),Y,[0,.75,0],[0,PI/6,0]);for(let i=0;i<6;i++){const a=i*PI/3+PI/6;put(g,cy(.045,.045,1.24,8),Y2,[Math.sin(a)*.89,.75,Math.cos(a)*.89])}put(g,cy(.94,.96,.2,6),std('#c9ced2',{metalness:.5,roughness:.35}),[0,.1,0],[0,PI/6,0]);put(g,cy(.24,.92,.86,6),wd,[0,1.79,0],[0,PI/6,0]);put(g,cy(0,.25,.32,6),kuro,[0,2.37,0],[0,PI/6,0]);
  tobira(g,'#4b4a52',.8,std('#8a5a38'));for(const s of[-1,1])mado(g,s*.68,.78,.39,s*1.047,.15,std('#8a5a38'));kanban(g,'C','#3a393f',0,1.38,.87);
  put(g,cy(.22,.14,.08,8),dia,[1.02,.3,.58]);put(g,cy(.14,0,.26,8),dia,[1.02,.13,.58],[0,0,0]);for(const[x,z,r]of[[-.98,.55,.15],[-1.12,.35,.11],[-.85,.74,.09]])put(g,new T.IcosahedronGeometry(r,0),kuro,[x,r*.8,z]);const t=new T.Group();t.position.set(-1,0,-.1);g.add(t);for(let i=0;i<3;i++)put(t,rb(.13,.07,1,.012),wood,[i*.15-.15,.05+(i%2)*.07,-.1])
  return null},
 // 金：お城
 Au(g){const K=std('#fff0c2',{roughness:.7}),G=std('#f0b93a',{metalness:.35,roughness:.3}),aka=std('#c8374a',{roughness:.6});put(g,cy(.8,.86,1.36,40),K,[0,.68,0]);put(g,cy(.86,.88,.16,40),G,[0,.08,0]);put(g,cy(.88,.82,.16,40),G,[0,1.4,0]);for(let i=0;i<12;i++){const a=i/12*PI*2;put(g,rb(.2,.2,.13,.02),K,[Math.sin(a)*.8,1.56,Math.cos(a)*.8],[0,a,0])}
  for(const s of[-1,1]){put(g,cy(.27,.3,1.62,24),K,[s*.84,.81,.18]);put(g,cy(.34,.3,.12,24),G,[s*.84,1.64,.18]);put(g,cy(0,.4,.62,24),aka,[s*.84,2,.18]);put(g,sp(.06,12),G,[s*.84,2.33,.18]);mado(g,s*.84,1.18,.48,0,.11,G)}
  // まん中の 大きな かんむり
  put(g,cy(.5,.44,.3,30),G,[0,1.75,0]);for(let i=0;i<8;i++){const a=i/8*PI*2,x=Math.sin(a)*.47,z=Math.cos(a)*.47;put(g,cy(0,.13,.36,10),G,[x,2.02,z]);put(g,sp(.055,12),std(['#e0455a','#4fa8e0'][i%2],{roughness:.2}),[x,2.22,z])}put(g,sp(.4,24),aka,[0,1.85,0],null,[1,.75,1]);
  tobira(g,'#b83248',.87,G,.52,1);kanban(g,'Au','#c98a00',0,1.3,.88);put(g,rb(.62,.02,.75,.01),aka,[0,.075,1.05]);for(const s of[-1,1]){put(g,cy(.1,.07,.16,16),G,[s*.46,.12,1.05]);put(g,sp(.16,16),green,[s*.46,.33,1.05])}
  const f=new T.Group();f.userData.move=1;f.position.set(0,2.2,0);g.add(f);put(f,cy(.012,.012,.55,6),G,[0,.12,0]);const h=put(f,rb(.34,.2,.015,.005),aka,[.18,.28,0]);h.userData.move=1;return t=>{h.rotation.y=Math.sin(t*3)*.25}},
 // 銀：花やさんの 温室
 Ag(g){const F=std('#eef2f5',{metalness:.35,roughness:.35}),R=std('#cfeee6',{roughness:.08,transparent:true,opacity:.62}),mi=std('#7fb58a',{roughness:.8}),P=std('#f49bb4',{roughness:.7});put(g,rb(1.6,.34,1.4,.03),std('#e9dfe6'),[0,.17,0]);put(g,rb(1.5,.8,1.3,.02),R,[0,.72,0]);put(g,rb(.7,.8,.06,.02),std('#f6f2f4'),[0,.72,.64]);for(const x of[-.75,-.375,.375,.75])for(const z of[-.65,.65])put(g,rb(.06,1.12,.06,.012),F,[x,.58,z]);for(const z of[-.22,.22])for(const s of[-1,1])put(g,rb(.05,1.1,.05,.012),F,[s*.75,.58,z]);
  for(const s of[-1,1]){put(g,rb(1,.04,1.5,.01),R,[s*.42,1.5,0],[0,0,-s*.7]);for(const z of[-.74,-.37,0,.37,.74])put(g,rb(1.04,.055,.05,.01),F,[s*.42,1.52,z],[0,0,-s*.7])}put(g,rb(.09,.09,1.6,.02),F,[0,1.86,0]);put(g,rb(1.66,.07,.07,.02),F,[0,1.13,.68]);const t=new T.Shape();t.moveTo(-.76,0);t.lineTo(.76,0);t.lineTo(0,.64);put(g,new T.ExtrudeGeometry(t,{depth:.04,bevelEnabled:false}),std('#f6f2f4'),[0,1.15,.62]);
  // 中に見える みどり
  for(const[x,y,z,r]of[[-.45,.6,-.2,.26],[.42,.62,-.1,.28],[0,.6,-.4,.26],[.5,.55,.35,.17],[-.52,.55,.35,.17]]){put(g,sp(r,14),mi,[x,y,z]);for(let i=0;i<4;i++)put(g,sp(.055,10),[P,white,std('#ffd45c')][i%3],[x+Math.sin(i*1.9)*r*.8,y+r*.6,z+Math.cos(i*1.9)*r*.8])}
  tobira(g,'#d9829c',.68,F,.5,.96);for(let i=0;i<7;i++)put(g,rb(.15,.035,.4,.012),i%2?white:P,[(i-3)*.15,1.13,.88],[.45,0,0]);kanban(g,'Ag','#7c8792',0,1.42,.7);
  for(const[x,z,k]of[[-.62,.98,0],[-.95,.85,1],[.62,.98,1],[.95,.85,2]]){put(g,cy(.13,.1,.2,18),std(['#9fb6c4','#e7a26e','#b9c6cd'][k],{roughness:.5}),[x,.1,z]);for(let i=0;i<5;i++){const a=i*1.26;put(g,cy(.01,.01,.2,5),mi,[x+Math.sin(a)*.05,.28,z+Math.cos(a)*.05]);put(g,sp(.055,10),[P,white,std('#ffd45c'),std('#b59be8')][(i+k)%4],[x+Math.sin(a)*.08,.39,z+Math.cos(a)*.08])}}return null},
 // 鉄：ロボットの 修理工場
 Fe(g){const M=std('#8f9aa2',{metalness:.45,roughness:.45}),M2=std('#6c777f',{metalness:.45,roughness:.5}),O=std('#e07b3a',{roughness:.5}),kin=std('#f2c14a',{roughness:.4});put(g,rb(1.7,.75,1.5,.04),M,[0,.375,0]);put(g,cy(.85,.85,1.5,40),M,[0,.75,0],[PI/2,0,0]);for(let i=0;i<7;i++)put(g,new T.TorusGeometry(.86,.035,8,34,PI),M2,[0,.75,-.66+i*.22]);for(const s of[-1,1])for(let i=0;i<7;i++)put(g,rb(.05,.75,.06,.01),M2,[s*.86,.375,-.66+i*.22]);
  tobira(g,'#d9713a',.78,M2,.58,.98);for(const s of[-1,1]){put(g,cy(.21,.21,.08,28),M2,[s*.44,1.12,.78],[PI/2,0,0]);put(g,cy(.155,.155,.1,28),glow,[s*.44,1.12,.78],[PI/2,0,0])}kanban(g,'Fe','#c65a1f',0,1.36,.82);
  put(g,rb(.9,.1,.5,.03),O,[0,1.62,.45]);put(g,cy(.12,.12,.55,16),M2,[-.45,1.7,-.4]);put(g,cy(.17,.17,.07,16),O,[-.45,1.98,-.4]);put(g,cy(.02,.02,.5,8),M2,[.4,1.75,-.1]);put(g,sp(.08,14),std('#ff6a4a',{emissive:'#ff4a2a',emissiveIntensity:.8}),[.4,2.03,-.1]);
  put(g,cy(.17,.17,.36,18),std('#4f7fa8',{roughness:.5}),[1.06,.18,.45]);put(g,cy(.175,.175,.03,18),kin,[1.06,.26,.45]);for(let i=0;i<3;i++)put(g,new T.TorusGeometry(.14,.055,10,20),std('#3a3a40',{roughness:.9}),[-1.08,.06+i*.1,.5],[PI/2,0,0]);
  const f=new T.Group();f.userData.move=1;g.add(f);const H=(r,x,y,z,c)=>{const q=new T.Group();q.position.set(x,y,z);q.userData.move=1;f.add(q);put(q,cy(r,r,.09,24),c,[0,0,0],[PI/2,0,0]);for(let i=0;i<9;i++){const a=i/9*PI*2;put(q,rb(r*.36,r*.36,.09,.01,1),c,[Math.sin(a)*r*1.1,Math.cos(a)*r*1.1,0],[0,0,-a])}put(q,cy(r*.35,r*.35,.11,16),M2,[0,0,0],[PI/2,0,0]);return q},a=H(.27,-.16,1.9,.3,kin),b=H(.18,.31,1.83,.3,O);return t=>{a.rotation.z=t*.5;b.rotation.z=-t*.75+.2}},
 // カリウム：むぎわらぼうしの 農家
 K(g){const K0=std('#cdbdf0',{roughness:.85}),st=std('#f0cf72',{roughness:.95}),st2=std('#dcb452',{roughness:.95}),ob=std('#ee8a4a',{roughness:.7}),ki=std('#ffdc3c',{roughness:.45}),tu=std('#8a5f3c',{roughness:1});put(g,la([[0,0],[.84,0],[.88,.1],[.82,1.2]],40),K0);put(g,cy(.9,.92,.16,40),std('#9a86cf'),[0,.08,0]);
  put(g,la([[.5,1.2],[1.05,1.12],[1.34,1.14],[1.38,1.2],[1.1,1.24],[.78,1.32],[.74,1.75],[.6,1.95],[.3,2.02],[0,2.04]],48),st);for(const[r,y]of[[1.2,1.235],[1,1.275],[.7,1.86],[.45,2]])put(g,new T.TorusGeometry(r,.018,6,48),st2,[0,y,0],[PI/2,0,0]);put(g,cy(.765,.79,.2,40),ob,[0,1.43,0]);
  tobira(g,'#7d68b8',.84);for(const s of[-1,1]){const a=s*.84;mado(g,Math.sin(a)*.85,.7,Math.cos(a)*.85,a,.16)}kanban(g,'K','#7257b8',0,1.46,.84);
  const ba=(x,y,z,s)=>{for(let i=0;i<4;i++)put(g,new T.TorusGeometry(.2*s,.045*s,8,14,1.9),ki,[x+(i-1.5)*.07*s,y,z+Math.abs(i-1.5)*-.03],[0,1.3+(i-1.5)*.25,-.4]);put(g,sp(.05*s,10),tu,[x,y+.2*s,z])};ba(.5,1.58,.68,1.15);
  // はたけ
  for(const s of[-1,1]){put(g,rb(.5,.1,.62,.04),tu,[s*1.02,.05,.62]);for(let i=0;i<3;i++){const z=.42+i*.2;if(s<0){put(g,cy(.045,.01,.14,10),ob,[s*1.02,.12,z]);for(const a of[-.4,0,.4])put(g,cy(.004,.018,.2,5),green,[s*1.02+a*.12,.27,z],[0,0,-a])}else{put(g,sp(.1,12),std('#8cc455',{roughness:.8}),[s*1.02,.15,z],null,[1,.75,1])}}}return null},
 // ネオン：夜に 光る家
 Ne(g){const K=std('#39345e',{roughness:.6}),K2=std('#282446',{roughness:.6}),N=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});put(g,rb(1.6,1.5,1.4,.16,5),K,[0,.75,0]);put(g,rb(1.7,.14,1.5,.05),K2,[0,.07,0]);put(g,rb(1.74,.14,1.54,.06),K2,[0,1.52,0]);tobira(g,'#5b4a92',.7,K2);for(const s of[-1,1])mado(g,s*.54,.78,.69,0,.16,K2);kanban(g,'Ne','#e0457a',0,1.27,.73);
  const f=new T.Group();f.userData.move=1;g.add(f);const p=N('#ff5f8f'),o=N('#ff8a4a'),b=N('#5fd8ff'),y=N('#ffe066'),L=[p,b,o,y],ku=(l,r,m,z,c)=>naku(put(f,new T.TubeGeometry(new T.CatmullRomCurve3(l.map(q=>V(q[0],q[1],z)),!!c,'catmullrom',.1),40,r,8,!!c),m)),naku=q=>(q.castShadow=false,q);
  ku([[-.38,.05],[-.38,.78],[-.27,1.02],[0,1.1],[.27,1.02],[.38,.78],[.38,.05]],.022,p,.76);for(const s of[-1,1])naku(put(f,new T.TorusGeometry(.235,.02,8,30),b,[s*.54,.78,.74]));for(const z of[.8,-.8])naku(put(f,rb(1.7,.035,.035,.015),o,[0,1.62,z]));for(const s of[-1,1])naku(put(f,rb(.035,.035,1.6,.015),o,[s*.86,1.62,0]));
  // 屋根の 月と星の かんばん
  put(g,cy(.03,.03,.5,8),K2,[-.3,1.75,.1]);put(g,cy(.03,.03,.5,8),K2,[.3,1.75,.1]);const tu=[];for(let i=0;i<=14;i++){const a=.75+i/14*(PI*2-1.5);tu.push([-.12+Math.cos(a)*.33,2.17+Math.sin(a)*.33])}for(let i=0;i<=8;i++){const a=-.95+i/8*1.9;tu.push([-.13+Math.cos(PI-a+PI)*.25+.02,2.17-Math.sin(a)*-.24])}ku(tu.slice(0,15),.026,y,.1);naku(put(f,new T.TorusGeometry(.21,.024,8,24,3.6),y,[.08,2.17,.1],[0,0,1.35]));const ho=[];for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.07:.16;ho.push([.38+Math.sin(a)*r,2.26+Math.cos(a)*r])}ku(ho,.018,p,.1,1);
  const c0=L.map(m=>m.color.clone());return t=>L.forEach((m,i)=>m.color.copy(c0[i]).multiplyScalar(.82+.18*Math.sin(t*2.2+i*1.6)-(Math.sin(t*1.3+i*2.1)>.985?.5:0)))},
 // 工事を選ぶ画面だけで使う絵：花畑と木
 s(g){put(g,cy(1.5,1.6,.12,40),std('#7fae45',{roughness:1}),[0,.02,0]);put(g,cy(.12,.17,1.1,14),W.mats.Bark_NormalTree,[-.45,.6,-.5]);for(const[x,y,z,r]of[[-.45,1.5,-.5,.62],[-.85,1.3,-.4,.42],[-.05,1.3,-.45,.42],[-.45,1.95,-.55,.4]])put(g,sp(r,20),green,[x,y,z]);for(let i=0;i<9;i++)flower(g,-1+(i%5)*.5,.35+Math.floor(i/5)*.5,.34,i);put(g,cy(.045,.05,.95,10),wood,[1,.5,-.1]);put(g,rb(.72,.4,.06,.02),std('#e2b98a'),[1,.95,-.05]);put(g,rb(.36,.07,.02,.008),std('#a8574f'),[1,.98,0],[0,0,.7]);put(g,rb(.36,.07,.02,.008),std('#6d757b'),[1,.98,.01],[0,0,-.7])},
 // まだ だれの家か 決まっていない、できたての家
 _(g){put(g,rb(1.5,1.15,1.35,.04),std('#f0dcb4'),[0,.6,0]);for(const x of[-.75,.75])for(const z of[-.67,.67])put(g,rb(.12,1.2,.12,.03),wood,[x,.6,z]);for(const s of[-1,1])put(g,rb(1.15,.09,1.75,.03),std('#c0714a',{roughness:.7}),[s*.46,1.5,0],[0,0,-s*.72]);const t=new T.Shape();t.moveTo(-.76,0);t.lineTo(.76,0);t.lineTo(0,.68);put(g,new T.ExtrudeGeometry(t,{depth:1.3,bevelEnabled:false}),std('#f0dcb4'),[0,1.15,-.65]);tobira(g,'#a86b3c',.7);kanban(g,'？','#e07a1f',0,1.42,.7)}};
const all=[];let L=[];
const kesu=g=>{S.remove(g);g.traverse(o=>{if(o.isMesh&&!o.geometry.userData.keep)o.geometry.dispose()})};
// l＝建てた順。neu＝新しくできた番目（ふくらんで出てくる）
const gy=Mura.gy;
const set=(l,neu=-1,t=0)=>{Mura.BA.forEach((b,i)=>{const o=all[i],k=l[i]||'';if((o?.k||'')===k)return;if(o){kesu(o.g);all[i]=null}if(!k)return;const[x,z,r]=b,g=new T.Group();g.position.set(x,gy(x,z,i)-.01,z);g.rotation.y=r;S.add(g);g.updateMatrixWorld(true);const tick=(KIND[k]||KIND._)(g);World.bake(g);g.t=i===neu?t:null;all[i]={k,g,i,tick}});L=nokori().map(({i})=>[Mura.BA[i][0],Mura.BA[i][1],Mura.HANKEI,...mae(i,1.4),i])},nokori=()=>all.filter(Boolean);
// 入口の前の、立つ所
const mae=(i,d=1.62)=>{const[x,z,r]=Mura.BA[i];return[x+Math.sin(r)*d,z+Math.cos(r)*d]};
// 手前の家に かくれない カメラの向き。[x,z]の所を、どこから見るか
const mieru=(x,z,i,ki=[])=>{let b=0,e=-9;for(const a of[0,.4,-.4,.8,-.8,1.2,-1.2]){const u=Math.sin(a),v=Math.cos(a);let n=9;nokori().forEach(o=>{const j=o.i;if(j===i)return;const[p,s]=Mura.BA[j],k=(p-x)*u+(s-z)*v;if(k>.2&&k<9)n=Math.min(n,Math.hypot(p-x-u*k,s-z-v*k)-1.05+Math.max(0,k-4)*.12)});for(const[p,s]of ki){const k=(p-x)*u+(s-z)*v;if(k>.2&&k<7)n=Math.min(n,Math.hypot(p-x-u*k,s-z-v*k)-.8)}n=Math.min(n,.7)-Math.abs(a)*.12;if(n>e+.01){e=n;b=a}}return b};
const bx=new T.Box3(),v=V();
// さわった家。[番目, 目からの きょり]
const sawaru=ray=>{let b=null;nokori().forEach(({g,i})=>{const[x,z]=Mura.BA[i];bx.min.set(x-.95,0,z-.95);bx.max.set(x+.95,2.4,z+.95);const p=ray.intersectBox(bx,v);if(p){const d=p.distanceTo(ray.origin);if(!b||d<b[1])b=[i,d]}});return b};
return{hitotu:k=>{const g=new T.Group();(KIND[k]||KIND._)(g);return g},set,mae,mieru,sawaru,en:()=>L,k:i=>all[i]?.k,dare:k=>all.findIndex(o=>o?.k===k),get st(){return nokori().map(o=>o.g)},view:i=>{const[x,z,r]=Mura.BA[i],[a,b]=mae(i,2.1);return{at:[x,1.05,z],yaw:mieru(a,b,i),d:8.5,w:2.1,p:.24,go:[a,b,.8],ms:i>6?2600:i>2?5200:i?4200:2900}},tick:(t,calm)=>{if(!calm)for(const o of all)o?.tick?.(t)}}}};
