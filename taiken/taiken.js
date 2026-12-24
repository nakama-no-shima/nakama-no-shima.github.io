// 体験版のときだけ読む設定。ふつうの版には入れない（組み立て.py の「体験」で使う）
// dan＝九九の段、kanji＝漢字の数、story＝おはなしの数（1段階ごと）、mono＝ほしで もらえる物
globalThis.TAIKEN={dan:[5,2,3],kanji:10,story:3,mono:['fuku2','fuku5','rug1','deco2']};
// 小2のほかの教科は入れないので、画面が聞きに来る所だけ用意する
globalThis.CALC={decor:s=>Core.ORDER.filter(a=>Core.danDone(s,a))};
globalThis.CHU1={NAME:{}};
if(typeof module!=='undefined')module.exports=globalThis.TAIKEN;
