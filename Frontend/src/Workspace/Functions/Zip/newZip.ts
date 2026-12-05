import { strToU8 } from "fflate";
import type { ZipFiles } from "./readZip";

// 新規作成した zip の、Setting と md の名前
export const NEW_ZIP_SETTING_NAME = "default";
export const NEW_ZIP_SETTING_PATH = `Settings/${NEW_ZIP_SETTING_NAME}.md`;
export const NEW_ZIP_MARKDOWN_PATH = "Markdowns/index.md";

// まだ使っていない、次の zip の名前(zip1.zip、zip2.zip ...)
export const nextZipName = (names: string[]): string => {
  for (let number = 1; ; number += 1) {
    const name = `zip${number}.zip`;
    if (!names.includes(name)) return name;
  }
};

// 見本の md(使い方の見本つき。バッククォートと ${ は、テンプレートリテラルなので、エスケープする)
export const NEW_ZIP_MARKDOWN = `setting: ${NEW_ZIP_SETTING_NAME}
===
# 新しい資料
## はじめに
この md が、そのまま資料になります。左の鉛筆ボタンで、エディタを開いて、直せます。

- \`#\` は、ページの Title(先頭に、1つだけ)
- \`##\` \`###\` \`####\` は、見出し
- \`===\` は、ページの区切り
- \`---\` は、Card の区切り
===
# 行頭の記号
## 箇条書き
- チェックつき(\`-\`)
* 点つき(\`*\`)
+ アイコンつき(\`+\`)
> 矢印つき(\`>\`)
---
## 強調と部品
==黄色== !!赤!! <<青>> :Sparkles:

\\Marker(color=green){緑のマーカー}
\\Stack{一つ目 ::: 二つ目}

部品は、\`\\\\名前(引数){本文}\` で呼びます。引数は、color、font、fontSize、align です。
===
# Timeline と ProjectsList
## 年表(Timeline)
time|[
  { "year": "2025/1", "label": "書き始める", "color": "blue" },
  { "year": "2025/6", "label": "公開する", "color": "green" }
]|
---
## 作品の一覧(ProjectsList)
[[
  { "name": "作品 A", "summary": "ひとこと", "icon": "Star", "color": "blue" },
  { "name": "作品 B", "summary": "ひとこと", "icon": "Rocket", "color": "red" }
]]
===
# コードブロック
\`\`\`md
## 見出しではない
===
- 区切りでもない
\`\`\`
3つのバッククォートで囲むと、中はそのまま出ます。
`;

// 標準の Setting を元に、default という名前の Setting にする(先頭の見出しの名前だけ変える)
export const toDefaultSetting = (standardSetting: string): string =>
  standardSetting.replace(/^# Setting:.*$/m, `# Setting: ${NEW_ZIP_SETTING_NAME}`);

// 新規作成した zip の、最初のファイル(Settings/default.md と Markdowns/index.md)
// 一番上のフォルダ(Settings、Markdowns)は、空になっても残る
export const buildNewZipFiles = (standardSetting: string): ZipFiles => ({
  "Settings/": new Uint8Array(),
  "Markdowns/": new Uint8Array(),
  [NEW_ZIP_SETTING_PATH]: strToU8(toDefaultSetting(standardSetting)),
  [NEW_ZIP_MARKDOWN_PATH]: strToU8(NEW_ZIP_MARKDOWN),
});
