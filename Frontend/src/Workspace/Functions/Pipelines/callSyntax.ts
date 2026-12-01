export interface Call {
  name: string;
  argumentsText: string;
  body: string;
  length: number;
}

const CALL_NAME = /^\\([A-Za-z][A-Za-z0-9]*)/;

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

// \名前(引数){本文}、\名前(引数)、\名前{本文} を読む(引数と本文は、どちらか一方は省略できる)
export const readCall = (text: string, start: number): Call | null => {
  const nameMatch = text.slice(start).match(CALL_NAME);
  if (!nameMatch) return null;

  let position = start + nameMatch[0].length;
  let argumentsText = "";
  let body = "";
  let hasArguments = false;
  let hasBody = false;

  if (text[position] === "(") {
    const argumentsEnd = findClosing(text, position + 1, "(", ")");
    if (argumentsEnd < 0) return null;

    argumentsText = text.slice(position + 1, argumentsEnd);
    hasArguments = true;
    position = argumentsEnd + 1;
  }

  if (text[position] === "{") {
    const bodyEnd = findClosing(text, position + 1, "{", "}");
    if (bodyEnd < 0) return null;

    body = text.slice(position + 1, bodyEnd);
    hasBody = true;
    position = bodyEnd + 1;
  }

  if (!hasArguments && !hasBody) return null;

  return { name: nameMatch[1], argumentsText, body, length: position - start };
};
