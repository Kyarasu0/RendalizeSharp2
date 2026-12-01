export interface Call {
  name: string;
  argumentsText: string;
  body: string;
  length: number;
}

const CALL_START = /^\\([A-Za-z][A-Za-z0-9]*)\(/;

// 対応する閉じ括弧の位置を探す(\ で囲んだ文字は飛ばす)
const findClosing = (text: string, from: number, open: string, close: string): number => {
  let depth = 1;

  for (let index = from; index < text.length; index++) {
    const character = text[index];

    if (character === "\\") {
      index++;
      continue;
    }

    if (character === open) depth++;

    if (character === close) {
      depth--;
      if (depth === 0) return index;
    }
  }

  return -1;
};

// \名前(引数){本文} を読む
export const readCall = (text: string, start: number): Call | null => {
  const startMatch = text.slice(start).match(CALL_START);
  if (!startMatch) return null;

  const argumentsStart = start + startMatch[0].length;
  const argumentsEnd = findClosing(text, argumentsStart, "(", ")");
  if (argumentsEnd < 0 || text[argumentsEnd + 1] !== "{") return null;

  const bodyStart = argumentsEnd + 2;
  const bodyEnd = findClosing(text, bodyStart, "{", "}");
  if (bodyEnd < 0) return null;

  return {
    name: startMatch[1],
    argumentsText: text.slice(argumentsStart, argumentsEnd),
    body: text.slice(bodyStart, bodyEnd),
    length: bodyEnd + 1 - start,
  };
};
