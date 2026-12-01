import type { Props } from "../../../Core/Types";

export interface ParsedArguments {
  positional: string[];
  named: Props;
}

const NAMED_ARGUMENT = /^([A-Za-z][\w-]*)\s*=\s*(.*)$/;

// 引用符の外にあるカンマで、引数を分ける
const splitByComma = (text: string): string[] => {
  const items: string[] = [];
  let current = "";
  let quote: string | null = null;

  for (const character of text) {
    if (quote) {
      current += character;
      if (character === quote) quote = null;
      continue;
    }

    if (character === '"' || character === "'") {
      quote = character;
      current += character;
      continue;
    }

    if (character === ",") {
      items.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  items.push(current);
  return items;
};

// 値を囲む引用符を外す
const removeQuotes = (value: string): string => {
  const isQuoted =
    value.length >= 2 &&
    (value.startsWith('"') || value.startsWith("'")) &&
    value.endsWith(value[0]);

  return isQuoted ? value.slice(1, -1) : value;
};

// 「columns, 30%, 70%」や「color=red, width=30%」のような引数を読む
export const parseArguments = (text: string): ParsedArguments => {
  const positional: string[] = [];
  const named: Props = {};

  for (const item of splitByComma(text)) {
    const trimmed = item.trim();
    if (trimmed === "") continue;

    const namedMatch = trimmed.match(NAMED_ARGUMENT);

    // key=value の形なら、名前つきの引数にする
    if (namedMatch) {
      named[namedMatch[1]] = removeQuotes(namedMatch[2].trim());
      continue;
    }

    positional.push(removeQuotes(trimmed));
  }

  return { positional, named };
};
