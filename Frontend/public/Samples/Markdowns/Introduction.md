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
#+ Rendalize の使い方 / 3つの使い方
\Layout(columns, 33.3%, 33.3%, 33.4%)
## ブラウザで開く
公開しているページで、md を開きます。

まずは、試すだけならこれです。
---
## zip をアップロードして使う
自分の md、画像、Setting、部品を、zip に入れてアップロードします。

インストールは要りません。
---
## clone して使う
リポジトリを clone して、自分の部品を `Extensions/` に置きます。

自分のサービスに、組み込みたいときの使い方です。
===
#+ Rendalize の使い方 / ブラウザで開く
\Layout(columns, 55%, 45%)
```text
(公開ページ)/
(公開ページ)/?mode=slide
(公開ページ)/?file=Sample.md
(公開ページ)/?mode=slide&file=Sample.md
```
---
## アドレスの終わりに足すもの
* 何も足さないと、==Web モード==で、この紹介ページが開きます
* `?mode=slide` を足すと、==スライドモード==になります
* `?file=名前.md` を足すと、別の md を開けます(見本は `Sample.md`)
* 両方を、`&` でつなげて、足せます
===
#+ Rendalize の使い方 / zip をアップロードして使う
\Layout(columns, 50%, 50%)
## 手順
* ヘッダーの「zip をアップロード」を押します(スライドモードでは、左下のボタンです)
* zip を選びます。zip の作り方は、あとの章にあります
* コードの入った zip のときは、「読み込む」を押して、確認します
* zip の中の md が、そのまま表示されます
---
## 知っておくこと
* zip は、この端末のブラウザに保存されます。リロードしても残ります
* ヘッダーの「クリア」(スライドモードでは、左下の帯)で、元の状態に戻せます
* 資料を選ぶには、`?file=名前.md` を付けます
* 同じ zip を使い回して、md だけ差し替えられます
===
#+ Rendalize の使い方 / スライドで見る
\Layout(columns, 50%, 50%)
## 操作
* 次へ: 右矢印、下矢印、スペース、PageDown
* 前へ: 左矢印、上矢印、PageUp
* 最初と最後: Home、End
* 右上にカーソルを近づけると、リモコンが出ます

スライドは、縦横比を保ったまま、画面に合わせて拡大縮小します。
---
## リモコンのボタン
* ページ送りと、いまのページ
* カーソルを選ぶメニュー
* 明るさ(色)の切り替え
* エディタを開く(鉛筆)
* PDF にする、PPTX にする

中身が1枚に収まらないときは、全体を自動で縮めて、収めます。
===
#+ Rendalize の使い方 / Web で見る
\Layout(columns, 50%, 50%)
## 見た目
Web モードは、スライドを縦に並べたものです。見た目は、スライドモードと同じです。

ページ番号は出しません。画面の幅に合わせて、スライド全体が大きくなったり、小さくなったりします。
---
## ヘッダー
* 右の ==3本線== を押すと、章の一覧が開きます。多いときは、一覧の中をスクロールします
* ==鉛筆== で、エディタを開きます
* ==zip== の操作(アップロード、クリア)も、ここにあります
* 題名のないページだけのときは、「ページ 1」のように、番号で並びます
===
#+ Rendalize の使い方 / キーで効果を出す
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

キーと効果の割り当ては、Setting の `keys` に書きます。効果の種類は、あとの章で説明します。
===
#+ Rendalize の使い方 / PDF と PPTX にする
\Layout(columns, 50%, 50%)
## PDF
リモコンの PDF ボタンを押すと、印刷の画面が開きます。送り先を「PDF に保存」にしてください。

1スライドが、1ページになります。文字は、選べる形のまま残ります。
---
## PPTX
リモコンの PPTX ボタンを押すと、ダウンロードが始まります。

スライドは、画像として貼られます。そのため、PowerPoint では編集できません。アニメーションと音も、入りません。

作っている間は、ボタンが押せなくなります。
===
#+ Rendalize の使い方 / エディタで直す
\Layout(columns, 50%, 50%)
## 画面で直せます
鉛筆のボタンで、エディタが開きます。直すと、すぐに画面へ反映されます。

* md と Setting を、そのまま直せます
* 記号は、色分けされます
* `===` ごとに、ページがブロックで見えます。`===` を消すと、ブロックがつながります
* 書き間違えると、画面の下に理由が出ます
---
## 便利な機能
* **目のボタン**: 押している間だけ、エディタが透明になって、スライドが見えます
* **画像ボタン**: zip の画像と、最初からある画像を、一覧から選べます。選ぶと、カーソルの位置に入ります
* **貼り付け**: コピーした画像を貼ると、zip に入って、場所が入ります
* **自動保存**: 直したものは、ブラウザに残ります。ファイルを直しても、保存した内容が優先されます。戻すときは、「元に戻す」を押します
* **ダウンロード**: 直した結果を、zip で受け取れます
===
#+ Rendalize の使い方 / clone して使う
\Layout(columns, 50%, 50%)
```text
git clone (リポジトリのアドレス)
cd RendalizeSharp2/Frontend
npm install
npm run dev
```
---
## 自分の部品を足す
`Frontend/src/Extensions/` に `.tsx` を置くと、`export` した名前で、md から呼べます。

* 見た目の設定は、`Workspace/Settings/` に Setting の md を足します
* 色とフォントは、`Workspace/Theme/` にパレットを足します
* `npm run build` で、公開用のファイルができます
===
#+ md の書き方 / 最初の1ページ
\Layout(columns, 50%, 50%)
```md
setting: Standard
===
#+ はじめまして
# こんにちは
- 書くだけで
- スライドになります
```
---
## 1行ずつの意味
* `setting: Standard` は、見た目の設定(Setting)の名前です
* `===` は、ページの区切りです
* `#+ はじめまして` は、ページの題名(Title)です
* `# こんにちは` は、大きな見出しです
* `- 書くだけで` は、チェックつきのリストです

これだけで、1ページのスライドになります。
===
#+ md の書き方 / ファイルの形
\Layout(columns, 50%, 50%)
```md
setting: Standard
serviceName: My Service
===
#+ 1ページ目
\Layout(columns, 40%, 60%)
左の領域
---
右の領域
===
#+ 2ページ目
このページは、領域が1つです
```
---
## 4つの区切り
* ==先頭の `key: value`== は、ページの外の設定です。最初の `===` までの間に書きます
* `===` だけの行で、==ページ==を区切ります
* `---` だけの行で、ページの中を==領域==に分けます
* `#+ 題名` で、ページの題名を付けます

先頭の設定には、`setting`(使う Setting)と、`serviceName`(Web モードのヘッダーの名前)が使えます。
===
#+ md の書き方 / 見出しと文章
\Layout(columns, 50%, 50%)
```md
# 大きな見出し
## 小さな見出し
ふつうの文章は、そのまま書きます。
改行は、そのまま改行になります。
- リストの途中でも\n改行できます
```
---
## 結果
# 大きな見出し
## 小さな見出し
ふつうの文章は、そのまま書きます。
改行は、そのまま改行になります。

- リストの途中でも\n改行できます

`\n` と書くと、その場で改行します。行をまたげないリストの項目や、見出しの途中で使います。
===
#+ md の書き方 / 文中の装飾
\Layout(columns, 50%, 50%)
```md
**太字**、*斜体*、~~取り消し~~
`コード`、[リンク](https://example.com)
==マーカー== と !!注意!! と <<青>>
```
---
## 結果
**太字**、*斜体*、~~取り消し~~

`コード`、[リンク](https://example.com)

==マーカー== と !!注意!! と <<青>>

マーカーの色は、Setting で決まっています。自分で足すこともできます。
===
#+ md の書き方 / 記号の一覧
\Layout(columns, 50%, 50%)
## 行頭の記号(標準の Setting)
* `# ` 大きな見出し
* `## ` 小さな見出し
* `- ` チェックつきのリスト
* `* ` 点つきのリスト
* `+ ` アイコンつきのリスト
* `> ` 矢印つきのリスト
---
## 挟む記号(標準の Setting)
* `==文字==` 黄色のマーカー
* `!!文字!!` 赤のマーカー
* `<<文字>>` 青のマーカー
* `:Rocket:` アイコン

これらは、==Setting==で決まっています。Setting の行を書き換えると、記号も、変わる部品も、自分で決められます(あとの章)。
===
#+ md の書き方 / 記号をそのまま書く
\Layout(columns, 50%, 50%)
## 3つの方法
* **バックスラッシュ**: 記号の前に `\` を置くと、ただの文字になります。`\#` や `\==` と書きます
* **バッククォート**: `` ` `` で囲むと、中は変換されません。コードを書くときに使います
* **コードブロック**: 3つのバッククォートで囲むと、複数行をそのまま載せられます
* **`\\`**: バックスラッシュ1個になります。`\\n` と書くと、改行ではなく、`\n` という文字になります
---
## この資料の書き方
この資料も、同じ方法で書いています。

たとえば、`\Layout(columns, 50%, 50%)` は、バッククォートで囲んでいるので、本物の Layout としては読まれません。

コードブロックの中の `===` や `---` も、ページや領域の区切りにはなりません。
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
#+ md の書き方 / 色の使い方
\Layout(columns, 50%, 50%)
## パレットの名前
* `primary` 主役の色
* `accent` 目立たせる色
* `red` `blue` `yellow` `green` マーカーなどの色
* `surface` `surface-muted` カードの色
* `text` `text-muted` 文字の色
* `border` 枠の色

名前で呼ぶと、パレットを入れ替えたときに、色も一緒に変わります。
---
## 色の指定
\ColorIcon(icon=Circle, color=red){red} \ColorIcon(icon=Circle, color=blue){blue} \ColorIcon(icon=Circle, color=yellow){yellow} \ColorIcon(icon=Circle, color=green){green}

```md
\Marker(color=blue){名前で指定}
\Marker(color=#FF8800){カラーコードで指定}
```

`#` で始めると、書いた色がそのまま使われます。
===
#+ md の書き方 / 画像
\Layout(columns, 50%, 50%)
```md
![星](Samples/Images/star.svg)
![zip の画像](images/photo.png)
```

* 公開している画像は、場所をそのまま書きます
* zip に入れた画像は、zip の中の場所を書きます
* エディタの画像ボタンで、使える画像から選べます
---
## 結果
![星](Samples/Images/star.svg)

画像は、領域の幅に合わせて、小さくなります。

画像は、`![説明](場所)` の形で書きます。説明は、画像が出ないときの代わりの文字になります。
===
#+ コンポーネントについて / 種類の一覧(1)
\Layout(columns, 50%, 50%)
## 文章の部品
* `Paragraph` ふつうの文章
* `LineTitle` 大きな見出し(`# `)
* `SubTitle` 小さな見出し(`## `)
* `Marker` 文字のマーカー
* `Icon` 文中のアイコン
* `ColorIcon` 色つきの箱に、アイコンと文字
* `LineBreak` 改行(`\n`)
* `CodeBlock` コードブロック

## リストの部品
* `CheckList` チェックつき(`- `)
* `BulletList` 点つき(`* `)
* `IconList` アイコンつき(`+ `、`> `)
---
## 枠とデータの部品
* `NormalCard` 領域に入れる内容をまとめる枠
* `Stack` 小さなカードの積み重ね
* `JumpChatStack` 跳ねる吹き出しの積み重ね
* `Timeline` JSON から描く年表
* `ProjectsList` JSON から描く作品の一覧
* `ZipUploadPanel` zip のアップロードの画面

これらは、md から、名前で呼べます。次のページから、1つずつ、使い方を書きます。自分で足すこともできます(あとの章)。
===
#+ コンポーネントについて / 種類の一覧(2)
\Layout(columns, 50%, 50%)
## Setting で選ぶ部品
* ==Layout== 領域の並べ方(`columns`、`rows`、`grid`)
* ==Background== 背景(`WhiteGrid`、`Aurora`、`ImageBackground`)
* ==Title== ページの題名(`NormalTitle`)
* ==Header== Web モードのヘッダー(`NormalHeader`)
* ==Remote== スライドモードのリモコン(`NormalRemote`)
* ==Transition== ページの切り替えの動き(`Fade`)
---
## 動きの部品
* ==Cursor== カーソル(`TapRipple`、`Laser`、`Glow`、`Sparkle`、`Marker`)
* ==Effect== キーで出す効果(`Confetti`、`DrumRoll`、`OverlayImage`、`Sound`)

これらは、md の中ではなく、==Setting== で、名前を選びます。それぞれの使い方は、あとのページにあります。
===
#+ コンポーネントについて / 見出し(LineTitle・SubTitle)
\Layout(columns, 50%, 50%)
```md
# 大きな見出し
## 小さな見出し
```

* `# ` で始まる行は、`LineTitle` になります
* `## ` で始まる行は、`SubTitle` になります
* 記号と文字の間には、空白が要ります
---
## 結果
# 大きな見出し
## 小さな見出し

ページの題名(`#+ `)とは、別のものです。題名は、ページの上に出ます。
===
#+ コンポーネントについて / 文章と改行(Paragraph・LineBreak)
\Layout(columns, 50%, 50%)
```md
どの記号にも当たらない行は、
そのまま文章になります。

空行で、段落が分かれます。
行の途中で\n改行もできます。
```
---
## 結果
どの記号にも当たらない行は、
そのまま文章になります。

空行で、段落が分かれます。
行の途中で\n改行もできます。

* `Paragraph` が、文章を受け持ちます
* `\n` は、`LineBreak` という部品です
===
#+ コンポーネントについて / Marker
\Layout(columns, 50%, 50%)
```md
==黄色== !!赤!! <<青>>
\Marker(color=green){緑}
\Marker(color=#FF8800){オレンジ}
```
---
## 結果
==黄色== !!赤!! <<青>>

\Marker(color=green){緑} と \Marker(color=#FF8800){オレンジ}

* 引数は `color` です。パレットの名前か、`#色` を書きます
* 標準の記号(`==`、`!!`、`<<` と `>>`)は、Setting で決まっています
===
#+ コンポーネントについて / Icon
\Layout(columns, 50%, 50%)
```md
:Rocket: :Sparkles: :Heart: :Star:
:NoSuchIcon:
```
---
## 結果
:Rocket: :Sparkles: :Heart: :Star:

:NoSuchIcon:

* `:名前:` と書きます
* 名前は、lucide のアイコンの、英語の名前です
* 名前が違うと、書いたままの文字が出ます
===
#+ コンポーネントについて / ColorIcon
\Layout(columns, 50%, 50%)
```md
\ColorIcon(icon=Lightbulb, color=yellow){ひらめき}
\ColorIcon(icon=Check, color=green){完了}
\ColorIcon(icon=Rocket, color=blue){出発}
```
---
## 結果
\ColorIcon(icon=Lightbulb, color=yellow){ひらめき} と \ColorIcon(icon=Check, color=green){完了} と \ColorIcon(icon=Rocket, color=blue){出発}

* `icon` はアイコンの名前、`color` は箱の色です
* 本文が、箱の中の文字になります
===
#+ コンポーネントについて / CheckList
\Layout(columns, 50%, 50%)
```md
- チェックつき
- 同じ記号が続くと、1つにまとまる
```
---
## 結果
- チェックつき
- 同じ記号が続くと、1つにまとまる

行頭が `- ` の行が、チェックつきのリストになります。四角のチェックで、乗せると少し右へ動きます。
===
#+ コンポーネントについて / BulletList
\Layout(columns, 50%, 50%)
```md
* 点つき
* 点の色は、パレットの色
```
---
## 結果
* 点つき
* 点の色は、パレットの色

行頭が `* ` の行が、点つきのリストになります。
===
#+ コンポーネントについて / IconList
\Layout(columns, 50%, 50%)
```md
+ アイコンつき
+ アイコンは、Setting で変えられる

> 矢印つき
> 矢印の色も、変えられる
```
---
## 結果
+ アイコンつき
+ アイコンは、Setting で変えられる

> 矢印つき
> 矢印の色も、変えられる

`icon` と `color` は、Setting の `line` の引数で決まっています(`+: IconList(group, icon=Sparkles)`)。
===
#+ コンポーネントについて / NormalCard
\Layout(columns, 33.3%, 33.3%, 33.4%)
\NormalCard(align=center, background=surface-muted)
## 左の領域
```md
\NormalCard(align=center, background=surface-muted)
```
---
\NormalCard(align=right)
## 真ん中
```md
\NormalCard(align=right)
```
---
## 右の領域
領域の先頭に何も書かなければ、Setting の `defaultCard`(標準は NormalCard)になります。

引数は、`align`(left、center、right)、`background`、`color` です。
===
#+ コンポーネントについて / Stack
\Layout(columns, 50%, 50%)
```md
\Stack{一つ目 ::: 二つ目 ::: 三つ目}
```

`:::` で区切ると、小さなカードが、積み重なります。
---
\Stack{一つ目 ::: 二つ目 ::: ==三つ目==}
===
#+ コンポーネントについて / JumpChatStack
\Layout(columns, 50%, 50%)
```md
\JumpChatStack{こんにちは ::: 跳ねる吹き出しです}
```

`:::` で区切ると、吹き出しが、順番に跳ねます。動きを減らす設定の画面では、跳ねません。
---
\JumpChatStack{こんにちは ::: 跳ねる吹き出しです ::: 動きを減らす設定の人には、跳ねません}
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
#+ コンポーネントについて / CodeBlock
\Layout(columns, 50%, 50%)
## 書き方
3つのバッククォート(`` ``` ``)で囲むと、複数行のコードを、そのまま載せられます。

* 開く側の最後に、言語の名前を書けます(`md`、`json`、`tsx` など)
* 右上のボタンで、中身をコピーできます
* 中の `===` や `#` は、変換されません
---
```md
# 見出しではない
===
ページの区切りでもない
```
===
#+ コンポーネントについて / ZipUploadPanel
\Layout(columns, 50%, 50%)
## 書き方
領域の先頭に `\ZipUploadPanel` と書くと、zip をアップロードする画面になります。

```md
\ZipUploadPanel
## zip をアップロード
説明の文章
```

ヘッダーや左下のボタンと、同じ機能です。コードの入った zip の確認も、ここで出ます。
---
\ZipUploadPanel
## zip をアップロード
自分の md、画像、Setting、部品を入れた zip を選ぶと、その内容で表示されます。
===
#+ コンポーネントについて / Layout(columns・rows・grid)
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
#+ コンポーネントについて / Title(題名の出し方)
\Layout(columns, 50%, 50%)
## 自動で決まります
`#+ 題名` があるページだけ、上に Title の場所ができます。題名のないページでは、場所を取りません。

ページの下には、ページ番号の場所を空けます(スライドモード)。Layout は、その間の真ん中に並びます。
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
#+ コンポーネントについて / Cursor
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

Setting の `cursor` に、選べるものを、カンマで区切って書きます。スライドモードのリモコンのメニューで、いま使うものを選びます。

`Laser`、`Glow`、`Sparkle` は、マウス専用です。タッチの画面では、選べません。
===
#+ コンポーネントについて / Effect(種類)
\Layout(columns, 50%, 50%)
## 4種類
* `Confetti` 紙吹雪(`count`、`spread`、`x`、`y`)
* `DrumRoll` ドラムロール(`duration`)。音は、ブラウザで作ります
* `OverlayImage` 画像を、少しの間だけ出す(`src`、`x`、`y`、`width`、`duration`)
* `Sound` 音のファイルを鳴らす(`src`、`volume`)
---
## キーに割り当てる
```md
## keys
1: DrumRoll > Confetti
2: Confetti(count=300)
3: Confetti + Sound(src=a.mp3)
```

Setting の `keys` に、`キー: 効果` と書きます。
===
#+ コンポーネントについて / Effect(つなぐ書き方)
\Layout(columns, 50%, 50%)
## つなぐ書き方
* `A > B` 順に実行します。A が終わってから、B です
* `A + B` 同時に実行します
* `Confetti + Sound(src=a.mp3)` のように、組み合わせられます
---
## 注意
矢印キーやスペースは、ページ送りに使うので、割り当てられません。

文字を入力している場所では、効果は出ません。

画像や音のファイルは、zip の中のものか、公開しているものを指定できます。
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
\Layout(columns, 50%, 50%)
## theme:使う部品
* `background` 背景(WhiteGrid、Aurora、ImageBackground)
* `colorPalette` `fontPalette` `fontSizePalette` パレットの名前
* `title` `header` `remote` `transition` 部品の名前
* `cursor` 選べるカーソル(カンマ区切り)
* `altColorPalette` 明暗の切り替え先の色パレット

背景に引数を渡せます。`ImageBackground(src=a.png, dim=0.4)`
---
## slide と page
* `aspectRatio` スライドの縦横比(`16:9`、`4:3`)
* `pageNumber` ページ番号(`on` か `off`)
* `pageNumberSize` ページ番号の大きさ
* `pageNumberOnFirstPage` `off` で、先頭ページだけ番号を出さない
* `defaultCard` 領域の標準のカード
* `defaultLayout` 領域が複数のときの標準の並べ方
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
* `line` は、==行の先頭==の記号です。`記号: 部品(引数)` と書きます。`group` を付けると、続く行を1つのリストにします
* `wrap` は、文字を==挟む==記号です。`開始,終了: 部品(引数)` と書きます。開始と終了は、別々に決められます(`<<,>>`)。同じ記号で挟むなら、1つだけでも書けます(`%%: Marker`)
* 記号の中に `:` を含んでもよく、`: `(コロンと空白)の最初のものが、区切りになります

従来の表(`| 記号 | 部品 | ... |`)の形でも書けます。同じ Setting の中で、混ぜても大丈夫です。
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
## 色、フォント、文字サイズ
* ==色パレット==: `background`、`surface`、`text`、`primary` などの名前と、色
* ==フォントパレット==: `body`、`title`、`mono` の名前と、フォント。`## files` に `フォント名: ファイル` と書くと、フォントのファイルも読み込めます
* ==文字サイズパレット==: `body` や `title` などの名前と、`rem` の大きさ

文字の大きさは、画面に合わせて変わるように、`rem` で書きます。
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
* ほかの md は、表示する資料です。最初に開くのは、`index.md`、`main.md`、`Introduction.md` の順で探した md です
* 画像、音、フォント、JSON は、そのまま使えます
* `.tsx` は、自分の部品になります
===
#+ zip と部品 / 安全のために
\Layout(columns, 50%, 50%)
## コードの入った zip
* コード(`.tsx`)が入った zip は、読み込む前に確認が出ます。==知らない人の zip は、開かない==でください
* 部品が1つ壊れても、全体は止まりません。壊れた場所に、エラーが出ます
---
## 上限
zip の大きさと、ファイルの数には、上限があります。

大きな画像や、たくさんのファイルを入れるときは、気をつけてください。
===
#+ zip と部品 / 自分の部品を作る
\Layout(columns, 55%, 45%)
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

部品は、`props`(引数)、`children`(本文)、`text`(本文の文字)、`items`(リストの行)を受け取ります。
===
#+ zip と部品 / 部品が使えるもの
\Layout(columns, 50%, 50%)
## zip の部品が import できるもの
* `react`
* `lucide-react`(アイコン)
* `rendalize`(下の関数)
* zip の中の、ほかのファイルと CSS

それ以外は、読み込めません。
---
## rendalize の関数
* `useTheme()` 選んだパレットと Setting
* `resolveColor(名前, パレット)` 色の名前を、CSS の色にする
* `resolvePaletteValue(名前, パレット)` パレットの値を引く
* `renderIcon(名前)` アイコンを描く

色は、パレットの名前から引くと、Setting を変えたときも、一緒に変わります。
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
* ==ファイルを直したのに変わらない==: エディタで直した内容が、保存されています。「元に戻す」を押します
---
## 直し方
* エディタの下に出る理由を読みます
* 書き間違えた行の番号が、出ます
* ブラウザの開発者ツールのコンソールにも、警告が出ます
* うまくいかなくなったら、zip の「クリア」で、元に戻します
* エディタの「元に戻す」で、直す前に戻せます
===
#+ はじめかた
\Layout(columns, 50%, 50%)
\NormalCard(align=center)
# さあ、書いてみよう
==md ファイル==を用意して、開くだけです。

ヘッダーの鉛筆で、この資料の md を開いて、直しながら試せます。

色は、パレットの名前(`red` や `blue`)でも、`#FF0000` のようなカラーコードでも指定できます。
---
\ZipUploadPanel
## zip をアップロード
自分の md、画像、Setting、部品を入れた zip を選ぶと、その内容で表示されます。
