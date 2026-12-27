# なかまの島

小学生と中学1年生向けの学習ゲームです。計算・漢字・おはなし問題（中1は英語・漢字・社会）をすると、島に家ができていきます。
記録は、遊んでいるスマホの中と、ネットの預かり所（Cloudflare）に残ります。預かり所には、よび名・島の名前・友達の島の名前は送りません。戻すときは、アプリが作る「合言葉」を使います。おうちの人の画面で、ネットに残すのをやめて、預けた分を消せます。体験版の記録は、スマホの中だけに残ります。
おうちの人の画面で「勉強のお知らせ」を入れると、お知らせの届け先・時刻・最後に勉強した日も預かり所に残ります。やめると消えます。
問題の画面の「へん？」を押すと、問題の番号・見えていた文・選んだわけが預かり所に残ります（体験版も同じ）。だれが送ったかは残りません。

`taiken/` は体験版です。

## 使っている素材
- 木・草・岩：Stylized Nature MegaKit（Quaternius）CC0 https://quaternius.itch.io/stylized-nature-megakit
- キャラクターの動き（骨組み）：KayKit Adventurers 2.0（Kay Lousberg）CC0 https://kaylousberg.itch.io/kaykit-adventurers
- キャラクターの見た目・服・家の中の家具は、このアプリ用に作ったもの
- 漢字の書き順（`strokes.js`、`shou1/strokes.js`、`shou3/strokes.js`、`shou4/strokes.js`、`shou5/strokes.js`、`shou6/strokes.js`、`chu1/strokes.js`、`kana/strokes.js`、`taiken/strokes.js`）：[KanjiVG](https://kanjivg.tagaini.net/)（Copyright (C) 2009-2013 Ulrich Apel）から、使う字だけを取り出したもの（ひらがな・カタカナの「しゃ」などは2文字を横に並べ、小さい字は位置と大きさを変えています）。[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) で配布します。
