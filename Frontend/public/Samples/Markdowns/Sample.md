setting: Cyber
===
#+ Cyber テーマ
\Layout(columns, 40%, 60%)
\NormalCard(align=center)
# Makinas
暗い色パレットと、Makinas のフォントです。
---
\NormalCard
## Setting で選ぶ
- 背景は、`Aurora`
- 色は、`Cyber` パレット
- フォントは、`Makinas` パレット

+ 見出しは Makinas 4 Square、本文は Makinas 4 Flat です
> Setting を `Standard` に戻すと、明るい見た目に戻ります
===
#+ 見本
\NormalCard(align=center)
# ==Rendalize== を、自分好みに
:Sparkles: 色も、フォントも、背景も、設定で選べます。
===
#+ 格子
\Layout(grid, 2)
\NormalCard(align=center)
## 1
左上
---
\NormalCard(align=center)
## 2
右上
---
\NormalCard(align=center)
## 3
左下
---
\NormalCard(align=center)
## 4
右下
===
#+ 年表と、小さなカード
\Layout(columns, 50%, 50%)
\NormalCard
## 年表
\Timeline(json=Samples/Data/history.json, rows=5, end=Coming soon...)
---
\NormalCard
## 小さなカード
\Stack{一つ目 ::: 二つ目 ::: ==三つ目==}
===
#+ 作品の一覧
\NormalCard(background=none)
\ProjectsList(json=Samples/Data/projects.json, columns=3)

===
\Page(title=hidden)
\NormalCard(align=center)
# 全面を使うページ
`\Page(title=hidden)` で、Title の場所をなくします。
