// 小2の かさ・長さ（九九のあとに2問）。しくみは shou4/calc.js と共通で、ここには作り方だけを置く
globalThis.CALC2=({I})=>{
// 大きい単位 → 小さい単位、その反対、2つの単位がまざるもの
const big=(A,B,n,m)=>r=>{const a=I(r,1,m);return{q:`${a}${A} ＝ □${B}`,a:a*n,h:[`1${A}は ${n}${B}`,`${n}${B}が ${a}つ分 だよ`,`${n}が ${a}こで いくつ？`]}},
small=(A,B,n,m)=>r=>{const a=I(r,2,m);return{q:`${a*n}${B} ＝ □${A}`,a,h:[`${n}${B}で 1${A}`,`${a*n}は ${n}が いくつ分？`,`${n}、${n*2}、${n*3}… と かぞえてみよう`]}},
mix=(A,B,n,m,k=1)=>r=>{const a=I(r,1,m),b=I(r,1,9)*k;return{q:`${a}${A} ${b}${B} ＝ □${B}`,a:a*n+b,h:[`1${A}は ${n}${B}`,`${a}${A}は ${a*n}${B}。あと ${b}${B} あるよ`,`${a*n} ＋ ${b} は？`]}},
tasu=(A,B)=>r=>{const a=I(r,1,5),x=I(r,2,7),y=I(r,1,9-x);return{q:`${a}${A} ${x}${B} ＋ ${y}${B} ＝ ${a}${A} □${B}`,a:x+y,h:[`同じ たんいどうしを たすよ`,`${A}は ${a}${A}の まま`,`${x} ＋ ${y} は？`]}},
hiku=(A,B)=>r=>{const a=I(r,2,8),x=I(r,3,9),y=I(r,1,x-1);return{q:`${a}${A} ${x}${B} − ${y}${B} ＝ ${a}${A} □${B}`,a:x-y,h:[`同じ たんいどうしを ひくよ`,`${A}は ${a}${A}の まま`,`${x} − ${y} は？`]}};
return{kasa:[
['cmを mmに',big('cm','mm',10,9)],
['Lを dLに',big('L','dL',10,9)],
['mmを cmに',small('cm','mm',10,9)],
['dLを Lに',small('L','dL',10,9)],
['□cm□mmを mmに',mix('cm','mm',10,9)],
['□L□dLを dLに',mix('L','dL',10,9)],
['長さの たし算',tasu('cm','mm')],
['かさの たし算',tasu('L','dL')],
['長さの ひき算',hiku('cm','mm')],
['かさの ひき算',hiku('L','dL')],
['mを cmに',big('m','cm',100,5)],
['Lを mLに',big('L','mL',1000,3)],
['dLを mLに',big('dL','mL',100,9)],
['□m□cmを cmに',mix('m','cm',100,3,5)]]}};
if(typeof module!=='undefined')module.exports=globalThis.CALC2;
