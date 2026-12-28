// 効果音。音のファイルは使わず、その場で音を作る。入・切は記録（save.oto）に残す
(root=>{
let ctx=null,out=null,on=true,woke=-9e9,last=-9e9,hop=-9e9;const now=()=>performance.now();
// 出口：小さめにそろえて、重なっても割れないようにする
const exit=c=>{const g=c.createGain(),k=c.createDynamicsCompressor();g.gain.value=.55;k.threshold.value=-14;k.ratio.value=6;g.connect(k);k.connect(c.destination);return g};
// 1つの音：f から to へ動く。d＝長さ、v＝大きさ
const tone=(c,o,t,f,d,v,{to=f,type='sine',a=.005}={})=>{const s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(to!==f)s.frequency.exponentialRampToValueAtTime(to,t+d*.8);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(o);s.start(t);s.stop(t+d+.02)};
// ざらっとした音：木がこすれる、ドアなど
const noise=(c,o,t,f,d,v,q=1)=>{const n=Math.ceil(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;const s=c.createBufferSource(),w=c.createBiquadFilter(),g=c.createGain();s.buffer=b;w.type='bandpass';w.frequency.value=f;w.Q.value=q;g.gain.value=v;s.connect(w);w.connect(g);g.connect(o);s.start(t)};
const bell=(c,o,t,f,d,v)=>{tone(c,o,t,f,d,v);tone(c,o,t,f*2,d*.6,v*.28);tone(c,o,t,f*3,d*.3,v*.1)};
const wood=(c,o,t,f,v)=>{tone(c,o,t,f,.11,v,{to:f*.72,a:.002});tone(c,o,t,f*2.6,.05,v*.35,{a:.001});noise(c,o,t,f*3,.03,v*.7,1.2)};
const PENTA=[523,587,659,784,880,1047,1175,1319,1568];
const S={
 maru:(c,o,t)=>{bell(c,o,t,1319,.35,.34);bell(c,o,t+.15,1047,.7,.36)},           // ピンポーン
 batu:(c,o,t)=>{tone(c,o,t,330,.2,.34,{to:294,type:'triangle',a:.012});tone(c,o,t+.19,262,.36,.34,{to:208,type:'triangle',a:.012})}, // ぽわん（こわくない音）
 pyon:(c,o,t)=>{const k=.85+Math.random()*.5;tone(c,o,t,300*k,.15,.3,{to:760*k,a:.008})}, // きのこが はねる
 ki:(c,o,t,n=0)=>wood(c,o,t,[430,510,470,560][n%4]*(.95+Math.random()*.1),.8),     // 木を あつめる
 ashi:(c,o,t,n=0)=>{tone(c,o,t,n%2?150:175,.07,.4,{to:95,a:.003});noise(c,o,t,700,.04,.2)}, // とことこ はこぶ
 don:(c,o,t)=>{tone(c,o,t,150,.24,.75,{to:62,a:.003});wood(c,o,t+.02,330,.3)},      // 木を おろす
 ton:(c,o,t)=>{wood(c,o,t,760,.75);tone(c,o,t,210,.09,.45,{to:120,a:.002})},        // トントン
 kazu:(c,o,t,n=0)=>bell(c,o,t,PENTA[n%9],.25,.34),                                  // かずが 出る
 hoshi:(c,o,t)=>[1047,1319,1568,2093].forEach((f,i)=>bell(c,o,t+i*.08,f,.4,.2)),    // ほしを もらう
 kira:(c,o,t)=>[1568,2093,1760,2349,2637].forEach((f,i)=>tone(c,o,t+i*.055,f,.28,.17)), // きらきら
 fan:(c,o,t)=>[[523,0,.16],[659,.13,.16],[784,.26,.16],[1047,.39,.75],[784,.39,.7],[659,.39,.7]].forEach(([f,w,d])=>{tone(c,o,t+w,f,d,.17,{type:'triangle',a:.01});tone(c,o,t+w,f*2,d*.7,.05)}), // できあがり
 chapu:(c,o,t,n=0)=>{noise(c,o,t,n%2?900:1150,.16,.22,.8);tone(c,o,t+.02,n%2?420:500,.09,.07,{to:260})},      // ぱしゃぱしゃ 泳ぐ
 zabun:(c,o,t)=>{noise(c,o,t,520,.42,.55,.6);noise(c,o,t+.08,1500,.3,.22,.7);tone(c,o,t,260,.2,.2,{to:90})}, // ざぶん
 hyu:(c,o,t)=>tone(c,o,t,420,.85,.1,{to:1500,a:.08}),                               // 花火が あがる
 dokan:(c,o,t)=>{tone(c,o,t,120,.5,.6,{to:45,a:.003});noise(c,o,t,420,.5,.5,.5);for(let i=0;i<7;i++)noise(c,o,t+.3+i*.09+Math.random()*.05,3200,.05,.12,1.5)}, // 花火が ひらく
 door:(c,o,t)=>{noise(c,o,t,900,.09,.3,2);tone(c,o,t+.03,240,.16,.2,{to:340,type:'triangle',a:.02});wood(c,o,t+.2,300,.26)},
 tap:(c,o,t)=>tone(c,o,t,880,.05,.26,{to:640,a:.002})};
// ふきだしの言葉から、鳴らす音を決める。当てはまらなければ鳴らさない
const RULE=[[/^(せいかい|正解|そう、)|かけたね！/,'maru'],[/^(おしい|いっしょに かぞえよう|こたえは こうだよ)/,'batu'],[/もらった！|もらったよ！/,'hoshi'],[/かんせい|できた！|ふえた！|できたよ$/,'fan'],[/なぞれたね|すてきな 名前/,'kira']];
const of=t=>RULE.find(([r])=>r.test(t||''))?.[1]||'';
const quiet=new Set(['pyon','ashi','chapu']);
function play(k,n,late=0){if(!on||!S[k])return;if(!quiet.has(k))last=now();else if(k==='pyon'){if(now()-hop<95)return;hop=now()}
 if(!ctx||(ctx.state!=='running'&&now()-woke>600)||root.document?.hidden)return;S[k](ctx,out,ctx.currentTime+.01+late,n)}
// スマホは、画面をさわったあとでないと音を出せない
function wake(){if(!on)return;try{if(!ctx){const C=root.AudioContext||root.webkitAudioContext;if(!C)return;ctx=new C();out=exit(ctx)}if(ctx.state!=='running'){woke=now();ctx.resume()?.catch(()=>{})}}catch{ctx=null}}
if(root.document){for(const e of['pointerup','touchend','click','keydown'])document.addEventListener(e,wake,{capture:true,passive:true});
 // ボタンをおした音。正解などの音が鳴ったときは重ねない
 document.addEventListener('click',e=>{if(e.target.closest?.('button')&&now()-last>60)play('tap')});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend()?.catch(()=>{});else if(on)ctx.resume()?.catch(()=>{})})}
const api={S,of,play,exit,set:v=>{on=v;if(!v)ctx?.suspend()?.catch(()=>{});else if(ctx){woke=now();ctx.resume()?.catch(()=>{})}}};
if(typeof module!=='undefined')module.exports=api;else root.Oto=api;
})(typeof window!=='undefined'?window:globalThis);
