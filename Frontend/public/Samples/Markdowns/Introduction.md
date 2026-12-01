setting: Cyber
serviceName: Rendalize
===
#+ Rendalize
\Layout(columns, 45%, 55%)
\NormalCard(align=center)
# Rendalize
==描画共有効率化ツール==

md を書くだけで、スライドにも Web ページにもなります。

このページ自体も、Rendalize で書いた md です。
---
## 名前の由来
Render と Socialize を合わせた名前です。書いた資料を、きれいに描いて、みんなに共有するための道具です。

* Render: md を、スライドや Web ページとして、きれいに描きます
* Socialize: 描いたものを、公開ページ、PDF、PPTX で、みんなと共有します
===
#+ Rendalize とは
\Layout(columns, 50%, 50%)
## こんな悩みに
- ハッカソンの成果を、スライドと Web で共有したい
- README、発表資料、ポートフォリオを、別々に作りたくない
- スライドソフトで、見た目をそろえる作業に疲れた
- 資料に、動き(紙吹雪、音)や、自分の部品を入れたい
---
## Rendalize でできること
* 1つの md から、スライドと Web ページの両方を作れます
* 見た目は、設定ファイルで、あとから丸ごと変えられます
* 自分の部品を足して、md から呼べます
* 動き(紙吹雪、ドラムロール、音)と、書き出し(PDF、PPTX)もあります
* ブラウザの中で、md を直しながら、結果を見られます
===
#+ Rendalize の使い方 / 全体の流れ
\Layout(columns, 25%, 25%, 25%, 25%)
\NormalCard(align=center)
## 1 書く
md に、内容を書きます。見出しやリストは、記号で書きます。
---
\NormalCard(align=center)
## 2 選ぶ
Setting で、背景、色、フォント、カーソルなどの見た目を選びます。
---
\NormalCard(align=center)
## 3 変わる
記号が、部品(コンポーネント)に変わって、描かれます。
---
\NormalCard(align=center)
## 4 出す
Web ページ、スライド、PDF、PPTX として出します。
===
#+ Rendalize の使い方 / 2つの使い方
\Layout(columns, 50%, 50%)
## zip をアップロードして使う
自分の md、画像、Setting、部品を、zip に入れてアップロードします。

インストールは要りません。:Pencil: のエディタで、その場で直すこともできます。
---
## clone して使う
リポジトリを clone して、自分の部品を `Extensions/` に置きます。

自分のサービスに、組み込みたいときの使い方です。
===
#+ Rendalize の使い方 / zip をアップロードして使う
\Layout(columns, 33.3%, 33.3%, 33.4%)
## 手順
* ヘッダーの「zip をアップロード」を押します(スライドモードでは、左下のボタンです)
* zip を選びます。zip の作り方は、あとの章にあります
* コードの入った zip のときは、「読み込む」を押して、確認します
* zip の中の md が、そのまま表示されます
---
## 知っておくこと
* zip は、この端末のブラウザに保存されます。リロードしても残ります
* 「クリア」を押すと、元の状態に戻せます
* 資料を選ぶには、URL の終わりに `?file=名前.md` を付けます
* 同じ zip を使い回して、md だけ差し替えられます
---
## エディタも使えます
* :Pencil: で、zip の中の md と Setting を、その場で直せます
* :ImagePlus: や貼り付けで、画像を zip に足せます
* :Download: で、直した zip を受け取れます

使い方は、あとの「エディタ」のページにあります。
===
#+ Rendalize の使い方 / 各モードの見方
\Layout(columns, 50%, 50%)
## スライドモード
URL の終わりに `?mode=slide` を足すと、1ページずつ表示します。

* 次へ: 右矢印、下矢印、スペース、PageDown
* 前へ: 左矢印、上矢印、PageUp
* 最初と最後: Home、End
* 右上にカーソルを近づけると、リモコンが出ます
---
## Web モード
何も足さないと、スライドを縦に並べて表示します。見た目は、スライドモードと同じです。

* 右の ==3本線== で、章の一覧が開きます
* ==鉛筆== でエディタ、==zip== の操作も、ヘッダーにあります
* ページ番号は出ません
* 題名のないページだけのときは、「ページ 1」のように、番号で並びます
===
#+ Rendalize のギミック / キーで効果を出す
\Layout(columns, 50%, 50%)
## キーを押してみてください
+ `1` : ドラムロール、そのあとに紙吹雪
+ `2` : 紙吹雪
+ `3` : ドラムロールだけ
+ `4` : 星の画像を、少しの間だけ出す
---
```md
## keys
1: DrumRoll > Confetti
2: Confetti(count=300)
4: OverlayImage(src=star.svg, x=50%, y=45%, width=25%)
```

キーと効果の割り当ては、Setting の `keys` に書きます。
===
#+ Rendalize のギミック / 効果の種類と書き方
\Layout(columns, 50%, 50%)
## 4種類
* `Confetti` 紙吹雪(`count`、`spread`、`x`、`y`)
* `DrumRoll` ドラムロール(`duration`)。音は、ブラウザで作ります
* `OverlayImage` 画像を、少しの間だけ出す(`src`、`x`、`y`、`width`、`duration`)
* `Sound` 音のファイルを鳴らす(`src`、`volume`)
---
## つなぐ書き方
* `A > B` 順に実行します。A が終わってから、B です
* `A + B` 同時に実行します
* `Confetti + Sound(src=a.mp3)` のように、組み合わせられます

矢印キーやスペースは、ページ送りに使うので、割り当てられません。文字を入力している場所では、効果は出ません。
===
#+ Rendalize のギミック / カーソル
\Layout(columns, 50%, 50%)
## 5種類
* `TapRipple`: 押した場所に、波紋が広がります
* `Laser`: 赤い点が、カーソルについてきます
* `Glow`: カーソルの周りが、ふんわり光ります
* `Sparkle`: 動くと、きらきらが出ます
* `Marker`: 押しながら動かすと、線が引けます
---
## 選び方
```md
## theme
cursor: TapRipple, Laser, Marker
```

Setting の `cursor` に、選べるものを、カンマで区切って書きます。スライドモードのリモコンの :MousePointer2: で、いま使うものを選びます。

`Laser`、`Glow`、`Sparkle` は、マウス専用です。タッチの画面では、選べません。
===
#+ Rendalize のギミック / 明るさの切り替え
\Layout(columns, 50%, 50%)
## 切り替え方
スライドモードのリモコンの :Sun: :Moon: を押すと、明るい色と暗い色が、切り替わります。

* 切り替え先は、Setting の `altColorPalette` で決まります
* この資料の Setting(`Cyber`)は、暗い色で、切り替え先は `Standard` です
* どの md でも、使っている Setting に `altColorPalette` があれば、同じように切り替わります
---
```md
## theme
colorPalette: Cyber
altColorPalette: Standard
```

Web モードには、このボタンはありません。切り替えたいときは、md の先頭の `setting:` で、Setting を選び直します。
===
#+ Rendalize のギミック / PDF と PPTX にする
\Layout(columns, 50%, 50%)
## PDF
リモコンの :FileText: を押すと、印刷の画面が開きます。送り先を「PDF に保存」にしてください。

1スライドが、1ページになります。文字は、選べる形のまま残ります。
---
## PPTX
リモコンの :Presentation: を押すと、ダウンロードが始まります。

スライドは、画像として貼られます。そのため、PowerPoint では編集できません。アニメーションと音も、入りません。
===
#+ Rendalize のギミック / エディタで直す
\Layout(columns, 50%, 50%)
## ボタン
* :Pencil: エディタを開く。直すと、すぐ反映されます
* :Eye: 押している間だけ、エディタが透明になります
* :ImagePlus: 使える画像を選んで入れます
* :Download: 直した結果を、zip で受け取ります
* :RotateCcw: 直す前に戻します
---
## そのほか
* 画像を貼り付けると、zip に入って、場所が入ります
* 記号は色分けされ、`===` ごとにページがブロックで見えます
* 直した内容は、ブラウザに自動保存されます
* 書き間違えると、画面の下に理由が出ます
===
#+ md の書き方 / 最初の1ページ
\Layout(columns, 45%, 55%)
```md
setting: Standard
===
#+ はじめまして
# こんにちは
- 書くだけで
- スライドになります
---
右の領域です
```
---
## 1行ずつの意味
* `setting: Standard` 見た目の設定(Setting)の名前。`===` より前に書きます
* `===` ページの区切り
* `#+ はじめまして` ページの題名(Title)
* `# こんにちは` 大きな見出し
* `- 書くだけで` チェックつきのリスト
* `---` ページの中を、領域に分ける区切り

`# ` や `- ` などの行頭の記号は、Setting の `line`(Pipeline)で、自分で決められます(あとの章)。`#+`、`===`、`---` は、ページの形を決める記号なので、決まっています。
===
#+ md の書き方 / 文章の書き方
\Layout(columns, 50%, 50%)
```md
# 大きな見出し
## 小さな見出し
ふつうの文章は、そのまま書きます。
改行は、そのまま改行になります。
- リストの途中でも\n改行できます
**太字**、*斜体*、~~取り消し~~
`コード`、[リンク](https://example.com)
==マーカー== と !!注意!! と <<青>>
```
---
# 大きな見出し
## 小さな見出し
ふつうの文章は、そのまま書きます。
改行は、そのまま改行になります。

- リストの途中でも\n改行できます

**太字**、*斜体*、~~取り消し~~

`コード`、[リンク](https://example.com)

==マーカー== と !!注意!! と <<青>>
===
#+ md の書き方 / 記号
\Layout(columns, 33.3%, 33.3%, 33.4%)
## 行頭の記号
* `# ` 大きな見出し
* `## ` 小さな見出し
* `- ` チェックつきのリスト
* `* ` 点つきのリスト
* `+ ` アイコンつきのリスト
* `> ` 矢印つきのリスト
---
## 挟む記号
* `==文字==` 黄色のマーカー
* `!!文字!!` 赤のマーカー
* `<<文字>>` 青のマーカー
* `:Rocket:` アイコン

標準の Setting の記号です。
---
## そのまま書く
* `\` 記号の前に置くと、ただの文字になります(`\#`、`\==`)
* `\\` バックスラッシュ1個
* `` ` `` で囲むと、中は変換されません
* 3つのバッククォートで、複数行を、そのまま載せられます
===
#+ md の書き方 / 部品を呼ぶ書き方
\Layout(columns, 50%, 50%)
```md
\Marker(color=red){赤いマーカー}
\Timeline(json=data.json)
\Stack{一つ目 ::: 二つ目}
```
---
## \名前(引数){本文}
部品(コンポーネント)は、バックスラッシュと名前で呼びます。

* `\名前(引数){本文}` 引数と本文の、両方
* `\名前(引数)` 本文がない部品
* `\名前{本文}` 引数がない部品

引数は、`color=red` のように書きます。複数のときは、カンマで区切ります。`{ }` の中に、別の呼び出しを入れることもできます。

名前が登録されていないと、画面に「未登録のコンポーネント」と出ます。
===
#+ md の書き方 / 色と画像
\Layout(columns, 50%, 50%)
## 色
```md
\Marker(color=blue){名前で指定}
\Marker(color=#FF8800){カラーコードで指定}
```

* `primary` 主役の色、`accent` 目立たせる色
* `red` `blue` `yellow` `green` マーカーなどの色
* `surface` `surface-muted` カードの色
* `text` `text-muted` 文字の色、`border` 枠の色

`#` で始めると、書いた色がそのまま使われます。
---
## 画像
```md
![星](Samples/Images/star.svg)
![zip の画像](images/photo.png)
```

![星](Samples/Images/star.svg)

公開している画像は場所をそのまま、zip の画像は zip の中の場所を書きます。:ImagePlus: で、選んで入れられます。
===
#+ コンポーネントについて / 種類の一覧
\Layout(columns, 33.3%, 33.3%, 33.4%)
## 文章の部品
* `Paragraph` ふつうの文章
* `LineTitle` 大きな見出し(`# `)
* `SubTitle` 小さな見出し(`## `)
* `Title` ページの題名(`#+ 題名`)
* `Marker` 文字のマーカー
* `Icon` 文中のアイコン
* `ColorIcon` 色つきの箱
* `LineBreak` 改行(`\n`)
* `CodeBlock` コードブロック
---
## リストの部品
* `CheckList` チェックつき(`- `)
* `BulletList` 点つき(`* `)
* `IconList` アイコンつき(`+ `、`> `)

## 枠の部品
* `NormalCard` 領域の枠
---
## データの部品
* `Stack` 小さなカードの積み重ね
* `JumpChatStack` 跳ねる吹き出し
* `Timeline` JSON から描く年表
* `ProjectsList` JSON から描く作品の一覧

名前で呼べるものです。次のページから、1つずつ、使い方を書きます。
===
#+ コンポーネントについて / カテゴリ
\Layout(columns, 33.3%, 33.3%, 33.4%)
## md から呼ぶ部品
文章、リスト、枠、データの部品です。md の中に、記号か `\名前` で書きます。

前のページの一覧のものです。
---
## Setting で選ぶ部品
* ==Layout== 領域の並べ方(`columns`、`rows`、`grid`)
* ==Background== 背景
* ==Title== ページの題名(`#+`)
* ==Header== Web モードの上部
* ==Remote== スライドモードの操作盤
* ==Transition== ページの切り替え
---
## 動きの部品
* ==Cursor== カーソル
* ==Effect== キーで出す効果

「ギミック」の章で、使い方を説明しています。
===
#+ コンポーネントについて / 文章の部品
\Layout(columns, 33.3%, 33.3%, 33.4%)
## 見出し
```md
# 大きな見出し
## 小さな見出し
```

`# ` は LineTitle、`## ` は SubTitle です。記号のあとに空白が要ります。
---
## 文章と改行
```md
そのまま文章になります。
行の途中で\n改行もできます。
```

`Paragraph` が文章を、`LineBreak`(`\n`)が改行を受け持ちます。
---
## CodeBlock
3つのバッククォートで囲んだ、複数行です。

```md
# 見出しではない
===
```

言語名と、コピーのボタンが付きます。
===
#+ コンポーネントについて / 文字の部品
\Layout(columns, 33.3%, 33.3%, 33.4%)
## Marker
```md
==黄色== !!赤!! <<青>>
\Marker(color=green){緑}
```

==黄色== !!赤!! <<青>> \Marker(color=green){緑}

`color` は、パレットの名前か `#色` です。
---
## Icon
```md
:Rocket: :Sparkles: :Star:
:NoSuchIcon:
```

:Rocket: :Sparkles: :Star:

:NoSuchIcon:

名前は lucide のアイコンの名前です。違うと、書いたままの文字が出ます。
---
## ColorIcon
```md
\ColorIcon(icon=Check, color=green){完了}
```

\ColorIcon(icon=Lightbulb, color=yellow){ひらめき} \ColorIcon(icon=Check, color=green){完了}

`icon` はアイコンの名前、`color` は箱の色です。
===
#+ コンポーネントについて / リスト
\Layout(columns, 33.3%, 33.3%, 33.4%)
## CheckList
```md
- チェックつき
- 続くと1つに
```

- チェックつき
- 続くと1つに

`- ` で始まる行です。
---
## BulletList
```md
* 点つき
* 点の色はパレット
```

* 点つき
* 点の色はパレット

`* ` で始まる行です。
---
## IconList
```md
+ アイコンつき
> 矢印つき
```

+ アイコンつき

> 矢印つき

`icon` と `color` は、Setting の `line` で決まっています。
===
#+ コンポーネントについて / NormalCard
\Layout(columns, 33.3%, 33.3%, 33.4%)
\NormalCard(align=left)
## 左揃え
```md
\NormalCard(align=left)
```

領域の先頭に何も書かなければ、Setting の `defaultCard`(標準は NormalCard)になります。
---
\NormalCard(align=center, background=surface-muted)
## 中央揃え
```md
\NormalCard(align=center, background=surface-muted)
```

`background` で、カードの色を決めます。
---
\NormalCard(align=right)
## 右揃え
```md
\NormalCard(align=right)
```

引数は、`align`、`background`、`color` です。
===
#+ コンポーネントについて / Stack と JumpChatStack
\Layout(columns, 50%, 50%)
## Stack
```md
\Stack{一つ目 ::: 二つ目 ::: 三つ目}
```

\Stack{一つ目 ::: 二つ目 ::: ==三つ目==}

`:::` で区切ると、小さなカードが積み重なります。
---
## JumpChatStack
```md
\JumpChatStack{こんにちは ::: 跳ねる吹き出しです}
```

\JumpChatStack{こんにちは ::: 跳ねる吹き出しです}

順番に跳ねます。動きを減らす設定では、跳ねません。
===
#+ コンポーネントについて / Timeline
\Layout(columns, 50%, 50%)
```md
\Timeline(json=Samples/Data/history.json, rows=5, end=Coming soon...)
```

```json
[
  { "year": "2025/2", "label": "作り始める", "color": "blue" },
  { "year": "2025/8", "label": "公開する", "color": "#ff7a59" }
]
```
---
\Timeline(json=Samples/Data/history.json, rows=5, end=Coming soon...)
===
#+ コンポーネントについて / ProjectsList
\Layout(rows, 30%, 70%)
```md
\ProjectsList(json=Samples/Data/projects.json, columns=3)
```

JSON は、`name`、`summary`、`role`、`startDate`、`memberCount`、`icon`、`color` を並べた配列です。`icon` は画像の場所、`color` は帯の色です。
---
\ProjectsList(json=Samples/Data/projects.json, columns=3)
===
#+ コンポーネントについて / Layout
\Layout(columns, 50%, 50%)
```md
\Layout(columns, 30%, 70%)
左の領域
---
右の領域
```

```md
\Layout(rows, 25%, 75%)
上の領域
---
下の領域
```

```md
\Layout(grid, 3)
1
---
2
---
3
```
---
## 3つの並べ方
* `columns` 左右に並べます。比率を `30%` のように書きます
* `rows` 上下に並べます
* `grid` 格子に並べます。比率ではなく、列の数を書きます

比率は、合計が 100% になるように書きます。合わないときは、等分にして、コンソールに警告を出します。

`\Layout` を書かなくても、領域が2つ以上あれば、Setting の `defaultLayout`(標準は columns)で並びます。
===
#+ コンポーネントについて / Title
\Layout(columns, 50%, 50%)
## 自動で決まります
`#+ 題名` があるページだけ、上に Title の場所ができます。題名のないページでは、場所を取りません。

ページの下には、ページ番号の場所を空けます(スライドモード)。
---
## 出したくないとき
```md
\Page(title=hidden)
```

```md
\Layout(columns, 50%, 50%, title=hidden)
```

全面を使いたいページで、Title の場所をなくせます。
===
#+ コンポーネントについて / Background
\Layout(columns, 50%, 50%)
```md
## theme
background: WhiteGrid
background: Aurora
background: ImageBackground(src=a.png, dim=0.4)
```
---
## 背景の種類
* `WhiteGrid` 方眼紙のような背景です。線の色は、パレットの `border` です
* `Aurora` ゆっくり動く、オーロラのような背景です。色は、パレットの色が混ざります
* `ImageBackground` 画像を背景にします。`src` は画像の場所、`dim` は、文字が読めるように、画像に重ねる色の濃さです

背景は、Setting の `theme` の `background` に、1つだけ書きます。この資料は、`Aurora` を使っています。
===
#+ コンポーネントについて / Header・Remote・Transition
\Layout(columns, 50%, 50%)
## Header と Remote
* ==NormalHeader== Web モードの上部です。サービス名、zip、エディタ、3本線のメニューが並びます
* ==NormalRemote== スライドモードの右上の操作盤です。カーソルを近づけると、出ます
---
## Transition
* ==Fade== ページが変わるときに、ふわっと表示します

これらは、Setting の `theme` の、`header`、`remote`、`transition` で選びます。自分で作った部品を、足して選ぶこともできます。
===
#+ Setting とパレット / Setting とは
\Layout(columns, 50%, 50%)
## 見た目と動きの設定
Setting は、==使うものを選ぶ設定ファイル==です。背景、色、フォント、カーソル、記号、キーを、md に1行ずつ書きます。

md の先頭の `setting: 名前` で、どの Setting を使うかを決めます。書かなければ、Standard です。
---
```md
# Setting: Standard

## theme
background: WhiteGrid
colorPalette: Standard
title: NormalTitle
cursor: TapRipple, Laser

## slide
aspectRatio: 16:9
pageNumber: on
```

`項目: 値` の形で、1行に1つ書きます。
===
#+ Setting とパレット / Setting の項目
\Layout(columns, 33.3%, 33.3%, 33.4%)
## theme の見た目
* `background` 背景(`ImageBackground(src=a.png, dim=0.4)` のように、引数も書けます)
* `colorPalette` 色パレットの名前
* `fontPalette` フォントパレットの名前
* `fontSizePalette` 文字サイズパレットの名前
* `altColorPalette` 明暗の切り替え先の色パレット
---
## theme の部品
* `title` Title の部品
* `header` Header の部品
* `remote` Remote の部品
* `transition` Transition の部品
* `cursor` 選べるカーソル。カンマで区切って書きます
---
## slide と page
* `aspectRatio` スライドの縦横比(`16:9`)
* `pageNumber` ページ番号(`on` か `off`)
* `pageNumberSize` ページ番号の大きさ
* `pageNumberOnFirstPage` `off` で、先頭だけ番号なし
* `defaultCard` 領域の標準のカード
* `defaultLayout` 領域の標準の並べ方
* `serviceName` Web モードのヘッダーの名前
===
#+ Setting とパレット / 自分の記号を作る
\Layout(columns, 50%, 50%)
```md
## line
?: IconList(group, icon=Lightbulb)

## wrap
%%,%%: Marker(color=green)
<<,>>: Marker(color=blue)
:,:: Icon
```
---
## 記号: 部品(引数)
* `line` 行の先頭の記号。`記号: 部品(引数)` と書きます
* `group` を付けると、続く行を1つのリストにします
* `wrap` 文字を挟む記号。`開始,終了: 部品(引数)` と書きます
* 開始と終了は、別々に決められます(`<<,>>`)
* 同じ記号で挟むなら、1つだけでも書けます(`%%: Marker`)
* 記号の中に `:` を含んでもよく、`: `(コロンと空白)の最初のものが、区切りになります

従来の表(`| 記号 | 部品 | ... |`)の形でも書けます。
===
#+ Setting とパレット / パレット
\Layout(columns, 50%, 50%)
```md
# ColorPalette: Mine

background: #fbfbfd
primary: #4f6bed
accent: #ff7a59
```

```md
# FontPalette: Mine

body: MyFont, system-ui, sans-serif

## files
MyFont: MyFont.otf
```
---
## 3種類のパレット
* ==色パレット== `background`、`surface`、`text`、`primary` などの名前と、色
* ==フォントパレット== `body`、`title`、`mono` の名前と、フォント
* ==文字サイズパレット== `body` や `title` などの名前と、`rem` の大きさ

フォントのファイルは、`## files` に `フォント名: ファイル` と書きます。文字の大きさは、画面に合わせて変わるように、`rem` で書きます。
===
#+ zip と部品 / zip の作り方
\Layout(columns, 50%, 50%)
```text
my-slides.zip
├── index.md             最初に開く md
├── Standard.md          # Setting: Mine で始まる
├── Colors.md            # ColorPalette: Mine で始まる
├── images/
│   └── photo.png
├── data/
│   └── history.json
└── Components/
    └── Hello.tsx
```
---
## 中身は、自動で分けられます
* 先頭の見出しが `# Setting: 名前` なら、Setting になります
* `# ColorPalette:`、`# FontPalette:`、`# FontSizePalette:` も、同じです
* ほかの md は、資料です。最初に開くのは、`index.md`、`main.md`、`Introduction.md` の順で探した md です
* 画像、音、フォント、JSON は、そのまま使えます
* `.tsx` は、自分の部品になります

コードの入った zip は、読み込む前に確認が出ます。==知らない人の zip は、開かない==でください。
===
#+ zip と部品 / 自分の部品を作る
\Layout(columns, 50%, 50%)
```tsx
import { Star } from "lucide-react";
import { resolveColor, useTheme } from "rendalize";

export const Hello = ({ props, children }) => {
  const { colorPalette } = useTheme();
  const color = resolveColor(props.color ?? "primary", colorPalette);

  return (
    <span style={{ color }}>
      <Star /> {props.name ?? "world"} {children}
    </span>
  );
};
```
---
## 使い方
zip に入れる(または `Extensions/` に置く)と、`export` した名前で呼べます。

```md
\Hello(name=Rendalize){さん}
```

* 部品は、`props`(引数)、`children`(本文)、`text`(本文の文字)、`items`(リストの行)を受け取ります
* `import` できるのは、`react`、`lucide-react`、`rendalize`、zip の中のファイルです
* `rendalize` には、`useTheme`、`resolveColor`、`resolvePaletteValue`、`renderIcon` があります
===
#+ しくみ
\Layout(columns, 50%, 50%)
```text
md
 ↓ parseMarkdown
ページ、領域、題名
 ↓ Setting を読む
使う部品と、記号の設定
 ↓ Pipeline
行頭の記号、挟む記号、\名前(引数){本文}
 ↓ Registry
名前から部品を引く
 ↓
Web / スライド / PDF / PPTX
```
---
## Pipeline と Registry
* **Pipeline**: md の記号を見つけて、部品の呼び出しに変える処理です。行頭の記号、挟む記号、`\名前(引数){本文}` を、順に見ます
* **Registry**: 部品の名前から、部品を引く一覧です。部品を足すと、ここに登録されます
* **Setting**: Pipeline の記号と、使う部品を、md の行で持ちます

だから、記号も部品も、コードを書き換えずに、設定と部品の追加だけで変えられます。
===
#+ 旧 Rendalize との違い
\Layout(columns, 50%, 50%)
## 変わったこと
* Setting とパレットは、ts ではなく、==md の行==(`項目: 値`)で書きます
* 記号の割り当ては、関数を書かずに、`記号: 部品` と1行書きます
* zip で、自分の資料と部品を、丸ごと持ち込めます
* ブラウザの中で、md と Setting を直せます
* 効果とキー、PDF と PPTX の書き出し、カーソルの選択が加わりました
---
## 書き方の違い
* 部品の呼び出しは、`\名前(引数){本文}` に統一しました
* 領域の先頭の `\NormalCard(引数)` は、そのまま使えます
* Layout は、`\Layout(columns, 30%, 70%)` の形です
* Title の場所は、題名があるページだけ取ります
===
#+ 困ったとき
\Layout(columns, 50%, 50%)
## よくあること
* ==画面に「未登録のコンポーネント」と出る==: 名前の書き間違いか、部品が登録されていません
* ==記号がそのまま出る==: 閉じる記号が足りないか、前に `\` が付いています
* ==領域の幅が等分になる==: 比率の数が領域の数と違うか、合計が 100% ではありません
* ==Setting が見つからない==: `setting:` の名前が違います。標準の Standard を使います
* ==ファイルを直したのに変わらない==: エディタで直した内容が、保存されています。:RotateCcw: を押します
---
## 直し方
* エディタの下に出る理由を読みます
* 書き間違えた行の番号が、出ます
* ブラウザの開発者ツールのコンソールにも、警告が出ます
* うまくいかなくなったら、zip の「クリア」で、元に戻します
===
#+ はじめかた
\Layout(columns, 50%, 50%)
\NormalCard(align=center)
# さあ、書いてみよう
==md ファイル==を用意して、開くだけです。

:Pencil: で、この資料の md を開いて、直しながら試せます。

色は、パレットの名前(`red` や `blue`)でも、`#FF0000` のようなカラーコードでも指定できます。
---
\ZipUploadPanel
## zip をアップロード
自分の md、画像、Setting、部品を入れた zip を選ぶと、その内容で表示されます。
