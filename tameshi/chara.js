// 女の子と男の子。形はここで全部作り、骨組みと動きは KayKit のものを使う
const Chara=(()=>{
const WIND={t:{value:1.2},dir:{value:new T.Vector3(1,.22,-.25)}};
const V=(x,y,z)=>new T.Vector3(x,y,z),D=Math.PI/180,ss=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)},col=c=>new T.Color(c);
// 骨の長さ：頭を少し小さく、足を長くする
const LEN={spine:[0,.12,0],chest:[0,.26,0],head:[0,.27,0],'upperleg.l':[.115,.114,0],'upperleg.r':[-.115,.114,0],'lowerleg.l':[0,.32,0],'lowerleg.r':[0,.32,0],'foot.l':[0,.27,0],'foot.r':[0,.27,0],'upperarm.l':[.175,.12,0],'upperarm.r':[-.175,.12,0],'lowerarm.l':[0,.255,0],'lowerarm.r':[0,.255,0],'wrist.l':[0,.24,0],'wrist.r':[0,.24,0]},UP=.2;
const nm=n=>n.replace(/[.]/g,'');
function clipFix(c){const o=c.clone();o.tracks=o.tracks.filter(t=>/quaternion$/.test(t.name)||/^(hips|root)\.position$/.test(t.name)).map(t=>{if(t.name!=='hips.position')return t;const n=t.clone();n.values=n.values.slice();for(let i=1;i<n.values.length;i+=3)n.values[i]=.406+(n.values[i]-.406)*1.3+UP;return n});return o}
const girl_=k=>k==='g'?4271:9183;
// on＝{hat,fuku,back}：番号は mono.js の一覧
function make(rig,kind,on={}){const {fuku:TP=0,back=0,mi=[0,0,0,0]}=on,ST=mi[0],iro=j=>Mono.miCol(j,mi[j],kind),KG=[4,5,13].includes(TP),hat=KG?0:on.hat|0||{2:8,8:9,9:1,10:'cook',11:'hachi'}[TP]||0;
 const o=rig.clone(true),B={},bones=[];o.traverse(b=>{if(b.isMesh)b.visible=false;if(b.isBone||/^(root|hips|spine|chest|head|upper|lower|foot|toes|wrist|hand)/.test(b.name)){bones.push(b);B[b.name]=b}});
 for(const n in LEN)B[nm(n)]?.position.set(...LEN[n]);B.hips.position.y=.406+UP;
 let TX; const girl=kind==='g',HAT=KG||[1,2,6,'cook'].includes(hat),HC=V(0,1.635,.02),RX=.4,RY=.4,RZ=.39;
 const gh=ST===5?!girl:girl,both=ST===0||ST===5; // gh＝髪の形が女の子のもの。5番は もう一方の形
 for(const s of gh&&both?[1,-1]:[]){const b=new T.Bone();b.name='tail'+(s>0?'l':'r');B.head.add(b);b.position.set(s*.4,.31,-.1);bones.push(b);B[b.name]=b}
 o.updateMatrixWorld(true);const ID={};bones.forEach((b,i)=>ID[b.name]=i);const at=n=>V(0,0,0).setFromMatrixPosition(B[n].matrixWorld);
 const pos=[],nor=[],clr=[],si=[],sw=[],ix=[],hs=[];let hid=0,seed=girl_(gh?'g':'b');const rn=(a=0,b=1)=>{seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647};
 // 形を足す。c＝色か色を返すもの、w＝骨の名前か重みを返すもの
 function add(g,c,w='head'){const p=g.attributes.position,n=g.attributes.normal,o=pos.length/3,k=typeof c==='function'?null:c.isColor?c:col(c);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);pos.push(x,y,z);nor.push(n.getX(i),n.getY(i),n.getZ(i));const q=k||c(x,y,z,i);clr.push(q.r,q.g,q.b);g.H?hs.push(g.H[i][0],g.H[i][1],g.H[i][2]):hs.push(0,0,q.skin?.25:0);
   const l=(typeof w==='string'?[[w,1]]:w(x,y,z)).filter(a=>a[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){si.push(l[j]?ID[l[j][0]]:0);sw.push(l[j]?l[j][1]/s:0)}}
  if(g.index)for(let i=0;i<g.index.count;i++)ix.push(o+g.index.getX(i));else for(let i=0;i<p.count;i++)ix.push(o+i)}
 const lathe=(l,sx=1,sz=1,seg=24)=>{const g=new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),seg);g.scale(sx,1,sz);return g},smooth=(l,n=28)=>new T.SplineCurve(l.map(a=>new T.Vector2(...a))).getPoints(n).map(p=>[Math.max(0,p.x),p.y]);
 const ball=(r,x,y,z,sx=1,sy=1,sz=1,seg=12)=>{const g=new T.SphereGeometry(r,seg,Math.ceil(seg*.7));g.scale(sx,sy,sz);g.translate(x,y,z);return g};
 const pill=(r,l,a,b)=>{const g=new T.CapsuleGeometry(r,l,4,8),d=b.clone().sub(a).normalize(),m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d));m.setPosition(a.clone().add(b).multiplyScalar(.5));g.applyMatrix4(m);return g};
 const cord=(pts,r,seg=20)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,6);
 // 髪の束・リボン：線にそった平たい房。外向き out、幅と厚みは t の関数
 function lock(pts,w,d,{out=HC,n=13,m=8,taper=.75,base=.45,pow=1.6,root=.7,thin=0}={}){const cv=new T.CatmullRomCurve3(pts),P=[],I=[],K=[];for(let i=0;i<=n;i++){const t=1-Math.pow(1-i/n,thin?1.7:1),c=cv.getPoint(t),tg=cv.getTangent(t),nn=c.clone().sub(typeof out==='function'?out(t,c):out);nn.addScaledVector(tg,-nn.dot(tg)).normalize();const b=tg.clone().cross(nn),f=(base+(1-base)*ss(0,.35,t))*(1-thin*ss(.3,.95,t))*(t>taper?Math.pow(Math.max(0,1-Math.pow((t-taper)/(1-taper),pow)),root):1);
   for(let j=0;j<m;j++){const a=j/m*Math.PI*2,q=c.clone().addScaledVector(b,Math.cos(a)*w*f).addScaledVector(nn,Math.sin(a)*d*Math.max(f,.02));P.push(q.x,q.y,q.z);K.push([t,Math.sin(a),Math.cos(a)])}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,a+m,b,b,a+m,b+m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const v=(i)=>V(...P.slice(i*3,i*3+3)),e=v(1).sub(v(0)).cross(v(m).sub(v(0)));if(e.dot(v(0).sub(cv.getPoint(0)))<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}
  g.K=K;return g}
 const [h0,h1,h2]=iro(1).slice(1,4).map(col);
 const hair=(pts,w,d,o={},b='head')=>{const g=lock(pts,w,d,{n:14,m:8,...o});if(o.h==null)hid=(hid+.37)%1;const hh=o.h??hid;g.H=g.K.map(k=>[k[2]*w,o.y?o.y(k[0]):k[0],(b==='head'&&!o.y?1:3)+hh]);add(g,(x,y,z,i)=>{const[t,s]=g.K[i],c=h0.clone();const e=Math.abs(g.K[i][2]);return c.lerp(h2,Math.min(.9,.85*ss(.62,1,e)+.8*ss(.25,-.3,s)+.2*ss(.18,0,t))).lerp(h1,.6*ss(.6,1,s)*(.25+.75*ss(.1,.5,t)*ss(1,.7,t)))},b)};
 const H=(az,el,o=0)=>{const a=az*D,e=el*D;return V(HC.x+Math.sin(a)*Math.cos(e)*(RX+o*.85),HC.y+Math.sin(e)*(RY+o)+.075*ss(25,90,el),HC.z+Math.cos(a)*Math.cos(e)*(RZ+o))};
 // ── 頭と顔 ──
 const [SK,SKd]=iro(3).slice(1).map(col),jaw=k=>Math.pow(Math.max(0,1-Math.pow(k,2.25)),1/2.25),jx=k=>jaw(k)*(1-.2*k*k),jz=k=>jaw(k)*(1-.1*k*k),headAt=(x,y,z)=>{if(y<0){const k=Math.min(1,-y/RY),c=Math.max(1e-4,Math.sqrt(1-k*k));x*=jx(k)/c;z*=jz(k)/c;y*=1-.1*k}if(z>0)z*=.96;return[x,y,z]};
 SK.skin=SKd.skin=true;const mixS=(a,b,k)=>{const q=a.clone().lerp(b,k);q.skin=true;return q};{const g=new T.SphereGeometry(1,36,26);g.scale(RX,RY,RZ);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...headAt(p.getX(i),p.getY(i),p.getZ(i)));g.computeVertexNormals();g.translate(HC.x,HC.y,HC.z);add(g,SK)}
 for(const s of[1,-1]){add(ball(.09,s*.425,1.53,.02,.55,1,.75),SK);add(ball(.055,s*.46,1.53,.045,.4,1,.65),SKd)}
 add(lathe(smooth([[.085,1.18],[.078,1.26],[.09,1.36]],8)),(x,y)=>mixS(SKd,SK,ss(1.34,1.22,y)),(x,y)=>[['chest',ss(1.3,1.2,y)],['head',ss(1.2,1.3,y)]]);
 // ── 髪 ──
 {const g=new T.SphereGeometry(1,32,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),el=Math.asin(Math.min(1,Math.max(-1,v.y)))/D,az=Math.abs(Math.atan2(v.x,v.z))/D,face=ss(82,66,az)*ss(30,17,el)+ss(-34,-52,el)*(az>90?1:0),k=1-Math.min(1,face),q=.05*k-.05*(1-k);p.setXYZ(i,v.x*(RX+q),v.y*(RY+q)+.075*ss(25,90,el),v.z*(RZ+q))}g.computeVertexNormals();g.translate(HC.x,HC.y,HC.z);add(g,(x,y,z)=>h0.clone().lerp(h2,.55))}
 const crown=[-10,82,.05];
 const st=(a,w,d=.05,o={})=>{const K=w>=.12?(rn()<.45?2:3):w>=.07?(rn()<.3?1:2):1,e=a.length-1,ws=Array.from({length:K},()=>rn(.6,1.4)),W=ws.reduce((x,y)=>x+y,0);let at0=-1;for(let i=0;i<K;i++){const sh=ws[i]/W,u=K>1?at0+sh:0;at0+=sh*2;const s=u*w*68,ja=rn(-7,7),je=rn(-5,7),bend=rn(-6,6),lift=rn(-.008,.016);
  hair(a.map((p,j)=>{const k=j/e,f=.35+.65*Math.sin(Math.min(1,k*1.35)*1.9);let q=p[2]*.86;if(HAT&&p[1]>-25)q=Math.min(q,.085);return H(p[0]+s*f+ja*k*k+bend*Math.sin(k*3.14),p[1]+je*k*k*k,(q>.13&&j===e?.13+(q-.13)*.3:q)+lift*Math.sin(k*3.14))}),K>1?w*sh*1.5:w*rn(.75,1.05),d*(K>1?.72:.88)*rn(.85,1.15),{base:.45,...o,thin:rn(.42,.6),taper:.82,pow:2,root:.5,n:11,m:6})}};
 if(gh){
  // 前髪：つむじから大きな束で流す
  st([[-6,80,.09],[-34,60,.12],[-44,34,.115],[-38,18,.09],[-27,7,.08]],.16);
  st([[-4,80,.09],[-22,62,.13],[-29,38,.13],[-23,22,.11],[-11,8,.09]],.14,.05);
  st([[6,80,.09],[32,60,.12],[42,34,.115],[37,18,.09],[30,8,.08]],.16);
  st([[4,80,.09],[22,62,.13],[27,38,.13],[20,20,.11],[5,2,.09]],.15,.05);
  st([[2,82,.1],[-6,62,.15],[-9,40,.155],[-3,26,.14],[14,14,.125]],.095,.04);
  st([[0,80,.08],[-2,60,.11],[-3,38,.105],[-2,18,.085],[1,5,.075]],.13,.04);
  st([[-8,82,.09],[-50,58,.13],[-60,32,.13],[-56,8,.1],[-52,-10,.08]],.11);
  st([[8,82,.09],[50,58,.13],[60,32,.13],[56,8,.1],[52,-10,.08]],.11);
  }
 if(gh&&both){
  for(const s of[1,-1]){
   st([[s*14,82,.08],[s*64,54,.12],[s*72,22,.12],[s*69,-14,.1],[s*64,-36,.09],[s*56,-52,.06]],.1,.05,{taper:.6,pow:2.2,root:.6});
   st([[s*16,82,.08],[s*78,50,.12],[s*86,16,.12],[s*82,-22,.11],[s*78,-44,.09],[s*72,-58,.05]],.09,.045,{taper:.6,pow:2.2,root:.6})}
  for(const s of[1,-1]){st([[s*12,82,.09],[s*56,56,.135],[s*66,28,.135],[s*64,0,.115],[s*60,-20,.105],[s*57,-32,.09]],.045,.035,{taper:.5});st([[s*20,82,.09],[s*84,52,.14],[s*96,20,.145],[s*94,-14,.13],[s*88,-36,.12],[s*84,-50,.1]],.05,.035,{taper:.5})}
  for(let i=0;i<10;i++){const az=100+i*17.8,e=az>180?-1:1,l=(i%3)*5;st([[az,84,.1],[az,56,.15],[az+3,22,.148],[az-e*2,-10,.115],[az-e*5,-30-l,.075],[az-e*6,-42-l,.05]],.07,.04,{base:.4,taper:.55})}
  for(let i=0;i<9;i++){const az=92+i*22,e=az>180?-1:1;st([[az,84,.09],[az,56,.13],[az,20,.125],[az-e*3,-12,.085],[az-e*6,-32-(i%2)*7,.03],[az-e*8,-46-(i%2)*8,.03]],.165,.05,{base:.35,taper:.6})}
  // ふたつ結び：大きく波うって、先はくるんと丸まる
  for(const s of[1,-1]){const b='tail'+(s>0?'l':'r'),O=at(b),q=(x,y,z)=>V(O.x+s*x,O.y+y,O.z+z);tail(q,b);bow(q(.08,.05,.2),.165,'#fff0dc','#e8cfa6',b,s*.2,V(s*.08,.05,1))}
 }
 // ふさ：q が置く場所を決める
 function tail(q,b,x={}){
   // 束はみんな同じ波にそって流れる。k＝0が結び目、1が毛先
   const cx=(k,g,A=1,F=8.8)=>.03+.2*Math.sin(Math.min(1,k*1.6)*1.57)+.07*k+.085*ss(.05,.4,k)*A*Math.sin(k*F-1.7+g),cy=k=>.03+.06*Math.sin(Math.min(1,k*5)*3.14)-.84*Math.pow(k,1.12),env=k=>.3+.8*ss(0,.4,k)-.28*ss(.6,1,k);
   const strand=(X,Z,w,L,g,A,F,sw)=>{const p=(k,o)=>q(cx(k,o?0:g,A,F)+(o?0:X*env(k)+sw*k*k),cy(k),(o?0:Z*env(k))+.025*Math.sin(k*6+g*2));hair(Array.from({length:12},(_,j)=>p(j/11*L)),w,w*.64,{...x,out:Math.hypot(X,Z)<.03?q(.1,-.3,-.6):t=>p(t*L,1),n:19,m:6,base:.55,thin:rn(.28,.45),taper:1-1.7*w,pow:2,root:.5},b)};
   for(let c=0;c<9;c++){const th=c/9*Math.PI*2+rn(-.25,.25),R=c%4===3?rn(.3,.5):rn(.8,1.12),CX=Math.cos(th)*.15*R,CZ=Math.sin(th)*.105*R,L=[.95,.76,.88,.68,.99,.8,.92,.72,.85][c]+rn(-.03,.03),g=-CX*2.2+rn(-.45,.45),A=rn(.7,1.25),F=rn(8,9.6),sw=rn(-.045,.045),n=1+(c%3?1:2);
    for(let i=0;i<n;i++)strand(CX+(i?rn(-.045,.045):0),CZ+(i?rn(-.035,.035):0),i?rn(.032,.05):rn(.062,.09),L*(i?rn(.84,1.03):1),g+rn(-.2,.2),A,F,sw+rn(-.02,.02))}
   for(let i=0;i<2;i++)strand(rn(-.16,.12),rn(.05,.15),.026,rn(.6,.85),rn(-.8,.8),rn(.8,1.3),rn(8,9.6),0)}
 if(!gh){
  st([[-6,80,.09],[-38,60,.13],[-48,34,.125],[-42,17,.095],[-32,5,.085]],.15);
  st([[-4,80,.09],[-20,62,.13],[-26,38,.135],[-19,20,.115],[-8,5,.095]],.145,.05);
  st([[6,80,.09],[30,60,.13],[40,36,.13],[37,19,.105],[28,7,.09]],.155);
  st([[4,80,.09],[16,62,.145],[20,38,.142],[14,19,.12],[2,-3,.095]],.145,.05);
  st([[2,82,.1],[-4,62,.155],[-4,40,.165],[4,22,.145],[18,8,.13]],.09,.04);
  st([[0,80,.08],[-2,60,.11],[-2,38,.11],[-3,18,.09],[-4,3,.075]],.13,.04);
  st([[8,82,.08],[48,58,.125],[58,34,.13],[55,12,.11],[50,-6,.095]],.12);
  st([[-8,82,.09],[-56,56,.14],[-66,30,.14],[-64,8,.11],[-60,-14,.1]],.095);
  st([[10,82,.09],[62,56,.14],[72,30,.14],[70,8,.11],[65,-13,.105]],.095);
  }
 if(!gh&&both){
  // 横とうしろ：外にはねる毛先
  for(const s of[1,-1]){
   st([[s*20,82,.09],[s*80,52,.14],[s*90,28,.15],[s*92,14,.15],[s*98,7,.25]],.1);
   st([[s*30,80,.09],[s*104,50,.14],[s*114,20,.14],[s*118,-4,.12],[s*118,-16,.15],[s*114,-20,.24]],.11);
   st([[s*30,80,.1],[s*86,58,.18],[s*98,44,.19],[s*108,36,.32]],.085,.045);
   st([[s*22,80,.1],[s*60,60,.18],[s*74,42,.19],[s*84,30,.2],[s*92,26,.31]],.08,.045);
   st([[s*60,82,.09],[s*132,54,.14],[s*138,18,.13],[s*134,-18,.11],[s*126,-40,.15],[s*122,-44,.23]],.13);
   st([[s*80,82,.09],[s*160,56,.14],[s*162,20,.13],[s*158,-22,.1],[s*154,-48,.13]],.14);
   st([[s*70,82,.1],[s*140,60,.17],[s*150,36,.18],[s*156,16,.2],[s*160,10,.3]],.1,.045)}
  st([[180,84,.09],[180,56,.15],[180,20,.14],[180,-20,.11],[176,-52,.13]],.14);
  // つむじの大きな束と、くるんとした毛
  st([[8,82,.1],[40,70,.19],[64,58,.21],[80,50,.24],[88,52,.36]],.1,.045);
  st([[-4,84,.09],[-30,76,.19],[-56,62,.21],[-70,46,.2],[-72,34,.17]],.05,.03);
  st([[20,84,.09],[-60,80,.2],[-90,62,.21],[-100,50,.3]],.075,.04);
 }
  // ── ほかの髪型。前髪は その子のまま、横と うしろを作る ──
 if(!both){const cap=o=>HAT?Math.min(o,.085):o,low=HAT||[5,7,8].includes(hat),rb=['#fff0dc','#e8cfa6'];
  // かおの横の髪
  for(const s of[1,-1]){st([[s*14,82,.08],[s*64,54,.12],[s*72,22,.12],[s*69,-14,.1],[s*64,-36,.09],[s*56,-52,.06]],.09,.045,{taper:.6,pow:2.2,root:.6});st([[s*12,82,.09],[s*56,56,.135],[s*66,28,.135],[s*64,0,.115],[s*60,-20,.105],[s*57,-32,.09]],.045,.035,{taper:.5})}
  // 頭にそって a から b へ とかす
  const dir=(az,el)=>V(Math.sin(az*D)*Math.cos(el*D),Math.sin(el*D),Math.cos(az*D)*Math.cos(el*D)),comb=(a,b,o0,o1,w,d=.04)=>{const p=dir(...a),e=dir(...b),j=rn(-.05,.05);hair(Array.from({length:8},(_,i)=>{const k=i/7,v=p.clone().lerp(e,k).add(V(j*Math.sin(k*3.14),0,0)).normalize();return H(Math.atan2(v.x,v.z)/D,Math.asin(v.y)/D,cap(o0+(o1-o0)*k+.05*Math.sin(k*3.14)))}),w,d,{base:.6,taper:.86,thin:.25,root:.6,n:12,m:6})};
  // 頭から まっすぐ下へ。az＝向き、y1＝毛先の高さ、curl＝毛先の内がわへの丸まり
  const fall=(az,y1,R,w,{A=.03,ph=0,nar=.2,curl=0,n=16,y}={})=>{const a=az*D,sn=Math.sin(a),cs=Math.cos(a),pts=[H(az,84,cap(.08)),H(az,60,cap(.13)),H(az,34,cap(R))],y0=1.72;for(let i=0;i<7;i++){const k=i/6,m=(1-nar*ss(.25,1,k))*(1-curl*ss(.6,1,k)),q=A*Math.sin(k*7.5+ph)*k,rr=HAT?R-.05+.05*ss(.3,.6,k):R;pts.push(V(sn*(RX+rr)*m+cs*q,y0+(y1-y0)*k,HC.z+cs*(RZ+rr)*m-sn*q))}hair(pts,w,w*.42,{n,m:6,base:.5,thin:rn(.08,.26),taper:.88,pow:2,root:.5,y})};
  if(ST===1){const y=t=>Math.max(0,(t-.5)/.5)*.75; // ロング：ゆるく波うつ
   for(let i=0;i<16;i++)fall(84+i*12.8+rn(-3,3),rn(.76,.9),.09,rn(.1,.13),{A:.02,ph:i*.7,nar:.3,y});
   for(let i=0;i<27;i++){const az=74+i*8.15+rn(-2.5,2.5),e=Math.min(az,360-az);fall(az,(e<95?.98:.74)+rn(-.08,.17),.13+rn(-.015,.022),rn(.04,.085),{A:rn(.02,.075),ph:i*.45+rn(-1.3,1.3),nar:.26+rn(-.1,.08),n:22,y})}
   for(let i=0;i<9;i++)fall(88+i*23+rn(-8,8),rn(.8,1.12),.155,rn(.022,.034),{A:rn(.05,.09),ph:rn(0,6),nar:.2+rn(-.08,.05),n:22,y})}
  if(ST===2){ // ボブ：あごの高さで 内がわに丸まる
   for(let i=0;i<14;i++)fall(86+i*14.5+rn(-3,3),rn(1.2,1.26),.09,rn(.1,.13),{A:.01,nar:.12,curl:.3,n:12});
   for(let i=0;i<25;i++){const az=70+i*9.15+rn(-2.5,2.5);fall(az,1.24+rn(-.07,.08),.14+rn(-.014,.02),rn(.045,.085),{A:rn(.005,.04),ph:rn(0,6),nar:.06,curl:rn(.15,.45),n:20})}
   for(let i=0;i<8;i++)fall(84+i*27+rn(-9,9),rn(1.24,1.42),.158,rn(.022,.034),{A:rn(.02,.05),ph:rn(0,6),nar:.04,curl:rn(-.05,.35),n:20})}
  if(ST===3){const E=HAT?-26:low?34:54,P=H(180,E,cap(.1)); // ポニーテール
   for(let i=0;i<19;i++){const g=-116+i*12.9;comb([180+g,Math.abs(g)>85?-16:-40],[180+g*.06,E],.045,.1,rn(.07,.1))}
   for(let i=0;i<11;i++)comb([(i-5)*17,70-Math.abs(i-5)*3],[180+(5-i)*1.5,E],.07,.085,rn(.07,.095));for(const s of[1,-1])for(const[a,e]of[[84,44],[90,28],[92,12],[104,-4]])comb([s*a,e],[180-s*2,E],.06,.09,rn(.075,.1));
   const q=(x,y,z)=>V(P.x+z*1.9,P.y+y*(HAT?.8:1.02),P.z-x*(HAT?.55:.95)-.02);tail(q,'head',{y:t=>t*.9});
   const f=V(0,.35,-1);girl?bow(P.clone().add(V(0,.03,-.09)),.17,...rb,'head',0,f):band(P.clone().add(V(0,0,-.05)),f,.075,'#4a5a8c')}
  if(ST===4)for(const s of[1,-1]){const B=low?[s*112,-2]:[s*88,47],R=.15,c=H(...B,low?.13:.15); // おだんご
   for(const[a,e]of[[66,-14],[84,-22],[102,-36],[120,-40],[138,-41],[156,-42],[174,-42]])comb([s*a,e],B,.045,.09,rn(.07,.095));for(const[a,e]of[[25,72],[55,64],[110,72],[160,60],[168,25],[177,78],[176,46],[176,8],[176,-14],[176,-30],[88,20]])comb([s*a,e],B,.08,.09,rn(.08,.1));
   if(HAT)continue;add(ball(R*.93,...c.toArray(),1,1,1,14),h0.clone().lerp(h2,.45));
   const n=c.clone().sub(HC).normalize(),u=V(0,1,0).cross(n).normalize(),v=n.clone().cross(u);for(let i=0;i<9;i++){const r=[.98,.98,.98,.86,.86,.86,.6,.6,.32][i]*R,z=[.02,.02,.02,.09,.09,.09,.13,.13,.15][i],a0=i*2.1+rn(0,.6),L=i<6?2.9:3.8;hair(Array.from({length:9},(_,j)=>{const g=a0+L*j/8;return c.clone().addScaledVector(u,Math.cos(g)*r).addScaledVector(v,Math.sin(g)*r).addScaledVector(n,z+.015*Math.sin(j))}),rn(.045,.06),.03,{out:c,n:14,m:6,base:.35,taper:.7,thin:.2,h:.4})}
   if(girl)bow(c.clone().addScaledVector(n,-.06).add(V(-s*.02,-.05,.14)),.1,...rb,'head',-s*.4,V(s*.2,.1,1))}
  if(ST===6){ // みつあみ：耳のうしろから 胸の前へ
   for(let i=0;i<10;i++){const g=(i-4.5)*20.5,s=g>0?-1:1;comb([180+g*.6,80],[s*(116-Math.abs(g)*.0),-34],.09,.05,rn(.09,.12));comb([180+g*.12+(s>0?-3:3),52-i%5*20],[s*112,-34],.09,.05,rn(.08,.1))}
   for(let s of[1,-1])for(const e of[60,40])comb([s*82,e],[s*110,-32],.09,.05,.1);
   for(const s of[1,-1]){const C=new T.CatmullRomCurve3([H(s*110,-30,.03),V(s*.41,1.25,.0),V(s*.37,1.12,.14),V(s*.31,.98,.235),V(s*.29,.82,.27)]),N=26;
    for(let i=0;i<3;i++)hair(Array.from({length:N},(_,j)=>{const k=j/(N-1),g=k*Math.PI*5+i*2.094,m=1-.3*k;return C.getPoint(k).add(V(Math.sin(g)*.042*m,0,Math.sin(g*2)*.026*m))}),.05,.042,{out:t=>C.getPoint(t).add(V(-s*.08,0,-.4)),n:36,m:7,base:.8,taper:.97,h:.3});
    const e=C.getPoint(1);for(let i=0;i<4;i++)hair([e,e.clone().add(V((i-1.5)*.03,-.06,.012)),e.clone().add(V((i-1.5)*.025,-.15+rn(-.02,.02),0))],.032,.024,{out:e.clone().add(V(0,0,-.3)),n:8,m:6,base:.5,h:.3});
    girl?bow(e.clone().add(V(0,.01,.05)),.085,...rb,'head',0,V(s*.15,.1,1)):band(e,V(0,1,0),.045,'#4a5a8c')}}
 }
 function band(c,n,r,k){const g=new T.TorusGeometry(r,r*.36,8,20);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),n.clone().normalize()));g.translate(c.x,c.y,c.z);add(g,k)}
 // リボン
 function bow(c,s,a,dk,b,rot=0,face=V(0,0,1)){const A=col(a),K=col(dk),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),face.clone().normalize()),f=(x,y,z)=>V(x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot),z).multiplyScalar(s).applyQuaternion(q).add(c),bk=c.clone().addScaledVector(face.clone().normalize(),-s*1.5);
  const p=(pts,w,d,o)=>{const g=lock(pts,w*s,d*s,{out:bk,n:9,m:8,...o});add(g,(x,y,z,i)=>A.clone().lerp(K,.8*ss(.35,-.4,g.K[i][1])+.45*ss(.22,0,g.K[i][0])),b)};
  for(const k of[1,-1]){p([f(k*.05,0,.1),f(k*.45,.1,.24),f(k*1,.2,.26),f(k*1.55,.3,.1)],.62,.2,{base:.22,taper:.86,pow:3.5});p([f(k*.05,-.05,.05),f(k*.32,-.5,.12),f(k*.5,-1.05,.1),f(k*.62,-1.5,.08)],.3,.1,{base:.45,taper:.94,pow:4})}
  add(ball(.24*s,...f(0,0,.24).toArray(),1,1.1,.8),A.clone().lerp(K,.25),b)}
 // ── 体 ──
 const torso=(x,y)=>[['hips',ss(.82,.68,y)],['spine',ss(.68,.8,y)*ss(1,.88,y)],['chest',ss(.88,1,y)]],AX=a=>a<.14?a:.14+(a-.14)*1.2,arm=s=>(x)=>{const b=x*s,a=b<.14?b:.14+(b-.14)/1.2,l=s>0?'l':'r';return[['chest',ss(.21,.13,a)],['upperarm'+l,ss(.13,.21,a)*ss(.45,.32,a)],['lowerarm'+l,ss(.32,.45,a)*ss(.63,.56,a)],['wrist'+l,ss(.56,.63,a)]]},leg=s=>(x,y)=>{const l=s>0?'l':'r';return[['hips',ss(.62,.76,y)],['upperleg'+l,ss(.76,.62,y)*ss(.32,.46,y)],['lowerleg'+l,ss(.46,.32,y)*ss(.09,.15,y)],['foot'+l,ss(.15,.09,y)]]};
 const AY=at('upperarml').y,side=(g,s)=>{g.rotateZ(-s*Math.PI/2);g.translate(0,AY,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,s*AX(p.getX(i)*s));return g},LX=s=>s*.115;
 const top=girl?'#fdefe4':'#6ba9ee',topD=girl?'#ecd3c0':'#4a84d0',tc=col(top),td=col(topD);
 const hand=s=>{const w=arm(s),X=s*(AX(.665)-.012);add(ball(.062,X,AY,.0,1.05,.72,1),SK,w);[[-.036,.0],[-.012,.012],[.013,.012],[.037,.002]].forEach(([z,l],i)=>add(pill(.0165,.05,V(X+s*.045,AY,z*.9),V(X+s*(.105+l),AY-.004,z*1.35)),SK,w));add(pill(.0175,.04,V(X+s*.005,AY,.04),V(X+s*.05,AY-.005,.092)),SK,w)};
 if(TP<2)for(const s of[1,-1]){
  // そで
  add(side(lathe(smooth(girl?[[.0,.05],[.085,.09],[.1,.16],[.092,.26],[.093,.36],[.105,.46],[.112,.54],[.085,.585]]:[[.0,.05],[.09,.09],[.108,.16],[.1,.26],[.104,.36],[.112,.46],[.118,.54],[.1,.585]])),s),(x,y,z)=>tc.clone().lerp(td,.3*ss(AY+.02,AY-.1,y)),arm(s));
  if(girl){const g=side(lathe(smooth([[.074,.57],[.09,.58],[.094,.6],[.088,.63],[.07,.632]],14),1,1,48),s);add(g,(x,y,z)=>tc.clone().lerp(td,.35+.3*Math.sign(Math.sin(Math.atan2(y-AY,z)*24))),arm(s))}
  else add(side(lathe(smooth([[.074,.56],[.1,.572],[.108,.6],[.098,.63],[.07,.632]],14)),s),'#f7f7f5',arm(s));
  hand(s);
  const lx=LX(s),w=leg(s),fz=at('footl').z,mv=g=>(g.translate(lx,0,0),g);
  if(girl){
   add(mv(lathe(smooth([[.07,.1],[.072,.2],[.078,.33],[.088,.46],[.108,.62],[.115,.72]]))),(x,y)=>mixS(SK,SKd,.25*ss(.5,.62,y)),w);
   add(mv(lathe(smooth([[.118,.55],[.122,.6],[.12,.74]],10))),'#28335a',w);
   // ルーズソックス
   const l=[];for(let i=0;i<=30;i++){const t=i/30;l.push([.094+.036*Math.pow(1-t,1.3)*ss(-.02,.12,t)+(t>.88?.005:0),.075+t*.31])}l.push([.078,.383]);const g=lathe(l,1,1,36),p=g.attributes.position,fo=(a,y)=>Math.sin((y-.075)/.31*17+.55*Math.sin(a*2+s)+.4*Math.sin(a+1.7*s));for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+(.075*fo(a,y)*ss(.36,.26,y)+.012*Math.sign(Math.sin(a*30)))*(y<.38?1:0);p.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();const C=[];for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i);C.push(col('#fffcf6').lerp(col('#d8cdc4'),.6*ss(-.1,-1,fo(a,y))*ss(.36,.26,y)+.22*(Math.sin(a*30)<0?1:0)))}add(mv(g),(x,y,z,i)=>C[i],w);
  }else{
   const wd=col(girl?'#33406e':'#3d3c48'),wk=col(girl?'#1d2648':'#24232c');add(mv(lathe(smooth([[.0,.085],[.12,.09],[.148,.105],[.15,.14],[.137,.19],[.139,.24],[.128,.33],[.126,.48],[.132,.62],[.126,.76]],40),1,1.04)),(x,y,z)=>wd.clone().lerp(wk,.55*ss(.6,-.6,Math.sin(y*38+x*9))*ss(.36,.2,y)),w);
   const g=new T.BoxGeometry(.05,.17,.16,4,6,6);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),k=1-.12*(Math.abs(v.y/.075)**4+Math.abs(v.z/.065)**4)/2;p.setXYZ(i,v.x*k,v.y*k,v.z*k)}g.computeVertexNormals()}g.translate(s*.112,.43,.03);add(mv(g),wd.clone().lerp(col('#ffffff'),.09),w);const f=new T.BoxGeometry(.06,.05,.17);f.translate(s*.113,.5,.03);add(mv(f),wd.clone().lerp(col('#ffffff'),.16),w)}
  shoe(lx,fz,w)}
 function shoe(lx,fz,w){const f=()=>['foot'+(lx>0?'l':'r')],W=()=>[[f()[0],1]],form=(sx,sz,y0,hh,zc,fn)=>{const g=new T.SphereGeometry(1,18,12),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);y=y<0?Math.max(y,-.5)*.3:y;const t=(z+1)/2;y*=1-.38*ss(.45,1,t);x*=1+.14*ss(.3,.85,t);p.setXYZ(i,lx+x*sx,y0+y*hh,zc+z*sz)}g.computeVertexNormals();return g};
  const slab=(sx,sz,y0,y1,c)=>{const l=[[0,y0],[.96,y0],[1,y0+.008],[1,y1-.008],[.97,y1],[0,y1]],g=lathe(l,1,1,32),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),t=(z+1)/2;p.setXYZ(i,lx+p.getX(i)*sx*(1+.14*ss(.3,.85,t)),p.getY(i),fz+.055+z*sz)}g.computeVertexNormals();add(g,c,W)};
  if(TP===13){const A=girl?'#ff8fb0':'#4f9cf0';slab(.122,.2,0,.045,'#6b7488');add(form(.124,.196,.044,.15,fz+.055),'#f7f9fd',W);const g=lathe([[.1,.15],[.128,.155],[.132,.2],[.118,.215]],1,1,26);g.translate(lx,0,0);add(g,A,w);return}
  if(TP===9){const c=girl?'#5b3f8f':'#7a4a30',k=girl?'#3d2966':'#54301f';slab(.09,.16,0,.035,k);add(form(.088,.156,.034,.12,fz+.05),c,W);add(lock([V(lx,.07,fz+.15),V(lx,.085,fz+.24),V(lx,.15,fz+.29),V(lx,.185,fz+.26)],.055,.042,{out:V(lx,.3,fz),base:1,taper:.5,pow:1.6,n:10}),c,W);add(ball(.022,lx,.19,fz+.255,1,1,1,8),'#f6cf6a',W);return}
  if(TP===11){const k=girl?'#432649':'#232c40';slab(.09,.165,0,.03,'#17141d');add(form(.088,.16,.03,.12,fz+.05),k,W);add(cord([V(lx-Math.sign(lx)*.03,.12,fz+.12),V(lx-Math.sign(lx)*.032,.085,fz+.185),V(lx-Math.sign(lx)*.032,.04,fz+.212)],.006,8),'#17141d',W);return}
  if(TP===12){slab(.09,.168,0,.045,girl?'#d23a55':'#54432f');slab(.088,.164,.045,.052,'#f2d9a0');add(form(.078,.145,.052,.105,fz+.045),'#fffdf8',W);for(const s of[1,-1])add(cord([V(lx,.1,fz+.165),V(lx+s*.035,.142,fz+.11),V(lx+s*.08,.08,fz+.02)],.013,10),girl?'#f2c75c':'#e9e3d2',W);return}
  if(KG){const di=TP===5,c=di?(girl?'#8edbb6':'#7cc77e'):girl?'#fffaf6':'#ffffff';add(form(.125,.19,.0,.17,fz+.05),c,W);for(let i=0;i<3;i++)add(ball(di?.03:.02,lx+(i-1)*.07,di?.035:.05,fz+(di?.225:.232)-Math.abs(i-1)*.02,1,.9,1,8),di?'#fff6df':'#ffb9c8',W);return}
  if(TP===8){slab(.106,.18,0,.05,'#3b3b42');add(form(.106,.178,.048,.105,fz+.055),'#4b4b52',W);add(form(.1,.12,.07,.13,fz+.01),'#6cabf0',W);return}
  if(TP===6){const wd='#c98f5c';slab(.09,.165,.045,.075,wd);for(const z of[-.03,.12]){const g=new T.BoxGeometry(.15,.05,.035);g.translate(lx,.024,fz+z);add(g,'#a87344',W)}add(form(.07,.135,.07,.085,fz+.05),SK,W);for(const s of[1,-1])add(cord([V(lx,.078,fz+.16),V(lx+s*.035,.128,fz+.11),V(lx+s*.074,.085,fz+.02)],.013,10),girl?'#ec6a8c':'#26356b',W);return}
  if(TP===2||TP===3){const k='#2f2a38',boot=TP===3||!girl;slab(boot?.1:.09,boot?.176:.162,0,boot?.06:.055,'#17141d');add(form(boot?.098:.086,boot?.17:.156,.054,boot?.135:.1,fz+.055),k,W);
   if(boot){const top=TP===3?.31:.24,g=lathe(smooth([[.092,.09],[.09,.15],[.098,.22],[.11,top-.01],[.112,top]],16));g.translate(lx,0,0);add(g,k,w);const q=lathe([[.11,top-.02],[.118,top-.015],[.118,top+.004],[.108,top+.008]],1,1,24);q.translate(lx,0,0);add(q,TP===3?'#dfe5ee':'#5068c4',w);for(let i=0;i<4;i++)add(cord([V(lx-.04,.17+i*.03,fz+.1-i*.008),V(lx+.04,.182+i*.03,fz+.1-i*.008)],.008,4),TP===3?'#e8edf4':'#fffaf7',w)}
   else{for(const z of[.0,.055]){const g=new T.TorusGeometry(.078,.011,8,20,Math.PI);g.scale(1,1.15-z*3,1.6);g.rotateX(-.3);g.translate(lx,.065,fz+.03+z);add(g,'#17141d',W)}add(ball(.014,lx+Math.sign(lx)*.07,.1,fz+.06,1,1,1,8),'#ffe08a',W);bow(V(lx,.135,fz+.17),.032,'#c23d68','#8a2446',f()[0],0,V(0,.8,.6))}return}
  if(girl){slab(.088,.16,0,.035,'#4c2a1f');add(form(.084,.154,.034,.12,fz+.055),'#7a4431',W);const g=new T.TorusGeometry(.078,.014,8,20,Math.PI);g.scale(1,1.02,1.7);g.rotateX(-.35);g.translate(lx,.052,fz+.085);add(g,'#8f5540',W)}
  else{slab(.102,.178,0,.05,'#fafaf8');add(form(.102,.176,.048,.15,fz+.055),(x,y,z)=>col(z>fz+.185||y<.062?'#fafaf8':'#5f9fe8'),W);for(let i=0;i<3;i++)add(cord([V(lx-.06,.142-i*.017,fz+.085+i*.03),V(lx,.176-i*.02,fz+.092+i*.032),V(lx+.06,.142-i*.017,fz+.085+i*.03)],.011,8),'#ffffff',W)}}
 if(TP<2){if(girl){
  // スカート
  const l=smooth([[.15,.86],[.165,.8],[.205,.7],[.258,.6],[.285,.545]],11),g=lathe([...l,[.27,.545],[.2,.7]],1,.92,88),p=g.attributes.position,F=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),u=((a/(Math.PI*2)*22)%1+1)%1,k=ss(.86,.6,y)*(.028*(u<.75?u/.75:1-(u-.75)/.25)-.012);const r=Math.hypot(x,z);p.setXYZ(i,x*(1+k/r),y,z*(1+k/r));F.push(u)}g.computeVertexNormals();
  g.H=F.map((u,i)=>[p.getY(i),0,-1]);const nv=col(girl?'#33406e':'#3d3c48'),nd=col(girl?'#1d2648':'#24232c');add(g,(x,y,z,i)=>nv.clone().lerp(nd,.8*ss(.7,.98,F[i])+.5*ss(.12,0,F[i])),(x,y,z)=>{const h=.5*ss(.78,.56,y);return[['hips',1-h],['upperlegl',h*ss(-.06,.06,x)],['upperlegr',h*ss(.06,-.06,x)]]});
  // カーディガン
  add(lathe(smooth([[.2,.735],[.222,.755],[.226,.8],[.206,.9],[.196,1.0],[.196,1.08],[.17,1.15],[.1,1.2],[.07,1.21]],34),1.04,.86),(x,y,z)=>{const v=.105*ss(1.0,1.2,y);return z>0&&y>1.02&&Math.abs(x)<v?col('#fffdfa'):tc.clone().lerp(td,.45*ss(.012,.002,Math.abs(x))*(z>0?1:0))},torso);
  add(lathe(smooth([[.2,.715],[.228,.72],[.236,.745],[.23,.775],[.21,.785]],12),1.04,.86,72),(x,y,z)=>tc.clone().lerp(td,.35+.3*Math.sign(Math.sin(Math.atan2(x,z)*30))),torso);
  for(let i=0;i<4;i++){const y=.79+i*.068,R=.196+.02*ss(.95,.8,y);add(ball(.017,.026,y,R*.86+.004,1,1,.5),'#fff8ea',torso);add(ball(.007,.026,y,R*.86+.013,1,1,.4),'#dcc7a4',torso)}
  for(const s of[1,-1])add(lock([V(s*.09,1.225,-.05),V(s*.1,1.215,.04),V(s*.075,1.175,.125),V(s*.03,1.13,.172)],.042,.013,{out:V(0,1.12,0),taper:.8,base:.8}),'#ffffff',()=>[['chest',1]]);
  if(TP!==1&&back!==1&&back!==2)bow(V(0,1.125,.185),.098,'#ff9fab','#e4788a','chest');
 }else{
  const wt=col('#fafaf8'),wd=col('#dfe3ea');
  add(lathe(smooth([[.1,.69],[.19,.695],[.2,.72],[.19,.8],[.18,.95],[.18,1.08],[.155,1.15],[.09,1.2],[.07,1.21]],30),1.05,.86),(x,y)=>wt.clone().lerp(wd,.6*ss(.742,.732,y)*ss(.72,.73,y)),torso);
  // 前のあいた上着
  const pr=smooth([[.222,.715],[.236,.73],[.238,.78],[.222,.9],[.212,1.02],[.206,1.1],[.175,1.165],[.11,1.21]],28),op=.62,N=44,P=[],I=[],R=[];pr.forEach(([r,y])=>{for(let j=0;j<=N;j++){const o=op*(.72+.4*ss(1.1,.75,y)),a=o+(Math.PI*2-2*o)*j/N;P.push(Math.sin(a)*r*1.06,y,Math.cos(a)*r*.92);R.push(Math.min(j,N-j))}});const M=pr.length;for(let i=0;i<M-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}
  const K=P.length/3,P2=P.map((v,i)=>i%3===1?v:v*.93),I2=[];for(let i=0;i<I.length;i+=3)I2.push(K+I[i],K+I[i+2],K+I[i+1]);for(let i=0;i<M-1;i++)for(const j of[0,N]){const a=i*(N+1)+j,b=a+N+1;j?I2.push(a,K+a,b,b,K+a,K+b):I2.push(a,b,K+a,b,K+b,K+a)}for(let j=0;j<N;j++)I2.push(j,K+j,j+1,j+1,K+j,K+j+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...P,...P2],3));g.setIndex([...I,...I2]);g.computeVertexNormals();add(g,(x,y,z,i)=>i>=K?col('#eef1f5'):tc.clone().lerp(td,.7*ss(.752,.742,y)*ss(.732,.742,y)),torso);
  for(const j of[0,N]){const pts=[];for(let i=0;i<M;i+=2){const a=i*(N+1)+j;pts.push(V(P[a*3]*.99,P[a*3+1],P[a*3+2]*1.01))}add(cord(pts,.009,24),'#e9edf2',torso)}
  {const a=j=>V(P[j*3],P[j*3+1],P[j*3+2]);add(pill(.012,.03,a(0).add(V(0,.0,.008)),a(0).add(V(0,-.045,.01))),'#c9ced6',torso)}
  for(const s of[1,-1])add(cord([V(s*.135,.86,.175),V(s*.185,.8,.14)],.007,6),topD,torso);
  // フードとひも
  const hd=(pts,w,d)=>add(lock(pts,w,d,{out:V(0,1.1,0),taper:.97,base:1,n:24,m:14}),(x,y,z)=>wt.clone().lerp(wd,.5*ss(1.2,1.14,y)),()=>[['chest',1]]);
  hd([V(.035,1.13,.185),V(.1,1.19,.13),V(.165,1.225,.0),V(.13,1.235,-.12),V(0,1.235,-.175),V(-.13,1.235,-.12),V(-.165,1.225,0),V(-.1,1.19,.13),V(-.035,1.13,.185)],.05,.035);
  add(ball(.15,0,1.17,-.185,1.05,.85,.55),(x,y)=>wt.clone().lerp(wd,.5*ss(1.2,1.08,y)),'chest');
  for(const s of[1,-1]){add(cord([V(s*.055,1.14,.195),V(s*.062,1.07,.205),V(s*.066,.985,.196)],.0075,12),'#ffffff',torso);add(ball(.013,s*.066,.972,.196,1,1.5,1),'#dfe3ea',torso)}
 }}
 const star=(R,d,x,y,z,rx,c,w)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?R*.52:R;s[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:R*.16,bevelThickness:d*.7,bevelSegments:3});g.rotateX(rx);g.translate(x,y,z);add(g,c,w)};
 // ── 形のちがう服：2 ゴスロリ、3 パンク、4 うさぎ、5 きょうりゅう、6 ゆかた、7 みずぎ、8 ほしの せいふく、9 まほうつかい、10 パティシエ、11 にんじゃ、12 着物、13 うちゅう服 ──
 // 波うつフリル。prof は内から外へ
 const ruf=(prof,n,amp,c,{w=torso,edge,at=.8,sx=1,sz=1,f,seg=96}={})=>{const g=lathe(prof,1,1,seg),p=g.attributes.position,R=prof.length,K=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=(i%R)/(R-1),a=Math.atan2(z,x),q=1+amp*k*Math.sin(n*a);K.push([k,Math.sin(n*a)]);p.setXYZ(i,x*q*sx,p.getY(i),z*q*sz)}if(f)f(g);g.computeVertexNormals();const A=col(c),B=col(edge||c);add(g,(x,y,z,i)=>K[i][0]>at?B:A.clone().multiplyScalar(1-.16*ss(.2,-1,K[i][1])*K[i][0]),w)};
 const skW=(x,y)=>{const h=.62*ss(.78,.5,y);return[['hips',1-h],['upperlegl',h*ss(-.08,.08,x)],['upperlegr',h*ss(.08,-.08,x)]]};
 // すその長い服：もも と ひざ下の 両方に ついていく
 const rbW=(x,y)=>{const h=.86*ss(.8,.52,y),k=.4*ss(.5,.28,y),l=ss(-.07,.07,x),r=1-l;return[['hips',1-h],['upperlegl',h*l*(1-k)],['upperlegr',h*r*(1-k)],['lowerlegl',h*l*k],['lowerlegr',h*r*k]]};
 const flat=(a,b,f)=>{const p=col(a),q=col(b);return(x,y,z)=>p.clone().lerp(q,f(x,y,z))};
 const body=(c,k=1)=>add(lathe(smooth(girl?[[.17,.7],[.18,.8],[.174,.9],[.184,1.0],[.188,1.08],[.164,1.15],[.1,1.2],[.07,1.21]]:[[.1,.69],[.19,.695],[.196,.72],[.19,.8],[.18,.95],[.182,1.08],[.158,1.15],[.09,1.2],[.07,1.21]],34),1.05*k,.87*k),c,torso);
 const slv=(prof,c,s)=>add(side(lathe(smooth(prof)),s),c,arm(s)),legs=(s,prof,c,n=30)=>{const g=lathe(smooth(prof,n));g.translate(LX(s),0,0);add(g,c,leg(s))};
 const bare=s=>legs(s,[[.07,.08],[.072,.2],[.078,.33],[.088,.46],[.108,.62],[.115,.72]],(x,y)=>mixS(SK,SKd,.25*ss(.5,.62,y)));
 // 前のあいた上着
 function coat(prof,c,inn,edge,op=.62){const pr=smooth(prof,28),N=44,P=[],I=[];pr.forEach(([r,y])=>{for(let j=0;j<=N;j++){const o=op*(.72+.4*ss(1.1,.75,y)),a=o+(Math.PI*2-2*o)*j/N;P.push(Math.sin(a)*r*1.06,y,Math.cos(a)*r*.94)}});const M=pr.length;for(let i=0;i<M-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}
  const K=P.length/3,P2=P.map((v,i)=>i%3===1?v:v*.94),I2=[];for(let i=0;i<I.length;i+=3)I2.push(K+I[i],K+I[i+2],K+I[i+1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...P,...P2],3));g.setIndex([...I,...I2]);g.computeVertexNormals();add(g,(x,y,z,i)=>i>=K?col(inn):c(x,y,z),torso);
  for(const j of[0,N]){const l=[];for(let i=0;i<M;i+=2){const a=i*(N+1)+j;l.push(V(P[a*3]*.99,P[a*3+1],P[a*3+2]*1.01))}add(cord(l,.011,28),edge,torso)}}
 // 着ぐるみのフード（くまの フードと同じ形）
 function hood(a,b){const g=new T.SphereGeometry(1,40,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),el=Math.asin(Math.min(1,Math.max(-1,v.y)))/D,az=Math.abs(Math.atan2(v.x,v.z))/D,out=Math.max(ss(88,74,az)*ss(47,38,el),ss(-22,-40,el)),q=.17*(1-out)-.09*out;p.setXYZ(i,v.x*(RX+q),v.y*(RY+q)+.075*ss(25,90,el),v.z*(RZ+q))}g.computeVertexNormals();g.translate(HC.x,HC.y,HC.z);add(g,flat(a,b,(x,y)=>.5*ss(2.0,1.5,y)))}
 function suit(){const S2=[1,-1],bk='#2f2a38',bd='#17141d',wh='#fffaf7',wd='#dccfd4',sv='#dfe5ee',gz=s=>at(s>0?'footl':'footr').z;
  const foot=s=>shoe(LX(s),gz(s),leg(s));
  if(TP===2){const A=girl?'#c23d68':'#5068c4',Ad=girl?'#8a2446':'#344694',bl=flat(bk,bd,(x,y)=>.5*ss(.95,.75,y));
   for(const s of S2){foot(s);hand(s);
    if(girl){slv([[0,.05],[.1,.075],[.142,.15],[.135,.22],[.074,.275]],flat(bk,bd,(x,y)=>.6*ss(AY,AY-.1,y)),s);ruf([[.066,.262],[.09,.28],[.112,.3]],12,.08,wh,{w:arm(s),f:g=>side(g,s),seg:72});slv([[.066,.26],[.066,.4],[.072,.5],[.08,.555]],bk,s)}
    else{slv([[0,.05],[.1,.09],[.108,.16],[.092,.26],[.09,.36],[.096,.46],[.106,.545]],bk,s);slv([[.104,.5],[.116,.505],[.118,.54],[.108,.55]],A,s)}
    ruf([[.07,.53],[.105,.575],[.142,.622]],11,.09,wh,{w:arm(s),edge:wd,at:.95,f:g=>side(g,s),seg:72});
    if(girl){bare(s);legs(s,[[.116,.56],[.122,.6],[.12,.74]],bd);legs(s,[[.079,.09],[.081,.2],[.087,.33],[.097,.44]],wh);ruf([[.094,.43],[.108,.446],[.122,.462]],12,.07,wh,{w:leg(s),edge:bk,at:.9,f:g=>g.translate(LX(s),0,0),seg:60});bow(V(LX(s),.415,.1),.034,bk,bd,s>0?'upperlegl':'upperlegr')}
    else{legs(s,[[.079,.1],[.084,.2],[.09,.33],[.098,.44]],wh);legs(s,[[.09,.42],[.15,.405],[.154,.45],[.136,.6],[.126,.76]],flat(bk,bd,(x,y,z)=>.5*ss(.3,1,Math.sin(Math.atan2(z,x-LX(s))*9))));legs(s,[[.15,.408],[.16,.412],[.16,.432],[.151,.44]],A,8)}}
   ruf([[.075,1.21],[.13,1.212],[.185,1.17]],15,.1,wh,{w:'chest',edge:wd,at:.95,sz:.9});
   if(girl){body((x,y,z)=>z>0&&Math.abs(x)<.072&&y>.83?col(wh):bl(x,y,z));
    for(const s of S2)for(let i=0;i<7;i++){const y=.86+i*.042;add(ball(.026,s*.082,y,.158+.006*Math.sin(i),1,.95,.5,8),wh,torso)}
    for(let i=0;i<3;i++)bow(V(0,.885+i*.066,.166),.042,A,Ad,'chest');bow(V(0,1.12,.19),.1,A,Ad,'chest');add(ball(.022,0,1.12,.225,1,1.2,.6),'#ffe08a','chest');
    add(lathe([[.181,.765],[.194,.78],[.192,.83],[.18,.845]],1.05,.87,40),A,torso);if(!back)bow(V(0,.83,-.175),.2,A,Ad,'hips',0,V(0,.1,-1));
    ruf(smooth([[.16,.84],[.215,.77],[.275,.7],[.31,.625]],8),13,.05,bk,{w:skW,edge:wh,at:.86,sz:.94,seg:130});ruf(smooth([[.24,.72],[.3,.64],[.35,.565],[.375,.515]],8),15,.055,bk,{w:skW,edge:wh,at:.86,sz:.94,seg:150});ruf(smooth([[.3,.58],[.35,.52],[.38,.468]],6),19,.06,wh,{w:skW,edge:wd,at:.97,sz:.94,seg:152});
    for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;bow(V(Math.sin(a)*.322,.645,Math.cos(a)*.322*.94),.04,A,Ad,'hips',0,V(Math.sin(a),0,Math.cos(a)))}}
   else{body(flat(wh,wd,(x,y)=>.5*ss(.8,.7,y)));coat([[.3,.55],[.27,.62],[.24,.71],[.222,.79],[.214,.9],[.212,1.02],[.206,1.1],[.175,1.165],[.11,1.21]],bl,Ad,A,.5);
    for(let j=0;j<3;j++)for(const s of[-1,1,0])add(lock([V(0,1.165-j*.06,.15),V(s*.03,1.14-j*.06,.2-j*.004),V(s*.052,1.075-j*.06,.205-j*.006)],.046,.014,{out:V(0,1.1,-.1),base:.5,taper:.9,pow:3}),(x,y)=>col(wh).lerp(col(wd),.6*ss(1.15-j*.06,1.17-j*.06,y)),'chest');
    bow(V(0,1.165,.2),.07,A,Ad,'chest');add(ball(.02,0,1.165,.228,1,1.2,.6),'#ffe08a','chest');for(const s of S2)for(let i=0;i<3;i++)add(ball(.016,s*(.165+i*.004),.8+i*.075,.155,1,1,.6,9),'#ffe08a',torso)}}
  if(TP===3){const R=col(girl?'#e2486b':'#d2434a'),lea=flat(bk,'#4b4658',(x,y,z)=>.5*ss(.3,1,Math.sin(x*30+y*17+z*12)));
   const pl=(u,y)=>{const f=v=>((v%1)+1)%1,a=f(u)<.36,b=f(y*13.5)<.36,c=R.clone();if(a)c.lerp(col(bd),.5);if(b)c.lerp(col(bd),.5);if(f(u)>.62&&f(u)<.74||f(y*13.5)>.62&&f(y*13.5)<.72)c.lerp(col('#fff3e8'),.75);return c};
   const stud=(x,y,z,w,r=.014)=>add(ball(r,x,y,z,1,1,1,8),sv,w);
   for(const s of S2){foot(s);hand(s);slv([[0,.05],[.095,.09],[.114,.16],[.1,.26],[.1,.36],[.106,.46],[.106,.55],[.08,.575]],lea,s);slv([[.105,.53],[.114,.535],[.114,.556],[.104,.562]],sv,s);
    for(let i=0;i<3;i++)stud(s*.215,AY+.118,-.045+i*.045,arm(s));
    if(girl){bare(s);legs(s,[[.116,.58],[.122,.61],[.12,.74]],bd);legs(s,[[.079,.09],[.081,.2],[.087,.33],[.1,.47]],(x,y)=>col(Math.sin(y*92)>0?bk:wh),48)}
    else legs(s,[[0,.13],[.12,.135],[.142,.17],[.136,.24],[.128,.33],[.126,.48],[.132,.62],[.126,.76]],(x,y,z)=>pl(Math.atan2(z,x-LX(s))/6.283*6,y),70)}
   body(flat(wh,wd,(x,y)=>.6*ss(.8,.7,y)));for(let i=0;i<4;i++)add(lathe([[.188,.8+i*.075],[.193,.806+i*.075],[.193,.83+i*.075],[.188,.836+i*.075]],1.05,.87,36),(x,y,z)=>i===2&&0?R:col(bk),torso);
   star(.075,.025,0,.99,.182,-.03,R,'chest');
   coat([[.224,.785],[.24,.8],[.24,.86],[.226,.94],[.216,1.02],[.208,1.1],[.177,1.165],[.11,1.21]],lea,R,sv,.66);
   for(const s of S2){add(lock([V(s*.1,1.225,-.04),V(s*.125,1.205,.06),V(s*.125,1.12,.165),V(s*.118,1.0,.2)],.055,.014,{out:V(0,1.05,-.05),base:.8,taper:.75,pow:2.4}),lea,'chest');stud(s*.128,1.14,.176,'chest',.012);stud(s*.13,1.095,.193,'chest',.012);add(cord([V(s*.13,.9,.198),V(s*.19,.93,.16)],.007,5),sv,torso)}
   if(girl){const l=smooth([[.16,.82],[.175,.77],[.215,.69],[.262,.6],[.288,.545]],30),g=lathe(l,1,.92,176),p=g.attributes.position,F2=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=((Math.atan2(z,x)/6.283*16)%1+1)%1,k=1+ss(.8,.56,y)*(u<.78?u/.78:1-(u-.78)/.22)*.11;p.setXYZ(i,x*k,y,z*k);F2.push(u)}g.computeVertexNormals();add(g,(x,y,z,i)=>pl(Math.atan2(z,x)/6.283*16,y).lerp(col(bd),.5*ss(.85,1,F2[i])),skW)}
   {const y=girl?.775:.725,r=girl?.186:.2;add(lathe([[r,y-.022],[r+.014,y-.02],[r+.014,y+.02],[r,y+.022]],1.05,.9,36),bd,torso);for(let i=0;i<20;i++){const a=i/20*6.283;stud(Math.sin(a)*(r+.016)*1.05,y,Math.cos(a)*(r+.016)*.9,torso,.013)}
    for(let q=0;q<2;q++){const N=12;for(let i=0;i<=N;i++){const k=i/N,a=(q?-.2:.15)+k*1.25;add(ball(.0125,Math.sin(a)*(r+.055+.03*Math.sin(k*3.14)),y-.02-(q?.17:.11)*Math.sin(k*3.14),Math.cos(a)*(r+.055+.03*Math.sin(k*3.14)),1.3,.8,1,6),sv,'hips')}}}
   add(lathe([[.086,1.225],[.094,1.228],[.094,1.25],[.086,1.253]],1,1,24),bd,'chest');stud(0,1.236,.098,'chest',.018)}
  if(TP===4||TP===5){const di=TP===5,[f0,f1,b0]=di?(girl?['#8edbb6','#5fb08c','#fff3cf']:['#7cc77e','#4f9a5c','#fff0bf']):girl?['#ffbccb','#ee94aa','#fff6f2']:['#a9cdf7','#7ba9e4','#f8fbff'],ac=di?'#ffb65c':'#ff9fb0';
   for(const s of S2){foot(s);slv([[0,.05],[.105,.08],[.128,.17],[.122,.3],[.126,.42],[.13,.52],[.09,.575]],flat(f0,f1,(x,y)=>.45*ss(AY,AY-.13,y)),s);
    {const X=s*AX(.63);add(ball(.112,X,AY,0,1.05,.9,1,16),di?f0:b0,arm(s));add(ball(.03,X+s*.02,AY+.02,.085,1,.9,1,8),di?f0:b0,arm(s))}
    if(di)for(let i=0;i<3;i++)add(ball(.026,s*(AX(.63)+.095),AY+.015,(i-1)*.052,1.3,1,1,8),'#fff6df',arm(s));
    legs(s,[[0,.05],[.11,.055],[.142,.1],[.146,.2],[.142,.4],[.152,.6],[.13,.74]],flat(f0,f1,(x,y)=>.4*ss(.35,.1,y)))}
   {const E=(x,y,z)=>z>0?ss(1.06,.94,Math.hypot(x/.165,(y-.83)/.27)):0,g=lathe(smooth([[0,.5],[.19,.515],[.268,.6],[.29,.71],[.28,.86],[.25,1.0],[.215,1.1],[.15,1.17],[.08,1.21]],44),1.02,.88,56);add(g,(x,y,z)=>col(f0).lerp(col(f1),.45*ss(.85,.55,y)).lerp(col(b0),E(x,y,z)),torso);
    if(di)for(let i=0;i<4;i++){const y=.68+i*.09;add(cord([-1,-.5,0,.5,1].map(u=>{const x=u*.125,r=[.285,.281,.268,.247][i];return V(x,y,.88*Math.sqrt(r*r-(x/1.02)**2)+.002)}),.006,10),'#e6cf94',torso)}}
   hood(f0,f1);
   if(di){const sp=(p,n,h,w,b)=>add(lock([p.clone().addScaledVector(n,-.05),p.clone().addScaledVector(n,h*.5),p.clone().addScaledVector(n,h)],w,.036,{out:(t,c)=>c.clone().add(V(-1,0,0)),base:1,taper:.15,pow:1.7,root:.8,n:10}),ac,b);
    for(const[a,e,h]of[[0,74,.15],[180,80,.19],[180,50,.2],[180,20,.18],[180,-8,.15]]){const p=H(a,e,.16);sp(p,p.clone().sub(HC).normalize(),h,.085,'head')}
    if(!back)for(const[y,z,h]of[[1.03,-.2,.13],[.87,-.235,.14],[.71,-.245,.13]])sp(V(0,y,z),V(0,.12,-1),h,.07,y>.9?'chest':'hips');
    add(lock([V(0,.68,-.14),V(0,.56,-.34),V(0,.47,-.53),V(0,.5,-.72),V(0,.6,-.84)],.15,.14,{out:(t,c)=>c.clone().add(V(-1,0,0)),base:1,taper:.12,pow:1.25,root:.9,n:18,m:14}),flat(f0,f1,(x,y)=>.5*ss(.6,.4,y)),'hips');for(const[y,z,h]of[[.62,-.4,.11],[.57,-.56,.1]])sp(V(0,y,z),V(0,.95,-.2),h,.055,'hips');
    for(const s of S2){add(ball(.082,...H(s*27,66,.18).toArray(),1,1,.9,16),'#ffffff');add(ball(.046,...H(s*25,64,.245).toArray(),1,1.15,.8,12),'#26342b');add(ball(.015,...H(s*23,67,.285).toArray(),1,1,1,6),'#ffffff');add(ball(.017,...H(s*7,51,.19).toArray(),1,.8,1,8),f1)}
    for(let i=-4;i<=4;i++){const p=H(i*13,44-Math.abs(i)*.6,.165),g=new T.ConeGeometry(.03,.07,10);g.rotateX(Math.PI);g.translate(p.x,p.y-.03,p.z);add(g,'#fffdf4')}}
   else{for(const s of S2){const e=s>0?[V(.17,2.05,0),V(.2,2.3,.0),V(.24,2.52,.02),V(.33,2.6,.1),V(.42,2.5,.17)]:[V(-.17,2.05,0),V(-.19,2.3,-.01),V(-.22,2.52,-.03),V(-.25,2.74,-.05)];
     add(lock(e,.105,.05,{out:(t,c)=>c.clone().add(V(0,-.2*t,-1)),base:.75,taper:.7,pow:2.2,n:18,m:12}),flat(f0,f1,(x,y)=>.3*ss(2.25,2.05,y)));add(lock(e.map(p=>p.clone().add(V(0,s>0&&p.x>.3?.035:0,.036))),.062,.024,{out:(t,c)=>c.clone().add(V(0,-.2*t,-1)),base:.6,taper:.62,pow:2,n:16}),ac)}
    for(const s of S2)add(ball(.028,s*.15,2.075,.425,1,1.25,.6),'#4a3038');add(ball(.03,0,2.03,.47,1.3,.85,.7),ac);for(const s of S2)add(ball(.045,s*.24,2.01,.4,1.2,.75,.5,10),'#ffc3cf');
    for(let i=0;i<9;i++){const a=i*2.4,q=i?.06:0;add(ball(.085,Math.cos(a)*q,.7+Math.sin(a)*q,-.285-(i?0:.03),1,1,1,9),b0,'hips')}}
   if(!di)bow(V(0,1.1,.225),.13,girl?'#ff8ba6':'#6fa6ea',girl?'#dd6680':'#4b78c4','chest')}
  if(TP===6){const c0=girl?'#fff4f3':'#3b4f92',c1=girl?'#f6d3d6':'#26356b',ob=girl?'#ec6a8c':'#f7f2e6',od=girl?'#c4456a':'#d5c9ae',st=(x,y,z)=>girl?col(c0).lerp(col(c1),.6*ss(.62,.42,y)):col(c0).lerp(col('#8fa4dd'),Math.sin(Math.atan2(x,z)*26)>.8?.6:0);
   const posy=(p,n,r,c,w)=>{n=n.clone().normalize();const a=V(0,1,0).cross(n).normalize(),e=n.clone().cross(a);for(let i=0;i<5;i++){const g=i*Math.PI*.4+p.x*9,q=p.clone().addScaledVector(a,Math.cos(g)*r*.8).addScaledVector(e,Math.sin(g)*r*.8);add(ball(r*.6,...q.toArray(),1-.6*Math.abs(n.x),1,1-.6*Math.abs(n.z),7),c,w)}add(ball(r*.36,...p.clone().addScaledVector(n,r*.4).toArray(),1,1,1,6),'#ffd75e',w)},PC=['#ff8ba6','#b48be0','#ff6f7f','#7fb5f0'];
   for(const s of S2){foot(s);bare(s);hand(s);slv([[.056,.36],[.05,.5],[.045,.645]],SK,s);slv([[0,.05],[.1,.085],[.12,.16],[.138,.28],[.17,.4],[.19,.475],[.182,.485],[.12,.43]],(x,y,z)=>girl?flat(c0,c1,(x,y)=>.6*ss(AY,AY-.17,y))(x,y,z):col(c0).lerp(col('#8fa4dd'),Math.sin(Math.atan2(y-AY,z)*13)>.8?.6:0),s);
    if(girl)for(const[t,a]of[[.24,.3],[.4,1.1],[.38,2.4]]){const r=t<.3?.13:.17;posy(V(s*AX(t),AY+Math.sin(a)*r,Math.cos(a)*r),V(0,Math.sin(a),Math.cos(a)),.032,PC[(t*50|0)%4],arm(s))}
    legs(s,girl?[[.116,.56],[.122,.6],[.12,.74]]:[[.09,.35],[.148,.345],[.15,.38],[.138,.5],[.134,.62],[.126,.76]],girl?c1:(x,y,z)=>col(c0).lerp(col('#8fa4dd'),Math.sin(Math.atan2(z,x-LX(s))*13)>.8?.6:0))}
   body(st,1.05);if(girl){add(lathe(smooth([[.17,.84],[.2,.74],[.222,.62],[.236,.5],[.238,.44],[.225,.44]],26),1.05,.92,64),st,skW);add(cord([V(.02,.78,.2),V(.05,.62,.213),V(.085,.45,.215)],.007,10),c1,skW);[[-.35,.66],[.75,.55],[1.6,.68],[2.4,.54],[3.3,.64],[4.1,.52],[5.1,.66],[5.75,.5]].forEach(([a,y],i)=>{const r=.2+(.74-y)*.13;posy(V(Math.sin(a)*r*1.06,y,Math.cos(a)*r*.93),V(Math.sin(a),0,Math.cos(a)),.038,PC[i%4],skW)})}
   else add(lathe(smooth([[.17,.84],[.2,.75],[.222,.66],[.226,.63],[.2,.635]],14),1.05,.92,64),st,skW);
   for(const s of[-1,1])add(lock([V(s*.085,1.232,-.06),V(s*.105,1.215,.045),V(s*.06,1.125,.178),V(-s*.045,1.01,.187),V(-s*.105,.9,.168)],.034,.013,{out:V(0,1.05,-.05),base:1,taper:.98,n:18}),girl?'#ff9fb3':'#f7f2e6','chest');
   add(lathe(smooth([[.186,.775],[.202,.79],[.2,.85],[.198,.92],[.184,.935]],14),1.05,.9,40),ob,torso);add(lathe([[.2,.84],[.212,.845],[.212,.862],[.2,.867]],1.05,.9,40),girl?'#ffe08a':'#5068b0',torso);if(girl&&!back){bow(V(0,.9,-.2),.24,ob,od,'chest',0,V(0,.15,-1));add(ball(.05,0,.9,-.27,1.1,.9,.7),'#ffe08a','chest')}}
  // まほうつかい：長いローブ、ひろがる そで、小さなケープ、金のふち、こしの びん
  if(TP===9){const a=girl?'#8a74d6':'#3f5bb4',b=girl?'#54409c':'#263a80',inn=girl?'#ffe3ee':'#dfe9ff',go='#f6cf6a',ro=flat(a,b,(x,y)=>.7*ss(.8,.35,y));
   for(const s of S2){foot(s);hand(s);legs(s,[[.07,.08],[.072,.2],[.075,.33],[.082,.46],[.09,.58],[.1,.7]],'#3a3350');
    slv([[0,.05],[.095,.09],[.108,.16],[.11,.27],[.14,.38],[.19,.49],[.225,.56],[.215,.565],[.13,.47],[.06,.42]],(x,y,z)=>col(a).lerp(col(b),.6*ss(AY+.02,AY-.18,y)),s);add(side(lathe([[.2,.538],[.222,.54],[.238,.562],[.232,.578],[.208,.572]],1,1,32),s),go,arm(s))}
   body(ro,1.04);{const g=lathe(smooth([[.178,.86],[.2,.78],[.245,.66],[.29,.52],[.33,.38],[.352,.29],[.34,.285],[.26,.45]],30),1,.94,96),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.05*Math.sin(Math.atan2(z,x)*11)*ss(.75,.35,y);p.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();
    add(g,(x,y,z)=>y<.345&&y>.285?col(go):z>0&&Math.abs(x)<.035+.16*(.86-y)?col(inn).multiplyScalar(1-.1*ss(.6,.35,y)):ro(x,y,z),rbW);for(const s of S2)add(cord([.84,.74,.62,.5,.36].map(y=>{const q=.035+.16*(.86-y),r=y>.78?.2:.2+(.78-y)*.31;return V(s*q,y,.94*Math.sqrt(r*r-q*q)+.012)}),.009,20),go,rbW);
    for(let i=0;i<9;i++){const g=(i+.5)/9*6.283;if(Math.cos(g)>.8)continue;const y=.43+(i%3)*.07,r=.335-(y-.36)*.34;add(ball(.02,Math.sin(g)*r*1.02,y,Math.cos(g)*r*.97,1,1,1,8),'#ffe89a',rbW)}}
   // ケープ
   {const g=lathe(smooth([[.085,1.215],[.15,1.2],[.225,1.13],[.275,1.03],[.287,.985],[.27,.99],[.2,1.09]],20),1.06,.9,72),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1+.04*Math.sin(Math.atan2(z,x)*10)*ss(1.15,1,p.getY(i));p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();add(g,(x,y)=>y<1.012?col(go):col(b).lerp(col(a),.35*ss(1.0,1.2,y)),x=>{const k=.45*ss(.16,.28,Math.abs(x));return[['chest',1-k],['upperarm'+(x>0?'l':'r'),k]]})}
   star(.05,.02,0,1.13,.215,-.35,'#ffd45e','chest');
   add(lathe([[.186,.8],[.206,.803],[.206,.848],[.186,.85]],1.05,.92,40),'#7a4a30',torso);add(ball(.034,0,.825,.193,1,1,.5,14),go,torso);
   {const x=.17,z=.13;add(ball(.045,x,.735,z,1,1,1,12),girl?'#ff9fc4':'#7fe0d0','hips');add(pill(.017,.03,V(x,.77,z),V(x,.805,z)),'#fff6df','hips');add(ball(.018,x,.815,z,1,.7,1,8),'#a06a43','hips')}}
  // パティシエ：ダブルの白い上着、スカーフ、エプロン
  if(TP===10){const A=girl?'#ff9db4':'#5aa7a0',Ad=girl?'#e4788f':'#3c7f7a',co=flat('#fffdfa','#e4dcd6',(x,y)=>.6*ss(.95,.7,y)),cho=girl?'#8a5540':'#6b4636';
   for(const s of S2){foot(s);hand(s);slv([[0,.05],[.095,.09],[.11,.16],[.1,.27],[.1,.38],[.108,.47],[.112,.545],[.08,.57]],flat('#fffdfa','#ddd4ce',(x,y)=>.6*ss(AY,AY-.12,y)),s);slv([[.106,.485],[.122,.49],[.126,.55],[.112,.562]],A,s);
    if(girl){bare(s);legs(s,[[.116,.58],[.122,.61],[.12,.74]],'#fff6f2');legs(s,[[.079,.09],[.081,.17],[.086,.25],[.09,.262]],'#fffdfa',14)}
    else legs(s,[[0,.085],[.11,.09],[.126,.12],[.118,.22],[.12,.4],[.13,.62],[.126,.76]],(x,y,z)=>col('#6d7284').lerp(col('#4c5061'),.5*ss(.3,.1,y)),40)}
   body(co,1.05);add(lathe(smooth([[.18,.84],[.204,.78],[.228,.71],[.222,.7],[.19,.75]],12),1.05,.9,56),co,torso);
   add(cord([V(.075,1.17,.12),V(.095,1.05,.17),V(.09,.9,.163)],.006,14),'#d3c8c0',torso);for(const s of S2)for(let i=0;i<4;i++)add(ball(.016,s*.05,.915+i*.055,.176-.004*Math.abs(i-1.5),1,1,.6,10),A,torso);
   add(lathe(smooth([[.078,1.21],[.12,1.215],[.126,1.185],[.1,1.165]],10),1.06,.96,36),A,'chest');for(const s of S2)add(lock([V(0,1.185,.12),V(s*.035,1.15,.165),V(s*.055,1.085,.19)],.036,.014,{out:V(0,1.1,-.1),base:.5,taper:.9,pow:3}),flat(A,Ad,(x,y)=>.6*ss(1.16,1.18,y)),'chest');add(ball(.026,0,1.178,.142,1.1,1,.8,12),Ad,'chest');
   if(girl){ruf(smooth([[.17,.83],[.22,.75],[.285,.64],[.32,.54]],10),14,.055,A,{w:skW,edge:'#fff6f0',at:.9,sz:.94,seg:112});
    // 前だけの エプロン
    const P=[],I=[],K=[],N=22,M=9;for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const t=i/M,u=j/N*2-1,g=u*1.05*(1-.12*ss(.7,1,t)*u*u),r=(.2+.135*t)*(1+.03*Math.cos(u*16)*t);P.push(Math.sin(g)*r*1.02,.835-.265*t*(1-.1*u*u),Math.cos(g)*r*.97+.012);K.push(Math.max(t,Math.abs(u)))}for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,(x,y,z,i)=>K[i]>.9?col('#ffd3dd'):col('#fffdfa'),skW);bow(V(0,.82,-.2),.15,'#fffdfa','#e8d8d4','hips',0,V(0,.1,-1))}
   else{const P=[],I=[],N=22,M=9;for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const t=i/M,u=j/N*2-1,g=u*1.25,r=.212+.055*t;P.push(Math.sin(g)*r*1.08,.835-.4*t,Math.cos(g)*r*.98+.008)}for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,flat(cho,'#4d3026',(x,y)=>.5*ss(.6,.4,y)),skW)}
   add(lathe([[.192,.805],[.212,.808],[.212,.842],[.192,.845]],1.06,.95,44),girl?'#fffdfa':cho,torso);
   // むねの ケーキの しるし
   add(ball(.026,-.115,1.06,.152,1,.75,.5,10),'#ffe2a8',torso);add(ball(.022,-.115,1.078,.154,1,.6,.5,10),'#fffdfa',torso);add(ball(.01,-.115,1.096,.156,1,1,1,8),'#e8485c',torso)}
  // にんじゃ：かさねた えり、こて、すね当て、ひるがえる 長い まきもの
  if(TP===11){const a=girl?'#6a3f73':'#39465f',b=girl?'#432649':'#232c40',R=girl?'#ff7fa0':'#e2504e',Rd=girl?'#d2557a':'#b23437',lt='#d9dfe8',cl=flat(a,b,(x,y)=>.6*ss(1,.7,y));
   for(const s of S2){const w=leg(s);foot(s);hand(s);slv([[0,.05],[.092,.09],[.106,.16],[.1,.26],[.104,.35],[.085,.37]],flat(a,b,(x,y)=>.6*ss(AY,AY-.12,y)),s);slv([[.05,.34],[.072,.36],[.084,.42],[.084,.52],[.078,.575],[.06,.58]],b,s);for(let i=0;i<4;i++)slv([[.084,.39+i*.045],[.092,.394+i*.045],[.092,.41+i*.045],[.084,.414+i*.045]],lt,s);
    legs(s,[[.09,.36],[.13,.345],[.156,.4],[.152,.5],[.14,.62],[.126,.76]],flat(a,b,(x,y,z)=>.6*ss(.2,1,Math.sin(Math.atan2(z,x-LX(s))*7))));legs(s,[[.078,.09],[.09,.13],[.092,.22],[.1,.32],[.104,.375],[.09,.38]],b);for(let i=0;i<4;i++)legs(s,[[.092,.15+i*.055],[.101,.154+i*.055],[.103,.168+i*.055],[.094,.172+i*.055]],lt,8)}
   body(cl,1.04);{const g=lathe(smooth([[.18,.84],[.205,.77],[.24,.69],[.255,.625],[.245,.62],[.2,.7]],14),1.05,.92,64);add(g,flat(a,b,(x,y)=>.5*ss(.6,.8,y)),skW)}
   for(const s of[-1,1])add(lock([V(s*.085,1.232,-.06),V(s*.105,1.215,.045),V(s*.06,1.125,.178),V(-s*.045,1.01,.187),V(-s*.105,.9,.168)],.03,.013,{out:V(0,1.05,-.05),base:1,taper:.98,n:18}),lt,'chest');
   add(lathe(smooth([[.184,.79],[.206,.8],[.208,.84],[.204,.875],[.186,.885]],12),1.05,.92,44),R,torso);add(ball(.034,.1,.835,.182,1.2,.9,.6,10),Rd,torso);for(const k of[0,1])add(lock([V(.1,.83,.185),V(.13+k*.05,.74,.215),V(.14+k*.07,.62+k*.03,.23)],.03,.01,{out:V(0,.8,0),base:.6,taper:.9,pow:3}),k?Rd:R,skW);
   // 首の まきもの。うしろに 2本 なびく
   add(lathe(smooth([[.085,1.17],[.15,1.165],[.175,1.2],[.16,1.25],[.11,1.27],[.085,1.25]],16),1.06,1,44),flat(R,Rd,(x,y,z)=>.7*ss(.2,1,Math.sin(y*150+Math.atan2(z,x)*3))),'chest');
   if(!back)for(const s of S2){const g=lock([V(s*.06,1.21,-.14),V(s*.13,1.2,-.3),V(s*.2,1.08,-.42),V(s*.25,.9,-.5),V(s*.33,.72,-.62)],.08,.016,{out:V(0,.7,-.1),base:.6,taper:.95,pow:3,n:16});g.H=g.K.map(k=>[0,.75*k[0],5]);add(g,flat(R,Rd,(x,y,z)=>.6*ss(-.6,-.25,z)),'chest')}
   // せなかの まきもの（じゅつの 書）
   if(!back){const g=new T.CylinderGeometry(.06,.06,.36,18);g.rotateZ(.95);g.translate(0,.98,-.235);add(g,'#f4e3b8','chest');for(const s of S2){const e=new T.CylinderGeometry(.045,.045,.44,14);if(s>0){e.rotateZ(.95);e.translate(0,.98,-.235);add(e,'#7a4a30','chest')}}const q=new T.CylinderGeometry(.064,.064,.06,18);q.rotateZ(.95);q.translate(0,.98,-.235);add(q,R,'chest')}}
  // 着物：女の子は ふりそで と 大きな帯、男の子は はかま と はおり
  if(TP===12){const go='#f2c75c',a=girl?'#d23a55':'#2f3a52',b=girl?'#a02443':'#1d2536',ob=girl?'#f7e3b0':'#e9e3d2',PC=girl?['#fff7f0','#ffd06a','#ffc0cf','#fff7f0']:['#dfe5ee'],
    hana=(p,n,r,c,w)=>{n=n.clone().normalize();const u=V(0,1,0).cross(n).normalize(),e=n.clone().cross(u);for(let i=0;i<5;i++){const g=i*Math.PI*.4+.3,q=p.clone().addScaledVector(u,Math.cos(g)*r*.8).addScaledVector(e,Math.sin(g)*r*.8);add(ball(r*.6,...q.toArray(),1-.6*Math.abs(n.x),1-.6*Math.abs(n.y),1-.6*Math.abs(n.z),8),c,w)}add(ball(r*.34,...p.clone().addScaledVector(n,r*.4).toArray(),1,1,1,6),go,w)};
   for(const s of S2){foot(s);hand(s);slv([[.056,.36],[.05,.5],[.045,.645]],SK,s);legs(s,[[.075,.07],[.078,.15],[.08,.2]],'#fffdf8',10);
    // そで：下がわを 長く たらす
    {const L=girl?2.5:1.45,g=side(lathe(smooth([[0,.05],[.1,.085],[.115,.16],[.13,.27],[.155,.38],[.17,.47],[.162,.482],[.1,.43]])),s),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)-AY;if(y<0)p.setY(i,AY+y*(1+(L-1)*ss(.24,.42,Math.abs(p.getX(i)))))}g.computeVertexNormals();add(g,girl?(x,y)=>col(a).lerp(col('#ff9a8a'),.75*ss(AY-.12,AY-.33,y)):(x,y)=>col(a).lerp(col(b),.6*ss(AY,AY-.18,y)),arm(s));
     if(girl)for(const[t,h,r,k]of[[.4,-.2,.04,0],[.33,-.1,.03,1],[.44,-.09,.028,2]])for(const z of[1,-1])hana(V(s*AX(t),AY+h,z*(.17*Math.sqrt(Math.max(.1,1-(h/.33)**2)))),V(0,-.15,z),r,PC[k],arm(s))}}
   body((x,y)=>col(a),1.05);
   if(girl){const g=lathe(smooth([[.17,.84],[.205,.74],[.228,.6],[.238,.42],[.24,.27],[.232,.18],[.22,.18]],30),1.05,.93,72);add(g,(x,y,z)=>col(a).lerp(col('#ff9a8a'),.8*ss(.42,.2,y)),rbW);add(cord([V(.02,.78,.2),V(.06,.55,.222),V(.1,.2,.21)],.008,14),b,rbW);
    [[-.4,.6,.046],[.8,.5,.05],[-.1,.36,.05],[.55,.29,.04],[1.7,.62,.045],[2.4,.42,.05],[3.2,.58,.045],[3.9,.36,.05],[4.7,.56,.045],[5.3,.33,.05]].forEach(([g,y,r],i)=>{const q=.205+(.74-y)*.075;hana(V(Math.sin(g)*q*1.06,y,Math.cos(g)*q*.95),V(Math.sin(g),0,Math.cos(g)),r,PC[i%4],rbW)})}
   else{// はかま
    const g=lathe(smooth([[.17,.86],[.205,.78],[.25,.6],[.285,.42],[.3,.25],[.292,.24],[.24,.4]],26),1.04,.88,108),p=g.attributes.position,F=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=((Math.atan2(z,x)/6.283*18)%1+1)%1,k=1+ss(.82,.6,y)*(u<.8?u/.8:1-(u-.8)/.2)*.07;p.setXYZ(i,x*k,y,z*k);F.push(u)}g.computeVertexNormals();add(g,(x,y,z,i)=>col(F[i]>.42&&F[i]<.52?'#e4e7ee':'#8d94a6').lerp(col('#565d70'),.7*ss(.8,1,F[i])),rbW);
    coat([[.3,.6],[.28,.68],[.246,.78],[.224,.9],[.218,1.02],[.21,1.1],[.178,1.168],[.11,1.215]],flat(a,b,(x,y)=>.6*ss(.95,.65,y)),'#5b6a8f','#46536f',.55);for(const s of S2)add(cord([V(s*.1,.97,.185),V(s*.05,.93,.215),V(0,.945,.222)],.01,10),'#fff9ec','chest');add(ball(.034,0,.945,.225,1,1,.8,12),'#fff9ec','chest');for(const s of S2)add(ball(.022,s*.135,1.08,.172,1,1,.4,12),'#fff9ec','chest')}
   for(const[o,c,w]of[[.012,'#fffdf8',.03],[0,girl?a:'#5b6a8f',.034]])for(const s of[-1,1])add(lock([V(s*.085,1.232+o,-.06),V(s*(.1-o),1.215+o,.045),V(s*(.055-o),1.125+o,.176+o*.3),V(-s*.045,1.02+o,.186)],w,.012,{out:V(0,1.05,-.05),base:1,taper:.98,n:16}),c,'chest');
   add(lathe(smooth([[.186,.765],[.206,.775],[.21,.85],[.204,.94],[.186,.95]],14),1.05,.92,44),(x,y,z)=>girl&&Math.sin(Math.atan2(x,z)*16)*Math.sin(y*75)>.35?col(go):col(ob),torso);
   if(girl){add(lathe([[.206,.842],[.219,.846],[.219,.866],[.206,.87]],1.05,.92,40),'#3fa79a',torso);add(ball(.026,0,.856,.205,1.2,1,.6,12),'#fff7f0',torso);
    if(!back){bow(V(0,.93,-.21),.27,ob,go,'chest',0,V(0,.15,-1));for(const s of S2)add(lock([V(s*.03,.92,-.24),V(s*.075,.78,-.27),V(s*.1,.6,-.28)],.062,.014,{out:V(0,.8,0),base:.8,taper:.96,pow:3}),s>0?ob:'#f0d48e','hips')}}}
  // うちゅう服：ふくらんだ 白い服、まるい ヘルメット、むねの 計器、せなかの 機械
  if(TP===13){const A=girl?'#ff8fb0':'#4f9cf0',Ad=girl?'#dd6188':'#2f72c4',w0='#f7f9fd',w1='#bcc6da',gy='#8a94ab';
   const ring=(s,t,r,c=A)=>add(side(lathe([[r-.012,t-.016],[r+.008,t-.013],[r+.008,t+.013],[r-.012,t+.016]],1,1,28),s),c,arm(s));
   for(const s of S2){foot(s);slv([[0,.05],[.115,.08],[.135,.16],[.12,.24],[.108,.3],[.122,.37],[.128,.45],[.112,.52],[.09,.545]],flat(w0,w1,(x,y)=>.6*ss(AY,AY-.13,y)),s);ring(s,.3,.114);ring(s,.525,.115,gy);
    {const X=s*AX(.6);add(ball(.088,X,AY,0,1.15,.85,1.05,16),A,arm(s));add(ball(.036,X-s*.01,AY+.02,.085,1.2,.9,1,10),A,arm(s))}
    legs(s,[[.1,.2],[.138,.22],[.146,.28],[.124,.36],[.142,.45],[.158,.58],[.14,.72],[.1,.78]],flat(w0,w1,(x,y)=>.35*ss(.5,.25,y)+.3*ss(.03,0,Math.abs(y-.36))),36);legs(s,[[.122,.348],[.136,.351],[.136,.374],[.122,.377]],A,8)}
   {const g=lathe(smooth([[0,.62],[.2,.63],[.255,.69],[.262,.8],[.25,.92],[.24,1.02],[.215,1.12],[.15,1.18],[.09,1.21]],40),1.04,.9,52);add(g,flat(w0,w1,(x,y)=>.5*ss(.85,.62,y)),torso)}
   add(lathe([[.25,.765],[.274,.768],[.274,.808],[.25,.812]],1.04,.9,48),A,torso);add(ball(.034,0,.788,.246,1.2,.9,.5,12),'#ffd45e',torso);
   {const bx=(sx,sy,sz,x,y,z,c)=>{const g=new T.SphereGeometry(1,18,12),p=g.attributes.position,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.45);for(let i=0;i<p.count;i++)p.setXYZ(i,x+f(p.getX(i))*sx,y+f(p.getY(i))*sy,z+f(p.getZ(i))*sz);g.computeVertexNormals();add(g,c,torso)};
    bx(.112,.075,.035,0,.985,.222,'#dfe5f0');bx(.05,.036,.01,-.045,1.0,.255,'#26324e');for(let i=0;i<3;i++)add(ball(.014,.03+i*.032,1.012,.258,1,1,.6,8),['#ff6f7f','#ffd45e','#66d39a'][i],torso);bx(.045,.009,.006,.06,.968,.257,Ad);add(cord([V(-.045,.982,.266),V(-.025,.996,.267),V(-.01,.988,.267),V(-.0,1.012,.267)],.004,8),'#7df0c0',torso);
    for(const s of S2)add(cord([V(s*.1,.95,.22),V(s*.18,.9,.2),V(s*.23,.95,.1),V(s*.21,1.02,-.12)],.016,18),gy,torso);
    if(!back){bx(.17,.2,.095,0,.97,-.285,'#e3e8f2');for(const s of S2){add(pill(.05,.24,V(s*.095,.86,-.375),V(s*.095,1.08,-.375)),A,torso);add(ball(.03,s*.095,.785,-.375,1,.8,1,10),gy,torso)}}}
   add(lathe(smooth([[.1,1.19],[.2,1.185],[.225,1.215],[.2,1.25],[.12,1.25]],12),1.04,.98,44),A,'chest');
   hood(w0,w1);
   // 顔のまわりの わく と、耳の つうしん機
   {const L=Array.from({length:48},(_,i)=>{const g=i/48*6.283,c=Math.cos(g),q=Math.sin(g);return H(79*c,q>0?q*43+2:q*32+2,.155)});add(new T.TubeGeometry(new T.CatmullRomCurve3(L,true),96,.036,8,true),A)}
   for(const s of S2){const g=new T.CylinderGeometry(.13,.145,.07,24);g.rotateZ(-s*Math.PI/2);g.translate(s*.575,1.63,-.02);add(g,A);const q=new T.CylinderGeometry(.075,.08,.03,20);q.rotateZ(-s*Math.PI/2);q.translate(s*.62,1.63,-.02);add(q,'#fffdfa')}
   add(cord([V(.6,1.72,-.02),V(.64,1.95,-.03),V(.63,2.12,-.03)],.012,8),gy);add(ball(.042,.63,2.15,-.03,1,1,1,12),'#ffd45e');star(.07,.02,0,2.13,.4,-.75,'#ffd45e','head')}
  // みずぎ：半そでの上着と短パン。女の子は小さなフリル、足ははだし
  if(TP===7){const m0=girl?'#ff8ea0':'#2f7fd0',m1=girl?'#e8677f':'#1f5ca6',ln=girl?'#fff6ee':'#ffffff',pt=girl?'#7ccfe0':'#23417e',pd=girl?'#54afc4':'#172d5c',up=flat(m0,m1,(x,y)=>.55*ss(.95,.72,y));
   for(const s of S2){const z=gz(s),w=leg(s),b=s>0?'footl':'footr';bare(s);hand(s);add(ball(.08,LX(s),.052,z+.035,.86,.62,1.5,18),SK,b);add(ball(.066,LX(s),.095,z-.005,.95,1,.95,14),SK,b);for(let i=0;i<5;i++)add(ball(i?.017:.024,LX(s)+s*(i-1.6)*.026,.036,z+.148-Math.abs(i-1)*.009,1,.9,1.1,8),SK,b);
    slv([[.056,.3],[.05,.48],[.045,.645]],SK,s);slv([[0,.05],[.094,.09],[.108,.16],[.104,.25],[.106,.335],[.09,.35],[.05,.34]],flat(m0,m1,(x,y)=>.5*ss(AY,AY-.13,y)),s);slv([[.105,.29],[.113,.295],[.113,.318],[.105,.323]],ln,s);
    legs(s,[[.1,.462],[.142,.455],[.146,.47],[.134,.58],[.112,.7],[.07,.77]],flat(pt,pd,(x,y)=>.5*ss(.62,.45,y)));legs(s,[[.143,.478],[.151,.482],[.15,.503],[.142,.508]],ln,8);
    if(!girl)add(cord([V(LX(s)+s*.128,.73,.02),V(LX(s)+s*.139,.6,.02),V(LX(s)+s*.147,.49,.02)],.011,10),ln,w)}
   body(up,1.03);add(lathe(smooth([[.17,.86],[.2,.78],[.226,.71],[.23,.675],[.2,.68]],14),1.05,.88,48),up,torso);
   add(lathe([[.074,1.205],[.094,1.21],[.09,1.24],[.076,1.24]],1,1,28),ln,'chest');add(cord([V(0,1.2,.1),V(0,1.12,.152),V(0,1.0,.166)],.008,10),ln,'chest');
   if(girl){ruf(smooth([[.21,.75],[.24,.705],[.275,.65]],6),14,.06,m0,{w:skW,edge:ln,at:.84,sz:.92,seg:112});bow(V(0,1.0,.168),.055,ln,'#f3d9cf','chest');for(let i=0;i<14;i++){const a=i*2.4,y=.82+(i*.618%1)*.26,r=.183;if(Math.cos(a)>.86)continue;add(ball(.017,Math.sin(a)*r*1.08,y,Math.cos(a)*r*.9,1-.5*Math.abs(Math.sin(a)),1,1-.5*Math.abs(Math.cos(a)),8),ln,torso)}}
   else for(const y of[.9,.955])add(lathe([[.186,y-.014],[.194,y-.011],[.194,y+.011],[.186,y+.014]],1.08,.9,40),ln,torso)}
  // ほしの せいふく（子どもが考えた服）：白いシャツ、青いベスト、紫のネクタイ、あみ上げのベルト、水色のブーツ
  if(TP===8){const bu='#2f6fd2',bv='#1f4fa8',bt='#86c3e6',lt='#d9effa',cy='#22b8cf',dk='#444855',dd='#292c38',ti='#64496f',cl=(a,b,f)=>flat(a,b,f);
   for(const s of S2){const w=leg(s);foot(s);hand(s);bare(s);
    slv([[0,.05],[.088,.085],[.1,.15],[.098,.25],[.112,.36],[.13,.46],[.12,.525],[.078,.55]],cl(wh,'#c9ced8',(x,y)=>.8*ss(AY+.01,AY-.12,y)),s);
    slv([[.074,.535],[.108,.54],[.128,.58],[.146,.632],[.138,.64],[.118,.6],[.074,.575]],cl(wh,'#c9ced8',(x,y)=>.55*ss(AY+.02,AY-.13,y)),s);
    legs(s,[[.09,.1],[.128,.105],[.138,.14],[.128,.22],[.114,.31],[.11,.395],[.116,.415],[.092,.418]],cl('#a4cdfa','#6cabf0',(x,y,z)=>.9*ss(.24,.13,y+.05*Math.sin(x*22))));
    if(girl)legs(s,[[.09,.575],[.121,.578],[.126,.6],[.13,.68],[.12,.74],[.08,.79]],dk);// 走ると もも がスカートを抜けるので、下に短いズボン
    if(!girl){legs(s,[[.12,.5],[.15,.5],[.152,.53],[.142,.62],[.127,.71],[.08,.79]],cl(dk,dd,(x,y,z)=>.6*ss(.3,1,Math.sin(Math.atan2(z,x-LX(s))*9))));legs(s,[[.15,.522],[.157,.526],[.156,.548],[.149,.552]],cy,8)}}
   body(cl(bu,bv,(x,y,z)=>.6*ss(.95,.8,y)+.35*ss(.1,.17,Math.abs(x))),1.03);
   // すそ：前だけ 三角に開く
   {const g=lathe(smooth(girl?[[.178,.85],[.198,.8],[.232,.733],[.226,.725],[.195,.77]]:[[.178,.85],[.2,.8],[.236,.715],[.23,.706],[.2,.76]],12),1.06,girl?.92:.96,72),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>0)p.setY(i,p.getY(i)+.95*Math.max(0,.055-Math.abs(p.getX(i)))*ss(.8,.74,p.getY(i)));g.computeVertexNormals();add(g,cl(bu,bv,(x,y)=>.45*ss(.77,.8,y)),torso)}
   // ベルトと あみ上げ
   add(lathe(smooth([[.176,.795],[.197,.8],[.199,.835],[.195,.87],[.194,.905],[.176,.91]],14),1.06,.9,64),(x,y,z)=>z>0&&Math.abs(x)<.056?col(lt):col(bt),torso);
   const bz=x=>.9*Math.sqrt(Math.max(0,.2*.2-(x/1.06)**2))+.003;
   for(const s of S2)add(cord([V(s*.056,.803,bz(.056)),V(s*.056,.9,bz(.056)-.003)],.006,4),'#4f93bd',torso);
   for(let i=0;i<2;i++)for(const s of S2)add(cord([V(-s*.052,.812+i*.043,bz(.052)),V(0,.833+i*.043,bz(0)+.003),V(s*.052,.855+i*.043,bz(.052))],.0058,8),'#5b9cc4',torso);
   if(girl){const ys=[.86,.82,.77,.72,.67,.62,.6,.592,.566,.558,.535],l=ys.map(y=>[.155+.145*Math.pow((.86-y)/.325,.95),y]),g=lathe([...l,[.27,.535],[.2,.7]],1,.92,154),p=g.attributes.position,F=[],Y=[],R=l.length+2;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=((Math.atan2(z,x)/6.283*14)%1+1)%1,k=1+ss(.735,.58,y)*(u<.82?u/.82:1-(u-.82)/.18)*.12;F.push(u);Y.push(i%R);p.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();
    add(g,(x,y,z,i)=>Y[i]>=7&&Y[i]<=8?col(cy):col(dk).lerp(col(dd),.75*ss(.8,1,F[i])+.4*ss(.1,0,F[i])),skW)}
   // えりと ネクタイ
   for(const s of S2)add(lock([V(s*.085,1.232,-.05),V(s*.1,1.222,.04),V(s*.082,1.185,.125),V(s*.05,1.118,.182)],.05,.014,{out:V(0,1.1,0),taper:.82,base:.85,pow:2.6}),cl(wh,'#d5dae3',(x,y)=>.5*ss(1.15,1.1,y)),()=>[['chest',1]]);
   const tz=y=>.171+.02*ss(1.15,1.05,y),pl=(pts,c,d=.012,o=0)=>{const q=new T.Shape(pts.map(a=>new T.Vector2(...a))),g=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:!o,bevelSize:.004,bevelThickness:.004,bevelSegments:2}),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+tz(p.getY(i))+o);g.computeVertexNormals();add(g,c,'chest')};
   pl([[-.024,1.178],[.024,1.178],[.02,1.128],[-.02,1.128]],'#553c60',.02);pl([[-.017,1.128],[.017,1.128],[.056,1.01],[0,.955],[-.056,1.01]],ti);
   for(const k of[0,.017])pl([[-.05+k*.35,1.018+k],[0,.969+k],[.05-k*.35,1.018+k],[.05-k*.35,1.026+k],[0,.977+k],[-.05+k*.35,1.026+k]],cy,.002,.0165);pl([[-.036,1.062],[-.008,1.06],[-.008,1.067],[-.036,1.069]],'#c77df0',.002,.0165);
   add(ball(.012,0,.932,.178,1,1,.6,10),wh,torso)}}
 // ── ぼうし・せなか ──
 {const tint=(a,b,f)=>{const p=col(a),q=col(b);return(x,y,z,i)=>p.clone().lerp(q,f(x,y,z,i))},
  // マント：首から背中へ。すそは風でゆれる
  cape=(a,b,y1,open,flare,trim)=>{const N=30,M=12,P=[],I=[],h=[];for(let i=0;i<=M;i++){const k=i/M,y=1.19-(1.19-y1)*k,R=.12+.17*ss(0,.3,k)+flare*k;for(let j=0;j<=N;j++){const u=j/N*2-1,g=u*(Math.PI-open*(1-.12*k)),q=R*(1+.05*k*Math.cos(u*22));P.push(Math.sin(g)*q*1.06,y-.02*Math.cos(u*22)*k,-Math.cos(g)*q*.98-.012);h.push([0,.42*k*(1-.6*Math.abs(u)),5])}}
   for(let i=0;i<M;i++)for(let j=0;j<N;j++){const c=i*(N+1)+j,d=c+N+1;I.push(c,c+1,d,d,c+1,d+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;if(n.getZ(M*(N+1)+N/2)>0)for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));g.H=h;
   const A=col(a),K=col(b),G=col(trim);add(g,(x,y,z,i)=>{const r=Math.floor(i/(N+1)),j=i%(N+1);return r>=M-1||j<1||j>N-1?G:A.clone().lerp(K,.5*ss(.2,1,Math.cos((j/N*2-1)*22)*.5+.5)*ss(0,.4,r/M))},(x,y)=>[['hips',ss(.95,.6,y)],['chest',ss(.7,.95,y)]])};
  const gd='#f6cf6a';if(TP>1)suit();
  if(hat===1){const a=girl?'#a08be6':'#4d6cc8',b=girl?'#6a55b8':'#2c4391',put=g=>{g.rotateZ(-.09);g.rotateX(-.13);g.translate(0,1.945,-.03);return g};
   const g=lathe(smooth([[.4,.0],[.56,-.005],[.7,-.035],[.755,-.03],[.745,-.005],[.6,.035],[.5,.06],[.47,.12],[.4,.3],[.29,.48],[.18,.64],[.09,.78],[.035,.87],[0,.89]],34),1,.97,36),p=g.attributes.position;
   const H0=[];for(let i=0;i<p.count;i++){const y=p.getY(i),k=Math.max(0,(y-.25)/.64);H0.push(y);p.setXYZ(i,p.getX(i)+.3*k*k,y-.1*k*k*k,p.getZ(i)-.06*k*k)}g.computeVertexNormals();add(put(g),tint(a,b,(x,y,z,i)=>H0[i]<.05?.35:.25+.3*Math.sin(H0[i]*20)*ss(.2,.4,H0[i])));
   add(put(lathe([[.462,.06],[.5,.065],[.505,.11],[.485,.165],[.44,.17]],1,.97,36)),girl?'#ffd3dc':'#ffe08a');star(.105,.03,.02,2.075,.515,-.2,col('#ffd45e'),'head')}
  if(back===1){const a=girl?'#a08be6':'#4d6cc8',b=girl?'#6a55b8':'#2c4391';cape(a,b,.74,.85,.12,girl?'#ffd3dc':'#ffe08a');star(.05,.02,0,1.115,.215,-.1,col('#ffd45e'),'chest')}
  const f0=girl?'#c98f62':'#8f623f',f1=girl?'#a06a43':'#69442a',cr='#f7e2c4';
  if(hat===2){hood(f0,f1);
   for(const s of[1,-1]){add(ball(.135,s*.37,2.14,-.02,1,1,.6,16),f0);add(ball(.085,s*.375,2.14,.045,1,1,.45,14),girl?'#ffc9cf':cr);add(ball(.03,s*.16,2.075,.415,1,1.2,.6),'#2b1c16')}
   add(ball(.105,0,2.0,.475,1.15,.8,.55,16),cr);add(ball(.036,0,2.035,.53,1.25,.85,.7),'#2b1c16')}
  if(back===2){cape(f0,f1,.86,.95,.06,cr);for(let i=0;i<14;i++){const g=i/14*Math.PI*2;add(ball(.062+.008*(i%3),Math.sin(g)*.165,1.175-.03*Math.cos(g),Math.cos(g)*.15,1,.85,1,10),i%2?cr:'#fff3dd','chest')}
   {const g=new T.CylinderGeometry(.24,.24,.04,28);g.rotateX(Math.PI/2);g.translate(0,.98,-.385);add(g,'#d9a866','chest');const q=new T.TorusGeometry(.24,.028,8,28);q.translate(0,.98,-.39);add(q,girl?'#ff9fab':'#6fa6ea','chest');add(ball(.07,0,.98,-.41,1,1,.6),'#ffd45e','chest')}}
  if(TP===1){const m0='#b7c6e0',m1='#7488b2',R=girl?[[.222,.835],[.238,.86],[.232,.94],[.222,1.02],[.2,1.1],[.15,1.15]]:[[.25,.835],[.262,.86],[.252,.94],[.24,1.02],[.222,1.1],[.17,1.16]],l=smooth(R,16);
   add(lathe(l,1.05,.93,32),(x,y,z)=>col(m0).lerp(col(m1),.7*ss(.02,0,Math.abs(x))*(z>0?1:0)+.35*ss(.94,.84,y)),torso);
   {const [q,y]=R[1];add(lathe([[q,y-.03],[q+.012,y-.025],[q+.014,y],[q+.004,y+.012]],1.05,.93,32),gd,torso)}
   {const h=new T.Shape();h.moveTo(0,-.32);h.bezierCurveTo(-.6,.05,-.3,.45,0,.16);h.bezierCurveTo(.3,.45,.6,.05,0,-.32);const g=new T.ExtrudeGeometry(h,{depth:.04,bevelEnabled:true,bevelSize:.06,bevelThickness:.08,bevelSegments:3,curveSegments:8});g.scale(.13,.13,.2);g.translate(0,.99,(girl?.222:.24)*.93);add(g,girl?'#ff9fab':'#6fa6ea',torso)}
   for(const s of[1,-1]){const g=ball(.125,s*.235,AY+.035,0,1.05,.78,1.05,18);add(g,tint(m0,m1,(x,y)=>.6*ss(AY+.06,AY-.04,y)),arm(s));add((()=>{const q=new T.TorusGeometry(.118,.013,6,22);q.rotateX(Math.PI/2);q.translate(s*.235,AY+.005,0);return q})(),gd,arm(s))}}
  if(back===3)cape(girl?'#ff8ba0':'#e0565f',girl?'#dd6680':'#b23a49',.52,1.0,.1,'#fff3dc');
  if(hat===3){const rg=Array.from({length:40},(_,i)=>{const az=i/40*360;return H(az,30-8*Math.cos(az*D)*-1-6,.135)}),q=new T.TubeGeometry(new T.CatmullRomCurve3(rg,true),60,.024,6,true);add(q,gd);
   add(ball(.052,...H(0,32,.16).toArray(),1,1.2,.6),girl?'#ff7f9a':'#4f9bf0');
   for(const s of[1,-1])for(let i=0;i<3;i++)add(lock([H(s*66,31-i*7,.13),H(s*(80+i*3),44-i*13,.23),H(s*(97-i*2),54-i*19,.3-i*.03)],.062-i*.008,.022,{n:9,m:8,base:.6,taper:.6}),i%2?'#ffffff':'#f3f7ff')}
  const flower=(p,r,c)=>{const n=p.clone().sub(HC).normalize(),a=V(0,1,0).cross(n).normalize(),e=n.clone().cross(a);for(let i=0;i<5;i++){const g=i*Math.PI*.4;add(ball(r*.62,...p.clone().addScaledVector(a,Math.cos(g)*r*.75).addScaledVector(e,Math.sin(g)*r*.75).toArray(),1,1,1,7),c)}add(ball(r*.45,...p.clone().addScaledVector(n,r*.42).toArray(),1,1,1,8),'#ffd75e')};
  if(hat===4){const at0=az=>H(az,36-9*Math.cos((az+180)*D)-9,.15);add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:36},(_,i)=>at0(i*10)),true),54,.022,6,true),'#7bb56a');for(let i=0;i<14;i++)flower(at0(i*25.7+6).add(at0(i*25.7+6).sub(HC).normalize().multiplyScalar(.03)),i%2?.068:.056,['#ff9db0','#fff7f0','#ffc86b','#b9a4f0'][i%4]);for(let i=0;i<14;i++)add(ball(.034,...at0(i*25.7+19).toArray(),1.2,.7,1,6),'#8cc777')}
  if(hat===5)for(const s of[1,-1]){const ear=(R,L,d,c,o)=>{const g=new T.ConeGeometry(R,L,18,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(p.getY(i)+L/2)/L;p.setXYZ(i,p.getX(i)*(1+.35*Math.sin(k*3.14)),p.getY(i)-L*.08*k*k,p.getZ(i)*d)}g.computeVertexNormals();g.rotateZ(-s*.42);g.translate(s*.27,girl?2.18:2.24,.04+o);add(g,c)};ear(.17,.38,.5,girl?'#ff8795':'#5c9fea',0);ear(.115,.27,.42,'#fff0ee',.058)}
  if(hat===6){const put=g=>{g.rotateX(-.16);g.translate(0,1.95,-.04);return g},g=lathe(smooth([[.42,0],[.56,.0],[.7,-.04],[.76,-.055],[.76,-.035],[.6,.025],[.5,.05],[.485,.12],[.46,.22],[.36,.33],[.18,.385],[0,.395]],36),1,.97,40),p=g.attributes.position,R0=[];for(let i=0;i<p.count;i++)R0.push(p.getY(i)*3+Math.hypot(p.getX(i),p.getZ(i)));add(put(g),(x,y,z,i)=>col('#f3d58c').lerp(col('#d8b062'),.5+.5*Math.sin(R0[i]*52)));add(put(lathe([[.49,.045],[.515,.05],[.505,.12],[.47,.13]],1,.97,40)),girl?'#ff8ba0':'#5b8fdc');bow(V(.36,2.05,.34),.1,girl?'#ff9fb0':'#6fa0ea',girl?'#e4788a':'#4b78c4','head',-.2,V(.7,.1,.7))}
  if(hat===7){const put=g=>{g.rotateX(-.1);g.rotateZ(-.07);g.translate(0,2.16,-.02);return g};add(put(lathe([[.24,0],[.268,.004],[.268,.05],[.255,.056],[.262,.13],[.25,.132],[.24,.05],[.236,0]],1,.95,36)),gd);for(let i=0;i<7;i++){const a=i/7*Math.PI*2,x=Math.sin(a)*.258,z=Math.cos(a)*.245,c=new T.ConeGeometry(.075,.17,10);c.scale(1,1,.45);c.rotateY(a);c.translate(x,.19,z);add(put(c),gd);add(put(ball(.034,x,.285,z,1,1,1,9)),'#fff3cf');add(put(ball(.028,Math.sin(a)*.272,.045,Math.cos(a)*.26,1,1,1,8)),['#ff7f9a','#6fb4ff','#8fd9a8'][i%3])}add(put(ball(.225,0,.04,0,1,.5,.93,16)),girl?'#ff9fb0':'#7aa6ea')}
  if(hat===8){const A=girl?'#c23d68':'#5068c4',Ad=girl?'#8a2446':'#344694';if(girl){const L=o=>Array.from({length:13},(_,i)=>{const e=16+i*12.3;return H(e<90?72:-72,e<90?e:180-e,o)}),cv=new T.CatmullRomCurve3(L(.15));add(lock(L(.145),.06,.02,{base:1,taper:.98,n:30}),'#2f2a38');for(let i=0;i<=26;i++)for(const s of[1,-1]){const p=cv.getPoint(i/26);add(ball(.04,p.x,p.y,p.z+s*.07,1,.8,1,8),'#fffaf7')}for(const s of[1,-1]){bow(H(s*70,24,.19),.11,'#2f2a38','#17141d','head',0,V(s*.8,.1,.6));flower(H(s*66,30,.24),.05,A)}}
   else{const q=new T.Matrix4().makeRotationZ(.38),put=g=>{g.rotateX(-.12);g.applyMatrix4(q);g.translate(-.2,2.13,.1);return g};add(put(lathe([[0,.3],[.165,.3],[.17,.29],[.142,.04],[.23,.03],[.238,.01],[.22,0],[0,0]],1,1,36)),'#2f2a38');add(put(lathe([[.144,.04],[.152,.045],[.157,.1],[.148,.105]],1,1,36)),A);bow(V(-.2,2.2,.26),.075,A,Ad,'head',.35);flower(V(-.12,2.17,.27),.035,'#fffaf7')}}
  // ほしの かみかざり：星、頭のまわりを回る 細い輪（前の左だけ 切れている）
  if(hat===9){const ye='#ffe23d',on=(g,p,r=0,t=0)=>{const n=p.clone().sub(HC).normalize();if(t)n.lerp(V(0,0,1),t).normalize();const x=V(0,1,0).cross(n).normalize();g.rotateZ(r);g.applyMatrix4(new T.Matrix4().makeBasis(x,n.clone().cross(x),n).setPosition(p));return g},st5=R=>{const q=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?R*.5:R;q[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return new T.ExtrudeGeometry(q,{depth:.03,bevelEnabled:true,bevelSize:.014,bevelThickness:.018,bevelSegments:3})};
   add(on(st5(.115),H(-58,20,.17),.12,.45),ye);add(ball(.024,...H(-36,27,.165).toArray(),1,1,.7,10),ye);
   const N=60,R=.63,m=new T.Matrix4().makeRotationZ(.2).multiply(new T.Matrix4().makeRotationX(.2)),q=Array.from({length:N+1},(_,i)=>{const a=(-28+i/N*322)*D;return V(Math.sin(a)*R,0,Math.cos(a)*R*.98).applyMatrix4(m).add(V(HC.x,HC.y+.33,HC.z))});add(new T.TubeGeometry(new T.CatmullRomCurve3(q),110,.0095,7),'#2f2d3a')}
  // パティシエの ぼうし、にんじゃの はちがね（服といっしょに つく。べつの ぼうしを かぶると そちらになる）
  if(hat==='cook'){const put=g=>{g.rotateX(-.12);g.rotateZ(-.06);g.translate(0,1.99,-.03);return g},k0=[],g=lathe(smooth([[.36,.13],[.4,.17],[.5,.27],[.52,.38],[.44,.48],[.24,.53],[0,.54]],30),1,.96,64),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=Math.sin(Math.atan2(z,x)*9),k=1+.05*q*ss(.12,.3,y)*ss(.54,.42,y);k0.push(q);p.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();add(put(g),(x,y,z,i)=>col('#fffdfa').lerp(col('#ddd3cd'),.6*ss(.1,-1,k0[i])));
   add(put(lathe(smooth([[.4,-.02],[.425,-.01],[.415,.13],[.4,.16],[.36,.16]],10),1,.96,44)),'#fffdfa');add(put(lathe([[.424,.0],[.434,.004],[.432,.045],[.42,.05]],1,.96,44)),girl?'#ff9db4':'#5aa7a0')}
  if(hat==='hachi'){const L=o=>Array.from({length:40},(_,i)=>H(i*9,25-14*Math.cos((i*9-0)*D)*-1-10,o)),cv=new T.CatmullRomCurve3(L(.14),true),R=girl?'#ff7fa0':'#e2504e';add(lock(L(.14).concat([L(.14)[0]]),.05,.016,{base:1,taper:.995,n:60}),R);
   {const c=H(0,29,.165),g=new T.SphereGeometry(1,24,12),p=g.attributes.position,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.4);for(let i=0;i<p.count;i++){const x=f(p.getX(i))*.16;p.setXYZ(i,c.x+x,c.y+f(p.getY(i))*.055,c.z+f(p.getZ(i))*.018-x*x*1.0)}g.computeVertexNormals();add(g,'#cfd7e4');star(.04,.012,0,c.y,c.z+.012,-.1,'#6d7890','head')}
   for(const s of[1,-1]){const o=H(180,-10,.15),g=lock([o,o.clone().add(V(s*.08,-.1,-.12)),o.clone().add(V(s*.13,-.26,-.2)),o.clone().add(V(s*.2,-.4,-.3))],.045,.01,{out:V(0,1,0),base:.6,taper:.95,pow:3,n:12});g.H=g.K.map(k=>[0,.5*k[0],5]);add(g,R)}}
  if(back===4){const a=girl?'#ff9fb0':'#5b8fdc',b=girl?'#e4788a':'#416fb8',w=()=>[['chest',1]],box=(sx,sy,sz,x,y,z,c)=>{const g=new T.SphereGeometry(1,20,14),p=g.attributes.position,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.55);for(let i=0;i<p.count;i++)p.setXYZ(i,x+f(p.getX(i))*sx,y+f(p.getY(i))*sy,z+f(p.getZ(i))*sz);g.computeVertexNormals();add(g,c,w)};
   box(.2,.21,.1,0,.98,-.29,a);box(.21,.09,.108,0,1.12,-.295,b);box(.13,.075,.05,0,.9,-.385,b);add(ball(.022,0,1.05,-.405,1,1,.6,10),gd,w);for(const s of[1,-1])add(lock([V(s*.12,1.14,-.2),V(s*.135,1.225,-.05),V(s*.135,1.16,.13),V(s*.14,1.02,.2),V(s*.17,.9,.14),V(s*.16,.86,-.1)],.032,.014,{out:V(0,1.0,0),base:1,taper:.97,n:16}),b,torso)}
  if(back===5)for(const s of[1,-1])for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=(62-i*27)*D,L=(.56-.05*i)*(j?.62:1),o=V(s*.07,1.06,-.225-j*.03);add(lock([o,o.clone().add(V(s*Math.cos(a+.25)*L*.5,Math.sin(a+.25)*L*.5,-.07)),o.clone().add(V(s*Math.cos(a)*L,Math.sin(a)*L,-.05))],.075-j*.012,.024,{out:V(0,1,.6),base:.5,taper:.6,n:9,m:8}),(x,y,z)=>col('#ffffff').lerp(col('#cfe0fb'),.7*ss(.55,.1,Math.hypot(x-o.x,y-o.y))),'chest')}
  if(back===6)for(const s of[1,-1]){const wing=(a,L,W)=>{const o=V(s*.05,1.02,-.23),e=V(s*Math.cos(a),Math.sin(a),-.16),n=V(-s*Math.sin(a),Math.cos(a),0),P=[],I=[],K=[],N=10,M=12;for(let i=0;i<=N;i++)for(let k=0;k<=M;k++){const u=i/N,v=k/M*2-1,w=W*Math.pow(Math.sin(Math.min(1,u*.93+.03)*Math.PI*.86),.7)*(.35+.65*u+.1);P.push(...o.clone().addScaledVector(e,L*u*(1-.1*v*v)).addScaledVector(n,v*w).add(V(0,0,-.05*v*v)).toArray());K.push([u,Math.abs(v)])}for(let i=0;i<N;i++)for(let k=0;k<M;k++){const a=i*(M+1)+k,b=a+M+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
    const A=col(girl?'#ffb0d0':'#8fd0ff'),B=col(girl?'#b79af5':'#6f8ff0'),E=col('#4a4a92'),Y=col('#fff6c8');add(g,(x,y,z,i)=>{const[u,v]=K[i];return A.clone().lerp(B,ss(.2,.85,u)).lerp(Y,.85*ss(.24,.1,Math.hypot((u-.62)*1.3,v*.55))).lerp(E,ss(.74,.92,Math.max(u,v*(u>.15?1:0))))},'chest')};wing(.72,.78,.27);wing(-.5,.56,.22)}}
 // ── ひとつの形にまとめる ──
 const g=new T.BufferGeometry(),F=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',F(pos,3));g.setAttribute('normal',F(nor,3));g.setAttribute('color',F(clr,3));g.setAttribute('aH',F(hs,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',F(sw,4));g.setIndex(ix);
 const mat=new T.MeshStandardMaterial({vertexColors:true,color:'#8f8f98',roughness:.75,side:T.DoubleSide,envMapIntensity:.3,toneMapped:false});mat.onBeforeCompile=s=>{s.uniforms.uT=WIND.t;s.uniforms.uW=WIND.dir;s.vertexShader='attribute vec3 aH;varying vec3 vH;uniform float uT;uniform vec3 uW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=aH;if(aH.z>.5){float tl=step(2.5,aH.z),ph=fract(aH.z)*17.+position.x*2.;float g=.62+.38*sin(uT*(1.45+.5*fract(aH.z*3.7))+position.x*1.5+fract(aH.z*5.3)*1.8)+.16*sin(uT*4.1-aH.y*4.+ph);float a=mix(.05*pow(aH.y,3.),.2*pow(aH.y,1.5),tl);transformed+=uW*a*g;transformed.y+=a*.3*sin(uT*3.1-aH.y*5.+ph*.5);transformed.z+=a*.28*sin(uT*2.6-aH.y*4.5+ph);}');
  s.fragmentShader='varying vec3 vH;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 own=vColor;if(vH.z>.5){float u=vH.x*62.+vH.z*31.;float k=.5+.5*sin(u*1.05+sin(vH.y*4.+vH.z*20.)*1.2);float g=smoothstep(.8,1.,k)*.07*smoothstep(0.,.2,vH.y);own*=1.-g*vec3(.7,1.,.9);own+=.03*smoothstep(.12,.0,abs(vH.y-.42-.03*sin(u)));diffuseColor.rgb*=1.-g;}else if(vH.z<-.5&&((vH.x>.566&&vH.x<.576)||(vH.x>.588&&vH.x<.598))){own=diffuseColor.rgb=vec3(.93);}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vH.z>.2&&vH.z<.3){totalEmissiveRadiance+=own*.86;diffuseColor.rgb*=.42;}else totalEmissiveRadiance+=own*(vH.z>.5?.7:.64);')};const sk=new T.Skeleton(bones),m=new T.SkinnedMesh(g,mat);o.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld.clone());m.castShadow=true;m.frustumCulled=false;
 // 顔の絵：頭の前に同じ丸みではる
 {const N=30,pw=.33,ph=.31,yc=-.06,P=[],U=[],I=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=(i/N*2-1)*pw,y=yc+(j/N*2-1)*ph;let yy=y;if(y<0)for(let q=0;q<6;q++)yy=y/(1+.1*yy/RY);const k=Math.min(.97,Math.max(0,-yy/RY)),up=y>=0?Math.sqrt(1-(y/RY)**2):0,fx=y<0?jx(k):up,fz=(y<0?jz(k):up)*.96,z=RZ*fz*Math.sqrt(Math.max(.02,1-(x/fx/RX)**2));P.push(HC.x+x*1.004,HC.y+y,HC.z+z+.004);U.push(i/N,j/N)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}
  const f=new T.BufferGeometry();f.setAttribute('position',F(P,3));f.setAttribute('uv',F(U,2));f.setIndex(I);f.computeVertexNormals();const n=P.length/3;f.setAttribute('skinIndex',new T.Uint16BufferAttribute(Array.from({length:n*4},(_,i)=>i%4?0:ID.head),4));f.setAttribute('skinWeight',F(Array.from({length:n*4},(_,i)=>i%4?0:1),4));
  const tx=TX=[false,true].map(z=>face(kind,z,iro(2).slice(1),iro(1)[4])).map(c=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}),fm=new T.MeshStandardMaterial({map:tx[0],transparent:true,color:'#5c5c62',roughness:.8,envMapIntensity:.1,toneMapped:false,emissive:'#ffffff',emissiveIntensity:.86,emissiveMap:tx[0],polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),q=new T.SkinnedMesh(f,fm);o.add(q);q.bind(sk,m.matrixWorld.clone());q.frustumCulled=false;m.blink=b=>{const t=tx[b?1:0];if(fm.map!==t)fm.map=fm.emissiveMap=t}}
 B.head.scale.setScalar(girl?.84:.83);return{o,mesh:m,bones:B,tx:TX,tris:ix.length/3}}
// 顔をかく（たて横 1024）。目・まゆ・口・ほお
function face(kind,shut,E,brow){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),girl=kind==='g',line=girl?'#33161a':'#141c3a',el=(a,b,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()};
 for(const s of[1,-1]){x.save();x.translate(512+s*263,520);x.scale(s*1.3,1.3);x.lineCap='round';x.lineJoin='round';
  const bl=x.createRadialGradient(34,158,5,34,158,80);bl.addColorStop(0,'rgba(255,120,125,.2)');bl.addColorStop(1,'rgba(255,120,125,0)');x.fillStyle=bl;x.fillRect(-80,70,240,200);
  if(shut){x.strokeStyle=line;x.lineWidth=19;x.beginPath();x.moveTo(-90,26);x.quadraticCurveTo(0,86,104,18);x.stroke();x.lineWidth=12;x.beginPath();x.moveTo(94,28);x.lineTo(128,40);x.stroke()}
  else{const eye=()=>{x.beginPath();x.moveTo(-72,0);x.bezierCurveTo(-70,-112,34,-144,102,-34);x.bezierCurveTo(112,30,82,96,20,108);x.bezierCurveTo(-40,112,-71,66,-72,0);x.closePath()};
   x.save();eye();x.clip();x.fillStyle='#fffdfb';x.fillRect(-130,-140,270,270);
   const g=x.createLinearGradient(0,-106,0,112);g.addColorStop(0,E[0]);g.addColorStop(.34,E[1]);g.addColorStop(.66,E[2]);g.addColorStop(1,E[3]);el(13,4,70,106,g);
   x.save();x.beginPath();x.ellipse(13,4,70,106,0,0,7);x.clip();x.globalAlpha=.4;x.strokeStyle=E[3];x.lineWidth=7;for(let i=0;i<9;i++){const a=(.12+.095*i)*Math.PI;x.beginPath();x.moveTo(13+Math.cos(a)*34,12+Math.sin(a)*52);x.lineTo(13+Math.cos(a)*62,8+Math.sin(a)*96);x.stroke()}x.restore();
   x.strokeStyle=E[0];x.globalAlpha=.75;x.lineWidth=6;x.beginPath();x.ellipse(13,4,68,104,0,0,7);x.stroke();x.globalAlpha=1;el(13,8,27,42,E[0]);
   const sh=x.createLinearGradient(0,-110,0,-40);sh.addColorStop(0,'rgba(30,14,40,.62)');sh.addColorStop(1,'rgba(30,14,40,0)');x.fillStyle=sh;x.fillRect(-130,-140,270,110);x.restore();
   el(13-s*32,-38,17,20,'#fff');el(13+s*30,-52,9,10,'rgba(255,255,255,.92)');
   // 太いまつげ：目じりにむけて太く
   x.fillStyle=line;x.beginPath();x.moveTo(-66,-66);x.bezierCurveTo(-44,-122,14,-156,74,-104);x.quadraticCurveTo(104,-80,girl?132:124,girl?-66:-50);x.quadraticCurveTo(126,-36,119,-22);x.quadraticCurveTo(114,16,90,46);x.quadraticCurveTo(106,-14,80,-58);x.bezierCurveTo(34,-112,-22,-116,-66,-66);x.closePath();x.fill();
   if(girl){x.strokeStyle=line;x.lineWidth=9;for(const[a,b,d,e]of[[62,-118,74,-138],[92,-94,110,-110]]){x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke()}}
   x.strokeStyle=girl?'#c98476':'#b08a8c';x.globalAlpha=.6;x.lineWidth=5;x.beginPath();x.moveTo(-34,-138);x.quadraticCurveTo(26,-160,78,-122);x.stroke();x.globalAlpha=1}
  x.strokeStyle=brow;x.lineWidth=10;x.beginPath();x.moveTo(-58,-184);x.quadraticCurveTo(10,-216,84,-180);x.stroke();x.restore()}
 // 口：大きく開けて笑う。ふちどりはしない
 x.save();x.translate(512,768);const mo=()=>{x.beginPath();x.moveTo(-112,-44);x.bezierCurveTo(-60,-22,60,-22,112,-44);x.quadraticCurveTo(126,-44,124,-28);x.bezierCurveTo(116,60,62,104,0,104);x.bezierCurveTo(-62,104,-116,60,-124,-28);x.quadraticCurveTo(-126,-44,-112,-44);x.closePath()};x.save();mo();x.clip();const mg=x.createLinearGradient(0,-40,0,104);mg.addColorStop(0,'#c23f49');mg.addColorStop(.5,'#df626a');mg.addColorStop(1,'#e8777c');x.fillStyle=mg;x.fillRect(-140,-60,280,180);el(0,92,78,56,'#ff9d9c');x.strokeStyle='#fffaf6';x.lineWidth=24;x.beginPath();x.moveTo(-118,-46);x.bezierCurveTo(-60,-22,60,-22,118,-46);x.stroke();x.restore();x.strokeStyle='#a8464c';x.globalAlpha=.55;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(-116,-42);x.bezierCurveTo(-60,-22,60,-22,116,-42);x.stroke();x.restore();
 return c}
return{make,clipFix,WIND}})();
