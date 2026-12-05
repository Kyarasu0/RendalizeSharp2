import type { WrapRule } from "../../../Core/Types";

export interface WrapMatch {
  rule: WrapRule;
  inner: string;
  length: number;
}

const ALPHANUMERIC = /[A-Za-z0-9]/;

// 開始記号に対応する、終了記号の位置を探す
export const findCloseIndex = (
  text: string,
  from: number,
  rule: WrapRule,
  honorEscapes = true,
): number => {
  const isSymmetric = rule.open === rule.close;
  let depth = 1;

  for (let index = from; index < text.length; index++) {
    // \ で囲んだ文字は飛ばす
    if (honorEscapes && text[index] === "\\") {
      index++;
      continue;
    }

    // 開始と終了が同じときは、入れ子にしない
    if (isSymmetric) {
      if (text.startsWith(rule.close, index)) return index;
      continue;
    }

    // 開始と終了が違うときは、入れ子を数えて対応させる
    if (text.startsWith(rule.open, index)) {
      depth++;
      index += rule.open.length - 1;
      continue;
    }

    if (text.startsWith(rule.close, index)) {
      depth--;
      if (depth === 0) return index;
      index += rule.close.length - 1;
    }
  }

  return -1;
};

// 位置から始まる、挟み型の記号を探す(rules は、長い開始記号を先に並べる)
export const findWrap = (text: string, start: number, rules: WrapRule[]): WrapMatch | null => {
  for (const rule of rules) {
    // 複数行の挟み型(block)は、行の先頭で別に探す
    if (rule.block) continue;
    if (!text.startsWith(rule.open, start)) continue;

    // 英字の開始記号が、単語の途中で当てはまらないようにする
    const startsWithLetter = ALPHANUMERIC.test(rule.open[0]);
    if (startsWithLetter && start > 0 && ALPHANUMERIC.test(text[start - 1])) continue;

    const contentStart = start + rule.open.length;
    const closeIndex = findCloseIndex(text, contentStart, rule);
    if (closeIndex < 0) continue;

    const inner = text.slice(contentStart, closeIndex);

    // 中身が空のとき、前後に空白があるときは、記号として扱わない(a < b > c など)
    if (inner === "" || /^\s/.test(inner) || /\s$/.test(inner)) continue;

    return { rule, inner, length: closeIndex + rule.close.length - start };
  }

  return null;
};
