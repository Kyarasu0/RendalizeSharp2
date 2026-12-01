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
#+ はじめかた
\NormalCard(align=center)
# さあ、書いてみよう
==md ファイル==を用意して、開くだけです。

色は、パレットの名前(`red` や `blue`)でも、`#FF0000` のようなカラーコードでも指定できます。
