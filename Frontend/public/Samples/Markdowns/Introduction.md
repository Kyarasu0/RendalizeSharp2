setting: Cyber
serviceName: Rendalize
===
# Rendalize
\Layout(columns, 45%, 55%)
\NormalCard(align=center)
## Rendalize
==描画共有効率化ツール==

md を書くだけで、スライドにも Web ページにもなります。

このページ自体も、Rendalize で書いた md です。
---
### 名前の由来
**Rendalize = Render + Socialize**

* Render: md をきれいに描く
* Socialize: みんなと共有する(公開ページ、PDF、PPTX)
===
# Rendalize とは
\Layout(columns, 50%, 50%)
### 悩み
- スライドと Web を、別々に作りたくない
- 見た目をそろえる作業が、つらい
- 動きや自分の部品を、入れたい
---
### できること
* 1つの md から、スライドと Web
* 設定ファイルで、見た目を丸ごと変更
* 自分の部品を足せる
* 紙吹雪、音、PDF、PPTX
* ブラウザで、直しながら確認
===
# Rendalize の使い方 / 流れ
\Layout(columns, 50%, 50%)
### 4つの手順
* 1 書く: md に内容を書く
* 2 選ぶ: Setting で見た目を選ぶ
* 3 変わる: 記号が部品になって描かれる
* 4 出す: Web、スライド、PDF、PPTX
---
### 2つの使い方
* ==zip==: アップロードして使う(インストール不要)
* ==zip== なら、:Pencil: エディタで、その場で直せる
* ==clone==: 自分の部品を `Extensions/` に置く
* ==clone== なら、自分のサービスに組み込める
===
# Rendalize の使い方 / zip をアップロード
\Layout(columns, 33.3%, 33.3%, 33.4%)
### 手順
* 「zip 操作」を押す(ヘッダー、スライドはリモコン)
* 「zip をアップロード」で、zip を選ぶ
* コード入りは「読み込む」で確認
* zip の md が表示される
* 白紙から作るなら、「新規作成」(`Settings/default.md` と `Markdowns/index.md` が入った zip ができ、エディタが開く)
---
### 保存してある zip
* ブラウザに保存される(リロードしても残る)
* 一覧の zip 名を押すと、中の md が出る(開くのは常に1つ)
* md を押すと、その md を表示
* 四角いゴミ箱で、その zip を消す(確認が出る)
* md を選ぶ: URL の終わりに `?file=名前.md`
---
### エディタも使える
* :Pencil: md と Setting を直す
* :ImagePlus: 画像を足す
* :Download: 直した zip を受け取る
===
# Rendalize の使い方 / 各モードの見方
\Layout(columns, 50%, 50%)
### スライドモード
URL の終わりに `?mode=slide`

* 次へ: 右矢印、下矢印、スペース
* 前へ: 左矢印、上矢印
* 最初と最後: Home、End
* リモコン: 右上にカーソルを近づける
* ボタンは、円形のアイコン。hover で、下に説明
* :Maximize: 全画面(Esc で戻る)
* :Globe: Web モードへ切り替え
---
### Web モード
何も足さない(スライドを縦に並べる)

* 見た目は、スライドと同じ
* 右の ==3本線== で、章の一覧
* ==鉛筆== でエディタ、==zip== の操作
* ページ番号なし
* ヘッダーのボタンも、リモコンと同じ形
* :MonitorPlay: スライドモードへ切り替え
===
# Rendalize のギミック / キーと効果
\Layout(columns, 50%, 50%)
### キーを押してみてください
+ `1` : ドラムロール、そのあと紙吹雪
+ `2` : 紙吹雪
+ `3` : ドラムロール
+ `4` : 星の画像
---
```md
## keys
1: DrumRoll > Confetti
2: Confetti(count=300)
4: OverlayImage(src=star.svg)
```

* `Confetti` 紙吹雪
* `DrumRoll` ドラムロール
* `OverlayImage` 画像を少し出す
* `Sound` 音を鳴らす
* `A > B` 順に、`A + B` 同時に
===
# Rendalize のギミック / カーソルと明るさ
\Layout(columns, 50%, 50%)
### カーソル(5種類)
* `TapRipple` 波紋
* `Laser` 赤い点
* `Glow` 光
* `Sparkle` きらきら
* `Marker` 線を引く

リモコンの :MousePointer2: で選ぶ。Setting の `cursor` で、選べるものを決める。
---
### 明るさの切り替え
リモコンの :Sun: :Moon: で、切り替わります。

* 色の反転ではなく、==パレットの入れ替え==
* 切り替え先は、Setting の `altColorPalette`
* `#色` の直接指定は、変わらない
* Web モードには、ボタンなし
===
# Rendalize のギミック / 書き出しとエディタ
\Layout(columns, 33.3%, 33.3%, 33.4%)
### PDF をダウンロード
* :FileText: 印刷の画面が開く
* 「PDF に保存」を選ぶ
* 1スライドが1ページ
* 文字は選べる
---
### PPTX をダウンロード
* :Presentation: ダウンロード
* スライドは画像
* PowerPoint で編集不可
* 動きと音は入らない
---
### エディタ
* :Pencil: 開く(まず、ファイルの tree)
* ペンで編集、ゴミ箱で削除
* 「+」で、フォルダとファイルを足す
* :Eye: 押す間、透明
* :ImagePlus: 画像を選ぶ
* :Download: zip で受け取る
* :RotateCcw: 元に戻す
===
# md の書き方 / 最初の1ページ
\Layout(columns, 45%, 55%)
```md
setting: Standard
===
# はじめまして
## こんにちは
- 書くだけで
- スライドになります
---
右の領域です
```
---
### 1行ずつ
* `setting: Standard` Setting の名前(`===` より前)
* `===` ページの区切り
* `# ` ページの Title(`#` は Title だけ)
* `## ` 大きな見出し(`###`、`####` は、より小さい)
* `- ` チェックつきのリスト
* `---` 領域(Card)の区切り

`## ` や `- ` などの行頭の記号は、Setting の `line` で、自分で決められます。`#`、`===`、`---` は固定です。
===
# md の書き方 / 文章
\Layout(columns, 50%, 50%)
```md
## 大きな見出し
### 小さな見出し
そのまま文章
改行もそのまま
- リストの途中で\n改行
**太字** *斜体* ~~取り消し~~
`コード` [リンク](https://example.com)
==黄色== !!赤!! <<青>>
```
---
## 大きな見出し
### 小さな見出し
そのまま文章
改行もそのまま

- リストの途中で\n改行

**太字** *斜体* ~~取り消し~~

`コード` [リンク](https://example.com)

==黄色== !!赤!! <<青>>
===
# md の書き方 / 記号
\Layout(columns, 33.3%, 33.3%, 33.4%)
### 行頭の記号(line)
* `# ` ページの Title
* `## ` 大きな見出し(h1)
* `### ` 小さな見出し(h2)
* `#### ` さらに小さい見出し(h3)
* `- ` チェックつき
* `* ` 点つき
* `+ ` アイコンつき
* `> ` 矢印つき
---
### 挟む記号
* `==文字==` 黄色
* `!!文字!!` 赤
* `<<文字>>` 青
* `:Rocket:` アイコン
* `time|` と `|` で、Timeline
* `[[` と `]]` で、ProjectsList

標準の Setting の記号(`wrap`)です。
---
### そのまま書く
* `\` 記号の前に置く(`\#`)
* `\\` バックスラッシュ1個
* `` ` `` 中は変換しない
* 3つのバッククォート 複数行を、そのまま
===
# md の書き方 / 部品・色・画像
\Layout(columns, 33.3%, 33.3%, 33.4%)
### 部品を呼ぶ
```md
\Marker(color=red){赤}
\Timeline(json=a.json, rows=5)
\Stack{一 ::: 二}
```

* `\名前(引数){本文}`
* `\名前(引数)` 本文なし
* `\名前{本文}` 引数なし
---
### 色
```md
\Marker(color=blue){名前}
\Marker(color=#FF8800){コード}
```

* `primary` `accent`
* `red` `blue` `yellow` `green`
* `surface` `text` `border`
* `#` で始めると、そのまま使う
---
### 画像
```md
![星](Samples/Images/star.svg)
```

![星](Samples/Images/star.svg)

* 公開の画像: 場所を書く
* zip の画像: zip 内の場所
* :ImagePlus: で選べる
===
# コンポーネントについて / 一覧
\Layout(columns, 33.3%, 33.3%, 33.4%)
### 文章の部品
* `Paragraph` 文章
* `h1` `h2` `h3` 見出し(`##` `###` `####`)
* `Title` ページの Title(`#`)
* `Marker` マーカー
* `Icon` アイコン
* `ColorIcon` 色つきの箱
* `LineBreak` 改行
* `CodeBlock` コード
---
### リスト・枠・データ
* `CheckList` `- `
* `BulletList` `* `
* `IconList` `+ ` `> `
* `NormalCard` 領域の枠
* `Stack` 小さなカード
* `JumpChatStack` 跳ねる吹き出し
* `Timeline` 年表
* `ProjectsList` 作品の一覧
---
### Setting で選ぶ・動き
* `Layout` 領域の並べ方
* `Background` 背景
* `Header` Web の上部
* `Remote` スライドの操作盤
* `Transition` ページの切り替え
* `Cursor` カーソル
* `Effect` キーの効果
===
# コンポーネントについて / 文章の部品
\Layout(columns, 33.3%, 33.3%, 33.4%)
### 見出し
```md
## 大きな見出し
### 小さな見出し
```

* `## ` h1
* `### ` h2
* `#### ` h3
---
### 文章と改行
```md
そのまま文章
行の途中で\n改行
```

* `Paragraph` 文章
* `LineBreak` `\n`
---
### CodeBlock
```md
# 見出しではない
===
```

* 3つのバッククォートで囲む
* 言語名とコピーのボタン付き
===
# コンポーネントについて / 文字の部品
\Layout(columns, 33.3%, 33.3%, 33.4%)
### Marker
```md
\Marker(color=green){緑}
```

==黄色== !!赤!! <<青>> \Marker(color=green){緑}

* `color`: 名前か `#色`
---
### Icon
```md
:Rocket: :Star:
:NoSuchIcon:
```

:Rocket: :Star: :NoSuchIcon:

* lucide の名前
* 違うと、そのまま出る
---
### ColorIcon
```md
\ColorIcon(icon=Check, color=green){完了}
```

\ColorIcon(icon=Check, color=green){完了}

* `icon`: アイコン、`color`: 箱の色
===
# コンポーネントについて / リスト
\Layout(columns, 33.3%, 33.3%, 33.4%)
### CheckList
```md
- チェック
- つき
```

- チェック
- つき

* `- ` で始まる行
---
### BulletList
```md
* 点
* つき
```

* 点
* つき

`* ` で始まる行
---
### IconList
```md
+ アイコン
> 矢印
```

+ アイコン

> 矢印

* `icon` `color` は Setting で決める
===
# コンポーネントについて / NormalCard
\Layout(columns, 33.3%, 33.3%, 33.4%)
\NormalCard(align=left)
### 左揃え
```md
\NormalCard(align=left)
```

* 書かなければ、Setting の `defaultCard`
---
\NormalCard(align=center, background=surface-muted)
### 中央揃え
```md
\NormalCard(align=center, background=surface-muted)
```

* `background`: カードの色
---
\NormalCard(align=right)
### 右揃え
```md
\NormalCard(align=right)
```

* 引数: `align` `background` `color`
===
# コンポーネントについて / Stack と JumpChatStack
\Layout(columns, 50%, 50%)
### Stack
```md
\Stack{一つ目 ::: 二つ目 ::: 三つ目}
```

\Stack{一つ目 ::: 二つ目 ::: 三つ目}

* `:::` で区切る
---
### JumpChatStack
```md
\JumpChatStack{こんにちは ::: 跳ねます}
```

\JumpChatStack{こんにちは ::: 跳ねます}

* 順番に跳ねる
===
# コンポーネントについて / Timeline
\Layout(columns, 50%, 50%)
```md
time|Samples/Data/history.json|

\Timeline(json=a.json, rows=6)
```

```json
[
  { "year": "2025/2", "label": "作り始める", "color": "blue" }
]
```

* `time|` と `|` の間は、JSON か、ファイル名
* `\Timeline(...)` なら、引数も書ける
* `rows` 縦の数
* `end` 最後の行の文字
* `color`: 名前か `#色`
---
\Timeline(json=Samples/Data/history.json, rows=5, end=Coming soon...)
===
# コンポーネントについて / ProjectsList
\Layout(rows, 25%, 75%)
```md
[[Samples/Data/projects.json]]

\ProjectsList(json=a.json, columns=3)
```

* `[[` と `]]` の間は、JSON か、ファイル名
* JSON: `name` `summary` `role` `startDate` `memberCount` `icon` `color`
---
\ProjectsList(json=Samples/Data/projects.json, columns=3)
===
# コンポーネントについて / Layout と Title
\Layout(columns, 50%, 50%)
### Layout
```md
\Layout(columns, 30%, 70%)
左
---
右
```

* `columns` 左右(比率は合計 100%)
* `rows` 上下
* `grid` 格子(`\Layout(grid, 3)`)
* 書かなければ、Setting の `defaultLayout`
---
### Title
* `# 題名` があるページだけ、場所ができる
* Title なしのページは、場所なし

```md
\Page(title=hidden)
\Layout(columns, 50%, 50%, title=hidden)
```

* `title=hidden` で、Title を出さない
===
# コンポーネントについて / 背景・Header・Remote・Transition
\Layout(columns, 50%, 50%)
### Background
```md
background: ImageBackground(src=a.png, dim=0.4)
```

* `WhiteGrid` 方眼紙
* `Aurora` ゆっくり動くオーロラ
* `ImageBackground` 画像(`dim`: 暗くする)
---
### そのほか
* `NormalHeader` Web の上部(zip、鉛筆、3本線)
* `NormalRemote` スライドの操作盤
* `Fade` ページ切り替えの動き

Setting の `theme` で選ぶ。自分の部品も足せる。
===
# Setting とパレット / Setting
\Layout(columns, 33.3%, 33.3%, 33.4%)
### 書き方
```md
# Setting: Mine

## theme
background: Aurora
cursor: Laser, Glow

## slide
pageNumber: on
```

* `項目: 値` を1行に1つ
* md の `setting: 名前` で選ぶ
---
### theme
* `background` 背景
* `colorPalette` 色パレット
* `fontPalette` フォントパレット
* `fontSizePalette` 文字サイズ
* `altColorPalette` 明暗の切り替え先
* `title` `header` `remote` `transition` 部品
* `cursor` 選べるカーソル
---
### slide と page
* `aspectRatio` 縦横比(`16:9`、`4:3`)。`screen` は画面いっぱい
* `pageNumber` `on` か `off`
* `pageNumberSize` 番号の大きさ
* `pageNumberOnFirstPage` `off` で先頭は番号なし
* `defaultPage` `defaultLayout` `defaultCard` 標準のページ、並べ方、カード(md に毎回書かなくてよい)
* `defaultParagraph` 文章の標準の引数
* `titleSize` Title の大きさ(文字サイズパレットの名前)
* `serviceName` Web の名前
===
# Setting とパレット / 記号とパレット
\Layout(columns, 50%, 50%)
### 自分の記号
```md
## line
?: IconList(group, icon=Lightbulb)

## wrap
%%,%%: Marker(color=green)
```

* `line`: `記号: 部品(引数)`(部品は、HTML のタグでもよい)
* 引数: `color` `font` `fontSize`(パレットの名前)と `align`
* `group`: 続く行を1つに
* `wrap`: `開始,終了: 部品(引数)`
* 表の形でも書ける
---
### パレット
```md
# ColorPalette: Mine

primary: #4f6bed
accent: #ff7a59
```

* 色: `background` `surface` `text` `primary`
* フォント: `body` `title` `mono`
* 文字サイズ: `rem` で書く
* フォントのファイル: `## files` に `名前: ファイル`
===
# zip と部品 / zip の作り方
\Layout(columns, 50%, 50%)
```text
my-slides.zip
├── Markdowns/index.md      最初に開く md
├── Settings/Mine.md        Setting「Mine」
├── Theme/
│   ├── ColorPalettes/Colors.md  色パレット「Colors」
│   └── Titles/MyTitle.tsx  Setting で選ぶ部品
├── Images/photo.png
├── Data/history.json
└── Components/
    ├── 1-Atoms/Tag/Tag.tsx
    └── 2-Molecules/Box/Box.tsx
```
---
### 自動で分ける
* フォルダで分ける(本体と同じ名前)
* `Settings/` は Setting
* `ColorPalettes/` `FontPalettes/` `FontSizePalettes/` はパレット
* 名前は、ファイル名
* ほかの md は資料(`index.md`、`main.md` の順に探す)
* 画像、音、フォント、JSON はそのまま
* `.tsx` は自分の部品(`*.module.css` も使える)
* フォルダ分けは自由。本体と同じ形でよい

==知らない人の zip は開かない==(コード入りは確認が出る)
===
# zip と部品 / 自分の部品
\Layout(columns, 50%, 50%)
```tsx
import { Star } from "lucide-react";
import { resolveColor, useTheme } from "rendalize";

export const Hello = ({ props, children }) => {
  const { colorPalette } = useTheme();
  const color = resolveColor(props.color ?? "primary", colorPalette);
  return <span style={{ color }}><Star /> {children}</span>;
};
```
---
### 使い方
```md
\Hello(color=accent){さん}
```

* zip か `Extensions/` に置く
* Setting の `title` `background` `header` `remote` `transition` `cursor` にも、名前を書ける
* `export` した名前で呼ぶ
* 受け取る: `props` `children` `text` `items`
* `import` できる: `react` `lucide-react` `rendalize` と zip 内のファイル
===
# しくみ
\Layout(columns, 50%, 50%)
```text
md
 ↓ parseMarkdown
ページ、領域
 ↓ Pipeline(Setting の line と wrap)
部品の呼び出し
 ↓ Registry
部品
 ↓
Web / スライド / PDF / PPTX
```
---
### 3つの役割
* **Pipeline**: 記号を部品に変える
* **Registry**: 名前から部品を引く
* **Setting**: 記号と使う部品を持つ

旧 Rendalize との違い:

* Setting とパレットは、ts ではなく md
* 記号は、関数ではなく `記号: 部品`
* zip で、資料と部品を持ち込める
===
# 困ったとき
\Layout(columns, 50%, 50%)
### よくあること
* 「未登録のコンポーネント」: 名前の間違い
* 記号がそのまま出る: 閉じる記号がない、`\` が付いている
* 幅が等分になる: 比率の数か合計が合わない
* Setting が見つからない: `setting:` の名前の間違い
* 直したのに変わらない: :RotateCcw: で元に戻す
---
### 直し方
* エディタの下の理由を読む
* 間違えた行の番号が出る
* 開発者ツールのコンソールを見る
* zip 操作の一覧で、zip のゴミ箱で消して、入れ直す
===
# はじめかた
\Layout(columns, 50%, 50%)
\NormalCard(align=center)
## さあ、書いてみよう
==md ファイル==を用意して、開くだけです。

:Pencil: で、この資料の md を開いて、直しながら試せます。
---
\ZipUploadPanel
### zip をアップロード
自分の md、画像、Setting、部品を入れた zip を選ぶと、その内容で表示されます。
