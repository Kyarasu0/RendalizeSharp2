# RendalizeSharp2

md を書くだけで、スライドにも Web ページにもなる、資料づくりのツールです(旧 Rendalize を、汎用に作り直したもの)。

公開先: https://kyarasu0.github.io/RendalizeSharp2/

## 使い方

- md を、そのまま表示する(`?file=Introduction.md`)
- 画面の「zip を選ぶ」から、自分の md、画像、Setting、部品(TSX)を入れた zip をアップロードする
- スライドモード(`?mode=slide`)で、キーボードの矢印とリモコンでページを送る。PDF と PPTX にも書き出せる
- エディタ(鉛筆のボタン)で、md と Setting をその場で直せる。画像のボタンで、画像の path を入れられる。画像は、貼り付けでも zip に足せる

## 開発

```
cd Frontend
npm install
npm run dev      # 開発サーバー
npm run lint
npm run test
npm run build
```

## 公開

`main` に取り込むと、GitHub Actions(`.github/workflows/deploy.yml`)が、確認をして、GitHub Pages に公開します。
初めて公開するときは、リポジトリの Settings → Pages で、Source を「GitHub Actions」にしてください。

## 作り方の約束

- コンポーネントは Registry に登録して、md の中の記号や `\Name(...)` から呼ぶ
- 色は、パレットの CSS 変数だけを使う
- ブランチは `develop` に集めて、`main` には `--no-ff` で取り込む
