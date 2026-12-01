export interface Escape {
  literal: string;
  length: number;
}

// 記号の前にある \ を読んで、ただの文字にする(\== は ==、\\ は \)
export const readEscape = (
  text: string,
  backslashIndex: number,
  symbols: string[],
): Escape | null => {
  if (text[backslashIndex] !== "\\") return null;

  const following = text.slice(backslashIndex + 1);

  if (following.startsWith("\\")) return { literal: "\\", length: 2 };

  // 長い記号を先に判定する
  const symbol = symbols.find((candidate) => following.startsWith(candidate));
  if (symbol === undefined) return null;

  return { literal: symbol, length: 1 + symbol.length };
};

// 長い記号を先に並べる
export const sortByLengthDescending = (symbols: string[]): string[] =>
  [...new Set(symbols)].filter((symbol) => symbol !== "").sort((a, b) => b.length - a.length);
