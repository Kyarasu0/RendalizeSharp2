setting: Standard
===
#+ Rendalize
\Layout(columns, 45%, 55%)
\NormalCard(align=center)
# Rendalize
==描画共有効率化ツール==

md を書くだけで、スライドにも Web ページにもなります。
---
\NormalCard
## Rendalize とは
Render と Socialize を合わせた名前です。資料づくりを、もっと楽にするためのツールです。

- ハッカソンの成果を、スライドと Web で共有したい
- README、プレゼン、ポートフォリオを、別々に作りたくない
- コンポーネントを組み合わせて、自分らしい資料にしたい
===
#+ 何ができる?
\Layout(columns, 33.3%, 33.3%, 33.4%)
\NormalCard(align=center)
## 1つの md から
スライドと Web を、同じ内容から作れます。
---
\NormalCard(align=center)
## 記号で書く
行頭の記号で見出しやリストに、==囲んだ文字==はマーカーに変わります。
---
\NormalCard(align=center)
## 部品を足せる
自分のコンポーネントを登録して、md から呼べます。
===
#+ 書き方
\Layout(columns, 50%, 50%)
\NormalCard
## 文章の書き方
- `# 見出し` は、大きな見出しになります
- `- 項目` は、チェックつきのリストになります
- `==大事==` や `!!注意!!` は、<<マーカー>>のように目立たせます
- 記号の前に `\` を置くと、記号をそのまま書けます
---
\NormalCard(background=surface-muted)
## ページと領域
- `===` で、ページを区切ります
- `---` で、ページの中を領域に分けます
- `\Layout(columns, 30%, 70%)` で、領域の比率を決めます
===
#+ リストとアイコン
\Layout(columns, 50%, 50%)
\NormalCard
## 記号で選べるリスト
- `- ` は、チェックつきのリストです
- 同じ記号が続く行は、1つにまとめます

* `* ` は、点つきのリストです
* 点の色は、パレットの色になります

+ `+ ` は、アイコンつきのリストです
+ アイコンは、Setting の表で変えられます

> `> ` は、矢印つきのリストです
---
\NormalCard
## 文中のアイコン
:Rocket: は、`:Rocket:` と書きます。:Sparkles: :Heart: :Star: も、同じです。

\ColorIcon(icon=Lightbulb, color=yellow){ひらめき} や \ColorIcon(icon=Check, color=green){完了} のように、色つきの箱にもできます。

名前が違うと(:NoSuchIcon:)、書いた文字のまま出ます。
===
#+ 自分の資料を表示する
\Layout(columns, 50%, 50%)
\NormalCard
## zip で、自分の資料を使う
md、Setting、パレット、画像、フォント、自分の部品(TSX)を、1つの zip にまとめられます。

- zip は、この端末のブラウザに保存されます
- リロードしても残り、クリアで元に戻せます
- コードを含む zip は、読み込む前に確認します
---
\ZipUploadPanel
## zip をアップロード
アップロードすると、zip の中の md が表示されます。
===
#+ キーで効果を出す
\Layout(columns, 50%, 50%)
\NormalCard
## キーを押してみてください
+ `1` : ドラムロール、そのあとに紙吹雪
+ `2` : 紙吹雪
+ `3` : ドラムロールだけ
+ `4` : 星の画像を、少しの間だけ出す
---
\NormalCard
## Setting の表で決める
キーと効果の割り当ては、Setting の `keys` の表に書きます。

- `DrumRoll > Confetti` は、順に実行します
- `Confetti + Sound(src=a.mp3)` は、同時に実行します
- 矢印やスペースは、ページ送りに使うので、割り当てられません
===
#+ はじめかた
\NormalCard(align=center)
# さあ、書いてみよう
==md ファイル==を用意して、開くだけです。

色は、パレットの名前(`red` や `blue`)でも、`#FF0000` のようなカラーコードでも指定できます。
