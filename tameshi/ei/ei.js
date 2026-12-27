// たんい（L・cm・kg など）と、アルファベット。形はこのアプリ用に描いたもの。書き順は、日本の教材で多い順（決まりは1つではない）
(root=>{
// 4本の線：いちばん上14、2本目40、もとの線66、いちばん下92。[はば, 1画ずつの線]
const V='M0,14L0,66',MR='M26,46C20,37 0,36 0,53C0,70 20,69 26,60',MB='M0,46C6,37 26,36 26,53C26,70 6,69 0,60',O_='M23,14C-8,14 -8,66 23,66C54,66 54,14 23,14';
const KATACHI={
A:[44,'M22,14L0,66','M22,14L44,66','M8,48L36,48'],B:[34,V,'M0,14L16,14C36,14 36,39 16,39L0,39','M0,39L18,39C40,39 40,66 18,66L0,66'],C:[40,'M40,24C32,9 0,8 0,40C0,72 32,71 40,56'],D:[40,V,'M0,14L12,14C49,14 49,66 12,66L0,66'],
E:[34,V,'M0,14L34,14','M0,39L29,39','M0,66L34,66'],F:[32,V,'M0,14L32,14','M0,39L27,39'],G:[41,'M39,24C31,9 0,9 0,40C0,71 30,71 41,57','M24,43L41,43L41,66'],H:[38,V,'M38,14L38,66','M0,39L38,39'],
I:[20,'M10,14L10,66','M0,14L20,14','M0,66L20,66'],J:[26,'M26,14L26,50C26,71 2,71 0,52'],K:[36,V,'M34,14L0,44','M10,35L36,66'],L:[30,V,'M0,66L30,66'],M:[46,V,'M0,14L23,58','M46,14L23,58','M46,14L46,66'],N:[38,V,'M0,14L38,66','M38,14L38,66'],
O:[46,O_],P:[32,V,'M0,14L14,14C38,14 38,42 14,42L0,42'],Q:[48,O_,'M29,50L48,71'],R:[34,V,'M0,14L14,14C38,14 38,42 14,42L0,42','M14,42L34,66'],S:[34,'M33,23C28,10 2,10 2,27C2,44 34,36 34,53C34,70 4,70 0,56'],
T:[40,'M20,14L20,66','M0,14L40,14'],U:[36,'M0,14L0,46C0,73 36,73 36,46L36,14'],V:[42,'M0,14L21,66','M42,14L21,66'],W:[60,'M0,14L15,66','M30,14L15,66','M30,14L45,66','M60,14L45,66'],X:[40,'M0,14L40,66','M40,14L0,66'],
Y:[42,'M0,14L21,41','M42,14L21,41','M21,41L21,66'],Z:[38,'M0,14L38,14','M38,14L0,66','M0,66L38,66'],
a:[26,MR,'M26,40L26,66'],b:[26,V,MB],c:[24,'M24,45C18,36 0,37 0,53C0,69 18,70 24,61'],d:[26,MR,'M26,14L26,66'],e:[25,'M1,53L25,53C25,36 0,35 0,53C0,70 19,70 24,61'],f:[20,'M20,18C14,12 8,14 8,24L8,66','M0,40L18,40'],
g:[26,MR,'M26,40L26,80C26,95 4,95 1,84'],h:[24,V,'M0,50C4,37 24,36 24,50L24,66'],i:[1,'M0,40L0,66','M0,27L0,28'],j:[12,'M12,40L12,80C12,94 2,95 0,88','M12,27L12,28'],k:[24,V,'M22,40L0,56','M8,50L24,66'],l:[1,V],
m:[40,'M0,40L0,66','M0,50C3,37 20,36 20,50L20,66','M20,50C23,37 40,36 40,50L40,66'],n:[24,'M0,40L0,66','M0,50C4,37 24,36 24,50L24,66'],o:[28,'M14,40C-5,40 -5,66 14,66C33,66 33,40 14,40'],p:[26,'M0,40L0,92',MB],q:[26,MR,'M26,40L26,92'],
r:[16,'M0,40L0,66','M0,50C3,41 10,38 16,42'],s:[22,'M21,45C17,38 1,38 1,47C1,55 22,51 22,59C22,68 3,69 0,61'],t:[20,'M8,22L8,58C8,67 15,67 20,63','M0,40L18,40'],u:[24,'M0,40L0,56C0,69 20,69 24,57','M24,40L24,66'],
v:[26,'M0,40L13,66','M26,40L13,66'],w:[38,'M0,40L9,66','M19,40L9,66','M19,40L29,66','M38,40L29,66'],x:[24,'M0,40L24,66','M24,40L0,66'],y:[26,'M0,40L13,66','M26,40L5,92'],z:[24,'M0,40L24,40','M24,40L0,66','M0,66L24,66']};
// 2文字のたんいは、1つのますに ならべる
const kumu=k=>{const l=[...k].map(c=>KATACHI[c]),w=l.reduce((s,x)=>s+x[0],(l.length-1)*14);let x=54.5-w/2;return l.flatMap(([w,...p])=>{const o=x;x+=w+14;return p.map(d=>d.replace(/(-?[\d.]+),/g,(_,n)=>+(+n+o).toFixed(1)+','))})};
// [字, 文, 正しい字, まちがい3つ, 読み方, 大文字か小文字か]
const row=(k,ng,y,s='')=>[k,`{${k}}`,k,ng.split(' '),y,s];
const TANI=[['L','J T I','リットル'],['dL','bL Ld dJ','デシリットル'],['mL','nL Lm mJ','ミリリットル'],['cm','mc mm cn','センチメートル'],['mm','cm nm mn','ミリメートル'],['m','n w u','メートル'],['km','cm hm mk','キロメートル'],['g','q y p','グラム'],['kg','km gk hg','キログラム'],['t','f i j','トン'],['mg','gm ng mq','ミリグラム'],['kL','Lk hL kJ','キロリットル']].map(x=>row(...x));
const NA='エー ビー シー ディー イー エフ ジー エイチ アイ ジェー ケー エル エム エヌ オー ピー キュー アール エス ティー ユー ブイ ダブリュー エックス ワイ ゼット'.split(' ');
const OO='V H X,D P R,G O D,O B P,F B Z,E T P,C O Q,N A K,T J E,L U I,X H R,J T E,N W H,M H Z,C Q D,B R F,O G C,P B K,Z C G,I F Y,V J O,U Y W,M V N,Y K Z,V T X,N S X'.split(','),KO='d o q,d p h,e o a,b q p,c a o,t j r,q y p,n b k,j r t,i y g,h x t,i r t,n w h,m u h,c e a,q b d,p g d,n v f,z c e,f r i,n v w,u w y,m v u,k y z,v g u,s x v'.split(',');
const ABC=[...NA.map((y,i)=>row(String.fromCharCode(65+i),OO[i],y,'大文字')),...NA.map((y,i)=>row(String.fromCharCode(97+i),KO[i],y,'小文字'))];
// ── 書き順の たしかめ ──
const ten=(d,n=12)=>{const out=[];let p=[0,0];for(const[,c,a]of d.matchAll(/([MLC])([^MLC]+)/g)){const v=a.match(/-?[\d.]+/g).map(Number);if(c==='M')out.push(p=v);else if(c==='L')out.push(p=v);else{const[a1,b1,a2,b2,a3,b3]=v,[x,y]=p;for(let i=1;i<=n;i++){const t=i/n,u=1-t;out.push([u*u*u*x+3*u*u*t*a1+3*u*t*t*a2+t*t*t*a3,u*u*u*y+3*u*u*t*b1+3*u*t*t*b2+t*t*t*b3])}p=[a3,b3]}}return out};
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),nagasa=p=>p.reduce((s,q,i)=>i?s+D(q,p[i-1]):0,0);
// 線の上に、同じ間かくで24個の点をとる
const waru=(p,n=24)=>{const L=nagasa(p);if(L<.01)return Array(n).fill(p[0]);const o=[p[0]];let s=0,i=1,q=p[0];for(let k=1;k<n-1;k++){const g=L*k/(n-1);while(i<p.length-1&&s+D(q,p[i])<g){s+=D(q,p[i]);q=p[i++]}const l=D(q,p[i])||1,t=Math.min(1,(g-s)/l);q=[q[0]+(p[i][0]-q[0])*t,q[1]+(p[i][1]-q[1])*t];s=g;o.push(q)}o.push(p.at(-1));return o};
const onaji=(a,m,th)=>{const L=nagasa(m);if(L<3)return nagasa(a)<9&&D(a[0],m[0])<th;if(nagasa(a)<L*.4)return false;const x=waru(a),y=waru(m),v=(p)=>[p.at(-1)[0]-p[0][0],p.at(-1)[1]-p[0][1]],p=v(a),q=v(m),l=Math.hypot(...q);
 // 向きが逆の線は、ちがう書き方とみる（丸のように、はじめに もどる線は、まわり方で分かる）
 if(l>8&&(p[0]*q[0]+p[1]*q[1])/(l*(Math.hypot(...p)||1))<.4)return false;return D(a[0],m[0])<th*2&&x.reduce((s,e,i)=>s+D(e,y[i]),0)/24<th};
// 書いた線 a が、手本 P の i 番目から何画ぶんか。ちがえば 0。「L」や「n」のように、つづけて書いてもよい
const nankaku=(a,P,i,th=10)=>{if(i>=P.length)return 0;let c=ten(P[i]);if(onaji(a,c,th))return 1;for(let j=i+1;j<P.length&&j<i+4;j++){const t=ten(P[j]);if(nagasa(t)<3)return 0;const e=c.at(-1);if(D(e,t.at(-1))<3)t.reverse();else if(D(e,t[0])>3&&Math.abs(e[0]-t[0][0])>3)return 0;c=[...c,...t];if(onaji(a,c,th))return j-i+1}return 0};
// よく見る ほかの順も、まちがいにしない
const HOKA={M:[[0,3,1,2]],N:[[0,2,1]],T:[[1,0]],t:[[1,0]],f:[[1,0]],H:[[0,2,1]]};
const hako=l=>{const p=l.flat(),x=p.map(a=>a[0]),y=p.map(a=>a[1]),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y);return{x:(a+b)/2,y:(c+d)/2,s:Math.max(b-a,d-c,1)}};
// 見ないで書いた線ぜんぶ。大きさと場所をそろえてから、順番と向きを見る
const tadashii=(k,sen)=>{if(!sen.length)return false;const P=kumu(k),h=hako(P.map(d=>ten(d))),g=hako(sen),S=sen.map(l=>l.map(([x,y])=>[(x-g.x)/g.s*h.s+h.x,(y-g.y)/g.s*h.s+h.y]));
 return[P,...(HOKA[k]||[]).map(o=>o.map(i=>P[i]))].some(Q=>{let i=0;for(const l of S){const n=nankaku(l,Q,i,Math.min(14,h.s*.25));if(!n)return false;i+=n}return i===Q.length})};
const e=k=>`<svg class="eiji" viewBox="0 0 109 94" role="img" aria-label="${k}">${kumu(k).map(d=>`<path d="${d}"/>`).join('')}</svg>`;
root.KANJIS=root.KANJIS||{};root.KANJIS[.3]=TANI;root.KANJIS[.4]=ABC;root.STROKE=root.STROKE||{};for(const[n,l]of[[.3,TANI],[.4,ABC]])root.STROKE[n]=Object.fromEntries(l.map(x=>[x[0],kumu(x[0])]));
root.Ei={TANI,ABC,kumu,ten,nankaku,tadashii,e};if(typeof module!=='undefined')module.exports=root.Ei;
})(globalThis);
