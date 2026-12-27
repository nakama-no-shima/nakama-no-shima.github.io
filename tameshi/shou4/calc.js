// 小4の計算。種類ごとに作り方を持ち、答えは小数点のずれが出ないように整数で計算する
// make(r) → {q:式（□が答え。分数は [上/下] で書く）, a:答えの文字, h:[ヒント3つ], bar:図}
const CALC=(()=>{
const I=(r,a,b)=>a+Math.floor(r()*(b-a+1)),pick=(r,l)=>l[I(r,0,l.length-1)];
const dec=(n,d)=>{let s=String(n).padStart(d+1,'0');s=s.slice(0,-d)+'.'+s.slice(-d);return s.replace(/0+$/,'').replace(/\.$/,'')};
const up=(n,k)=>k?`${n}は ${k}が いくつ？`:'';
const G={
 kuku:[
 ['九九',r=>{const a=I(r,3,9),b=I(r,3,9);return{q:`${a} × ${b} ＝ □`,a:a*b,h:[`${a} × ${b-1} ＝ ${a*(b-1)}　それに ${a}を たすと？`,`ひっくりかえすと ${b} × ${a}`,`「${Core.READ[a][b]}」`]}}],
 ['わり算（九九の ぎゃく）',r=>{const a=I(r,3,9),b=I(r,2,9);return{q:`${a*b} ÷ ${a} ＝ □`,a:b,h:[`${a}の だんで さがそう`,`${a} × □ ＝ ${a*b}`,`「${Core.READ[a][b]}」`]}}],
 ['何十の かけ算',r=>{const a=I(r,2,9)*10,b=I(r,3,9);return{q:`${a} × ${b} ＝ □`,a:a*b,h:[`${a}は 10が ${a/10}こ`,`${a/10} × ${b} ＝ ${a/10*b}`,`10が ${a/10*b}こで いくつ？`]}}],
 ['何十の わり算',r=>{const a=I(r,2,9),b=I(r,3,9);return{q:`${a*b*10} ÷ ${a} ＝ □`,a:b*10,h:[`${a*b*10}は 10が ${a*b}こ`,`${a*b} ÷ ${a} ＝ ${b}`,`10が ${b}こで いくつ？`]}}],
 ['2けた × 1けた',r=>{const t=I(r,1,8)*10,o=I(r,2,9),b=I(r,3,9);return{q:`${t+o} × ${b} ＝ □`,a:(t+o)*b,h:[`${t+o}を ${t}と ${o}に 分けよう`,`${t} × ${b} ＝ ${t*b}　${o} × ${b} ＝ ${o*b}`,`${t*b} ＋ ${o*b} は？`]}}],
 ['2けた ÷ 1けた',r=>{const b=I(r,2,6),t=I(r,1,Math.min(4,Math.floor(9/b))),o=I(r,1,9),a=(t*10+o)*b;return a>99?G.kuku[5][1](r):{q:`${a} ÷ ${b} ＝ □`,a:t*10+o,h:[`${a}を ${t*10*b}と ${o*b}に 分けよう`,`${t*10*b} ÷ ${b} ＝ ${t*10}　${o*b} ÷ ${b} ＝ ${o}`,`${t*10} ＋ ${o} は？`]}}]],
 shosu:[
 ['小数の たし算',r=>{const a=I(r,1,8),b=I(r,1,9-a);return{q:`${dec(a,1)} ＋ ${dec(b,1)} ＝ □`,a:dec(a+b,1),bar:[10,a,b],h:[`0.1が ${a}こと ${b}こ`,`0.1が ぜんぶで ${a+b}こ`,`0.1が ${a+b}こ → 0.${a+b}`]}}],
 ['くり上がる 小数の たし算',r=>{const x=I(r,1,6),y=I(r,1,6),p=I(r,2,9),q=I(r,11-p,9),a=x*10+p,b=y*10+q;return{q:`${dec(a,1)} ＋ ${dec(b,1)} ＝ □`,a:dec(a+b,1),h:[`小数点を そろえて 書こう`,`0.${p} ＋ 0.${q} ＝ ${dec(p+q,1)}`,`${x} ＋ ${y} ＝ ${x+y}　それに ${dec(p+q,1)}を たすと？`]}}],
 ['小数の ひき算',r=>{const a=I(r,21,98),b=I(r,11,a-5);return a%10&&b%10&&a%10!==b%10?{q:`${dec(a,1)} − ${dec(b,1)} ＝ □`,a:dec(a-b,1),h:[`小数点を そろえて 書こう`,`0.1が ${a}こから ${b}こ ひくよ`,`${a} − ${b} ＝ ${a-b}　0.1が ${a-b}こで いくつ？`]}:G.shosu[2][1](r)}],
 ['整数 − 小数',r=>{const n=I(r,2,9),b=I(r,3,n*10-3);return b%10?{q:`${n} − ${dec(b,1)} ＝ □`,a:dec(n*10-b,1),h:[`${n}を ${n}.0と 考えよう`,`0.1が ${n*10}こから ${b}こ ひくよ`,`${n*10} − ${b} ＝ ${n*10-b}　0.1が ${n*10-b}こで いくつ？`]}:G.shosu[3][1](r)}],
 ['小数第二位の たし算',r=>{const a=I(r,105,599),b=I(r,12,299);return a%10&&b%10?{q:`${dec(a,2)} ＋ ${dec(b,2)} ＝ □`,a:dec(a+b,2),h:[`小数点を そろえて、右から たそう`,`0.01が ${a}こと ${b}こ`,`${a} ＋ ${b} ＝ ${a+b}　0.01が ${a+b}こで いくつ？`]}:G.shosu[4][1](r)}],
 ['小数第二位の ひき算',r=>{const a=I(r,305,899),b=I(r,12,295);return a%10&&b%10?{q:`${dec(a,2)} − ${dec(b,2)} ＝ □`,a:dec(a-b,2),h:[`小数点を そろえて、右から ひこう`,`0.01が ${a}こから ${b}こ ひくよ`,`${a} − ${b} ＝ ${a-b}　0.01が ${a-b}こで いくつ？`]}:G.shosu[5][1](r)}],
 ['小数 × 整数',r=>{const a=I(r,2,39),b=I(r,3,9);return a%10?{q:`${dec(a,1)} × ${b} ＝ □`,a:dec(a*b,1),h:[`${dec(a,1)}は 0.1が ${a}こ`,`${a} × ${b} ＝ ${a*b}`,`0.1が ${a*b}こで いくつ？`]}:G.shosu[6][1](r)}],
 ['小数 ÷ 整数',r=>{const b=I(r,2,9),c=I(r,3,b>4?9:19);return c%10&&b*c%10?{q:`${dec(b*c,1)} ÷ ${b} ＝ □`,a:dec(c,1),h:[`${dec(b*c,1)}は 0.1が ${b*c}こ`,`${b*c} ÷ ${b} ＝ ${c}`,`0.1が ${c}こで いくつ？`]}:G.shosu[7][1](r)}]],
 bunsu:[
 ['分数の たし算',r=>{const d=I(r,5,9),a=I(r,1,d-3),b=I(r,1,d-1-a);return{q:`[${a}/${d}] ＋ [${b}/${d}] ＝ [□/${d}]`,a:a+b,bar:[d,a,b],h:[`[1/${d}]が ${a}こと ${b}こ`,`下の 数は そのまま。上だけ たそう`,`${a} ＋ ${b} は？`]}}],
 ['分数の ひき算',r=>{const d=I(r,5,9),a=I(r,3,d-1),b=I(r,1,a-1);return{q:`[${a}/${d}] − [${b}/${d}] ＝ [□/${d}]`,a:a-b,bar:[d,a,-b],h:[`[1/${d}]が ${a}こから ${b}こ ひくよ`,`下の 数は そのまま。上だけ ひこう`,`${a} − ${b} は？`]}}],
 ['1 − 分数',r=>{const d=I(r,3,9),b=I(r,1,d-1);return{q:`1 − [${b}/${d}] ＝ [□/${d}]`,a:d-b,bar:[d,d,-b],h:[`1は [${d}/${d}]と 同じ`,`[${d}/${d}] − [${b}/${d}] を しよう`,`${d} − ${b} は？`]}}],
 ['仮分数を 帯分数に',r=>{const d=I(r,3,8),w=I(r,1,3),n=I(r,1,d-1);return{q:`[${w*d+n}/${d}] ＝ ${w}と [□/${d}]`,a:n,h:[`1は [${d}/${d}]`,`${w}は [${w*d}/${d}]`,`${w*d+n}から ${w*d}を ひくと？`]}}],
 ['帯分数を 仮分数に',r=>{const d=I(r,3,8),w=I(r,1,3),n=I(r,1,d-1);return{q:`${w}と [${n}/${d}] ＝ [□/${d}]`,a:w*d+n,h:[`1は [${d}/${d}]`,`${w}は [${w*d}/${d}]`,`${w*d}と ${n}を たすと？`]}}],
 ['1を こえる 分数の たし算',r=>{const d=I(r,4,9),a=I(r,2,d-1),b=I(r,d+1-a,d-1);return{q:`[${a}/${d}] ＋ [${b}/${d}] ＝ 1と [□/${d}]`,a:a+b-d,h:[`まず 上だけ たそう。${a} ＋ ${b} ＝ ${a+b}`,`[${a+b}/${d}]の 中に、1（[${d}/${d}]）が 1つ あるよ`,`${a+b} − ${d} は？`]}}],
 ['帯分数の たし算',r=>{const d=I(r,4,9),x=I(r,1,4),y=I(r,1,4),a=I(r,1,d-2),b=I(r,1,d-1-a);return{q:`${x}と [${a}/${d}] ＋ ${y}と [${b}/${d}] ＝ ${x+y}と [□/${d}]`,a:a+b,h:[`整数と 分数に 分けて 考えよう`,`整数は ${x} ＋ ${y} ＝ ${x+y}`,`分数の 上は ${a} ＋ ${b}`]}}],
 ['くり下がる 帯分数の ひき算',r=>{const d=I(r,4,9),y=I(r,1,3),x=y+I(r,2,4),b=I(r,2,d-1),a=I(r,1,b-1);return{q:`${x}と [${a}/${d}] − ${y}と [${b}/${d}] ＝ ${x-y-1}と [□/${d}]`,a:a+d-b,h:[`[${a}/${d}]から [${b}/${d}]は ひけないね`,`${x}から 1を かりて、${x-1}と [${a+d}/${d}]に しよう`,`${a+d} − ${b} は？`]}}]]};
// レベルごとの分野と、その名前。3つ目は1日の問題の数（なければ2）。小2は、九九のあとに出す分だけ。番号は分野の名前＋順番
const K={I,pick,dec},ALL={1:(globalThis.CALC1||require('../shou1/calc.js'))(K),2:(globalThis.CALC2||require('../shou2/calc.js'))(K),3:(globalThis.CALC3||require('../shou3/calc.js'))(K),4:G,5:(globalThis.CALC5||require('../shou5/calc.js'))(K),6:(globalThis.CALC6||require('../shou6/calc.js'))(K)},GROUPS={2:[['kasa','かさ・長さ',5]],1:[['tashi','たし算'],['hiki','ひき算'],['kazu','数・時計']],5:[['shoA','小数のかけ算・わり算'],['bunA','倍数・約数・分数'],['kuraA','割合・速さ・図形']],6:[['bunB','分数のかけ算・わり算'],['hiB','比・文字・比例'],['zuB','円・体積・場合の数']],3:[['kake','九九・かけ算'],['wari','わり算'],['tasu','たし算・ひき算（大きい数・小数・分数）'],['omo','重さ・道のり',1]],4:[['kuku','九九・かけ算・わり算'],['shosu','小数'],['bunsu','分数']]};
const TYPES={},LIST=[];for(const lv in ALL)for(const g in ALL[lv])ALL[lv][g].forEach(([name,make],i)=>{const id=g+i;TYPES[id]={id,g,lv:+lv,name,make};LIST.push(id)});
const listOf=lv=>LIST.filter(i=>TYPES[i].lv===lv);
const make=(id,r=Math.random)=>{const p=TYPES[id].make(r);return{...p,a:String(p.a),id}};
const learned=(s,id)=>!!s.skip[id]||(s.calc[id]?.ok||[]).length>=2;
// 1日6問：3つの分野から2問ずつ。復習の種類が先、そのあと今の種類
// 島のかざり：できた段の分と、計算2種類につき1つ。学年を変えても減らない
const decor=s=>{const O=Core.ORDER,A=O.filter(a=>Core.danDone(s,a));return[...A,...O.filter(a=>!A.includes(a)).slice(0,(LIST.filter(i=>learned(s,i)).length>>1)+Math.floor([s.eng,s.soc].flatMap(o=>Object.values(o||{})).filter(f=>f.ok.length>1).length/15))]};
function pickCalc(s,day,r=Math.random){const out=[];for(const [g,,N=2] of GROUPS[s.sub.calc]){const ids=LIST.filter(i=>TYPES[i].g===g),l=[],use=i=>!s.skip[i]&&ids.includes(i),due=Core.dueList(s.calc,day,use);
  l.push(...due.slice(0,N));const now=ids.find(i=>!learned(s,i)&&!(s.calc[i]?.due>day))||ids.find(i=>!learned(s,i));if(l.length<N&&now&&!l.includes(now))l.push(now);
  const wk=Core.weakOne(s.calc,day,use)[0];if(l.length<N&&wk)l.push(wk);
  const old=ids.filter(i=>learned(s,i)&&!s.skip[i]);
  // かさ・長さは5問：まだの種類を3つまで順に混ぜる
  if(g==='kasa'){const m=ids.filter(i=>!learned(s,i)).slice(0,3),o=m.length?m:old;for(let i=l.includes(o[0])?1:0;l.length<N&&o.length;i++)l.push(o[i%o.length])}
  // 2問めは、おぼえた種類の復習（九九はずっと出す）。なければ同じ種類をもう1問
  while(l.length<N)l.push((g==='kuku'||g==='kake')&&!l.includes(g+'0')&&!s.skip[g+'0']?g+'0':old.length?pick(r,old):now||pick(r,ids));
  const seen=[];for(const i of l){let p,n=0;do p=make(i,r);while(seen.includes(p.q)&&n++<20);seen.push(p.q);out.push(p)}}return out}
// 「0.80」「.8」「08」なども同じ答えとして見る
const same=(t,a)=>/^\d*\.?\d*$/.test(t)&&/\d/.test(t)&&Math.abs(Number(t)-Number(a))<1e-9;
const show=(q,box='<b class="ab"></b>')=>q.replace(/\[([^\/\]]+)\/([^\]]+)\]/g,'<span class="fr"><i>$1</i><i>$2</i></span>').replace('□',box);
return{decor,GROUPS,listOf,TYPES,LIST,make,pickCalc,same,show,learned,dec}})();
if(typeof module!=='undefined')module.exports=CALC;
