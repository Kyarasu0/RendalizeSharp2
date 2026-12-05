import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";

// TSX の色分け。色はパレットの変数だけを使うので、Setting を替えると、一緒に変わる
const tsxHighlightStyle = HighlightStyle.define([
  // 予約語(import、const、return など)
  { tag: [tags.keyword, tags.modifier, tags.controlKeyword, tags.moduleKeyword, tags.operatorKeyword], color: "var(--color-primary)", fontWeight: "700" },
  // 文字列
  { tag: [tags.string, tags.regexp, tags.special(tags.string)], color: "var(--color-green)" },
  // 数、true / false、null
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: "var(--color-yellow)" },
  // コメント
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "var(--color-text-muted)", fontStyle: "italic" },
  // 関数や変数を作る名前、プロパティ
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName), tags.function(tags.propertyName)], color: "var(--color-blue)" },
  { tag: tags.propertyName, color: "var(--color-blue)" },
  // 型、クラス
  { tag: [tags.typeName, tags.className, tags.namespace], color: "var(--color-accent)" },
  // JSX のタグと属性
  { tag: [tags.tagName, tags.angleBracket], color: "var(--color-red)" },
  { tag: tags.attributeName, color: "var(--color-yellow)" },
  // 記号
  { tag: [tags.punctuation, tags.bracket, tags.separator], color: "var(--color-text-muted)" },
  { tag: [tags.operator, tags.variableName], color: "var(--color-text)" },
]);

export const tsxHighlight = syntaxHighlighting(tsxHighlightStyle);
