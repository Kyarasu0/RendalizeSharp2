import type { WrapRule } from "../../../Core/Types";
import { startsWithMarkdownSyntax } from "../Markdown/parseInlineMarkdown";
import { findCloseIndex } from "./wrapRules";

export type BlockWrapMatch =
  | { kind: "block"; rule: WrapRule; inner: string; lineCount: number }
  | { kind: "conflict"; symbol: string; lineCount: number };

// 行の先頭から始まる、複数行の挟み型(block)を探す。
// 終了記号は、行の終わりにあるものだけを認める。
// 終了記号のあとに文字が続いて、md の記法(リンクなど)にもなるときは、記号がぶつかっているので conflict を返す
export const findBlockWrap = (
  lines: string[],
  lineIndex: number,
  rules: WrapRule[],
): BlockWrapMatch | null => {
  const line = lines[lineIndex];

  for (const rule of rules) {
    if (!rule.block || !line.startsWith(rule.open)) continue;

    const rest = [line.slice(rule.open.length), ...lines.slice(lineIndex + 1)].join("\n");
    const closeIndex = findCloseIndex(rest, 0, rule, false);
    if (closeIndex < 0) continue;

    const afterClose = rest.slice(closeIndex + rule.close.length).split("\n")[0];

    if (afterClose.trim() !== "") {
      if (startsWithMarkdownSyntax(line, 0)) return { kind: "conflict", symbol: rule.open, lineCount: 1 };
      continue;
    }

    const lineCount = rest.slice(0, closeIndex).split("\n").length;

    return { kind: "block", rule, inner: rest.slice(0, closeIndex), lineCount };
  }

  return null;
};
