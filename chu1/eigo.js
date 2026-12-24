// 中1の英語。TANGO＝単元ごとの単語「英語:意味」。BUNPO＝単元ごとの文法
// 文法の1行＝英文|日本語|ほかの選択肢3つ|解説。英文に ( ) があれば穴うめ、なければ並べかえ
(root=>{
const TANGO=`
家族と人|father:父 mother:母 brother:兄・弟 sister:姉・妹 friend:友達 teacher:先生 student:生徒 grandfather:祖父 grandmother:祖母 uncle:おじ aunt:おば child:子ども man:男の人 woman:女の人 girl:女の子 boy:男の子 people:人々 parent:親 doctor:医者 nurse:看護師
学校|school:学校 class:授業・クラス classroom:教室 desk:机 chair:いす notebook:ノート eraser:消しゴム pencil:えん筆 dictionary:辞書 library:図書館 gym:体育館 homework:宿題 test:テスト question:質問 answer:答え blackboard:黒板 textbook:教科書 lesson:けいこ・レッスン club:部活・クラブ bag:かばん
教科とスポーツ|English:英語 Japanese:国語・日本語 math:数学 science:理科 music:音楽 art:美術 history:歴史 baseball:野球 soccer:サッカー tennis:テニス basketball:バスケットボール volleyball:バレーボール swimming:水泳 team:チーム player:選手 game:試合・ゲーム practice:練習 subject:教科 ball:ボール winner:勝者
食べ物と飲み物|apple:りんご orange:オレンジ banana:バナナ grape:ぶどう bread:パン rice:米・ご飯 egg:卵 milk:牛乳 water:水 tea:お茶・紅茶 juice:ジュース meat:肉 fish:魚 vegetable:野菜 fruit:果物 breakfast:朝食 lunch:昼食 dinner:夕食 salt:塩 sugar:砂糖
家と身の回り|house:家 room:部屋 kitchen:台所 window:窓 door:ドア bed:ベッド table:テーブル clock:置き時計・かけ時計 watch:腕時計 umbrella:かさ camera:カメラ letter:手紙 picture:絵・写真 book:本 newspaper:新聞 phone:電話 cup:カップ box:箱 key:かぎ garden:庭
町と乗り物|station:駅 park:公園 hospital:病院 store:店 restaurant:レストラン city:市・都市 town:町 street:通り bridge:橋 bus:バス train:電車 car:車 bike:自転車 plane:飛行機 ship:船 museum:博物館・美術館 zoo:動物園 temple:寺 shrine:神社 hotel:ホテル
自然と動物|sun:太陽 moon:月 star:星 sky:空 sea:海 river:川 mountain:山 tree:木 flower:花 bird:鳥 dog:犬 cat:ねこ rabbit:うさぎ horse:馬 lion:ライオン rain:雨 snow:雪 wind:風 lake:湖 island:島
曜日・月・季節|Sunday:日曜日 Monday:月曜日 Tuesday:火曜日 Wednesday:水曜日 Thursday:木曜日 Friday:金曜日 Saturday:土曜日 January:1月 February:2月 March:3月 April:4月 May:5月 June:6月 July:7月 August:8月 September:9月 October:10月 November:11月 December:12月 spring:春 summer:夏 autumn:秋 winter:冬
時と数|morning:朝・午前 afternoon:午後 evening:夕方・晩 night:夜 today:今日 tomorrow:明日 yesterday:昨日 week:週 month:月（1か月） year:年 hour:1時間 minute:分 birthday:誕生日 eleven:11 twelve:12 thirteen:13 twenty:20 thirty:30 hundred:100 thousand:1000
動詞1|go:行く come:来る eat:食べる drink:飲む play:（スポーツを）する・演奏する study:勉強する read:読む write:書く speak:話す listen:聞く・耳をかたむける like:好む・好きだ have:持っている want:ほしい make:作る use:使う run:走る walk:歩く swim:泳ぐ sing:歌う dance:おどる
動詞2|know:知っている live:住んでいる help:助ける・手伝う teach:教える learn:習う・学ぶ open:開ける close:閉じる clean:そうじする cook:料理する buy:買う visit:訪ねる meet:会う see:見る・見える start:始める stop:止まる・やめる sleep:眠る stand:立つ sit:すわる wash:洗う enjoy:楽しむ
形容詞|big:大きい small:小さい new:新しい old:古い・年をとった young:若い long:長い short:短い・低い tall:背が高い hot:暑い・熱い cold:寒い・冷たい good:よい bad:悪い happy:うれしい・幸せな sad:悲しい busy:いそがしい free:ひまな・自由な easy:簡単な difficult:難しい beautiful:美しい famous:有名な
副詞・前置詞・疑問詞|always:いつも usually:たいてい often:よく・しばしば sometimes:ときどき very:とても also:〜もまた here:ここに there:そこに now:今 before:〜の前に after:〜のあとに under:〜の下に near:〜の近くに with:〜といっしょに what:何 who:だれ where:どこ when:いつ why:なぜ how:どのように`;
const BUNPO=`
be動詞（am・are・is）
I (am) a junior high school student.|わたしは中学生です。|are・is・be|主語が I のときの be動詞は am。
You (are) a good singer.|あなたは歌が上手です。|am・is・be|主語が you のときは are。
This (is) my notebook.|これはわたしのノートです。|am・are・be|This や That は「1つのもの」なので is。
Tom and I (are) good friends.|トムとわたしは親友です。|am・is・be|Tom and I は「2人」なので are。
She is (not) a teacher.|彼女は先生ではありません。|don't・doesn't・no|be動詞の否定文は、be動詞のあとに not を置く。
(Are) you from Canada?|あなたはカナダ出身ですか。|Do・Is・Am|be動詞の疑問文は、be動詞を主語の前に出す。
Is that your bike?|あれはあなたの自転車ですか。||疑問文は Is を先頭に。Is that 〜? の順。
My brother is not tired.|わたしの兄はつかれていません。||主語 → is → not → ようすを表す語。
We are from Osaka.|わたしたちは大阪出身です。||be from 〜 で「〜出身です」。
These are new shoes.|これらは新しいくつです。||These は「これら」。複数なので are。

一般動詞
I (play) tennis every day.|わたしは毎日テニスをします。|am・am play・plays|「〜する」は一般動詞だけで表す。am といっしょには使わない。
(Do) you like music?|あなたは音楽が好きですか。|Are・Is・Does|一般動詞の疑問文は Do で始める。
I (do) not have a dog.|わたしは犬を飼っていません。|am・is・does|一般動詞の否定文は do not（don't）を動詞の前に置く。
Do you study English? — Yes, I (do).|英語を勉強しますか。— はい、します。|am・study・is|Do で聞かれたら do で答える。
We (don't) eat lunch here.|わたしたちはここで昼食を食べません。|aren't・isn't・not|一般動詞の否定は don't ＋ 動詞。
They (live) in Tokyo.|彼らは東京に住んでいます。|are live・lives・living|主語が複数なら、動詞にsを付けない。
Do you play the piano?|あなたはピアノをひきますか。||楽器の前には the を付ける。
I do not drink coffee.|わたしはコーヒーを飲みません。||主語 → do not → 動詞 → 目的語。
We walk to school.|わたしたちは歩いて学校へ行きます。||walk to 〜 で「〜へ歩いて行く」。
I want a new bag.|わたしは新しいかばんがほしいです。||a → new → bag の順。

can（〜できる）
I (can) swim fast.|わたしは速く泳げます。|am・do・cans|「〜できる」は can ＋ 動詞の原形。
She can (speak) English.|彼女は英語を話せます。|speaks・speaking・is speak|can のあとの動詞は、主語が何でも原形。
(Can) you play the guitar?|あなたはギターをひけますか。|Are・Do・Is|can の疑問文は Can を主語の前に。
I (cannot) read this kanji.|わたしはこの漢字が読めません。|am not・not can・don't can|否定は cannot（can't）。1語で書く。
Can he cook? — No, he (can't).|彼は料理ができますか。— いいえ、できません。|doesn't・isn't・don't|Can で聞かれたら can / can't で答える。
Can you (help) me?|手伝ってくれますか。|helps・helping・to help|Can you 〜? は「〜してくれますか」とたのむときにも使う。
Can you see that bird?|あの鳥が見えますか。||Can → 主語 → 動詞の順。
My sister can run fast.|わたしの姉は速く走れます。||fast（速く）は動詞のあとに置く。
He can't come today.|彼は今日来られません。||can't → 動詞の原形。today は文の終わりに。
What can you make?|あなたは何が作れますか。||疑問詞 What → can → 主語 → 動詞。

複数形と数
I have two (dogs).|わたしは犬を2ひき飼っています。|dog・doges・a dogs|2つ以上のときは名詞にsを付ける。
She has three (boxes).|彼女は箱を3つ持っています。|box・boxs・boxies|x、s、sh、ch で終わる語は es を付ける。
There are many (cities) in Japan.|日本には多くの市があります。|city・citys・cityes|「子音＋y」は y を i にかえて es。
Those (children) are happy.|あの子どもたちはうれしそうです。|childs・child・childrens|child の複数形は children。形がかわる。
How (many) books do you have?|本を何さつ持っていますか。|much・long・old|数をたずねるときは How many ＋ 複数形。
I want some (water).|わたしは水がほしいです。|waters・a water・wateres|water は数えられない名詞。sを付けない。
How many cats do you have?|ねこを何びき飼っていますか。||How many ＋ 複数形 ＋ 疑問文の順。
I need an umbrella.|わたしはかさが必要です。||母音の音で始まる語の前は a ではなく an。
He has five watches.|彼は腕時計を5つ持っています。||watch の複数形は watches。
We don't have any classes today.|今日は授業が1つもありません。||not 〜 any で「1つも〜ない」。

疑問詞
(What) is this? — It's a museum.|これは何ですか。— 美術館です。|Who・Where・When|「何」は What。
(Who) is that girl? — She is Emi.|あの女の子はだれですか。— エミです。|What・Where・Whose|「だれ」は Who。
(Where) do you live?|あなたはどこに住んでいますか。|What・Who・When|「どこ」は Where。
(When) is your birthday?|あなたの誕生日はいつですか。|Where・Who・How|「いつ」は When。
(Whose) bag is this? — It's mine.|これはだれのかばんですか。— わたしのです。|Who・What・Which|「だれの」は Whose ＋ 名詞。
(How) do you go to school? — By bus.|どうやって学校へ行きますか。— バスで行きます。|What・When・Where|手段をたずねるときは How。
What time is it now?|今、何時ですか。||時刻をたずねるときは What time。
Where is my pencil?|わたしのえん筆はどこですか。||疑問詞 → be動詞 → 主語。
What do you want for dinner?|夕食に何がほしいですか。||疑問詞 → do → 主語 → 動詞。
How old is your school?|あなたの学校は創立何年ですか。||How old は年れいのほか、古さもたずねる。

命令文と Let's
(Open) the window, please.|窓を開けてください。|Opens・Opening・You are open|「〜しなさい」は動詞の原形で文を始める。
(Don't) run here.|ここで走ってはいけません。|Not・Doesn't・Aren't|「〜するな」は Don't ＋ 動詞の原形。
(Let's) play soccer.|サッカーをしましょう。|Do・Please・Let|「〜しましょう」は Let's ＋ 動詞の原形。
(Be) quiet in the library.|図書館では静かにしなさい。|Is・Are・Do|quiet は形容詞なので、be動詞の原形 Be で始める。
Please (come) in.|どうぞ入ってください。|comes・coming・to come|please が付いても動詞は原形のまま。
Don't (be) late.|おくれてはいけません。|is・are・do|late は形容詞。Don't be 〜 の形にする。
Let's eat lunch together.|いっしょに昼食を食べましょう。||Let's → 動詞 → 目的語 → together。
Don't use your phone here.|ここで電話を使ってはいけません。||Don't → 動詞 → 目的語 → 場所。
Wash your hands.|手を洗いなさい。||命令文には主語 you を付けない。
Please write your name.|あなたの名前を書いてください。||Please → 動詞の原形 → 目的語。

代名詞
This is my brother. I like (him).|これはわたしの弟です。わたしは彼が好きです。|he・his・she|動詞のあとは「〜を」の形。he → him。
Is this (your) pen?|これはあなたのペンですか。|you・yours・she|名詞の前は「〜の」の形。you → your。
That bike is (mine).|あの自転車はわたしのものです。|my・me・I|「わたしのもの」は mine。あとに名詞を置かない。
Look at (them).|彼らを見て。|they・their・theirs|前置詞 at のあとは「〜を」の形。
(Her) name is Yuki.|彼女の名前はユキです。|She・Hers・He|名詞 name の前なので「彼女の」Her。
We love (our) town.|わたしたちは自分たちの町が大好きです。|we・us・ours|「わたしたちの」は our。
Do you know her?|あなたは彼女を知っていますか。||know のあとは「彼女を」her。
This is their house.|これは彼らの家です。||their（彼らの）＋ house。
He teaches us math.|彼はわたしたちに数学を教えています。||teach ＋ 人 ＋ もの の順。
Is that dog yours?|あの犬はあなたのものですか。||yours は「あなたのもの」。

三単現のs
He (plays) baseball.|彼は野球をします。|play・playing・is play|主語が3人称で単数、今のことなら動詞にsを付ける。
My mother (goes) to work by train.|母は電車で仕事に行きます。|go・gos・going|go は es を付けて goes。
She (studies) every night.|彼女は毎晩勉強します。|study・studys・studying|「子音＋y」は y を i にかえて es。
Ken (has) two sisters.|ケンには姉妹が2人います。|have・haves・having|have の三人称単数は has。
(Does) he like fish?|彼は魚が好きですか。|Do・Is・Are|主語が he のときの疑問文は Does で始める。
She doesn't (drink) milk.|彼女は牛乳を飲みません。|drinks・drinking・is drink|doesn't のあとは動詞の原形。
Does your father cook?|あなたのお父さんは料理をしますか。||Does → 主語 → 動詞の原形。
My sister lives in Kyoto.|わたしの姉は京都に住んでいます。||My sister は3人称で単数なので lives。
He doesn't have a car.|彼は車を持っていません。||doesn't → have（原形）。
What does she want?|彼女は何がほしいのですか。||What → does → 主語 → 動詞の原形。

現在進行形
I am (reading) a book now.|わたしは今、本を読んでいます。|read・reads・to read|「今〜している」は be動詞 ＋ 動詞のing形。
She (is) cooking dinner.|彼女は夕食を作っているところです。|does・are・am|主語が she なので is ＋ ing形。
They are (swimming) in the pool.|彼らはプールで泳いでいます。|swim・swiming・swims|swim は m を重ねて swimming。
Is he (writing) a letter?|彼は手紙を書いているのですか。|write・writeing・writes|e で終わる語は e をとって ing。
We (aren't) watching TV.|わたしたちはテレビを見ていません。|don't・isn't・doesn't|進行形の否定は be動詞 ＋ not。
What are you (doing)?|あなたは何をしているのですか。|do・does・did|「何をしているの」は What are you doing?
Are you listening to music?|あなたは音楽を聞いているのですか。||be動詞 → 主語 → ing形。
My dog is sleeping here.|わたしの犬はここで眠っています。||主語 → is → ing形 → 場所。
Who is singing that song?|だれがあの歌を歌っているのですか。||Who が主語。そのまま is ＋ ing形。
He is running in the park.|彼は公園で走っています。||run は n を重ねて running。

過去形（一般動詞）
I (watched) TV last night.|わたしは昨夜テレビを見ました。|watch・watches・watching|過去のことは動詞の過去形で表す。規則動詞は ed。
We (went) to Nara yesterday.|わたしたちは昨日奈良へ行きました。|go・goed・goes|go の過去形は went。
She (studied) math yesterday.|彼女は昨日数学を勉強しました。|studyed・studies・study|「子音＋y」は y を i にかえて ed。
(Did) you see the movie?|あなたはその映画を見ましたか。|Do・Were・Does|過去の疑問文は Did で始める。
He didn't (come) to school.|彼は学校に来ませんでした。|came・comes・coming|didn't のあとは動詞の原形。
I (had) breakfast at seven.|わたしは7時に朝食を食べました。|have・haved・has|have の過去形は had。
Did you eat lunch?|昼食を食べましたか。||Did → 主語 → 動詞の原形。
I bought a new camera.|わたしは新しいカメラを買いました。||buy の過去形は bought。
We did not play soccer.|わたしたちはサッカーをしませんでした。||did not → 動詞の原形。
What did you do last Sunday?|この前の日曜日に何をしましたか。||did のあとに、動詞の do を忘れずに。

過去形（be動詞・進行形）
I (was) tired yesterday.|わたしは昨日つかれていました。|am・were・did|am、is の過去形は was。
They (were) in the gym.|彼らは体育館にいました。|was・are・did|are の過去形は were。
(Were) you busy last week?|先週はいそがしかったですか。|Did・Was・Are|be動詞の過去の疑問文は Was / Were で始める。
It (wasn't) cold yesterday.|昨日は寒くありませんでした。|didn't・weren't・isn't|否定は was not（wasn't）。
I was (taking) a bath then.|わたしはそのときおふろに入っていました。|took・take・takes|過去進行形は was / were ＋ ing形。
What (were) you doing at nine?|9時に何をしていましたか。|did・was・are|you が主語なので were。
She was reading a newspaper.|彼女は新聞を読んでいました。||主語 → was → ing形 → 目的語。
Was the test difficult?|テストは難しかったですか。||Was → 主語 → 形容詞。
We were not playing a game.|わたしたちはゲームをしていませんでした。||were → not → ing形。
The movie was very interesting.|その映画はとてもおもしろかったです。||was → very → 形容詞。

前置詞とよく使う表現
I get up (at) six.|わたしは6時に起きます。|in・on・to|時刻の前は at。
My birthday is (in) May.|わたしの誕生日は5月です。|at・on・to|月の前は in。
We have a game (on) Sunday.|日曜日に試合があります。|in・at・to|曜日や日付の前は on。
I look (like) my mother.|わたしは母に似ています。|for・at・to|look like 〜 で「〜に似ている」。
I'm good (at) singing.|わたしは歌うことが得意です。|in・on・to|be good at 〜 で「〜が得意」。
She likes (to) dance.|彼女はおどることが好きです。|at・of・for|to ＋ 動詞の原形で「〜すること」。
The cat is under the chair.|ねこはいすの下にいます。||is → under（〜の下に）→ もの。
I want to be a doctor.|わたしは医者になりたいです。||want to be 〜 で「〜になりたい」。
He was born in Hokkaido.|彼は北海道で生まれました。||be born で「生まれる」。
I go to bed at ten.|わたしは10時にねます。||go to bed で「ねる」。時刻は at。`;
const tango=TANGO.trim().split('\n').map((l,u)=>{const [name,w]=l.split('|');return{id:'t'+u,name,g:'tango',items:w.split(/ (?=[A-Za-z]+:)/).map(x=>{const i=x.indexOf(':');return{id:'e-'+x.slice(0,i).toLowerCase()+(x.slice(0,i)==='May'?'5':''),en:x.slice(0,i),ja:x.slice(i+1)}})}});
const bunpo=BUNPO.trim().split('\n\n').map((b,u)=>{const [name,...L]=b.split('\n');return{id:'b'+u,name,g:'bunpo',items:L.map((l,i)=>{const [en,ja,ng,ex]=l.split('|'),m=en.match(/\((.+?)\)/);return{id:`g-${u}-${i}`,ja,ex,...(m?{q:en.replace(m[0],'□'),a:m[1],ng:ng.split('・')}:{en})}})}});
const o={tango,bunpo};root.EIGO=o;if(typeof module!=='undefined')module.exports=o;
})(typeof window!=='undefined'?window:globalThis);
