// 島の ならべかえ：木・しげみ・岩・花・かざり・花だんを動かす。番号は mono.js の NIWA と同じ
const Niwa={make(S,W,D,IE=()=>[]){
const {h,edge,mesh}=World,PI=Math.PI,all={},O=new T.Object3D(),plane=new T.Plane(new T.Vector3(0,1,0),0),hp=new T.Vector3();
// [足もとの広さ, 選んだときの輪, 背が高い]
const KIND={t:[.9,.9,1],b:[.6,.75,0],r:[.45,.6,0],h:[.1,.32,0],d:[1,1.15,0],g:[0,1.5,0]};
const add=(id,o)=>all[id]={id,k:id[0],R:KIND[id[0]][0],ring:KIND[id[0]][1],big:KIND[id[0]][2],dx:0,dz:0,r:0,...o};
// ひとつの形（木・かざり）
const solo=(id,g,o={})=>{const r0=g.rotation.y,dy=g.position.y-h(g.position.x,g.position.z);add(id,{x0:g.position.x,z0:g.position.z,on:()=>g.visible,tap:g,put(x,z,r){g.position.set(x,h(x,z)+dy,z);g.rotation.y=r0+r},...o})};
// まとめて描いている物の1つ、または花だん（いくつかの束）。L＝[{ms:形の一覧, i:何番目, p:[x,z,高さ], a, s}]
const many=(id,L,on=()=>true)=>{const x0=L.reduce((n,q)=>n+q.p[0],0)/L.length,z0=L.reduce((n,q)=>n+q.p[1],0)/L.length,at=(q,x,z,r)=>{const a=q.p[0]-x0,b=q.p[1]-z0,c=Math.cos(r),s=Math.sin(r);return[x+a*c+b*s,z+b*c-a*s]};
 add(id,{x0,z0,on,pts:(x,z,r)=>L.map(q=>at(q,x,z,r)),put(x,z,r){for(const q of L){const[u,v]=at(q,x,z,r);O.position.set(u,h(u,v)+(q.p[2]||0),v);O.rotation.set(0,q.a+r,0);O.scale.setScalar(q.s);O.updateMatrix();for(const m of q.ms){m.setMatrixAt(q.i,O.matrix);m.instanceMatrix.needsUpdate=true}}}})};
W.trees.forEach((g,i)=>solo('t'+i,g));
{const c={b:0,r:0,h:0};for(const[k,l]of[['b',[0,1,11,12]],['r',[2,3,13,14]],['h',[4,5,15,16]]].map(([k,l])=>[k,l.map(i=>W.sets[i])]))for(const{ms,items}of l)items.forEach((q,i)=>many(k+c[k]++,[{ms,i,p:q.p,a:q.a||0,s:q.s||1}]))}
for(const a in D.all)if(a!=='6')solo('d'+a,D.all[a],{big:a==='1'||a==='4'});
D.beds.forEach((b,i)=>b.items.length&&many('g'+i,b.items,()=>b.g.visible));
// ── おける所 ── 家・広場・橋・ツリーハウスの場所と、海はあけておく。背の高い物は 広場の手前もだめ
const good=(x,z,R)=>Math.hypot(x,z)<edge(Math.atan2(z,x))-.85&&!(Math.abs(x)<2.75+R*.6&&z>-5.1-R*.3&&z<-1.15+R*.3)&&Math.hypot(x*.86,z-1.9)>2.95+R*.4&&!(Math.abs(x)<.8+R*.5&&z>-2.6&&z<1)&&Math.hypot(x-4.6,z+1.75)>.95+R*.3&&Math.hypot(x-World.HIRO[0],z-World.HIRO[1])>1.5+R*.4&&!(x<-5.4&&Math.abs(z-.85)<.5+R*.3)&&IE().every(([a,b,r,c,d])=>Math.hypot(x-a,z-b)>r+.12+R*.55&&Math.hypot(x-c,z-d)>.45+R*.5);
const ok=(q,x,z,r)=>q.pts&&q.k==='g'?q.pts(x,z,r).every(([a,b])=>good(a,b,0)):good(x,z,q.R)&&!(q.big&&z>2.5&&x>-3.4&&x<4.6);
const ring=mesh(S,new T.TorusGeometry(1,.05,8,48),new T.MeshBasicMaterial({color:'#ffd21f',depthTest:false,transparent:true,opacity:.9,toneMapped:false}));ring.rotation.x=PI/2;ring.castShadow=false;ring.visible=false;ring.renderOrder=9;
let cur={},sel=null,gap=[0,0],moved=false;
const xz=q=>{const p=cur[q.id];return p?[p[0]/100,p[1]/100,p[2]]:[q.x0,q.z0,0]};
// 家が建つ所にあった物は、いちばん近い おける所へ よけて見せる（記録は変えない）
const yoke=q=>{const[x,z,r]=xz(q),L=IE(),a=r*PI/4,m=(x,z)=>(q.pts?q.pts(x,z,a):[[x,z]]).every(([u,v])=>L.every(([p,s,n,c,d])=>Math.hypot(u-p,v-s)>n+(q.pts?.12:q.R*.55)&&Math.hypot(u-c,v-d)>.45+(q.pts?0:q.R*.5)));if(!L.length||m(x,z))return[x,z,r];for(let d=.3;d<7;d+=.25)for(let i=0;i<20;i++){const b=i/20*PI*2,u=x+Math.cos(b)*d,v=z+Math.sin(b)*d;if(m(u,v)&&ok(q,u,v,a))return[u,v,r]}return[x,z,r]},nowAt={},ima=q=>nowAt[q.id]||(nowAt[q.id]=yoke(q));
const lay=q=>{delete nowAt[q.id];const[x,z,r]=ima(q);q.put(x,z,r*PI/4)};
const mark=()=>{ring.visible=!!sel;if(sel){const[x,z]=ima(sel);ring.position.set(x,h(x,z)+.08,z);ring.scale.set(sel.ring,sel.ring,1)}};
const set=o=>{const old=cur;cur=o||{};for(const id in all)if(String(old[id])!==String(cur[id]))lay(all[id]);mark()};
const keepAt=(q,x,z,r)=>{cur={...cur,[q.id]:[Math.round(x*100),Math.round(z*100),r]};moved=true;lay(q);mark()};
const floor=ray=>ray.ray.intersectPlane(plane,hp);
const tmp=new T.Vector3();
// 指の近くの花 → さわった形 → いちばん近い物 の順にさがす
const pick=(ray,cam,nx,ny,asp)=>{let best=null,bd=1e9;for(const id in all){const q=all[id];if(!q.on())continue;for(const[a,b]of q.pts?q.pts(...ima(q).slice(0,2),ima(q)[2]*PI/4):[ima(q)]){tmp.set(a,h(a,b)+(q.k==='h'||q.k==='g'?.12:.3),b).project(cam);const d=Math.hypot((tmp.x-nx)*asp,tmp.y-ny)*(q.k==='h'?.8:1);if(d<bd){bd=d;best=q}}}
 if(best&&bd<.05)return best;let hit=null,hd=1e9;for(const id in all){const q=all[id];if(!q.tap||!q.on())continue;const r=ray.intersectObject(q.tap,true)[0];if(r&&r.distance<hd){hd=r.distance;hit=q}}return hit||(best&&bd<.11?best:null)};
const grab=(ray,...a)=>{moved=false;sel=pick(ray,...a);const p=sel&&floor(ray);if(p){const[x,z]=ima(sel);gap=[x-p.x,z-p.z]}mark();return sel?.id||''};
const drag=ray=>{const p=sel&&floor(ray);if(!p)return;const tx=p.x+gap[0],tz=p.z+gap[1];let[x,z,r]=ima(sel);const a=r*PI/4;if(ok(sel,tx,tz,a))return keepAt(sel,tx,tz,r);
 // おけない所では、すべるように近くまで寄せる
 let go=false,iya=!ok(sel,x,z,a);for(let i=0;i<160;i++){const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz);if(d<.05)break;const s=Math.min(.06,d),nx=x+dx/d*s,nz=z+dz/d*s;if(ok(sel,nx,nz,a)){x=nx;z=nz;iya=false}else if(iya){x=nx;z=nz;continue}else if(Math.abs(dx)>.05&&ok(sel,x+Math.sign(dx)*.05,z,a))x+=Math.sign(dx)*.05;else if(Math.abs(dz)>.05&&ok(sel,x,z+Math.sign(dz)*.05,a))z+=Math.sign(dz)*.05;else break;go=true}if(go&&!iya)keepAt(sel,x,z,r)};
const spin=()=>{if(!sel)return false;const[x,z,r]=ima(sel);for(let i=1;i<8;i++){const n=(r+i)%8;if(n===r)break;if(sel.k!=='g'||ok(sel,x,z,n*PI/4)){keepAt(sel,x,z,n);return true}}return false};
return{lay:()=>{for(const id in all)lay(all[id])},kabe:()=>Object.values(all).filter(q=>(q.k==='t'||q.k==='d')&&q.on()).map(q=>{const[x,z]=ima(q);return[x,z,q.k==='t'?.42:.5]}),set,grab,drag,spin,choose:()=>{sel=null;mark()},sel:()=>sel?.id||'',moved:()=>moved,pos:()=>cur,ids:Object.keys(all),where:id=>xz(all[id]),ok:(id,x,z,r=0)=>ok(all[id],x,z,r)}}};
