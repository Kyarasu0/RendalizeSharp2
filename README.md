# RendalizeSharp2

md を書くだけで、スライドにも Web ページにもなる、資料づくりのツールです(旧 Rendalize を、汎用に作り直したもの)。

公開先: https://kyarasu0.github.io/RendalizeSharp2/

## 使い方

- md を、そのまま表示する(`?file=Introduction.md`)
- **zip 操作**(ヘッダー、またはリモコンの zip のボタン)から、次の3つができる
  - 新規作成: `Settings/default.md` と、使い方の見本つきの `Markdowns/index.md` が入った zip を作る
  - zip をアップロード: 自分の md、画像、Setting、部品(TSX)を入れた zip を読み込む
  - 保存してある zip の一覧: zip 名を押すと、中の md が開く。四角いゴミ箱で、zip を消せる
- **スライドモード**(`?mode=slide`): キーボードの矢印とリモコンでページを送る。リモコンは、カーソルが近づくと出る。ボタンは円形のアイコンで、hover すると、下に説明が出る。全画面(Esc で戻る)、PDF と PPTX のダウンロードもできる
- **Web モード**: ヘッダーのボタンから、同じ md のまま、スライドモードと切り替える
- **エディタ**(鉛筆のボタン): zip の中のファイルを tree で一覧し、ペンで編集、ゴミ箱で削除、「+」でフォルダやファイルを足せる。画像は、貼り付けでも zip に足せる

## md の書き方

| 書き方 | 意味 |
|---|---|
| `# 題名` | ページの Title(`#` は Title だけ) |
| `## 見出し`、`### 見出し`、`#### 見出し` | h1、h2、h3(`##` から順番に) |
| `- `、`* `、`+ `、`> ` | チェックリスト、箇条書き、アイコン付きの一覧(行頭の記号は、Setting の `line` で決まる) |
| `===` | ページの区切り |
| `---` | 領域(Card)の区切り |
| `==大事==`、`!!大事!!`、`<<大事>>`、`:Icon:` | 黄、赤、青のマーカーと、アイコン(`wrap`) |
| `[[` と `]]` | 作品の一覧(ProjectsList)。中は JSON か、JSON のファイル名 |
| `time\|` と `\|` | 年表(Timeline)。中は JSON か、JSON のファイル名 |
| 3つのバッククォート | コードブロック |
| `\Name(引数){内容}` | どの部品でも呼べる。`\NormalCard(align=center)` など |

- 記号とタグ(HTML のタグでも、部品の名前でも)の対応は、Setting の `line` に、`記号: タグ(引数...)` と書く。引数は、`color`、`font`、`fontSize`(パレットの名前)と、`align`(left / center / right)
- `wrap` の記号は、md のほかの記法(リンクなど)とぶつからないようにする。ぶつかったときは、描画にエラーが出る
- Page、Layout、Card の既定は、Setting の `page` に書いてある。md に、毎回 `\NormalCard` と書かなくてよい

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
- 仕様は、Linear(Rendalize チーム)の、プロジェクトの説明欄と、Issue の「仕様」に書く

## 素材

- 音(`Frontend/public/Samples/Sounds/`)は、Wikimedia Commons の、CC0 のものです(出どころは、同じ場所の README)
- 拍手の画像は、Google の Noto Emoji(Apache License 2.0)です(出どころは、`Frontend/public/Samples/Images/README.md`)
- 再配布を禁止している素材(効果音ラボなど)と、YouTube の音は、入れません
