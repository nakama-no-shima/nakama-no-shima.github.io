// だんかい：おぼえた分を見て、次の段階に進むか聞く。勝手には進めない。おうちの人が決めた所（tome）から先は聞かない
// 記録は s.dan＝{tome:{教科:ここまで}, mata:{教科:この日まで聞かない}, agari:{教科:自分で進んだ段階}, r:{教科:さいきんの〇×}, tani:1＝かさ・長さを出さない}
(root=>{const C=root.Core||require('./core.js'),GR=C.GR,WARI=.8,TK=root.TAIKEN;
// 単位とABCは寄り道なので、順番には入れない
const jun=k=>Object.keys(GR).map(Number).filter(g=>GR[g].sub[k]&&g!==.3&&g!==.4).sort((a,b)=>a-b),tonari=(s,k,d)=>{const l=jun(k),i=l.indexOf(s.sub[k]);return i<0?null:l[i+d]??null};
const tugi=(s,k)=>{const n=TK?null:tonari(s,k,1),t=s.dan.tome[k];return n==null||t&&n>t?null:n};
// 今の段階で、どれだけおぼえたか。[名前, おぼえた数, 全部の数] の組。中1から先は無い
function susumi(s,k){const g=s.sub[k];if(k==='story')return g===7?[]:[['段階',s.lv,5]];
 if(k==='kanji'){const l=root.KANJIS[g];return[[g<1?'文字':'漢字',l.filter(x=>s.kset[x[0]]==='known'||(s.kanji[x[0]]?.ok||[]).length>1).length,l.length]]}
 if(g===7)return[];const CA=typeof CALC!=='undefined'?CALC:root.CALC;if(!CA?.TYPES)return[];const ids=CA.listOf(g),t=[g===2?'かさ・長さ':'計算の種類',ids.filter(i=>CA.learned(s,i)).length,ids.length];if(g!==2)return[t];
 let n=0;for(const a of C.ORDER)for(let b=1;b<=9;b++)n+=!!s.skip[a]||C.learned(s,a,b);return[['九九',n,81],...(s.dan.tani?[]:[t])]}
// おはなしは、いちばん上の段階で、さいきんの5問のうち4問をヒントなしで正解したら
function dekita(s,k){if(k==='story'){const l=s.log.filter(x=>x[1]===5).slice(-5);return s.sub.story!==7&&s.lv===5&&l.length===5&&l.filter(x=>!x[2]&&!x[3]).length>=4}
 const l=susumi(s,k);return l.length>0&&l.every(([,n,m])=>n>=m*WARI)}
// 自分で進んだあと、まちがいが続いている
function muzukasii(s,k){const r=s.dan.r[k]||[],[n,x]=k==='story'?[4,3]:[10,5];return s.dan.agari[k]===s.sub[k]&&r.length>=n&&r.slice(-n).filter(v=>!v).length>=x&&tonari(s,k,-1)!=null}
// 工事が1つ終わったときに見る。{k:教科, g:行き先, d:1＝進む、-1＝もどる}
function toi(s,day){for(const k of C.SUB)if(muzukasii(s,k))return{k,g:tonari(s,k,-1),d:-1};
 for(const k of C.SUB){const g=tugi(s,k);if(g!=null&&!(s.dan.mata[k]>day)&&dekita(s,k))return{k,g,d:1}}return null}
function iku(s,q,day){C.setSub(s,q.k,q.g);if(q.d>0)s.dan.agari[q.k]=q.g;else s.dan.mata[q.k]=C.addDays(day,7)}
function yameru(s,q,day){if(q.d>0)s.dan.mata[q.k]=C.addDays(day,7);else s.dan.r[q.k]=[]}
const mei=g=>g<1?GR[g].name:`だんかい${g}`,meyasu=g=>g<1?'':`${GR[g].name}くらい`;
const api={jun,tugi,susumi,dekita,muzukasii,toi,iku,yameru,mei,meyasu};
if(typeof module!=='undefined')module.exports=api;else root.Dan=api;
})(typeof window!=='undefined'?window:globalThis);
